"use client";
import Link from "next/link";
import { addDays, format } from "date-fns";
import { ArrowRight, PersonStanding, Shuffle, Sun } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TRENDS } from "@/lib/data/social";
import { brandOf } from "@/lib/data/shop";
import { isMe, usable, useStore } from "@/lib/store";
import { buildOutfit, currentSeason, gaps, outfitItems, shopFor } from "@/lib/styling";
import { REQUEST_STEPS, type Item } from "@/lib/types";
import { cn, daysSince, iso, nice, pkr, plural, today } from "@/lib/utils";
import { Button, Img, SectionHead, btn, toast, useUI } from "../ui";
import { Collage } from "../outfit/Collage";
import { EventDialog } from "../outfit/EventDialog";
import { ItemTile, Pic } from "../closet/ItemTile";

const LINK = "text-[0.9rem] text-taupe underline-offset-4 hover:text-ink hover:underline";
export function CustomerHome() {
  const s = useStore(), router = useRouter(), items = usable(s.items), [v, setV] = useState(0), [plan, setPlan] = useState<string | null>(null);
  const ev = s.events.find((e) => e.date === today() && e.outfitId), planned = s.outfits.find((o) => o.id === ev?.outfitId);
  const look: Item[] = useMemo(() => (planned && v === 0 ? outfitItems(planned, s.items) : buildOutfit(usable(s.items), { season: currentSeason(), occasion: "Everyday", variant: v })), [planned, v, s.items]);
  const order = ["bag", "outer", "one", "top", "bottom", "shoes", "acc", "jewel"];
  const lay = [...look].sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot)).slice(0, 6);
  const h = new Date().getHours(), worn = look.length > 0 && look.every((i) => i.lastWorn === today());
  const idle = [...items].filter((i) => i.seasons.includes(currentSeason())).sort((a, b) => daysSince(b.lastWorn) - daysSince(a.lastWorn)).slice(0, 5);
  const gap = gaps(s.items)[0], buys = gap ? shopFor(gap, s.products) : [], trend = TRENDS[2];
  const live = [
    ...s.bookings.filter((b) => isMe(b.client) && b.status !== "Completed" && b.status !== "Cancelled").map((b) => ({ id: b.id, img: s.pros.find((p) => p.id === b.proId)?.photo, t: `${b.serviceName} with ${s.pros.find((p) => p.id === b.proId)?.name}`, d: `${nice(b.date, "EEE d MMM")} at ${b.time}`, st: b.status, href: `/workspace/${b.workspaceId}` })),
    ...s.requests.filter((r) => isMe(r.client) && r.step < 5).map((r) => ({ id: r.id, img: r.images[0] ?? s.pros.find((p) => p.id === r.proId)?.photo, t: r.service, d: s.pros.find((p) => p.id === r.proId)?.studio ?? "", st: REQUEST_STEPS[r.step], href: "/tailors?tab=requests" })),
    ...s.designs.filter((d) => isMe(d.client) && d.status === "In review").map((d) => ({ id: d.id, img: d.cover, t: d.title, d: "Waiting for your approval", st: d.status, href: `/design/${d.id}` })),
    ...s.appointments.filter((a) => a.mine && a.date >= today() && ["Requested", "Confirmed"].includes(a.status)).map((a) => ({ id: a.id, img: s.looks.find((l) => l.id === a.lookId)?.img ?? s.looks.find((l) => l.designerId === a.designerId)?.img, t: `${a.type}, ${s.designers.find((d) => d.id === a.designerId)?.name}`, d: `${nice(a.date, "EEE d MMM")} at ${a.time}`, st: a.status as string, href: "/wedding/mine?tab=appointments" })),
    ...s.donations.filter((d) => d.step < 5).map((d) => ({ id: d.id, img: undefined, t: `Donation, ${plural(d.items.length, "piece")}`, d: d.pickup, st: "On its way", href: "/donate?tab=history" })),
  ];
  return (
    <>
      <title>KLOSET</title>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><h1 className="text-[2rem] font-bold tracking-[-0.04em] md:text-[2.6rem]">Good {h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"}, {s.profile.name.split(" ")[0]}</h1><p className="flex items-center gap-2 text-taupe" title="Sample weather, not live"><Sun className="size-4" />{format(new Date(), "EEEE d MMMM")}, {s.profile.city} 14° <span className="text-[0.8rem]">(sample)</span></p></div>

      <section aria-label="Today’s outfit" className="relative overflow-hidden rounded-2xl bg-powder">
        <div className="relative flex h-[270px] items-center justify-center sm:h-[360px] lg:h-[430px]">
          <span aria-hidden className="wordmark absolute text-[27vw] lg:text-[min(23.500vw,22.500rem)] text-blue">KLOSET</span>
          <div className="relative flex h-full w-full items-center justify-center px-3 lg:px-10" key={v}>
            {lay.map((i, k) => <button key={i.id} type="button" aria-label={i.name} onClick={() => useUI.setState({ item: i.id })} className={cn("group relative min-w-0 animate-rise", ["outer", "one", "top", "bottom"].includes(i.slot) ? "h-[82%] flex-[1.5]" : "h-[38%] flex-1", k > 0 && "-ml-[3%]")} style={{ animationDelay: `${k * 70}ms`, marginTop: ["shoes", "acc"].includes(i.slot) ? "13%" : i.slot === "bag" ? "-6%" : `${(k % 2) * 3}%`, zIndex: k % 2 ? 2 : 3 }}><Img k={i.img} alt="" loading="eager" className="size-full object-contain drop-shadow-[0_18px_16px_rgb(73_59_53/0.28)] transition duration-500 ease-soft group-hover:-translate-y-2" /></button>)}
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-3 bg-white/70 px-5 py-4 md:px-7"><div className="mr-auto"><h2 className="text-[1.2rem]">{planned && v === 0 ? planned.name : "Another way to wear it"}</h2><p className="text-[0.9rem] text-taupe">{planned && v === 0 && ev ? `Planned for ${ev.title.toLowerCase().startsWith("coffee") ? ev.title.replace("Coffee", "coffee") : ev.title}${ev.time ? ` at ${ev.time}` : ""}` : "Suggested from pieces that suit today"}</p></div>
          <Button disabled={worn} onClick={() => { s.wear(look.map((i) => i.id)); toast("Logged as worn today"); }}>{worn ? "Wearing it today" : "Wear this today"}</Button><Button tone="line" onClick={() => setV(v + 1)}><Shuffle className="size-4" />Shuffle</Button><Button tone="line" onClick={() => router.push(`/try-on?pieces=${look.map((i) => i.id).join(",")}`)}><PersonStanding className="size-4" />Try on</Button></div>
      </section>

      <section className="mt-11"><SectionHead title="Your week"><Link href="/calendar" className={LINK}>Open calendar</Link></SectionHead>
        <div className="no-scrollbar flex gap-3 overflow-x-auto lg:grid lg:grid-cols-7">{Array.from({ length: 7 }, (_, k) => { const d = addDays(new Date(), k), key = iso(d), es = s.events.filter((e) => e.date === key), e = es.find((x) => x.outfitId) ?? es[0], o = s.outfits.find((x) => x.id === e?.outfitId); return (
          <button key={key} type="button" onClick={() => (e ? router.push("/calendar") : setPlan(key))} className="group flex w-36 shrink-0 flex-col justify-start text-left lg:w-auto"><div className="mb-2 flex items-baseline gap-1.5 text-[0.88rem]"><span className={cn(k === 0 && "font-semibold")}>{k === 0 ? "Today" : format(d, "EEE")}</span><span className="text-taupe">{format(d, "d")}</span></div>{o ? <Collage pieces={o.pieces} className="rounded-xl" /> : <div className="grid aspect-[4/5] w-full place-items-center rounded-xl border-2 border-dashed border-oat text-[0.87rem] text-taupe transition group-hover:border-blue group-hover:text-ink">{e ? "Pick a look" : "Plan"}</div>}<span className="mt-2 block truncate text-[0.87rem]">{e?.title ?? " "}</span></button>); })}</div></section>

      <div className="mt-12 grid gap-x-10 gap-y-12 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section><SectionHead title="Waiting for a turn"><Link href="/insights" className={LINK}>See wardrobe insights</Link></SectionHead><div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">{idle.map((i) => <div key={i.id}><ItemTile item={i} meta={false} /><p className="text-[0.83rem] text-taupe">{i.lastWorn ? `${daysSince(i.lastWorn)} days unworn` : "Never worn"}</p></div>)}</div></section>
        <section><SectionHead title="In progress" />{live.length ? <ul className="-mt-2">{live.slice(0, 6).map((x) => <li key={x.id}><Link href={x.href} className="flex items-center gap-3.5 border-b py-3 transition hover:pl-1"><Img k={x.img} className="size-12 rounded-lg bg-white object-cover" /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{x.t}</span><span className="block truncate text-[0.85rem] text-taupe">{x.d}</span></span><span className="rounded bg-powder px-2 py-1 text-[0.78rem]">{x.st}</span></Link></li>)}</ul> : <p className="text-taupe">No bookings or orders right now.</p>}</section>
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <Link href={`/trends/${trend.id}`} className="group relative block min-h-[360px] overflow-hidden rounded-2xl"><Img k={trend.img} alt="" className="absolute inset-0 size-full object-cover object-top transition duration-700 ease-soft group-hover:scale-[1.03]" /><div className="absolute inset-x-0 bottom-0 bg-white/92 p-6"><h2 className="font-serif text-[1.8rem] font-normal italic">{trend.title}</h2><p className="mt-1 text-taupe">{trend.standfirst}</p></div></Link>
        {gap && <section className="flex flex-col rounded-2xl bg-white p-6 md:p-8"><h2 className="text-[1.5rem]">Your closet is missing: {gap.title.toLowerCase()}</h2><p className="mt-2 max-w-prose text-taupe">{gap.body}</p><div className="my-6 grid grid-cols-3 gap-3">{buys.map((p) => <Link key={p.id} href={`/shop/product/${p.id}`} className="group min-w-0"><Pic k={p.img} alt={p.name} className="bg-ivory" /><span className="mt-2 block truncate text-[0.87rem] font-medium">{p.name}</span><span className="text-[0.83rem] text-taupe">{brandOf(p.brandId).name}, {pkr(p.price)}</span></Link>)}</div><Link href="/insights?tab=check" className={cn(btn("line"), "mt-auto self-start")}>Check a purchase first<ArrowRight className="size-4" /></Link></section>}
      </div>
      {plan && <EventDialog preset={{ date: plan }} onClose={() => setPlan(null)} />}
    </>
  );
}
