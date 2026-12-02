import { describe, expect, it } from 'vitest';
import { STANDARD_AV_SYMBOLS } from '../data/standardSymbols';
import type { CanvasItem } from '../types/project';
import { generateBomCsv } from '../utils/exportCsv';

describe('generateBomCsv', () => {
  it('aggregates BOM summary and itemized schedule with CSV escaping', () => {
    const items: CanvasItem[] = [
      {
        id: '1',
        type: 'symbol',
        pageIndex: 0,
        symbolId: 'av-display',
        x: 100,
        y: 100,
        width: 56,
        height: 22,
        rotation: 0,
        color: '#38bdf8',
        deviceId: 'DISP-01',
        label: 'Main Display',
        manufacturer: 'Sony',
        model: 'FWD-75X80L',
        mountHeight: '60" AFF',
        notes: 'Check blocking, north wall',
      },
      {
        id: '2',
        type: 'symbol',
        pageIndex: 0,
        symbolId: 'av-display',
        x: 200,
        y: 100,
        width: 56,
        height: 22,
        rotation: 0,
        color: '#38bdf8',
        deviceId: 'DISP-02',
        label: 'Side Display',
        manufacturer: 'Sony',
        model: 'FWD-75X80L',
        mountHeight: '60" AFF',
        notes: '',
      },
    ];

    const csv = generateBomCsv(items, STANDARD_AV_SYMBOLS);
    expect(csv).toContain('BILL OF MATERIALS SUMMARY');
    expect(csv).toContain('Flat Panel Display,DISP,Sony,FWD-75X80L,2');
    expect(csv).toContain('ITEMIZED DEVICE SCHEDULE');
    expect(csv).toContain('DISP-01,Flat Panel Display,Main Display,1,Sony,FWD-75X80L,"60"" AFF","Check blocking, north wall"');
  });
});
