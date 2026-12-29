"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Empty, Field, Img, Info, Input, More, PageHead, SectionHead, Segmented, Select, Swatch, Tabs, btn, useParam, useUI } from "@/components/ui";
import { ProductTile } from "@/components/shop/ProductTile";
import { WorksWith } from "@/components/shop/WorksWith";
import { useOwner } from "@/components/family/members";
import { brandOf } from "@/lib/data/shop";
import { slotFor } from "@/lib/data/wardrobe";
import { usable, useStore } from "@/lib/store";
import { countBy, gaps, kidGaps, shopFor, wearable, type Gap } from "@/lib/styling";
import { CATEGORIES, OCCASIONS, SEASONS, type Category, type Item, type Occasion } from "@/lib/types";
import { COLORS, cn, daysSince, pkr, plural } from "@/lib/utils";

export default function Insights() {
  const [tab, setTab] = useParam("tab", "overview"), all = useStore((s) => s.items), owner = useOwner(), items = useMemo(() => usable(all).filter((i) => !owner.child || wearable(i)), [all, owner.child]);
  return (
    <>
      <PageHead title="Wardrobe Intelligence" sub={owner.me ? "What you own, what you wear, and what is quietly taking up space." : `What ${owner.name} owns${owner.child ? ", what still fits" : ""} and what gets worn.`} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "overview", label: "Overview" }, { id: "gaps", label: owner.me ? "Your wardrobe gaps" : "Wardrobe gaps" }, { id: "check", label: "Check a purchase" }]} />
      {!items.length ? <Empty title="No wardrobe to read yet" body="Add clothes and your insights will build themselves." /> : tab === "overview" ? <>{owner.child && <Growth />}<Overview items={items} /></> : tab === "gaps" ? <Gaps items={owner.child ? usable(all) : items} /> : <Check />}
    </>
  );
}
function Bars({ rows, unit, label }: { rows: { k: string; n: number }[]; unit: string; label: string }) {
  const [hot, setHot] = useState<string | null>(null), max = Math.max(...rows.map((r) => r.n)), sum = rows.reduce((a, r) => a + r.n, 0);
  return (
    <div role="list" aria-label={label}>{rows.map((r) => (
      <div role="listitem" key={r.k} tabIndex={0} onMouseEnter={() => setHot(r.k)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(r.k)} onBlur={() => setHot(null)} className="relative grid grid-cols-[124px_1fr] items-center gap-3 py-[5px] text-[0.88rem]">
        <span className="truncate">{r.k}</span><span className="flex items-center gap-2"><span className={cn("h-4 rounded-r bg-blue transition-all duration-500", hot && hot !== r.k && "opacity-45")} style={{ width: `${(r.n / max) * 88}%` }} /><span className="tabular-nums text-taupe">{r.n}</span></span>
        {hot === r.k && <span role="tooltip" className="pointer-events-none absolute -top-7 left-[136px] z-10 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-[0.8rem] text-ivory">{r.k}: {plural(r.n, unit)}, {Math.round((r.n / sum) * 100)}% of the total</span>}
      </div>))}</div>
  );
}
function Growth() {
  const all = useStore((s) => s.items), owner = useOwner(), a = usable(all), n = (f: string) => a.filter((i) => (i.fit ?? "Currently fits") === f).length;
  return <section className="mb-12 flex flex-wrap items-center gap-x-12 gap-y-5 rounded-2xl bg-powder p-6 [&_dd]:font-display [&_dd]:text-[1.9rem] [&_dd]:font-bold [&_dt]:text-[0.87rem]"><dl className="flex flex-wrap gap-x-10 gap-y-4">{([["Fits now", "Currently fits"], ["Too small", "Too small"], ["To grow into", "Too large"], ["Stored", "Store for later"]]).map(([l, f]) => <div key={l}><dt>{l}</dt><dd>{n(f)}</dd></div>)}</dl><Link href={`/family?tab=kids&child=${owner.id}`} className={cn(btn("dark"), "sm:ml-auto")}>Review sizes</Link></section>;
}
function Overview({ items }: { items: Item[] }) {
  const owner = useOwner();
  const value = items.reduce((a, i) => a + i.price, 0), wears = items.reduce((a, i) => a + i.worn, 0), priced = items.filter((i) => i.price && i.worn);
  const recent = items.filter((i) => daysSince(i.lastWorn) <= 30).length, mid = items.filter((i) => { const d = daysSince(i.lastWorn); return d > 30 && d <= 90; }).length, old = items.length - recent - mid;
  const cats = countBy(items, (i) => i.category), colors = countBy(items, (i) => i.color), brands = countBy(items.filter((i) => i.brand), (i) => i.brand).slice(0, 7);
  const most = [...items].sort((a, b) => b.worn - a.worn).slice(0, 6), least = [...items].sort((a, b) => a.worn - b.worn).slice(0, 6), idle = [...items].filter((i) => daysSince(i.lastWorn) > 90).sort((a, b) => daysSince(b.lastWorn) - daysSince(a.lastWorn)).slice(0, 6);
  const cpw = [...priced].sort((a, b) => a.price / a.worn - b.price / b.worn), use = [{ k: "Worn in the last 30 days", n: recent, c: "#5f7889" }, { k: "31 to 90 days ago", n: mid, c: "#899ead" }, { k: "Longer, or never", n: old, c: "#c3d0d8" }].filter((u) => u.n);
  const strip = (l: Item[], f: (i: Item) => string) => <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">{l.map((i) => <button key={i.id} type="button" onClick={() => useUI.setState({ item: i.id })} className="group min-w-0 text-left"><span className="block aspect-square rounded-xl bg-white p-3"><Img k={i.img} className="size-full object-contain transition group-hover:scale-105" /></span><span className="mt-1.5 block truncate text-[0.85rem]">{i.name}</span><span className="text-[0.83rem] text-taupe">{f(i)}</span></button>)}</div>;
  return (
    <div className="space-y-14">
      <section className="grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-16">
        <div><div className="font-display text-[5.5rem] font-bold leading-[0.85] tracking-[-0.06em]">{Math.round((recent / items.length) * 100)}%</div><p className="mt-4 max-w-[230px] text-[1.05rem]">of {owner.me ? "your" : `${owner.name}’s`} {owner.child ? "clothes that fit were" : "closet was"} worn in the last 30 days.</p></div>
        <div className="self-center"><div className="flex h-7 gap-0.5" role="img" aria-label={use.map((u) => `${u.k}: ${u.n}`).join(", ")}>{use.map((u) => <div key={u.k} title={`${u.k}: ${plural(u.n, "piece")}`} style={{ flex: u.n, background: u.c }} className="flex items-center overflow-hidden rounded px-2.5 text-[0.82rem] font-medium"><span className={u.c === "#5f7889" ? "text-white" : ""}>{u.n}</span></div>)}</div><div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[0.87rem]">{use.map((u) => <span key={u.k} className="flex items-center gap-2"><span className="size-2.5 rounded-sm" style={{ background: u.c }} />{u.k}</span>)}</div>
          <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4 [&_dd]:mt-0.5 [&_dd]:font-display [&_dd]:text-[1.6rem] [&_dd]:font-semibold [&_dd]:tracking-tight [&_dt]:text-[0.87rem] [&_dt]:text-taupe"><div><dt>Pieces</dt><dd>{items.length}</dd></div><div><dt>Total wears</dt><dd>{wears.toLocaleString("en-US")}</dd></div><div><dt>Average cost per wear</dt><dd>{wears ? pkr(value / wears) : "–"}</dd></div><div><dt>Purchase value</dt><dd>{value >= 1e5 ? `Rs ${Math.round(value / 1000)}K` : pkr(value)}</dd></div></dl></div>
      </section>
      <section className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
        <div><SectionHead title="What you own" /><Bars rows={cats} unit="piece" label="Pieces by category" /></div>
        <div className="space-y-11"><div><SectionHead title="The colour of your closet"><span className="text-[0.87rem] text-taupe">{colors.length} colours</span></SectionHead><div className="flex h-20 gap-0.5 overflow-hidden rounded-lg">{colors.map((c) => <div key={c.k} title={`${c.k}: ${plural(c.n, "piece")}`} style={{ flex: c.n, background: COLORS[c.k] }} className="ring-1 ring-inset ring-ink/10 transition-all duration-300 hover:flex-[8_1_0%]" />)}</div><div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.87rem]">{colors.slice(0, 8).map((c) => <span key={c.k} className="flex items-center gap-1.5"><Swatch c={c.k} />{c.k} <span className="text-taupe">{c.n}</span></span>)}</div></div><div><SectionHead title="Brands you return to" /><Bars rows={brands} unit="piece" label="Pieces by brand" /></div></div>
      </section>
      <section><SectionHead title="Most worn" />{strip(most, (i) => `${i.worn} wears`)}</section>
      <section><SectionHead title="Least worn" />{strip(least, (i) => plural(i.worn, "wear"))}</section>
      {idle.length > 0 && <section><SectionHead title="Not worn in over 90 days"><Link href="/donate" className="text-[0.9rem] text-taupe hover:text-ink hover:underline">Donate something</Link></SectionHead>{strip(idle, (i) => i.lastWorn ? `${daysSince(i.lastWorn)} days` : "Never")}</section>}
      <section><SectionHead title="Cost per wear" /><div className="grid gap-x-14 gap-y-8 lg:grid-cols-2">{[["Best value so far", cpw.slice(0, 5)], ["Needs more outings", [...cpw].reverse().slice(0, 5)]].map(([t, l]) => <table key={t as string} className="w-full text-[0.92rem]"><caption className="pb-2 text-left text-taupe">{t as string}</caption><tbody>{(l as Item[]).map((i) => <tr key={i.id} className="border-b"><td className="w-14 py-2"><Img k={i.img} className="size-11 object-contain" /></td><td><button type="button" className="text-left hover:underline" onClick={() => useUI.setState({ item: i.id })}>{i.name}</button><div className="text-[0.83rem] text-taupe">{pkr(i.price)} over {plural(i.worn, "wear")}</div></td><td className="text-right font-semibold tabular-nums">{pkr(i.price / i.worn)}</td></tr>)}</tbody></table>)}</div></section>
      <Info>Every figure is calculated from the clothes in your closet. Purchase prices and wear counts for the starter wardrobe are sample data.</Info>
    </div>
  );
}
function Gaps({ items }: { items: Item[] }) {
  const products = useStore((s) => s.products), { child } = useOwner(), list: Gap[] = child ? kidGaps(items) : gaps(items);
  if (!list.length) return <Empty title="Nothing missing right now" body="There is enough of everything in the current size." />;
  return <div>{list.map((g, k) => { const buy = shopFor(g, products, child); return <section key={g.title} className="grid gap-8 border-b py-10 first:pt-0 lg:grid-cols-[330px_1fr]"><div><h2 className="text-[1.7rem]">{g.title}</h2><p className="mt-3 text-[1.02rem] leading-relaxed">{g.body}</p><p className="mt-3 text-[0.87rem] text-taupe">{k === 0 ? "Highest impact" : k === 1 ? "Worth planning for" : "Nice to have"}</p></div>{buy.length ? <div className="grid grid-cols-3 gap-4 lg:max-w-2xl">{buy.map((p) => <ProductTile key={p.id} p={p} />)}</div> : <p className="self-center text-taupe">Nothing in the sample catalogue fits this one yet.</p>}</section>; })}</div>;
}
function Check() {
  const owner = useOwner();
  const products = useStore((s) => s.products).filter((p) => p.live && !!p.kids === owner.child), [mode, setMode] = useState<"shop" | "own">("shop"), [id, setId] = useState("p-chinos-olive"), [v, setV] = useState({ name: "Beige trousers", category: "Trousers" as Category, color: "Beige", occasion: "Work" as Occasion });
  const p = products.find((x) => x.id === id) ?? products[0];
  const own = useMemo(() => ({ id: "check", name: v.name || "This piece", category: v.category, slot: slotFor(v.category), color: v.color, seasons: [...SEASONS], occasions: [v.occasion, "Everyday" as Occasion], img: "" }), [v]);
  return (
    <div className="space-y-12">
      <section className="max-w-3xl"><h2 className="mb-4 text-[1.5rem]">Would this work with what {owner.me ? "I own" : `${owner.name} owns`}?</h2><Segmented label="Source" value={mode} onChange={setMode} options={[{ id: "shop", label: "From the shop" }, { id: "own", label: "Describe something" }]} />
        <div className="mt-5">{mode === "shop" ? <div className="flex items-end gap-5"><Img k={p.img} className="size-28 rounded-xl bg-white object-contain p-2" /><Field label="Product" className="flex-1"><Select value={p.id} onChange={(e) => setId(e.target.value)} options={[...products].sort((a, b) => a.name.localeCompare(b.name)).map((x) => ({ v: x.id, l: `${x.name}, ${brandOf(x.brandId).name}` }))} /></Field><Link href={`/shop/product/${p.id}`} className={btn("line")}>View</Link></div> : <div className="grid gap-4 sm:grid-cols-4"><Field label="What is it?"><Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field><Field label="Category"><Select options={CATEGORIES} value={v.category} onChange={(e) => setV({ ...v, category: e.target.value as Category })} /></Field><Field label="Colour"><Select options={Object.keys(COLORS)} value={v.color} onChange={(e) => setV({ ...v, color: e.target.value })} /></Field><Field label="Mostly for"><Select options={OCCASIONS} value={v.occasion} onChange={(e) => setV({ ...v, occasion: e.target.value as Occasion })} /></Field></div>}</div></section>
      <WorksWith p={mode === "shop" ? p : own} title={mode === "shop" ? p.name : own.name} />
      <More label="How the score works">Neutral colours pair with almost everything, close hues pair well, and clashing hues lose points. Shared seasons and occasions raise the score. Owning something nearly identical lowers it.</More>
    </div>
  );
}
