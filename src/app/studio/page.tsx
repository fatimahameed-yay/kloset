"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarPlus, Copy, Heart, PersonStanding, Plus, RotateCcw, Send, Share2, Shuffle, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Chip, Empty, IconBtn, Img, Info, Input, Modal, PageHead, Segmented, Select, Swatch, Tabs, confirmThen, toast, useParam, useUI } from "@/components/ui";
import { useOwner } from "@/components/family/members";
import { Collage } from "@/components/outfit/Collage";
import { EventDialog } from "@/components/outfit/EventDialog";
import { useStore } from "@/lib/store";
import { answer, asPieces, buildOutfit, currentSeason, layout, outfitItems, wearable, type Brief } from "@/lib/styling";
import { OCCASIONS, SEASONS, type Item, type Occasion, type Outfit, type Piece, type Season, type Slot } from "@/lib/types";
import { cn, plural, today, uid } from "@/lib/utils";

const SLOTS: { id: Slot; label: string }[] = [{ id: "top", label: "Top" }, { id: "bottom", label: "Bottom" }, { id: "one", label: "Dress or kurta" }, { id: "outer", label: "Outerwear" }, { id: "shoes", label: "Shoes" }, { id: "bag", label: "Bag" }, { id: "acc", label: "Accessory" }, { id: "jewel", label: "Jewellery" }];
export default function Studio() {
  const [tab, setTab] = useParam("tab", "build"), outfits = useStore((s) => s.outfits), sp = useSearchParams(), owner = useOwner();
  return (
    <>
      <PageHead title="Styling Studio" sub={owner.me ? "Build outfits from the clothes you already own." : `Build outfits for ${owner.name}, using only ${owner.name}’s clothes${owner.child ? " that fit today" : ""}.`} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "build", label: "Build" }, { id: "ask", label: "Ask the stylist" }, { id: "saved", label: "Saved looks", n: outfits.length }]} />
      {tab === "build" ? <Builder key={`${sp.get("outfit")}-${sp.get("with")}-${sp.get("pieces")}`} outfitId={sp.get("outfit")} withId={sp.get("with")} pieceIds={sp.get("pieces")} /> : tab === "ask" ? <Ask /> : <Saved />}
    </>
  );
}

