"use client";
import { Dialog as D } from "radix-ui";
import { Images, Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Img, Wordmark } from "../ui";
export function VideoCall({ them, me, images, onClose }: { them: { name: string; photo: string }; me: { name: string; photo: string }; images: { id: string; src: string; label: string }[]; onClose: (secs: number) => void }) {
  const [t, setT] = useState(0), [mic, setMic] = useState(true), [cam, setCam] = useState(true), [share, setShare] = useState(false), [pic, setPic] = useState(0), up = t > 1;
  useEffect(() => { const i = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(i); }, []);
  const c = "grid size-13 place-items-center rounded-full transition [&_svg]:size-5";
  return (
    <D.Root open onOpenChange={() => onClose(t)}><D.Portal><D.Content aria-describedby={undefined} className="fixed inset-0 z-50 animate-fade bg-ink text-ivory"><D.Title className="sr-only">Video consultation with {them.name}</D.Title>
      <div className={cn("absolute inset-0 grid gap-3 p-3 pb-28 pt-16", share && "lg:grid-cols-[1fr_1.4fr]")}><div className="relative min-h-0 overflow-hidden rounded-2xl bg-[#5a4a43]"><Img k={them.photo} alt={them.name} loading="eager" className={cn("size-full object-cover transition duration-700", !share && "object-[50%_22%]", !up && "scale-105 opacity-50 blur-md")} /><span className="absolute bottom-4 left-4 rounded-md bg-ink/80 px-3 py-1.5 text-[0.9rem]">{up ? them.name : `Calling ${them.name.split(" ")[0]}`}</span></div>
        {share && <div className="flex min-h-0 animate-rise flex-col rounded-2xl bg-ivory p-4 text-ink">{images.length ? <><Img k={images[pic]?.src} alt={images[pic]?.label} className="min-h-0 flex-1 rounded-xl bg-white object-contain" /><div className="mt-3 flex gap-2 overflow-x-auto">{images.map((x, i) => <button key={x.id} type="button" aria-label={x.label} onClick={() => setPic(i)} className={cn("size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white", i === pic ? "border-blue" : "border-transparent")}><Img k={x.src} className="size-full object-contain" /></button>)}</div></> : <p className="m-auto text-taupe">No shared images yet.</p>}</div>}</div>
      <div className="absolute inset-x-0 top-0 flex h-16 items-center justify-between px-6"><Wordmark className="text-2xl" /><span className="tabular-nums">{up ? `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}` : "Connecting"}</span><span className="text-[0.83rem] text-oat max-sm:hidden">Simulated call. Your camera and microphone are off.</span></div>
      <div className="absolute bottom-32 right-6 h-44 w-32 overflow-hidden rounded-xl border-2 border-ivory/80 bg-taupe md:h-52 md:w-40">{cam ? <Img k={me.photo} alt="You" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-[0.85rem]">Camera off</span>}</div>
      <div className="absolute inset-x-0 bottom-7 flex justify-center gap-3"><button type="button" aria-label={mic ? "Mute" : "Unmute"} aria-pressed={!mic} onClick={() => setMic(!mic)} className={cn(c, mic ? "bg-ivory/15 hover:bg-ivory/25" : "bg-ivory text-ink")}>{mic ? <Mic /> : <MicOff />}</button><button type="button" aria-label={cam ? "Turn camera off" : "Turn camera on"} aria-pressed={!cam} onClick={() => setCam(!cam)} className={cn(c, cam ? "bg-ivory/15 hover:bg-ivory/25" : "bg-ivory text-ink")}>{cam ? <Video /> : <VideoOff />}</button><button type="button" aria-label="Show shared images" aria-pressed={share} onClick={() => setShare(!share)} className={cn(c, share ? "bg-blue text-ink" : "bg-ivory/15 hover:bg-ivory/25")}><Images /></button><button type="button" aria-label="End call" onClick={() => onClose(t)} className={cn(c, "w-20 bg-blush text-ink hover:bg-[#dfc6c1]")}><PhoneOff /></button></div>
    </D.Content></D.Portal></D.Root>
  );
}
