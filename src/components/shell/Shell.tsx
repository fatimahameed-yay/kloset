"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Menu, Plus, Search, X } from "lucide-react";
import { Popover, Dialog as D } from "radix-ui";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { loadMedia } from "@/lib/media";
import { ROLE_NAME, useStore } from "@/lib/store";
import { brandOf } from "@/lib/data/shop";
import { TRENDS } from "@/lib/data/social";
import { cn, nice } from "@/lib/utils";
import type { Role } from "@/lib/types";
import { Avatar, Button, Hanger, IconBtn, Img, Overlays, Wordmark, toast, useUI } from "../ui";
import { NAV, ROLES } from "./nav";
import { ItemPanel } from "../closet/ItemPanel";
import { AddClothes } from "../closet/AddClothes";
import { ClosetBar, isScoped, useOwner } from "../family/members";
import { ShareLook } from "../outfit/ShareLook";

export const ROLE_PHOTO: Record<Role, string> = { customer: "photo/p-fringe", stylist: "photo/p-collar", tailor: "photo/p-elder", designer: "photo/p-lake", brand: "photo/knit-rail", admin: "photo/p-office" };
export function useMe() {
  const role = useStore((s) => s.role), profile = useStore((s) => s.profile);
  return { role, name: role === "customer" ? profile.name : ROLE_NAME[role], photo: role === "customer" ? profile.photo : ROLE_PHOTO[role] };
}

function Side({ onGo }: { onGo?: () => void }) {
  const path = usePathname(), { role, name, photo } = useMe();
  const all = NAV[role].flatMap((g) => g.items);
  const active = all.filter((i) => (i.href === "/" ? path === "/" : path === i.href || path.startsWith(i.href + "/"))).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <div className="flex h-full flex-col">
      <Link href="/" onClick={onGo} aria-label="KLOSET home" className="px-6 pb-7 pt-7"><Wordmark className="text-[2.35rem]" /></Link>
      <nav aria-label="Main" className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
        {NAV[role].map((g, i) => (
          <div key={i} className="mb-5">
            {g.label && <div className="mb-1 px-3 text-[0.8rem] text-taupe">{g.label}</div>}
            {g.items.map(({ href, label, icon: I }) => (
              <Link key={href + label} href={href} onClick={onGo} aria-current={active === href ? "page" : undefined} className={cn("flex h-9 items-center gap-3 rounded-lg px-3 text-[0.9rem] transition", active === href ? "bg-blue font-semibold" : "hover:bg-oat/40")}><I className="size-[17px]" strokeWidth={active === href ? 2 : 1.6} />{label}</Link>
            ))}
          </div>
        ))}
      </nav>
      <Link href="/profile" onClick={onGo} className="flex items-center gap-3 border-t px-6 py-4 transition hover:bg-oat/30"><Avatar k={photo} name={name} /><span className="min-w-0"><span className="block truncate text-[0.9rem] font-medium">{name}</span><span className="block text-[0.8rem] text-taupe">{ROLES.find((r) => r.id === role)!.label} view</span></span></Link>
    </div>
  );
}

