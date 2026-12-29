"use client";
import { Bookmark, Plus } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { cn, uid } from "@/lib/utils";
import { IconBtn, Img, Modal, toast } from "../ui";
export function SaveTrend({ id, className }: { id: string; className?: string }) {
  const on = useStore((s) => s.savedTrends.includes(id)), toggle = useStore((s) => s.toggle);
  return <IconBtn label={on ? "Remove from saved" : "Save trend"} aria-pressed={on} className={cn("rounded-full", className)} onClick={() => { toggle("savedTrends", id); toast(on ? "Removed from saved" : "Trend saved"); }}><Bookmark className={on ? "fill-ink" : ""} /></IconBtn>;
}
export function ToBoard({ src, className }: { src: string; className?: string }) {
  const s = useStore(), [open, setOpen] = useState(false);
  return <><IconBtn label="Add to a moodboard" className={cn("rounded-full bg-white", className)} onClick={() => setOpen(true)}><Plus /></IconBtn><Modal open={open} onClose={() => setOpen(false)} title="Add to a moodboard">{s.designs.filter((d) => d.client !== "Mehr Javed").map((d) => <button key={d.id} type="button" onClick={() => { const n = d.versions.find((v) => v.id === d.active)!.els.length; s.patch("designs", d.id, { versions: d.versions.map((v) => (v.id === d.active ? { ...v, els: [...v.els, { id: uid("e"), type: "image", x: 8 + ((n * 9) % 60), y: 48 + ((n * 5) % 20), w: 20, src, kind: "Inspiration" }] } : v)) }); setOpen(false); toast(`Added to ${d.title}`); }} className="flex w-full items-center gap-4 border-b py-3 text-left hover:bg-white"><Img k={d.cover} className="size-14 rounded-lg object-cover" /><span><span className="block font-medium">{d.title}</span><span className="text-[0.87rem] text-taupe">{d.garment}</span></span></button>)}</Modal></>;
}
