"use client";
import { addDays, addMonths, addWeeks, endOfMonth, endOfWeek, format, isSameMonth, parseISO, startOfMonth, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight, Clock, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, IconBtn, Info, PageHead, Segmented, SectionHead, btn, toast } from "@/components/ui";
import { useOwner } from "@/components/family/members";
import { Collage } from "@/components/outfit/Collage";
import { EventDialog } from "@/components/outfit/EventDialog";
import { useStore } from "@/lib/store";
import type { CalEvent } from "@/lib/types";
import { cn, iso, nice, today } from "@/lib/utils";

export default function Calendar() {
  const s = useStore(), owner = useOwner(), [view, setView] = useState<"month" | "week">("month"), [at, setAt] = useState(new Date()), [day, setDay] = useState(today()), [dlg, setDlg] = useState<{ event?: CalEvent; preset?: Partial<CalEvent> } | null>(null);
  const on = (d: string) => s.events.filter((e) => e.date === d).sort((a, b) => (a.time ?? "99").localeCompare(b.time ?? "99"));
  const look = (e: CalEvent) => s.outfits.find((o) => o.id === e.outfitId);
  const from = startOfWeek(view === "month" ? startOfMonth(at) : at, { weekStartsOn: 1 }), to = endOfWeek(view === "month" ? endOfMonth(at) : at, { weekStartsOn: 1 });
  const days: Date[] = []; for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const step = (n: number) => { const x = view === "month" ? addMonths(at, n) : addWeeks(at, n); setAt(x); if (view === "week") setDay(iso(addWeeks(parseISO(day), n))); };
  const next = s.events.filter((e) => e.date > day).sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? ""))).slice(0, 5), cur = on(day);
  return (
    <>
      <PageHead title="Outfit Calendar" sub={owner.me ? "Decide once, get dressed quickly." : `${owner.name}’s plans and outfits.`}><Link href="/family?tab=calendar" className={btn("line")}>Family calendar</Link><Button onClick={() => setDlg({ preset: { date: day } })}><Plus className="size-4" />Plan a day</Button></PageHead>
      <div className="grid gap-9 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2"><h2 className="mr-2 text-[1.7rem] font-bold tracking-[-0.04em]">{format(at, "MMMM")} <span className="font-normal text-taupe">{format(at, "yyyy")}</span></h2><IconBtn label={`Previous ${view}`} onClick={() => step(-1)}><ChevronLeft /></IconBtn><IconBtn label={`Next ${view}`} onClick={() => step(1)}><ChevronRight /></IconBtn><Button size="sm" tone="ghost" onClick={() => { setAt(new Date()); setDay(today()); }}>Today</Button><div className="ml-auto"><Segmented label="Calendar view" value={view} onChange={(v) => { setView(v); setAt(parseISO(day)); }} options={[{ id: "month", label: "Month" }, { id: "week", label: "Week" }]} /></div></div>
          <div className="grid grid-cols-7 border-b pb-2 text-center text-[0.83rem] text-taupe">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
          <div className="grid grid-cols-7 overflow-hidden rounded-b-xl bg-white">
            {days.map((d) => { const k = iso(d), ev = on(k), o = ev.map(look).find(Boolean), dim = view === "month" && !isSameMonth(d, at); return (
              <button key={k} type="button" aria-pressed={day === k} aria-label={`${format(d, "EEEE d MMMM")}${ev.length ? `, ${ev.map((e) => e.title).join(", ")}` : ""}`} onClick={() => setDay(k)} onDoubleClick={() => setDlg({ preset: { date: k } })} className={cn("group relative -ml-px -mt-px flex flex-col border p-1.5 text-left transition hover:bg-powder/40 focus-visible:z-10", view === "month" ? "h-24 md:h-[126px]" : "h-[330px]", dim && "bg-ivory/60 text-taupe/70", day === k && "bg-powder hover:bg-powder")}>
                <span className={cn("grid size-6 place-items-center rounded-full text-[0.83rem]", k === today() && "bg-ink font-semibold text-ivory")}>{format(d, "d")}</span>
                {o && <Collage pieces={o.pieces} bg="" className={cn("mx-auto", view === "month" ? "h-[52%] max-md:hidden" : "mt-2 w-full max-w-36")} />}
                {ev.length > 0 && <span className={cn("mt-auto truncate text-[0.76rem] max-md:hidden", view === "week" && "whitespace-normal text-[0.85rem] font-medium")}>{ev[0].title}{ev.length > 1 && ` +${ev.length - 1}`}</span>}
                {ev.length > 0 && <span className="mx-auto mt-auto size-1.5 rounded-full bg-blue md:hidden" />}
              </button>); })}
          </div>
          <Info className="mt-3">Double-click a day to plan it, or use Plan a day.</Info>
        </div>
        <aside className="space-y-9">
          <section><SectionHead title={day === today() ? "Today" : nice(day, "EEEE d MMMM")} />
            {!cur.length ? <div className="rounded-xl border-2 border-dashed border-oat px-5 py-9 text-center"><p className="mb-4 text-taupe">Nothing planned. Future you would appreciate a head start.</p><Button tone="soft" size="sm" onClick={() => setDlg({ preset: { date: day } })}>Plan this day</Button></div>
              : <div className="space-y-7">{cur.map((e) => { const o = look(e); return <article key={e.id}>{o ? <Collage pieces={o.pieces} className="rounded-xl" /> : <button type="button" onClick={() => setDlg({ event: e })} className="w-full rounded-xl border-2 border-dashed border-oat py-10 text-taupe transition hover:border-blue hover:text-ink">Choose an outfit</button>}<div className="mt-3 flex items-start justify-between gap-3"><div><h3 className="text-[1.05rem]">{e.title}</h3><p className="mt-0.5 flex items-center gap-1.5 text-[0.87rem] text-taupe">{e.time && <><Clock className="size-3.5" />{e.time},</>} {e.type}{o && `, ${o.name}`}{e.planId && ", family plan"}</p>{e.note && <p className="mt-2 text-[0.9rem]">{e.note}</p>}</div><Button size="sm" tone="line" onClick={() => setDlg({ event: e })}>Edit</Button></div>{o && e.date <= today() && <Button size="sm" tone="soft" className="mt-3" onClick={() => { s.wear(o.pieces.map((p) => p.itemId)); toast("Logged. Wear counts updated."); }}>I wore this</Button>}</article>; })}</div>}
          </section>
          <section><SectionHead title="Coming up" />{next.length ? <ul>{next.map((e) => { const o = look(e); return <li key={e.id}><button type="button" onClick={() => { setDay(e.date); setAt(parseISO(e.date)); }} className="flex w-full items-center gap-4 border-b py-3 text-left transition hover:pl-1"><span className="w-10 text-center"><span className="block text-[1.15rem] font-semibold leading-none">{nice(e.date, "d")}</span><span className="text-[0.78rem] text-taupe">{nice(e.date, "MMM")}</span></span><span className="min-w-0 flex-1"><span className="block truncate font-medium">{e.title}</span><span className="text-[0.85rem] text-taupe">{o ? o.name : "No outfit yet"}</span></span>{o && <Collage pieces={o.pieces} className="h-14 rounded-md" />}</button></li>; })}</ul> : <p className="text-taupe">No events after this day.</p>}</section>
        </aside>
      </div>
      {dlg && <EventDialog event={dlg.event} preset={dlg.preset} onClose={() => setDlg(null)} />}
    </>
  );
}
