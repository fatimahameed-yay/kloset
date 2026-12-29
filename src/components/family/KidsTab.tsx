"use client";
import { useRouter } from "next/navigation";
import { ArrowRight, HandHeart, Package, PackageOpen } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ageRank, isChild } from "@/lib/data/family";
import { closetOf, useStore } from "@/lib/store";
import { currentSeason } from "@/lib/styling";
import { FITS, type Fit, type Item, type Member } from "@/lib/types";
import { plural } from "@/lib/utils";
import { Button, Empty, Field, Img, Info, Input, SectionHead, Segmented, Select, toast, useParam, useUI } from "../ui";
import { Face, useMembers, useSwitch } from "./members";
import { SIZE_HINTS, fitCheck } from "./sizes";

export function KidsTab({ onAdd }: { onAdd: () => void }) {
  const kids = useMembers().filter(isChild), [id, setId] = useParam("child", ""), m = kids.find((k) => k.id === id) ?? kids.find((k) => k.id === "zara") ?? kids[0];
  if (!m) return <Empty title="No children’s closets yet" body="Add a child to track sizes, outgrown clothes and hand-me-downs."><Button onClick={onAdd}>Add a child</Button></Empty>;
  return <><div className="mb-8"><Segmented label="Child" value={m.id} onChange={setId} options={kids.map((k) => ({ id: k.id, label: <><Face m={k} className="size-5 text-[0.68rem]" />{k.name}</> }))} /></div><Child key={m.id} m={m} kids={kids} /></>;
}
function Child({ m, kids }: { m: Member; kids: Member[] }) {
  const s = useStore(), router = useRouter(), sw = useSwitch(), w = closetOf(s, m.id), items = w.items.filter((i) => i.status === "active"), season = currentSeason(), [size, setSize] = useState(m.size);
  const of = (f: Fit) => items.filter((i) => (i.fit ?? "Currently fits") === f), small = of("Too small"), large = of("Too large"), stored = of("Store for later"), fits = of("Currently fits");
  const check = fitCheck(m, items), pack = fits.filter((i) => !i.seasons.includes(season)), back = stored.filter((i) => i.seasons.includes(season));
  const younger = kids.filter((k) => k.id !== m.id && ageRank(k) <= ageRank(m)), coming = kids.filter((k) => k.id !== m.id).flatMap((k) => closetOf(s, k.id).items.filter((i) => i.passTo === m.id && i.status === "active").map((i) => ({ i, k }))), wore = items.filter((i) => i.from);
  const patch = (ids: string[], p: Partial<Item>) => s.inCloset(m.id, (x) => ({ items: x.items.map((i) => (ids.includes(i.id) ? { ...i, ...p } : i)) }));
  const open = (i: Item, who = m.id) => { sw(who, true); useUI.setState({ item: i.id }); };
  const donate = (i: Item) => { s.inCloset(m.id, (x) => ({ bin: x.bin.some((b) => b.itemId === i.id) ? x.bin : [...x.bin, { itemId: i.id, condition: i.condition ?? "Good" }] })); toast(`${i.name} is in ${m.name}’s donate bin`, { action: { label: "Open bin", run: () => { sw(m.id, true); router.push("/donate"); } } }); };
  const pass = (i: Item, from: Member, to: Member) => { s.passDown(i.id, from.id, to.id); toast(`${i.name} moved to ${to.name}’s closet`); };
  const row = (i: Item, actions?: ReactNode, note?: string) => (
    <li key={i.id} data-testid={`kid-${i.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b py-3">
      <button type="button" onClick={() => open(i)} className="flex min-w-52 flex-1 items-center gap-4 text-left"><Img k={i.img} alt="" className="size-16 shrink-0 rounded-lg bg-white object-contain p-1.5" /><span className="min-w-0"><span className="block truncate font-medium">{i.name}</span><span className="block text-[0.85rem] text-taupe">{[i.size && `Size ${i.size}`, i.condition, note].filter(Boolean).join(", ")}</span></span></button>
      <div className="flex flex-wrap items-center gap-2">{actions}<Select aria-label={`Fit of ${i.name}`} className="h-8 !w-[148px] !py-0 text-[0.8rem]" options={FITS} value={i.fit ?? "Currently fits"} onChange={(e) => { patch([i.id], { fit: e.target.value as Fit }); toast(`${i.name}: ${e.target.value.toLowerCase()}`); }} /></div>
    </li>
  );
  const donateBtn = (i: Item) => { const on = w.bin.some((b) => b.itemId === i.id); return <Button size="sm" tone="line" disabled={on} onClick={() => donate(i)}><HandHeart className="size-3.5" />{on ? "In donate bin" : "Donate"}</Button>; };
  const passBtns = (i: Item) => younger.map((k) => <Button key={k.id} size="sm" tone={i.passTo === k.id ? "primary" : "soft"} onClick={() => pass(i, m, k)}>Pass to {k.name}</Button>);
  return (
    <div className="space-y-14">
      <section className="grid gap-8 rounded-2xl bg-powder p-6 md:grid-cols-[1fr_1.4fr] md:p-8">
        <form onSubmit={(e) => { e.preventDefault(); const next = size.trim(); if (!next) return toast("Enter a size first.", { tone: "error" }); s.patch("members", m.id, { size: next }); toast(`${m.name} is now size ${next}`); }}><h2 className="text-[1.5rem]">{m.name} wears {m.size || "no size yet"}</h2><p className="mt-1 text-[0.92rem]">Update this after a growth spurt and KLOSET compares it with every label.</p><div className="mt-4 flex items-end gap-2"><Field label="Size now" className="w-32"><Input value={size} onChange={(e) => setSize(e.target.value)} list="kid-sizes" /><datalist id="kid-sizes">{SIZE_HINTS(m.ageGroup).map((x) => <option key={x} value={x} />)}</datalist></Field><Button type="submit" tone="dark" disabled={size.trim() === m.size}>Update size</Button></div></form>
        <div className="self-center"><dl className="grid grid-cols-2 gap-5 sm:grid-cols-4 [&_dd]:font-display [&_dd]:text-[2rem] [&_dd]:font-bold [&_dd]:tracking-tight [&_dt]:text-[0.88rem]"><div><dt>Fits now</dt><dd>{fits.length}</dd></div><div><dt>Too small</dt><dd>{small.length}</dd></div><div><dt>Too large</dt><dd>{large.length}</dd></div><div><dt>Stored</dt><dd>{stored.length}</dd></div></dl>
          {check.length > 0 && <div className="mt-6 rounded-xl bg-white p-4" data-testid="fit-check"><p className="text-[0.92rem]"><b className="font-semibold">{plural(check.length, "label")} no longer {check.length === 1 ? "matches" : "match"} size {m.size}:</b> {check.slice(0, 4).map((c) => `${c.item.name} (${c.item.size}, ${c.fit.toLowerCase()})`).join("; ")}{check.length > 4 && ` and ${check.length - 4} more`}.</p><Button size="sm" className="mt-3" onClick={() => { check.forEach((c) => patch([c.item.id], { fit: c.fit })); toast(`${plural(check.length, "piece")} updated`); }}>Update {plural(check.length, "piece")}</Button></div>}</div>
      </section>
      <section><SectionHead title="Outgrown">{younger.length > 0 && small.length > 0 && <span className="text-[0.88rem] text-taupe">Could go to {younger.map((k) => k.name).join(" or ")}</span>}</SectionHead>{small.length ? <ul>{small.map((i) => row(i, <>{passBtns(i)}<Button size="sm" tone="line" onClick={() => { patch([i.id], { fit: "Store for later" }); toast(`${i.name} is in storage`); }}><Package className="size-3.5" />Store</Button>{donateBtn(i)}</>, i.passTo ? `set aside for ${kids.find((k) => k.id === i.passTo)?.name}` : undefined))}</ul> : <p className="text-taupe">Nothing is marked too small. Change a piece’s fit and it moves here.</p>}</section>
      <section><SectionHead title="Hand-me-downs" />
        {coming.length + wore.length ? <ul>{coming.map(({ i, k }) => <li key={i.id} className="flex flex-wrap items-center gap-4 border-b py-3"><button type="button" onClick={() => open(i, k.id)} className="flex min-w-52 flex-1 items-center gap-4 text-left"><Img k={i.img} alt="" className="size-16 rounded-lg bg-white object-contain p-1.5" /><span><span className="block font-medium">{i.name}</span><span className="flex items-center gap-1.5 text-[0.85rem] text-taupe">{k.name}<ArrowRight className="size-3" />{m.name}{i.size && `, size ${i.size}`}, set aside</span></span></button><Button size="sm" onClick={() => pass(i, k, m)}>Move to {m.name} now</Button></li>)}{wore.map((i) => row(i, undefined, `from ${i.from}`))}</ul> : <p className="text-taupe">{kids.length > 1 ? `Set a piece aside for ${m.name} from another child’s closet and it will wait here.` : "Add a second child to pass clothes between closets."}</p>}</section>
      <section><SectionHead title={`${season} check`} /><p className="-mt-2 mb-3 text-taupe">{back.length + pack.length ? `Bring out what suits ${season.toLowerCase()} and pack away what does not.` : `Everything in reach suits ${season.toLowerCase()}.`}</p><ul>{back.map((i) => row(i, <Button size="sm" onClick={() => { patch([i.id], { fit: "Currently fits" }); toast(`${i.name} is back in rotation`); }}><PackageOpen className="size-3.5" />Bring out</Button>, i.seasons.join(", ")))}{pack.map((i) => row(i, <Button size="sm" tone="soft" onClick={() => { patch([i.id], { fit: "Store for later" }); toast(`${i.name} is in storage`); }}><Package className="size-3.5" />Store for later</Button>, i.seasons.join(", ")))}</ul></section>
      <div className="grid gap-x-12 gap-y-14 xl:grid-cols-2">
        <section><SectionHead title="To grow into" />{large.length ? <ul>{large.map((i) => row(i))}</ul> : <p className="text-taupe">No larger sizes waiting.</p>}</section>
        <section><SectionHead title="In storage" />{stored.length ? <ul>{stored.map((i) => row(i, donateBtn(i)))}</ul> : <p className="text-taupe">Nothing packed away.</p>}</section>
      </div>
      <Info>Labels vary between brands, so size checks are a prompt to try things on, not a rule.</Info>
    </div>
  );
}
