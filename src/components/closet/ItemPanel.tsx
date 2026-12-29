"use client";
import { useRouter } from "next/navigation";
import { HandHeart, Pencil, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { daysSince, nice, pkr, plural } from "@/lib/utils";
import { isChild } from "@/lib/data/family";
import { CONDITIONS, FITS } from "@/lib/types";
import { Face, useMembers, useOwner } from "../family/members";
import { Button, Chip, Drawer, Field, IconBtn, Img, SectionHead, Select, Swatch, confirmThen, toast, useUI } from "../ui";
import { Collage } from "../outfit/Collage";
import { Heartbtn } from "./ItemTile";
import { ItemForm, type Draft } from "./ItemForm";

export function ItemPanel() {
  const id = useUI((s) => s.item), item = useStore((s) => s.items.find((i) => i.id === id)), owner = useOwner();
  const close = () => useUI.setState({ item: null });
  return <Drawer open={!!item} onClose={close} title={item?.name ?? "Item"}>{item && !owner.me && <p className="flex items-center gap-2 border-b bg-powder px-6 py-3 text-[0.88rem] font-medium"><Face m={owner} className="size-6 text-[0.7rem]" />{owner.name}’s closet</p>}{item && <Body key={item.id} id={item.id} close={close} />}</Drawer>;
}
function Body({ id, close }: { id: string; close: () => void }) {
  const s = useStore(), router = useRouter(), i = s.items.find((x) => x.id === id)!, owner = useOwner(), kids = useMembers().filter((m) => m.id !== owner.id && isChild(m));
  const [draft, setDraft] = useState<Draft | null>(null), [err, setErr] = useState("");
  const looks = s.outfits.filter((o) => o.pieces.some((p) => p.itemId === id));
  const d = daysSince(i.lastWorn), inBin = s.bin.some((b) => b.itemId === id);
  if (draft) return (
    <div className="p-6"><h2 className="mb-5 text-[1.5rem]">Edit details</h2><ItemForm v={draft} set={(p) => setDraft({ ...draft, ...p })} error={err} />
      <div className="mt-6 flex gap-2"><Button onClick={() => { if (!draft.name.trim()) return setErr("Give this piece a name."); s.patch("items", id, draft); setDraft(null); toast("Changes saved"); }}>Save changes</Button><Button tone="ghost" onClick={() => setDraft(null)}>Cancel</Button></div></div>
  );
  return (
    <div>
      <div className="dots grid h-[400px] place-items-center p-10"><Img k={i.img} alt={i.name} className="max-h-full max-w-full animate-rise object-contain drop-shadow-[0_18px_18px_rgb(73_59_53/0.18)]" /></div>
      <div className="space-y-7 p-6">
        <div>
          <div className="flex items-start justify-between gap-3"><h2 className="text-[1.65rem]">{i.name}</h2><Heartbtn on={i.fav} label="Favourite" onClick={() => s.patch("items", id, { fav: !i.fav })} className="shrink-0" /></div>
          {i.desc && <p className="mt-2 text-taupe">{i.desc}</p>}
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2.5 text-[0.92rem] [&_dt]:text-taupe">
          <dt>Category</dt><dd>{i.category}</dd><dt>Colour</dt><dd className="flex items-center gap-2"><Swatch c={i.color} />{i.color}</dd><dt>Brand</dt><dd>{i.brand || "Not set"}</dd><dt>Added</dt><dd>{nice(i.added, "d MMMM yyyy")}</dd>
          <dt>Worn</dt><dd>{plural(i.worn, "time")}{i.lastWorn && `, last ${d === 0 ? "today" : plural(d, "day") + " ago"}`}</dd>
          {i.size && <><dt>Size</dt><dd>{i.size}</dd></>}{i.from && <><dt>Handed down by</dt><dd>{i.from}</dd></>}
          {i.price > 0 && <><dt>Cost per wear</dt><dd>{i.worn ? pkr(i.price / i.worn) : "Not worn yet"} <span className="text-taupe">from {pkr(i.price)}</span></dd></>}
          <dt>Good for</dt><dd>{[...i.occasions, ...i.seasons].join(", ") || "Not set"}</dd>
        </dl>
        {i.status === "active" && <div className="flex flex-wrap gap-2">
          <Button onClick={() => { close(); router.push(`/studio?tab=build&with=${id}`); }}><Sparkles className="size-4" />Style this</Button>
          <Button tone="line" disabled={d === 0} onClick={() => { s.wear([id]); toast("Logged as worn today"); }}>{d === 0 ? "Worn today" : "Wore it today"}</Button>
          <Button tone="line" disabled={inBin} onClick={() => { s.put({ bin: [...s.bin, { itemId: id, condition: i.condition ?? "Good" }] }); toast("Added to the donate bin", { action: { label: "Open bin", run: () => { close(); router.push("/donate"); } } }); }}><HandHeart className="size-4" />{inBin ? "In donate bin" : "Donate"}</Button>
        </div>}
        {i.status === "donating" && <p className="rounded-lg bg-powder px-4 py-3 text-[0.9rem]">This piece is part of a donation. It leaves the closet once it is collected.</p>}
        {owner.child && i.status === "active" && <section className="space-y-4 rounded-xl bg-white p-4"><div><h3 className="mb-2 text-[1.05rem]">Fit</h3><div className="flex flex-wrap gap-1.5">{FITS.map((x) => <Chip key={x} on={(i.fit ?? "Currently fits") === x} onClick={() => { s.patch("items", id, { fit: x }); toast(`${i.name}: ${x.toLowerCase()}`); }}>{x}</Chip>)}</div></div><Field label="Condition"><Select options={CONDITIONS} value={i.condition ?? "Good"} onChange={(e) => s.patch("items", id, { condition: e.target.value })} /></Field>{kids.length > 0 && <div><div className="mb-2 text-[0.85rem] font-medium">Set aside for</div><div className="flex flex-wrap items-center gap-1.5">{kids.map((k) => <Chip key={k.id} on={i.passTo === k.id} onClick={() => s.patch("items", id, { passTo: i.passTo === k.id ? undefined : k.id })}>{k.name}</Chip>)}{i.passTo && kids.some((k) => k.id === i.passTo) && <Button size="sm" onClick={() => { const to = kids.find((k) => k.id === i.passTo)!; close(); s.passDown(id, owner.id, to.id); toast(`${i.name} moved to ${to.name}’s closet`); }}>Move it now</Button>}</div></div>}</section>}
        <section><SectionHead title="Collections" /><div className="flex flex-wrap gap-1.5">{s.collections.map((c) => { const on = c.itemIds.includes(id); return <Chip key={c.id} on={on} onClick={() => s.patch("collections", c.id, { itemIds: on ? c.itemIds.filter((x) => x !== id) : [...c.itemIds, id] })}>{c.name}</Chip>; })}</div></section>
        <section><SectionHead title={looks.length ? `In ${plural(looks.length, "outfit")}` : "Not in an outfit yet"} />{looks.length > 0 && <div className="grid grid-cols-3 gap-3">{looks.map((o) => <button key={o.id} type="button" className="text-left" onClick={() => { close(); router.push(`/studio?tab=build&outfit=${o.id}`); }}><Collage pieces={o.pieces} className="rounded-lg" /><span className="mt-1.5 block truncate text-[0.83rem]">{o.name}</span></button>)}</div>}</section>
        <div className="flex gap-2 border-t pt-5"><Button tone="line" size="sm" onClick={() => setDraft({ name: i.name, category: i.category, color: i.color, brand: i.brand, price: i.price, seasons: i.seasons, occasions: i.occasions, desc: i.desc, slot: i.slot, size: i.size, fit: i.fit, condition: i.condition })}><Pencil className="size-3.5" />Edit details</Button>
          <IconBtn label="Delete item" onClick={() => confirmThen({ title: `Delete ${i.name}?`, body: looks.length ? `It will also be removed from ${plural(looks.length, "saved outfit")}. This cannot be undone.` : `It will be removed from ${owner.me ? "your" : `${owner.name}’s`} closet. This cannot be undone.`, action: "Delete item", run: () => { close(); s.removeItem(id); toast("Item deleted"); } })}><Trash2 /></IconBtn></div>
      </div>
    </div>
  );
}
