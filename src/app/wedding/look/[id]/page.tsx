"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BookmarkPlus, CalendarPlus, Heart, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Pic } from "@/components/closet/ItemTile";
import { Button, Chip, Empty, Img, More, SectionHead, Select, Swatch, btn, toast, useUI } from "@/components/ui";
import { AppointmentFlow, EnquiryDialog } from "@/components/wedding/flows";
import { BoardPicker, Disclaimer, LookGrid, WeddingNav, priceOf, useSaveLook } from "@/components/wedding/parts";
import { useStore } from "@/lib/store";
import { harmony, wearable } from "@/lib/styling";
import { WEDDING_EVENTS, type Look, type LookSave } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Page() { const { id } = useParams<{ id: string }>(), l = useStore((s) => s.looks.find((x) => x.id === decodeURIComponent(id))); return l ? <Detail key={l.id} l={l} /> : <Empty title="Look not found" body="It may have been removed from the sample listings."><Link href="/wedding" className={btn("line")}>Back to The Wedding Edit</Link></Empty>; }
function Detail({ l }: { l: Look }) {
  const s = useStore(), d = s.designers.find((x) => x.id === l.designerId)!, line = s.lines.find((x) => x.id === l.lineId), [on, flip] = useSaveLook(l), save = s.saves.find((x) => x.id === l.id), [dlg, setDlg] = useState(""), [size, setSize] = useState(l.sizes[0] ?? "Custom");
  useEffect(() => { document.title = `${l.name} | KLOSET`; }, [l]);
  const more = s.looks.filter((x) => x.live && x.id !== l.id && x.side === l.side && (x.category === l.category || x.events.some((e) => l.events.includes(e)))).sort((a, b) => +(b.category === l.category) - +(a.category === l.category)).slice(0, 4);
  const own = l.side === "Bridal" && s.role === "customer" ? s.items.filter((i) => wearable(i) && ["jewel", "bag", "shoes"].includes(i.slot) && i.occasions.includes("Festive") && l.colors.some((c) => harmony(c, i.color) >= 0.75)).slice(0, 5) : [];
  return (
    <>
      <WeddingNav side={l.side} />
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <figure><Img k={l.img} alt={`${l.name}, illustrative stock photograph`} loading="eager" className="h-[520px] w-full rounded-2xl object-cover object-top md:h-[780px]" /><figcaption className="mt-2 text-[0.83rem] text-taupe">Illustrative sample. {d.fictional ? "Stock photograph." : `Generic image, not a ${d.name} piece.`}</figcaption></figure>
        <div className="lg:pt-4"><Link href={`/wedding/designers/${d.id}`} className="font-semibold underline decoration-blue decoration-2 underline-offset-4">{d.name}</Link><h1 className="mt-3 text-[2.4rem] font-bold leading-[1.05] tracking-[-0.045em]">{l.name}</h1><p className="mt-3 text-[1.25rem]">{priceOf(l)}{l.price && <span className="ml-2 text-[0.9rem] text-taupe">sample price</span>}</p>{!l.live && <p className="mt-3 w-fit rounded bg-blush px-3 py-1.5 text-[0.88rem]">No longer listed</p>}<p className="mt-5 max-w-prose text-[1.05rem] leading-relaxed">{l.desc}</p>
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2.5 text-[0.93rem] [&_dt]:text-taupe"><dt>Category</dt><dd><Link href={`/wedding/browse?side=${l.side}`} className="hover:underline">{l.side}, {l.category.toLowerCase()}</Link></dd>{line && <><dt>Collection</dt><dd><Link href={`/wedding/collections/${line.id}`} className="underline underline-offset-4">{line.name}</Link></dd></>}<dt>Suits</dt><dd>{l.events.join(", ")}</dd><dt>Colours</dt><dd className="flex flex-wrap gap-3">{l.colors.map((c) => <span key={c} className="flex items-center gap-1.5"><Swatch c={c} />{c}</span>)}</dd></dl>
          <div className="mt-6"><div className="mb-2 text-[0.85rem] font-medium">Size</div><div className="flex flex-wrap gap-1.5">{[...l.sizes, ...(l.custom ? ["Custom"] : [])].map((x) => <Chip key={x} on={size === x} onClick={() => setSize(x)}>{x === "Custom" ? "Custom sizing" : x}</Chip>)}</div>{size === "Custom" && <p className="mt-2 text-[0.88rem] text-taupe">Measurements are taken at a consultation.</p>}</div>
          <div className="mt-7 flex flex-wrap gap-2"><Button size="lg" onClick={() => setDlg("book")}><CalendarPlus className="size-4" />Book an appointment</Button><Button size="lg" tone="line" onClick={() => setDlg("ask")}><MessageCircle className="size-4" />Enquire</Button><Button size="lg" tone="line" aria-pressed={on} onClick={flip}><Heart className={cn("size-4", on && "fill-ink")} />{on ? "Saved" : "Save"}</Button><Button size="lg" tone="line" onClick={() => setDlg("board")}><BookmarkPlus className="size-4" />Moodboard</Button></div>
          {save && <div className="mt-5 flex animate-rise items-center gap-3 rounded-xl bg-powder p-4"><span className="text-[0.92rem] font-medium">Saved for</span><Select aria-label="Event for this look" className="h-9 !w-auto !py-0" options={["Undecided", ...WEDDING_EVENTS]} value={save.event} onChange={(e) => { s.patch("saves", l.id, { event: e.target.value as LookSave["event"] }); toast(`Saved for ${e.target.value.toLowerCase()}`); }} /><Link href="/wedding/mine" className="ml-auto text-[0.9rem] underline underline-offset-4">My Wedding Edit</Link></div>}
          <div className="mt-7 border-t"><More label="About this listing"><Disclaimer d={d} className="!text-[0.92rem]" /></More></div></div>
      </div>
      {own.length > 0 && <section className="mt-16"><SectionHead title="Already in your closet, and it would go" /><div className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:max-w-4xl">{own.map((i) => <button key={i.id} type="button" onClick={() => useUI.setState({ item: i.id })} className="group min-w-0 text-left"><Pic k={i.img} alt={i.name} /><span className="mt-1.5 block truncate text-[0.87rem]">{i.name}</span></button>)}</div></section>}
      {more.length > 0 && <section className="mt-16"><SectionHead title="Similar looks" /><LookGrid looks={more} /></section>}
      {dlg === "book" && <AppointmentFlow designerId={d.id} lookId={l.id} size={size} onClose={() => setDlg("")} />}{dlg === "ask" && <EnquiryDialog designerId={d.id} lookId={l.id} size={size} onClose={() => setDlg("")} />}{dlg === "board" && <BoardPicker look={l} onClose={() => setDlg("")} />}
    </>
  );
}