function Builder({ outfitId, withId, pieceIds }: { outfitId: string | null; withId: string | null; pieceIds: string | null }) {
  const s = useStore(), router = useRouter(), owner = useOwner(), items = useMemo(() => s.items.filter(wearable), [s.items]);
  const base = s.outfits.find((o) => o.id === outfitId);
  const [pieces, setPieces] = useState<Piece[]>(() => base ? base.pieces : pieceIds ? pieceIds.split(",").filter((x) => s.items.some((i) => i.id === x)).map((itemId) => ({ itemId })) : withId ? asPieces(buildOutfit(items, { must: [withId], season: currentSeason() })) : asPieces(buildOutfit(items, { occasion: "Everyday", season: currentSeason(), variant: 1 })));
  const [name, setName] = useState(base?.name ?? ""), [occasion, setOccasion] = useState<Occasion>(base?.occasion ?? "Everyday"), [sel, setSel] = useState<string | null>(withId), [slot, setSlot] = useState<Slot>(s.items.find((i) => i.id === withId)?.slot ?? "top"), [v, setV] = useState(1);
  const [brief, setBrief] = useState<{ season: Season; formality: "relaxed" | "any" | "formal" }>({ season: currentSeason(), formality: "any" });
  const canvas = useRef<HTMLDivElement>(null), drag = useRef<{ id: string; x: number; y: number; bx: number; by: number; moved: boolean } | null>(null);
  const on = pieces.map((p) => ({ p, i: s.items.find((x) => x.id === p.itemId)! })).filter((x) => x.i);
  const l = layout(on.map((x) => x.i.slot));
  const boxes = on.map((x, k) => ({ ...x, b: { x: x.p.x ?? l[k].x, y: x.p.y ?? l[k].y, w: x.p.w ?? l[k].w, h: x.p.h ?? l[k].h, z: l[k].z } }));
  const cur = boxes.find((x) => x.i.id === sel);
  const upd = (id: string, q: Partial<Piece>) => setPieces((r) => r.map((p) => (p.itemId === id ? { ...p, ...q } : p)));
  function pick(i: Item) {
    if (pieces.some((p) => p.itemId === i.id)) { setPieces(pieces.filter((p) => p.itemId !== i.id)); if (sel === i.id) setSel(null); return; }
    const multi = i.slot === "acc" || i.slot === "jewel";
    const clash = (x: Item) => (!multi && x.slot === i.slot) || (i.slot === "one" && x.slot === "bottom") || (i.slot === "one" && x.slot === "top") || ((i.slot === "bottom" || i.slot === "top") && x.slot === "one");
    setPieces([...pieces.filter((p) => { const x = s.items.find((q) => q.id === p.itemId); return x && !clash(x); }), { itemId: i.id }]); setSel(i.id);
  }
  const suggest = () => { const n = v + 1; setV(n); const b: Brief = { occasion, season: brief.season, variant: n, formal: brief.formality === "formal", relaxed: brief.formality === "relaxed", must: cur ? [cur.i.id] : [] }; setPieces(asPieces(buildOutfit(items, b))); };
  function save(copy = false) {
    if (!pieces.length) return;
    const nm = name.trim() || `${occasion} look`;
    if (base && !copy) { s.patch("outfits", base.id, { name: nm, occasion, pieces }); toast("Outfit updated"); return; }
    const id = uid("o"); s.add("outfits", { id, name: nm, pieces, occasion, fav: false, created: today() });
    toast(`Saved “${nm}”`, { action: { label: "See saved looks", run: () => router.push("/studio?tab=saved") } }); router.replace(`/studio?outfit=${id}`);
  }
  const strip = items.filter((i) => i.slot === slot);
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <div ref={canvas} onPointerDown={(e) => { if (e.target === e.currentTarget) setSel(null); }} className="dots relative mx-auto aspect-square max-h-[72vh] w-full touch-none overflow-hidden rounded-2xl sm:aspect-[6/5]" data-testid="canvas">
          <div className="absolute inset-y-0 left-1/2 aspect-[4/5] -translate-x-1/2" style={{ height: "100%" }} data-stage>
            {boxes.map(({ i, b }) => (
              <div key={i.id} role="button" tabIndex={0} aria-label={`${i.name}, drag to move, arrow keys to nudge`} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, zIndex: sel === i.id ? 20 : b.z }}
                className={cn("group absolute cursor-grab rounded-lg transition-[outline] active:cursor-grabbing", sel === i.id && "outline-2 outline-dashed outline-offset-4 outline-blue")}
                onKeyDown={(e) => { const d = ({ ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); upd(i.id, { x: b.x + d[0], y: b.y + d[1] }); } if (e.key === "Enter") { setSel(i.id); setSlot(i.slot); } if (e.key === "Delete") pick(i); }}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { id: i.id, x: e.clientX, y: e.clientY, bx: b.x, by: b.y, moved: false }; }}
                onPointerMove={(e) => { const d = drag.current; if (!d || d.id !== i.id) return; const r = e.currentTarget.parentElement!.getBoundingClientRect(), dx = ((e.clientX - d.x) / r.width) * 100, dy = ((e.clientY - d.y) / r.height) * 100; if (Math.abs(dx) + Math.abs(dy) > 1) d.moved = true; if (d.moved) upd(i.id, { x: Math.max(-18, Math.min(118 - b.w, d.bx + dx)), y: Math.max(-5, Math.min(105 - b.h, d.by + dy)) }); }}
                onPointerUp={() => { drag.current = null; setSel(i.id); setSlot(i.slot); }}>
                <Img k={i.img} alt="" className="pointer-events-none size-full object-contain drop-shadow-[0_12px_12px_rgb(73_59_53/0.2)]" />
                <span aria-hidden className={cn("absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-ink bg-white shadow transition", sel === i.id ? "opacity-0" : "opacity-80 group-hover:scale-125")} />
              </div>
            ))}
          </div>
          {!pieces.length && <div className="pointer-events-none absolute inset-0 grid place-items-center text-center text-taupe"><span>Pick a piece below to start<br />your outfit.</span></div>}
          {cur && <div className="absolute inset-x-3 bottom-3 z-30 flex animate-rise flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-white/95 px-4 py-2.5"><span className="mr-auto truncate text-[0.9rem] font-medium">{cur.i.name}</span><label className="flex items-center gap-2 text-[0.83rem] text-taupe">Size<input type="range" min={0.6} max={1.6} step={0.05} value={cur.b.w / l[boxes.indexOf(cur)].w} onChange={(e) => { const o = l[boxes.indexOf(cur)]; upd(cur.i.id, { w: o.w * +e.target.value, h: o.h * +e.target.value, x: cur.b.x, y: cur.b.y }); }} className="w-24" /></label><Button size="sm" tone="ghost" onClick={() => useUI.setState({ item: cur.i.id })}>Details</Button><Button size="sm" tone="ghost" onClick={() => pick(cur.i)}><X className="size-3.5" />Remove</Button></div>}
        </div>
        <div className="mt-6">
          <div className="mb-3 flex items-baseline justify-between"><h2 className="text-[1.15rem]">{on.some((x) => x.i.slot === slot) ? "Swap" : "Add"} {SLOTS.find((x) => x.id === slot)!.label.toLowerCase()}</h2><span className="text-[0.87rem] text-taupe">{plural(strip.length, "option")}</span></div>
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">{SLOTS.map((x) => <Chip key={x.id} on={slot === x.id} onClick={() => setSlot(x.id)}>{x.label}{on.some((o) => o.i.slot === x.id) && <span className="size-1.5 rounded-full bg-ink" />}</Chip>)}</div>
          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">{strip.map((i) => { const a = pieces.some((p) => p.itemId === i.id); return <button key={i.id} type="button" aria-pressed={a} title={i.name} aria-label={`${a ? "Remove" : "Add"} ${i.name}`} onClick={() => pick(i)} className={cn("size-24 shrink-0 rounded-xl border-2 bg-white p-2.5 transition hover:border-powder", a ? "border-blue !bg-powder" : "border-transparent")}><Img k={i.img} className="size-full object-contain" /></button>; })}{!strip.length && <button type="button" onClick={() => useUI.setState({ adding: true })} className="flex h-24 items-center gap-2 rounded-xl border-2 border-dashed border-oat px-5 text-taupe"><Plus className="size-4" />Add one to your closet</button>}</div>
        </div>
      </div>
      <aside className="space-y-7">
        <section><Input aria-label="Outfit name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name this outfit" className="h-12 !text-[1.05rem] font-medium" />
          <div className="mt-3 flex flex-wrap gap-2"><Button className="flex-1" disabled={!pieces.length} onClick={() => save()}>{base ? "Update outfit" : "Save outfit"}</Button>{base && <Button tone="line" onClick={() => save(true)}><Copy className="size-4" />Save as new</Button>}{!owner.child && <Button tone="line" disabled={!pieces.length} onClick={() => router.push(`/try-on?pieces=${pieces.map((p) => p.itemId).join(",")}`)}><PersonStanding className="size-4" />Try on</Button>}<IconBtn label="Clear canvas" onClick={() => { setPieces([]); setSel(null); }}><RotateCcw /></IconBtn></div></section>
        <section className="border-t pt-6"><h2 className="mb-4 text-[1.15rem]">Suggest an outfit</h2>
          <div className="space-y-3"><div className="grid grid-cols-2 gap-3"><Select aria-label="Occasion" options={OCCASIONS} value={occasion} onChange={(e) => setOccasion(e.target.value as Occasion)} /><Select aria-label="Season" options={SEASONS} value={brief.season} onChange={(e) => setBrief({ ...brief, season: e.target.value as Season })} /></div>
            <Segmented label="Formality" value={brief.formality} onChange={(f) => setBrief({ ...brief, formality: f })} options={[{ id: "relaxed", label: "Relaxed" }, { id: "any", label: "Either" }, { id: "formal", label: "Dressed up" }]} />
            <Button tone="soft" className="w-full" onClick={suggest}><Shuffle className="size-4" />{cur ? `Suggest around this ${SLOTS.find((x) => x.id === cur.i.slot)!.label.toLowerCase()}` : "Suggest something"}</Button><Info>Matches colour, season, occasion and wear history from your own closet. Rule-based, no AI model.</Info></div></section>
        <section className="border-t pt-6"><h2 className="mb-2 text-[1.15rem]">{plural(on.length, "piece")} in this look</h2><ul>{on.map(({ i }) => <li key={i.id} className="flex items-center gap-3 border-b py-2.5"><Img k={i.img} className="size-11 object-contain" /><button type="button" className="min-w-0 flex-1 text-left" onClick={() => { setSel(i.id); setSlot(i.slot); }}><span className="block truncate text-[0.92rem] font-medium">{i.name}</span><span className="flex items-center gap-1.5 text-[0.82rem] text-taupe"><Swatch c={i.color} className="size-2.5" />{i.color}</span></button><IconBtn label={`Remove ${i.name}`} onClick={() => pick(i)}><X /></IconBtn></li>)}</ul></section>
      </aside>
    </div>
  );
}

