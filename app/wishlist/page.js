"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, rs } from "../../lib/store";
import { img } from "../../lib/img";
import Heart, { useWish } from "../../components/heart";
export default function Wishlist() {
  const ids = useWish(), [all, setAll] = useState([]);
  useEffect(() => { db.from("products").select("*").eq("published", true).then(({ data }) => setAll(data || [])); }, []);
  const list = all.filter((p) => ids.includes(p.id));
  return (<div className="space-y-4"><h1 className="text-3xl font-extrabold">Your favourites</h1>
    {!list.length && <p>Tap the heart on a creation to save it here. <Link href="/" className="underline">Browse the shop</Link></p>}
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{list.map((p) => (<div key={p.id} className="relative"><Link href={`/product/${p.slug}`}><div className="zoom aspect-square">{p.image_url && <img src={img(p.image_url, 500)} loading="lazy" alt={p.name} className="h-full w-full object-cover" />}</div><p className="mt-2 font-bold">{p.name}</p><p>{rs(p.price)}</p></Link><Heart id={p.id} className="absolute right-2 top-2" /></div>))}</div></div>);
}
