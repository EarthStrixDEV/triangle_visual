import LZString from "lz-string";
import type { Widget } from "@/lib/types/widget";
import type { LayoutItem } from "@/lib/types/layout";

interface ShareState {
  widgets: Record<string, Widget>;
  layouts: LayoutItem[];
}

export function encodeShareState(state: ShareState): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(state));
}

export function decodeShareState(encoded: string): ShareState | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    return JSON.parse(json) as ShareState;
  } catch {
    return null;
  }
}

export function writeShareHash(state: ShareState): string {
  const encoded = encodeShareState(state);
  window.location.hash = encoded;
  const url = window.location.href;
  navigator.clipboard.writeText(url).catch(() => {});
  return url;
}

export function readShareHash(): ShareState | null {
  const hash = window.location.hash.slice(1);
  if (!hash) return null;
  return decodeShareState(hash);
}
