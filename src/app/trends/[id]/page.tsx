"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { Button, Empty, Img, Info, SectionHead, btn, useUI } from "@/components/ui";
import { Pic } from "@/components/closet/ItemTile";
import { SaveTrend, ToBoard } from "@/components/social/SaveTrend";
import { ProductTile } from "@/components/shop/ProductTile";
import { TRENDS } from "@/lib/data/social";
import { usable, useStore } from "@/lib/store";
import { buildOutfit } from "@/lib/styling";

export default function Page() {
  const { id } = useParams<{ id: string }>(), t = TRENDS.find((x) => x.id === id), s = useStore(), router = useRouter();
  useEffect(() => { if (t) document.title = `${t.title} | KLOSET`; }, [t]);
  if (!t) return <Empty title="Story not found" body="It may have moved."><Link href="/trends" className={btn("line")}>All trends</Link></Empty>;
  const rate = (x: { color: string; category: string; occasions: string[] }) => (t.match.colors.includes(x.color) ? 1 : 0) + (t.match.categories.includes(x.category as never) ? 1 : 0) + (x.occasions.some((o) => t.match.occasions.includes(o as never)) ? 0.5 : 0);
  const own = usable(s.items).map((i) => ({ i, r: rate(i) })).filter((x) => x.r >= 2).sort((a, b) => b.r - a.r).slice(0, 8), buy = s.products.filter((p) => p.live && !p.kids).map((p) => ({ p, r: rate(p) })).filter((x) => x.r >= 2).sort((a, b) => b.r - a.r).slice(0, 4);
  const next = TRENDS[(TRENDS.indexOf(t) + 1) % TRENDS.length];
  return (
    <article>
      <div className="mb-5 flex items-center justify-between"><Link href="/trends" className="inline-flex items-center gap-2 text-[0.9rem] text-taupe hover:text-ink"><ArrowLeft className="size-4" />All trends</Link><SaveTrend id={t.id} className="border bg-white" /></div>
      <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_1fr]"><div className="relative h-[480px] overflow-hidden rounded-2xl lg:h-[680px]"><Img k={t.img} alt="" loading="eager" className="size-full object-cover object-top" /><ToBoard src={t.img} className="absolute right-3 top-3" /></div><div className="lg:pb-8"><h1 className="font-serif text-[clamp(2.8rem,5.500vw,5rem)] font-normal leading-[0.98]">{t.title}</h1><p className="mt-6 max-w-md text-[1.25rem] leading-relaxed text-taupe">{t.standfirst}</p><div className="mt-8 flex h-12 max-w-md overflow-hidden rounded-lg" role="img" aria-label="Trend palette">{t.palette.map((c) => <span key={c} className="flex-1 ring-1 ring-inset ring-ink/10" style={{ background: c }} />)}</div></div></div>
      <div className="mx-auto mt-14 grid max-w-5xl gap-12 md:grid-cols-[1.5fr_1fr]"><div className="space-y-5 text-[1.12rem] leading-[1.75]">{t.body.map((b) => <p key={b}>{b}</p>)}</div><div><h2 className="mb-3 text-[1.1rem]">How to do it</h2><ul>{t.keys.map((k) => <li key={k} className="border-b py-3">{k}</li>)}</ul></div></div>
      <blockquote className="mx-auto my-16 max-w-3xl text-center font-serif text-[clamp(1.8rem,3.500vw,2.8rem)] italic leading-tight">{t.pull}</blockquote>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{t.gallery.map((g) => <div key={g} className="relative h-72 overflow-hidden rounded-xl md:h-96"><Img k={g} alt="Inspiration" className="size-full object-cover object-top" /><ToBoard src={g} className="absolute right-2 top-2" /></div>)}</div>
      {own.length > 1 && <section className="mt-16"><SectionHead title="Already in your closet"><Button size="sm" onClick={() => router.push(`/studio?pieces=${buildOutfit(s.items, { must: [own[0].i.id], colors: t.match.colors, occasion: t.match.occasions[0] }).map((i) => i.id).join(",")}`)}><Sparkles className="size-4" />Style this trend</Button></SectionHead><div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-8">{own.map(({ i }) => <button key={i.id} type="button" onClick={() => useUI.setState({ item: i.id })} className="group min-w-0 text-left"><Pic k={i.img} alt={i.name} /><span className="mt-1.5 block truncate text-[0.83rem]">{i.name}</span></button>)}</div></section>}
      {buy.length > 0 && <section className="mt-14"><SectionHead title="In the shop" /><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{buy.map(({ p }) => <ProductTile key={p.id} p={p} />)}</div></section>}
      <Link href={`/trends/${next.id}`} className="mt-16 block border-t pt-8"><span className="text-taupe">Read next</span><span className="mt-1 block font-serif text-[2.2rem]">{next.title}</span></Link><Info className="mt-8">Mock editorial written for this prototype, not live trend data.</Info>
    </article>
  );
}
