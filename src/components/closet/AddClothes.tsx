"use client";
import { Check, ImagePlus, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { slotFor } from "@/lib/data/wardrobe";
import { processGarment, saveMedia, type Processed } from "@/lib/media";
import { currentSeason } from "@/lib/styling";
import { useStore } from "@/lib/store";
import type { Category } from "@/lib/types";
import { cn, plural, today, uid } from "@/lib/utils";
import { Button, FilePick, Img, Info, Modal, Segmented, toast, useUI } from "../ui";
import { useOwner } from "../family/members";
import { ItemForm, type Draft } from "./ItemForm";

const GUESS: [RegExp, Category][] = [[/kurta|kameez|shalwar|saree|sari|lehenga|abaya|dupatta|sherwani/, "Traditional wear"], [/t-?shirt|tee\b/, "T-shirts"], [/blouse/, "Blouses"], [/shirt/, "Shirts"], [/jean|denim/, "Jeans"], [/trouser|pant|chino|cargo/, "Trousers"], [/skirt/, "Skirts"], [/bodysuit|onesie|romper|sleepsuit|dungaree|snowsuit|babygrow/, "One-pieces"], [/dress|gown/, "Dresses"], [/coat|jacket|blazer|puffer/, "Outerwear"], [/shoe|heel|boot|sneaker|trainer|loafer|sandal|khussa/, "Shoes"], [/bag|tote|clutch|backpack/, "Bags"], [/earring|necklace|ring|bracelet|jhumka/, "Jewellery"], [/scarf|hat|cap|belt|watch|glasses|sunglass/, "Accessories"], [/top|cami|sweater|jumper|knit|hoodie|cardigan/, "Tops"]];
const STAGES = ["Uploading the image", "Finding the garment", "Clearing the background", "Suggesting category and colour", "Ready for your closet"];
interface Row { id: string; file: string; preview: string; stage: number; out?: Processed; fail?: boolean; cut: boolean; draft: Draft; guessed: boolean }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function AddClothes() {
  const open = useUI((s) => s.adding), router = useRouter(), add = useStore((s) => s.add), owner = useOwner(), place = owner.me ? "your closet" : `${owner.name}’s closet`;
  const [rows, setRows] = useState<Row[]>([]), [cur, setCur] = useState(0), [err, setErr] = useState(""), [saving, setSaving] = useState(false), run = useRef(0);
  const up = (id: string, p: Partial<Row>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const close = () => { run.current++; rows.forEach((r) => URL.revokeObjectURL(r.preview)); setRows([]); setCur(0); setErr(""); useUI.setState({ adding: false }); };
  async function start(files: File[]) {
    const token = ++run.current;
    const fresh = files.slice(0, 12).map((f): Row => {
      const n = f.name.toLowerCase().replace(/\.[a-z]+$/, "").replace(/[_-]+/g, " "), g = GUESS.find(([re]) => re.test(n))?.[1];
      const readable = g ? n.replace(/\d+/g, "").trim().replace(/\s+/g, " ") : "";
      return { id: uid("r"), file: f.name, preview: URL.createObjectURL(f), stage: 0, cut: true, guessed: !!g, draft: { name: readable && readable.charAt(0).toUpperCase() + readable.slice(1), category: g ?? "Tops", slot: slotFor(g ?? "Tops"), color: "White", brand: "", price: 0, seasons: [currentSeason()], occasions: ["Everyday"], desc: "", ...(owner.child ? { size: owner.size, fit: "Currently fits" as const, condition: "Good" } : {}) } };
    });
    setRows(fresh); setCur(0); setErr("");
    await Promise.all(fresh.map(async (r, k) => {
      await wait(350 + k * 180); up(r.id, { stage: 1 });
      try {
        const out = await processGarment(files[k]);
        if (token !== run.current) return;
        await wait(550); up(r.id, { stage: 2, out }); await wait(650); up(r.id, { stage: 3, draft: { ...r.draft, color: out.color, name: r.draft.name || `${out.color} ${r.draft.category.toLowerCase().replace(/s$/, "")}` } }); await wait(550); up(r.id, { stage: 4 });
      } catch { up(r.id, { fail: true, stage: 4 }); }
    }));
  }
  const good = rows.filter((r) => !r.fail), done = rows.length > 0 && rows.every((r) => r.stage === 4), row = good[cur];
  async function save() {
    const bad = good.findIndex((r) => !r.draft.name.trim());
    if (bad >= 0) { setCur(bad); return setErr("Give this piece a name."); }
    setSaving(true);
    try {
      for (const r of good) { const img = await saveMedia(r.cut ? r.out!.dataUrl : r.out!.original); add("items", { ...r.draft, name: r.draft.name.trim(), id: uid("i"), img, added: today(), worn: 0, lastWorn: null, fav: false, status: "active" }); }
      toast(`${plural(good.length, "piece")} added to ${place}`, { action: { label: "View closet", run: () => router.push("/closet") } });
      close();
    } catch { toast("Your browser could not store that image. Free up some space and try again.", { tone: "error" }); } finally { setSaving(false); }
  }
  return (
    <Modal open={open} onClose={close} wide={rows.length > 0} title={done ? (good.length > 1 ? "Check the details" : "Looks good?") : rows.length ? "Preparing your clothes" : "Add clothes"} desc={rows.length ? (owner.me ? undefined : `Going into ${place}.`) : `${owner.me ? "" : `These go into ${place}. `}Photograph one piece per picture, laid flat on a plain background.`}
      footer={done && good.length ? <><Button tone="ghost" onClick={() => setRows([])}>Start over</Button><Button onClick={save} disabled={saving}>{saving && <Loader2 className="size-4 animate-spin" />}{good.length > 1 ? `Save ${good.length} pieces` : owner.me ? "Save to closet" : `Save to ${place}`}</Button></> : undefined}>
      {!rows.length && <><FilePick multiple onFiles={start} label="Choose clothing photos" className="flex w-full flex-col items-center rounded-xl border-2 border-dashed border-oat bg-white px-6 py-14 transition hover:border-blue hover:bg-powder/30"><ImagePlus className="mb-4 size-8 text-blue" strokeWidth={1.4} /><span className="font-semibold">Choose photos or drop them here</span><span className="mt-1 text-[0.87rem] text-taupe">JPG, PNG or WebP, up to 12 at once</span></FilePick>
        <Info className="mt-4">Your photos stay in this browser. Background clearing works on plain backdrops, and suggestions come from the file name and pixel colours, not from an AI model.</Info></>}
      {rows.length > 0 && !done && <div className="grid gap-x-10 gap-y-6 sm:grid-cols-[1fr_1fr]">
        <div className={cn("grid gap-3", rows.length > 1 ? "grid-cols-3" : "")}>{rows.map((r) => <div key={r.id} className="dots relative aspect-[4/5] overflow-hidden rounded-xl"><Img k={r.stage >= 2 && r.out ? r.out.dataUrl : r.preview} alt={r.file} className={cn("size-full transition-all duration-500", r.stage >= 2 ? "object-contain p-[8%]" : "object-cover")} />{r.stage < 2 && <span className="absolute inset-0 animate-pulse bg-white/35" />}</div>)}</div>
        <ol className="self-center">{STAGES.map((t, i) => { const at = Math.min(...rows.map((r) => r.stage)); return <li key={t} className={cn("flex items-center gap-3 py-2.5 transition", i > at && "text-taupe/70")}><span className={cn("grid size-6 place-items-center rounded-full", i < at ? "bg-blue" : i === at ? "bg-powder" : "bg-oat/40")}>{i < at ? <Check className="size-3.5" /> : i === at ? <Loader2 className="size-3.5 animate-spin" /> : null}</span>{t}</li>; })}</ol>
      </div>}
      {done && !good.length && <p className="py-8 text-center text-taupe">None of those files could be read as images. <button type="button" className="font-medium text-ink underline underline-offset-4" onClick={() => setRows([])}>Try different photos</button></p>}
      {done && row && <div className="grid gap-8 md:grid-cols-[280px_1fr]">
        <div>
          <div className="dots grid aspect-[4/5] place-items-center rounded-xl p-6"><Img k={row.cut ? row.out!.dataUrl : row.out!.original} alt={row.draft.name} className="max-h-full max-w-full object-contain" /></div>
          {row.out!.removed ? <div className="mt-3"><Segmented label="Background" value={row.cut ? "cut" : "full"} onChange={(v) => up(row.id, { cut: v === "cut" })} options={[{ id: "cut", label: "Background cleared" }, { id: "full", label: "Original" }]} /></div> : <Info className="mt-3">The backdrop in this photo is too busy to clear here, so the full picture is kept. A plain sheet or wall works best.</Info>}
          {good.length > 1 && <div className="mt-4 flex flex-wrap gap-2">{good.map((r, k) => <button key={r.id} type="button" aria-label={`Edit ${r.draft.name || r.file}`} aria-pressed={k === cur} onClick={() => { setCur(k); setErr(""); }} className={cn("size-14 overflow-hidden rounded-lg border-2 bg-white p-1", k === cur ? "border-blue" : "border-transparent")}><Img k={r.cut ? r.out!.dataUrl : r.out!.original} className="size-full object-contain" /></button>)}</div>}
        </div>
        <div><p className="mb-4 rounded-lg bg-powder px-3.5 py-2.5 text-[0.87rem]">{row.guessed ? "Category suggested from the file name, colour read from the photo. Change anything that looks off." : "Colour read from the photo. We could not tell the category, so please choose one."}</p><ItemForm key={row.id} v={row.draft} set={(p) => { setErr(""); up(row.id, { draft: { ...row.draft, ...p } }); }} error={err} /></div>
      </div>}
    </Modal>
  );
}
