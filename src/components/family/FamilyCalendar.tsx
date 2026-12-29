"use client";
import { useRouter } from "next/navigation";
import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { allItems, closetOf, useStore } from "@/lib/store";
import type { CalEvent, FamilyPlan, Member } from "@/lib/types";
import { cn, iso, nice, today } from "@/lib/utils";
import { Button, Chip, IconBtn, Info, SectionHead } from "../ui";
import { Collage } from "../outfit/Collage";
import { Face, useMembers, useSwitch } from "./members";

interface Row { key: string; e: CalEvent; who: Member[] }
/** Everyone’s events in one list. A shared plan appears once, with everybody who is part of it. */
export function useFamilyEvents(): Row[] {
  const s = useStore(), all = useMembers(), rows = new Map<string, Row>();
  for (const m of all) for (const e of closetOf(s, m.id).events) { const key = e.planId ?? e.id, r = rows.get(key); if (r) r.who.push(m); else rows.set(key, { key, e, who: [m] }); }
  return [...rows.values()].sort((a, b) => (a.e.date + (a.e.time || "99")).localeCompare(b.e.date + (b.e.time || "99")));
}
export function FamilyCalendar({ onPlan }: { onPlan: (p?: FamilyPlan, date?: string) => void }) {
  const s = useStore(), all = useMembers(), sw = useSwitch(), router = useRouter(), items = allItems(s), [off, setOff] = useState<string[]>([]), [at, setAt] = useState(new Date()), [day, setDay] = useState(today());
  const rows = useFamilyEvents().filter((r) => r.who.some((m) => !off.includes(m.id))), on = (d: string) => rows.filter((r) => r.e.date === d);
  const from = startOfWeek(startOfMonth(at), { weekStartsOn: 1 }), to = endOfWeek(endOfMonth(at), { weekStartsOn: 1 }), days: Date[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const openRow = (r: Row) => { const p = s.plans.find((x) => x.id === r.e.planId); if (p) return onPlan(p); sw(r.who[0].id, true); router.push("/calendar"); };
  const line = (r: Row, date = true) => <li key={r.key}><button type="button" onClick={() => openRow(r)} className="flex w-full items-center gap-4 border-b py-3 text-left transition hover:pl-1">{date && <span className="w-10 shrink-0 text-center"><span className="block text-[1.15rem] font-semibold leading-none">{nice(r.e.date, "d")}</span><span className="text-[0.78rem] text-taupe">{nice(r.e.date, "MMM")}</span></span>}<span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.e.title}</span><span className="block truncate text-[0.85rem] text-taupe">{r.e.time && `${r.e.time}, `}{r.who.map((m) => (m.id === "me" ? "you" : m.name)).join(", ")}</span></span><span className="flex -space-x-2">{r.who.map((m) => <Face key={m.id} m={m} className="size-7 border-2 border-ivory text-[0.72rem]" />)}</span></button></li>;
  const cur = on(day), next = rows.filter((r) => r.e.date >= today() && r.e.date !== day).slice(0, 12);
  return (
    <div className="grid gap-9 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2"><h2 className="mr-2 text-[1.7rem] font-bold tracking-[-0.04em]">{format(at, "MMMM")} <span className="font-normal text-taupe">{format(at, "yyyy")}</span></h2><IconBtn label="Previous month" onClick={() => setAt(addMonths(at, -1))}><ChevronLeft /></IconBtn><IconBtn label="Next month" onClick={() => setAt(addMonths(at, 1))}><ChevronRight /></IconBtn><Button size="sm" tone="ghost" onClick={() => { setAt(new Date()); setDay(today()); }}>Today</Button><div className="flex flex-wrap gap-1.5 sm:ml-auto" role="group" aria-label="Show">{all.map((m) => <Chip key={m.id} on={!off.includes(m.id)} onClick={() => setOff(off.includes(m.id) ? off.filter((x) => x !== m.id) : [...off, m.id])}>{m.id === "me" ? "Me" : m.name}</Chip>)}</div></div>
        <div className="grid grid-cols-7 border-b pb-2 text-center text-[0.83rem] text-taupe">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="grid grid-cols-7 overflow-hidden rounded-b-xl bg-white">{days.map((d) => { const k = iso(d), ev = on(k), who = all.filter((m) => ev.some((r) => r.who.some((x) => x.id === m.id))); return (
          <button key={k} type="button" aria-pressed={day === k} aria-label={`${format(d, "EEEE d MMMM")}${ev.length ? `, ${ev.map((r) => r.e.title).join(", ")}` : ""}`} onClick={() => setDay(k)} className={cn("relative -ml-px -mt-px flex h-20 flex-col border p-1.5 text-left transition hover:bg-powder/40 focus-visible:z-10 md:h-[104px]", !isSameMonth(d, at) && "bg-ivory/60 text-taupe/70", day === k && "bg-powder hover:bg-powder")}>
            <span className={cn("grid size-6 place-items-center rounded-full text-[0.83rem]", k === today() && "bg-ink font-semibold text-ivory")}>{format(d, "d")}</span>
            {ev.length > 0 && <span className="mt-1 truncate text-[0.76rem] max-md:hidden">{ev[0].e.title}{ev.length > 1 && ` +${ev.length - 1}`}</span>}
            <span className="mt-auto flex -space-x-1.5">{who.map((m) => <Face key={m.id} m={m} className="size-5 border border-white text-[0.6rem] max-md:size-3.5 max-md:text-[0]" />)}</span>
          </button>); })}</div>
        <Info className="mt-3">Family plans open here. Anything else opens in that person’s own calendar.</Info>
      </div>
      <aside className="space-y-9">
        <section><SectionHead title={day === today() ? "Today" : nice(day, "EEEE d MMMM")}><Button size="sm" tone="soft" onClick={() => onPlan(undefined, day)}><Plus className="size-3.5" />Plan</Button></SectionHead>
          {cur.length ? <>{cur.map((r) => { const plan = s.plans.find((p) => p.id === r.e.planId), looks = (plan?.looks ?? r.who.map((m) => ({ memberId: m.id, outfitId: r.e.outfitId }))).map((l) => ({ ...l, o: closetOf(s, l.memberId).outfits.find((o) => o.id === l.outfitId) })).filter((l) => l.o); return <div key={r.key} className="mb-5"><ul>{line(r, false)}</ul>{looks.length > 0 && <div className="mt-3 grid grid-cols-4 gap-2">{looks.map((l) => <div key={l.memberId}><Collage pieces={l.o!.pieces} extra={items} className="rounded-lg" /><span className="mt-1 block truncate text-[0.78rem] text-taupe">{l.memberId === "me" ? "Me" : all.find((m) => m.id === l.memberId)?.name}</span></div>)}</div>}</div>; })}</> : <p className="text-taupe">Nothing on this day.</p>}</section>
        <section><SectionHead title="Upcoming" />{next.length ? <ul>{next.map((r) => line(r))}</ul> : <p className="text-taupe">Nothing coming up.</p>}</section>
      </aside>
    </div>
  );
}