function SearchBox() {
  const [q, setQ] = useState(""), [open, setOpen] = useState(false), router = useRouter(), ref = useRef<HTMLInputElement>(null);
  const { items, products, pros, outfits, role, looks, designers } = useStore(), owner = useOwner();
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); ref.current?.focus(); } }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase(); if (t.length < 2) return [];
    const m = (...s: string[]) => t.split(/\s+/).every((w) => s.join(" ").toLowerCase().includes(w));
    const mine = role === "customer";
    return [
      ...(mine ? items.filter((i) => i.status !== "donated" && m(i.name, i.category, i.color, i.brand)).slice(0, 4).map((i) => ({ id: i.id, t: i.name, s: owner.me ? "In your closet" : `In ${owner.name}’s closet`, img: i.img, go: () => useUI.setState({ item: i.id }) })) : []),
      ...(mine ? outfits.filter((o) => m(o.name, o.occasion)).slice(0, 2).map((o) => ({ id: o.id, t: o.name, s: "Saved look", img: items.find((i) => i.id === o.pieces[0]?.itemId)?.img ?? "", go: () => router.push(`/studio?tab=build&outfit=${o.id}`) })) : []),
      ...pros.filter((p) => m(p.name, p.studio ?? "", p.city, ...p.specialties)).slice(0, 3).map((p) => ({ id: p.id, t: p.studio ?? p.name, s: p.kind === "stylist" ? "Stylist" : "Tailor", img: p.photo, go: () => router.push(`/${p.kind}s/${p.id}`) })),
      ...products.filter((p) => p.live && !!p.kids === owner.child && m(p.name, p.category, p.color, brandOf(p.brandId).name)).slice(0, 4).map((p) => ({ id: p.id, t: p.name, s: brandOf(p.brandId).name, img: p.img, go: () => router.push(`/shop/product/${p.id}`) })),
      ...designers.filter((d) => m(d.name, "designer", ...d.focus)).slice(0, 3).map((d) => ({ id: d.id, t: d.name, s: "Wedding designer", img: looks.find((l) => l.designerId === d.id && l.live)?.img ?? "", go: () => router.push(`/wedding/designers/${d.id}`) })),
      ...looks.filter((l) => l.live && m(l.name, l.category, l.side, ...l.events, ...l.colors)).slice(0, 3).map((l) => ({ id: l.id, t: l.name, s: `The Wedding Edit, ${l.category.toLowerCase()}`, img: l.img, go: () => router.push(`/wedding/look/${l.id}`) })),
      ...TRENDS.filter((x) => m(x.title, ...x.kind)).slice(0, 2).map((x) => ({ id: x.id, t: x.title, s: "Trend", img: x.img, go: () => router.push(`/trends/${x.id}`) })),
    ];
  }, [q, items, products, pros, outfits, role, router, looks, designers, owner.me, owner.name, owner.child]);
  const go = (h: (typeof hits)[number]) => { h.go(); setQ(""); setOpen(false); (document.activeElement as HTMLElement | null)?.blur(); };
  return (
    <div className="relative w-full max-w-md" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-taupe" />
      <input ref={ref} value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) go(hits[0]); if (e.key === "Escape") { setOpen(false); e.currentTarget.blur(); } }} aria-label="Search KLOSET" placeholder={owner.me ? "Search your closet, brands, stylists" : `Search ${owner.name}’s closet, brands, stylists`} className="field h-10 !pl-9" />
      {open && q.trim().length > 1 && (
        <div className="absolute inset-x-0 top-12 z-40 max-h-[60vh] animate-fade overflow-y-auto rounded-xl border bg-white p-1.5 shadow-lift">
          {hits.length ? hits.map((h) => <button key={h.id} type="button" onClick={() => go(h)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-powder/60"><Img k={h.img} className="size-10 rounded-md bg-ivory object-contain" /><span className="min-w-0"><span className="block truncate text-[0.9rem] font-medium">{h.t}</span><span className="text-[0.8rem] text-taupe">{h.s}</span></span></button>) : <p className="px-3 py-5 text-center text-[0.9rem] text-taupe">Nothing matches “{q}”. Try a colour or a category.</p>}
        </div>
      )}
    </div>
  );
}

function Notes() {
  const { notes, role, put } = useStore(), router = useRouter(), [open, setOpen] = useState(false);
  const mine = notes.filter((n) => n.role === role), unread = mine.filter((n) => !n.read).length;
  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) put({ notes: useStore.getState().notes.map((n) => (n.role === role ? { ...n, read: true } : n)) }); }}>
      <Popover.Trigger asChild><IconBtn label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="relative"><Bell />{unread > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-ivory bg-blue" />}</IconBtn></Popover.Trigger>
      <Popover.Portal><Popover.Content align="end" sideOffset={8} className="z-50 w-[min(22rem,calc(100vw-2rem))] animate-fade rounded-xl border bg-white p-1.5 shadow-lift">
        <div className="px-3 pb-2 pt-2.5 font-semibold">Notifications</div>
        <div className="max-h-96 overflow-y-auto">{mine.length ? mine.slice(0, 12).map((n) => <button key={n.id} type="button" onClick={() => { setOpen(false); router.push(n.href); }} className="flex w-full gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-powder/60"><span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-oat" : "bg-blue")} /><span className="text-[0.88rem]">{n.text}<span className="block text-[0.8rem] text-taupe">{nice(n.at)}</span></span></button>) : <p className="px-3 pb-5 pt-2 text-[0.9rem] text-taupe">You are all caught up.</p>}</div>
      </Popover.Content></Popover.Portal>
    </Popover.Root>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false), [menu, setMenu] = useState(false), path = usePathname();
  const { role, name, photo } = useMe(), active = useStore((s) => s.active), switchTo = useStore((s) => s.switchTo);
  // Only wardrobe pages show another person’s things. Leaving them always returns to the account holder, so nothing is booked, posted or saved from the wrong closet.
  const away = ready && active !== "me" && path !== "/family" && !isScoped(path);
  useEffect(() => { if (away) { switchTo("me"); useUI.setState({ item: null }); toast("Back in your own closet"); } }, [away, switchTo]);
  useEffect(() => {
    const full = () => toast("Your browser storage is full. Remove a few items or reset the demo data in Settings.", { tone: "error" });
    addEventListener("kloset-storage-full", full);
    Promise.all([loadMedia(), useStore.persist.rehydrate()]).finally(() => setReady(true));
    return () => removeEventListener("kloset-storage-full", full);
  }, []);
  useEffect(() => { document.getElementById("main")?.scrollTo(0, 0); }, [path]);
  if (!ready) return <div role="status" aria-label="Loading KLOSET" className="grid h-dvh place-items-center"><div className="flex flex-col items-center gap-7"><Hanger className="h-9 animate-pulse text-oat" /><Wordmark className="text-7xl" /><span className="text-[0.9rem] text-taupe">Opening your wardrobe</span></div></div>;
  const tabs = NAV[role][0].items.slice(0, 4);
  return (
    <div className="flex h-dvh overflow-hidden">
      <aside className="hidden w-[252px] shrink-0 border-r lg:block"><Side /></aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4 md:px-8">
          <Link href="/" aria-label="KLOSET home" className="mr-2 hidden sm:block lg:hidden"><Wordmark className="text-2xl" /></Link>
          <SearchBox />
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {role === "customer" && <Button size="md" onClick={() => useUI.setState({ adding: true })} aria-label="Add clothes" className="max-md:px-2.5"><Plus className="size-4" /><span className="hidden md:inline">Add clothes</span></Button>}
            <Notes />
            <Link href="/profile" aria-label="Your profile" className="shrink-0 rounded-full"><Avatar k={photo} name={name} className="size-8" /></Link>
          </div>
        </div>
        {role === "customer" && <ClosetBar />}
        <main id="main" className="flex-1 overflow-y-auto overscroll-contain"><div key={path + active} className="mx-auto max-w-[1380px] animate-fade px-4 pb-28 pt-7 md:px-8 lg:pb-16">{!away && children}</div></main>
      </div>
      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-ivory pb-[env(safe-area-inset-bottom)] lg:hidden">
        {tabs.map(({ href, label, icon: I }) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={cn("flex flex-1 flex-col items-center gap-1 py-2.5 text-[0.72rem] text-taupe", path === href && "font-semibold text-ink")}><I className="size-5" strokeWidth={path === href ? 2.2 : 1.6} />{label.replace("My ", "").replace("Styling ", "").replace("Professional ", "")}</Link>)}
        <button type="button" onClick={() => setMenu(true)} className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[0.72rem] text-taupe"><Menu className="size-5" strokeWidth={1.6} />More</button>
      </nav>
      <D.Root open={menu} onOpenChange={setMenu}><D.Portal><D.Overlay className="fixed inset-0 z-40 animate-fade bg-ink/30" /><D.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-[290px] animate-fade bg-ivory"><D.Title className="sr-only">Menu</D.Title><D.Close asChild><IconBtn label="Close menu" className="absolute right-3 top-5"><X /></IconBtn></D.Close><Side onGo={() => setMenu(false)} /></D.Content></D.Portal></D.Root>
      <ItemPanel /><AddClothes /><ShareLook /><Overlays />
    </div>
  );
}
