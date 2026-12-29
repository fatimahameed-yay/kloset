"use client";
import Link from "next/link";
import { PenLine, X } from "lucide-react";
import { useState } from "react";
import { Avatar, Button, Chip, Empty, PageHead, Tabs, useParam } from "@/components/ui";
import { NewPost } from "@/components/social/NewPost";
import { PostCard } from "@/components/social/PostCard";
import { PEOPLE } from "@/lib/data/social";
import { useStore } from "@/lib/store";
import { countBy } from "@/lib/styling";

export default function Community() {
  const s = useStore(), [tab, setTab] = useParam("tab", "all"), [tag, setTag] = useParam("tag", ""), [mk, setMk] = useState(false);
  const live = s.posts.filter((p) => !p.hidden), list = live.filter((p) => (tab === "following" ? s.follows.includes(p.userId) || p.userId === "me" : tab === "saved" ? p.saved : true) && (!tag || p.tags.includes(tag)));
  const cols: (typeof list)[] = [[], []]; list.forEach((p, i) => cols[i % 2].push(p));
  return (
    <>
      <PageHead title="Community" sub="Real outfits, honest captions, good repeats.">{s.role === "customer" && <Button onClick={() => setMk(true)}><PenLine className="size-4" />New post</Button>}</PageHead>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "all", label: "For you" }, { id: "following", label: "Following" }, { id: "saved", label: "Saved", n: live.filter((p) => p.saved).length }]} />
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_270px]">
        <div>{tag && <div className="mb-5"><Chip on onClick={() => setTag("")}>#{tag}<X className="size-3.5" /></Chip></div>}
          {list.length ? <><div className="hidden grid-cols-2 items-start gap-5 md:grid">{cols.map((c, i) => <div key={i} className="min-w-0">{c.map((p) => <PostCard key={p.id} post={p} onTag={setTag} />)}</div>)}</div><div className="md:hidden">{list.map((p) => <PostCard key={p.id} post={p} onTag={setTag} />)}</div></> : <Empty title={tab === "saved" ? "Nothing saved yet" : "Nothing here yet"} body={tab === "saved" ? "Use the bookmark on a post to keep it for later." : "Follow a few people, or clear the hashtag."}><Button tone="line" onClick={() => { setTag(""); setTab("all"); }}>See all posts</Button></Empty>}</div>
        <aside className="space-y-9 max-xl:hidden"><section><h2 className="mb-3 text-[1.1rem]">People to follow</h2>{PEOPLE.filter((p) => p.id !== "me").sort((a, b) => +s.follows.includes(a.id) - +s.follows.includes(b.id)).slice(0, 5).map((p) => { const on = s.follows.includes(p.id); return <div key={p.id} className="flex items-center gap-3 py-2.5"><Link href={`/community/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3"><Avatar k={p.photo} name={p.name} /><span className="min-w-0"><span className="block truncate text-[0.9rem] font-medium">{p.name}</span><span className="block truncate text-[0.82rem] text-taupe">{p.bio}</span></span></Link><button type="button" onClick={() => s.toggle("follows", p.id)} className="text-[0.85rem] font-medium hover:underline">{on ? "Following" : "Follow"}</button></div>; })}</section>
          <section><h2 className="mb-3 text-[1.1rem]">Being talked about</h2><div className="flex flex-wrap gap-1.5">{countBy(live.flatMap((p) => p.tags), (t) => t).slice(0, 12).map((t) => <Chip key={t.k} on={tag === t.k} onClick={() => setTag(tag === t.k ? "" : t.k)}>#{t.k}</Chip>)}</div></section></aside>
      </div>
      {mk && <NewPost onClose={() => setMk(false)} />}
    </>
  );
}
