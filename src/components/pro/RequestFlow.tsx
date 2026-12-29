"use client";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { storePhoto } from "@/lib/media";
import { usable, useStore } from "@/lib/store";
import type { Pro } from "@/lib/types";
import { cn, pkr } from "@/lib/utils";
import { Area, Button, Field, FilePick, Img, Modal, Select, Steps, toast } from "../ui";

const DELIVERY = [["Home pickup and delivery", "A rider collects and returns your garment."], ["Drop off at studio", "You bring it in, they message when it is ready."], ["Pickup only, collect in person", "Collected from home, you pick it up."]];
export function RequestFlow({ pro, first, onClose }: { pro: Pro; first: string; onClose: () => void }) {
  const s = useStore(), router = useRouter(), [step, setStep] = useState(0), [svc, setSvc] = useState(first), [desc, setDesc] = useState(""), [err, setErr] = useState(""), [imgs, setImgs] = useState<string[]>([]), [del, setDel] = useState(DELIVERY[0][0]);
  const v = pro.services.find((x) => x.id === svc)!;
  const add = async (f: File[]) => { try { const k = await Promise.all(f.slice(0, 6 - imgs.length).map(storePhoto)); setImgs((x) => [...x, ...k]); } catch { toast("That image could not be read. Try another file.", { tone: "error" }); } };
  return (
    <Modal open wide onClose={onClose} title={step === 2 ? "Request sent" : `Request from ${pro.studio ?? pro.name}`} footer={step === 2 ? <><Button tone="line" onClick={onClose}>Close</Button><Button onClick={() => router.push("/tailors?tab=requests")}>Track my request</Button></> : <>{step > 0 && <Button tone="ghost" className="mr-auto" onClick={() => setStep(0)}>Back</Button>}{step === 0 ? <Button onClick={() => (desc.trim().length < 8 ? setErr("Describe the work in a sentence or two so they can quote it.") : setStep(1))}>Choose delivery</Button> : <Button onClick={() => { s.request({ proId: pro.id, client: s.profile.name, service: v.name, desc: desc.trim(), images: imgs, delivery: del }); setStep(2); }}>Submit request</Button>}</>}>
      {step < 2 && <div className="mb-7"><Steps steps={["What you need", "Pickup and delivery"]} at={step} /></div>}
      {step === 0 && <div className="grid gap-7 md:grid-cols-2"><div className="space-y-4"><Field label="Service"><Select value={svc} onChange={(e) => setSvc(e.target.value)} options={pro.services.filter((x) => x.active).map((x) => ({ v: x.id, l: `${x.name}, from ${pkr(x.price)}` }))} /></Field><Field label="Describe what you need" error={err}><Area className="min-h-36" value={desc} onChange={(e) => { setDesc(e.target.value); setErr(""); }} placeholder="Shorten by 3 cm and keep the original hem" /></Field></div>
        <div><div className="mb-1.5 text-[0.85rem] font-medium">Reference images</div><div className="grid grid-cols-3 gap-2">{imgs.map((k) => <div key={k} className="relative aspect-square"><Img k={k} className="size-full rounded-lg bg-white object-contain" /><button type="button" aria-label="Remove image" onClick={() => setImgs(imgs.filter((x) => x !== k))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-white"><X className="size-3.5" /></button></div>)}{imgs.length < 6 && <FilePick multiple onFiles={add} label="Upload reference images" className="grid aspect-square w-full place-items-center rounded-lg border-2 border-dashed border-oat text-taupe hover:border-blue"><ImagePlus className="size-5" /></FilePick>}</div>
          <div className="mb-1.5 mt-5 text-[0.85rem] font-medium">Or pick the garment from your closet</div><div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">{usable(s.items).filter((i) => !["acc", "jewel"].includes(i.slot)).map((i) => { const on = imgs.includes(i.img); return <button key={i.id} type="button" title={i.name} aria-label={i.name} aria-pressed={on} onClick={() => setImgs(on ? imgs.filter((x) => x !== i.img) : [...imgs, i.img].slice(0, 6))} className={cn("size-16 shrink-0 rounded-lg border-2 bg-white p-1", on ? "border-blue" : "border-transparent")}><Img k={i.img} className="size-full object-contain" /></button>; })}</div></div></div>}
      {step === 1 && <div role="radiogroup" aria-label="Pickup and delivery">{DELIVERY.map(([t, d]) => <button key={t} type="button" role="radio" aria-checked={del === t} onClick={() => setDel(t)} className={cn("mb-2 block w-full rounded-xl border-2 bg-white p-4 text-left transition", del === t ? "border-blue bg-powder" : "border-transparent hover:border-powder")}><span className="block font-medium">{t}</span><span className="text-[0.88rem] text-taupe">{d}</span></button>)}</div>}
      {step === 2 && <div className="py-6 text-center"><span className="mx-auto mb-5 grid size-14 animate-rise place-items-center rounded-full bg-blue"><Check className="size-6" /></span><p className="mx-auto max-w-md text-[1.05rem]">{pro.studio ?? pro.name} will reply with a quote for your {v.name.toLowerCase()}.</p><p className="mx-auto mt-2 max-w-md text-taupe">Nothing starts until you approve the price.</p></div>}
    </Modal>
  );
}
