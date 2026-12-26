"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { img } from "../../lib/img";
import Preview from "../../components/bouquet-preview";
import { db, rs, getCart, setCart } from "../../lib/store";
export default function Bouquet() {
  const [parts, setParts] = useState([]), [seq, setSeq] = useState([]), [wrapId, setWrap] = useState(""), [ready, setReady] = useState([]), router = useRouter();
  useEffect(() => { Promise.all([
    db.from("products").select("id,name,price,stem_url").eq("published", true).eq("category", "Flowers").not("stem_url", "is", null),
    db.from("bouquet_parts").select("*").eq("active", true).eq("kind", "Wrapping").order("id"),
    db.from("products").select("*").eq("published", true).eq("category", "Bouquets"),
  ]).then(([f, w, b]) => { setParts([...(f.data || []).map((x) => ({ ...x, kind: "Flower", image_url: x.stem_url })), ...(w.data || [])]); setReady(b.data || []); }); }, []);
  const flowers = parts.filter((p) => p.kind === "Flower"), wraps = parts.filter((p) => p.kind === "Wrapping");
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
  const pick = seq.reduce((m, s) => ({ ...m, [s.id]: (m[s.id] || 0) + 1 }), {}); if (wrapId) pick[wrapId] = 1;
  const unit = parts.reduce((t, p) => t + p.price * (pick[p.id] || 0), 0), stems = seq.length;
  const wrapKey = wrapId && +wrapId;
  const more = (id) => (pick[id] || 0) < 30 && setSeq([...seq, { id, key: `${Date.now()}-${Math.random()}` }]);
  const less = (id) => { const i = seq.map((s) => s.id).lastIndexOf(id); if (i >= 0) setSeq(seq.filter((_, n) => n !== i)); };
  function add() {
    const opts = parts.filter((p) => pick[p.id]).map((p) => `${pick[p.id]} x ${p.name}`);
    setCart([...getCart(), { name: "Custom bouquet", bouquet: pick, unit, qty: 1, opts }]); router.push("/cart");
  }
  return (<div className="space-y-12">
    {ready.length > 0 && <section><h2 className="mb-4 text-3xl">Ready-made bouquets</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{ready.map((p) => <Link key={p.id} href={`/product/${p.slug}`} className="block text-center"><div className="zoom">{p.image_url && <img src={img(p.image_url, 500)} alt={p.name} />}</div><p className="mt-2 font-bold">{p.name}</p><p className="text-pink">{rs(p.price)}</p></Link>)}</div></section>}
    <div className="grid items-start gap-6 md:grid-cols-2"><div className="sticky top-20 z-10 md:top-24"><Preview flowers={seq.map((s) => ({ ...byId[s.id], key: s.key }))} wrap={byId[wrapKey]} /></div><div className="space-y-3"><h1 className="text-4xl font-semibold">Build your bouquet</h1>
    {!flowers.length && <p>No flowers are available to choose yet.</p>}
    {flowers.map((p) => (<div key={p.id} className="flex items-center justify-between gap-3 rounded-3xl bg-card p-3 shadow-sm"><span className="flex items-center gap-2">{p.image_url && <img src={img(p.image_url, 100)} alt="" className="h-12 w-12 object-contain" />}{p.name}, {rs(p.price)} each</span>
      <span className="flex items-center gap-3"><button className="btn" aria-label={`Remove ${p.name}`} onClick={() => less(p.id)}>−</button><b>{pick[p.id] || 0}</b><button className="btn" aria-label={`Add ${p.name}`} onClick={() => more(p.id)}>+</button></span></div>))}
    {wraps.length > 0 && <select className="field" aria-label="Wrapping" value={wrapId} onChange={(e) => setWrap(e.target.value)}><option value="">No wrapping</option>{wraps.map((w) => <option key={w.id} value={w.id}>{w.name} (+{rs(w.price)})</option>)}</select>}
    <p className="text-2xl font-bold">{stems} stems, {rs(unit)}</p><button className="btn" disabled={!stems} onClick={add}>Add to cart</button> {stems > 0 && <button className="ml-3 underline" onClick={() => { setSeq([]); setWrap(""); }}>Start over</button>}</div></div></div>);
}
