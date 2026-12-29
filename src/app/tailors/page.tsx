"use client";
import Link from "next/link";
import { Button, Empty, Img, Info, PageHead, Steps, Tabs, btn, toast, useParam } from "@/components/ui";
import { ProList } from "@/components/pro/ProList";
import { isMe, useStore } from "@/lib/store";
import { REQUEST_STEPS } from "@/lib/types";
import { nice, pkr } from "@/lib/utils";

export default function Tailors() {
  const s = useStore(), [tab, setTab] = useParam("tab", "find"), mine = s.requests.filter((r) => isMe(r.client));
  return (
    <>
      <PageHead title="Tailors & Alterations" sub="Hems, repairs, embroidery and pieces made from scratch." />
      {s.role === "customer" && <Tabs value={tab} onChange={setTab} tabs={[{ id: "find", label: "Browse" }, { id: "requests", label: "My requests", n: mine.length }]} />}
      {tab === "find" || s.role !== "customer" ? <ProList kind="tailor" /> : !mine.length ? <Empty title="No requests yet" body="Find a tailor and describe what you need done."><Button onClick={() => setTab("find")}>Browse tailors</Button></Empty> : <div className="space-y-5">{mine.map((r) => { const p = s.pros.find((x) => x.id === r.proId)!; return (
        <article key={r.id} className="rounded-2xl bg-white p-5 md:p-7"><div className="flex flex-wrap gap-5">{r.images[0] && <Img k={r.images[0]} className="h-28 w-24 rounded-lg bg-ivory object-contain p-1.5" />}<div className="min-w-56 flex-1"><h2 className="text-[1.25rem]">{r.service}</h2><p className="text-[0.9rem] text-taupe">{p.studio}, sent {nice(r.created)}. {r.delivery}.</p><p className="mt-2 max-w-xl">{r.desc}</p></div><div className="md:text-right"><div className="text-[0.85rem] text-taupe">{r.quote ? "Quote" : "Awaiting quote"}</div>{r.quote && <div className="text-[1.3rem] font-semibold">{pkr(r.quote)}</div>}</div></div>
          <div className="mt-6"><Steps steps={REQUEST_STEPS} at={r.step} /></div>
          <div className="mt-6 flex flex-wrap items-center gap-2">{r.step === 1 && <><Button onClick={() => { s.setRequestStep(r.id, 2); toast("Quote approved. Work can begin."); }}>Approve {r.quote && pkr(r.quote)}</Button><Button tone="line" onClick={() => { s.setRequestStep(r.id, 0); s.patch("requests", r.id, { quote: undefined }); toast("Asked for a revised quote"); }}>Ask for a new quote</Button></>}{r.step === 4 && <Button onClick={() => { s.setRequestStep(r.id, 5); toast("Marked as collected"); }}>I have it back</Button>}<Link href={`/workspace/${r.workspaceId}`} className={btn("line")}>Message {p.name.split(" ")[0]}</Link>{r.step !== 5 && r.step !== 1 && r.step !== 4 && <Button tone="ghost" onClick={() => { s.setRequestStep(r.id, r.step + 1, r.step === 0 ? p.services.find((x) => x.name === r.service)?.price : undefined); }}>Simulate next step</Button>}</div></article>); })}<Info>“Simulate next step” stands in for the tailor. You can also switch to the tailor view in Profile and move Rafiq’s orders yourself.</Info></div>}
    </>
  );
}
