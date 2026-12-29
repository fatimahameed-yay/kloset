import type { Category, Item, Occasion, Outfit, Piece, Product, Season, Slot } from "./types";
import { CATEGORIES } from "./types";
import { COLORS, NEUTRALS, daysSince } from "./utils";

/** Ready to wear today: still owned, and not outgrown, too big or packed away. */
export const wearable = (i: Item) => i.status === "active" && (!i.fit || i.fit === "Currently fits");

/** Rule-based styling. Nothing in this file calls an AI model. */
type Wearable = Pick<Item, "id" | "name" | "slot" | "color" | "seasons" | "occasions" | "category">;

const HUE: Record<string, number> = { Red: 0, Burgundy: 345, Pink: 350, Orange: 20, Mustard: 42, Olive: 58, Green: 120, Teal: 182, Blue: 210, Purple: 270 };
export function harmony(a: string, b: string) {
  if (a === b) return NEUTRALS.includes(a) ? 0.85 : 0.6;
  const na = NEUTRALS.includes(a), nb = NEUTRALS.includes(b);
  if (na && nb) return (a === "Navy" && b === "Black") || (a === "Black" && b === "Navy") ? 0.6 : 1;
  if (na || nb) return 0.95;
  const d = Math.abs(HUE[a] - HUE[b]) % 360, h = Math.min(d, 360 - d);
  return h < 35 ? 0.75 : h > 150 ? 0.65 : 0.3;
}
export const currentSeason = (): Season => (["Winter", "Winter", "Spring", "Spring", "Summer", "Summer", "Summer", "Summer", "Autumn", "Autumn", "Winter", "Winter"] as Season[])[new Date().getMonth()];

export interface Brief { occasion?: Occasion; season?: Season; colors?: string[]; must?: string[]; minimal?: boolean; bold?: boolean; stale?: boolean; formal?: boolean; relaxed?: boolean; traditional?: boolean; variant?: number }
const FORMAL = /blazer|tailored|pump|heel|structured|box bag|silk|satin|pleated|loafer|watch|column|gown/i;
const RELAXED = /hoodie|tee|jean|sneaker|denim|canvas|backpack|beanie|flannel|slides|plimsoll/i;

function score(i: Item, b: Brief, picked: Item[]) {
  let s = 0;
  if (b.occasion) s += i.occasions.includes(b.occasion) ? 3 : -4;
  if (b.season) s += i.seasons.includes(b.season) ? 2 : -5;
  if (b.colors?.length) s += b.colors.includes(i.color) ? 2.5 : 0;
  if (b.minimal) s += NEUTRALS.includes(i.color) ? 2 : -2.5;
  if (b.bold) s += NEUTRALS.includes(i.color) ? -1.5 : 2.5;
  if (b.formal) s += FORMAL.test(i.name) ? 2 : RELAXED.test(i.name) ? -3 : 0;
  if (b.relaxed) s += RELAXED.test(i.name) ? 2 : FORMAL.test(i.name) ? -1.5 : 0;
  if (b.stale) { const d = daysSince(i.lastWorn); s += d > 60 ? 4 : d > 30 ? 1.5 : -4; }
  for (const p of picked) s += harmony(p.color, i.color) * 2.4 - 1.4;
  return s + (i.fav ? 0.4 : 0);
}
export function buildOutfit(items: Item[], b: Brief): Item[] {
  const picked: Item[] = [];
  const pool = items.filter(wearable);
  const v = b.variant ?? 0;
  for (const id of b.must ?? []) { const i = pool.find((x) => x.id === id); if (i && !picked.some((p) => p.slot === i.slot)) picked.push(i); }
  const has = (s: Slot) => picked.some((p) => p.slot === s);
  const take = (slot: Slot, offset = 0, min = -Infinity, filter: (i: Item) => boolean = () => true) => {
    if (has(slot)) return;
    const r = pool.filter((i) => i.slot === slot && filter(i)).map((i) => ({ i, s: score(i, b, picked) })).sort((x, y) => y.s - x.s);
    if (!r.length) return;
    const c = r[offset % Math.min(r.length, 4)];
    if (c.s >= min) picked.push(c.i);
  };
  const festive = b.traditional || b.occasion === "Festive";
  if (!has("top") && !has("bottom")) {
    if (festive) take("one", v, -Infinity, (i) => i.category === "Traditional wear");
    else if (v % 3 === 2 && b.season !== "Winter") take("one", v);
  }
  if (!has("one")) { take("bottom", v); take("top", v); }
  if ((b.season === "Winter" || b.season === "Autumn" || b.occasion === "Work") && !festive) take("outer", v, -2);
  take("shoes", v); take("bag", v);
  if (festive || b.occasion === "Evening" || b.bold) take("jewel", v); else take("acc", v, 1);
  return picked;
}

