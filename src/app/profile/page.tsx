"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Area, Avatar, Button, Empty, Field, FilePick, Input, Multi, PageHead, SectionHead, Select, Swatch, Switch, Tabs, btn, confirmThen, toast, useParam } from "@/components/ui";
import { RoleSwitch } from "@/components/dash/RoleSwitch";
import { Collage } from "@/components/outfit/Collage";
import { ProductTile } from "@/components/shop/ProductTile";
import { LookGrid } from "@/components/wedding/parts";
import { useMe } from "@/components/shell/Shell";
import { BRANDS } from "@/lib/data/shop";
import { storePhoto } from "@/lib/media";
import { owned, useStore } from "@/lib/store";
import type { Profile } from "@/lib/types";
import { COLORS, plural } from "@/lib/utils";

const STYLES = ["Minimalist", "Modern modest", "Tailored", "Streetwear", "Classic", "Romantic", "Festive", "Vintage"];
const SIZES: Record<string, string[]> = { Tops: ["XS", "S", "M", "L", "XL", "XXL"], Bottoms: ["6", "8", "10", "12", "14", "16"], Dresses: ["XS", "S", "M", "L", "XL"], Shoes: ["36", "37", "38", "39", "40", "41"] };
export default function ProfilePage() {
  const role = useStore((s) => s.role), me = useMe(), [tab, setTab] = useParam("tab", role === "customer" ? "me" : "role");
  const tabs = role === "customer" ? [{ id: "me", label: "Profile" }, { id: "saved", label: "Saved" }, { id: "privacy", label: "Privacy and sharing" }, { id: "account", label: "Account" }, { id: "role", label: "Demo role" }] : [{ id: "role", label: "Demo role" }, { id: "account", label: "Account" }];
  const at = tabs.some((t) => t.id === tab) ? tab : "role";
  return <><PageHead title="Profile and settings" sub={role === "customer" ? undefined : `Signed in to the demo as ${me.name}`} /><Tabs tabs={tabs} value={at} onChange={setTab} />{at === "me" ? <Me /> : at === "saved" ? <Saved /> : at === "privacy" ? <Privacy /> : at === "account" ? <Account /> : <RoleSwitch />}</>;
}
function Me() {
  const s = useStore(), p = s.profile, [ed, setEd] = useState<Profile | null>(null), [err, setErr] = useState("");
  const up = (x: Partial<Profile>) => setEd({ ...ed!, ...x });
  if (ed) return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-5"><Avatar k={ed.photo} name={ed.name} className="size-24" /><FilePick label="Change profile photo" className={btn("line")} onFiles={async ([f]) => { try { const photo = await storePhoto(f); setEd((x) => x && { ...x, photo }); } catch { toast("That image could not be read.", { tone: "error" }); } }}>Change photo</FilePick></div>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Name" error={err}><Input value={ed.name} onChange={(e) => { setErr(""); up({ name: e.target.value }); }} /></Field><Field label="Location"><Input value={ed.city} onChange={(e) => up({ city: e.target.value })} /></Field></div><Field label="Bio"><Area value={ed.bio} onChange={(e) => up({ bio: e.target.value })} /></Field>
      <Multi label="Preferred styles" options={STYLES} value={ed.styles} onChange={(styles) => up({ styles })} /><Multi label="Favourite colours" options={Object.keys(COLORS)} value={ed.colors} onChange={(colors) => up({ colors })} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{Object.entries(SIZES).map(([k, o]) => <Field key={k} label={k}><Select options={o} value={ed.sizes[k]} onChange={(e) => up({ sizes: { ...ed.sizes, [k]: e.target.value } })} /></Field>)}</div>
      <Multi label="Favourite brands" options={BRANDS.map((b) => b.name)} value={ed.brands.map((id) => BRANDS.find((b) => b.id === id)!.name)} onChange={(n) => up({ brands: n.map((x) => BRANDS.find((b) => b.name === x)!.id) })} />
      <div className="flex gap-2"><Button onClick={() => { if (!ed.name.trim()) return setErr("Your name cannot be empty."); s.put({ profile: { ...ed, name: ed.name.trim() } }); setEd(null); toast("Profile updated"); }}>Save profile</Button><Button tone="ghost" onClick={() => setEd(null)}>Cancel</Button></div>
    </div>
  );
  return (
    <div className="grid gap-12 lg:grid-cols-[320px_1fr]">
      <div><Avatar k={p.photo} name={p.name} className="h-[380px] w-full rounded-2xl" /><h2 className="mt-5 text-[1.7rem]">{p.name}</h2><p className="text-taupe">{p.city}</p><p className="mt-3">{p.bio}</p><Button className="mt-5" tone="line" onClick={() => setEd(p)}>Edit profile</Button></div>
      <div className="space-y-10"><dl className="grid grid-cols-2 gap-6 sm:grid-cols-4 [&_dd]:font-display [&_dd]:text-[2rem] [&_dd]:font-semibold [&_dd]:tracking-tight [&_dt]:text-taupe"><div><dt>Pieces</dt><dd>{owned(s.items).length}</dd></div><div><dt>Saved looks</dt><dd>{s.outfits.length}</dd></div><div><dt>Wishlist</dt><dd>{s.wishlist.length}</dd></div><div><dt>Following</dt><dd>{s.follows.length}</dd></div></dl>
        <dl className="[&>div]:grid [&>div]:gap-2 [&>div]:border-b [&>div]:py-5 sm:[&>div]:grid-cols-[170px_1fr] [&_dt]:text-taupe"><div><dt>Preferred styles</dt><dd>{p.styles.join(", ") || "Not set"}</dd></div><div><dt>Favourite colours</dt><dd className="flex flex-wrap gap-4">{p.colors.map((c) => <span key={c} className="flex items-center gap-2"><Swatch c={c} />{c}</span>)}</dd></div><div><dt>Sizes</dt><dd className="flex flex-wrap gap-x-6 gap-y-1">{Object.entries(p.sizes).map(([k, v]) => <span key={k}>{k} <b className="font-semibold">{v}</b></span>)}</dd></div><div><dt>Favourite brands</dt><dd className="flex flex-wrap gap-x-4">{p.brands.map((b) => <Link key={b} href={`/shop/brand/${b}`} className="underline decoration-blue decoration-2 underline-offset-4">{BRANDS.find((x) => x.id === b)?.name}</Link>)}</dd></div><div><dt>Favourite professionals</dt><dd className="flex flex-wrap gap-4">{p.prosFav.map((id) => { const x = s.pros.find((q) => q.id === id); return x && <Link key={id} href={`/${x.kind}s/${id}`} className="flex items-center gap-2 hover:underline"><Avatar k={x.photo} name={x.name} className="size-7" />{x.studio ?? x.name}</Link>; })}{!p.prosFav.length && "None yet"}</dd></div></dl></div>
    </div>
  );
}
function Saved() {
  const s = useStore(), wish = s.products.filter((p) => s.wishlist.includes(p.id));
  return <div className="space-y-12"><section><SectionHead title="Saved outfits"><Link href="/studio?tab=saved" className="text-[0.9rem] text-taupe hover:underline">Open studio</Link></SectionHead>{s.outfits.length ? <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">{s.outfits.slice(0, 12).map((o) => <Link key={o.id} href={`/studio?outfit=${o.id}`}><Collage pieces={o.pieces} className="rounded-xl" /><span className="mt-1.5 block truncate text-[0.87rem]">{o.name}</span></Link>)}</div> : <Empty title="No outfits yet" body="Build your first one in the Styling Studio." />}</section><section><SectionHead title="Wishlist"><Link href="/shop?tab=wishlist" className="text-[0.9rem] text-taupe hover:underline">Open shop</Link></SectionHead>{wish.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{wish.map((p) => <ProductTile key={p.id} p={p} />)}</div> : <Empty title="Nothing on your wishlist" body="Save products while you decide." />}</section>{s.saves.length > 0 && <section ><SectionHead title="From The Wedding Edit"><Link href="/wedding/mine" className="text-[0.9rem] text-taupe hover:underline">Organise by event</Link></SectionHead><LookGrid wide looks={s.looks.filter((l) => s.saves.some((v) => v.id === l.id))} /></section>}</div>;
}
function Privacy() {
  const s = useStore(), x = s.settings, set = (p: Partial<typeof x>) => { s.put({ settings: { ...x, ...p } }); toast("Privacy setting saved"); };
  return <div className="max-w-2xl divide-y divide-oat"><Switch on={x.privateWardrobe} onChange={(v) => set({ privateWardrobe: v })} label="Private wardrobe" hint="Only you can browse your closet. On by default." /><Switch on={x.shareOutfits} onChange={(v) => set({ shareOutfits: v })} label="Let me share looks to Community" hint="Only the looks you choose are visible, never the whole closet." /><Switch on={x.stylistAccess} onChange={(v) => set({ stylistAccess: v })} label="Stylists I book can see my closet" hint="Access lasts until the booking is completed." /><Switch on={x.tailorAccess} onChange={(v) => set({ tailorAccess: v })} label="Tailors can see garments I send them" hint="Limited to the pieces in your request." /><div className="flex items-center justify-between gap-6 py-4"><div><div className="font-medium">Profile visibility</div><p className="text-[0.87rem] text-taupe">Who can open your Community profile.</p></div><Select aria-label="Profile visibility" className="!w-40" options={["Only me", "Followers", "Everyone"]} value={x.visibility} onChange={(e) => set({ visibility: e.target.value as typeof x.visibility })} /></div>
    <section className="py-6"><SectionHead title="Shared access" />{s.settings.stylistAccess ? s.bookings.filter((b) => b.client === "Alina Qureshi" && ["Confirmed", "Pending"].includes(b.status)).map((b) => { const p = s.pros.find((q) => q.id === b.proId)!; return <div key={b.id} className="flex items-center gap-3 py-2"><Avatar k={p.photo} name={p.name} /><span className="flex-1">{p.name}<span className="block text-[0.85rem] text-taupe">Until your {b.serviceName.toLowerCase()} is complete</span></span></div>; }) : <p className="text-taupe">No one else can see your closet.</p>}</section></div>;
}
function Account() {
  const s = useStore(), router = useRouter(), x = s.settings, set = (p: Partial<typeof x>) => s.put({ settings: { ...x, ...p } });
  const save = () => { const d = JSON.stringify({ profile: s.profile, items: s.items, outfits: s.outfits, events: s.events, collections: s.collections, family: { members: s.members, closets: s.closets, plans: s.plans }, wedding: { saves: s.saves, boards: s.boards, appointments: s.appointments.filter((a) => a.mine) } }, null, 2), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([d], { type: "application/json" })); a.download = "kloset-data.json"; a.click(); URL.revokeObjectURL(a.href); toast("Your data was downloaded"); };
  return <div className="max-w-2xl"><div className="divide-y divide-oat"><Switch on={x.reminders} onChange={(v) => set({ reminders: v })} label="Outfit reminders" hint="Show planned outfits on your home screen. Prototype preference only." /><Switch on={x.emailDigest} onChange={(v) => set({ emailDigest: v })} label="Weekly wardrobe digest" hint="No email is sent by this prototype." /></div>
    <section className="mt-8 border-t pt-7"><h2 className="text-[1.2rem]">Your data</h2><p className="mt-1 text-taupe">Everything lives in this browser: {plural(s.items.length, "item")}, {plural(s.outfits.length, "outfit")} and {plural(s.events.length, "event")}. Uploaded photos are stored in IndexedDB.</p><div className="mt-4 flex flex-wrap gap-2"><Button tone="line" onClick={save}>Download my data</Button><Button tone="danger" onClick={() => confirmThen({ title: "Reset the demo?", body: "Your uploads, outfits, family closets, wedding boards, bookings and posts will be deleted, and the starter wardrobe will come back.", action: "Reset everything", run: async () => { await s.reset(); router.push("/"); toast("Demo data restored"); } })}>Reset demo data</Button></div></section></div>;
}
