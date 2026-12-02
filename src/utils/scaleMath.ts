import type { PageScale, ScaleUnit } from '../types/project';

/** Base PDF render DPI (144 = 2x standard 72 DPI PDF points) */
export const BASE_PDF_DPI = 144;
export const PDF_POINTS_PER_INCH = 72;
export const BASE_RENDER_SCALE = BASE_PDF_DPI / PDF_POINTS_PER_INCH; // 2.0

export function distance2D(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function polylineLength(points: number[]): number {
  let total = 0;
  for (let i = 2; i < points.length; i += 2) {
    total += distance2D(points[i - 2], points[i - 1], points[i], points[i + 1]);
  }
  return total;
}

export function computeScale(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  realDistance: number,
  unit: ScaleUnit
): PageScale | null {
  const px = distance2D(x1, y1, x2, y2);
  if (px <= 0 || realDistance <= 0 || !Number.isFinite(realDistance)) {
    return null;
  }
  return {
    pixelsPerUnit: px / realDistance,
    unit,
  };
}

export function formatMeasurement(pixelLength: number, scale: PageScale | null | undefined): string {
  if (!scale || scale.pixelsPerUnit <= 0) {
    return `${Math.round(pixelLength)} px`;
  }
  const value = pixelLength / scale.pixelsPerUnit;
  if (scale.unit === 'ft') {
    const wholeFeet = Math.floor(value);
    let inches = Math.round((value - wholeFeet) * 12);
    if (inches === 12) {
      return `${wholeFeet + 1}' 0"`;
    }
    return `${wholeFeet}' ${inches}"`;
  }
  return `${value.toFixed(2)} m`;
}
