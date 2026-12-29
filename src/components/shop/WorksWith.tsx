"use client";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { asPieces, compat, looksWith } from "@/lib/styling";
import type { Item } from "@/lib/types";
import { plural } from "@/lib/utils";
import { useOwner } from "../family/members";
import { Img, Info, useUI } from "../ui";
import { Collage } from "../outfit/Collage";

type P = Pick<Item, "id" | "name" | "slot" | "color" | "seasons" | "occasions" | "category" | "img">;
export function WorksWith({ p, title = "Will it work with my closet?" }: { p: P; title?: string }) {
  const items = useStore((s) => s.items), router = useRouter(), owner = useOwner();
  const r = useMemo(() => compat(p, items), [p, items]), looks = useMemo(() => looksWith(p, items), [p, items]);
  return (
    <section>
      <h2 className="text-[1.6rem]">{title}</h2>
      <div className="mt-5 grid gap-8 lg:grid-cols-[300px_1fr]">
        <div><div className="flex items-baseline gap-3"><span className="font-display text-[3.4rem] font-bold leading-none tracking-[-0.05em]">{r.value}</span><span className="text-taupe">out of 100</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-powder" role="meter" aria-valuenow={r.value} aria-valuemin={0} aria-valuemax={100} aria-label="Closet match"><div className="h-full rounded-full bg-blue transition-all duration-700" style={{ width: `${r.value}%` }} /></div>
          <p className="mt-4 text-[1.1rem] font-semibold">{r.verdict}</p><p className="mt-1.5 text-taupe">It pairs with {plural(r.matches.length, "piece")} you own.{r.twins.length > 0 && ` You already have ${r.twins.map((t) => t.name.toLowerCase()).slice(0, 2).join(" and ")}, which ${r.twins.length > 1 ? "do" : "does"} a similar job.`}</p><Info className="mt-3">Score from colour, season, occasion and duplicates. A rule of thumb, not an AI prediction.</Info></div>
        <div className="min-w-0"><div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">{r.matches.slice(0, 12).map((i) => <button key={i.id} type="button" title={i.name} aria-label={i.name} onClick={() => useUI.setState({ item: i.id })} className="size-24 shrink-0 rounded-xl bg-white p-2.5 transition hover:bg-powder"><Img k={i.img} className="size-full object-contain" /></button>)}{!r.matches.length && <p className="py-6 text-taupe">Nothing in your closet pairs easily with this yet.</p>}</div>
          <h3 className="mb-3 mt-6 text-[1.05rem]">Three ways to wear it</h3><div className="grid grid-cols-3 gap-3">{looks.map((l, k) => <button key={k} type="button" aria-label={`Try look ${k + 1}`} onClick={() => router.push(owner.child ? "/studio" : p.id.startsWith("p-") ? `/try-on?product=${p.id}` : "/try-on")} className="text-left"><Collage pieces={asPieces(l)} extra={[p as Item]} className="rounded-xl" /><span className="mt-1.5 block truncate text-[0.83rem] text-taupe">{l.filter((i) => i.id !== p.id).slice(0, 2).map((i) => i.name).join(", ")}</span></button>)}</div></div>
      </div>
    </section>
  );
}
