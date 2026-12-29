"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Empty, Img, btn, toast } from "@/components/ui";
import { AppointmentFlow } from "@/components/wedding/flows";
import { Disclaimer, LookGrid, WeddingNav } from "@/components/wedding/parts";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function Page() {
  const { id } = useParams<{ id: string }>(), s = useStore(), l = s.lines.find((x) => x.id === id), d = s.designers.find((x) => x.id === l?.designerId), [book, setBook] = useState(false);
  useEffect(() => { if (l) document.title = `${l.name} | KLOSET`; }, [l]);
  if (!l || !d) return <Empty title="Collection not found" body="It may have been removed."><Link href="/wedding" className={btn("line")}>Back to The Wedding Edit</Link></Empty>;
  const looks = s.looks.filter((x) => x.lineId === l.id && x.live), on = s.savedLines.includes(l.id);
  return <><WeddingNav /><div className="mb-12 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12"><Img k={l.img} alt="Illustrative stock photograph" loading="eager" className="h-[420px] w-full rounded-2xl object-cover object-[50%_20%] md:h-[560px]" /><div className="self-end lg:pb-4"><Link href={`/wedding/designers/${d.id}`} className="font-semibold underline decoration-blue decoration-2 underline-offset-4">{d.name}</Link><h1 className="mt-3 text-[clamp(2.4rem,4.5vw,3.8rem)] font-bold leading-none tracking-[-0.05em]">{l.name}</h1><p className="mt-4 text-[1.1rem]">{l.about}</p><div className="mt-6 flex flex-wrap gap-2"><Button size="lg" onClick={() => setBook(true)}>Book an appointment</Button><Button size="lg" tone="line" aria-pressed={on} onClick={() => { s.toggle("savedLines", l.id); toast(on ? "Collection removed" : "Collection saved"); }}><Heart className={cn("size-4", on && "fill-ink")} />{on ? "Saved" : "Save collection"}</Button></div><Disclaimer d={d} className="mt-6" /></div></div>
    {looks.length ? <LookGrid looks={looks} /> : <Empty title="No looks listed" body="This sample collection is empty right now." />}{book && <AppointmentFlow designerId={d.id} onClose={() => setBook(false)} />}</>;
}
