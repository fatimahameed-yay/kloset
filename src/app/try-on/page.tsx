"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Shuffle, X } from "lucide-react";
import { Button, Chip, Empty, IconBtn, Img, Info, PageHead, btn, toast } from "@/components/ui";
import { useOwner } from "@/components/family/members";
import { FIGURES, Mannequin, TONES, type Fit } from "@/components/outfit/Mannequin";
import { useStore } from "@/lib/store";
import { asPieces, buildOutfit, currentSeason, wearable } from "@/lib/styling";
import type { Item, Slot } from "@/lib/types";
import { cn, plural, today, uid } from "@/lib/utils";

const SL: [Slot, string][] = [["top", "Tops"], ["bottom", "Bottoms"], ["one", "Dresses and kurtas"], ["outer", "Outerwear"], ["shoes", "Shoes"], ["bag", "Bags"], ["acc", "Accessories"], ["jewel", "Jewellery"]];
export default function TryOnPage() {
  const sp = useSearchParams(), owner = useOwner();
  if (owner.child) return <><PageHead title="2D Try-On" /><Empty title={`The mannequin is adult-sized`} body={`Lay out ${owner.name}’s outfits flat in the Styling Studio instead. Every piece there fits today.`}><Link href="/studio" className={btn()}>Open the Styling Studio</Link></Empty></>;
  return <TryOn key={sp.toString()} pieces={sp.get("pieces")} product={sp.get("product")} />;
}
function TryOn({ pieces, product }: { pieces: string | null; product: string | null }) {
  const s = useStore(), router = useRouter(), mine = useMemo(() => s.items.filter(wearable), [s.items]);
  const p = s.products.find((x) => x.id === product);
  const guest = useMemo(() => (p ? ({ ...p, brand: "", added: "", worn: 0, lastWorn: null, fav: false, status: "active" } as unknown as Item) : null), [p]);
  const pool = useMemo(() => (guest ? [guest, ...mine] : mine), [guest, mine]);
  const start = (v = 0) => guest ? buildOutfit(pool, { must: [guest.id], season: guest.seasons.includes(currentSeason()) ? currentSeason() : guest.seasons[0], variant: v }).map((i) => i.id) : pieces ? pieces.split(",").filter((x) => s.items.some((i) => i.id === x)) : s.active === "me" ? ["i-turtleneck-black", "i-skirt-pink-pleat", "i-maryjanes-oxblood", "i-bag-tan"].filter((x) => mine.some((i) => i.id === x)) : buildOutfit(mine, { season: currentSeason() }).map((i) => i.id);
  const [on, setOn] = useState<string[]>(() => start()), [slot, setSlot] = useState<Slot>(guest?.slot ?? "top"), [fig, setFig] = useState("straight"), [tone, setTone] = useState("plaster"), [fits, setFits] = useState<Record<string, Fit>>({}), [sel, setSel] = useState<string | null>(null), [v, setV] = useState(0);
  const worn = on.map((id) => pool.find((i) => i.id === id)).filter((i): i is Item => !!i), cur = worn.find((i) => i.id === sel), fit = (cur && fits[cur.id]) || { dx: 0, dy: 0, s: 1 };
  function pick(i: Item) {
    if (on.includes(i.id)) return setOn(on.filter((x) => x !== i.id));
    const clash = (x: Item) => x.slot === i.slot || (i.slot === "one" && (x.slot === "top" || x.slot === "bottom")) || (x.slot === "one" && (i.slot === "top" || i.slot === "bottom"));
    setOn([...worn.filter((x) => !clash(x)).map((x) => x.id), i.id]);
  }
  const strip = pool.filter((i) => i.slot === slot && !i.img.startsWith("photo/"));
  return (
    <>
      <PageHead title="2D Try-On" sub={p ? <>Trying <b className="font-semibold text-ink">{p.name}</b> with clothes from your closet.</> : "Layer your clothes on a mannequin to check proportion and colour."}>{p && <Button tone="line" onClick={() => router.push(`/shop/product/${p.id}`)}>Back to product</Button>}</PageHead>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="relative overflow-hidden rounded-2xl bg-powder px-4 pb-6 pt-10">
          <span aria-hidden className="wordmark pointer-events-none absolute inset-x-0 top-[34%] text-center text-[min(17vw,15rem)] text-white/65 lg:text-[min(12.500vw,13rem)]">KLOSET</span>
          <Mannequin items={worn} figure={fig} tone={tone} fits={fits} selected={sel} onSelect={(id) => setSel(sel === id ? null : id)} className="h-[min(74vh,760px)]" />
          <div className="absolute left-4 top-4 flex flex-col gap-1.5">{TONES.map((t) => <button key={t.id} type="button" aria-label={`${t.id} mannequin`} aria-pressed={tone === t.id} onClick={() => setTone(t.id)} className={cn("size-7 rounded-full border-2 border-white transition", tone === t.id && "ring-2 ring-ink")} style={{ background: t.c }} />)}</div>
          <Info className="absolute bottom-3 left-4 max-w-[190px] max-sm:hidden">Visual mock-up only. It does not predict size or fit.</Info>
        </div>
        <div className="min-w-0 space-y-7">
          <section><h2 className="mb-3 text-[1.1rem]">Figure</h2><div className="grid grid-cols-4 gap-2">{FIGURES.map((f) => <button key={f.id} type="button" aria-pressed={fig === f.id} onClick={() => setFig(f.id)} className={cn("rounded-xl border-2 bg-white pb-2 pt-3 text-[0.82rem] transition", fig === f.id ? "border-blue bg-powder" : "border-transparent hover:border-powder")}><Mannequin items={[]} figure={f.id} tone={tone} className="mb-1.5 h-24" />{f.label}</button>)}</div></section>
          {cur && <section className="animate-rise rounded-xl bg-white p-4"><div className="mb-3 flex items-center justify-between"><span className="font-medium">Adjust {cur.name.toLowerCase()}</span><IconBtn label="Done adjusting" onClick={() => setSel(null)}><X /></IconBtn></div>{([["Size", "s", 0.6, 1.5, 0.02], ["Height", "dy", -90, 90, 2], ["Side", "dx", -90, 90, 2]] as const).map(([l, k, a, b, st]) => <label key={k} className="flex items-center gap-4 py-1 text-[0.87rem] text-taupe"><span className="w-12">{l}</span><input type="range" min={a} max={b} step={st} value={fit[k]} onChange={(e) => setFits({ ...fits, [cur.id]: { ...fit, [k]: +e.target.value } })} className="flex-1" /></label>)}<Button size="sm" tone="ghost" onClick={() => { setFits(Object.fromEntries(Object.entries(fits).filter(([k]) => k !== cur.id))); }}>Reset position</Button></section>}
          <section><h2 className="mb-3 text-[1.1rem]">Wardrobe</h2><div className="mb-3 flex flex-wrap gap-1.5">{SL.map(([id, l]) => <Chip key={id} on={slot === id} onClick={() => setSlot(id)}>{l}{worn.some((w) => w.slot === id) && <span className="size-1.5 rounded-full bg-ink" />}</Chip>)}</div>
            <div className="grid max-h-[290px] grid-cols-4 gap-2 overflow-y-auto">{strip.map((i) => { const a = on.includes(i.id); return <button key={i.id} type="button" aria-pressed={a} aria-label={i.name} title={i.name} onClick={() => pick(i)} className={cn("relative aspect-square rounded-xl border-2 bg-white p-2 transition", a ? "border-blue !bg-powder" : "border-transparent hover:border-powder")}><Img k={i.img} className="size-full object-contain" />{i.id === guest?.id && <span className="absolute inset-x-1 bottom-1 rounded bg-ink py-0.5 text-[0.68rem] text-ivory">From shop</span>}</button>; })}</div></section>
          <section className="border-t pt-5"><p className="mb-4 text-[0.92rem]">{worn.length ? <>{plural(worn.length, "piece")}: <span className="text-taupe">{worn.map((w) => w.name).join(", ")}</span></> : "The mannequin is waiting. Choose something above."}</p><div className="flex flex-wrap gap-2">
            <Button disabled={!worn.filter((w) => w.id !== guest?.id).length} onClick={() => { s.add("outfits", { id: uid("o"), name: "Try-on look", pieces: asPieces(worn.filter((w) => w.id !== guest?.id)), occasion: "Everyday", fav: false, created: today() }); toast(guest ? "Your own pieces were saved as a look" : "Saved to your looks", { action: { label: "View", run: () => router.push("/studio?tab=saved") } }); }}>Save as outfit</Button>
            <Button tone="line" onClick={() => { const n = v + 1; setV(n); setOn(guest ? start(n) : buildOutfit(mine, { season: currentSeason(), variant: n }).map((i) => i.id)); }}><Shuffle className="size-4" />{guest ? "Restyle around it" : "Surprise me"}</Button><Button tone="ghost" onClick={() => { setOn(guest ? [guest.id] : []); setSel(null); }}>Undress</Button></div></section>
        </div>
      </div>
    </>
  );
}
