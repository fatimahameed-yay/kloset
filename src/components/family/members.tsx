"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LockKeyhole, Users } from "lucide-react";
import { useMemo } from "react";
import { isChild } from "@/lib/data/family";
import { useStore } from "@/lib/store";
import type { Member } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Img, toast, useUI } from "../ui";

/** You plus everyone you added, in one list. "me" is always the account holder. */
export function useMembers(): Member[] {
  const p = useStore((s) => s.profile), priv = useStore((s) => s.settings.privateWardrobe), members = useStore((s) => s.members);
  return useMemo(() => [{ id: "me", name: p.name, relation: "You", ageGroup: "Adult", size: p.sizes.Tops, categories: [], photo: p.photo, isPrivate: priv }, ...members], [p, priv, members]);
}
/** The person whose wardrobe is open right now. */
export function useOwner() { const id = useStore((s) => s.active), all = useMembers(), m = all.find((x) => x.id === id) ?? all[0]; return { ...m, me: m.id === "me", child: isChild(m), first: m.name.split(" ")[0] }; }
export const whose = (m: Pick<Member, "id" | "name">) => (m.id === "me" ? "My" : `${m.name}’s`);

const TINTS = ["bg-blue", "bg-blush", "bg-oat", "bg-white"];
/** A photo if there is one, otherwise a calm initial. No child is pictured by default. */
export function Face({ m, className }: { m: Pick<Member, "id" | "name" | "photo">; className?: string }) {
  const n = useStore((s) => s.members.findIndex((x) => x.id === m.id));
  return m.photo ? <Img k={m.photo} alt={m.name} className={cn("size-9 shrink-0 rounded-full bg-oat object-cover object-top", className)} />
    : <span role="img" aria-label={m.name} className={cn("grid size-9 shrink-0 place-items-center rounded-full font-display font-semibold", TINTS[(n + 1) % 4], className)}>{m.name.trim().charAt(0).toUpperCase()}</span>;
}
/** Pages that show one person’s wardrobe. Everywhere else belongs to the account holder. */
export const isScoped = (path: string) => ["/closet", "/studio", "/try-on", "/calendar", "/insights", "/donate", "/shop"].some((r) => path === r || path.startsWith(r + "/"));
export function useSwitch() {
  const go = useStore((s) => s.switchTo), all = useMembers();
  return (id: string, quiet = false) => {
    if (useStore.getState().active === id) return;
    useUI.setState({ item: null, share: null });
    // Keep the open tab, drop anything that points at the previous person’s clothes.
    if (isScoped(location.pathname) && location.search) { const tab = new URLSearchParams(location.search).get("tab"); history.replaceState(null, "", location.pathname + (tab ? `?tab=${tab}` : "")); }
    go(id);
    const m = all.find((x) => x.id === id);
    if (m && !quiet) toast(id === "me" ? "Back in your own closet" : `Now in ${m.name}’s closet`);
  };
}
export function ClosetBar() {
  const all = useMembers(), owner = useOwner(), sw = useSwitch(), path = usePathname();
  if (!isScoped(path)) return null;
  return (
    <div className={cn("flex shrink-0 items-center gap-3 border-b px-4 py-2 md:px-8", owner.me ? "bg-ivory" : "bg-powder")} data-testid="closet-bar">
      <span className="hidden shrink-0 text-[0.83rem] text-taupe md:block">Whose wardrobe</span>
      <div role="group" aria-label="Whose wardrobe" className="no-scrollbar -my-1 flex min-w-0 gap-1 overflow-x-auto py-1">
        {all.map((m) => { const on = m.id === owner.id; return <button key={m.id} type="button" aria-pressed={on} onClick={() => sw(m.id)} className={cn("flex h-9 shrink-0 items-center gap-2 rounded-full pl-1 pr-3.5 text-[0.86rem] transition", on ? "bg-white font-semibold shadow-sm ring-1 ring-blue" : "hover:bg-oat/40")}><Face m={m} className="size-7 text-[0.8rem]" />{m.id === "me" ? "Me" : m.name}{on && !m.id.startsWith("me") && m.isPrivate && <LockKeyhole className="size-3 text-taupe" aria-label="Private" />}</button>; })}
      </div>
      <Link href="/family" className="ml-auto flex shrink-0 items-center gap-1.5 text-[0.85rem] text-taupe hover:text-ink"><Users className="size-4" /><span className="hidden sm:inline">Family</span></Link>
    </div>
  );
}
