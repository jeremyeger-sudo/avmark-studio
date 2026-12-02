import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FolderOpen,
  Maximize2,
  Redo2,
  Save,
  Scaling,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { downloadTextFile, generateBomCsv } from '../utils/exportCsv';
import { downloadBinaryFile, exportFlattenedPdf } from '../utils/exportPdf';
import { loadPdfFromBytes } from '../utils/pdfRenderer';
import { parseProjectFile, serializeProject } from '../utils/projectFile';

interface TopToolbarProps {
  pdfInputRef: React.RefObject<HTMLInputElement | null>;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({ pdfInputRef }) => {
  const projectName = useProjectStore((s) => s.projectName);
  const pdfBytes = useProjectStore((s) => s.pdfBytes);
  const pageCount = useProjectStore((s) => s.pageCount);
  const currentPage = useProjectStore((s) => s.currentPage);
  const items = useProjectStore((s) => s.items);
  const customSymbols = useProjectStore((s) => s.customSymbols);
  const pageScales = useProjectStore((s) => s.pageScales);
  const past = useProjectStore((s) => s.past);
  const future = useProjectStore((s) => s.future);

  const setProjectName = useProjectStore((s) => s.setProjectName);
  const setCurrentPage = useProjectStore((s) => s.setCurrentPage);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const triggerZoom = useProjectStore((s) => s.triggerZoom);
  const getAllSymbols = useProjectStore((s) => s.getAllSymbols);
  const loadProjectData = useProjectStore((s) => s.loadProjectData);

  const projectInputRef = useRef<HTMLInputElement>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const currentScale = pageScales[currentPage];

  const handleSaveProject = () => {
    if (!pdfBytes) return;
    const json = serializeProject(projectName, pdfBytes, customSymbols, items, pageScales);
    downloadTextFile(`${projectName || 'avmark-project'}.avmark.json`, json, 'application/json');
  };

  const handleLoadProject = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { project, pdfBytes: loadedPdf } = parseProjectFile(text);
      const { pageCount: count } = await loadPdfFromBytes(loadedPdf);
      loadProjectData(project, loadedPdf, count);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to load project file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportBom = () => {
    const csv = generateBomCsv(items, getAllSymbols());
    downloadTextFile(`${projectName || 'avmark'}_BOM.csv`, csv, 'text/csv;charset=utf-8');
  };

  const handleExportPdf = async () => {
    if (!pdfBytes || exportingPdf) return;
    setExportingPdf(true);
    try {
      const outBytes = await exportFlattenedPdf(pdfBytes, items, getAllSymbols(), pageScales);
      downloadBinaryFile(`${projectName || 'avmark'}_marked.pdf`, outBytes, 'application/pdf');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to export PDF.');
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <header className="h-12 shrink-0 bg-[#161b24] border-b border-[#2a3444] px-3 flex items-center justify-between gap-3 select-none">
      {/* Left: Brand & File */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-2 pr-2 border-r border-[#2a3444]">
          <div className="w-6 h-6 rounded bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-400 font-bold text-xs">
            AV
          </div>
          <span className="font-semibold text-xs tracking-wide text-slate-100 hidden sm:inline">
            AVMark Studio
          </span>
        </div>

        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="w-36 sm:w-44 px-2 py-1 rounded bg-[#0f131a] border border-transparent hover:border-[#2a3444] focus:border-sky-500 outline-none text-xs text-slate-200 truncate"
          title="Project Name"
        />

        <button
          onClick={() => pdfInputRef.current?.click()}
          className="px-2.5 py-1.5 rounded bg-[#1e2532] hover:bg-[#263040] border border-[#2a3444] text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer"
          title="Open PDF Floorplan"
        >
          <Upload className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden md:inline">Open PDF</span>
        </button>

        <input
          ref={projectInputRef}
          type="file"
          accept=".json,.avmark.json,application/json"
          onChange={handleLoadProject}
          className="hidden"
        />
        <button
          onClick={() => projectInputRef.current?.click()}
          className="p-1.5 rounded bg-[#1e2532] hover:bg-[#263040] border border-[#2a3444] text-slate-300 cursor-pointer"
          title="Load .avmark.json Project"
        >
          <FolderOpen className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleSaveProject}
          disabled={!pdfBytes}
          className="p-1.5 rounded bg-[#1e2532] hover:bg-[#263040] disabled:opacity-40 border border-[#2a3444] text-slate-300 cursor-pointer"
          title="Save .avmark.json Project"
        >
          <Save className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center: Undo/Redo, Page Nav, Zoom, Scale */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 pr-2 border-r border-[#2a3444]">
          <button
            onClick={undo}
            disabled={past.length === 0}
            className="p-1.5 rounded hover:bg-[#263040] disabled:opacity-35 text-slate-300 cursor-pointer"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="p-1.5 rounded hover:bg-[#263040] disabled:opacity-35 text-slate-300 cursor-pointer"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {pageCount > 0 && (
          <div className="flex items-center gap-1 pr-2 border-r border-[#2a3444]">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage <= 0}
              className="p-1 rounded hover:bg-[#263040] disabled:opacity-35 text-slate-300 cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-slate-300 font-mono min-w-[54px] text-center">
              {currentPage + 1} / {pageCount}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= pageCount - 1}
              className="p-1 rounded hover:bg-[#263040] disabled:opacity-35 text-slate-300 cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {pdfBytes && (
          <div className="flex items-center gap-0.5 pr-2 border-r border-[#2a3444]">
            <button
              onClick={() => triggerZoom('out')}
              className="p-1.5 rounded hover:bg-[#263040] text-slate-300 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => triggerZoom('fit')}
              className="p-1.5 rounded hover:bg-[#263040] text-slate-300 cursor-pointer"
              title="Fit Page to Screen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => triggerZoom('in')}
              className="p-1.5 rounded hover:bg-[#263040] text-slate-300 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {pdfBytes && (
          <button
            onClick={() => setActiveTool('calibrate')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border flex items-center gap-1.5 cursor-pointer transition-colors ${
              currentScale
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
            }`}
            title="Click to calibrate scale by drawing a known distance"
          >
            <Scaling className="w-3 h-3" />
            {currentScale
              ? `Scale: ${currentScale.pixelsPerUnit.toFixed(1)} px/${currentScale.unit}`
              : 'Calibrate Scale'}
          </button>
        )}
      </div>

      {/* Right: Exports */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleExportBom}
          disabled={items.length === 0}
          className="px-2.5 py-1.5 rounded bg-[#1e2532] hover:bg-[#263040] disabled:opacity-40 border border-[#2a3444] text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer"
          title="Export Device BOM as CSV"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden lg:inline">Export BOM</span>
        </button>

        <button
          onClick={handleExportPdf}
          disabled={!pdfBytes || exportingPdf}
          className="px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
          title="Export Flattened PDF with Markups"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{exportingPdf ? 'Exporting...' : 'Export PDF'}</span>
        </button>
      </div>
    </header>
  );
};
