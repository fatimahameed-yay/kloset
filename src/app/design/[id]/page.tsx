"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, CopyPlus, ImagePlus, Library, Pencil, StickyNote, Tag, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Area, Avatar, Button, Chip, Empty, Field, FilePick, IconBtn, Img, Info, Input, Modal, Tabs, btn, confirmThen, toast } from "@/components/ui";
import { Collage } from "@/components/outfit/Collage";
import { SketchPad } from "@/components/pro/SketchPad";
import { ROLE_PHOTO, useMe } from "@/components/shell/Shell";
import { TRENDS } from "@/lib/data/social";
import { storePhoto } from "@/lib/media";
import { usable, useStore } from "@/lib/store";
import type { BoardEl, Design } from "@/lib/types";
import { cn, nice, today, uid } from "@/lib/utils";

export default function Page() {
  const { id } = useParams<{ id: string }>(), d = useStore((s) => s.designs.find((x) => x.id === id));
  return d ? <Room d={d} /> : <Empty title="Project not found" body="It may have been deleted."><Link href="/design" className={btn("line")}>All projects</Link></Empty>;
}
const TINT: Record<string, string> = { powder: "bg-powder", blush: "bg-blush", oat: "bg-oat" };
function Room({ d }: { d: Design }) {
  const s = useStore(), me = useMe(), router = useRouter(), v = d.versions.find((x) => x.id === d.active) ?? d.versions[0], [sel, setSel] = useState<string | null>(null), [dlg, setDlg] = useState<"" | "lib" | "sketch" | "version" | "changes">(""), [kind, setKind] = useState("Fabric"), [t, setT] = useState(""), [msg, setMsg] = useState(""), [side, setSide] = useState<"talk" | "tailor" | "brief">("talk"), [lib, setLib] = useState("closet");
  const drag = useRef<{ id: string; x: number; y: number; bx: number; by: number } | null>(null), [live, setLive] = useState<BoardEl | null>(null);
  useEffect(() => { document.title = `${d.title} | KLOSET`; }, [d.title]);
  const put = (p: Partial<Design>) => s.patch("designs", d.id, p);
  const setEls = (f: (e: BoardEl[]) => BoardEl[]) => { const now = useStore.getState().designs.find((x) => x.id === d.id)!; put({ versions: now.versions.map((x) => (x.id === v.id ? { ...x, els: f(x.els) } : x)) }); };
  const add = (e: Omit<BoardEl, "id" | "x" | "y">) => { const id = uid("e"), n = useStore.getState().designs.find((x) => x.id === d.id)!.versions.find((x) => x.id === v.id)!.els.length; setEls((l) => [...l, { ...e, id, x: 6 + ((n * 13) % 62), y: 8 + ((n * 11) % 48) }]); setSel(id); };
  const upload = async (f: File[]) => { for (const x of f) try { add({ type: "image", w: 24, src: await storePhoto(x), kind }); } catch { toast("One image could not be read.", { tone: "error" }); } };
  const say = (text: string, extra: Partial<Design> = {}) => put({ ...extra, comments: [...d.comments, { id: uid("c"), from: me.name, role: s.role, text, at: "Just now" }] });
  const cur = v.els.find((e) => e.id === sel), cust = s.role === "customer", stage = d.status;
  function setStatus(st: Design["status"], text: string) {
    say(text, { status: st });
    s.notify(cust ? "designer" : "customer", `${d.title}: ${st.toLowerCase()}.`, `/design/${d.id}`); if (st === "Approved") s.notify("tailor", `${d.title} is approved and ready to stitch.`, `/design/${d.id}`);
    s.put({ workspaces: useStore.getState().workspaces.map((w) => (w.designId === d.id && st === "Approved" ? { ...w, steps: w.steps.map((x) => (x.label === "Design approved" ? { ...x, done: true } : x)) } : w)) });
    toast(st === "Approved" ? "Design approved. Your tailor has been told." : `Status changed to ${st.toLowerCase()}`);
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3"><Link href="/design" aria-label="All projects" className="rounded-lg p-2 hover:bg-oat/40"><ArrowLeft className="size-5" /></Link><div className="mr-auto"><h1 className="text-[1.8rem] font-bold tracking-[-0.035em]">{d.title}</h1><p className="text-[0.9rem] text-taupe">{d.garment} for {d.client}, due {nice(d.due, "d MMMM")}</p></div><span className="rounded bg-powder px-3 py-1.5 text-[0.87rem] font-medium" data-testid="design-status">{stage}</span>
        {(stage === "Draft" || stage === "Changes requested") && <Button onClick={() => setStatus("In review", cust ? "Sent for review." : "A new revision is ready to review.")}>Send for review</Button>}
        {stage === "In review" && cust && <><Button tone="line" onClick={() => setDlg("changes")}>Request changes</Button><Button onClick={() => setStatus("Approved", `Approved version “${v.name}”.`)}><Check className="size-4" />Approve design</Button></>}
        {stage === "Approved" && (s.role === "tailor" || s.role === "designer" ? <Button onClick={() => setStatus("In production", "Moved to production.")}>Start production</Button> : <Button tone="line" onClick={() => router.push("/tailors")}>Choose a tailor</Button>)}
        <IconBtn label="Delete project" onClick={() => confirmThen({ title: `Delete ${d.title}?`, body: "All versions, notes and comments will be removed.", action: "Delete project", run: () => { router.push("/design"); s.remove("designs", d.id); toast("Project deleted"); } })}><Trash2 /></IconBtn></div>
      <div className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-1.5">{d.versions.map((x, i) => <Chip key={x.id} on={x.id === v.id} onClick={() => { put({ active: x.id }); setSel(null); }}>{i + 1}. {x.name}</Chip>)}<Button size="sm" tone="ghost" onClick={() => { setT(`Version ${d.versions.length + 1}`); setDlg("version"); }}><CopyPlus className="size-3.5" />Save as new version</Button></div>
          <div onPointerDown={(e) => { if (e.target === e.currentTarget) setSel(null); }} data-testid="board" className="dots relative h-[460px] touch-none overflow-hidden rounded-2xl md:h-[620px]">
            {v.els.map((raw) => { const e = live?.id === raw.id ? live : raw, on = sel === e.id; return (
              <div key={e.id} tabIndex={0} role="group" aria-label={e.text ?? e.kind ?? "Image"} style={{ left: `${e.x}%`, top: `${e.y}%`, width: `${e.w}%`, zIndex: on ? 9 : undefined }} className={cn("absolute cursor-grab active:cursor-grabbing", on && "outline-2 outline-dashed outline-offset-4 outline-blue")}
                onKeyDown={(k) => { if ((k.target as HTMLElement).tagName === "TEXTAREA") return; const m = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[k.key]; if (m) { k.preventDefault(); setEls((l) => l.map((x) => (x.id === e.id ? { ...x, x: x.x + m[0], y: x.y + m[1] } : x))); } if (k.key === "Delete") setEls((l) => l.filter((x) => x.id !== e.id)); }} onFocus={() => setSel(e.id)}
                onPointerDown={(p) => { setSel(e.id); if ((p.target as HTMLElement).tagName === "TEXTAREA" && on) return; p.currentTarget.setPointerCapture(p.pointerId); drag.current = { id: e.id, x: p.clientX, y: p.clientY, bx: e.x, by: e.y }; }}
                onPointerMove={(p) => { const g = drag.current; if (!g || g.id !== e.id) return; const r = p.currentTarget.parentElement!.getBoundingClientRect(); setLive({ ...raw, x: Math.max(-4, Math.min(98 - e.w / 2, g.bx + ((p.clientX - g.x) / r.width) * 100)), y: Math.max(-2, Math.min(92, g.by + ((p.clientY - g.y) / r.height) * 100)) }); }}
                onPointerUp={() => { drag.current = null; if (live) { const f = live; setEls((l) => l.map((x) => (x.id === f.id ? f : x))); setLive(null); } }}>
                {e.type === "image" ? <figure>{e.src?.startsWith("outfit:") ? <Collage pieces={s.outfits.find((o) => "outfit:" + o.id === e.src)?.pieces ?? []} className="rounded-lg shadow-lift" /> : <Img k={e.src} alt={e.kind} className={cn("pointer-events-none w-full rounded-lg", !e.src?.startsWith("cut/") && "max-h-[330px] bg-white object-cover shadow-lift")} />}{e.kind && <figcaption className="mt-1.5 text-[0.78rem] text-taupe">{e.kind}</figcaption>}</figure>
                  : e.type === "note" ? <textarea aria-label="Note" value={e.text} onChange={(x) => setEls((l) => l.map((y) => (y.id === e.id ? { ...y, text: x.target.value } : y)))} rows={Math.max(3, Math.ceil((e.text?.length ?? 0) / 20))} className={cn("block w-full resize-none rounded-md p-2 [field-sizing:content] sm:p-3 text-[0.87rem] leading-snug shadow-[0_6px_14px_-8px_rgb(73_59_53/0.4)] !outline-none", TINT[e.tint ?? "powder"])} />
                  : <input aria-label="Label" value={e.text} onChange={(x) => setEls((l) => l.map((y) => (y.id === e.id ? { ...y, text: x.target.value } : y)))} className="min-w-full rounded bg-ink px-2.5 py-1.5 text-[0.8rem] text-ivory [field-sizing:content]" />}
              </div>); })}
            {!v.els.length && <div className="pointer-events-none absolute inset-0 grid place-items-center text-center text-taupe"><span>Start with your fabric, then add<br />references, sketches and notes.</span></div>}
            {cur && <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-xl border bg-white px-3 py-1.5 shadow-lift"><label className="flex items-center gap-2 text-[0.83rem] text-taupe">Size<input type="range" min={10} max={55} value={cur.w} onChange={(x) => setEls((l) => l.map((y) => (y.id === cur.id ? { ...y, w: +x.target.value } : y)))} className="w-24" /></label>{cur.type === "note" && Object.keys(TINT).map((k) => <button key={k} type="button" aria-label={`${k} note`} onClick={() => setEls((l) => l.map((y) => (y.id === cur.id ? { ...y, tint: k } : y)))} className={cn("size-5 rounded-full ring-1 ring-ink/20", TINT[k])} />)}<IconBtn label="Bring to front" onClick={() => setEls((l) => [...l.filter((y) => y.id !== cur.id), cur])}><Library /></IconBtn><IconBtn label="Remove from board" onClick={() => { setEls((l) => l.filter((y) => y.id !== cur.id)); setSel(null); }}><X /></IconBtn></div>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2"><select aria-label="Type of image to upload" value={kind} onChange={(e) => setKind(e.target.value)} className="field h-10 !w-auto !py-0">{["Fabric", "Embroidery", "Inspiration", "Sketch"].map((k) => <option key={k}>{k}</option>)}</select><FilePick multiple onFiles={upload} label={`Upload ${kind.toLowerCase()}`} className={btn("primary")}><ImagePlus className="size-4" />Upload {kind.toLowerCase()}</FilePick><Button tone="line" onClick={() => setDlg("lib")}><Library className="size-4" />From KLOSET</Button><Button tone="line" onClick={() => setDlg("sketch")}><Pencil className="size-4" />Sketch</Button><Button tone="line" onClick={() => add({ type: "note", w: 20, text: "New note", tint: "powder" })}><StickyNote className="size-4" />Note</Button><Button tone="line" onClick={() => add({ type: "tag", w: 18, text: "Label" })}><Tag className="size-4" />Label</Button></div>
        </div>
        <aside className="flex min-h-[420px] flex-col rounded-2xl bg-white p-5 xl:max-h-[720px]"><Tabs className="mb-4" value={side} onChange={setSide} tabs={[{ id: "talk", label: "Comments", n: d.comments.length }, { id: "tailor", label: "Tailor notes" }, { id: "brief", label: "Brief" }]} />
          {side === "talk" && <><ul className="flex-1 space-y-5 overflow-y-auto">{d.comments.map((c) => <li key={c.id} className="flex gap-3"><Avatar k={ROLE_PHOTO[c.role]} name={c.from} className="size-8" /><div className="text-[0.92rem]"><b className="font-medium">{c.from}</b> <span className="text-[0.8rem] text-taupe">{c.role}, {c.at}</span><p className="mt-0.5">{c.text}</p></div></li>)}{!d.comments.length && <li className="text-taupe">No comments yet.</li>}</ul><form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (msg.trim()) { say(msg.trim()); setMsg(""); } }}><Input aria-label="Add a comment" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={`Comment as ${me.name.split(" ")[0]}`} /><Button type="submit" disabled={!msg.trim()}>Send</Button></form></>}
          {side === "tailor" && <Field label="Instructions for the tailor" hint="Saved as you type."><Area className="min-h-64" value={d.tailorNotes} onChange={(e) => put({ tailorNotes: e.target.value })} placeholder="Seam allowance, lining, fastenings, washing" /></Field>}
          {side === "brief" && <Field label="Brief" hint="Saved as you type."><Area className="min-h-64" value={d.brief} onChange={(e) => put({ brief: e.target.value })} /></Field>}</aside>
      </div>
      {dlg === "sketch" && <SketchPad onClose={() => setDlg("")} onSave={(k) => { add({ type: "image", w: 32, src: k, kind: "Sketch" }); setDlg(""); }} />}
      <Modal open={dlg === "version"} onClose={() => setDlg("")} title="Save as a new version" desc="Copies this board so you can change it without losing the original." footer={<Button disabled={!t.trim()} onClick={() => { const id = uid("v"); put({ versions: [...d.versions, { id, name: t.trim(), at: today(), els: v.els }], active: id }); setDlg(""); toast("New version created"); }}>Save version</Button>}><Field label="Version name"><Input value={t} onChange={(e) => setT(e.target.value)} /></Field></Modal>
      <Modal open={dlg === "changes"} onClose={() => setDlg("")} title="What should change?" footer={<Button disabled={!msg.trim()} onClick={() => { setStatus("Changes requested", msg.trim()); setMsg(""); setDlg(""); }}>Send request</Button>}><Area aria-label="Requested changes" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Be as specific as you like" /></Modal>
      <Modal wide open={dlg === "lib"} onClose={() => setDlg("")} title="Add from KLOSET"><Tabs value={lib} onChange={setLib} tabs={[{ id: "closet", label: "My closet" }, { id: "looks", label: "Saved looks" }, { id: "ideas", label: "Inspiration" }]} /><div className="grid grid-cols-3 gap-3 sm:grid-cols-5">{lib === "closet" ? usable(s.items).map((i) => <button key={i.id} type="button" aria-label={i.name} onClick={() => { add({ type: "image", w: 18, src: i.img, kind: i.name }); setDlg(""); }} className="aspect-square rounded-lg bg-white p-2 hover:bg-powder"><Img k={i.img} className="size-full object-contain" /></button>) : lib === "looks" ? s.outfits.map((o) => <button key={o.id} type="button" aria-label={o.name} onClick={() => { add({ type: "image", w: 22, src: "outfit:" + o.id, kind: o.name }); setDlg(""); }}><Collage pieces={o.pieces} className="rounded-lg" /></button>) : [...new Set(["photo/embroidery-tree", "photo/embroidery-navy", "photo/sari-borders", "photo/block-floral", "photo/block-madder", "photo/shawl-border", ...TRENDS.flatMap((x) => x.gallery)])].map((k) => <button key={k} type="button" aria-label="Add inspiration" onClick={() => { add({ type: "image", w: 22, src: k, kind: "Inspiration" }); setDlg(""); }}><Img k={k} className="aspect-square w-full rounded-lg object-cover" /></button>)}</div></Modal>
      <Info className="mt-6">Collaboration is simulated. Switch roles in Profile to comment as the designer or tailor.</Info>
    </>
  );
}
