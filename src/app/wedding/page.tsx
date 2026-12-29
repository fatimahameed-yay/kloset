"use client";
import Link from "next/link";
import { BookmarkPlus } from "lucide-react";
import { useState } from "react";
import { Button, IconBtn, Img, PageHead, SectionHead, btn } from "@/components/ui";
import { AppointmentFlow } from "@/components/wedding/flows";
import { BoardPicker, Disclaimer, LineCard, LookGrid, WeddingNav } from "@/components/wedding/parts";
import { BRIDAL_CATS, GROOM_CATS, INSPIRATION } from "@/lib/data/wedding";
import { useStore } from "@/lib/store";
import { WEDDING_EVENTS } from "@/lib/types";
import { cn } from "@/lib/utils";

const DOORS = [{ side: "Bridal", img: "photo/w-lehenga-red", cats: BRIDAL_CATS }, { side: "Groom", img: "photo/w-sherwani-maroon", cats: GROOM_CATS }];
const EVENT_IMG: Record<string, string> = { Engagement: "photo/w-peach-seated", Mehndi: "photo/w-mehndi-joy", Nikkah: "photo/w-nikkah-sign", Barat: "photo/w-kalire", Walima: "photo/w-lehenga-blush", Reception: "photo/w-tux-detail" };
const link = "text-[0.9rem] text-taupe underline-offset-4 hover:text-ink hover:underline";
export default function Wedding() {
  const s = useStore(), live = s.looks.filter((l) => l.live), [book, setBook] = useState(false), [pin, setPin] = useState("");
  const mine = s.lines.filter((l) => s.savedLines.includes(l.id)), who = s.designers.filter((d) => s.savedDesigners.includes(d.id)), featured = ["zoya-day", "rafiq-dulha", "nomi-s"].map((id) => s.lines.find((l) => l.id === id)).filter((l) => !!l);
  return (
    <>
      <PageHead title="The Wedding Edit" sub="Find the outfit for every event, save it beside the rest of your wardrobe, and book time with a designer."><Link href="/wedding/mine" className={btn("line")}>My Wedding Edit</Link><Button onClick={() => setBook(true)}>Book an appointment</Button></PageHead>
      <WeddingNav />
      <section className="grid gap-x-5 gap-y-9 md:grid-cols-2">{DOORS.map((d) => <div key={d.side}><Link href={`/wedding/browse?side=${d.side}`} className="group relative block h-[420px] overflow-hidden rounded-2xl md:h-[600px]"><Img k={d.img} alt="" loading="eager" className="size-full object-cover object-top transition duration-1000 ease-soft group-hover:scale-[1.02]" /><span className="absolute bottom-4 left-4 rounded-lg bg-ivory px-5 py-3 font-display text-[1.6rem] font-bold tracking-[-0.04em]">{d.side}</span></Link>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">{d.cats.map((c) => <li key={c}><Link href={`/wedding/browse?side=${d.side}&cat=${encodeURIComponent(c)}`} className="text-[0.95rem] underline decoration-oat decoration-2 underline-offset-4 transition hover:decoration-blue">{c}</Link></li>)}</ul></div>)}</section>
      <section className="mt-16"><SectionHead title="Popular looks"><Link href="/wedding/browse?side=All" className={link}>See everything</Link></SectionHead><LookGrid looks={live.filter((l) => l.popular).slice(0, 8)} /></section>
      <section className="mt-16"><SectionHead title="By event" /><div className="no-scrollbar flex gap-4 overflow-x-auto lg:grid lg:grid-cols-6">{WEDDING_EVENTS.map((e) => <Link key={e} href={`/wedding/browse?side=All&event=${e}`} className="group w-40 shrink-0 lg:w-auto"><span className="block aspect-[4/5] overflow-hidden rounded-xl"><Img k={EVENT_IMG[e]} alt="" className="size-full object-cover transition duration-700 ease-soft group-hover:scale-[1.04]" /></span><span className="mt-2 block font-medium">{e}</span></Link>)}</div></section>
      <section className="mt-16 rounded-2xl bg-powder p-6 md:p-10"><SectionHead title="Designers"><Link href="/wedding/designers" className="text-[0.9rem] underline-offset-4 hover:underline">Open the directory</Link></SectionHead><ul className="columns-1 gap-10 sm:columns-2 lg:columns-3">{s.designers.map((d) => <li key={d.id} className="break-inside-avoid"><Link href={`/wedding/designers/${d.id}`} className="block border-b border-ink/10 py-2.5 font-display text-[1.3rem] font-semibold tracking-[-0.03em] transition hover:pl-2">{d.name}</Link></li>)}</ul></section>
      <section className="mt-16"><SectionHead title="Featured collections" /><div className="grid gap-x-5 gap-y-8 md:grid-cols-3">{featured.map((l) => <LineCard key={l.id} line={l} />)}</div></section>
      <section className="mt-16"><SectionHead title="New arrivals"><span className="text-[0.88rem] text-taupe">Sample listings</span></SectionHead><LookGrid wide looks={live.filter((l) => l.isNew).slice(0, 10)} /></section>
      <section className="mt-16"><SectionHead title="Inspiration"><span className="text-[0.88rem] text-taupe">Save a detail to a moodboard</span></SectionHead><div className="columns-2 gap-4 md:columns-3 lg:columns-4">{INSPIRATION.slice(0, 12).map((k, i) => <figure key={k} className="group relative mb-4 break-inside-avoid overflow-hidden rounded-xl"><Img k={k} alt="Wedding inspiration" className={cn("w-full object-cover", ["h-64", "h-80", "h-56"][i % 3])} /><IconBtn label="Add picture to a moodboard" onClick={() => setPin(k)} className="absolute right-2 top-2 rounded-full bg-white/90"><BookmarkPlus /></IconBtn></figure>)}</div></section>
      {who.length + mine.length > 0 && <section className="mt-16"><SectionHead title="Saved designers and collections"><Link href="/wedding/mine?tab=designers" className={link}>Manage</Link></SectionHead><div className="mb-6 flex flex-wrap gap-2">{who.map((d) => <Link key={d.id} href={`/wedding/designers/${d.id}`} className={btn("line")}>{d.name}</Link>)}</div><div className="grid gap-x-5 gap-y-8 md:grid-cols-3">{mine.slice(0, 3).map((l) => <LineCard key={l.id} line={l} />)}</div></section>}
      <Disclaimer className="mt-14 max-w-3xl" />
      {book && <AppointmentFlow onClose={() => setBook(false)} />}{pin && <BoardPicker image={{ src: pin, label: "Inspiration" }} onClose={() => setPin("")} />}
    </>
  );
}
