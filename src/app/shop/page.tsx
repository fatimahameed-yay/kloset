"use client";
import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import { Button, Chip, Empty, Img, Info, Input, PageHead, SectionHead, Select, Tabs, useParam } from "@/components/ui";
import { useOwner } from "@/components/family/members";
import { ProductTile } from "@/components/shop/ProductTile";
import { LookGrid } from "@/components/wedding/parts";
import { BRANDS, brandOf } from "@/lib/data/shop";
import { useStore } from "@/lib/store";
import { compat } from "@/lib/styling";
import { CATEGORIES } from "@/lib/types";
import { COLORS, plural } from "@/lib/utils";

export default function Shop() {
  const s = useStore(), [tab, setTab] = useParam("tab", "all"), wish = s.products.filter((p) => s.wishlist.includes(p.id)), owner = useOwner(), live = s.products.filter((p) => p.live && !!p.kids === owner.child);
  return (
    <>
      <PageHead title="Brands & Shopping" sub={owner.me ? "A sample catalogue, checked against the clothes you already have." : `A sample catalogue for ${owner.name}, checked against ${owner.name}’s closet.`} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "all", label: "Shop", n: live.length }, { id: "brands", label: "Brands", n: BRANDS.length }, { id: "wishlist", label: "Wishlist", n: wish.length + (owner.me ? s.saves.length : 0) }]} />
      {tab === "all" && <Catalogue />}
      {tab === "brands" && <div className="space-y-12">{(["Pakistan", "International", "KLOSET sample"] as const).map((o) => <section key={o}><h2 className="mb-4 text-[1.3rem]">{o === "Pakistan" ? "From Pakistan" : o === "International" ? "International" : "KLOSET sample labels"}</h2><div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">{BRANDS.filter((b) => b.origin === o).map((b) => <Link key={b.id} href={`/shop/brand/${b.id}`} className="group"><div className="h-60 overflow-hidden rounded-xl"><Img k={b.img} className="size-full object-cover object-top transition duration-700 ease-soft group-hover:scale-[1.03]" /></div><h3 className="mt-3 text-[1.3rem] font-bold">{b.name}</h3><p className="text-[0.88rem] text-taupe">{b.line}</p></Link>)}</div></section>)}</div>}
      {tab === "wishlist" && (wish.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-5">{wish.map((p) => <ProductTile key={p.id} p={p} />)}</div> : <Empty title="Nothing saved yet" body="Tap the heart on a product to think it over."><Button onClick={() => setTab("all")}>Browse the shop</Button></Empty>)}
      {tab === "wishlist" && owner.me && s.saves.length > 0 && <section className="mt-14"><SectionHead title="From The Wedding Edit"><Link href="/wedding/mine" className="text-[0.9rem] text-taupe hover:underline">Organise by event</Link></SectionHead><LookGrid wide looks={s.looks.filter((l) => s.saves.some((v) => v.id === l.id))} /></section>}
      <Info className="mt-12 max-w-2xl">Brand names appear as examples. None of these brands has partnered with KLOSET, prices are illustrative, and photographs are openly licensed stand-ins rather than the brands’ own products.</Info>
    </>
  );
}
function Catalogue() {
  const s = useStore(), [q, setQ] = useState(""), [cat, setCat] = useState("All"), [brand, setBrand] = useState("All brands"), [color, setColor] = useState("Any colour"), [max, setMax] = useState(45000), [sort, setSort] = useState("Best with my closet"), [n, setN] = useState(20);
  const owner = useOwner(), live = s.products.filter((p) => p.live && !!p.kids === owner.child), cats = ["All", ...CATEGORIES.filter((c) => live.some((p) => p.category === c))];
  const list = live.filter((p) => (cat === "All" || p.category === cat) && (brand === "All brands" || brandOf(p.brandId).name === brand) && (color === "Any colour" || p.color === color) && p.price <= max && (!q || `${p.name} ${brandOf(p.brandId).name} ${p.color} ${p.category}`.toLowerCase().includes(q.toLowerCase().trim())));
  const rank = new Map(sort === "Best with my closet" ? list.map((p) => [p.id, compat(p, s.items).value]) : []);
  list.sort((a, b) => sort === "Price, low to high" ? a.price - b.price : sort === "Price, high to low" ? b.price - a.price : rank.get(b.id)! - rank.get(a.id)!);
  const clear = () => { setQ(""); setCat("All"); setBrand("All brands"); setColor("Any colour"); setMax(45000); };
  return (
    <>
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">{cats.map((c) => <Chip key={c} on={cat === c} onClick={() => { setCat(c); setN(20); }}>{c}</Chip>)}</div>
      <div className="mb-7 flex flex-wrap items-center gap-2"><div className="relative min-w-52 flex-1 sm:max-w-xs"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-taupe" /><Input aria-label="Search products" className="h-10 !pl-9" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} /></div><Select aria-label="Brand" className="h-10 !w-auto !py-0" options={["All brands", ...BRANDS.map((b) => b.name)]} value={brand} onChange={(e) => setBrand(e.target.value)} /><Select aria-label="Colour" className="h-10 !w-auto !py-0" options={["Any colour", ...Object.keys(COLORS)]} value={color} onChange={(e) => setColor(e.target.value)} /><label className="flex items-center gap-2 text-[0.87rem] text-taupe">Up to Rs {max.toLocaleString("en-US")}<input type="range" min={1000} max={45000} step={1000} value={max} onChange={(e) => setMax(+e.target.value)} className="w-28" /></label><Select aria-label="Sort" className="ml-auto h-10 !w-auto !py-0" options={["Best with my closet", "Price, low to high", "Price, high to low"]} value={sort} onChange={(e) => setSort(e.target.value)} /></div>
      {list.length ? <><div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-5">{list.slice(0, n).map((p) => <ProductTile key={p.id} p={p} />)}</div>{list.length > n && <div className="mt-10 text-center"><Button tone="line" onClick={() => setN(n + 20)}>Show {Math.min(20, list.length - n)} more of {plural(list.length, "product")}</Button></div>}</> : <Empty title="No products match" body="Widen the price or try another colour."><Button tone="line" onClick={clear}>Clear filters</Button></Empty>}
    </>
  );
}
