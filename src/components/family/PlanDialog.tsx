"use client";
import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { useState } from "react";
import { EVENT_TYPES } from "@/lib/data/wardrobe";
import { allItems, closetOf, useStore } from "@/lib/store";
import { asPieces, buildOutfit, currentSeason, wearable } from "@/lib/styling";
import type { FamilyPlan, Item, Occasion, Outfit } from "@/lib/types";
import { COLORS, cn, daysFrom, listed, today, uid } from "@/lib/utils";
import { Area, Button, Chip, Field, Info, Input, Modal, Multi, Select, Swatch, confirmThen, toast } from "../ui";
import { Collage } from "../outfit/Collage";
import { Face, useMembers, useSwitch, whose } from "./members";

const OCC: Record<string, Occasion> = { Office: "Work", University: "University", School: "University", Dinner: "Evening", Wedding: "Festive", Eid: "Festive", Family: "Festive", Birthday: "Evening", Vacation: "Travel" };
/** Which colours tie a set of looks together. */
export function shared(looks: { name: string; items: Item[] }[]) {
  const m = new Map<string, Set<string>>();
  looks.forEach((l) => l.items.forEach((i) => m.set(i.color, (m.get(i.color) ?? new Set()).add(l.name))));
  return [...m].filter(([, w]) => w.size > 1).sort((a, b) => b[1].size - a[1].size).slice(0, 4).map(([color, w]) => ({ color, who: [...w] }));
}
export function PlanDialog({ plan, date, onClose }: { plan?: FamilyPlan; date?: string; onClose: () => void }) {
  const s = useStore(), all = useMembers(), sw = useSwitch(), router = useRouter();
  const [v, setV] = useState<FamilyPlan>(plan ?? { id: uid("fp"), title: "", date: date ?? daysFrom(7), time: "", type: "Family", note: "", palette: [], looks: all.map((m) => ({ memberId: m.id })) });
  const [made, setMade] = useState<Record<string, Outfit>>({}), [turn, setTurn] = useState(0), [err, setErr] = useState<{ title?: string; date?: string; who?: string }>({});
  const up = (p: Partial<FamilyPlan>) => { setErr({}); setV({ ...v, ...p }); }, items = allItems(s);
  const looksOf = (id: string) => [...(made[id] ? [made[id]] : []), ...closetOf(s, id).outfits];
  const setLook = (id: string, outfitId?: string) => setV((x) => ({ ...x, looks: x.looks.map((l) => (l.memberId === id ? { ...l, outfitId } : l)) }));
  function suggest(ids: string[]) {
    const n = turn + 1, fresh: Record<string, Outfit> = {}, missed: string[] = [];
    setTurn(n);
    for (const id of ids) {
      const m = all.find((x) => x.id === id)!, w = closetOf(s, id).items.filter(wearable), occasion = OCC[v.type] ?? "Everyday";
      const got = buildOutfit(w, { occasion, season: currentSeason(), colors: v.palette, variant: made[id] ? n : 0 });
      if (got.length < 2) missed.push(m.name.split(" ")[0]); else fresh[id] = { id: uid("o"), name: v.title.trim() || `${v.type} look`, pieces: asPieces(got), occasion, fav: false, created: today() };
    }
    setMade((x) => ({ ...x, ...fresh })); setV((x) => ({ ...x, looks: x.looks.map((l) => (fresh[l.memberId] ? { ...l, outfitId: fresh[l.memberId].id } : l)) }));
    if (missed.length) toast(`${listed(missed)} ${missed.length > 1 ? "need" : "needs"} a few more pieces that fit before we can suggest a look.`, { tone: "error" });
  }
  function save() {
    const e = { title: v.title.trim() ? undefined : "Give this plan a name.", date: v.date ? undefined : "Choose a date.", who: v.looks.length ? undefined : "Choose at least one person." };
    if (e.title || e.date || e.who) return setErr(e);
    for (const l of v.looks) { const o = made[l.memberId]; if (o && o.id === l.outfitId) s.inCloset(l.memberId, (w) => ({ outfits: [{ ...o, name: v.title.trim() }, ...w.outfits] })); }
    s.savePlan({ ...v, title: v.title.trim() });
    toast(plan ? "Family plan updated" : "Planned. It is on everyone’s calendar."); onClose();
  }
  const tied = shared(v.looks.map((l) => ({ name: all.find((m) => m.id === l.memberId)?.name.split(" ")[0] ?? "", items: (looksOf(l.memberId).find((o) => o.id === l.outfitId)?.pieces ?? []).map((p) => items.find((i) => i.id === p.itemId)).filter((i): i is Item => !!i) })));
  return (
    <Modal open wide onClose={onClose} title={plan ? "Edit family plan" : "Plan together"} footer={<>{plan && <Button tone="ghost" className="mr-auto" onClick={() => confirmThen({ title: `Remove ${plan.title}?`, body: "It will leave everyone’s calendar. Saved outfits stay in their closets.", action: "Remove plan", run: () => { s.removePlan(plan.id); toast("Family plan removed"); onClose(); } })}>Remove</Button>}<Button tone="line" onClick={onClose}>Cancel</Button><Button onClick={save}>{plan ? "Save changes" : "Save plan"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_1fr]"><Field label="Occasion" error={err.title}><Input value={v.title} onChange={(e) => up({ title: e.target.value })} placeholder="Eid lunch at Nani’s" /></Field><Field label="Date" error={err.date}><Input type="date" value={v.date} onChange={(e) => up({ date: e.target.value })} /></Field><Field label="Time"><Input type="time" value={v.time ?? ""} onChange={(e) => up({ time: e.target.value })} /></Field><Field label="Type"><Select options={EVENT_TYPES} value={v.type} onChange={(e) => up({ type: e.target.value })} /></Field></div>
      <div className="mt-5"><Multi label="Colours to coordinate around" options={Object.keys(COLORS)} value={v.palette} onChange={(palette) => up({ palette })} /></div>
      <div className="mt-6 flex flex-wrap items-center gap-1.5"><span className="mr-2 text-[0.85rem] font-medium">Who is coming</span>{all.map((m) => { const on = v.looks.some((l) => l.memberId === m.id); return <Chip key={m.id} on={on} onClick={() => up({ looks: on ? v.looks.filter((l) => l.memberId !== m.id) : [...v.looks, { memberId: m.id }] })}>{m.id === "me" ? "Me" : m.name}</Chip>; })}<Button tone="soft" size="sm" className="ml-auto" disabled={!v.looks.length} onClick={() => suggest(v.looks.map((l) => l.memberId))}><Shuffle className="size-3.5" />Suggest for everyone</Button></div>
      {err.who && <p role="alert" className="mt-2 text-[0.8rem] font-medium text-[#94392f]">{err.who}</p>}
      <div className="mt-4 divide-y divide-oat border-y">{all.filter((m) => v.looks.some((l) => l.memberId === m.id)).map((m) => { const sel = v.looks.find((l) => l.memberId === m.id)!.outfitId, list = looksOf(m.id); return (
        <div key={m.id} className="grid gap-3 py-4 sm:grid-cols-[150px_1fr]" data-testid={`plan-${m.id}`}>
          <div className="flex items-start gap-2.5 sm:flex-col"><div className="flex items-center gap-2.5"><Face m={m} className="size-8" /><span className="font-medium">{m.id === "me" ? "Me" : m.name}</span></div><Button size="sm" tone="ghost" className="-ml-3 max-sm:ml-auto" onClick={() => suggest([m.id])}><Shuffle className="size-3.5" />Suggest</Button></div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto p-0.5">{list.map((o) => <button key={o.id} type="button" aria-pressed={sel === o.id} aria-label={`${o.name} for ${m.name}`} onClick={() => setLook(m.id, sel === o.id ? undefined : o.id)} className="w-24 shrink-0 text-left"><Collage pieces={o.pieces} extra={items} className={cn("rounded-lg border-2", sel === o.id ? "border-blue !bg-powder" : "border-transparent")} /><span className="mt-1 block truncate text-[0.78rem]">{made[m.id]?.id === o.id ? "Suggested" : o.name}</span></button>)}
            <button type="button" onClick={() => { onClose(); sw(m.id); router.push("/studio"); }} className="grid h-[120px] w-24 shrink-0 place-items-center rounded-lg border-2 border-dashed border-oat px-2 text-center text-[0.78rem] text-taupe hover:border-blue hover:text-ink">Build one in {whose(m).toLowerCase() === "my" ? "my" : "their"} studio</button></div>
        </div>); })}</div>
      {tied.length > 0 && <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.9rem]" data-testid="tied">{tied.map((t) => <span key={t.color} className="flex items-center gap-1.5"><Swatch c={t.color} />{t.color} links {listed(t.who)}</span>)}</p>}
      <Field label="Note" className="mt-4"><Area className="!min-h-16" value={v.note ?? ""} onChange={(e) => up({ note: e.target.value })} placeholder="Who is hosting, what to bring, any dress code" /></Field>
      <Info className="mt-3">Suggestions follow colour, season and occasion rules, using only clothes that fit each person today.</Info>
    </Modal>
  );
}
