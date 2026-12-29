"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ExternalLink, Heart, PersonStanding } from "lucide-react";
import { useEffect } from "react";
import { Button, Empty, Img, More, SectionHead, Swatch, btn } from "@/components/ui";
import { ProductTile, useWish } from "@/components/shop/ProductTile";
import { WorksWith } from "@/components/shop/WorksWith";
import { useOwner } from "@/components/family/members";
import { brandOf } from "@/lib/data/shop";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { cn, pkr } from "@/lib/utils";

export default function Page() {
  const { id } = useParams<{ id: string }>(), p = useStore((s) => s.products.find((x) => x.id === decodeURIComponent(id)));
  return p ? <Detail key={p.id} p={p} /> : <Empty title="Product not found" body="It may have been removed from the sample catalogue."><Link href="/shop" className={btn("line")}>Back to shop</Link></Empty>;
}
function Detail({ p }: { p: Product }) {
  const s = useStore(), b = brandOf(p.brandId), [on, flip] = useWish(p.id), full = p.img.startsWith("photo/"), owner = useOwner(), forThem = !!p.kids === owner.child;
  useEffect(() => { document.title = `${p.name} | KLOSET`; }, [p]);
  const more = s.products.filter((x) => x.live && x.id !== p.id && !!x.kids === !!p.kids && (x.brandId === p.brandId || x.category === p.category)).slice(0, 5);
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 text-[0.88rem] text-taupe"><Link href="/shop" className="hover:text-ink">Shop</Link> / <Link href={`/shop/brand/${b.id}`} className="hover:text-ink">{b.name}</Link> / <span className="text-ink">{p.name}</span></nav>
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="grid h-[420px] place-items-center overflow-hidden rounded-2xl bg-white md:h-[600px]"><Img k={p.img} alt={p.name} loading="eager" className={full ? "size-full object-cover" : "max-h-[84%] max-w-[78%] object-contain drop-shadow-[0_24px_22px_rgb(73_59_53/0.18)]"} /></div>
        <div className="lg:pt-6"><Link href={`/shop/brand/${b.id}`} className="font-semibold underline decoration-blue decoration-2 underline-offset-4">{b.name}</Link><h1 className="mt-3 text-[2.3rem] font-bold tracking-[-0.04em]">{p.name}</h1><p className="mt-2 text-[1.25rem]">{pkr(p.price)}</p><p className="mt-5 max-w-prose text-[1.05rem] leading-relaxed">{p.desc}</p>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-[0.93rem] [&_dt]:text-taupe"><dt>Category</dt><dd>{p.category}</dd><dt>Colour</dt><dd className="flex items-center gap-2"><Swatch c={p.color} />{p.color}</dd><dt>Season</dt><dd>{p.seasons.join(", ")}</dd></dl>
          <div className="mt-7 flex flex-wrap gap-2">{!full && !p.kids && !owner.child && <Link href={`/try-on?product=${p.id}`} className={btn("primary", "lg")}><PersonStanding className="size-5" />Try on</Link>}<Button size="lg" tone="line" aria-pressed={on} onClick={flip}><Heart className={cn("size-4", on && "fill-ink")} />{on ? (owner.me ? "In your wishlist" : `On ${owner.name}’s wishlist`) : owner.me ? "Add to wishlist" : `Add to ${owner.name}’s wishlist`}</Button>{b.url && <a href={b.url} target="_blank" rel="noreferrer" className={btn("line", "lg")}>View brand website<ExternalLink className="size-4" /></a>}</div>
          <div className="mt-7 border-t"><More label="Product details" open><ul className="list-disc space-y-1 pl-5">{p.details.map((d) => <li key={d}>{d}</li>)}</ul></More><More label="About this listing">A sample product for the KLOSET prototype. The name, price and image are illustrative and are not {b.origin === "KLOSET sample" ? "a real product" : `supplied or endorsed by ${b.name}`}.</More></div></div>
      </div>
      {forThem ? <div className="mt-16"><WorksWith p={p} title={owner.me ? undefined : `Will it work with ${owner.name}’s closet?`} /></div> : <p className="mt-14 rounded-xl bg-powder px-5 py-4">{p.kids ? "This is a children’s piece. Switch to a child’s closet above to check it against their clothes and save it to their wishlist." : `This is an adult piece, so it is not checked against ${owner.name}’s closet.`}</p>}
      <section className="mt-16"><SectionHead title="You might also consider" /><div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-5">{more.map((x) => <ProductTile key={x.id} p={x} />)}</div></section>
    </>
  );
}
