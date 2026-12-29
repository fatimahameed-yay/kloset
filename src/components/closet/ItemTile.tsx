"use client";
import { Heart } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import type { Item } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Hanger, Img, useUI } from "../ui";

export const Heartbtn = ({ on, onClick, label, className }: { on: boolean; onClick: () => void; label: string; className?: string }) => (
  <button type="button" aria-label={label} aria-pressed={on} onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }} className={cn("grid size-9 place-items-center rounded-full transition hover:bg-powder active:scale-90", className)}><Heart className={cn("size-[17px] transition", on ? "fill-ink" : "text-taupe")} strokeWidth={1.7} /></button>
);
/** Square picture tile with a garment cut-out on white. */
export function Pic({ k, alt, className, children, pad = "p-[11%]" }: { k: string; alt: string; className?: string; children?: ReactNode; pad?: string }) {
  const full = k.startsWith("photo/");
  return <div className={cn("relative aspect-[4/5] overflow-hidden rounded-xl bg-white", className)}><Img k={k} alt={alt} className={cn("size-full transition duration-500 ease-soft group-hover:scale-[1.035]", full ? "object-cover" : cn("object-contain", pad))} />{children}</div>;
}
export function ItemTile({ item, meta = true, badge }: { item: Item; meta?: boolean; badge?: ReactNode }) {
  const patch = useStore((s) => s.patch);
  return (
    <div className="group relative min-w-0">
      <button type="button" onClick={() => useUI.setState({ item: item.id })} className="block w-full text-left">
        <Pic k={item.img} alt={item.name} className={item.status === "donating" ? "opacity-55" : ""} />
        <div className="mt-2.5 truncate text-[0.92rem] font-medium">{item.name}</div>
        {meta && <div className="truncate text-[0.83rem] text-taupe">{item.status === "donating" ? "Leaving for donation" : `${item.fit && item.size ? `Size ${item.size}` : item.brand || item.category}, worn ${item.worn}×`}</div>}
      </button>
      <Heartbtn on={item.fav} onClick={() => patch("items", item.id, { fav: !item.fav })} label={`${item.fav ? "Remove" : "Add"} ${item.name} ${item.fav ? "from" : "to"} favourites`} className="absolute right-1.5 top-1.5" />
      {item.fit && item.fit !== "Currently fits" && item.status === "active" && <span className="pointer-events-none absolute left-2 top-2 rounded bg-blush px-2 py-0.5 text-[0.75rem] font-medium">{item.fit === "Store for later" ? "Stored" : item.fit}</span>}
      {badge}
    </div>
  );
}
export function Rail({ items }: { items: Item[] }) {
  const rows: Item[][] = [];
  for (let i = 0; i < items.length; i += 6) rows.push(items.slice(i, i + 6));
  return (
    <div className="space-y-9">
      {rows.map((r, k) => (
        <div key={k} className="no-scrollbar relative overflow-x-auto pt-2">
          <div className="relative min-w-[780px]">
            <div className="absolute inset-x-0 top-[9px] h-[5px] rounded-full bg-oat shadow-[0_2px_3px_rgb(73_59_53/0.12)]" />
            <div className="grid grid-cols-6 gap-3 px-3">
              {r.map((i) => {
                const hang = !["shoes", "bag", "acc", "jewel"].includes(i.slot);
                return (
                  <button key={i.id} type="button" onClick={() => useUI.setState({ item: i.id })} className="group relative flex min-w-0 origin-top flex-col items-center transition duration-500 ease-soft hover:rotate-[1.2deg]">
                    <Hanger className={cn("relative h-12 text-taupe", !hang && "opacity-0")} />
                    {!hang && <span className="absolute left-1/2 top-2 h-12 w-px bg-oat" />}
                    <Img k={i.img} alt={i.name} className={cn("w-full object-contain drop-shadow-[0_10px_10px_rgb(73_59_53/0.16)]", hang ? "-mt-3 h-52 object-top" : "mt-1 h-48 px-4")} />
                    <span className="mt-3 w-full truncate text-center text-[0.85rem] font-medium">{i.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
