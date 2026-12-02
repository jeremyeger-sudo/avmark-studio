import { describe, expect, it } from 'vitest';
import { computeScale, distance2D, formatMeasurement, polylineLength } from '../utils/scaleMath';

describe('scaleMath', () => {
  it('computes 2D distance and polyline length', () => {
    expect(distance2D(0, 0, 3, 4)).toBe(5);
    expect(polylineLength([0, 0, 3, 4, 3, 14])).toBe(15);
  });

  it('computes scale calibration and formats ft/in and meters', () => {
    const scaleFt = computeScale(0, 0, 240, 0, 10, 'ft');
    expect(scaleFt).toEqual({ pixelsPerUnit: 24, unit: 'ft' });

    // 120 px = 5 ft
    expect(formatMeasurement(120, scaleFt)).toBe("5' 0\"");
    // 132 px = 5.5 ft = 5' 6"
    expect(formatMeasurement(132, scaleFt)).toBe("5' 6\"");

    const scaleM = computeScale(0, 0, 100, 0, 2.5, 'm');
    expect(scaleM).toEqual({ pixelsPerUnit: 40, unit: 'm' });
    expect(formatMeasurement(100, scaleM)).toBe('2.50 m');
  });

  it('falls back to px when uncalibrated', () => {
    expect(formatMeasurement(142.6, null)).toBe('143 px');
  });
});