export interface Reply { text: string; name: string; items: Item[]; brief: Brief }
export function answer(prompt: string, items: Item[], variant = 0): Reply {
  const q = prompt.toLowerCase();
  const pool = items.filter(wearable);
  const b: Brief = { variant, season: currentSeason() };
  const bits: string[] = [];
  if (/work|office|meeting|interview|board|corporate/.test(q)) { b.occasion = "Work"; b.formal = true; }
  else if (/eid|mehndi|festive|wedding|walima|baraat|nikkah|traditional|desi/.test(q)) { b.occasion = "Festive"; b.traditional = true; }
  else if (/dinner|date|party|evening|night/.test(q)) { b.occasion = "Evening"; b.formal = true; }
  else if (/uni|campus|class|lecture|school/.test(q)) { b.occasion = "University"; b.relaxed = true; }
  else if (/travel|airport|flight|vacation|trip|holiday/.test(q)) { b.occasion = "Travel"; b.relaxed = true; }
  else if (/brunch|casual|coffee|errand|weekend|everyday|lunch/.test(q)) { b.occasion = "Everyday"; b.relaxed = true; }
  if (/winter|cold/.test(q)) b.season = "Winter"; else if (/summer|hot|heat/.test(q)) b.season = "Summer"; else if (/spring/.test(q)) b.season = "Spring"; else if (/autumn|fall/.test(q)) b.season = "Autumn";
  if (/minimal|simple|quiet|neutral/.test(q)) b.minimal = true;
  if (/bold|colou?rful|bright|statement/.test(q)) b.bold = true;
  if (/elegant|formal|smart|polished/.test(q)) b.formal = true;
  if (/haven.?t worn|not worn|recently|forgotten|neglected/.test(q)) b.stale = true;
  const stop = new Set(["with", "wear", "style", "something", "using", "look", "outfit", "create", "should", "what", "from", "this", "that", "some", "have", "give", "want", "very", "work"]);
  const words = q.match(/[a-zé]{3,}/g)?.filter((w) => !stop.has(w)) ?? [];
  const hits = /\b(my|using|with|around|wear the)\b/.test(q) ? pool.map((i) => ({ i, n: words.filter((w) => (i.name + " " + i.category).toLowerCase().includes(w.replace(/s$/, ""))).length })).filter((h) => h.n >= 2 || (h.n === 1 && words.length <= 2)).sort((x, y) => y.n - x.n) : [];
  if (hits.length) { b.must = [hits[0].i.id]; bits.push(`I started with your ${hits[0].i.name.toLowerCase()} and built around it.`); }
  b.colors = Object.keys(COLORS).filter((c) => q.includes(c.toLowerCase()) && !hits.length);
  const got = buildOutfit(items, b);
  if (got.length < 2) return { text: "There is not enough in your closet to build that yet. Add a few more pieces and ask me again.", name: "", items: [], brief: b };
  const names = got.map((i) => i.name.toLowerCase());
  const hero = got.find((i) => i.slot === "one") ?? got.find((i) => i.slot === "top") ?? got[0];
  const stale = [...got].sort((a, c) => daysSince(c.lastWorn) - daysSince(a.lastWorn))[0];
  if (!hits.length) bits.push(b.stale ? "These have been waiting for a turn." : b.occasion === "Festive" ? "Let one piece carry the celebration and keep the rest calm." : b.occasion === "Work" ? "Clean lines first, comfort a close second." : b.minimal ? "Few colours, good texture, nothing extra." : b.bold ? "One strong colour, then pieces that let it speak." : "Easy pieces that you can move in.");
  bits.push(`Try the ${names.slice(0, -1).join(", ")} and ${names.at(-1)}.`);
  const pals = [...new Set(got.map((i) => i.color.toLowerCase()))].slice(0, 3);
  bits.push(pals.length > 1 ? `The palette stays close to ${pals.slice(0, -1).join(", ")} and ${pals.at(-1)}.` : `It is one clean column of ${pals[0]}.`);
  const d = daysSince(stale.lastWorn);
  if (d > 45 && d < Infinity) bits.push(`Bonus: you have not worn the ${stale.name.toLowerCase()} in ${d} days.`);
  return { text: bits.join(" "), name: `${b.occasion ?? (b.minimal ? "Minimal" : b.season)} look, ${hero.color.toLowerCase()} ${hero.category.toLowerCase().replace(/s$/, "")}`, items: got, brief: b };
}

