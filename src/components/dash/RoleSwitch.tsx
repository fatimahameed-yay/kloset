"use client";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar, Info, toast } from "../ui";
import { ROLES } from "../shell/nav";
import { ROLE_PHOTO } from "../shell/Shell";
import { ROLE_NAME } from "@/lib/store";

export function useSwitchRole() { const put = useStore((s) => s.put), router = useRouter(); return (r: Role) => { useStore.getState().switchTo("me"); put({ role: r }); router.push("/"); toast(`Now viewing as ${ROLES.find((x) => x.id === r)!.label.toLowerCase()}`); }; }
export function RoleSwitch() {
  const { role, profile } = useStore(), go = useSwitchRole();
  return <div><h2 className="text-[1.3rem]">Demo role</h2><p className="mb-5 mt-1 max-w-xl text-taupe">See KLOSET from every side. All roles share the same data, so a booking made as a customer appears for the stylist.</p><div role="radiogroup" aria-label="Demo role" className="grid gap-2.5 md:grid-cols-2">{ROLES.map((r) => <button key={r.id} type="button" role="radio" aria-checked={role === r.id} onClick={() => role !== r.id && go(r.id)} className={cn("flex items-center gap-4 rounded-xl border-2 bg-white p-4 text-left transition", role === r.id ? "border-blue !bg-powder" : "border-transparent hover:border-powder")}><Avatar k={r.id === "customer" ? profile.photo : ROLE_PHOTO[r.id]} name="" className="size-12" /><span><span className="block font-semibold">{r.label}</span><span className="block text-[0.87rem] text-taupe">{r.id === "customer" ? profile.name : ROLE_NAME[r.id]}. {r.blurb}.</span></span></button>)}</div><Info className="mt-4">There is no real sign-in in this prototype.</Info></div>;
}
