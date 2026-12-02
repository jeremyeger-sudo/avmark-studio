import { create } from 'zustand';
import { DBE_BLUEBEAM_SYMBOLS } from '../data/dbeSymbols';
import { STANDARD_AV_SYMBOLS } from '../data/standardSymbols';
import type {
  CanvasItem,
  PageScale,
  PlacedSymbolItem,
  ProjectFileV1,
  SymbolDefinition,
  ToolType,
} from '../types/project';

const CUSTOM_SYMBOLS_STORAGE_KEY = 'avmark_custom_symbols_v1';
const MAX_HISTORY = 50;

function loadStoredCustomSymbols(): SymbolDefinition[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SYMBOLS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredCustomSymbols(symbols: SymbolDefinition[]) {
  try {
    localStorage.setItem(CUSTOM_SYMBOLS_STORAGE_KEY, JSON.stringify(symbols));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateNextDeviceId(items: CanvasItem[], prefix: string): string {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`^${escaped}-(\\d+)$`, 'i');
  let maxNum = 0;
  for (const item of items) {
    if (item.type === 'symbol') {
      const match = item.deviceId.match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(2, '0')}`;
}

export interface ProjectState {
  projectName: string;
  pdfBytes: Uint8Array | null;
  pageCount: number;
  currentPage: number;
  pageDimensions: Record<number, { width: number; height: number }>;

  activeTool: ToolType;
  activeSymbolId: string | null;
  selectedId: string | null;

  customSymbols: SymbolDefinition[];
  items: CanvasItem[];
  pageScales: Record<number, PageScale>;

  past: CanvasItem[][];
  future: CanvasItem[][];

  /** Calibration modal state when user finishes drawing the reference line */
  pendingCalibrationLine: { x1: number; y1: number; x2: number; y2: number } | null;

  /** Viewport camera request signal */
  zoomCommand: { type: 'in' | 'out' | 'fit' | 'reset'; nonce: number } | null;
  focusItemRequest: { id: string; nonce: number } | null;

  // Actions
  setPdfDocument: (name: string, bytes: Uint8Array, pageCount: number) => void;
  setPageDimension: (pageIndex: number, width: number, height: number) => void;
  setCurrentPage: (pageIndex: number) => void;
  setActiveTool: (tool: ToolType) => void;
  selectSymbolForPlacement: (symbolId: string) => void;
  setSelectedId: (id: string | null) => void;

  addItem: (item: CanvasItem) => void;
  placeSymbolAt: (symbolId: string, x: number, y: number, pageIndex: number) => PlacedSymbolItem | null;
  updateItem: (id: string, patch: Partial<CanvasItem>, recordHistory?: boolean) => void;
  deleteItem: (id: string) => void;
  duplicateSelected: () => void;

  setPendingCalibrationLine: (line: { x1: number; y1: number; x2: number; y2: number } | null) => void;
  setPageScale: (pageIndex: number, scale: PageScale | null) => void;

  addCustomSymbol: (sym: SymbolDefinition) => void;
  removeCustomSymbol: (id: string) => void;

  undo: () => void;
  redo: () => void;

  triggerZoom: (type: 'in' | 'out' | 'fit' | 'reset') => void;
  focusItem: (id: string) => void;

  getAllSymbols: () => SymbolDefinition[];
  getSymbolById: (id: string) => SymbolDefinition | undefined;

  loadProjectData: (project: ProjectFileV1, pdfBytes: Uint8Array, pageCount: number) => void;
  setProjectName: (name: string) => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectName: 'Untitled AV Project',
  pdfBytes: null,
  pageCount: 0,
  currentPage: 0,
  pageDimensions: {},

  activeTool: 'select',
  activeSymbolId: null,
  selectedId: null,

  customSymbols: loadStoredCustomSymbols(),
  items: [],
  pageScales: {},

  past: [],
  future: [],

  pendingCalibrationLine: null,
  zoomCommand: null,
  focusItemRequest: null,

  setPdfDocument: (name, bytes, pageCount) =>
    set({
      projectName: name.replace(/\.pdf$/i, ''),
      pdfBytes: bytes,
      pageCount,
      currentPage: 0,
      pageDimensions: {},
      items: [],
      pageScales: {},
      past: [],
      future: [],
      selectedId: null,
      activeTool: 'select',
    }),

  setPageDimension: (pageIndex, width, height) =>
    set((state) => ({
      pageDimensions: {
        ...state.pageDimensions,
        [pageIndex]: { width, height },
      },
    })),

  setCurrentPage: (pageIndex) =>
    set((state) => {
      const clamped = Math.max(0, Math.min(pageIndex, Math.max(0, state.pageCount - 1)));
      return { currentPage: clamped, selectedId: null };
    }),

  setActiveTool: (tool) =>
    set((state) => ({
      activeTool: tool,
      activeSymbolId: tool === 'place-symbol' ? state.activeSymbolId : null,
    })),

  selectSymbolForPlacement: (symbolId) =>
    set({
      activeTool: 'place-symbol',
      activeSymbolId: symbolId,
      selectedId: null,
    }),

  setSelectedId: (id) => set({ selectedId: id }),

  addItem: (item) =>
    set((state) => ({
      past: [...state.past.slice(-(MAX_HISTORY - 1)), state.items],
      future: [],
      items: [...state.items, item],
      selectedId: item.id,
    })),

  placeSymbolAt: (symbolId, x, y, pageIndex) => {
    const state = get();
    const def = state.getSymbolById(symbolId);
    if (!def) return null;
    const deviceId = generateNextDeviceId(state.items, def.prefix);
    const newItem: PlacedSymbolItem = {
      id: crypto.randomUUID(),
      type: 'symbol',
      pageIndex,
      symbolId: def.id,
      x,
      y,
      width: def.defaultWidth,
      height: def.defaultHeight,
      rotation: 0,
      color: def.defaultColor,
      deviceId,
      innerText: def.defaultText ?? '',
      showDeviceTag: !def.defaultText,
      label: def.name,
      manufacturer: '',
      model: '',
      mountHeight: '',
      notes: '',
    };
    state.addItem(newItem);
    return newItem;
  },

  updateItem: (id, patch, recordHistory = true) =>
    set((state) => ({
      past: recordHistory ? [...state.past.slice(-(MAX_HISTORY - 1)), state.items] : state.past,
      future: recordHistory ? [] : state.future,
      items: state.items.map((item) => (item.id === id ? ({ ...item, ...patch } as CanvasItem) : item)),
    })),

  deleteItem: (id) =>
    set((state) => ({
      past: [...state.past.slice(-(MAX_HISTORY - 1)), state.items],
      future: [],
      items: state.items.filter((item) => item.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  duplicateSelected: () => {
    const state = get();
    if (!state.selectedId) return;
    const orig = state.items.find((i) => i.id === state.selectedId);
    if (!orig) return;
    const copy = structuredClone(orig);
    copy.id = crypto.randomUUID();
    if (copy.type === 'symbol') {
      const def = state.getSymbolById(copy.symbolId);
      copy.deviceId = generateNextDeviceId(state.items, def?.prefix ?? 'DEV');
      copy.x += 24;
      copy.y += 24;
    } else if (copy.type === 'cloud' || copy.type === 'text') {
      copy.x += 24;
      copy.y += 24;
    } else if (copy.type === 'dimension') {
      copy.x1 += 24;
      copy.y1 += 24;
      copy.x2 += 24;
      copy.y2 += 24;
    } else if (copy.type === 'callout') {
      copy.points = [
        copy.points[0] + 24,
        copy.points[1] + 24,
        copy.points[2] + 24,
        copy.points[3] + 24,
        copy.points[4] + 24,
        copy.points[5] + 24,
      ];
    } else if (copy.type === 'cable') {
      copy.points = copy.points.map((v) => v + 24);
    }
    state.addItem(copy);
  },

  setPendingCalibrationLine: (line) => set({ pendingCalibrationLine: line }),

  setPageScale: (pageIndex, scale) =>
    set((state) => {
      const next = { ...state.pageScales };
      if (scale === null) {
        delete next[pageIndex];
      } else {
        next[pageIndex] = scale;
      }
      return { pageScales: next };
    }),

  addCustomSymbol: (sym) =>
    set((state) => {
      const updated = [...state.customSymbols, sym];
      saveStoredCustomSymbols(updated);
      return { customSymbols: updated };
    }),

  removeCustomSymbol: (id) =>
    set((state) => {
      const updated = state.customSymbols.filter((s) => s.id !== id);
      saveStoredCustomSymbols(updated);
      return { customSymbols: updated };
    }),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        future: [state.items, ...state.future],
        items: previous,
        selectedId: null,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, state.items],
        future: state.future.slice(1),
        items: next,
        selectedId: null,
      };
    }),

  triggerZoom: (type) =>
    set({
      zoomCommand: { type, nonce: Date.now() + Math.random() },
    }),

  focusItem: (id) => {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    set({
      currentPage: item.pageIndex,
      selectedId: item.id,
      activeTool: 'select',
      focusItemRequest: { id: item.id, nonce: Date.now() + Math.random() },
    });
  },

  getAllSymbols: () => [...DBE_BLUEBEAM_SYMBOLS, ...STANDARD_AV_SYMBOLS, ...get().customSymbols],

  getSymbolById: (id) => {
    const all = get().getAllSymbols();
    return all.find((s) => s.id === id);
  },

  loadProjectData: (project, pdfBytes, pageCount) =>
    set((state) => {
      // Merge project custom symbols with stored ones (deduped by id)
      const mergedMap = new Map<string, SymbolDefinition>();
      for (const s of state.customSymbols) mergedMap.set(s.id, s);
      for (const s of project.customSymbols) mergedMap.set(s.id, s);
      const mergedCustom = Array.from(mergedMap.values());
      saveStoredCustomSymbols(mergedCustom);

      return {
        projectName: project.name,
        pdfBytes,
        pageCount,
        currentPage: 0,
        pageDimensions: {},
        customSymbols: mergedCustom,
        items: project.items,
        pageScales: project.pageScales,
        past: [],
        future: [],
        selectedId: null,
        activeTool: 'select',
      };
    }),

  setProjectName: (name) => set({ projectName: name }),
}));
