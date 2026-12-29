"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import type { Pro } from "@/lib/types";
import { pkr, plural } from "@/lib/utils";
import { Avatar, Button, Empty, Img, Info, Modal, SectionHead, Stars, btn } from "../ui";
import { Heartbtn } from "../closet/ItemTile";
import { BookingFlow } from "./BookingFlow";
import { RequestFlow } from "./RequestFlow";
import { Verified, useFavPro } from "./ProList";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export function ProProfile({ kind }: { kind: Pro["kind"] }) {
  const { id } = useParams<{ id: string }>(), p = useStore((s) => s.pros.find((x) => x.id === id && x.kind === kind));
  if (!p) return <Empty title="Profile not found" body="This professional is no longer listed."><Link href={`/${kind}s`} className={btn("line")}>Back to {kind}s</Link></Empty>;
  return <Profile p={p} />;
}
function Profile({ p }: { p: Pro }) {
  const role = useStore((s) => s.role), [fav, flip] = useFavPro(p.id), [flow, setFlow] = useState<string | null>(null), [pic, setPic] = useState<string | null>(null), styl = p.kind === "stylist", active = p.services.filter((s) => s.active);
  useEffect(() => { document.title = `${p.studio ?? p.name} | KLOSET`; }, [p]);
  return (
    <>
      <Link href={`/${p.kind}s`} className="mb-5 inline-flex items-center gap-2 text-[0.9rem] text-taupe hover:text-ink"><ArrowLeft className="size-4" />All {p.kind}s</Link>
      <div className="relative h-56 overflow-hidden rounded-2xl md:h-80"><Img k={p.cover} className="size-full object-cover" /></div>
      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div>
          <div className="relative -mt-12 flex items-end gap-5 pl-1 md:pl-6"><Avatar k={p.photo} name={p.name} className="size-28 border-4 border-ivory md:size-32" /></div>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-[2.2rem] font-bold tracking-[-0.04em] md:text-[2.8rem]">{p.studio ?? p.name}</h1><p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-taupe">{p.studio && <span>{p.name}</span>}<span className="flex items-center gap-1"><MapPin className="size-4" />{p.city}</span><span>{plural(p.years, "year")} of experience</span></p><div className="mt-3 flex items-center gap-4"><Stars n={p.rating} count={p.reviewCount} />{p.verified ? <Verified /> : <span className="text-[0.85rem] text-taupe">Verification pending</span>}</div></div><Heartbtn on={fav} onClick={flip} label="Save to favourites" className="border bg-white" /></div>
          <p className="mt-6 max-w-2xl text-[1.08rem] leading-relaxed">{p.bio}</p>
          <dl className="mt-5 grid max-w-2xl grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-[0.93rem] [&_dt]:text-taupe"><dt>Specialises in</dt><dd>{p.specialties.join(", ")}</dd><dt>Aesthetic</dt><dd>{p.aesthetic}</dd>{p.turnaround && <><dt>Turnaround</dt><dd>{p.turnaround}</dd></>}</dl>
          <section className="mt-12"><SectionHead title="Portfolio" /><div className="columns-2 gap-3 md:columns-3 [&>button]:mb-3">{p.portfolio.map((k) => <button key={k} type="button" aria-label="Enlarge portfolio image" onClick={() => setPic(k)} className="block w-full overflow-hidden rounded-xl"><Img k={k} className="w-full transition duration-700 ease-soft hover:scale-[1.03]" /></button>)}</div></section>
          <section className="mt-12"><SectionHead title="Reviews"><Stars n={p.rating} count={p.reviewCount} /></SectionHead><div className="grid gap-x-10 md:grid-cols-2">{p.reviews.map((r) => <figure key={r.by + r.when} className="border-b py-5"><div className="mb-2 flex items-center justify-between text-[0.88rem]"><figcaption className="font-medium">{r.by}</figcaption><span className="text-taupe">{r.when}</span></div><blockquote>{r.text}</blockquote><div className="mt-2"><Stars n={r.rating} /></div></figure>)}</div></section>
        </div>
        <aside className="lg:sticky lg:top-2 lg:mt-8 lg:self-start"><div className="rounded-2xl bg-white p-6"><h2 className="mb-2 text-[1.2rem]">Services</h2>
          <ul>{active.map((s) => <li key={s.id} className="border-b py-4 last:border-0"><div className="flex items-baseline justify-between gap-3"><span className="font-medium">{s.name}</span><span className="whitespace-nowrap font-semibold">{pkr(s.price)}</span></div><p className="mt-1 text-[0.88rem] text-taupe">{s.desc}</p><div className="mt-2 flex items-center justify-between"><span className="text-[0.83rem] text-taupe">{s.duration}</span>{role === "customer" && <button type="button" onClick={() => setFlow(s.id)} className="text-[0.87rem] font-medium underline decoration-blue decoration-2 underline-offset-4">Select</button>}</div></li>)}</ul>
          {role === "customer" ? <Button size="lg" className="mt-3 w-full" onClick={() => setFlow(active[0]?.id ?? "")} disabled={!active.length}>{styl ? "Book a session" : "Request a service"}</Button> : <Info className="mt-3">Switch to the customer view to {styl ? "book" : "send a request"}.</Info>}
          <div className="mt-6"><div className="mb-2 text-[0.87rem] text-taupe">Available</div><div className="grid grid-cols-7 gap-1 text-center text-[0.8rem]">{[1, 2, 3, 4, 5, 6, 0].map((d) => <span key={d} className={p.days.includes(d) ? "rounded-md bg-powder py-2 font-medium" : "py-2 text-taupe/60 line-through"}>{DAYS[d]}</span>)}</div></div></div></aside>
      </div>
      <Modal wide open={!!pic} onClose={() => setPic(null)} title={`${p.studio ?? p.name}, portfolio`}><Img k={pic ?? ""} className="mx-auto max-h-[70vh] rounded-lg" /></Modal>
      {flow !== null && (styl ? <BookingFlow pro={p} first={flow} onClose={() => setFlow(null)} /> : <RequestFlow pro={p} first={flow} onClose={() => setFlow(null)} />)}
    </>
  );
}
