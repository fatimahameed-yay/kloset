"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Area, Button, Empty, Field, FilePick, Img, Input, Modal, PageHead, Select, toast } from "@/components/ui";
import { storePhoto } from "@/lib/media";
import { isMe, useStore } from "@/lib/store";
import { daysFrom, nice, plural, today, uid } from "@/lib/utils";

const GARMENTS = ["Shalwar kameez", "Three-piece suit", "Kurta", "Lehenga choli", "Saree blouse", "Dress", "Evening jacket", "Trousers"];
export default function DesignList() {
  const s = useStore(), router = useRouter(), cust = s.role === "customer", list = s.designs.filter((d) => !cust || isMe(d.client)), [mk, setMk] = useState(false), [v, setV] = useState({ title: "", garment: GARMENTS[0], brief: "", due: daysFrom(30), fabric: "" }), [err, setErr] = useState("");
  const create = () => {
    if (!v.title.trim()) return setErr("Give the project a name.");
    const id = uid("d");
    s.add("designs", { id, title: v.title.trim(), garment: v.garment, brief: v.brief.trim(), due: v.due, client: s.profile.name, status: "Draft", cover: v.fabric || "photo/threads", active: "v1", tailorNotes: "", comments: [], versions: [{ id: "v1", name: "First thoughts", at: today(), els: v.fabric ? [{ id: uid("e"), type: "image", x: 5, y: 7, w: 28, src: v.fabric, kind: "Fabric" }] : [] }] });
    s.notify("designer", `${s.profile.name} started a new project: ${v.title.trim()}.`, `/design/${id}`);
    toast("Project created"); router.push(`/design/${id}`);
  };
  return (
    <>
      <PageHead title="Design Studio" sub={cust ? "From unstitched fabric to a finished piece, with your designer and tailor in one place." : "Every open project, with its references and revisions."}>{cust && <Button onClick={() => setMk(true)}><Plus className="size-4" />New project</Button>}</PageHead>
      {list.length ? <div className="grid gap-x-6 gap-y-11 md:grid-cols-2">{list.map((d) => { const els = d.versions.find((x) => x.id === d.active)!.els.filter((e) => e.type === "image" && !e.src?.startsWith("outfit:")), pics = [d.cover, ...els.map((e) => e.src!).filter((x) => x !== d.cover)].slice(0, 3); return <Link key={d.id} href={`/design/${d.id}`} className="group"><div className="grid h-72 grid-cols-[2fr_1fr] gap-2 overflow-hidden rounded-2xl"><Img k={pics[0]} className="size-full object-cover transition duration-700 ease-soft group-hover:scale-[1.02]" /><div className="grid min-h-0 gap-2">{pics.slice(1).map((k) => <Img key={k} k={k} className="size-full min-h-0 bg-white object-cover" />)}</div></div><div className="mt-4 flex items-start justify-between gap-4"><div><h2 className="text-[1.35rem]">{d.title}</h2><p className="text-taupe">{d.garment}{!cust && ` for ${d.client}`}, {plural(d.versions.length, "version")}, due {nice(d.due)}</p></div><span className="rounded bg-powder px-2.5 py-1 text-[0.83rem]">{d.status}</span></div></Link>; })}</div> : <Empty title="No projects yet" body="Start with a photo of your fabric and an idea."><Button onClick={() => setMk(true)}>New project</Button></Empty>}
      <Modal open={mk} onClose={() => setMk(false)} title="New design project" footer={<Button onClick={create}>Create project</Button>}><div className="space-y-4"><Field label="Project name" error={err}><Input value={v.title} onChange={(e) => { setErr(""); setV({ ...v, title: e.target.value }); }} placeholder="Eid lawn set" /></Field><div className="grid grid-cols-2 gap-3"><Field label="Garment"><Select options={GARMENTS} value={v.garment} onChange={(e) => setV({ ...v, garment: e.target.value })} /></Field><Field label="Needed by"><Input type="date" value={v.due} onChange={(e) => e.target.value && setV({ ...v, due: e.target.value })} /></Field></div><Field label="Brief"><Area value={v.brief} onChange={(e) => setV({ ...v, brief: e.target.value })} placeholder="How it should feel, where you will wear it, how much fabric you have" /></Field><div><div className="mb-1.5 text-[0.85rem] font-medium">Fabric photo</div><FilePick label="Upload fabric photo" onFiles={async ([f]) => { try { const fabric = await storePhoto(f); setV((x) => ({ ...x, fabric })); } catch { toast("That image could not be read.", { tone: "error" }); } }} className="grid h-36 w-full place-items-center overflow-hidden rounded-xl border-2 border-dashed border-oat bg-white text-taupe hover:border-blue">{v.fabric ? <Img k={v.fabric} className="size-full object-cover" /> : "Upload your fabric (optional)"}</FilePick></div></div></Modal>
    </>
  );
}
