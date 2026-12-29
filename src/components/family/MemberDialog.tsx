"use client";
import { useState } from "react";
import { isChild } from "@/lib/data/family";
import { storePhoto } from "@/lib/media";
import { useStore } from "@/lib/store";
import { AGE_GROUPS, CATEGORIES, RELATIONS, type AgeGroup, type Category, type Member } from "@/lib/types";
import { Button, Field, FilePick, Input, Modal, Multi, Select, Switch, btn, confirmThen, toast } from "../ui";
import { Face } from "./members";
import { SIZE_HINTS } from "./sizes";

export function MemberDialog({ member, onClose, onAdded }: { member?: Member; onClose: () => void; onAdded?: (id: string) => void }) {
  const s = useStore(), [v, setV] = useState<Omit<Member, "id">>(member ?? { name: "", relation: "Daughter", ageGroup: "Child, 4 to 12", size: "", categories: [], photo: "", isPrivate: true }), [err, setErr] = useState<{ name?: string; size?: string }>({});
  const up = (p: Partial<Member>) => { setErr({}); setV((x) => ({ ...x, ...p })); };
  function save() {
    const name = v.name.trim(), taken = s.members.some((m) => m.id !== member?.id && m.name.toLowerCase() === name.toLowerCase());
    const e = { name: !name ? "Add a name for this closet." : taken ? "Another closet already uses that name." : undefined, size: isChild(v) && !v.size.trim() ? "Add a size so KLOSET can tell what still fits." : undefined };
    if (e.name || e.size) return setErr(e);
    const row = { ...v, name, size: v.size.trim() };
    if (member) { s.patch("members", member.id, row); toast(`${name}’s profile updated`); } else { const id = s.addMember(row); toast(`${name}’s closet is ready`); onAdded?.(id); }
    onClose();
  }
  const remove = () => confirmThen({ title: `Remove ${member!.name}’s closet?`, body: "Their clothes, outfits, calendar and wishlist will be deleted. Everyone else’s closet stays as it is. This cannot be undone.", action: "Remove closet", run: () => { s.removeMember(member!.id); toast(`${member!.name}’s closet was removed`); onClose(); } });
  return (
    <Modal open onClose={onClose} title={member ? `Edit ${member.name}` : "Add a family member"} desc={member ? undefined : "They get a wardrobe of their own, separate from everyone else’s."} footer={<>{member && <Button tone="ghost" className="mr-auto" onClick={remove}>Remove</Button>}<Button tone="line" onClick={onClose}>Cancel</Button><Button onClick={save}>{member ? "Save profile" : "Create closet"}</Button></>}>
      <div className="space-y-4">
        <div className="flex items-center gap-4"><Face m={{ id: member?.id ?? "", name: v.name || "?", photo: v.photo }} className="size-16 text-[1.5rem]" /><FilePick label={v.photo ? "Change photo" : "Add a photo"} className={btn("line", "sm")} onFiles={async ([f]) => { try { up({ photo: await storePhoto(f) }); } catch { toast("That image could not be read.", { tone: "error" }); } }}>{v.photo ? "Change photo" : "Add a photo"}</FilePick>{v.photo && <Button size="sm" tone="ghost" onClick={() => up({ photo: "" })}>Use initial</Button>}</div>
        <Field label="Name" error={err.name}><Input value={v.name} onChange={(e) => up({ name: e.target.value })} placeholder="Zara" /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Relationship"><Select options={RELATIONS} value={v.relation} onChange={(e) => up({ relation: e.target.value })} /></Field><Field label="Age group"><Select options={AGE_GROUPS} value={v.ageGroup} onChange={(e) => { const ageGroup = e.target.value as AgeGroup; up({ ageGroup, isPrivate: isChild({ ageGroup }) || v.isPrivate }); }} /></Field></div>
        <Field label="Clothing size" error={err.size}><Input value={v.size} onChange={(e) => up({ size: e.target.value })} list="member-sizes" placeholder={SIZE_HINTS(v.ageGroup)[1]} /><datalist id="member-sizes">{SIZE_HINTS(v.ageGroup).map((x) => <option key={x} value={x} />)}</datalist></Field>
        <Multi label="Preferred categories" options={CATEGORIES} value={v.categories} onChange={(x) => up({ categories: x as Category[] })} />
        <Switch on={v.isPrivate} onChange={(isPrivate) => up({ isPrivate })} label="Keep this closet private" hint={isChild(v) ? "On by default for children. Their looks cannot be shared to Community while this is on." : "Looks from a private closet cannot be shared to Community."} />
      </div>
    </Modal>
  );
}
