"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { WEDDING_EVENTS, type CoutureLine, type Designer, type Look, type WeddingEvent } from "@/lib/types";
import { cn, pkr, uid } from "@/lib/utils";
import { Heartbtn } from "../closet/ItemTile";
import { Button, Field, Img, Info, Input, Modal, Select, toast } from "../ui";

export const priceOf = (l: Look) => (l.price ? pkr(l.price) : "Price on request");
export function useDesigner(id?: string) { return useStore((s) => s.designers.find((d) => d.id === id)); }

const LINKS = [["/wedding", "Discover"], ["/wedding/browse?side=Bridal", "Bridal"], ["/wedding/browse?side=Groom", "Groom"], ["/wedding/designers", "Designers"], ["/wedding/mine", "My Wedding Edit"]] as const;
/** Section navigation shared by every Wedding Edit page. */
export function WeddingNav({ side }: { side?: string }) {
  const path = usePathname(), n = useStore((s) => s.saves.length);
  const on = (h: string) => { const [p, q] = h.split("?side="); return q ? path === p && side === q : p === "/wedding" ? path === p : path.startsWith(p); };
  return <nav aria-label="The Wedding Edit" className="no-scrollbar mb-8 flex gap-6 overflow-x-auto border-b">{LINKS.map(([h, l]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined} className={cn("-mb-px whitespace-nowrap border-b-2 border-transparent pb-3 text-[0.93rem] text-taupe transition hover:text-ink", on(h) && "border-blue font-semibold text-ink")}>{l}{h.endsWith("mine") && n > 0 && <span className="ml-1.5 text-[0.8rem] font-normal text-taupe">{n}</span>}</Link>)}</nav>;
}
export function useSaveLook(l: Look) {
  const on = useStore((s) => s.saves.some((x) => x.id === l.id)), add = useStore((s) => s.add), remove = useStore((s) => s.remove), router = useRouter();
  return [on, () => {
    if (on) { remove("saves", l.id); return toast("Removed from your Wedding Edit"); }
    add("saves", { id: l.id, event: l.events.length === 1 ? l.events[0] : "Undecided", note: "" });
    toast("Saved to your Wedding Edit", { action: { label: "Organise", run: () => router.push("/wedding/mine") } });
  }] as const;
}
export function LookTile({ l, eager }: { l: Look; eager?: boolean }) {
  const [on, flip] = useSaveLook(l), d = useDesigner(l.designerId);
  return (
    <div className="group relative min-w-0">
      <Link href={`/wedding/look/${l.id}`} className="block">
        <span className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-oat/40"><Img k={l.img} alt={l.name} loading={eager ? "eager" : "lazy"} className="size-full object-cover object-top transition duration-700 ease-soft group-hover:scale-[1.03]" /><span className="absolute bottom-2 left-2 rounded bg-white/90 px-2 py-0.5 text-[0.75rem]">Sample</span></span>
        <span className="mt-2.5 block truncate text-[0.95rem] font-medium">{l.name}</span><span className="block truncate text-[0.85rem] text-taupe">{d?.name}</span><span className="block text-[0.85rem]">{priceOf(l)}</span>
      </Link>
      <Heartbtn on={on} onClick={flip} label={`${on ? "Remove" : "Save"} ${l.name}`} className="absolute right-2 top-2 bg-white/85" />
    </div>
  );
}
export const LookGrid = ({ looks, wide }: { looks: Look[]; wide?: boolean }) => <div className={cn("grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3", wide ? "xl:grid-cols-5" : "lg:grid-cols-4")}>{looks.map((l) => <LookTile key={l.id} l={l} />)}</div>;
export function LineCard({ line, className }: { line: CoutureLine; className?: string }) {
  const d = useDesigner(line.designerId), on = useStore((s) => s.savedLines.includes(line.id)), toggle = useStore((s) => s.toggle), n = useStore((s) => s.looks.filter((l) => l.lineId === line.id && l.live).length);
  return <article className={cn("group relative min-w-0", className)}><Link href={`/wedding/collections/${line.id}`} className="block"><span className="block h-[380px] overflow-hidden rounded-2xl"><Img k={line.img} alt="" className="size-full object-cover object-top transition duration-700 ease-soft group-hover:scale-[1.03]" /></span><h3 className="mt-3 text-[1.25rem]">{line.name}</h3><p className="text-[0.9rem] text-taupe">{d?.name}, {n} sample {n === 1 ? "look" : "looks"}</p></Link><Heartbtn on={on} onClick={() => { toggle("savedLines", line.id); toast(on ? "Collection removed" : "Collection saved"); }} label={`${on ? "Remove" : "Save"} ${line.name} collection`} className="absolute right-2.5 top-2.5 bg-white/85" /></article>;
}
/** A neutral typographic stand-in. No real logo is reproduced. */
export function Mark({ d, className }: { d: Designer; className?: string }) {
  const t = d.name.replace(/ by .*/, "").split(" ").filter((w) => /^[A-Z]/.test(w)), x = t.length > 1 ? t.slice(0, 2).map((w) => w[0]).join("") : t[0].length <= 3 ? t[0] : t[0].slice(0, 2);
  return <span role="img" aria-label={`Placeholder mark for ${d.name}`} className={cn("grid size-14 shrink-0 place-items-center rounded-xl bg-powder font-display text-[1.1rem] font-bold tracking-[-0.03em]", className)}>{x}</span>;
}
export function useSaveDesigner(d: Designer) { const on = useStore((s) => s.savedDesigners.includes(d.id)), toggle = useStore((s) => s.toggle); return [on, () => { toggle("savedDesigners", d.id); toast(on ? `${d.name} removed from your shortlist` : `${d.name} is on your shortlist`); }] as const; }
export const Disclaimer = ({ d, className }: { d?: Designer; className?: string }) => <Info className={className}>{!d ? "Designer names appear as sample directory entries. KLOSET has no partnership with them. Photographs are openly licensed stock images, not pieces by the named designer, and nothing here is on sale." : d.fictional ? `${d.name} is a fictional studio made for this prototype. Prices are illustrative and photographs are stock images.` : `Sample profile. ${d.name} is not affiliated with KLOSET and has not supplied or approved this page. Photographs are generic stock images, not ${d.name} designs, and nothing here is confirmed as available.`}</Info>;

