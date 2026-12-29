"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Chip, Empty, Img, Info, btn, toast } from "@/components/ui";
import { ProductTile } from "@/components/shop/ProductTile";
import { BRANDS } from "@/lib/data/shop";
import { useStore } from "@/lib/store";
import { plural } from "@/lib/utils";

export default function Page() {
  const { id } = useParams<{ id: string }>(), b = BRANDS.find((x) => x.id === id), s = useStore(), [cat, setCat] = useState("All");
  useEffect(() => { if (b) document.title = `${b.name} | KLOSET`; }, [b]);
  if (!b) return <Empty title="Brand not found" body="Try the brand directory."><Link href="/shop?tab=brands" className={btn("line")}>All brands</Link></Empty>;
  const all = s.products.filter((p) => p.brandId === id && p.live), list = all.filter((p) => cat === "All" || p.category === cat), fav = s.profile.brands.includes(id);
  return (
    <>
      <Link href="/shop?tab=brands" className="mb-5 inline-flex items-center gap-2 text-[0.9rem] text-taupe hover:text-ink"><ArrowLeft className="size-4" />All brands</Link>
      <div className="grid overflow-hidden rounded-2xl bg-powder md:grid-cols-2"><div className="flex flex-col justify-center p-7 md:p-12"><h1 className="text-[clamp(2.6rem,5vw,4.6rem)] font-extrabold leading-[0.9] tracking-[-0.055em]">{b.name}</h1><p className="mt-5 max-w-md text-[1.05rem]">{b.about}</p><div className="mt-6 flex flex-wrap gap-2"><Button tone={fav ? "line" : "primary"} onClick={() => { s.put({ profile: { ...s.profile, brands: fav ? s.profile.brands.filter((x) => x !== id) : [...s.profile.brands, id] } }); toast(fav ? "Brand unfollowed" : `Following ${b.name}`); }}>{fav ? "Following" : "Follow brand"}</Button>{b.url && <a href={b.url} target="_blank" rel="noreferrer" className={btn("line")}>View brand website<ExternalLink className="size-4" /></a>}</div></div><Img k={b.img} className="h-72 w-full object-cover object-[50%_25%] md:h-[420px]" /></div>
      <div className="mb-6 mt-9 flex flex-wrap items-center gap-1.5">{["All", ...new Set(all.map((p) => p.category))].map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}<span className="ml-auto text-[0.87rem] text-taupe">{plural(list.length, "sample product")}</span></div>
      {list.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-5">{list.map((p) => <ProductTile key={p.id} p={p} brand={false} />)}</div> : <Empty title="No products listed" body="This catalogue is empty right now." />}
      <Info className="mt-10">Sample listings. {b.origin === "KLOSET sample" ? "This label is fictional." : `${b.name} is not affiliated with KLOSET.`}</Info>
    </>
  );
}
