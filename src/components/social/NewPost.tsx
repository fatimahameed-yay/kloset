"use client";
import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { storePhoto } from "@/lib/media";
import { usable, useStore } from "@/lib/store";
import { cn, uid } from "@/lib/utils";
import { Area, Button, Field, FilePick, Img, Modal, Segmented, toast } from "../ui";
import { Collage } from "../outfit/Collage";

export function NewPost({ onClose }: { onClose: () => void }) {
  const s = useStore(), [mode, setMode] = useState<"photo" | "look">("photo"), [img, setImg] = useState(""), [look, setLook] = useState(""), [cap, setCap] = useState(""), [items, setItems] = useState<string[]>([]), [prods, setProds] = useState<string[]>([]), [err, setErr] = useState("");
  const flip = (l: string[], set: (x: string[]) => void, id: string) => set(l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
  const share = () => {
    if (mode === "photo" ? !img : !look) return setErr(mode === "photo" ? "Add a photo first." : "Choose one of your looks first.");
    const tags = [...cap.matchAll(/#(\w+)/g)].map((m) => m[1].toLowerCase());
    s.add("posts", { id: uid("q"), userId: "me", img: mode === "photo" ? img : undefined, outfitId: mode === "look" ? look : undefined, caption: cap.replace(/#\w+/g, "").trim(), tags, itemIds: mode === "look" ? s.outfits.find((o) => o.id === look)!.pieces.map((p) => p.itemId) : items, productIds: prods, at: "Just now", likes: 0, liked: false, saved: false, comments: [] });
    toast("Posted to Community"); onClose();
  };
  const row = (l: { id: string; name: string; img: string }[], on: string[], set: (x: string[]) => void) => <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">{l.map((i) => <button key={i.id} type="button" title={i.name} aria-label={i.name} aria-pressed={on.includes(i.id)} onClick={() => flip(on, set, i.id)} className={cn("size-14 shrink-0 rounded-lg border-2 bg-white p-1", on.includes(i.id) ? "border-blue !bg-powder" : "border-transparent")}><Img k={i.img} className="size-full object-contain" /></button>)}</div>;
  return (
    <Modal open wide onClose={onClose} title="New post" footer={<Button onClick={share}>Share post</Button>}>
      <div className="grid gap-7 md:grid-cols-[300px_1fr]"><div><Segmented label="Post type" value={mode} onChange={(m) => { setMode(m); setErr(""); }} options={[{ id: "photo", label: "Photo" }, { id: "look", label: "Look from my closet" }]} />
        <div className="mt-3">{mode === "photo" ? <FilePick label="Upload a photo" onFiles={async ([f]) => { try { setImg(await storePhoto(f)); setErr(""); } catch { toast("That image could not be read. Try another file.", { tone: "error" }); } }} className="grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-xl border-2 border-dashed border-oat bg-white hover:border-blue">{img ? <Img k={img} alt="Your photo" className="size-full object-cover" /> : <span className="flex flex-col items-center gap-2 text-taupe"><ImagePlus className="size-7" strokeWidth={1.4} />Upload a photo</span>}</FilePick> : <div className="grid max-h-[380px] grid-cols-2 gap-2 overflow-y-auto">{s.outfits.map((o) => <button key={o.id} type="button" aria-pressed={look === o.id} aria-label={o.name} onClick={() => { setLook(o.id); setErr(""); }}><Collage pieces={o.pieces} className={cn("rounded-lg border-2", look === o.id ? "border-blue" : "border-transparent")} /></button>)}</div>}</div>{err && <p role="alert" className="mt-2 text-[0.85rem] font-medium text-[#94392f]">{err}</p>}</div>
        <div className="min-w-0 space-y-5"><Field label="Caption" hint="Add #hashtags anywhere."><Area value={cap} onChange={(e) => setCap(e.target.value)} placeholder="Tell us about it" /></Field>{mode === "photo" && <div><div className="mb-1.5 text-[0.85rem] font-medium">Tag clothes from your closet</div>{row(usable(s.items), items, setItems)}</div>}<div><div className="mb-1.5 text-[0.85rem] font-medium">Tag products</div>{row(s.products.filter((p) => p.live && !p.kids), prods, setProds)}</div></div></div>
    </Modal>
  );
}
