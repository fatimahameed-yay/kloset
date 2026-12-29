"use client";
import { useRef, useState } from "react";
import { saveMedia } from "@/lib/media";
import { Button, Modal, toast } from "../ui";
const INKS = ["#493B35", "#5f7889", "#a8574f", "#81776D"];
export function SketchPad({ onClose, onSave }: { onClose: () => void; onSave: (k: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), down = useRef(false), hist = useRef<ImageData[]>([]), [ink, setInk] = useState(INKS[0]), [w, setW] = useState(3), [n, setN] = useState(0);
  const at = (e: React.PointerEvent) => { const c = ref.current!, r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height] as const; };
  const g = () => ref.current!.getContext("2d", { willReadFrequently: true })!;
  return (
    <Modal open wide onClose={onClose} title="Sketch" footer={<><Button tone="ghost" className="mr-auto" disabled={!n} onClick={() => { const p = hist.current.pop(); if (p) g().putImageData(p, 0, 0); setN(n - 1); }}>Undo</Button><Button disabled={!n} onClick={async () => { try { onSave(await saveMedia(ref.current!.toDataURL("image/webp", 0.9))); } catch { toast("The sketch could not be saved.", { tone: "error" }); } }}>Add to board</Button></>}>
      <div className="mb-3 flex items-center gap-3">{INKS.map((c) => <button key={c} type="button" aria-label={`Ink ${c}`} aria-pressed={ink === c} onClick={() => setInk(c)} className="size-7 rounded-full border-2 border-white" style={{ background: c, boxShadow: ink === c ? "0 0 0 2px #493B35" : undefined }} />)}<label className="ml-3 flex items-center gap-2 text-[0.87rem] text-taupe">Line<input type="range" min={1} max={14} value={w} onChange={(e) => setW(+e.target.value)} /></label></div>
      <canvas ref={ref} width={1000} height={640} aria-label="Sketch area" className="w-full cursor-crosshair touch-none rounded-xl bg-white"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); hist.current.push(g().getImageData(0, 0, 1000, 640)); if (hist.current.length > 20) hist.current.shift(); setN(hist.current.length); down.current = true; const x = g(); x.strokeStyle = ink; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(...at(e)); x.lineTo(...at(e)); x.stroke(); }}
        onPointerMove={(e) => { if (!down.current) return; const x = g(); x.lineTo(...at(e)); x.stroke(); }} onPointerUp={() => { down.current = false; }} />
    </Modal>
  );
}
