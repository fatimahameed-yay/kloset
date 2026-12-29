"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avatar, Button, Empty, btn } from "@/components/ui";
import { PostCard, usePerson } from "@/components/social/PostCard";
import { PEOPLE } from "@/lib/data/social";
import { useStore } from "@/lib/store";
import { plural } from "@/lib/utils";

export default function Page() { const { id } = useParams<{ id: string }>(); return PEOPLE.some((p) => p.id === id) ? <Person id={id} /> : <Empty title="Profile not found" body="This member is no longer here."><Link href="/community" className={btn("line")}>Back to Community</Link></Empty>; }
function Person({ id }: { id: string }) {
  const s = useStore(), p = usePerson(id), router = useRouter(), posts = s.posts.filter((x) => x.userId === id && !x.hidden), on = s.follows.includes(id), pro = s.pros.find((x) => x.name === p.name);
  return (
    <>
      <Link href="/community" className="mb-6 inline-flex items-center gap-2 text-[0.9rem] text-taupe hover:text-ink"><ArrowLeft className="size-4" />Community</Link>
      <header className="mb-10 flex flex-wrap items-center gap-6 border-b pb-9"><Avatar k={p.photo} name={p.name} className="size-28" /><div className="min-w-56 flex-1"><h1 className="text-[2.2rem] font-bold tracking-[-0.04em]">{p.name}</h1><p className="text-taupe">@{p.handle}, {p.city}</p><p className="mt-2 max-w-lg">{p.bio}</p><p className="mt-2 text-[0.9rem] text-taupe">{plural(posts.length, "post")}, {(p.followers + (on ? 1 : 0)).toLocaleString("en-US")} followers</p></div><div className="flex gap-2">{id === "me" ? <Link href="/profile" className={btn("line")}>Edit profile</Link> : <Button tone={on ? "line" : "primary"} onClick={() => s.toggle("follows", id)}>{on ? "Following" : "Follow"}</Button>}{pro && <Link href={`/${pro.kind}s/${pro.id}`} className={btn("line")}>View services</Link>}</div></header>
      {posts.length ? <div className="gap-5 md:columns-2 xl:columns-3">{posts.map((x) => <PostCard key={x.id} post={x} onTag={(t) => router.push(`/community?tag=${t}`)} />)}</div> : <Empty title="No posts yet" body={id === "me" ? "Share a look from your closet to start." : "Check back soon."} />}
    </>
  );
}
