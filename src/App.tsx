import React, { useEffect, useRef } from 'react';
import { CalibrationModal } from './components/CalibrationModal';
import { CanvasWorkspace } from './components/CanvasWorkspace';
import { RightInspector } from './components/RightInspector';
import { SymbolPalette } from './components/SymbolPalette';
import { ToolStrip } from './components/ToolStrip';
import { TopToolbar } from './components/TopToolbar';
import { useProjectStore } from './store/useProjectStore';
import { loadPdfFromBytes } from './utils/pdfRenderer';

export function App() {
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const setPdfDocument = useProjectStore((s) => s.setPdfDocument);
  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const selectedId = useProjectStore((s) => s.selectedId);
  const deleteItem = useProjectStore((s) => s.deleteItem);
  const duplicateSelected = useProjectStore((s) => s.duplicateSelected);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);

  const handleOpenPdfFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const { pageCount } = await loadPdfFromBytes(bytes);
      setPdfDocument(file.name, bytes, pageCount);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not open PDF file.');
    } finally {
      e.target.value = '';
    }
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) {
          e.preventDefault();
          deleteItem(selectedId);
        }
        return;
      }

      if (mod) return;
      switch (e.key.toLowerCase()) {
        case 'v':
          setActiveTool('select');
          break;
        case 'h':
          setActiveTool('pan');
          break;
        case 'k':
          setActiveTool('calibrate');
          break;
        case 'm':
          setActiveTool('dimension');
          break;
        case 'c':
          setActiveTool('callout');
          break;
        case 'r':
          setActiveTool('cloud');
          break;
        case 't':
          setActiveTool('text');
          break;
        case 'l':
          setActiveTool('cable');
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, deleteItem, duplicateSelected, undo, redo, setActiveTool]);

  return (
    <div className="w-screen h-screen flex flex-col overflow-hidden bg-[#0f131a] text-slate-100">
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleOpenPdfFile}
        className="hidden"
      />

      <TopToolbar pdfInputRef={pdfInputRef} />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <ToolStrip />
        <SymbolPalette />
        <CanvasWorkspace onOpenPdfClick={() => pdfInputRef.current?.click()} />
        <RightInspector />
      </div>

      <CalibrationModal />
    </div>
  );
}

export default App;
