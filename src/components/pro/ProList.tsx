"use client";
import Link from "next/link";
import { BadgeCheck, Search } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Pro } from "@/lib/types";
import { nice, pkr, plural, daysFrom } from "@/lib/utils";
import { parseISO } from "date-fns";
import { Avatar, Button, Chip, Empty, Img, Input, Select, Stars, toast } from "../ui";
import { Heartbtn } from "../closet/ItemTile";

export const Verified = () => <span title="Identity and portfolio checked (demo)" className="inline-flex items-center gap-1 text-[0.83rem]"><BadgeCheck className="size-4 fill-blue text-white" />Verified</span>;
export const from = (p: Pro) => Math.min(...p.services.filter((s) => s.active).map((s) => s.price), Infinity);
export function nextOpen(p: Pro) { for (let i = 1; i < 15; i++) { const d = daysFrom(i); if (p.days.includes(parseISO(d).getDay())) return d; } return null; }
export function useFavPro(id: string) {
  const { profile, put } = useStore(), on = profile.prosFav.includes(id);
  return [on, () => { put({ profile: { ...profile, prosFav: on ? profile.prosFav.filter((x) => x !== id) : [...profile.prosFav, id] } }); toast(on ? "Removed from favourites" : "Saved to your favourites"); }] as const;
}
function Row({ p }: { p: Pro }) {
  const [fav, flip] = useFavPro(p.id), href = `/${p.kind}s/${p.id}`, open = nextOpen(p);
  return (
    <article className="group grid gap-x-8 gap-y-5 border-b py-8 first:pt-0 lg:grid-cols-[330px_1fr]">
      <div className="flex flex-col">
        <div className="flex items-start gap-4"><Avatar k={p.photo} name={p.name} className="size-16" /><div className="min-w-0 flex-1"><h2 className="text-[1.3rem]"><Link href={href} className="hover:underline hover:decoration-blue hover:underline-offset-4">{p.studio ?? p.name}</Link></h2><p className="text-[0.88rem] text-taupe">{p.studio ? `${p.name}, ` : ""}{p.city}</p></div><Heartbtn on={fav} onClick={flip} label={`Save ${p.name}`} className="-mt-1" /></div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1"><Stars n={p.rating} count={p.reviewCount} />{p.verified && <Verified />}</div>
        <p className="mt-3 line-clamp-3 text-[0.92rem]">{p.bio}</p><p className="mt-2 text-[0.87rem] text-taupe">{p.specialties.join(", ")}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5"><div className="text-[0.87rem] text-taupe">From <span className="text-[1rem] font-semibold text-ink">{pkr(from(p))}</span><br />{p.turnaround ? `Usually ${p.turnaround}` : open ? `Next opening ${nice(open, "EEE d MMM")}` : "Fully booked"}</div><Link href={href}><Button tabIndex={-1} tone="line">View {p.kind === "stylist" ? "profile" : "studio"}</Button></Link></div>
      </div>
      <Link href={href} aria-label={`Open ${p.name}’s portfolio`} className="grid h-60 grid-cols-[1.4fr_1fr_1fr] gap-2 overflow-hidden rounded-xl lg:h-[270px]">{p.portfolio.slice(0, 3).map((k) => <Img key={k} k={k} className="size-full min-w-0 object-cover transition duration-700 ease-soft group-hover:scale-[1.02]" />)}</Link>
    </article>
  );
}
export function ProList({ kind }: { kind: Pro["kind"] }) {
  const pros = useStore((s) => s.pros).filter((p) => p.kind === kind), [q, setQ] = useState(""), [sp, setSp] = useState("All"), [city, setCity] = useState("Any city"), [sort, setSort] = useState("Top rated"), [ver, setVer] = useState(false);
  const specs = ["All", ...new Set(pros.flatMap((p) => p.specialties))], cities = ["Any city", ...new Set(pros.map((p) => p.city.split(",")[0]))];
  const list = pros.filter((p) => (sp === "All" || p.specialties.includes(sp)) && (city === "Any city" || p.city.startsWith(city)) && (!ver || p.verified) && (!q || `${p.name} ${p.studio} ${p.city} ${p.aesthetic} ${p.specialties}`.toLowerCase().includes(q.toLowerCase().trim()))).sort((a, b) => sort === "Top rated" ? b.rating - a.rating : sort === "Lowest price" ? from(a) - from(b) : b.years - a.years);
  return (
    <>
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">{specs.map((x) => <Chip key={x} on={sp === x} onClick={() => setSp(x)}>{x}</Chip>)}</div>
      <div className="mb-9 flex flex-wrap items-center gap-2"><div className="relative min-w-52 flex-1 sm:max-w-xs"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-taupe" /><Input aria-label={`Search ${kind}s`} className="h-10 !pl-9" placeholder={`Search ${kind}s`} value={q} onChange={(e) => setQ(e.target.value)} /></div><Select aria-label="City" className="h-10 !w-auto !py-0" options={cities} value={city} onChange={(e) => setCity(e.target.value)} /><Select aria-label="Sort" className="h-10 !w-auto !py-0" options={["Top rated", "Lowest price", "Most experienced"]} value={sort} onChange={(e) => setSort(e.target.value)} /><Chip on={ver} onClick={() => setVer(!ver)} className="h-10">Verified only</Chip><span className="ml-auto text-[0.87rem] text-taupe">{plural(list.length, kind)}</span></div>
      {list.length ? list.map((p) => <Row key={p.id} p={p} />) : <Empty title={`No ${kind}s match`} body="Try another city or speciality."><Button tone="line" onClick={() => { setQ(""); setSp("All"); setCity("Any city"); setVer(false); }}>Clear filters</Button></Empty>}
    </>
  );
}
