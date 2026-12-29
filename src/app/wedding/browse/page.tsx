"use client";
import { Search } from "lucide-react";
import { useState } from "react";
import { Button, Chip, Empty, Input, PageHead, Segmented, Select, useParam } from "@/components/ui";
import { Disclaimer, LookGrid, WeddingNav } from "@/components/wedding/parts";
import { BRIDAL_CATS, GROOM_CATS, inCategory } from "@/lib/data/wedding";
import { useStore } from "@/lib/store";
import { WEDDING_EVENTS, type WeddingEvent } from "@/lib/types";
import { COLORS, plural } from "@/lib/utils";

const H = "h-10 !w-auto !py-0";
export default function Browse() {
  const s = useStore(), [side, setSide] = useParam("side", "Bridal"), [cat, setCat] = useParam("cat", "All"), [event, setEvent] = useParam("event", "Any event"), [designer, setDesigner] = useParam("designer", "All designers");
  const [color, setColor] = useState("Any colour"), [price, setPrice] = useState("Any price"), [sort, setSort] = useState("Popular first"), [q, setQ] = useState(""), [n, setN] = useState(20);
  const cats = side === "Groom" ? GROOM_CATS : side === "Bridal" ? BRIDAL_CATS : [...BRIDAL_CATS, ...GROOM_CATS], name = (id: string) => s.designers.find((d) => d.id === id)?.name ?? "";
  const list = s.looks.filter((l) => l.live && (side === "All" || l.side === side) && (cat === "All" || inCategory(l, cat)) && (event === "Any event" || l.events.includes(event as WeddingEvent)) && (designer === "All designers" || l.designerId === designer) && (color === "Any colour" || l.colors.includes(color)) && (price === "Any price" || (price === "On request" ? !l.price : !!l.price)) && `${l.name} ${l.category} ${name(l.designerId)} ${l.colors.join(" ")}`.toLowerCase().includes(q.toLowerCase().trim()));
  list.sort((a, b) => sort === "New first" ? +b.isNew - +a.isNew : sort === "Name A to Z" ? a.name.localeCompare(b.name) : +b.popular - +a.popular);
  const clear = () => { setCat("All"); setEvent("Any event"); setDesigner("All designers"); setColor("Any colour"); setPrice("Any price"); setQ(""); };
  return (
    <>
      <PageHead title={cat !== "All" ? cat : side === "All" ? "Every look" : side} sub={`${plural(list.length, "sample look")} to explore.`}><Segmented label="Bridal or groom" value={side} onChange={(v) => { setSide(v); setCat("All"); setN(20); }} options={[{ id: "All", label: "All" }, { id: "Bridal", label: "Bridal" }, { id: "Groom", label: "Groom" }]} /></PageHead>
      <WeddingNav side={side} />
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto" role="group" aria-label="Category">{["All", ...cats].map((c) => <Chip key={c} on={cat === c} onClick={() => { setCat(c); setN(20); }}>{c}</Chip>)}</div>
      <div className="mb-8 flex flex-wrap items-center gap-2"><div className="relative min-w-52 flex-1 sm:max-w-xs"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-taupe" /><Input aria-label="Search looks" className="h-10 !pl-9" placeholder="Search looks" value={q} onChange={(e) => setQ(e.target.value)} /></div><Select aria-label="Event" className={H} options={["Any event", ...WEDDING_EVENTS]} value={event} onChange={(e) => setEvent(e.target.value)} /><Select aria-label="Designer" className={H} options={[{ v: "All designers", l: "All designers" }, ...s.designers.map((d) => ({ v: d.id, l: d.name }))]} value={designer} onChange={(e) => setDesigner(e.target.value)} /><Select aria-label="Colour" className={H} options={["Any colour", ...Object.keys(COLORS)]} value={color} onChange={(e) => setColor(e.target.value)} /><Select aria-label="Price" className={H} options={["Any price", "On request", "With a sample price"]} value={price} onChange={(e) => setPrice(e.target.value)} /><Select aria-label="Sort" className={`${H} sm:ml-auto`} options={["Popular first", "New first", "Name A to Z"]} value={sort} onChange={(e) => setSort(e.target.value)} /></div>
      {list.length ? <><LookGrid looks={list.slice(0, n)} />{list.length > n && <div className="mt-10 text-center"><Button tone="line" onClick={() => setN(n + 20)}>Show {Math.min(20, list.length - n)} more</Button></div>}</> : <Empty title="No looks match" body="Try another colour, event or designer."><Button tone="line" onClick={clear}>Clear filters</Button></Empty>}
      <Disclaimer className="mt-14 max-w-3xl" />
    </>
  );
}
