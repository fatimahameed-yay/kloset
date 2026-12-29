"use client";
import { useState } from "react";
import { EVENT_TYPES } from "@/lib/data/wardrobe";
import { useStore } from "@/lib/store";
import type { CalEvent } from "@/lib/types";
import { cn, nice, today, uid } from "@/lib/utils";
import { Area, Button, Field, Input, Modal, Select, confirmThen, toast } from "../ui";
import { Collage } from "./Collage";

export function EventDialog({ event, preset, onClose }: { event?: CalEvent; preset?: Partial<CalEvent>; onClose: () => void }) {
  const s = useStore(), look = s.outfits.find((o) => o.id === preset?.outfitId);
  const [v, setV] = useState<CalEvent>(event ?? { id: "", date: today(), title: look?.name ?? "", type: "Everyday", ...preset }), [err, setErr] = useState("");
  const up = (p: Partial<CalEvent>) => { setErr(""); setV({ ...v, ...p }); };
  const save = () => {
    if (!v.title.trim()) return setErr("Add a title so you recognise this day.");
    if (!v.date) return setErr("Choose a date.");
    if (event?.planId) { const p = s.plans.find((x) => x.id === event.planId); if (p) s.savePlan({ ...p, title: v.title.trim(), date: v.date, time: v.time, type: v.type, note: v.note, looks: p.looks.map((l) => (l.memberId === s.active ? { ...l, outfitId: v.outfitId } : l)) }); else s.patch("events", event.id, v); }
    else if (event) s.patch("events", event.id, { ...v, title: v.title.trim() }); else s.add("events", { ...v, title: v.title.trim(), id: uid("e") });
    toast(event ? "Event updated" : `Planned for ${nice(v.date, "EEEE d MMMM")}`); onClose();
  };
  return (
    <Modal open wide onClose={onClose} title={event ? "Edit event" : "Plan a day"} desc={event?.planId ? "This is a family plan. Title, date, time and note change for everyone. The outfit is just for this person." : undefined} footer={<>{event && <Button tone="ghost" className="mr-auto" onClick={() => confirmThen({ title: "Remove this event?", body: event.planId ? "It leaves this calendar only. The rest of the family keeps the plan." : "The outfit stays in your saved looks.", action: "Remove event", run: () => { const p = s.plans.find((x) => x.id === event.planId); if (p) s.savePlan({ ...p, looks: p.looks.filter((l) => l.memberId !== s.active) }); else s.remove("events", event.id); toast("Event removed"); onClose(); } })}>Remove</Button>}<Button tone="line" onClick={onClose}>Cancel</Button><Button onClick={save}>{event ? "Save changes" : "Add to calendar"}</Button></>}>
      <div className="grid gap-7 md:grid-cols-2">
        <div className="space-y-4"><Field label="Title" error={err}><Input value={v.title} onChange={(e) => up({ title: e.target.value })} placeholder="Dinner with Sana" /></Field><div className="grid grid-cols-2 gap-3"><Field label="Date"><Input type="date" value={v.date} onChange={(e) => up({ date: e.target.value })} /></Field><Field label="Time"><Input type="time" value={v.time ?? ""} onChange={(e) => up({ time: e.target.value })} /></Field></div><Field label="Type"><Select options={EVENT_TYPES} value={v.type} onChange={(e) => up({ type: e.target.value })} /></Field><Field label="Note"><Area value={v.note ?? ""} onChange={(e) => up({ note: e.target.value })} placeholder="Dress code, weather, who will be there" /></Field></div>
        <div><div className="mb-2 text-[0.85rem] font-medium">Outfit</div><div className="grid max-h-[380px] grid-cols-3 gap-2 overflow-y-auto p-0.5">{s.outfits.map((o) => <button key={o.id} type="button" aria-pressed={v.outfitId === o.id} onClick={() => up({ outfitId: v.outfitId === o.id ? undefined : o.id })} className="text-left"><Collage pieces={o.pieces} className={cn("rounded-lg border-2", v.outfitId === o.id ? "border-blue !bg-powder" : "border-transparent")} /><span className="mt-1 block truncate text-[0.78rem]">{o.name}</span></button>)}</div></div>
      </div>
    </Modal>
  );
}
