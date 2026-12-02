import type { ProjectFileV1 } from '../types/project';

export function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function base64ToUint8(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function serializeProject(
  name: string,
  pdfBytes: Uint8Array,
  customSymbols: ProjectFileV1['customSymbols'],
  items: ProjectFileV1['items'],
  pageScales: ProjectFileV1['pageScales']
): string {
  const payload: ProjectFileV1 = {
    version: 1,
    name,
    pdfBase64: uint8ToBase64(pdfBytes),
    customSymbols,
    items,
    pageScales,
  };
  return JSON.stringify(payload);
}

export function parseProjectFile(jsonText: string): {
  project: ProjectFileV1;
  pdfBytes: Uint8Array;
} {
  const parsed = JSON.parse(jsonText) as ProjectFileV1;
  if (!parsed || parsed.version !== 1 || typeof parsed.pdfBase64 !== 'string') {
    throw new Error('Invalid .avmark.json project file.');
  }
  return {
    project: parsed,
    pdfBytes: base64ToUint8(parsed.pdfBase64),
  };
}