/** Add a look or a picture to a moodboard, or start a new one. */
export function BoardPicker({ look, image, onClose }: { look?: Look; image?: { src: string; label: string }; onClose: () => void }) {
  const s = useStore(), router = useRouter(), [name, setName] = useState(""), [event, setEvent] = useState<WeddingEvent>(look?.events[0] ?? "Barat"), [err, setErr] = useState("");
  const done = (n: string) => { toast(`Added to ${n}`, { action: { label: "Open", run: () => router.push("/wedding/mine?tab=boards") } }); onClose(); };
  const pic = () => ({ id: uid("wi"), ...image! });
  function put(id: string) { const b = s.boards.find((x) => x.id === id)!; s.patch("boards", id, look ? { lookIds: [...new Set([...b.lookIds, look.id])] } : { images: b.images.some((i) => i.src === image!.src) ? b.images : [...b.images, pic()] }); done(b.name); }
  function make() { if (!name.trim()) return setErr("Name the board first."); s.add("boards", { id: uid("wb"), name: name.trim(), event, lookIds: look ? [look.id] : [], images: image ? [pic()] : [], note: "" }); done(name.trim()); }
  return (
    <Modal open onClose={onClose} title="Add to a moodboard">
      {s.boards.length > 0 && <ul className="mb-6 border-t">{s.boards.map((b) => { const has = look ? b.lookIds.includes(look.id) : b.images.some((i) => i.src === image?.src); return <li key={b.id}><button type="button" disabled={has} onClick={() => put(b.id)} className="flex w-full items-center gap-3 border-b py-3 text-left transition enabled:hover:pl-1 disabled:opacity-60"><Bookmark className="size-4 text-blue" /><span className="flex-1"><span className="block font-medium">{b.name}</span><span className="text-[0.85rem] text-taupe">{b.event}</span></span>{has && <span className="text-[0.85rem] text-taupe">Already there</span>}</button></li>; })}</ul>}
      <div className="grid gap-3 sm:grid-cols-[1fr_140px]"><Field label="New board" error={err}><Input value={name} onChange={(e) => { setErr(""); setName(e.target.value); }} placeholder="Walima, soft and silver" /></Field><Field label="Event"><Select options={WEDDING_EVENTS} value={event} onChange={(e) => setEvent(e.target.value as WeddingEvent)} /></Field></div><Button className="mt-4" onClick={make}>Create and add</Button>
    </Modal>
  );
}
