"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { db, rs, getCart, setCart } from "../../../lib/store";
import Heart from "../../../components/heart";
import { img } from "../../../lib/img";
export default function Product() {
  const { slug } = useParams(), router = useRouter();
  const [p, setP] = useState(), [opts, setOpts] = useState([]), [qty, setQty] = useState(1), [note, setNote] = useState(""), [reviews, setReviews] = useState([]), [shot, setShot] = useState(0);
  useEffect(() => { if (p && !sessionStorage.getItem("v" + p.id)) { sessionStorage.setItem("v" + p.id, "1"); db.rpc("log_view", { p_product: p.id }).then(() => {}); } }, [p]);
  useEffect(() => { if (p) db.rpc("product_reviews", { p_product: p.id }).then(({ data }) => setReviews(data || [])); }, [p]);
  useEffect(() => { db.from("products").select("*").eq("slug", slug).maybeSingle().then(({ data }) => setP(data)); }, [slug]);
  if (p === undefined) return <p>Loading…</p>;
  if (!p) return <p>This product isn’t available.</p>;
  const photos = p.images?.length ? p.images : p.image_url ? [p.image_url] : [];
  const unit = p.price + p.options.filter((o) => opts.includes(o.label)).reduce((s, o) => s + o.price, 0);
  const add = () => { setCart([...getCart(), { id: p.id, name: p.name, unit, qty, opts, note }]); router.push("/cart"); };
  return (<div className="grid gap-8 md:grid-cols-2">
    {photos.length ? <div className="space-y-3">
      <div className="zoom mx-auto w-full max-w-md self-center"><img src={img(photos[shot] || photos[0], 900)} alt={p.name} /></div>
      {photos.length > 1 && <div className="flex flex-wrap justify-center gap-2">{photos.map((u, n) => <button key={u} type="button" aria-label={`Show photo ${n + 1}`} aria-pressed={n === shot} className="rounded-xl border border-pink/30 p-1 aria-pressed:border-2 aria-pressed:border-pink" onClick={() => setShot(n)}><img src={img(u, 150)} alt="" className="h-16 w-16 object-contain" /></button>)}</div>}
    </div> : <div className="aspect-square rounded-3xl bg-pink/10" />}
    <div className="space-y-3">
      <h1 className="text-4xl font-black">{p.name}</h1><p className="text-2xl">{rs(unit)}</p><Heart id={p.id} />
      <p>{p.description}</p>
      {p.options.map((o) => (<label key={o.label} className="block"><input type="checkbox" checked={opts.includes(o.label)} onChange={(e) => setOpts(e.target.checked ? [...opts, o.label] : opts.filter((x) => x !== o.label))} /> {o.label} (+{rs(o.price)})</label>))}
      <textarea className="field" maxLength={300} placeholder="Colours or message" value={note} onChange={(e) => setNote(e.target.value)} />
      <input className="field max-w-24" type="number" min="1" max="50" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(50, Math.floor(+e.target.value) || 1)))} />
      <button className="btn block" onClick={add}>Add to cart</button>
    </div>
    <section><h2 className="text-2xl font-black">Reviews</h2>{!reviews.length && <p>No reviews yet.</p>}{reviews.map((r, n) => <p key={n} className="mt-2"><b>{r.author}</b>, {r.rating} out of 5<br />{r.body}</p>)}</section>
  </div>);
}
