"use client";
import type { Category, Item, Occasion, Season } from "@/lib/types";
import { CATEGORIES, OCCASIONS, SEASONS } from "@/lib/types";
import { slotFor } from "@/lib/data/wardrobe";
import { COLORS } from "@/lib/utils";
import { Area, Field, Input, Multi, Select } from "../ui";

export type Draft = Pick<Item, "name" | "category" | "color" | "brand" | "price" | "seasons" | "occasions" | "desc" | "slot">;
export function ItemForm({ v, set, error }: { v: Draft; set: (p: Partial<Draft>) => void; error?: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Name" className="sm:col-span-2" error={error}><Input value={v.name} onChange={(e) => set({ name: e.target.value })} placeholder="White poplin shirt" /></Field>
      <Field label="Category"><Select options={CATEGORIES} value={v.category} onChange={(e) => set({ category: e.target.value as Category, slot: slotFor(e.target.value as Category) })} /></Field>
      <Field label="Colour"><Select options={Object.keys(COLORS)} value={v.color} onChange={(e) => set({ color: e.target.value })} /></Field>
      <Field label="Brand"><Input value={v.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="Khaadi, thrifted, handmade" list="brands" /><datalist id="brands">{["Khaadi", "Sapphire", "Generation", "Sana Safinaz", "Outfitters", "Zara", "H&M", "Mango", "COS", "Massimo Dutti"].map((b) => <option key={b} value={b} />)}</datalist></Field>
      <Field label="Price paid (Rs)"><Input type="number" min={0} inputMode="numeric" value={v.price || ""} onChange={(e) => set({ price: Math.max(0, +e.target.value) })} placeholder="For cost per wear" /></Field>
      <Multi label="Occasions" options={OCCASIONS} value={v.occasions} onChange={(x) => set({ occasions: x as Occasion[] })} />
      <Multi label="Seasons" options={SEASONS} value={v.seasons} onChange={(x) => set({ seasons: x as Season[] })} />
      <Field label="Notes" className="sm:col-span-2"><Area value={v.desc} onChange={(e) => set({ desc: e.target.value })} placeholder="Fabric, fit, where you bought it" /></Field>
    </div>
  );
}
