"use client";
import { useStore } from "@/lib/store";
import { layout } from "@/lib/styling";
import type { Item, Piece } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Img } from "../ui";

export function Collage({ pieces, className, bg = "bg-white", extra }: { pieces: Piece[]; className?: string; bg?: string; extra?: Item[] }) {
  const items = useStore((s) => s.items);
  const got = pieces.map((p) => ({ p, i: extra?.find((x) => x.id === p.itemId) ?? items.find((x) => x.id === p.itemId) })).filter((x): x is { p: Piece; i: Item } => !!x.i);
  const l = layout(got.map((g) => g.i.slot));
  return (
    <div className={cn("relative aspect-[4/5] overflow-hidden", bg, className)}>
      {got.map(({ p, i }, k) => { const b = { ...l[k], ...Object.fromEntries(Object.entries(p).filter(([a, v]) => a !== "itemId" && v !== undefined)) }; return <Img key={i.id} k={i.img} alt={i.name} className="absolute object-contain drop-shadow-[0_5px_5px_rgb(73_59_53/0.14)]" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, zIndex: b.z }} />; })}
    </div>
  );
}
