"use client";
import Link from "next/link";
import { useState } from "react";
import { Heartbtn } from "@/components/closet/ItemTile";
import { Button, Empty, Img, Input, PageHead, Segmented } from "@/components/ui";
import { Disclaimer, Mark, WeddingNav, useSaveDesigner } from "@/components/wedding/parts";
import { useStore } from "@/lib/store";
import type { Designer, Side } from "@/lib/types";

function Row({ d }: { d: Designer }) {
  const looks = useStore((s) => s.looks), mine = looks.filter((l) => l.designerId === d.id && l.live), [on, flip] = useSaveDesigner(d);
  return <article className="group relative"><Link href={`/wedding/designers/${d.id}`} className="block"><div className="grid h-64 auto-cols-fr grid-flow-col gap-1 overflow-hidden rounded-2xl bg-powder">{mine.slice(0, 3).map((l) => <Img key={l.id} k={l.img} alt="" className="size-full object-cover object-top" />)}</div><div className="mt-4 flex items-start gap-4"><Mark d={d} /><div className="min-w-0"><h2 className="text-[1.3rem]">{d.name}</h2><p className="text-[0.9rem] text-taupe">{d.fictional ? "Fictional studio" : "Sample profile"}, {d.sides.join(" and ").toLowerCase()}</p><p className="mt-1 text-[0.93rem]">{d.focus.join(", ")}</p></div></div></Link><Heartbtn on={on} onClick={flip} label={`${on ? "Remove" : "Save"} ${d.name}`} className="absolute right-2.5 top-2.5 bg-white/85" /></article>;
}
export default function Designers() {
  const all = useStore((s) => s.designers), [side, setSide] = useState<"All" | Side>("All"), [q, setQ] = useState("");
  const list = all.filter((d) => (side === "All" || d.sides.includes(side)) && `${d.name} ${d.focus.join(" ")}`.toLowerCase().includes(q.toLowerCase().trim()));
  return <><PageHead title="Designers" sub="A sample directory of names to explore, compare and shortlist." /><WeddingNav /><div className="mb-8 flex flex-wrap gap-2"><Input aria-label="Search designers" className="h-10 sm:!w-72" placeholder="Search by name or speciality" value={q} onChange={(e) => setQ(e.target.value)} /><Segmented label="Bridal or groom" value={side} onChange={setSide} options={[{ id: "All", label: "All" }, { id: "Bridal", label: "Bridal" }, { id: "Groom", label: "Groom" }]} /></div>
    {list.length ? <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">{list.map((d) => <Row key={d.id} d={d} />)}</div> : <Empty title="No designers match" body="Try a different name or speciality."><Button tone="line" onClick={() => { setQ(""); setSide("All"); }}>Clear search</Button></Empty>}<Disclaimer className="mt-14 max-w-3xl" /></>;
}
