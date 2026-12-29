"use client";
import Link from "next/link";
import { brandOf } from "@/lib/data/shop";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { pkr } from "@/lib/utils";
import { toast } from "../ui";
import { Heartbtn, Pic } from "../closet/ItemTile";

export function useWish(id: string) {
  const on = useStore((s) => s.wishlist.includes(id)), toggle = useStore((s) => s.toggle);
  return [on, () => { toggle("wishlist", id); toast(on ? "Removed from wishlist" : "Saved to wishlist"); }] as const;
}
export function ProductTile({ p, brand = true }: { p: Product; brand?: boolean }) {
  const [on, flip] = useWish(p.id);
  return <div className="group relative min-w-0"><Link href={`/shop/product/${p.id}`} className="block"><Pic k={p.img} alt={p.name} /><span className="mt-2.5 block truncate text-[0.92rem] font-medium">{p.name}</span><span className="flex justify-between gap-2 text-[0.85rem]"><span className="truncate text-taupe">{brand ? brandOf(p.brandId).name : p.color}</span><span className="whitespace-nowrap">{pkr(p.price)}</span></span></Link><Heartbtn on={on} onClick={flip} label={`${on ? "Remove" : "Save"} ${p.name}`} className="absolute right-1.5 top-1.5" /></div>;
}
