"use client";
import Link from "next/link";
import { Avatar, Button, Empty, PageHead, Tabs, btn, confirmThen, toast, useParam } from "@/components/ui";
import { ProList } from "@/components/pro/ProList";
import { isMe, useStore } from "@/lib/store";
import { nice, pkr } from "@/lib/utils";

export default function Stylists() {
  const s = useStore(), [tab, setTab] = useParam("tab", "find"), mine = s.bookings.filter((b) => isMe(b.client)).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHead title="Find a Stylist" sub="People who will use what you own before asking you to buy anything." />
      {s.role === "customer" && <Tabs value={tab} onChange={setTab} tabs={[{ id: "find", label: "Browse" }, { id: "bookings", label: "My bookings", n: mine.length }]} />}
      {tab === "find" || s.role !== "customer" ? <ProList kind="stylist" /> : !mine.length ? <Empty title="No bookings yet" body="Choose a stylist and pick a time that suits you."><Button onClick={() => setTab("find")}>Browse stylists</Button></Empty> : <ul>{mine.map((b) => { const p = s.pros.find((x) => x.id === b.proId)!; return (
        <li key={b.id} className="flex flex-wrap items-center gap-x-6 gap-y-4 border-b py-5"><Avatar k={p.photo} name={p.name} className="size-14" /><div className="min-w-52 flex-1"><h2 className="text-[1.1rem]">{b.serviceName}</h2><p className="text-taupe">{p.name}, {nice(b.date, "EEEE d MMMM")} at {b.time}</p></div><span className="rounded bg-powder px-2.5 py-1 text-[0.83rem]">{b.status}</span><span className="w-24 font-semibold">{pkr(b.price)}</span><div className="flex gap-2"><Link href={`/workspace/${b.workspaceId}`} className={btn("line", "sm")}>Shared studio</Link>{(b.status === "Pending" || b.status === "Confirmed") && <Button size="sm" tone="ghost" onClick={() => confirmThen({ title: "Cancel this booking?", body: `${p.name} will be told straight away.`, action: "Cancel booking", run: () => { s.patch("bookings", b.id, { status: "Cancelled" }); if (b.proId === "mahnoor") s.notify("stylist", `${b.client} cancelled a ${b.serviceName}.`, "/pro/bookings"); toast("Booking cancelled"); } })}>Cancel</Button>}</div></li>); })}</ul>}
    </>
  );
}
