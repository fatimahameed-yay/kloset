"use client";
import { useRouter } from "next/navigation";
import { Check, Leaf, X } from "lucide-react";
import { useState } from "react";
import { Area, Button, Chip, Empty, Field, IconBtn, Img, Info, Input, PageHead, Select, Steps, Tabs, toast, useParam } from "@/components/ui";
import { useMembers, useOwner } from "@/components/family/members";
import { PARTNERS } from "@/lib/data/social";
import { allItems, usable, useStore } from "@/lib/store";
import { CONDITIONS, DONATION_STEPS } from "@/lib/types";
import { cn, daysFrom, daysSince, nice, plural, today } from "@/lib/utils";

export default function Donate() {
  const s = useStore(), owner = useOwner(), [tab, setTab] = useParam("tab", "bin");
  return (
    <>
      <PageHead title="Donate Bin" sub={owner.me ? "Pass on what you no longer reach for, and see where it goes." : `Pass on what ${owner.name} has outgrown or stopped wearing.`} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "bin", label: "Fill the bin", n: s.bin.length }, { id: "history", label: "Track donations", n: s.donations.length }, { id: "partners", label: "Partners" }]} />
      {tab === "bin" ? <Bin done={() => setTab("history")} /> : tab === "history" ? <History go={() => setTab("bin")} /> : <Partners />}
    </>
  );
}
function Bin({ done }: { done: () => void }) {
  const s = useStore(), owner = useOwner(), items = usable(s.items), [f, setF] = useState("Suggested"), [partner, setPartner] = useState(PARTNERS[0].id), [pickup, setPickup] = useState("Home pickup"), [date, setDate] = useState(daysFrom(3)), [note, setNote] = useState("");
  const list = [...items].sort((a, b) => daysSince(b.lastWorn) - daysSince(a.lastWorn)).filter((i) => f === "Everything" || (f === "Suggested" ? daysSince(i.lastWorn) > 60 || i.worn < 5 || i.fit === "Too small" : f === "Winter" ? i.seasons.includes("Winter") : ["shoes", "bag"].includes(i.slot)));
  const flip = (id: string) => s.put({ bin: s.bin.some((b) => b.itemId === id) ? s.bin.filter((b) => b.itemId !== id) : [...s.bin, { itemId: id, condition: items.find((i) => i.id === id)?.condition ?? "Good" }] });
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div><div className="mb-5 flex flex-wrap gap-1.5">{["Suggested", "Winter", "Shoes and bags", "Everything"].map((x) => <Chip key={x} on={f === x} onClick={() => setF(x)}>{x}</Chip>)}</div>{f === "Suggested" && <p className="mb-5 text-taupe">{owner.child ? "Outgrown pieces, and anything unworn for two months or worn fewer than five times." : "Pieces you have not worn in two months, or have worn fewer than five times."}</p>}
        {list.length ? <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">{list.map((i) => { const on = s.bin.some((b) => b.itemId === i.id); return <button key={i.id} type="button" aria-pressed={on} onClick={() => flip(i.id)} className="group min-w-0 text-left"><span className={cn("relative block aspect-square rounded-xl border-2 bg-white p-3 transition", on ? "border-blue bg-powder" : "border-transparent group-hover:border-powder")}><Img k={i.img} className="size-full object-contain" />{on && <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-blue"><Check className="size-3.5" /></span>}</span><span className="mt-1.5 block truncate text-[0.85rem]">{i.name}</span><span className="text-[0.82rem] text-taupe">{i.lastWorn ? `${daysSince(i.lastWorn)} days unworn` : "Never worn"}</span></button>; })}</div> : <Empty title="Nothing to suggest" body="You are wearing what you own. Well done." />}</div>
      <aside className="xl:sticky xl:top-2 xl:self-start"><div className="rounded-2xl bg-white p-6"><h2 className="mb-4 text-[1.3rem]">{s.bin.length ? `${plural(s.bin.length, "piece")} in the bin` : owner.me ? "Your bin is empty" : `${owner.name}’s bin is empty`}</h2>
        {!s.bin.length ? <p className="text-taupe">Select pieces to start a donation.</p> : <>
          <ul className="mb-5 max-h-64 overflow-y-auto">{s.bin.map((b) => { const i = s.items.find((x) => x.id === b.itemId); return i && <li key={b.itemId} className="flex items-center gap-3 border-b py-2"><Img k={i.img} className="size-11 shrink-0 object-contain" /><span className="min-w-0 flex-1 truncate text-[0.9rem]">{i.name}</span><Select aria-label={`Condition of ${i.name}`} className="!w-[124px] !py-1.5 text-[0.82rem]" options={CONDITIONS} value={b.condition} onChange={(e) => s.put({ bin: s.bin.map((x) => (x.itemId === b.itemId ? { ...x, condition: e.target.value } : x)) })} /><IconBtn label={`Remove ${i.name}`} onClick={() => flip(i.id)}><X /></IconBtn></li>; })}</ul>
          <div className="space-y-4"><Field label="Send to"><Select value={partner} onChange={(e) => setPartner(e.target.value)} options={PARTNERS.map((p) => ({ v: p.id, l: `${p.name}, ${p.city}` }))} /></Field><div className="grid grid-cols-2 gap-3"><Field label="How"><Select options={["Home pickup", "Drop-off point"]} value={pickup} onChange={(e) => setPickup(e.target.value)} /></Field><Field label="Preferred date"><Input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></Field></div><Field label="Note for the partner"><Area className="!min-h-16" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Sizes, repairs needed" /></Field><Button size="lg" className="w-full" disabled={!date} onClick={() => { s.donate({ partnerId: partner, pickup, date, note: note.trim() }); toast("Donation requested. Thank you."); done(); }}>Request {pickup === "Home pickup" ? "pickup" : "drop-off"}</Button></div></>}</div></aside>
    </div>
  );
}
function History({ go }: { go: () => void }) {
  const s = useStore(), all = useMembers(), pool = allItems(s), router = useRouter(), count = (d: (typeof s.donations)[number]) => d.items.length || 5, done = s.donations.filter((d) => d.step >= 3), pcs = done.reduce((a, d) => a + count(d), 0), pts = s.donations.reduce((a, d) => a + d.points, 0);
  return (
    <>
      <div className="mb-10 grid overflow-hidden rounded-2xl bg-powder md:grid-cols-[1.1fr_1fr]"><div className="p-7 md:p-9"><div className="font-display text-[4.5rem] font-bold leading-[0.85] tracking-[-0.06em]">{pts}</div><p className="mt-3 text-[1.05rem]">points earned. Points arrive when a partner verifies a donation, 50 per piece.</p><Button className="mt-5" disabled={pts < 200} onClick={() => { toast("Demo reward: Rs 1,000 off your next styling session"); router.push("/stylists"); }}>{pts < 200 ? `${200 - pts} points to your first reward` : "Use 200 points on a styling session"}</Button></div>
        <dl className="grid content-center gap-5 p-7 md:p-9 [&_dd]:font-display [&_dd]:text-[1.5rem] [&_dd]:font-semibold [&_dt]:text-taupe"><div><dt>Pieces donated</dt><dd>{pcs}</dd></div><div><dt className="flex items-center gap-1.5"><Leaf className="size-4" />Water kept in use</dt><dd>{(pcs * 2100).toLocaleString("en-US")} litres</dd></div><div><dt>Textiles kept from landfill</dt><dd>{(pcs * 0.45).toFixed(1)} kg</dd></div><Info>Impact figures are illustrative mock data, not measurements.</Info></dl></div>
      {s.donations.length ? <div className="space-y-5">{s.donations.map((d) => { const p = PARTNERS.find((x) => x.id === d.partnerId)!; return <article key={d.id} className="rounded-2xl bg-white p-5 md:p-7"><div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-[1.2rem]">{plural(count(d), "piece")} to {p.name}</h2><p className="text-taupe">{d.pickup}, {nice(d.date, "EEEE d MMMM")}{d.owner && d.owner !== "me" && `, from ${all.find((m) => m.id === d.owner)?.name ?? "a former"}${all.some((m) => m.id === d.owner) ? "’s" : ""} closet`}</p>{d.note && <p className="mt-1">{d.note}</p>}</div><div className="flex gap-1.5">{d.items.map((b) => { const i = pool.find((x) => x.id === b.itemId); return i && <Img key={b.itemId} k={i.img} alt={`${i.name}, ${b.condition}`} className="size-14 rounded-lg bg-ivory object-contain p-1" />; })}</div></div><Steps steps={DONATION_STEPS} at={d.step} />{d.step < 5 && <div className="mt-5 flex items-center gap-3"><Button size="sm" tone="line" onClick={() => s.advanceDonation(d.id)}>Simulate next step</Button><Info>Stands in for the partner’s update.</Info></div>}{d.points > 0 && <p className="mt-4 text-[0.9rem] font-medium">+{d.points} points</p>}</article>; })}</div> : <Empty title="No donations yet" body="Fill your bin to get started."><Button onClick={go}>Fill the bin</Button></Empty>}
    </>
  );
}
const Partners = () => <><div className="grid gap-x-8 gap-y-10 md:grid-cols-2">{PARTNERS.map((p) => <article key={p.id}><Img k={p.img} className="h-60 w-full rounded-2xl object-cover" /><h2 className="mt-4 text-[1.35rem]">{p.name}</h2><p className="text-taupe">{p.city}</p><p className="mt-2">{p.focus}.</p><p className="mt-1 text-[0.9rem] text-taupe">Accepts: {p.accepts}</p></article>)}</div><Info className="mt-10">These organisations are fictional and were created for this prototype.</Info></>;
