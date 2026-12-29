"use client";
import type { Item, Slot } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Img } from "../ui";

export const FIGURES = [
  { id: "straight", label: "Straight", sh: 1, bu: 1, wa: 1, hi: 0.98 }, { id: "curved", label: "Curved", sh: 1.02, bu: 1.12, wa: 1.02, hi: 1.18 },
  { id: "petite", label: "Petite", sh: 0.9, bu: 0.92, wa: 0.88, hi: 0.93 }, { id: "broad", label: "Broad", sh: 1.18, bu: 1.12, wa: 1.18, hi: 1 },
] as const;
export const TONES = [{ id: "plaster", c: "#e9e3d9" }, { id: "sand", c: "#e0c4a8" }, { id: "umber", c: "#a97e60" }, { id: "espresso", c: "#6d4c3c" }, { id: "blue", c: "#b9c8d1" }];

/** Mirrors a set of [halfWidth, y] points through a smooth closed curve. */
function body(pts: [number, number][]) {
  const all = [...pts.map(([w, y]) => [150 + w, y]), ...[...pts].reverse().map(([w, y]) => [150 - w, y])];
  let d = `M${all[0]}`;
  for (let i = 0; i < all.length - 1; i++) { const p0 = all[i - 1] ?? all[i], p1 = all[i], p2 = all[i + 1], p3 = all[i + 2] ?? p2; d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; }
  return d + "Z";
}
function Figure({ f, tone }: { f: (typeof FIGURES)[number]; tone: string }) {
  const torso = body([[11, 84], [12, 104], [20, 114], [50 * f.sh, 126], [55 * f.sh, 142], [44 * f.bu, 176], [43 * f.bu, 196], [32 * f.wa, 244], [35 * f.wa, 262], [49 * f.hi, 306], [50 * f.hi, 334], [44 * f.hi, 356], [8, 366]]);
  const h = f.hi, sx = 50 * f.sh;
  const leg = `M${150 + 1} 340C${150 + 50 * h} 318 ${150 + 53 * h} 352 ${150 + 49 * h} 392C${150 + 46 * h} 440 ${150 + 37 * h} 470 ${150 + 36 * h} 500C${150 + 39 * h} 540 ${150 + 33 * h} 590 ${150 + 27 * h} 652C${150 + 27 * h} 664 ${150 + 33 * h} 678 ${150 + 33 * h} 690C${150 + 30 * h} 700 ${150 + 14 * h} 700 ${150 + 13 * h} 690C${150 + 13 * h} 676 ${150 + 14 * h} 664 ${150 + 13 * h} 650C${150 + 11 * h} 600 ${150 + 6 * h} 545 ${150 + 10 * h} 502C${150 + 9 * h} 470 ${150 + 3} 420 ${150 + 1} 366Z`;
  const arm = `M${150 + sx - 8} 126C${150 + sx + 10} 128 ${150 + sx + 13} 150 ${150 + sx + 15} 176C${150 + sx + 18} 210 ${150 + sx + 24} 236 ${150 + sx + 28} 262C${150 + sx + 33} 296 ${150 + sx + 36} 320 ${150 + sx + 38} 344C${150 + sx + 44} 358 ${150 + sx + 44} 380 ${150 + sx + 36} 390C${150 + sx + 28} 392 ${150 + sx + 26} 366 ${150 + sx + 27} 346C${150 + sx + 20} 318 ${150 + sx + 14} 296 ${150 + sx + 10} 268C${150 + sx + 2} 236 ${150 + sx - 6} 200 ${150 + sx - 8} 160Z`;
  return (
    <svg viewBox="0 0 300 720" className="absolute inset-0 size-full" aria-hidden>
      <defs><linearGradient id={"mq" + tone.slice(1)} x1="0" x2="1"><stop offset="0" stopColor="#493B35" stopOpacity=".2" /><stop offset=".35" stopColor="#fff" stopOpacity=".18" /><stop offset=".7" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#493B35" stopOpacity=".24" /></linearGradient></defs>
      <ellipse cx="150" cy="700" rx="86" ry="9" fill="#493B35" opacity=".1" />
      {[tone, `url(#mq${tone.slice(1)})`].map((fill) => <g key={fill} fill={fill}><path d={arm} /><path d={arm} transform="matrix(-1 0 0 1 300 0)" /><path d={leg} /><path d={leg} transform="matrix(-1 0 0 1 300 0)" /><path d={torso} /><path d="M150 18C172 18 181 35 180 54C179 76 165 97 150 97C135 97 121 76 120 54C119 35 128 18 150 18Z" /></g>)}
      <path d="M150 122v232M118 244c20 7 44 7 64 0" stroke="#493B35" strokeOpacity=".12" fill="none" />
    </svg>
  );
}
export interface Fit { dx: number; dy: number; s: number }
/** Placement in the 300×720 figure space: centre x, top y, width, max height. Visual mock-up only. */
function place(i: Item): { cx: number; y: number; w: number; h: number; z: number } {
  const n = i.name.toLowerCase(), c = i.category;
  switch (i.slot) {
    case "outer": return /coat|puffer/.test(n) ? { cx: 150, y: 104, w: 214, h: 330, z: 6 } : { cx: 150, y: 106, w: 212, h: 218, z: 6 };
    case "top": return /cami|shell|slip/.test(n) ? { cx: 150, y: 112, w: 122, h: 178, z: 4 } : /kurti|tunic/.test(n) ? { cx: 150, y: 108, w: 200, h: 290, z: 4 } : c === "T-shirts" ? { cx: 150, y: 112, w: 164, h: 200, z: 4 } : { cx: 150, y: /neck|hoodie/.test(n) ? 88 : 110, w: 206, h: /neck|hoodie/.test(n) ? 236 : 208, z: 4 };
    case "one": return /maxi|gown|abaya|embroidered kurta|column|linen/.test(n) ? { cx: 150, y: 112, w: 208, h: 520, z: 4 } : { cx: 150, y: 114, w: 200, h: 350, z: 4 };
    case "bottom": return c === "Skirts" ? /mini/.test(n) ? { cx: 150, y: 250, w: 156, h: 150, z: 3 } : /pencil|column/.test(n) ? { cx: 150, y: 248, w: 150, h: 220, z: 3 } : { cx: 150, y: 246, w: 232, h: /maxi/.test(n) ? 390 : 280, z: 3 } : { cx: 150, y: 246, w: 190, h: 428, z: 3 };
    case "shoes": return { cx: 150, y: 634, w: 106, h: 76, z: 5 };
    case "bag": return { cx: 252, y: 338, w: 92, h: 130, z: 7 };
    case "jewel": return /necklace|pendant/.test(n) ? { cx: 150, y: 104, w: 52, h: 66, z: 8 } : /bracelet/.test(n) ? { cx: 60, y: 334, w: 30, h: 26, z: 8 } : { cx: 189, y: 66, w: 20, h: 36, z: 8 };
    default: return /glasses/.test(n) ? { cx: 150, y: 44, w: 62, h: 26, z: 9 } : /beanie|cap|hat|panama/.test(n) ? { cx: 150, y: 0, w: 78, h: 54, z: 9 } : /watch/.test(n) ? { cx: 60, y: 326, w: 24, h: 42, z: 8 } : /shawl/.test(n) ? { cx: 98, y: 118, w: 74, h: 330, z: 7 } : { cx: 150, y: 96, w: 74, h: 80, z: 8 };
  }
}
export function Mannequin({ items, figure = "straight", tone = "plaster", fits = {}, selected, onSelect, className }: { items: Item[]; figure?: string; tone?: string; fits?: Record<string, Fit>; selected?: string | null; onSelect?: (id: string) => void; className?: string }) {
  const f = FIGURES.find((x) => x.id === figure) ?? FIGURES[0], t = TONES.find((x) => x.id === tone) ?? TONES[0];
  const order: Slot[] = ["shoes", "bottom", "top", "one", "outer", "bag", "jewel", "acc"];
  return (
    <div className={cn("relative mx-auto aspect-[300/720]", className)} role="img" aria-label={`2D mannequin wearing ${items.map((i) => i.name).join(", ") || "nothing yet"}`}>
      <Figure f={f} tone={t.c} />
      {[...items].sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot)).map((i) => {
        const p = place(i), a = fits[i.id] ?? { dx: 0, dy: 0, s: 1 };
        const wide = ["outer", "top"].includes(i.slot) ? f.sh : ["bottom", "one"].includes(i.slot) ? (f.hi + f.sh) / 2 : 1;
        const w = p.w * a.s * wide, h = p.h * a.s;
        return <button key={i.id} type="button" tabIndex={onSelect ? 0 : -1} aria-label={`Adjust ${i.name}`} onClick={() => onSelect?.(i.id)} className={cn("absolute rounded", !onSelect && "pointer-events-none", selected === i.id && "outline-2 outline-dashed outline-offset-2 outline-blue")} style={{ left: `${((p.cx - w / 2 + a.dx) / 300) * 100}%`, top: `${((p.y + a.dy) / 720) * 100}%`, width: `${(w / 300) * 100}%`, height: `${(h / 720) * 100}%`, zIndex: p.z }}><Img k={i.img} alt="" className={cn("size-full animate-fade", i.slot === "shoes" ? "object-contain object-bottom" : i.slot === "bottom" || i.slot === "one" || i.slot === "top" || i.slot === "outer" ? "object-contain object-top" : "object-contain")} /></button>;
      })}
    </div>
  );
}
