import type { AgeGroup, Item, Member } from "@/lib/types";
import { isChild } from "@/lib/data/family";

export const SIZE_HINTS = (g: AgeGroup) => g === "Baby, 0 to 2" ? ["0-3M", "3-6M", "6-9M", "6-12M", "9-12M", "12-18M", "18-24M"] : g === "Toddler, 2 to 4" ? ["2Y", "3Y", "4Y"] : g === "Child, 4 to 12" ? ["4Y", "5Y", "6Y", "7Y", "8Y", "9Y", "10Y", "11Y", "12Y"] : g === "Teen, 13 to 17" ? ["13Y", "14Y", "15Y", "16Y", "S", "M", "L"] : ["XS", "S", "M", "L", "XL", "XXL"];
/** Reads "6-9M" or "6Y" as a span of months. Shoe and letter sizes have no span. */
export function span(size?: string): [number, number] | null {
  const m = size?.trim().match(/^(\d+)(?:\s*-\s*(\d+))?\s*([MY])$/i);
  if (!m) return null;
  const lo = +m[1], hi = m[2] ? +m[2] : lo;
  return m[3].toUpperCase() === "M" ? [lo, m[2] ? hi : lo + 3] : [lo * 12, (hi + 1) * 12];
}
/** Pieces whose label no longer agrees with their fit status, given the child’s size today. */
export function fitCheck(m: Member, items: Item[]) {
  const now = span(m.size), out: { item: Item; fit: "Too small" | "Too large" | "Currently fits" }[] = [];
  if (!now || !isChild(m)) return out;
  for (const item of items) {
    const s = item.status === "active" ? span(item.size) : null;
    if (!s || item.fit === "Store for later") continue;
    const fit = s[1] <= now[0] ? "Too small" : s[0] >= now[1] ? "Too large" : "Currently fits";
    // A snug piece that still fits is the parent’s call, so only flag clear changes.
    if (fit !== (item.fit ?? "Currently fits") && !(fit === "Currently fits" && item.fit === "Too small")) out.push({ item, fit });
  }
  return out;
}
