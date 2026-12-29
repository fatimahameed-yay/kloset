"use client";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, LockKeyhole, Pencil, Plus, Users } from "lucide-react";
import { useState } from "react";
import { FamilyCalendar, useFamilyEvents } from "@/components/family/FamilyCalendar";
import { KidsTab } from "@/components/family/KidsTab";
import { MemberDialog } from "@/components/family/MemberDialog";
import { Face, useMembers, useSwitch, whose } from "@/components/family/members";
import { PlanDialog, shared } from "@/components/family/PlanDialog";
import { Collage } from "@/components/outfit/Collage";
import { Button, Empty, IconBtn, Img, PageHead, Swatch, Tabs, useParam } from "@/components/ui";
import { isChild } from "@/lib/data/family";
import { allItems, closetOf, owned, useStore } from "@/lib/store";
import { wearable } from "@/lib/styling";
import type { FamilyPlan, Item, Member } from "@/lib/types";
import { listed, nice, plural, today } from "@/lib/utils";

export default function Family() {
  const all = useMembers(), plans = useStore((s) => s.plans), [tab, setTab] = useParam("tab", "closets"), [edit, setEdit] = useState<Member | "new" | null>(null), [plan, setPlan] = useState<{ p?: FamilyPlan; date?: string } | null>(null);
  return (
    <>
      <PageHead title="Family Closet" sub="One place for everyone’s clothes, with a separate wardrobe for each person."><Button tone="line" onClick={() => setPlan({})}><CalendarDays className="size-4" />Plan together</Button><Button onClick={() => setEdit("new")}><Plus className="size-4" />Add a member</Button></PageHead>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "closets", label: "Closets", n: all.length }, { id: "plans", label: "Outfits together", n: plans.length }, { id: "calendar", label: "Family calendar" }, { id: "kids", label: "Kids’ sizes and hand-me-downs" }]} />
      {tab === "plans" ? <Plans open={(p) => setPlan({ p })} /> : tab === "calendar" ? <FamilyCalendar onPlan={(p, date) => setPlan({ p, date })} /> : tab === "kids" ? <KidsTab onAdd={() => setEdit("new")} /> : <Closets edit={setEdit} />}
      {edit && <MemberDialog member={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} />}
      {plan && <PlanDialog key={plan.p?.id ?? "new"} plan={plan.p} date={plan.date} onClose={() => setPlan(null)} />}
    </>
  );
}
function Closets({ edit }: { edit: (m: Member | "new") => void }) {
  const s = useStore(), all = useMembers(), sw = useSwitch(), router = useRouter(), events = useFamilyEvents();
  const go = (id: string, path: string) => { sw(id, true); router.push(path); };
  return (
    <div className="grid gap-x-6 gap-y-10 md:grid-cols-2">
      {all.map((m) => { const w = closetOf(s, m.id), items = owned(w.items), show = items.filter(wearable).sort((a, b) => +b.fav - +a.fav || b.worn - a.worn).slice(0, 5), small = items.filter((i) => i.fit === "Too small").length, next = events.find((r) => r.e.date >= today() && r.who.some((x) => x.id === m.id)); return (
        <article key={m.id} data-testid={`member-${m.name}`}>
          <button type="button" aria-label={`Open ${whose(m)} closet`} onClick={() => go(m.id, "/closet")} className="group block h-56 w-full overflow-hidden rounded-2xl bg-white px-5">{show.length ? <span className="flex h-full items-center">{show.map((i, k) => <Img key={i.id} k={i.img} className="h-40 min-w-0 flex-1 object-contain transition duration-500 ease-soft group-hover:-translate-y-1.5" style={{ transitionDelay: `${k * 35}ms` }} />)}</span> : <span className="grid h-full place-items-center text-taupe">An empty rail, ready for the first piece</span>}</button>
          <div className="mt-4 flex items-start gap-3.5"><Face m={m} className="size-12 text-[1.15rem]" /><div className="min-w-0 flex-1"><h2 className="flex items-center gap-2 text-[1.25rem]">{m.id === "me" ? "My closet" : `${m.name}’s closet`}{m.isPrivate && <LockKeyhole className="size-3.5 text-taupe" aria-label="Private" />}</h2><p className="text-[0.9rem] text-taupe">{[m.relation === "You" ? null : m.relation, m.ageGroup.replace(/^\w+, /, "aged "), m.size && `size ${m.size}`].filter(Boolean).join(", ")}</p></div>{m.id === "me" ? <IconBtn label="Edit my profile" onClick={() => router.push("/profile")}><Pencil /></IconBtn> : <IconBtn label={`Edit ${m.name}`} onClick={() => edit(m)}><Pencil /></IconBtn>}</div>
          <p className="mt-3 text-[0.93rem]">{plural(items.length, "piece")}, {plural(w.outfits.length, "outfit")}, {w.wishlist.length} on the wishlist.{small > 0 && ` ${small} outgrown.`}{next && ` Next: ${next.e.title}, ${nice(next.e.date, "EEE d MMM")}.`}</p>
          <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={() => go(m.id, "/closet")}>Open closet</Button><Button size="sm" tone="line" onClick={() => go(m.id, "/studio")}>Style</Button><Button size="sm" tone="line" onClick={() => go(m.id, "/calendar")}>Calendar</Button><Button size="sm" tone="line" onClick={() => go(m.id, "/insights")}>Insights</Button><Button size="sm" tone="line" onClick={() => go(m.id, "/shop?tab=wishlist")}>Wishlist</Button>{isChild(m) && <Button size="sm" tone="ghost" onClick={() => router.push(`/family?tab=kids&child=${m.id}`)}>Sizes<ArrowRight className="size-3.5" /></Button>}</div>
        </article>); })}
      <button type="button" onClick={() => edit("new")} className="flex h-56 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-oat text-taupe transition hover:border-blue hover:text-ink"><Users className="size-6" strokeWidth={1.4} />Add a family member</button>
    </div>
  );
}
function Plans({ open }: { open: (p?: FamilyPlan) => void }) {
  const s = useStore(), all = useMembers(), items = allItems(s), plans = [...s.plans].sort((a, b) => a.date.localeCompare(b.date));
  if (!plans.length) return <Empty title="Nothing planned together" body="Choose an occasion, pick the colours, and dress everyone at once."><Button onClick={() => open()}>Plan together</Button></Empty>;
  return <div className="space-y-12">{plans.map((p) => {
    const looks = p.looks.map((l) => ({ m: all.find((m) => m.id === l.memberId), o: closetOf(s, l.memberId).outfits.find((o) => o.id === l.outfitId) })).filter((l): l is { m: Member; o: typeof l.o } => !!l.m);
    const tied = shared(looks.map((l) => ({ name: l.m.name.split(" ")[0], items: (l.o?.pieces ?? []).map((x) => items.find((i) => i.id === x.itemId)).filter((i): i is Item => !!i) })));
    return <article key={p.id} className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-10"><div><h2 className="text-[1.6rem]">{p.title}</h2><p className="mt-1 text-taupe">{nice(p.date, "EEEE d MMMM")}{p.time && ` at ${p.time}`}{p.date < today() && ", past"}</p>{p.note && <p className="mt-3">{p.note}</p>}{p.palette.length > 0 && <div className="mt-4 flex h-9 overflow-hidden rounded-lg" role="img" aria-label={`Palette: ${p.palette.join(", ")}`}>{p.palette.map((c) => <Swatch key={c} c={c} className="!h-full !w-auto flex-1 !rounded-none" />)}</div>}{tied.length > 0 && <ul className="mt-3 space-y-1 text-[0.88rem]">{tied.map((t) => <li key={t.color} className="flex items-center gap-2"><Swatch c={t.color} />{t.color} links {listed(t.who)}</li>)}</ul>}<Button size="sm" tone="line" className="mt-4" onClick={() => open(p)}>Edit plan</Button></div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{looks.map(({ m, o }) => <div key={m.id}>{o ? <Collage pieces={o.pieces} extra={items} className="rounded-xl" /> : <button type="button" onClick={() => open(p)} className="grid aspect-[4/5] w-full place-items-center rounded-xl border-2 border-dashed border-oat text-taupe hover:border-blue hover:text-ink">Choose a look</button>}<div className="mt-2.5 flex items-center gap-2"><Face m={m} className="size-7 text-[0.75rem]" /><span className="min-w-0"><span className="block truncate text-[0.92rem] font-medium">{m.id === "me" ? "Me" : m.name}</span><span className="block truncate text-[0.82rem] text-taupe">{o?.name ?? "No outfit yet"}</span></span></div></div>)}</div></article>;
  })}</div>;
}
