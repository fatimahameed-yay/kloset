"use client";
import Link from "next/link";
import { useState } from "react";
import { Chip, Empty, Img, Info, PageHead, Tabs, useParam } from "@/components/ui";
import { SaveTrend } from "@/components/social/SaveTrend";
import { TRENDS, TREND_KINDS } from "@/lib/data/social";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function Trends() {
  const saved = useStore((s) => s.savedTrends), [tab, setTab] = useParam("tab", "all"), [k, setK] = useState("All");
  const list = TRENDS.filter((t) => (tab === "saved" ? saved.includes(t.id) : k === "All" || t.kind.includes(k)));
  return (
    <>
      <PageHead title="Trends & Discovery" sub="Ideas worth trying with clothes you already have." />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "all", label: "Read" }, { id: "saved", label: "Saved", n: saved.length }]} />
      {tab === "all" && <div className="no-scrollbar mb-8 flex gap-1.5 overflow-x-auto">{TREND_KINDS.map((x) => <Chip key={x} on={k === x} onClick={() => setK(x)}>{x}</Chip>)}</div>}
      {list.length ? <div className="grid gap-x-6 gap-y-12 md:grid-cols-6">{list.map((t, i) => { const big = i % 5 < 2; return (
        <article key={t.id} className={cn("group relative", big ? "md:col-span-3" : "md:col-span-2")}><Link href={`/trends/${t.id}`} className="block"><div className={cn("overflow-hidden rounded-2xl", big ? "h-[420px] md:h-[520px]" : "h-[380px]")}><Img k={t.img} className="size-full object-cover object-top transition duration-700 ease-soft group-hover:scale-[1.03]" /></div><h2 className={cn("mt-4 font-serif font-normal", big ? "text-[2.1rem]" : "text-[1.6rem]")}>{t.title}</h2><p className="mt-1.5 max-w-md text-taupe">{t.standfirst}</p></Link><SaveTrend id={t.id} className="absolute right-3 top-3 bg-white" /></article>); })}</div> : <Empty title="No saved trends" body="Save a story and it will be here when you are getting dressed." />}
      <Info className="mt-14">Editorial content was written for this prototype. It is not live trend data.</Info>
    </>
  );
}