const PROMPTS = ["Style me for a casual brunch", "Create an elegant Eid outfit", "What should I wear to work?", "Style something using my black trousers", "Create a minimalist winter look", "Give me something I haven’t worn recently"];
const KID_PROMPTS = ["Something warm for the weekend", "A birthday party outfit", "An outfit for school", "Something for Eid", "A simple neutral look", "Something not worn recently"];
function Ask() {
  const s = useStore(), router = useRouter(), owner = useOwner(), [t, setT] = useState(""), [busy, setBusy] = useState(false), [n, setN] = useState(0), end = useRef<HTMLDivElement>(null), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [s.chat.length, busy]);
  const chat = [...s.chat].reverse();
  function send(text: string, again = false) {
    if (!text.trim() || busy) return;
    const k = again ? n + 1 : 0; setN(k);
    s.add("chat", { id: uid("ch"), me: true, text: again ? "Show me another option" : text.trim() }); setT(""); setBusy(true);
    setTimeout(() => { if (!alive.current) return; const r = answer(text, useStore.getState().items, k); s.add("chat", { id: uid("ch"), me: false, text: r.text, name: r.name, itemIds: r.items.map((i) => i.id) }); setBusy(false); }, 900);
  }
  const lastAsk = s.chat.find((c) => c.me && c.text !== "Show me another option")?.text ?? "";
  return (
    <div className="mx-auto max-w-3xl">
      {!chat.length && <div className="pb-10 pt-6"><h2 className="mb-6 text-[1.9rem] font-bold tracking-[-0.04em]">{owner.me ? "What are you dressing for?" : `What is ${owner.name} dressing for?`}</h2><div className="grid gap-x-6 sm:grid-cols-2">{(owner.child ? KID_PROMPTS : PROMPTS).map((p) => <button key={p} type="button" onClick={() => send(p)} className="flex items-center justify-between gap-3 border-b py-4 text-left transition hover:border-blue hover:pl-1.5">{p}<Send className="size-4 text-blue" /></button>)}</div></div>}
      <div className="space-y-7" aria-live="polite">
        {chat.map((c, k) => { const got = (c.itemIds ?? []).map((id) => s.items.find((i) => i.id === id)).filter((i): i is Item => !!i); return c.me ? <p key={c.id} className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-powder px-4 py-2.5">{c.text}</p> : (
          <div key={c.id} className="grid animate-rise gap-5 sm:grid-cols-[230px_1fr]">
            {got.length > 0 && <Collage pieces={asPieces(got)} className="rounded-xl" />}
            <div className="self-center">{c.name && <h3 className="mb-2 text-[1.2rem]">{c.name}</h3>}<p className="leading-relaxed">{c.text}</p>
              {got.length > 0 && <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" onClick={() => { s.add("outfits", { id: uid("o"), name: c.name!, pieces: asPieces(got), occasion: got.find((i) => i.slot !== "acc")?.occasions[0] ?? "Everyday", fav: false, created: today() }); toast("Saved to your looks"); }}>Save look</Button><Button size="sm" tone="line" onClick={() => router.push(`/studio?pieces=${got.map((i) => i.id).join(",")}`)}>Edit on canvas</Button>{k === chat.length - 1 && <Button size="sm" tone="line" onClick={() => send(lastAsk, true)}><Shuffle className="size-3.5" />Another option</Button>}</div>}</div>
          </div>); })}
        {busy && <p className="flex items-center gap-2 text-taupe"><span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse rounded-full bg-blue" style={{ animationDelay: `${i * 160}ms` }} />)}</span>Looking through your closet</p>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(t); }} className="sticky bottom-0 mt-8 bg-ivory pb-3 pt-3"><div className="flex gap-2"><Input aria-label="Ask the stylist" value={t} onChange={(e) => setT(e.target.value)} placeholder="Dinner with friends, something burgundy" className="h-12" /><Button type="submit" size="lg" disabled={!t.trim() || busy} aria-label="Send"><Send className="size-4" /></Button>{chat.length > 0 && <Button size="lg" tone="ghost" onClick={() => s.put({ chat: [] })}>Clear</Button>}</div><Info className="mt-2">Demo stylist. It reads keywords and your wardrobe data, and does not call an AI model.</Info></form>
    </div>
  );
}

