"use client";
import { ChevronRight, FolderPlus, Grid2x2, List, Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Hanger, Button, Chip, Empty, IconBtn, Img, Input, Modal, Field, PageHead, Segmented, Select, Swatch, Tabs, btn, confirmThen, toast, useParam, useUI } from "@/components/ui";
import { useOwner } from "@/components/family/members";
import { ItemTile, Rail } from "@/components/closet/ItemTile";
import { owned, useStore } from "@/lib/store";
import { CATEGORIES, FITS, OCCASIONS, SEASONS, type Collection, type Item } from "@/lib/types";
import { cn, daysSince, nice, pkr, plural, uid } from "@/lib/utils";

const SORTS: Record<string, (a: Item, b: Item) => number> = {
  "Recently added": (a, b) => b.added.localeCompare(a.added), "Most worn": (a, b) => b.worn - a.worn, "Least worn": (a, b) => a.worn - b.worn, "Longest unworn": (a, b) => daysSince(b.lastWorn) - daysSince(a.lastWorn), "Name A to Z": (a, b) => a.name.localeCompare(b.name), "Price, high to low": (a, b) => b.price - a.price,
};
export default function Closet() {
  const all = useStore((s) => s.items), collections = useStore((s) => s.collections), items = useMemo(() => owned(all), [all]);
  const [tab, setTab] = useParam("tab", "all"), owner = useOwner();
  return (
    <>
      <PageHead title={owner.me ? "My Closet" : `${owner.name}’s Closet`} sub={`${plural(items.length, "piece")}, ${items.filter((i) => i.fav).length} favourites. ${owner.me ? "Private to you." : `${owner.size ? `Wears size ${owner.size}. ` : ""}${owner.isPrivate ? "Private to your family." : "Only used by your family."}`}`}>{owner.child && <Link href={`/family?tab=kids&child=${owner.id}`} className={btn("line")}>Sizes and hand-me-downs</Link>}<Button onClick={() => useUI.setState({ adding: true })}><Plus className="size-4" />Add clothes</Button></PageHead>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "all", label: "Everything", n: items.length }, { id: "fav", label: "Favourites", n: items.filter((i) => i.fav).length }, { id: "new", label: "Recently added" }, { id: "collections", label: "Collections", n: collections.length }]} />
      {tab === "collections" ? <Collections /> : <Gallery key={tab} items={tab === "fav" ? items.filter((i) => i.fav) : tab === "new" ? [...items].sort(SORTS["Recently added"]).slice(0, 18) : items} fav={tab === "fav"} />}
    </>
  );
}
function Gallery({ items, fav }: { items: Item[]; fav: boolean }) {
  const [cat, setCat] = useState("All"), [q, setQ] = useState(""), [view, setView] = useState<"grid" | "rail" | "list">("grid"), [sort, setSort] = useState("Recently added"), [open, setOpen] = useState(false);
  const [colors, setColors] = useState<string[]>([]), [seasons, setSeasons] = useState<string[]>([]), [occ, setOcc] = useState<string[]>([]), [sizes, setSizes] = useState<string[]>([]), [fit, setFit] = useState("Any fit"), owner = useOwner();
  const flip = (l: string[], set: (x: string[]) => void, v: string) => set(l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);
  const active = colors.length + seasons.length + occ.length + sizes.length;
  const clear = () => { setColors([]); setSeasons([]); setOcc([]); setSizes([]); setFit("Any fit"); setQ(""); setCat("All"); };
  const shown = items.filter((i) => (cat === "All" || i.category === cat) && (!q || `${i.name} ${i.brand} ${i.color} ${i.category}`.toLowerCase().includes(q.toLowerCase().trim())) && (!colors.length || colors.includes(i.color)) && (!seasons.length || i.seasons.some((s) => seasons.includes(s))) && (!occ.length || i.occasions.some((o) => occ.includes(o))) && (!sizes.length || sizes.includes(i.size ?? "")) && (fit === "Any fit" || (i.fit ?? "Currently fits") === fit)).sort(SORTS[sort]);
  if (!items.length) return fav ? <Empty title="No favourites yet" body="Tap the heart on any piece and it will wait for you here." /> : <Empty title="An empty rail" body="Add your first photo and KLOSET will start organising your wardrobe."><Button onClick={() => useUI.setState({ adding: true })}>Add clothes</Button></Empty>;
  return (
    <div className="lg:grid lg:grid-cols-[172px_1fr] lg:gap-10">
      <div className="no-scrollbar -mx-4 mb-5 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-2 lg:mx-0 lg:block lg:self-start lg:px-0">
        {["All", ...[...CATEGORIES].filter((c) => c !== "One-pieces" || owner.child || items.some((i) => i.category === c)).sort((a, b) => +owner.categories.includes(b) - +owner.categories.includes(a))].map((c) => { const n = c === "All" ? items.length : items.filter((i) => i.category === c).length; return <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn("flex h-9 items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 text-[0.9rem] transition hover:bg-oat/40 lg:w-full", cat === c && "bg-powder font-semibold hover:bg-powder", !n && "text-taupe/70")}>{c}<span className="text-[0.8rem] font-normal text-taupe">{n}</span></button>; })}
      </div>
      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <div className="relative min-w-44 flex-1 sm:max-w-xs"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-taupe" /><Input aria-label="Search your closet" className="h-10 !pl-9" placeholder="Search your closet" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Button tone={open || active ? "soft" : "line"} aria-expanded={open} onClick={() => setOpen(!open)}><SlidersHorizontal className="size-4" />Filters{active > 0 && ` (${active})`}</Button>
          <Select aria-label="Sort by" className="h-10 !w-auto !py-0" options={Object.keys(SORTS)} value={sort} onChange={(e) => setSort(e.target.value)} />
          <div className="ml-auto"><Segmented label="View" value={view} onChange={setView} options={[{ id: "grid", label: <Grid2x2 />, title: "Grid view" }, { id: "rail", label: <Hanger className="!w-5" />, title: "Rail view" }, { id: "list", label: <List />, title: "List view" }]} /></div>
        </div>
        {owner.child && <div className="no-scrollbar -mt-2 mb-6 flex gap-1.5 overflow-x-auto" role="group" aria-label="Fit">{["Any fit", ...FITS].map((x) => <Chip key={x} on={fit === x} onClick={() => setFit(x)}>{x}{x !== "Any fit" && <span className="text-taupe">{items.filter((i) => (i.fit ?? "Currently fits") === x).length}</span>}</Chip>)}</div>}
        {open && <div className="mb-6 animate-fade space-y-4 border-y py-5">
          {([["Colour", [...new Set(items.map((i) => i.color))].sort(), colors, setColors], ["Season", SEASONS, seasons, setSeasons], ["Occasion", OCCASIONS, occ, setOcc], ...(items.some((i) => i.size) ? [["Size", [...new Set(items.map((i) => i.size ?? "").filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })), sizes, setSizes]] : [])] as [string, readonly string[], string[], (x: string[]) => void][]).map(([l, o, v, set]) => <div key={l} className="flex flex-col gap-2 sm:flex-row"><span className="w-24 shrink-0 pt-1 text-[0.87rem] text-taupe">{l}</span><div className="flex flex-wrap gap-1.5">{o.map((x) => <Chip key={x} on={v.includes(x)} onClick={() => flip(v, set, x)}>{l === "Colour" && <Swatch c={x} />}{x}</Chip>)}</div></div>)}
        </div>}
        {(active > 0 || q || cat !== "All" || fit !== "Any fit") && <div className="mb-5 flex items-center gap-3 text-[0.9rem]" aria-live="polite">{plural(shown.length, "match", "matches")}<button type="button" onClick={clear} className="flex items-center gap-1 text-taupe underline underline-offset-4 hover:text-ink"><X className="size-3.5" />Clear all</button></div>}
        {!shown.length ? <Empty title="Nothing on this rail" body="No pieces match those filters. Loosen one and try again."><Button tone="line" onClick={clear}>Clear filters</Button></Empty>
          : view === "grid" ? <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">{shown.map((i) => <ItemTile key={i.id} item={i} />)}</div>
          : view === "rail" ? <Rail items={shown} />
          : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[0.9rem]"><thead className="border-b text-[0.83rem] text-taupe [&_th]:pb-2.5 [&_th]:font-normal"><tr><th>Piece</th><th>Category</th><th>Colour</th><th className="text-right">Worn</th><th className="text-right">Last worn</th><th className="text-right">Cost per wear</th></tr></thead><tbody>{shown.map((i) => <tr key={i.id} onClick={() => useUI.setState({ item: i.id })} className="cursor-pointer border-b transition hover:bg-white [&_td]:py-2"><td><button type="button" className="flex items-center gap-3 text-left"><Img k={i.img} className="size-12 rounded-md bg-white object-contain p-1" /><span><span className="block font-medium">{i.name}</span><span className="text-taupe">{i.brand}</span></span></button></td><td>{i.category}</td><td><span className="flex items-center gap-2"><Swatch c={i.color} />{i.color}</span></td><td className="text-right tabular-nums">{i.worn}</td><td className="text-right tabular-nums">{i.lastWorn ? nice(i.lastWorn) : "Never"}</td><td className="text-right tabular-nums">{i.worn && i.price ? pkr(i.price / i.worn) : "–"}</td></tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
function Collections() {
  const s = useStore(), [open, setOpen] = useState<string | null>(null), [edit, setEdit] = useState<Collection | null>(null), [name, setName] = useState(""), [pick, setPick] = useState(false);
  const items = owned(s.items), c = s.collections.find((x) => x.id === open);
  const start = (x?: Collection) => { setEdit(x ?? { id: "", name: "", itemIds: [] }); setName(x?.name ?? ""); };
  const dialog = <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Rename collection" : "New collection"} footer={<Button disabled={!name.trim()} onClick={() => { if (edit!.id) s.patch("collections", edit!.id, { name: name.trim() }); else { const id = uid("c"); s.add("collections", { id, name: name.trim(), itemIds: [] }); setOpen(id); setPick(true); } setEdit(null); toast(edit!.id ? "Collection renamed" : "Collection created"); }}>{edit?.id ? "Save name" : "Create collection"}</Button>}><Field label="Collection name"><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Winter essentials" /></Field></Modal>;
  if (c) return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2"><button type="button" onClick={() => setOpen(null)} className="text-taupe hover:text-ink">Collections</button><ChevronRight className="size-4 text-taupe" /><h2 className="mr-auto text-[1.3rem]">{c.name}</h2><Button tone="line" onClick={() => setPick(true)}><Plus className="size-4" />Add pieces</Button><IconBtn label="Rename collection" onClick={() => start(c)}><Pencil /></IconBtn><IconBtn label="Delete collection" onClick={() => confirmThen({ title: `Delete ${c.name}?`, body: "The clothes stay in your closet. Only the grouping is removed.", action: "Delete collection", run: () => { setOpen(null); s.remove("collections", c.id); toast("Collection deleted"); } })}><Trash2 /></IconBtn></div>
      {c.itemIds.some((id) => items.some((i) => i.id === id)) ? <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">{items.filter((i) => c.itemIds.includes(i.id)).map((i) => <ItemTile key={i.id} item={i} />)}</div> : <Empty title="Nothing here yet" body="Pick the pieces that belong together."><Button onClick={() => setPick(true)}>Add pieces</Button></Empty>}
      <Modal wide open={pick} onClose={() => setPick(false)} title={`Add to ${c.name}`} footer={<Button onClick={() => setPick(false)}>Done</Button>}><div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">{items.map((i) => { const on = c.itemIds.includes(i.id); return <button key={i.id} type="button" aria-pressed={on} onClick={() => s.patch("collections", c.id, { itemIds: on ? c.itemIds.filter((x) => x !== i.id) : [...c.itemIds, i.id] })} className={cn("rounded-lg border-2 bg-white p-2 text-left text-[0.78rem] transition", on ? "border-blue bg-powder" : "border-transparent")}><Img k={i.img} alt={i.name} className="aspect-square w-full object-contain" /><span className="mt-1 block truncate">{i.name}</span></button>; })}</div></Modal>{dialog}
    </>
  );
  return (
    <>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
        {s.collections.map((x) => { const got = items.filter((i) => x.itemIds.includes(i.id)); return <button key={x.id} type="button" onClick={() => setOpen(x.id)} className="group text-left"><div className="grid h-52 grid-cols-4 items-center gap-1 overflow-hidden rounded-xl bg-white px-4">{got.slice(0, 4).map((i, k) => <Img key={i.id} k={i.img} className="h-40 w-full object-contain transition duration-500 ease-soft group-hover:-translate-y-1" style={{ transitionDelay: `${k * 40}ms` }} />)}</div><div className="mt-3 flex items-baseline justify-between"><span className="font-semibold">{x.name}</span><span className="text-[0.87rem] text-taupe">{plural(got.length, "piece")}</span></div></button>; })}
        <button type="button" onClick={() => start()} className="flex h-52 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-oat text-taupe transition hover:border-blue hover:text-ink"><FolderPlus className="size-6" strokeWidth={1.4} />New collection</button>
      </div>{dialog}
    </>
  );
}
