import Konva from 'konva';
import { PDFDocument } from 'pdf-lib';
import type { CanvasItem, PageScale, SymbolDefinition } from '../types/project';
import { BASE_RENDER_SCALE, distance2D, formatMeasurement, polylineLength } from './scaleMath';
import { getSymbolSrc } from './symbolImageCache';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function renderPageMarkupsToPng(
  width: number,
  height: number,
  pageItems: CanvasItem[],
  symbols: SymbolDefinition[],
  pageScale: PageScale | undefined
): Promise<Uint8Array> {
  const container = document.createElement('div');
  const stage = new Konva.Stage({
    container,
    width,
    height,
  });
  const layer = new Konva.Layer();
  stage.add(layer);

  const symbolMap = new Map(symbols.map((s) => [s.id, s]));

  for (const item of pageItems) {
    if (item.type === 'symbol') {
      const def = symbolMap.get(item.symbolId);
      const group = new Konva.Group({
        x: item.x,
        y: item.y,
        width: item.width,
        height: item.height,
        rotation: item.rotation,
        offsetX: item.width / 2,
        offsetY: item.height / 2,
      });

      if (def) {
        const src = getSymbolSrc(def);
        if (src) {
          try {
            const img = await loadImage(src);
            group.add(new Konva.Image({ image: img, width: item.width, height: item.height }));
          } catch {
            group.add(
              new Konva.Rect({
                width: item.width,
                height: item.height,
                stroke: item.color,
                strokeWidth: 2,
              })
            );
          }
        }
      }

      if (def?.wallStem) {
        group.add(
          new Konva.Line({
            points: [item.width / 2, item.height, item.width / 2, item.height + 10],
            stroke: item.color,
            strokeWidth: 2.2,
            lineCap: 'round',
          })
        );
      }

      if (item.innerText) {
        group.add(
          new Konva.Text({
            x: item.width / 2,
            y: item.height / 2,
            width: item.width,
            height: item.height,
            offsetX: item.width / 2,
            offsetY: item.height / 2,
            rotation: -item.rotation,
            text: item.innerText,
            fontSize: Math.max(11, Math.min(18, Math.round(Math.min(item.width, item.height) * 0.42))),
            fontStyle: 'bold',
            fill: item.color,
            align: 'center',
            verticalAlign: 'middle',
          })
        );
      }

      if (item.deviceId && item.showDeviceTag !== false) {
        const label = new Konva.Label({
          x: item.width / 2,
          y: item.height + (def?.wallStem ? 14 : 4),
        });
        label.add(
          new Konva.Tag({
            fill: 'rgba(15, 23, 42, 0.9)',
            stroke: item.color,
            strokeWidth: 1,
            cornerRadius: 3,
            pointerDirection: 'up',
            pointerWidth: 0,
            pointerHeight: 0,
          })
        );
        label.add(
          new Konva.Text({
            text: item.deviceId,
            fontSize: 10,
            fontStyle: 'bold',
            fill: '#f8fafc',
            padding: 3,
          })
        );
        group.add(label);
      }

      layer.add(group);
    } else if (item.type === 'callout') {
      const [ax, ay, ex, ey, bx, by] = item.points;
      layer.add(
        new Konva.Arrow({
          points: [ex, ey, ax, ay],
          stroke: item.color,
          fill: item.color,
          strokeWidth: item.strokeWidth,
          pointerLength: 10,
          pointerWidth: 8,
        })
      );
      layer.add(
        new Konva.Line({
          points: [bx, by, ex, ey],
          stroke: item.color,
          strokeWidth: item.strokeWidth,
        })
      );
      const label = new Konva.Label({ x: bx, y: by - 12 });
      label.add(
        new Konva.Tag({
          fill: 'rgba(15, 23, 42, 0.92)',
          stroke: item.color,
          strokeWidth: 1.5,
          cornerRadius: 4,
        })
      );
      label.add(
        new Konva.Text({
          text: item.text || 'Callout',
          fontSize: item.fontSize,
          fill: '#f8fafc',
          padding: 6,
        })
      );
      layer.add(label);
    } else if (item.type === 'cloud') {
      layer.add(
        new Konva.Shape({
          x: item.x,
          y: item.y,
          width: item.width,
          height: item.height,
          stroke: item.color,
          strokeWidth: item.strokeWidth,
          fill: 'rgba(239, 68, 68, 0.06)',
          sceneFunc: (context, shape) => {
            const w = item.width;
            const h = item.height;
            const arcSize = 18;
            context.beginPath();
            const topCount = Math.max(2, Math.round(w / arcSize));
            const topStep = w / topCount;
            for (let i = 0; i < topCount; i++) {
              const sx = i * topStep;
              if (i === 0) context.moveTo(sx, 0);
              context.quadraticCurveTo(sx + topStep / 2, -topStep * 0.45, sx + topStep, 0);
            }
            const rightCount = Math.max(2, Math.round(h / arcSize));
            const rightStep = h / rightCount;
            for (let i = 0; i < rightCount; i++) {
              const sy = i * rightStep;
              context.quadraticCurveTo(w + rightStep * 0.45, sy + rightStep / 2, w, sy + rightStep);
            }
            for (let i = topCount - 1; i >= 0; i--) {
              const sx = (i + 1) * topStep;
              context.quadraticCurveTo(sx - topStep / 2, h + topStep * 0.45, i * topStep, h);
            }
            for (let i = rightCount - 1; i >= 0; i--) {
              const sy = (i + 1) * rightStep;
              context.quadraticCurveTo(-rightStep * 0.45, sy - rightStep / 2, 0, i * rightStep);
            }
            context.closePath();
            context.fillStrokeShape(shape);
          },
        })
      );
    } else if (item.type === 'dimension') {
      const { x1, y1, x2, y2 } = item;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const perpX = -Math.sin(angle) * 8;
      const perpY = Math.cos(angle) * 8;
      layer.add(new Konva.Line({ points: [x1, y1, x2, y2], stroke: item.color, strokeWidth: item.strokeWidth }));
      layer.add(
        new Konva.Line({
          points: [x1 - perpX, y1 - perpY, x1 + perpX, y1 + perpY],
          stroke: item.color,
          strokeWidth: item.strokeWidth,
        })
      );
      layer.add(
        new Konva.Line({
          points: [x2 - perpX, y2 - perpY, x2 + perpX, y2 + perpY],
          stroke: item.color,
          strokeWidth: item.strokeWidth,
        })
      );
      const label = new Konva.Label({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 12 });
      label.add(new Konva.Tag({ fill: 'rgba(15, 23, 42, 0.9)', stroke: item.color, strokeWidth: 1, cornerRadius: 3 }));
      label.add(
        new Konva.Text({
          text: formatMeasurement(distance2D(x1, y1, x2, y2), pageScale),
          fontSize: 11,
          fontStyle: 'bold',
          fill: '#f8fafc',
          padding: 4,
        })
      );
      layer.add(label);
    } else if (item.type === 'cable') {
      const pts = item.points;
      layer.add(
        new Konva.Line({
          points: pts,
          stroke: item.color,
          strokeWidth: item.strokeWidth,
          dash: [8, 4],
          lineCap: 'round',
          lineJoin: 'round',
        })
      );
      const midIdx = Math.floor(pts.length / 4) * 2;
      const label = new Konva.Label({ x: pts[midIdx] ?? 0, y: (pts[midIdx + 1] ?? 0) - 14 });
      label.add(new Konva.Tag({ fill: 'rgba(15, 23, 42, 0.88)', stroke: item.color, strokeWidth: 1, cornerRadius: 3 }));
      label.add(
        new Konva.Text({
          text: `${item.cableType || 'Cable'} (${formatMeasurement(polylineLength(pts), pageScale)})`,
          fontSize: 10,
          fill: '#f8fafc',
          padding: 3,
        })
      );
      layer.add(label);
    } else if (item.type === 'text') {
      const label = new Konva.Label({ x: item.x, y: item.y });
      label.add(new Konva.Tag({ fill: item.fill, stroke: item.color, strokeWidth: 1, cornerRadius: 4 }));
      label.add(new Konva.Text({ text: item.text || 'Note', fontSize: item.fontSize, fill: item.color, padding: 6 }));
      layer.add(label);
    }
  }

  layer.draw();
  const dataUrl = stage.toDataURL({ pixelRatio: 1.5 });
  stage.destroy();

  const res = await fetch(dataUrl);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function exportFlattenedPdf(
  pdfBytes: Uint8Array,
  items: CanvasItem[],
  symbols: SymbolDefinition[],
  pageScales: Record<number, PageScale>
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();

  for (let i = 0; i < pages.length; i++) {
    const pageItems = items.filter((item) => item.pageIndex === i);
    if (pageItems.length === 0) continue;

    const page = pages[i];
    const { width, height } = page.getSize();
    const worldW = Math.ceil(width * BASE_RENDER_SCALE);
    const worldH = Math.ceil(height * BASE_RENDER_SCALE);

    const pngBytes = await renderPageMarkupsToPng(
      worldW,
      worldH,
      pageItems,
      symbols,
      pageScales[i]
    );
    const pngImage = await pdfDoc.embedPng(pngBytes);
    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  return pdfDoc.save();
}

export function downloadBinaryFile(filename: string, bytes: Uint8Array, mimeType: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
