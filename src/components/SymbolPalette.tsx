import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Search, Trash2, Upload } from 'lucide-react';
import { DBE_BLUEBEAM_SYMBOLS } from '../data/dbeSymbols';
import { STANDARD_AV_SYMBOLS } from '../data/standardSymbols';
import { useProjectStore } from '../store/useProjectStore';
import type { SymbolCategory, SymbolDefinition } from '../types/project';
import { getSymbolSrc } from '../utils/symbolImageCache';

const CATEGORIES: SymbolCategory[] = [
  'DBE AV Devices',
  'DBE Backboxes & JBX',
  'DBE Floor & Power',
  'Video',
  'Audio',
  'Control',
  'Infrastructure',
  'Custom',
];

export const SymbolPalette: React.FC = () => {
  const customSymbols = useProjectStore((s) => s.customSymbols);
  const activeTool = useProjectStore((s) => s.activeTool);
  const activeSymbolId = useProjectStore((s) => s.activeSymbolId);
  const selectSymbolForPlacement = useProjectStore((s) => s.selectSymbolForPlacement);
  const addCustomSymbol = useProjectStore((s) => s.addCustomSymbol);
  const removeCustomSymbol = useProjectStore((s) => s.removeCustomSymbol);

  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [uploadOpen, setUploadOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrefix, setCustomPrefix] = useState('CUST');
  const [customPreview, setCustomPreview] = useState<{ svgMarkup?: string; imageDataUrl?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allSymbols = useMemo(
    () => [...DBE_BLUEBEAM_SYMBOLS, ...STANDARD_AV_SYMBOLS, ...customSymbols],
    [customSymbols]
  );

  const filteredByCat = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map: Record<SymbolCategory, SymbolDefinition[]> = {
      'DBE AV Devices': [],
      'DBE Backboxes & JBX': [],
      'DBE Floor & Power': [],
      Video: [],
      Audio: [],
      Control: [],
      Infrastructure: [],
      Custom: [],
    };
    for (const sym of allSymbols) {
      if (q && !sym.name.toLowerCase().includes(q) && !sym.prefix.toLowerCase().includes(q)) {
        continue;
      }
      map[sym.category].push(sym);
    }
    return map;
  }, [allSymbols, query]);

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const baseName = file.name.replace(/\.[^.]+$/, '');
    if (!customName) setCustomName(baseName);

    if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCustomPreview({ svgMarkup: reader.result });
        }
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCustomPreview({ imageDataUrl: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCustomSymbol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPreview || !customName.trim()) return;
    const sym: SymbolDefinition = {
      id: `custom-${crypto.randomUUID()}`,
      name: customName.trim(),
      category: 'Custom',
      prefix: (customPrefix.trim() || 'CUST').toUpperCase(),
      ...customPreview,
      defaultWidth: 40,
      defaultHeight: 40,
      defaultColor: '#38bdf8',
      isCustom: true,
    };
    addCustomSymbol(sym);
    setUploadOpen(false);
    setCustomName('');
    setCustomPrefix('CUST');
    setCustomPreview(null);
    selectSymbolForPlacement(sym.id);
  };

  return (
    <aside className="w-64 shrink-0 h-full bg-[#161b24] border-r border-[#2a3444] flex flex-col select-none">
      <div className="p-3 border-b border-[#2a3444] flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          AV Symbols
        </span>
        <button
          onClick={() => setUploadOpen(true)}
          className="px-2 py-1 rounded bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
          title="Import custom SVG or PNG symbol"
        >
          <Plus className="w-3.5 h-3.5" />
          Custom
        </button>
      </div>

      {/* Search */}
      <div className="p-2.5 border-b border-[#2a3444]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter symbols (DISP, SPK...)"
            className="w-full pl-8 pr-2.5 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] focus:border-sky-500 outline-none text-xs text-slate-200 placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {CATEGORIES.map((cat) => {
          const list = filteredByCat[cat];
          if (list.length === 0 && cat !== 'Custom') return null;
          const isCollapsed = collapsed[cat];

          return (
            <div key={cat} className="rounded-lg border border-[#232c3b] bg-[#121720]">
              <button
                onClick={() => setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }))}
                className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs font-medium text-slate-300 hover:bg-[#1e2532] rounded-t-lg cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  {isCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  {cat}
                </span>
                <span className="text-[10px] text-slate-500">{list.length}</span>
              </button>

              {!isCollapsed && (
                <div className="p-1.5 grid grid-cols-2 gap-1.5">
                  {list.length === 0 ? (
                    <button
                      onClick={() => setUploadOpen(true)}
                      className="col-span-2 py-3 px-2 rounded border border-dashed border-[#2a3444] hover:border-sky-500/50 text-[11px] text-slate-400 hover:text-sky-300 flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      Upload SVG / PNG
                    </button>
                  ) : (
                    list.map((sym) => {
                      const isActive =
                        activeTool === 'place-symbol' && activeSymbolId === sym.id;
                      const src = getSymbolSrc(sym);
                      return (
                        <div
                          key={sym.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/av-symbol-id', sym.id);
                          }}
                          onClick={() => selectSymbolForPlacement(sym.id)}
                          title={`${sym.name} (${sym.prefix}) — Click to place or drag onto floorplan`}
                          className={`group relative p-2 rounded-md border text-center cursor-pointer transition-colors flex flex-col items-center gap-1.5 ${
                            isActive
                              ? 'bg-sky-500/15 border-sky-400 text-sky-200'
                              : 'bg-[#161b24] border-[#263040] hover:border-slate-500 text-slate-300'
                          }`}
                        >
                          {sym.isCustom && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeCustomSymbol(sym.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 absolute top-1 right-1 p-0.5 rounded bg-slate-900/80 text-slate-400 hover:text-red-400"
                              title="Remove custom symbol"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                          <div className="relative w-8 h-8 flex items-center justify-center pointer-events-none">
                            <img
                              src={src}
                              alt={sym.name}
                              className="w-8 h-8 object-contain"
                            />
                            {sym.defaultText && (
                              <span
                                style={{ color: sym.defaultColor }}
                                className="absolute inset-0 flex items-center justify-center text-[8px] font-bold leading-none"
                              >
                                {sym.defaultText}
                              </span>
                            )}
                          </div>
                          <div className="w-full truncate text-[10px] font-medium leading-tight">
                            {sym.name}
                          </div>
                          <div className="text-[9px] text-slate-500 font-mono">{sym.prefix}</div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-2.5 border-t border-[#2a3444] text-[10px] text-slate-400 leading-snug">
        Tip: Drag symbols onto the floorplan, or click a symbol and click on the sheet.
      </div>

      {/* Custom Symbol Upload Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCustomSymbol}
            className="w-full max-w-sm rounded-xl bg-[#161b24] border border-[#3b495e] p-5 shadow-2xl space-y-4"
          >
            <h3 className="text-sm font-semibold text-slate-100">Import Custom AV Symbol</h3>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Symbol File (SVG or PNG)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png"
                onChange={handleFilePicked}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 rounded-lg border border-dashed border-[#3b495e] hover:border-sky-400 bg-[#0f131a] text-xs text-slate-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-sky-400" />
                {customPreview ? 'Change File...' : 'Choose SVG or PNG File'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Symbol Name</label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Ceiling Array Mic"
                  className="w-full px-2.5 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] focus:border-sky-500 outline-none text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">ID Prefix</label>
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={customPrefix}
                  onChange={(e) => setCustomPrefix(e.target.value.toUpperCase())}
                  placeholder="MIC"
                  className="w-full px-2.5 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] focus:border-sky-500 outline-none text-xs font-mono text-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="px-3 py-1.5 rounded bg-[#1e2532] hover:bg-[#263040] text-xs text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!customPreview || !customName.trim()}
                className="px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-xs font-medium text-white cursor-pointer"
              >
                Add to Palette
              </button>
            </div>
          </form>
        </div>
      )}
    </aside>
  );
};
