import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Arrow,
  Circle,
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  Stage,
} from 'react-konva';
import type Konva from 'konva';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { FileUp, Sparkles } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import type { CalloutMarkupItem, PlacedSymbolItem, TextMarkupItem } from '../types/project';
import { loadPdfFromBytes, renderPdfPageToCanvas } from '../utils/pdfRenderer';
import { createSampleFloorplanPdf } from '../utils/sampleFloorplan';
import { CanvasItemRenderer } from './CanvasItems';

interface DraftShape {
  kind: 'line' | 'cloud' | 'callout' | 'cable';
  points: number[];
}

export const CanvasWorkspace: React.FC<{ onOpenPdfClick: () => void }> = ({ onOpenPdfClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);

  const pdfBytes = useProjectStore((s) => s.pdfBytes);
  const currentPage = useProjectStore((s) => s.currentPage);
  const activeTool = useProjectStore((s) => s.activeTool);
  const activeSymbolId = useProjectStore((s) => s.activeSymbolId);
  const selectedId = useProjectStore((s) => s.selectedId);
  const items = useProjectStore((s) => s.items);
  const pageScales = useProjectStore((s) => s.pageScales);
  const zoomCommand = useProjectStore((s) => s.zoomCommand);
  const focusItemRequest = useProjectStore((s) => s.focusItemRequest);

  const setPdfDocument = useProjectStore((s) => s.setPdfDocument);
  const setPageDimension = useProjectStore((s) => s.setPageDimension);
  const setSelectedId = useProjectStore((s) => s.setSelectedId);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const placeSymbolAt = useProjectStore((s) => s.placeSymbolAt);
  const addItem = useProjectStore((s) => s.addItem);
  const updateItem = useProjectStore((s) => s.updateItem);
  const setPendingCalibrationLine = useProjectStore((s) => s.setPendingCalibrationLine);

  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [stageScale, setStageScale] = useState(1);
  const [spacePressed, setSpacePressed] = useState(false);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageCanvas, setPageCanvas] = useState<HTMLCanvasElement | null>(null);
  const [pageDims, setPageDims] = useState<{ width: number; height: number } | null>(null);
  const pageCacheRef = useRef<Map<number, { canvas: HTMLCanvasElement; width: number; height: number }>>(
    new Map()
  );

  const [draft, setDraft] = useState<DraftShape | null>(null);
  const [editingText, setEditingText] = useState<{
    id: string;
    type: 'symbol' | 'text' | 'callout';
    value: string;
    screenX: number;
    screenY: number;
  } | null>(null);

  // Measure container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setStageSize({
          width: Math.max(200, Math.floor(entry.contentRect.width)),
          height: Math.max(200, Math.floor(entry.contentRect.height)),
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load PDF proxy whenever pdfBytes changes
  useEffect(() => {
    let cancelled = false;
    pageCacheRef.current.clear();
    setPageCanvas(null);
    setPageDims(null);

    if (!pdfBytes) {
      setPdfDoc(null);
      return;
    }

    loadPdfFromBytes(pdfBytes).then(({ doc }) => {
      if (!cancelled) {
        setPdfDoc(doc);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pdfBytes]);

  const fitPageToViewport = useCallback(
    (w: number, h: number) => {
      const padding = 48;
      const availW = Math.max(100, stageSize.width - padding * 2);
      const availH = Math.max(100, stageSize.height - padding * 2);
      const scale = Math.min(availW / w, availH / h, 1.5);
      setStageScale(scale);
      setStagePos({
        x: (stageSize.width - w * scale) / 2,
        y: (stageSize.height - h * scale) / 2,
      });
    },
    [stageSize.width, stageSize.height]
  );

  // Render current PDF page
  useEffect(() => {
    let cancelled = false;
    if (!pdfDoc) return;

    const cached = pageCacheRef.current.get(currentPage);
    if (cached) {
      setPageCanvas(cached.canvas);
      setPageDims({ width: cached.width, height: cached.height });
      setPageDimension(currentPage, cached.width, cached.height);
      return;
    }

    renderPdfPageToCanvas(pdfDoc, currentPage).then((res) => {
      if (cancelled) return;
      pageCacheRef.current.set(currentPage, res);
      setPageCanvas(res.canvas);
      setPageDims({ width: res.width, height: res.height });
      setPageDimension(currentPage, res.width, res.height);
      fitPageToViewport(res.width, res.height);
    });

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, currentPage, setPageDimension, fitPageToViewport]);

  // Handle toolbar zoom commands
  useEffect(() => {
    if (!zoomCommand || !pageDims) return;
    if (zoomCommand.type === 'fit') {
      fitPageToViewport(pageDims.width, pageDims.height);
      return;
    }
    if (zoomCommand.type === 'reset') {
      setStageScale(1);
      setStagePos({
        x: (stageSize.width - pageDims.width) / 2,
        y: (stageSize.height - pageDims.height) / 2,
      });
      return;
    }
    const factor = zoomCommand.type === 'in' ? 1.2 : 1 / 1.2;
    const oldScale = stageScale;
    const newScale = Math.max(0.1, Math.min(8, oldScale * factor));
    const center = { x: stageSize.width / 2, y: stageSize.height / 2 };
    const mousePointTo = {
      x: (center.x - stagePos.x) / oldScale,
      y: (center.y - stagePos.y) / oldScale,
    };
    setStageScale(newScale);
    setStagePos({
      x: center.x - mousePointTo.x * newScale,
      y: center.y - mousePointTo.y * newScale,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomCommand]);

  // Focus item request from Markups List
  useEffect(() => {
    if (!focusItemRequest) return;
    const item = items.find((i) => i.id === focusItemRequest.id);
    if (!item) return;
    let ix = 0;
    let iy = 0;
    if (item.type === 'symbol' || item.type === 'cloud' || item.type === 'text') {
      ix = item.x;
      iy = item.y;
    } else if (item.type === 'dimension') {
      ix = (item.x1 + item.x2) / 2;
      iy = (item.y1 + item.y2) / 2;
    } else if (item.type === 'callout' || item.type === 'cable') {
      ix = item.points[0] ?? 0;
      iy = item.points[1] ?? 0;
    }
    setStagePos({
      x: stageSize.width / 2 - ix * stageScale,
      y: stageSize.height / 2 - iy * stageScale,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusItemRequest]);

  // Spacebar pan + Escape to cancel draft
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setSpacePressed(true);
      } else if (e.key === 'Escape') {
        setDraft(null);
        setEditingText(null);
        setActiveTool('select');
      } else if (e.key === 'Enter' && draft?.kind === 'cable' && draft.points.length >= 4) {
        addItem({
          id: crypto.randomUUID(),
          type: 'cable',
          pageIndex: currentPage,
          points: draft.points,
          cableType: 'CAT6A / AV',
          color: '#38bdf8',
          strokeWidth: 2.5,
          notes: '',
        });
        setDraft(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [draft, currentPage, addItem, setActiveTool]);

  const getWorldPointer = (): { x: number; y: number } | null => {
    const stage = stageRef.current;
    if (!stage) return null;
    const pos = stage.getPointerPosition();
    if (!pos) return null;
    return {
      x: (pos.x - stagePos.x) / stageScale,
      y: (pos.y - stagePos.y) / stageScale,
    };
  };

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const scaleBy = 1.1;
    const oldScale = stageScale;
    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    const clamped = Math.max(0.1, Math.min(8, newScale));

    const mousePointTo = {
      x: (pointer.x - stagePos.x) / oldScale,
      y: (pointer.y - stagePos.y) / oldScale,
    };
    setStageScale(clamped);
    setStagePos({
      x: pointer.x - mousePointTo.x * clamped,
      y: pointer.y - mousePointTo.y * clamped,
    });
  };

  const isPanMode = activeTool === 'pan' || spacePressed;

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (isPanMode || e.evt.button === 1) return;
    const pt = getWorldPointer();
    if (!pt) return;

    if (activeTool === 'select') {
      if (e.target === e.target.getStage() || e.target.name() === 'pdf-page-bg') {
        setSelectedId(null);
      }
      return;
    }

    if (activeTool === 'place-symbol' && activeSymbolId) {
      placeSymbolAt(activeSymbolId, pt.x, pt.y, currentPage);
      return;
    }

    if (activeTool === 'text') {
      const id = crypto.randomUUID();
      const newText: TextMarkupItem = {
        id,
        type: 'text',
        pageIndex: currentPage,
        x: pt.x,
        y: pt.y,
        text: 'AV Note',
        fontSize: 14,
        color: '#f8fafc',
        fill: 'rgba(15, 23, 42, 0.9)',
      };
      addItem(newText);
      setActiveTool('select');
      setEditingText({
        id,
        type: 'text',
        value: 'AV Note',
        screenX: pt.x * stageScale + stagePos.x,
        screenY: pt.y * stageScale + stagePos.y,
      });
      return;
    }

    if (activeTool === 'calibrate' || activeTool === 'dimension') {
      setDraft({ kind: 'line', points: [pt.x, pt.y, pt.x, pt.y] });
      return;
    }

    if (activeTool === 'cloud') {
      setDraft({ kind: 'cloud', points: [pt.x, pt.y, pt.x, pt.y] });
      return;
    }

    if (activeTool === 'callout') {
      setDraft({ kind: 'callout', points: [pt.x, pt.y, pt.x, pt.y] });
      return;
    }

    if (activeTool === 'cable') {
      if (!draft || draft.kind !== 'cable') {
        setDraft({ kind: 'cable', points: [pt.x, pt.y, pt.x, pt.y] });
      } else {
        setDraft({
          kind: 'cable',
          points: [...draft.points.slice(0, -2), pt.x, pt.y, pt.x, pt.y],
        });
      }
    }
  };

  const handleMouseMove = () => {
    if (!draft) return;
    const pt = getWorldPointer();
    if (!pt) return;

    if (draft.kind === 'cable') {
      setDraft({
        kind: 'cable',
        points: [...draft.points.slice(0, -2), pt.x, pt.y],
      });
    } else {
      setDraft({
        ...draft,
        points: [draft.points[0], draft.points[1], pt.x, pt.y],
      });
    }
  };

  const handleMouseUp = () => {
    if (!draft || draft.kind === 'cable') return;
    const [x1, y1, x2, y2] = draft.points;
    const dist = Math.hypot(x2 - x1, y2 - y1);

    if (dist < 6) {
      setDraft(null);
      return;
    }

    if (draft.kind === 'line') {
      if (activeTool === 'calibrate') {
        setPendingCalibrationLine({ x1, y1, x2, y2 });
      } else if (activeTool === 'dimension') {
        addItem({
          id: crypto.randomUUID(),
          type: 'dimension',
          pageIndex: currentPage,
          x1,
          y1,
          x2,
          y2,
          color: '#f59e0b',
          strokeWidth: 2,
        });
      }
    } else if (draft.kind === 'cloud') {
      addItem({
        id: crypto.randomUUID(),
        type: 'cloud',
        pageIndex: currentPage,
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        width: Math.abs(x2 - x1),
        height: Math.abs(y2 - y1),
        color: '#ef4444',
        strokeWidth: 2.5,
        notes: '',
      });
    } else if (draft.kind === 'callout') {
      const elbowX = x2 > x1 ? x2 - 28 : x2 + 28;
      const elbowY = y2;
      const id = crypto.randomUUID();
      addItem({
        id,
        type: 'callout',
        pageIndex: currentPage,
        points: [x1, y1, elbowX, elbowY, x2, y2],
        text: 'AV Callout',
        fontSize: 13,
        color: '#38bdf8',
        strokeWidth: 2,
      });
      setActiveTool('select');
    }

    setDraft(null);
  };

  const handleDblClick = () => {
    if (draft?.kind === 'cable' && draft.points.length >= 6) {
      const finalized = draft.points.slice(0, -2);
      addItem({
        id: crypto.randomUUID(),
        type: 'cable',
        pageIndex: currentPage,
        points: finalized,
        cableType: 'CAT6A / AV',
        color: '#38bdf8',
        strokeWidth: 2.5,
        notes: '',
      });
      setDraft(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const symbolId = e.dataTransfer.getData('application/av-symbol-id');
    if (!symbolId || !stageRef.current) return;
    const rect = stageRef.current.container().getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wx = (sx - stagePos.x) / stageScale;
    const wy = (sy - stagePos.y) / stageScale;
    placeSymbolAt(symbolId, wx, wy, currentPage);
  };

  const pageItems = useMemo(
    () => items.filter((item) => item.pageIndex === currentPage),
    [items, currentPage]
  );

  const currentScale = pageScales[currentPage];

  const handleStartEditText = (item: PlacedSymbolItem | CalloutMarkupItem | TextMarkupItem) => {
    const wx =
      item.type === 'symbol'
        ? item.x
        : item.type === 'text'
          ? item.x
          : item.points[4];
    const wy =
      item.type === 'symbol'
        ? item.y
        : item.type === 'text'
          ? item.y
          : item.points[5] - 12;
    setEditingText({
      id: item.id,
      type: item.type,
      value: item.type === 'symbol' ? (item.innerText ?? '') : item.text,
      screenX: wx * stageScale + stagePos.x,
      screenY: wy * stageScale + stagePos.y,
    });
  };

  const commitInlineText = () => {
    if (!editingText) return;
    if (editingText.type === 'symbol') {
      updateItem(editingText.id, { innerText: editingText.value });
    } else {
      updateItem(editingText.id, { text: editingText.value });
    }
    setEditingText(null);
  };

  const handleLoadSample = async () => {
    const bytes = await createSampleFloorplanPdf();
    const { pageCount } = await loadPdfFromBytes(bytes);
    setPdfDocument('Conference_Room_AV_Sample.pdf', bytes, pageCount);
  };

  const cursorClass = isPanMode
    ? 'cursor-grab active:cursor-grabbing'
    : activeTool === 'select'
      ? 'cursor-default'
      : 'cursor-crosshair';

  return (
    <div
      ref={containerRef}
      className={`relative flex-1 h-full overflow-hidden bg-[#0b0e14] ${cursorClass}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {!pdfBytes ? (
        <div className="flex flex-col items-center justify-center h-full px-6 text-center">
          <div className="max-w-md p-8 rounded-xl border border-[#2a3444] bg-[#161b24] shadow-2xl">
            <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <FileUp className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-slate-100 mb-2">Load a PDF Floorplan</h2>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Open any architectural PDF floorplan to place AV symbols, calibrate real-world scale,
              draw callouts &amp; revision clouds, and export flattened PDFs or CSV BOMs.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                onClick={onOpenPdfClick}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <FileUp className="w-4 h-4" />
                Open PDF Floorplan
              </button>
              <button
                onClick={handleLoadSample}
                className="px-4 py-2 rounded-lg bg-[#1e2532] hover:bg-[#263040] border border-[#3b495e] text-slate-200 font-medium text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Try Sample Floorplan
              </button>
            </div>
          </div>
        </div>
      ) : (
        <Stage
          ref={stageRef}
          width={stageSize.width}
          height={stageSize.height}
          x={stagePos.x}
          y={stagePos.y}
          scaleX={stageScale}
          scaleY={stageScale}
          draggable={isPanMode}
          onDragEnd={(e) => {
            if (e.target === stageRef.current) {
              setStagePos({ x: e.target.x(), y: e.target.y() });
            }
          }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onDblClick={handleDblClick}
        >
          {/* Base PDF Sheet Layer */}
          <Layer>
            {pageCanvas && pageDims && (
              <KonvaImage
                name="pdf-page-bg"
                image={pageCanvas}
                width={pageDims.width}
                height={pageDims.height}
                shadowColor="rgba(0,0,0,0.6)"
                shadowBlur={24}
                shadowOffset={{ x: 0, y: 8 }}
              />
            )}
          </Layer>

          {/* Markups & AV Symbols Layer */}
          <Layer>
            {pageItems.map((item) => (
              <CanvasItemRenderer
                key={item.id}
                item={item}
                pageScale={currentScale}
                isSelected={item.id === selectedId}
                draggable={activeTool === 'select' && !spacePressed}
                onSelect={() => setSelectedId(item.id)}
                onStartEditText={handleStartEditText}
              />
            ))}
          </Layer>

          {/* Live Drawing Preview Layer */}
          <Layer listening={false}>
            {draft?.kind === 'line' && (
              <Line
                points={draft.points}
                stroke={activeTool === 'calibrate' ? '#22c55e' : '#f59e0b'}
                strokeWidth={2.5 / stageScale}
                dash={[6 / stageScale, 4 / stageScale]}
              />
            )}
            {draft?.kind === 'cloud' && (
              <Rect
                x={Math.min(draft.points[0], draft.points[2])}
                y={Math.min(draft.points[1], draft.points[3])}
                width={Math.abs(draft.points[2] - draft.points[0])}
                height={Math.abs(draft.points[3] - draft.points[1])}
                stroke="#ef4444"
                strokeWidth={2 / stageScale}
                dash={[6 / stageScale, 4 / stageScale]}
                fill="rgba(239, 68, 68, 0.08)"
              />
            )}
            {draft?.kind === 'callout' && (
              <Arrow
                points={[draft.points[2], draft.points[3], draft.points[0], draft.points[1]]}
                stroke="#38bdf8"
                fill="#38bdf8"
                strokeWidth={2 / stageScale}
                pointerLength={10 / stageScale}
                pointerWidth={8 / stageScale}
              />
            )}
            {draft?.kind === 'cable' && (
              <>
                <Line
                  points={draft.points}
                  stroke="#38bdf8"
                  strokeWidth={2.5 / stageScale}
                  dash={[8 / stageScale, 4 / stageScale]}
                />
                <Circle
                  x={draft.points[0]}
                  y={draft.points[1]}
                  radius={4 / stageScale}
                  fill="#38bdf8"
                />
              </>
            )}
          </Layer>
        </Stage>
      )}

      {/* Inline Text Editor Overlay */}
      {editingText && (
        <textarea
          autoFocus
          value={editingText.value}
          onChange={(e) => setEditingText({ ...editingText, value: e.target.value })}
          onBlur={commitInlineText}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commitInlineText();
            } else if (e.key === 'Escape') {
              setEditingText(null);
            }
          }}
          style={{
            left: Math.max(12, Math.min(stageSize.width - 220, editingText.screenX)),
            top: Math.max(12, Math.min(stageSize.height - 80, editingText.screenY)),
          }}
          className="absolute z-30 w-52 min-h-[54px] p-2 rounded bg-[#0f172a] border border-sky-400 text-slate-100 text-xs shadow-xl outline-none resize-both"
        />
      )}

      {/* Cable Run Helper Banner */}
      {activeTool === 'cable' && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-[#161b24]/95 border border-sky-500/40 text-xs text-sky-200 shadow-lg pointer-events-none">
          {draft?.kind === 'cable'
            ? 'Click to add cable vertices • Double-click or Press Enter to finish • Esc to cancel'
            : 'Click start point on floorplan to draw a cable / conduit run'}
        </div>
      )}

      {/* Place Symbol Helper Banner */}
      {activeTool === 'place-symbol' && activeSymbolId && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-[#161b24]/95 border border-emerald-500/40 text-xs text-emerald-200 shadow-lg pointer-events-none">
          Click anywhere on the floorplan to place symbol • Press Esc to return to Select
        </div>
      )}

      {/* Zoom Indicator */}
      {pdfBytes && (
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#161b24]/90 border border-[#2a3444] text-[11px] text-slate-300 pointer-events-none">
          Zoom: {Math.round(stageScale * 100)}%
        </div>
      )}
    </div>
  );
};