// ---- Shopping -------------------------------------------------------------
const PAIRS: Record<Slot, Slot[]> = { top: ["bottom", "outer", "shoes", "bag"], bottom: ["top", "outer", "shoes", "bag"], one: ["shoes", "bag", "outer", "jewel"], outer: ["top", "bottom", "one", "shoes"], shoes: ["bottom", "one", "top", "bag"], bag: ["one", "top", "bottom", "shoes"], acc: ["top", "outer", "one", "bottom"], jewel: ["one", "top", "shoes", "bag"] };
export function compat(p: Wearable, items: Item[]) {
  const pool = items.filter(wearable);
  const rated = pool.filter((i) => PAIRS[p.slot].includes(i.slot)).map((i) => {
    const season = i.seasons.some((s) => p.seasons.includes(s)), occ = i.occasions.some((o) => p.occasions.includes(o));
    return { i, s: harmony(p.color, i.color) * (season ? 1 : 0.4) * (occ ? 1 : 0.55) };
  }).sort((a, b) => b.s - a.s);
  const matches = rated.filter((r) => r.s >= 0.75).map((r) => r.i);
  const twins = pool.filter((i) => i.category === p.category && i.color === p.color);
  const ratio = rated.length ? matches.length / rated.length : 0;
  const raw = Math.round(40 + ratio * 75 - twins.length * 14);
  const value = Math.max(12, Math.min(97, rated.length ? raw : 12));
  const verdict = twins.length >= 2 ? "You already own this look" : value >= 75 ? "Yes, it will earn its place" : value >= 52 ? "It works, with a little thought" : "Hard to wear with what you own";
  return { value, verdict, matches, twins };
}
export function looksWith(p: Wearable, items: Item[], n = 3): Item[][] {
  const fake = { ...(p as Item), status: "active" as const, lastWorn: null, fav: false };
  const pool = [fake, ...items.filter((i) => wearable(i) && i.id !== p.id)];
  const out: Item[][] = [];
  for (let v = 0; v < n; v++) out.push(buildOutfit(pool, { must: [p.id], season: p.seasons.includes(currentSeason()) ? currentSeason() : p.seasons[0], occasion: p.occasions[v % p.occasions.length], variant: v }));
  return out;
}

// ---- Insights ---------------------------------------------------------------
export function countBy<T>(rows: T[], f: (r: T) => string) {
  const m = new Map<string, number>();
  rows.forEach((r) => m.set(f(r), (m.get(f(r)) ?? 0) + 1));
  return [...m].map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n);
}
/** Children need the right count in the right size, so their gaps are about growth rather than colour. */
export function kidGaps(items: Item[]): { title: string; body: string; category?: Category }[] {
  const a = items.filter(wearable), out = items.filter((i) => i.status === "active" && i.fit === "Too small"), next = items.filter((i) => i.status === "active" && i.fit === "Too large"), g: { title: string; body: string; category?: Category }[] = [];
  const outer = a.filter((i) => i.slot === "outer" && i.seasons.includes(currentSeason())), shoes = a.filter((i) => i.slot === "shoes"), bottoms = a.filter((i) => i.slot === "bottom");
  if (out.length) g.push({ title: `${out.length} outgrown ${out.length === 1 ? "piece" : "pieces"} to replace`, body: `Mostly ${countBy(out, (i) => i.category)[0].k.toLowerCase()}. ${next.length ? `${next.length} larger ${next.length === 1 ? "piece is" : "pieces are"} already waiting, so check those before buying.` : "Nothing in the next size is waiting yet."}`, category: countBy(out, (i) => i.category)[0].k as Category });
  if (outer.length < 2) g.push({ title: `A ${currentSeason().toLowerCase()} layer`, body: `Only ${outer.length} outer ${outer.length === 1 ? "layer fits" : "layers fit"} this season. One spare helps on laundry days.`, category: "Outerwear" });
  if (shoes.length < 2) g.push({ title: "Shoes that fit", body: `${shoes.length} ${shoes.length === 1 ? "pair fits" : "pairs fit"} right now. Children often move up a shoe size every few months.`, category: "Shoes" });
  if (bottoms.length < 5) g.push({ title: "Everyday bottoms", body: `${bottoms.length} ${bottoms.length === 1 ? "pair fits" : "pairs fit"}. Around five gets most families through a week.`, category: "Trousers" });
  return g;
}
export interface Gap { title: string; body: string; slot?: Slot; category?: Category; colors?: string[]; season?: Season }
export function gaps(items: Item[]): Gap[] {
  const a = items.filter(wearable);
  const n = (f: (i: Item) => boolean) => a.filter(f).length;
  const g: Gap[] = [];
  const light = n((i) => i.slot === "bottom" && ["Beige", "Tan", "Cream", "Ivory", "Grey"].includes(i.color) && i.category === "Trousers");
  const tops = n((i) => i.slot === "top");
  if (light < 3) g.push({ title: "Neutral trousers", body: `You own ${tops} tops but only ${light} ${light === 1 ? "pair" : "pairs"} of tailored trousers in a soft neutral. One more would unlock the most new outfits.`, category: "Trousers", colors: ["Beige", "Grey", "Olive", "Tan"] });
  const sum = n((i) => i.seasons.includes("Summer") && !i.seasons.includes("Winter")), win = n((i) => i.seasons.includes("Winter") && !i.seasons.includes("Summer"));
  if (win > sum) g.push({ title: "Summer essentials", body: `${win} pieces are winter-only and ${sum} are summer-only. A breathable dress or skirt would even things out before May.`, season: "Summer", slot: "one" });
  const white = n((i) => i.category === "Shirts" && i.color === "White");
  if (white < 2) g.push({ title: white ? "A second white shirt" : "A versatile white shirt", body: white ? `Your one white shirt pairs with nearly every bottom you own. It has been worn ${a.find((i) => i.category === "Shirts" && i.color === "White")?.worn} times.` : "A plain white shirt would pair with almost every bottom you own.", category: "Shirts", colors: ["White", "Ivory"] });
  const trad = n((i) => i.category === "Traditional wear");
  if (trad < 7) g.push({ title: "Everyday traditional wear", body: !trad ? "No traditional wear here yet. One simple kurta would cover Eid, Fridays and family dinners." : `Of ${trad} traditional pieces, ${n((i) => i.category === "Traditional wear" && i.occasions.includes("Work"))} work for the office. A simple tunic would earn more wear than another formal kurta.`, category: "Traditional wear" });
  for (const c of CATEGORIES) if (g.length < 4 && c !== "One-pieces" && n((i) => i.category === c) === 0) g.push({ title: c, body: `You have nothing in ${c.toLowerCase()} yet.`, category: c });
  return g.slice(0, 4);
}
export function shopFor(g: Gap, products: Product[], kids = false) {
  return products.filter((p) => p.live && !!p.kids === kids && (!g.category || p.category === g.category) && (!g.slot || p.slot === g.slot) && (!g.season || p.seasons.includes(g.season)) && (!g.colors || g.colors.includes(p.color))).slice(0, 3);
}

