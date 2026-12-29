"use client";
import { useRouter } from "next/navigation";
import { parseISO } from "date-fns";
import { Check } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Pro } from "@/lib/types";
import { cn, daysFrom, nice, pkr } from "@/lib/utils";
import { Area, Avatar, Button, Chip, Field, Info, Modal, Steps } from "../ui";

export function BookingFlow({ pro, first, onClose }: { pro: Pro; first: string; onClose: () => void }) {
  const s = useStore(), router = useRouter(), [step, setStep] = useState(0), [svc, setSvc] = useState(first), [date, setDate] = useState(""), [time, setTime] = useState(""), [note, setNote] = useState(""), [ws, setWs] = useState("");
  const v = pro.services.find((x) => x.id === svc)!, days = Array.from({ length: 21 }, (_, i) => daysFrom(i + 1));
  const taken = (d: string, t: string) => s.bookings.some((b) => b.proId === pro.id && b.date === d && b.time === t && b.status !== "Cancelled");
  const confirm = () => { setWs(s.book({ proId: pro.id, client: s.profile.name, serviceId: svc, serviceName: v.name, price: v.price, date, time, note: note.trim() })); setStep(3); };
  return (
    <Modal open wide onClose={onClose} title={step === 3 ? "Request sent" : `Book ${pro.name}`} footer={step === 3 ? <><Button tone="line" onClick={() => router.push("/stylists?tab=bookings")}>See my bookings</Button><Button onClick={() => router.push(`/workspace/${ws}`)}>Open shared studio</Button></> : <>{step > 0 && <Button tone="ghost" className="mr-auto" onClick={() => setStep(step - 1)}>Back</Button>}{step === 0 && <Button onClick={() => setStep(1)}>Choose a time</Button>}{step === 1 && <Button disabled={!date || !time} onClick={() => setStep(2)}>Add details</Button>}{step === 2 && <Button onClick={confirm}>Confirm booking</Button>}</>}>
      {step < 3 && <div className="mb-7"><Steps steps={["Service", "Date and time", "Details"]} at={step} /></div>}
      {step === 0 && <div role="radiogroup" aria-label="Service">{pro.services.filter((x) => x.active).map((x) => <button key={x.id} type="button" role="radio" aria-checked={svc === x.id} onClick={() => setSvc(x.id)} className={cn("mb-2 flex w-full items-start gap-4 rounded-xl border-2 bg-white p-4 text-left transition", svc === x.id ? "border-blue bg-powder" : "border-transparent hover:border-powder")}><span className="flex-1"><span className="block font-medium">{x.name}</span><span className="text-[0.88rem] text-taupe">{x.desc} {x.duration}.</span></span><span className="font-semibold">{pkr(x.price)}</span></button>)}</div>}
      {step === 1 && <><div className="mb-2 text-[0.85rem] font-medium">Date</div><div className="grid grid-cols-4 gap-2 sm:grid-cols-7">{days.map((d) => { const ok = pro.days.includes(parseISO(d).getDay()); return <button key={d} type="button" disabled={!ok} aria-pressed={date === d} aria-label={nice(d, "EEEE d MMMM")} onClick={() => { setDate(d); setTime(""); }} className={cn("rounded-lg border-2 border-transparent bg-white py-2.5 text-center text-[0.8rem] transition enabled:hover:border-powder disabled:bg-transparent disabled:text-taupe/50", date === d && "!border-blue bg-powder")}>{nice(d, "EEE")}<span className="block text-[1.05rem] font-semibold">{nice(d, "d")}</span>{nice(d, "MMM")}</button>; })}</div>
        <div className="mb-2 mt-6 text-[0.85rem] font-medium">{date ? `Times on ${nice(date, "EEEE d MMMM")}` : "Times"}</div>{date ? <div className="flex flex-wrap gap-2">{pro.slots.map((t) => <Chip key={t} className="h-10 px-4 disabled:line-through disabled:opacity-45" on={time === t} disabled={taken(date, t)} onClick={() => setTime(t)}>{t}</Chip>)}</div> : <p className="text-taupe">Pick a day to see open times.</p>}</>}
      {step === 2 && <div className="grid gap-7 md:grid-cols-[1fr_260px]"><Field label="What do you need help with?" hint="Your stylist sees this before the session."><Area className="min-h-40" value={note} onChange={(e) => setNote(e.target.value)} placeholder="The occasion, how you like to feel in clothes, anything you avoid" /></Field><div className="rounded-xl bg-white p-5"><div className="mb-4 flex items-center gap-3"><Avatar k={pro.photo} name={pro.name} /><span className="font-medium">{pro.name}</span></div><dl className="space-y-2 text-[0.9rem] [&>div]:flex [&>div]:justify-between [&_dt]:text-taupe"><div><dt>Service</dt><dd>{v.name}</dd></div><div><dt>Date</dt><dd>{date && nice(date, "EEE d MMM")}</dd></div><div><dt>Time</dt><dd>{time}</dd></div><div className="border-t pt-2 font-semibold"><dt>Total</dt><dd>{pkr(v.price)}</dd></div></dl><Info className="mt-4">Prototype only. No payment is taken.</Info></div></div>}
      {step === 3 && <div className="py-6 text-center"><span className="mx-auto mb-5 grid size-14 animate-rise place-items-center rounded-full bg-blue"><Check className="size-6" /></span><p className="mx-auto max-w-md text-[1.05rem]">{v.name} with {pro.name} on {nice(date, "EEEE d MMMM")} at {time}.</p><p className="mx-auto mt-2 max-w-md text-taupe">It is on your calendar, and a shared studio is open so you can start swapping ideas now.</p></div>}
    </Modal>
  );
}
