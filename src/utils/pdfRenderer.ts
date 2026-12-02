import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { BASE_RENDER_SCALE } from './scaleMath';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export interface LoadedPdf {
  doc: pdfjsLib.PDFDocumentProxy;
  pageCount: number;
}

export async function loadPdfFromBytes(bytes: Uint8Array): Promise<LoadedPdf> {
  // Clone bytes so pdfjs worker transfer doesn't detach the caller's Uint8Array
  const copy = new Uint8Array(bytes);
  const loadingTask = pdfjsLib.getDocument({ data: copy });
  const doc = await loadingTask.promise;
  return { doc, pageCount: doc.numPages };
}

export async function renderPdfPageToCanvas(
  doc: pdfjsLib.PDFDocumentProxy,
  pageIndex: number
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const page = await doc.getPage(pageIndex + 1); // 1-based in pdfjs
  const viewport = page.getViewport({ scale: BASE_RENDER_SCALE });

  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not create 2D context for PDF rendering');
  }

  // White background for transparent CAD PDFs
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: ctx,
    viewport,
  }).promise;

  return {
    canvas,
    width: canvas.width,
    height: canvas.height,
  };
}