// ---- Canvas layout ------------------------------------------------------------
export interface Box { x: number; y: number; w: number; h: number; z: number }
const at = (x: number, y: number, w: number, h: number, z: number): Box => ({ x, y, w, h, z });
/** Default flat-lay composition, in percent of a 4:5 canvas. */
export function layout(slots: Slot[]): Record<number, Box> {
  const has = (s: Slot) => slots.includes(s);
  const out: Record<number, Box> = {};
  const seen: Partial<Record<Slot, number>> = {};
  const outer = has("outer");
  slots.forEach((s, i) => {
    const k = (seen[s] = (seen[s] ?? -1) + 1);
    const j = k * 6;
    let b: Box;
    if (has("one")) {
      b = { one: at(outer ? 38 : 24, 4, outer ? 44 : 50, 80, 3), outer: at(3, 6, 42, 46, 2), top: at(3, 8, 38, 36, 2), bottom: at(62, 34, 34, 56, 1), shoes: at(8, 74, 27, 21, 5), bag: at(68, 58, 28, 28, 6), acc: at(8, 56, 18, 14, 5), jewel: at(76, 14, 16, 20, 5) }[s];
    } else {
      b = { outer: at(3, 3, 48, 45, 4), top: outer ? at(47, 2, 36, 32, 2) : at(5, 4, 48, 42, 3), one: at(24, 4, 50, 80, 3), bottom: outer ? at(47, 32, 38, 63, 3) : at(50, 22, 42, 72, 2), shoes: at(6, 73, 30, 23, 5), bag: outer ? at(10, 48, 28, 24, 5) : at(66, 2, 28, 24, 6), acc: outer ? at(82, 5, 15, 14, 6) : at(14, 52, 22, 15, 5), jewel: outer ? at(84, 22, 12, 16, 6) : at(38, 50, 13, 16, 6) }[s];
    }
    out[i] = { ...b, x: Math.min(b.x + j, 100 - b.w), y: Math.min(b.y + j, 100 - b.h) };
  });
  return out;
}
export const asPieces = (items: Item[]): Piece[] => items.map((i) => ({ itemId: i.id }));
export const outfitItems = (o: Outfit, items: Item[]) => o.pieces.map((p) => items.find((i) => i.id === p.itemId)).filter((i): i is Item => !!i);
