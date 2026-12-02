import React from 'react';
import {
  Cloud,
  Hand,
  MessageSquare,
  MousePointer2,
  Route,
  Ruler,
  Scaling,
  Type,
} from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import type { ToolType } from '../types/project';

const TOOLS: { id: ToolType; label: string; shortcut: string; icon: React.ReactNode }[] = [
  { id: 'select', label: 'Select / Move', shortcut: 'V', icon: <MousePointer2 className="w-4 h-4" /> },
  { id: 'pan', label: 'Pan (or hold Space)', shortcut: 'H', icon: <Hand className="w-4 h-4" /> },
  { id: 'calibrate', label: 'Calibrate Scale', shortcut: 'K', icon: <Scaling className="w-4 h-4" /> },
  { id: 'dimension', label: 'Measure Dimension', shortcut: 'M', icon: <Ruler className="w-4 h-4" /> },
  { id: 'callout', label: 'Callout / Leader', shortcut: 'C', icon: <MessageSquare className="w-4 h-4" /> },
  { id: 'cloud', label: 'Revision Cloud', shortcut: 'R', icon: <Cloud className="w-4 h-4" /> },
  { id: 'text', label: 'Text Box', shortcut: 'T', icon: <Type className="w-4 h-4" /> },
  { id: 'cable', label: 'Cable / Conduit Run', shortcut: 'L', icon: <Route className="w-4 h-4" /> },
];

export const ToolStrip: React.FC = () => {
  const activeTool = useProjectStore((s) => s.activeTool);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);

  return (
    <div className="w-11 shrink-0 h-full bg-[#161b24] border-r border-[#2a3444] py-2 flex flex-col items-center gap-1.5 select-none">
      {TOOLS.map((tool) => {
        const active = activeTool === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            title={`${tool.label} (${tool.shortcut})`}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              active
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/60'
                : 'text-slate-400 hover:text-slate-100 hover:bg-[#263040]'
            }`}
          >
            {tool.icon}
          </button>
        );
      })}
    </div>
  );
};
