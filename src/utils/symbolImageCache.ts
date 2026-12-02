import { useEffect, useState } from 'react';
import type { SymbolDefinition } from '../types/project';

const imageCache = new Map<string, HTMLImageElement>();

function svgToDataUrl(svgMarkup: string): string {
  const encoded = encodeURIComponent(svgMarkup)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

export function getSymbolSrc(def: SymbolDefinition): string {
  if (def.imageDataUrl) return def.imageDataUrl;
  if (def.svgMarkup) return svgToDataUrl(def.svgMarkup);
  return '';
}

export function useSymbolImage(def: SymbolDefinition | undefined): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(() => {
    if (!def) return null;
    const src = getSymbolSrc(def);
    return imageCache.get(src) ?? null;
  });

  useEffect(() => {
    if (!def) {
      setImg(null);
      return;
    }
    const src = getSymbolSrc(def);
    if (!src) {
      setImg(null);
      return;
    }

    const cached = imageCache.get(src);
    if (cached && cached.complete) {
      setImg(cached);
      return;
    }

    let cancelled = false;
    const image = new Image();
    image.onload = () => {
      imageCache.set(src, image);
      if (!cancelled) setImg(image);
    };
    image.src = src;

    return () => {
      cancelled = true;
    };
  }, [def]);

  return img;
}
