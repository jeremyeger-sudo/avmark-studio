export type SymbolCategory =
  | 'DBE AV Devices'
  | 'DBE Backboxes & JBX'
  | 'DBE Floor & Power'
  | 'Video'
  | 'Audio'
  | 'Control'
  | 'Infrastructure'
  | 'Custom';

export interface SymbolDefinition {
  id: string;
  name: string;
  category: SymbolCategory;
  prefix: string;
  /** Inline SVG string for standard or uploaded SVG symbols */
  svgMarkup?: string;
  /** Data URL for uploaded raster PNG/JPEG symbols */
  imageDataUrl?: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultColor: string;
  /** Default text rendered upright inside the symbol box/circle */
  defaultText?: string;
  /** True for wall-mounted devices that need a short red wall-mount stem line */
  wallStem?: boolean;
  isCustom?: boolean;
}

export type ToolType =
  | 'select'
  | 'pan'
  | 'calibrate'
  | 'dimension'
  | 'callout'
  | 'cloud'
  | 'text'
  | 'cable'
  | 'place-symbol';

export type ScaleUnit = 'ft' | 'm';

export interface PageScale {
  pixelsPerUnit: number;
  unit: ScaleUnit;
}

export interface BaseItem {
  id: string;
  pageIndex: number;
  color: string;
}

export interface PlacedSymbolItem extends BaseItem {
  type: 'symbol';
  symbolId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  deviceId: string;
  /** Editable text displayed inside the symbol (kept upright on rotation) */
  innerText?: string;
  /** Whether to show the external deviceId pill below the symbol */
  showDeviceTag?: boolean;
  label: string;
  manufacturer: string;
  model: string;
  mountHeight: string;
  notes: string;
}

export interface CalloutMarkupItem extends BaseItem {
  type: 'callout';
  /** [anchorX, anchorY, elbowX, elbowY, boxX, boxY] */
  points: [number, number, number, number, number, number];
  text: string;
  fontSize: number;
  strokeWidth: number;
}

export interface CloudMarkupItem extends BaseItem {
  type: 'cloud';
  x: number;
  y: number;
  width: number;
  height: number;
  strokeWidth: number;
  notes: string;
}

export interface DimensionMarkupItem extends BaseItem {
  type: 'dimension';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  strokeWidth: number;
}

export interface CableRunMarkupItem extends BaseItem {
  type: 'cable';
  /** Flat array [x1, y1, x2, y2, ...] */
  points: number[];
  cableType: string;
  strokeWidth: number;
  notes: string;
}

export interface TextMarkupItem extends BaseItem {
  type: 'text';
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fill: string;
}

export type CanvasItem =
  | PlacedSymbolItem
  | CalloutMarkupItem
  | CloudMarkupItem
  | DimensionMarkupItem
  | CableRunMarkupItem
  | TextMarkupItem;

export interface ProjectFileV1 {
  version: 1;
  name: string;
  pdfBase64: string;
  customSymbols: SymbolDefinition[];
  items: CanvasItem[];
  pageScales: Record<number, PageScale>;
}