function Saved() {
  const s = useStore(), router = useRouter(), owner = useOwner(), [f, setF] = useState("All"), [view, setView] = useState<string | null>(null), [plan, setPlan] = useState<string | null>(null);
  const list = s.outfits.filter((o) => f === "All" || (f === "Favourites" ? o.fav : o.occasion === f)), o = s.outfits.find((x) => x.id === view);
  const dup = (x: Outfit) => { s.add("outfits", { ...x, id: uid("o"), name: x.name + " (copy)", fav: false, created: today() }); toast("Outfit duplicated"); };
  const del = (x: Outfit) => confirmThen({ title: `Delete ${x.name}?`, body: "It will also be unassigned from any calendar days.", action: "Delete outfit", run: () => { setView(null); s.remove("outfits", x.id); s.put({ events: s.events.map((e) => (e.outfitId === x.id ? { ...e, outfitId: undefined } : e)), plans: s.plans.map((p) => ({ ...p, looks: p.looks.map((l) => (l.outfitId === x.id ? { ...l, outfitId: undefined } : l)) })) }); toast("Outfit deleted"); } });
  return (
    <>
      <div className="no-scrollbar mb-6 flex gap-1.5 overflow-x-auto">{["All", "Favourites", ...OCCASIONS].map((x) => <Chip key={x} on={f === x} onClick={() => setF(x)}>{x}</Chip>)}</div>
      {!list.length ? <Empty title="No looks here yet" body="Build one on the canvas or ask the stylist for a starting point."><Button onClick={() => router.push("/studio")}>Build an outfit</Button></Empty> :
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-3 2xl:grid-cols-4">{list.map((x) => (
          <article key={x.id} className="group"><div className="relative"><button type="button" className="block w-full" aria-label={`View ${x.name}`} onClick={() => setView(x.id)}><Collage pieces={x.pieces} className="rounded-xl transition duration-500 group-hover:shadow-lift" /></button><IconBtn label={x.fav ? "Remove from favourites" : "Add to favourites"} className="absolute right-2 top-2 rounded-full" onClick={() => s.patch("outfits", x.id, { fav: !x.fav })}><Heart className={x.fav ? "fill-ink" : "text-taupe"} /></IconBtn></div>
            <div className="mt-3 flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-[1rem]">{x.name}</h3><p className="text-[0.85rem] text-taupe">{x.occasion}, {plural(x.pieces.length, "piece")}</p></div><div className="-mr-2 flex"><IconBtn label="Add to calendar" onClick={() => setPlan(x.id)}><CalendarPlus /></IconBtn><IconBtn label="Duplicate" className="max-sm:hidden" onClick={() => dup(x)}><Copy /></IconBtn></div></div></article>))}</div>}
      <Modal wide open={!!o} onClose={() => setView(null)} title={o?.name ?? ""} desc={o && `${o.occasion}, ${plural(o.pieces.length, "piece")}`}>{o && <div className="grid gap-7 md:grid-cols-[1fr_300px]"><Collage pieces={o.pieces} className="rounded-xl" /><div className="flex flex-col"><ul className="mb-6">{outfitItems(o, s.items).map((i) => <li key={i.id}><button type="button" onClick={() => { setView(null); useUI.setState({ item: i.id }); }} className="flex w-full items-center gap-3 border-b py-2 text-left hover:bg-white"><Img k={i.img} className="size-11 object-contain" /><span className="text-[0.9rem]">{i.name}</span></button></li>)}</ul>
        <div className="grid grid-cols-2 gap-2"><Button onClick={() => router.push(`/studio?outfit=${o.id}`)}>Edit</Button><Button tone="line" onClick={() => { setView(null); setPlan(o.id); }}><CalendarPlus className="size-4" />Plan</Button><Button tone="line" onClick={() => { s.wear(o.pieces.map((p) => p.itemId)); toast("Logged as worn today"); }}>Wore it today</Button>{!owner.child && <Button tone="line" onClick={() => router.push(`/try-on?pieces=${o.pieces.map((p) => p.itemId).join(",")}`)}><PersonStanding className="size-4" />Try on</Button>}<Button tone="line" onClick={() => { setView(null); useUI.setState({ share: o.id }); }}><Share2 className="size-4" />Share</Button><Button tone="line" onClick={() => dup(o)}><Copy className="size-4" />Duplicate</Button><Button tone="ghost" className="col-span-2" onClick={() => del(o)}><Trash2 className="size-4" />Delete outfit</Button></div></div></div>}</Modal>
      {plan && <EventDialog preset={{ outfitId: plan }} onClose={() => setPlan(null)} />}
    </>
  );
}
