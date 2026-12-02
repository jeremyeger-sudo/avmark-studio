import React, { useState } from 'react';
import { Ruler } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import type { ScaleUnit } from '../types/project';
import { computeScale } from '../utils/scaleMath';

export const CalibrationModal: React.FC = () => {
  const pending = useProjectStore((s) => s.pendingCalibrationLine);
  const currentPage = useProjectStore((s) => s.currentPage);
  const setPendingCalibrationLine = useProjectStore((s) => s.setPendingCalibrationLine);
  const setPageScale = useProjectStore((s) => s.setPageScale);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);

  const [distance, setDistance] = useState('24');
  const [unit, setUnit] = useState<ScaleUnit>('ft');

  if (!pending) return null;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(distance);
    const scale = computeScale(pending.x1, pending.y1, pending.x2, pending.y2, numeric, unit);
    if (scale) {
      setPageScale(currentPage, scale);
    }
    setPendingCalibrationLine(null);
    setActiveTool('select');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <form
        onSubmit={handleApply}
        className="w-full max-w-xs rounded-xl bg-[#161b24] border border-[#3b495e] p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center gap-2 text-emerald-400">
          <Ruler className="w-4 h-4" />
          <h3 className="text-sm font-semibold text-slate-100">Calibrate Page Scale</h3>
        </div>
        <p className="text-xs text-slate-400">
          Enter the real-world length of the reference line you just drew on Page {currentPage + 1}.
        </p>

        <div className="flex gap-2">
          <input
            type="number"
            step="any"
            min="0.01"
            autoFocus
            required
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            className="flex-1 px-3 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] focus:border-emerald-500 outline-none text-sm text-slate-100"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as ScaleUnit)}
            className="px-2.5 py-1.5 rounded bg-[#0f131a] border border-[#2a3444] text-sm text-slate-100 outline-none"
          >
            <option value="ft">Feet (ft)</option>
            <option value="m">Meters (m)</option>
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setPendingCalibrationLine(null);
              setActiveTool('select');
            }}
            className="px-3 py-1.5 rounded bg-[#1e2532] hover:bg-[#263040] text-xs text-slate-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white cursor-pointer"
          >
            Set Scale
          </button>
        </div>
      </form>
    </div>
  );
};
