"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/utils";
import { useOwner } from "../family/members";
import { Area, Button, Field, Modal, toast, useUI } from "../ui";
import { Collage } from "./Collage";

export function ShareLook() {
  const id = useUI((s) => s.share), o = useStore((s) => s.outfits.find((x) => x.id === id));
  const owner = useOwner(), locked = !owner.me && owner.isPrivate;
  const close = () => useUI.setState({ share: null });
  return <Modal open={!!o} onClose={close} title={locked ? "This look stays private" : "Share to Community"} desc={locked ? undefined : "Only this look is shared. The rest of the closet stays private."}>{o && locked && <div><p className="text-taupe">{owner.name}’s closet is private, so looks from it cannot be posted.{owner.child ? " Children’s closets start this way." : ""} You can change this in {owner.name}’s profile on the Family Closet page.</p><Button className="mt-5" onClick={close}>Keep it private</Button></div>}{o && !locked && <Form key={o.id} id={o.id} close={close} />}</Modal>;
}
function Form({ id, close }: { id: string; close: () => void }) {
  const s = useStore(), o = s.outfits.find((x) => x.id === id)!, router = useRouter(), [t, setT] = useState("");
  return (
    <div className="grid gap-5 sm:grid-cols-[180px_1fr]"><Collage pieces={o.pieces} className="rounded-xl" />
      <div><Field label="Caption"><Area value={t} onChange={(e) => setT(e.target.value)} placeholder="Say something about this look. Add #tags if you like." /></Field>
        <Button className="mt-4" onClick={() => { const tags = [...t.matchAll(/#(\w+)/g)].map((m) => m[1].toLowerCase()); s.add("posts", { id: uid("q"), userId: "me", outfitId: id, caption: t.replace(/#\w+/g, "").trim() || o.name, tags, itemIds: s.active === "me" ? o.pieces.map((p) => p.itemId) : [], productIds: [], at: "Just now", likes: 0, liked: false, saved: false, comments: [] }); close(); toast("Shared to Community", { action: { label: "View", run: () => router.push("/community") } }); }}>Share look</Button></div></div>
  );
}
