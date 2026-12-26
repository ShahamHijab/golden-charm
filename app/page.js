"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, rs } from "../lib/store";
import Heart from "../components/heart";
import { img } from "../lib/img";
import Flower from "../components/flower";
import { useSettings } from "../components/info";
function Grid({ list }) {
  return (<div className="flex flex-wrap justify-center gap-4 md:gap-6">{list.map((p) => (<Link key={p.id} href={`/product/${p.slug}`} className="relative block w-[calc(50%-0.5rem)] sm:w-56 lg:w-64"><Heart id={p.id} className="absolute right-2 top-2 z-10" />
    <div className="zoom aspect-square">{p.image_url && <img src={img(p.image_url, 500)} loading="lazy" decoding="async" alt={p.name} className="h-full w-full object-cover" />}</div>
    <h3 className="mt-3 text-center text-xl font-semibold">{p.name}</h3><p className="text-center text-pink">{rs(p.price)}</p></Link>))}</div>);
}
export default function Home() {
  const [d, setD] = useState(), [q, setQ] = useState(""), [cat, setCat] = useState(""), s = useSettings();
  useEffect(() => { Promise.all([
    db.from("homepage_sections").select("*").eq("visible", true).order("position"),
    db.from("products").select("*").eq("published", true).order("created_at", { ascending: false }),
    db.from("banners").select("*").eq("active", true),
    db.from("categories").select("*").eq("active", true),
    db.from("gallery").select("*").eq("visible", true).order("position"),
  ]).then((r) => setD(r.map((x) => x.data || []))); }, []);
  if (!d) return <div role="status" aria-label="Loading" className="grid animate-pulse grid-cols-2 gap-4 md:grid-cols-4"><div className="col-span-full h-64 rounded-[2.5rem] bg-pink/10" />{[1, 2, 3, 4].map((n) => <div key={n} className="aspect-square rounded-[2rem] bg-pink/10" />)}</div>;
  const [sections, products, banners, cats, photos] = d, today = new Date().toISOString().slice(0, 10);
  const shown = products.filter((p) => (!cat || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const body = {
    headline: () => <div className="relative py-6 text-center md:py-12">
      {[[6,12],[18,70],[30,4],[72,8],[84,62],[94,22],[10,44],[64,84]].map(([x, y], i) => <span key={i} aria-hidden="true" className="spark text-xl" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.45}s` }}>✦</span>)}
      <p className="gild font-display text-5xl font-bold md:text-7xl">Golden Charm</p>
      <p className="mt-1 font-display text-xl italic md:text-2xl">by Shaham</p>
      <div className="stem mx-auto my-6 max-w-xs" />
      <h1 className="mx-auto max-w-2xl text-3xl font-medium leading-tight md:text-5xl">{s.headline || "Flowers that never wilt, twisted by hand."}</h1>
      <div className="mx-auto mt-8 flex max-w-xs justify-center rounded-t-full border border-pink/30 bg-gradient-to-b from-sun/25 to-transparent px-6 pt-10"><Flower /></div>
      <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-3"><button className="btn" onClick={() => document.getElementById("all")?.scrollIntoView()}>Shop the collection</button><Link href="/bouquet" className="rounded-full border border-pink/50 px-7 py-2.5 font-medium hover:bg-sun/20">Build a bouquet</Link></div>
      {s.announcement && <p className="mx-auto mt-6 w-fit rounded-full border border-pink/40 bg-sun/20 px-5 py-2">{s.announcement}</p>}</div>,
    banners: () => banners.filter((b) => (!b.starts || b.starts <= today) && (!b.ends || b.ends >= today)).map((b) => <a key={b.id} href={/^(\/|https:)/.test(b.link || "") ? b.link : "#"} className="mb-3 block">{b.image_url && <img src={img(b.image_url, 1200)} alt="" className="w-full rounded-3xl" />}<b>{b.title}</b></a>),
    categories: () => <div className="flex flex-wrap justify-center gap-2">{["", ...cats.map((c) => c.name)].map((c) => <button key={c} aria-pressed={cat === c} className="rounded-full border border-pink/40 px-5 py-1 aria-pressed:bg-plum aria-pressed:text-petal" onClick={() => setCat(c)}>{c || "All"}</button>)}</div>,
    featured: () => <Grid list={products.filter((p) => p.featured)} />,
    new: () => <Grid list={products.slice(0, 3)} />,
    products: () => <><input className="field mb-3" placeholder="Search creations" value={q} onChange={(e) => setQ(e.target.value)} />{shown.length ? <Grid list={shown} /> : <p>No creations match yet.</p>}</>,
    gallery: () => <div className="columns-2 gap-4 md:columns-3 lg:columns-4">{photos.map((g, i) => <figure key={g.id} className={`mb-4 break-inside-avoid rounded-3xl bg-card p-2 pb-3 shadow-md transition hover:rotate-0 hover:scale-[1.02] ${i % 2 ? "rotate-1" : "-rotate-1"}`}><img src={img(g.image_url, 500)} alt={g.caption || "Photo from a customer"} loading="lazy" className="w-full rounded-2xl" />{g.caption && <figcaption className="pt-2 text-center font-display">{g.caption}</figcaption>}</figure>)}</div>,
    text: () => null,
  };
  const empty = { gallery: !photos.length, featured: !products.some((p) => p.featured), banners: !banners.length };
  return sections.filter((x) => !empty[x.kind]).map((x) => (<section key={x.id} id={x.kind === "products" ? "all" : undefined} className="mb-14 scroll-mt-24">{x.title && <h2 className="mb-6 text-center text-4xl">{x.title}<span className="mt-1 block text-sm text-pink" aria-hidden="true">✦</span></h2>}{x.body && <p className="mb-3">{x.body}</p>}{body[x.kind]?.()}</section>));
}
