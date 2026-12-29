import { createStore, delMany, entries, set } from "idb-keyval";
import { COLORS, uid } from "./utils";

/** Uploaded images live in IndexedDB (localStorage is too small for photos). A memory map keeps lookups synchronous. */
const db = () => createStore("kloset-media", "images");
const cache = new Map<string, string>();

export async function loadMedia() {
  try { for (const [k, v] of await entries<string, string>(db())) cache.set(k, v); } catch { /* private mode: uploads last for this visit only */ }
}
export async function saveMedia(dataUrl: string) {
  const id = uid("m");
  cache.set(id, dataUrl);
  await set(id, dataUrl, db());
  return "media:" + id;
}
export async function clearMedia() {
  const keys = [...cache.keys()];
  cache.clear();
  try { await delMany(keys, db()); } catch { /* nothing stored */ }
}
export function src(key?: string) {
  if (!key) return "";
  if (key.startsWith("media:")) return cache.get(key.slice(6)) ?? "";
  if (/^(data:|blob:|https?:|\/)/.test(key)) return key;
  return `/img/${key}.webp`;
}

async function toCanvas(file: Blob, max: number) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * s));
  c.height = Math.max(1, Math.round(bmp.height * s));
  c.getContext("2d", { willReadFrequently: true })!.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
/** Plain upload: resize and store, no processing. */
export async function storePhoto(file: Blob) {
  return saveMedia((await toCanvas(file, 1000)).toDataURL("image/webp", 0.82));
}

export interface Processed { dataUrl: string; original: string; removed: boolean; color: string }

/**
 * Real, local image work with no AI model involved: if the photo has a plain backdrop we flood-fill it away
 * from the edges, crop to what is left, and read the dominant colour from the remaining pixels.
 */
export async function processGarment(file: Blob): Promise<Processed> {
  const c = await toCanvas(file, 760);
  const original = c.toDataURL("image/webp", 0.82);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const { width: w, height: h } = c;
  const im = g.getImageData(0, 0, w, h);
  const d = im.data;
  const edge: number[] = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
  const alreadyCut = edge.filter((p) => d[p * 4 + 3] < 20).length > edge.length * 0.6;
  const med = [0, 1, 2].map((k) => edge.map((p) => d[p * 4 + k]).sort((a, b) => a - b)[edge.length >> 1]);
  const dist = (p: number) => Math.hypot(d[p * 4] - med[0], d[p * 4 + 1] - med[1], d[p * 4 + 2] - med[2]);
  const plain = edge.filter((p) => dist(p) < 38).length / edge.length;
  let removed = alreadyCut;
  const keep = new Uint8Array(w * h).fill(1);
  if (alreadyCut) { for (let p = 0; p < w * h; p++) if (d[p * 4 + 3] < 20) keep[p] = 0; }
  else if (plain > 0.82) {
    const stack = edge.filter((p) => dist(p) < 38);
    stack.forEach((p) => (keep[p] = 0));
    let cleared = stack.length;
    while (stack.length) {
      const p = stack.pop()!;
      const x = p % w;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (q < 0 || q >= w * h || !keep[q] || dist(q) >= 38) continue;
        keep[q] = 0; cleared++; stack.push(q);
      }
    }
    const share = cleared / (w * h);
    removed = share > 0.08 && share < 0.94;
  }
  if (!removed) keep.fill(1);
  const tally: Record<string, number> = {};
  const names = Object.entries(COLORS).map(([n, x]) => [n, parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)] as const);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let p = 0; p < w * h; p++) {
    const x = p % w, y = (p / w) | 0;
    if (!keep[p]) { d[p * 4 + 3] = 0; continue; }
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    const central = removed || (x > w * 0.25 && x < w * 0.75 && y > h * 0.25 && y < h * 0.75);
    if (p % 7 || !central) continue;
    let best = "Grey", bd = 1e9;
    for (const [n, r, gg, b] of names) { const e = (d[p * 4] - r) ** 2 + (d[p * 4 + 1] - gg) ** 2 + (d[p * 4 + 2] - b) ** 2; if (e < bd) { bd = e; best = n; } }
    tally[best] = (tally[best] ?? 0) + 1;
  }
  const color = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Grey";
  if (!removed) return { dataUrl: original, original, removed, color };
  // soften the cut edge by one pixel
  for (let p = w; p < w * (h - 1); p++) if (keep[p] && (!keep[p - 1] || !keep[p + 1] || !keep[p - w] || !keep[p + w])) d[p * 4 + 3] = Math.min(d[p * 4 + 3], 130);
  g.putImageData(im, 0, 0);
  const o = document.createElement("canvas");
  o.width = Math.max(1, x1 - x0 + 1); o.height = Math.max(1, y1 - y0 + 1);
  o.getContext("2d")!.drawImage(c, -x0, -y0);
  return { dataUrl: o.toDataURL("image/webp", 0.86), original, removed, color };
}
