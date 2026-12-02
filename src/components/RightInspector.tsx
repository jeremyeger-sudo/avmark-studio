import React, { useMemo, useState } from 'react';
import { Copy, Layers, RotateCw, Sliders, Trash2 } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { distance2D, formatMeasurement, polylineLength } from '../utils/scaleMath';

export const RightInspector: React.FC = () => {
  const items = useProjectStore((s) => s.items);
  const selectedId = useProjectStore((s) => s.selectedId);
  const pageScales = useProjectStore((s) => s.pageScales);
  const updateItem = useProjectStore((s) => s.updateItem);
  const deleteItem = useProjectStore((s) => s.deleteItem);
  const duplicateSelected = useProjectStore((s) => s.duplicateSelected);
  const focusItem = useProjectStore((s) => s.focusItem);
  const getSymbolById = useProjectStore((s) => s.getSymbolById);

  const [tab, setTab] = useState<'properties' | 'markups'>('properties');
  const [filterText, setFilterText] = useState('');

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? null,
    [items, selectedId]
  );

  const bomSummary = useMemo(() => {
    const counts = new Map<string, { name: string; prefix: string; count: number }>();
    for (const item of items) {
      if (item.type !== 'symbol') continue;
      const def = getSymbolById(item.symbolId);
      const key = `${item.symbolId}::${item.model}`;
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, {
          name: item.model ? `${def?.name ?? item.label} (${item.model})` : (def?.name ?? item.label),
          prefix: def?.prefix ?? 'DEV',
          count: 1,
        });
      }
    }
    return Array.from(counts.values());
  }, [items, getSymbolById]);

  const filteredItems = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      if (item.type === 'symbol') {
        return (
          item.deviceId.toLowerCase().includes(q) ||
          item.label.toLowerCase().includes(q) ||
          item.model.toLowerCase().includes(q)
        );
      }
      if (item.type === 'callout' || item.type === 'text') {
        return item.text.toLowerCase().includes(q);
      }
      if (item.type === 'cable') {
        return item.cableType.toLowerCase().includes(q);
      }
      return item.type.toLowerCase().includes(q);
    });
  }, [items, filterText]);

  return (
    <aside className="w-72 shrink-0 h-full bg-[#161b24] border-l border-[#2a3444] flex flex-col">
      {/* Tabs */}
      <div className="grid grid-cols-2 border-b border-[#2a3444]">
        <button
          onClick={() => setTab('properties')}
          className={`py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            tab === 'properties'
              ? 'border-sky-400 text-sky-300 bg-[#1e2532]/50'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Properties
        </button>
        <button
          onClick={() => setTab('markups')}
          className={`py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
            tab === 'markups'
              ? 'border-sky-400 text-sky-300 bg-[#1e2532]/50'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Markups ({items.length})
        </button>
      </div>

      {tab === 'properties' ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {!selectedItem ? (
            <div className="text-xs text-slate-500 text-center py-10 px-4 leading-relaxed">
              Select any AV symbol or markup on the floorplan to inspect and edit its properties.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between pb-2 border-b border-[#2a3444]">
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  {selectedItem.type === 'symbol' ? selectedItem.deviceId : selectedItem.type}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={duplicateSelected}
                    className="p-1.5 rounded bg-[#1e2532] hover:bg-[#263040] text-slate-300 cursor-pointer"
                    title="Duplicate (Ctrl+D)"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteItem(selectedItem.id)}
                    className="p-1.5 rounded bg-[#1e2532] hover:bg-red-500/20 text-slate-300 hover:text-red-400 cursor-pointer"
                    title="Delete (Del)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {selectedItem.type === 'symbol' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Device ID</label>
                      <input
                        type="text"
                        value={selectedItem.deviceId}
                        onChange={(e) => updateItem(selectedItem.id, { deviceId: e.target.value }, false)}
                        className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs font-mono text-slate-100 outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Rotation (°)</label>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          value={selectedItem.rotation}
                          onChange={(e) =>
                            updateItem(selectedItem.id, { rotation: Number(e.target.value) || 0 }, false)
                          }
                          className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateItem(selectedItem.id, { rotation: (selectedItem.rotation + 90) % 360 })
                          }
                          className="px-2 rounded bg-[#1e2532] hover:bg-[#263040] text-slate-300 cursor-pointer"
                          title="Rotate +90°"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Box / Symbol Text</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={selectedItem.innerText ?? ''}
                        placeholder="e.g. JBX, BB1, TP"
                        onChange={(e) =>
                          updateItem(selectedItem.id, { innerText: e.target.value }, false)
                        }
                        className="flex-1 px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs font-bold text-slate-100 outline-none focus:border-sky-500"
                      />
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={selectedItem.showDeviceTag !== false}
                          onChange={(e) =>
                            updateItem(selectedItem.id, { showDeviceTag: e.target.checked })
                          }
                          className="accent-sky-500"
                        />
                        ID Tag
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Label</label>
                    <input
                      type="text"
                      value={selectedItem.label}
                      onChange={(e) => updateItem(selectedItem.id, { label: e.target.value }, false)}
                      className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Manufacturer</label>
                      <input
                        type="text"
                        value={selectedItem.manufacturer}
                        placeholder="e.g. Sony / QSC"
                        onChange={(e) =>
                          updateItem(selectedItem.id, { manufacturer: e.target.value }, false)
                        }
                        className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Model</label>
                      <input
                        type="text"
                        value={selectedItem.model}
                        placeholder="e.g. FWD-75X80L"
                        onChange={(e) => updateItem(selectedItem.id, { model: e.target.value }, false)}
                        className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Mounting Height (AFF)</label>
                    <input
                      type="text"
                      value={selectedItem.mountHeight}
                      placeholder={'e.g. 60" AFF Center'}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { mountHeight: e.target.value }, false)
                      }
                      className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Notes</label>
                    <textarea
                      rows={3}
                      value={selectedItem.notes}
                      onChange={(e) => updateItem(selectedItem.id, { notes: e.target.value }, false)}
                      className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500 resize-y"
                    />
                  </div>
                </div>
              )}

              {(selectedItem.type === 'callout' || selectedItem.type === 'text') && (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Text</label>
                    <textarea
                      rows={3}
                      value={selectedItem.text}
                      onChange={(e) => updateItem(selectedItem.id, { text: e.target.value }, false)}
                      className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Font Size</label>
                    <input
                      type="number"
                      min={8}
                      max={48}
                      value={selectedItem.fontSize}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { fontSize: Number(e.target.value) || 13 }, false)
                      }
                      className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none"
                    />
                  </div>
                </div>
              )}

              {selectedItem.type === 'cable' && (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Cable / Conduit Type</label>
                    <input
                      type="text"
                      value={selectedItem.cableType}
                      onChange={(e) => updateItem(selectedItem.id, { cableType: e.target.value }, false)}
                      className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="p-2 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-300">
                    Measured Run:{' '}
                    <span className="font-semibold text-sky-300">
                      {formatMeasurement(
                        polylineLength(selectedItem.points),
                        pageScales[selectedItem.pageIndex]
                      )}
                    </span>
                  </div>
                </div>
              )}

              {selectedItem.type === 'dimension' && (
                <div className="p-2.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-300">
                  Measured Distance:{' '}
                  <span className="font-semibold text-amber-300">
                    {formatMeasurement(
                      distance2D(selectedItem.x1, selectedItem.y1, selectedItem.x2, selectedItem.y2),
                      pageScales[selectedItem.pageIndex]
                    )}
                  </span>
                </div>
              )}

              {selectedItem.type === 'cloud' && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Revision / Cloud Notes</label>
                  <textarea
                    rows={3}
                    value={selectedItem.notes}
                    onChange={(e) => updateItem(selectedItem.id, { notes: e.target.value }, false)}
                    className="w-full px-2 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-xs text-slate-100 outline-none focus:border-sky-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedItem.color}
                    onChange={(e) => updateItem(selectedItem.id, { color: e.target.value }, false)}
                    className="w-8 h-7 rounded bg-transparent border border-[#2a3444] cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-400">{selectedItem.color}</span>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-2.5 border-b border-[#2a3444]">
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search markups or device ID..."
              className="w-full px-2.5 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] focus:border-sky-500 outline-none text-xs text-slate-200"
            />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#232c3b]">
            {filteredItems.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No markups yet.</div>
            ) : (
              filteredItems.map((item) => {
                const isSel = item.id === selectedId;
                const title =
                  item.type === 'symbol'
                    ? `${item.deviceId} — ${item.label}`
                    : item.type === 'callout' || item.type === 'text'
                      ? `${item.type.toUpperCase()}: ${item.text}`
                      : item.type === 'cable'
                        ? `CABLE: ${item.cableType}`
                        : item.type.toUpperCase();

                return (
                  <button
                    key={item.id}
                    onClick={() => focusItem(item.id)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-[#1e2532] transition-colors cursor-pointer ${
                      isSel ? 'bg-sky-500/15 border-l-2 border-sky-400' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-200 truncate">{title}</div>
                      {item.type === 'symbol' && item.model && (
                        <div className="text-[10px] text-slate-400 truncate">
                          {item.manufacturer} {item.model}
                        </div>
                      )}
                    </div>
                    <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-[#0f131a] text-slate-400 border border-[#2a3444]">
                      P{item.pageIndex + 1}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Mini BOM Summary */}
          {bomSummary.length > 0 && (
            <div className="border-t border-[#2a3444] p-2.5 bg-[#121720] max-h-44 overflow-y-auto">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Device BOM Summary
              </div>
              <div className="space-y-1">
                {bomSummary.map((row) => (
                  <div key={row.name} className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 truncate pr-2">{row.name}</span>
                    <span className="font-mono font-semibold text-sky-300">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
