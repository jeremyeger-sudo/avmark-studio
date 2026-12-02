import type { CanvasItem, PlacedSymbolItem, SymbolDefinition } from '../types/project';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateBomCsv(
  items: CanvasItem[],
  symbols: SymbolDefinition[]
): string {
  const symbolMap = new Map(symbols.map((s) => [s.id, s]));
  const placed = items.filter((i): i is PlacedSymbolItem => i.type === 'symbol');

  // Group summary by symbolId + manufacturer + model
  const summaryMap = new Map<
    string,
    { symbolName: string; prefix: string; manufacturer: string; model: string; qty: number }
  >();

  for (const item of placed) {
    const def = symbolMap.get(item.symbolId);
    const key = `${item.symbolId}::${item.manufacturer}::${item.model}`;
    const existing = summaryMap.get(key);
    if (existing) {
      existing.qty += 1;
    } else {
      summaryMap.set(key, {
        symbolName: def?.name ?? item.label,
        prefix: def?.prefix ?? 'DEV',
        manufacturer: item.manufacturer,
        model: item.model,
        qty: 1,
      });
    }
  }

  const lines: string[] = [];
  lines.push('BILL OF MATERIALS SUMMARY');
  lines.push(['Symbol Type', 'Prefix', 'Manufacturer', 'Model', 'Quantity'].map(escapeCsvCell).join(','));
  for (const row of summaryMap.values()) {
    lines.push(
      [row.symbolName, row.prefix, row.manufacturer, row.model, row.qty]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  lines.push('');
  lines.push('ITEMIZED DEVICE SCHEDULE');
  lines.push(
    ['Device ID', 'Symbol Type', 'Label', 'Page', 'Manufacturer', 'Model', 'Mount Height', 'Notes']
      .map(escapeCsvCell)
      .join(',')
  );

  const sorted = [...placed].sort((a, b) =>
    a.pageIndex !== b.pageIndex ? a.pageIndex - b.pageIndex : a.deviceId.localeCompare(b.deviceId)
  );

  for (const item of sorted) {
    const def = symbolMap.get(item.symbolId);
    lines.push(
      [
        item.deviceId,
        def?.name ?? item.label,
        item.label,
        item.pageIndex + 1,
        item.manufacturer,
        item.model,
        item.mountHeight,
        item.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return lines.join('\r\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
