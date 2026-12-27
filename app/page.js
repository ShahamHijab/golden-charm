"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, rs } from "../lib/store";
import Heart from "../components/heart";
import { img } from "../lib/img";
import Flower from "../components/flower";
import { useSettings } from "../components/info";
function Grid({ list }) {
  return (<div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-8 lg:grid-cols-4">{list.map((p) => (<Link key={p.id} href={`/product/${p.slug}`} className="card relative block"><Heart id={p.id} className="absolute right-2 top-2 z-10" />
    <div className="zoom">{p.image_url && <img src={img(p.image_url, 500)} loading="lazy" decoding="async" alt={p.name} />}</div>
    <h3 className="mt-3 text-lg font-semibold leading-snug">{p.name}</h3><p className="font-semibold text-pink">{rs(p.price)}</p></Link>))}</div>);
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
    headline: () => <div className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr] md:py-6">
      <div>
        <p className="font-script text-7xl leading-tight text-pink sm:text-8xl lg:text-9xl">Golden Charm</p>
        <p className="font-display text-2xl italic">by Shaham</p>
        <h1 className="sr-only">{s.headline || "Flowers that never wilt, twisted by hand."}</h1>
        <p className="mt-6 max-w-md text-xl" aria-hidden="true">{s.headline || "Flowers that never wilt, twisted by hand."}</p>
        <div className="mt-8 flex flex-wrap gap-3"><button className="btn" onClick={() => document.getElementById("all")?.scrollIntoView()}>Shop the collection</button><Link href="/bouquet" className="rounded-full border-2 border-plum px-7 py-2.5 font-semibold hover:bg-plum hover:text-petal">Build a bouquet</Link></div>
        {s.announcement && <p className="mt-6 w-fit rounded-2xl bg-sun/25 px-5 py-3 font-medium">{s.announcement}</p>}
      </div>
      <div className="flex flex-col items-center bg-[#4a1238] px-6 pb-6 pt-12 text-[#fde8f0]" style={{ borderRadius: "48% 2rem / 36% 2rem" }}><Flower /><p className="mt-2 text-sm">Tap the flower to change its colour</p></div>
    </div>,
    banners: () => banners.filter((b) => (!b.starts || b.starts <= today) && (!b.ends || b.ends >= today)).map((b) => <a key={b.id} href={/^(\/|https:)/.test(b.link || "") ? b.link : "#"} className="mb-3 block">{b.image_url && <img src={img(b.image_url, 1200)} alt="" className="w-full rounded-3xl" />}<b>{b.title}</b></a>),
    categories: () => <div className="flex gap-2 overflow-x-auto pb-1">{["", ...cats.map((c) => c.name)].map((c) => <button key={c} aria-pressed={cat === c} className="shrink-0 rounded-full border-2 border-plum/10 bg-card px-5 py-2 font-medium aria-pressed:bg-plum aria-pressed:text-petal" onClick={() => setCat(c)}>{c || "All"}</button>)}</div>,
    featured: () => <Grid list={products.filter((p) => p.featured)} />,
    new: () => <Grid list={products.slice(0, 3)} />,
    products: () => <><input className="field mb-3" placeholder="Search creations" value={q} onChange={(e) => setQ(e.target.value)} />{shown.length ? <Grid list={shown} /> : <p>No creations match yet.</p>}</>,
    gallery: () => <div className="columns-2 gap-4 md:columns-3 lg:columns-4">{photos.map((g, i) => <figure key={g.id} className={`mb-4 break-inside-avoid rounded-3xl bg-card p-2 pb-3 shadow-md transition hover:rotate-0 hover:scale-[1.02] ${i % 2 ? "rotate-1" : "-rotate-1"}`}><img src={img(g.image_url, 500)} alt={g.caption || "Photo from a customer"} loading="lazy" className="w-full rounded-2xl" />{g.caption && <figcaption className="pt-2 text-center font-display">{g.caption}</figcaption>}</figure>)}</div>,
    text: () => null,
  };
  const empty = { gallery: !photos.length, featured: !products.some((p) => p.featured), banners: !banners.length };
  return sections.filter((x) => !empty[x.kind]).map((x) => (<section key={x.id} id={x.kind === "products" ? "all" : undefined} className="mb-20 scroll-mt-24">{x.title && <h2 className="mb-8 text-3xl md:text-4xl">{x.title}</h2>}{x.body && <p className="mb-3">{x.body}</p>}{body[x.kind]?.()}</section>));
}
