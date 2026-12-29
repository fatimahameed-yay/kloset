"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import { Area, Button, Field, Modal, toast, useUI } from "../ui";
import { Collage } from "./Collage";

export function ShareLook() {
  const id = useUI((s) => s.share), o = useStore((s) => s.outfits.find((x) => x.id === id));
  const close = () => useUI.setState({ share: null });
  return <Modal open={!!o} onClose={close} title="Share to Community" desc="Only this look is shared. The rest of your closet stays private.">{o && <Form key={o.id} id={o.id} close={close} />}</Modal>;
}
function Form({ id, close }: { id: string; close: () => void }) {
  const s = useStore(), o = s.outfits.find((x) => x.id === id)!, router = useRouter(), [t, setT] = useState("");
  return (
    <div className="grid gap-5 sm:grid-cols-[180px_1fr]"><Collage pieces={o.pieces} className="rounded-xl" />
      <div><Field label="Caption"><Area value={t} onChange={(e) => setT(e.target.value)} placeholder="Say something about this look. Add #tags if you like." /></Field>
        <Button className="mt-4" onClick={() => { const tags = [...t.matchAll(/#(\w+)/g)].map((m) => m[1].toLowerCase()); s.add("posts", { id: uid("q"), userId: "me", outfitId: id, caption: t.replace(/#\w+/g, "").trim() || o.name, tags, itemIds: o.pieces.map((p) => p.itemId), productIds: [], at: "Just now", likes: 0, liked: false, saved: false, comments: [] }); close(); toast("Shared to Community", { action: { label: "View", run: () => router.push("/community") } }); }}>Share look</Button></div></div>
  );
}
