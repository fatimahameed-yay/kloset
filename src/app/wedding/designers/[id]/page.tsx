"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarPlus, Heart, MapPin, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Chip, Empty, Img, SectionHead, btn } from "@/components/ui";
import { AppointmentFlow, EnquiryDialog } from "@/components/wedding/flows";
import { Disclaimer, LineCard, LookGrid, Mark, WeddingNav, useSaveDesigner } from "@/components/wedding/parts";
import { useStore } from "@/lib/store";
import type { Designer } from "@/lib/types";
import { cn } from "@/lib/utils";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export default function Page() { const { id } = useParams<{ id: string }>(), d = useStore((s) => s.designers.find((x) => x.id === id)); return d ? <Profile key={d.id} d={d} /> : <Empty title="Designer not found" body="They may have been removed from the sample directory."><Link href="/wedding/designers" className={btn("line")}>All designers</Link></Empty>; }
function Profile({ d }: { d: Designer }) {
  const s = useStore(), [on, flip] = useSaveDesigner(d), [dlg, setDlg] = useState(""), [cat, setCat] = useState("All"), looks = s.looks.filter((l) => l.designerId === d.id && l.live), lines = s.lines.filter((l) => l.designerId === d.id), cats = [...new Set(looks.map((l) => l.category))], show = looks.filter((l) => cat === "All" || l.category === cat);
  useEffect(() => { document.title = `${d.name} | KLOSET`; }, [d]);
  return (
    <>
      <WeddingNav />
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12"><div className="flex flex-col justify-center"><Mark d={d} className="size-20 text-[1.6rem]" /><h1 className="mt-5 text-[clamp(2.4rem,4.5vw,4rem)] font-bold leading-[0.98] tracking-[-0.05em]">{d.name}</h1><p className="mt-4 max-w-md text-[1.08rem] leading-relaxed">{d.about}</p><p className="mt-4 flex items-start gap-2 text-[0.92rem] text-taupe"><MapPin className="mt-0.5 size-4 shrink-0" />{d.city}. {d.fictional ? "Fictional boutique address." : "Sample location, not verified."}</p><div className="mt-6 flex flex-wrap gap-2"><Button size="lg" onClick={() => setDlg("book")}><CalendarPlus className="size-4" />Book an appointment</Button><Button size="lg" tone="line" onClick={() => setDlg("ask")}><MessageCircle className="size-4" />Enquire</Button><Button size="lg" tone="line" aria-pressed={on} onClick={flip}><Heart className={cn("size-4", on && "fill-ink")} />{on ? "Shortlisted" : "Shortlist"}</Button></div><Disclaimer d={d} className="mt-6 max-w-md" /></div>
        <div className="grid h-[420px] grid-cols-2 gap-3 md:h-[560px]">{looks.slice(0, 2).map((l, i) => <Img key={l.id} k={l.img} alt="Illustrative stock photograph" loading="eager" className={cn("size-full rounded-2xl object-cover object-top", looks.length === 1 && "col-span-2", i === 1 && "mt-0")} />)}</div></div>
      <dl className="mt-10 grid gap-6 border-y py-6 sm:grid-cols-3 [&_dt]:text-[0.88rem] [&_dt]:text-taupe"><div><dt>Categories</dt><dd>{[...new Set([...d.focus, ...cats])].join(", ")}</dd></div><div><dt>For</dt><dd>{d.sides.join(" and ")}</dd></div><div><dt>Appointment days (sample)</dt><dd>{d.days.map((x) => DAYS[x]).join(", ")}</dd></div></dl>
      <section className="mt-14"><SectionHead title="Sample collections" />{lines.length ? <div className="grid gap-x-5 gap-y-8 md:grid-cols-2 lg:grid-cols-3">{lines.map((l) => <LineCard key={l.id} line={l} />)}</div> : <p className="text-taupe">No collections listed yet.</p>}</section>
      <section className="mt-14"><SectionHead title="Sample designs" />{cats.length > 1 && <div className="mb-5 flex flex-wrap gap-1.5">{["All", ...cats].map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>}{show.length ? <LookGrid looks={show} /> : <Empty title="No designs listed" body="This gallery is empty right now." />}</section>
      {dlg === "book" && <AppointmentFlow designerId={d.id} onClose={() => setDlg("")} />}{dlg === "ask" && <EnquiryDialog designerId={d.id} onClose={() => setDlg("")} />}
    </>
  );
}
