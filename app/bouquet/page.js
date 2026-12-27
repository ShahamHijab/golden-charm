"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { img } from "../../lib/img";
import Preview from "../../components/bouquet-preview";
import { db, rs, getCart, setCart } from "../../lib/store";
function Row({ p, count, full, onLess, onMore }) {
  return (<div className="flex items-center justify-between gap-3 rounded-3xl bg-card p-3 shadow-sm"><span className="flex items-center gap-2">{p.image_url && <img src={img(p.image_url, 100)} alt="" className="h-12 w-12 object-contain" />}{p.name}, {rs(p.price)} each</span>
    <span className="flex items-center gap-3"><button className="btn" aria-label={`Remove ${p.name}`} disabled={!count} onClick={onLess}>−</button><b>{count}</b><button className="btn" aria-label={`Add ${p.name}`} disabled={full} onClick={onMore}>+</button></span></div>);
}
export default function Bouquet() {
  const [parts, setParts] = useState([]), [seq, setSeq] = useState([]), [wrapId, setWrap] = useState(""), [ready, setReady] = useState([]), [want, setWant] = useState({ big: 0, small: 0 }), router = useRouter();
  useEffect(() => { Promise.all([
    db.from("products").select("id,name,price:stem_price,stem_url,flower_size").eq("published", true).eq("category", "Flowers").not("stem_url", "is", null),
    db.from("bouquet_parts").select("*").eq("active", true).in("kind", ["Wrapping", "Extra"]).order("id"),
    db.from("products").select("*").eq("published", true).eq("category", "Bouquets"),
  ]).then(([f, w, b]) => { setParts([...(f.data || []).map((x) => ({ ...x, kind: "Flower", image_url: x.stem_url })), ...(w.data || [])]); setReady(b.data || []); }); }, []);
  const flowers = parts.filter((p) => p.kind === "Flower"), wraps = parts.filter((p) => p.kind === "Wrapping"), extras = parts.filter((p) => p.kind === "Extra");
  const [added, setAdded] = useState({});
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
  const pick = seq.reduce((m, s) => ({ ...m, [s.id]: (m[s.id] || 0) + 1 }), {}); if (wrapId) pick[wrapId] = 1;
  extras.forEach((x) => { if (added[x.id]) pick[x.id] = added[x.id]; });
  const extra = (id, step) => setAdded({ ...added, [id]: Math.max(0, Math.min(10, (added[id] || 0) + step)) });
  const unit = parts.reduce((t, p) => t + p.price * (pick[p.id] || 0), 0), stems = seq.length;
  const wrapKey = wrapId && +wrapId;
  const size = want.big + want.small, chosen = (type) => seq.filter((s) => byId[s.id]?.flower_size === type).length;
  const complete = want.big > 0 && want.small > 0 && chosen("big") === want.big && chosen("small") === want.small;
  // lowering a count drops the latest picks of that type
  const choose = (type, c) => { let kept = 0; setWant({ ...want, [type]: c }); setSeq(seq.filter((s) => byId[s.id]?.flower_size !== type || ++kept <= c)); };
  const more = (id) => chosen(byId[id].flower_size) < want[byId[id].flower_size] && setSeq([...seq, { id, key: `${Date.now()}-${Math.random()}` }]);
  const less = (id) => { const i = seq.map((s) => s.id).lastIndexOf(id); if (i >= 0) setSeq(seq.filter((_, n) => n !== i)); };
  function add() {
    const opts = parts.filter((p) => pick[p.id]).map((p) => `${pick[p.id]} x ${p.name}`);
    setCart([...getCart(), { name: "Custom bouquet", bouquet: pick, unit, qty: 1, opts }]); router.push("/cart");
  }
  return (<div className="space-y-12">
    {ready.length > 0 && <section><h2 className="mb-4 text-3xl">Ready-made bouquets</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{ready.map((p) => <Link key={p.id} href={`/product/${p.slug}`} className="block text-center"><div className="zoom">{p.image_url && <img src={img(p.image_url, 500)} alt={p.name} />}</div><p className="mt-2 font-bold">{p.name}</p><p className="text-pink">{rs(p.price)}</p></Link>)}</div></section>}
    <div className="grid items-start gap-6 md:grid-cols-2"><div className="sticky top-20 z-10 md:top-24"><Preview flowers={seq.map((s) => ({ ...byId[s.id], key: s.key }))} wrap={byId[wrapKey]} extras={extras.flatMap((x) => Array(added[x.id] || 0).fill(x))} /></div><div className="space-y-3"><h1 className="text-4xl font-semibold">Build your bouquet</h1>
    <h3 className="text-xl font-bold">1. How many flowers?</h3>
    <div className="grid grid-cols-2 gap-3">{["big", "small"].map((t) => <label key={t} className="block capitalize">{t} flowers<select className="field" value={want[t]} onChange={(e) => choose(t, +e.target.value)}><option value={0} disabled>Choose 1 to 6</option>{[1, 2, 3, 4, 5, 6].map((c) => <option key={c} value={c}>{c}</option>)}</select></label>)}</div>
    {["big", "small"].map((t) => <div key={t} className="space-y-3"><h3 className="text-xl font-bold capitalize">{t} flowers {want[t] > 0 && `(${chosen(t)} of ${want[t]})`}</h3>
      {!flowers.some((p) => p.flower_size === t) && <p>No {t} flowers are available yet.</p>}
      {flowers.filter((p) => p.flower_size === t).map((p) => <Row key={p.id} p={p} count={pick[p.id] || 0} full={chosen(t) >= want[t]} onLess={() => less(p.id)} onMore={() => more(p.id)} />)}</div>)}
    {wraps.length > 0 && <><h3 className="text-xl font-bold">2. Wrapping</h3><select className="field" aria-label="Wrapping" value={wrapId} onChange={(e) => setWrap(e.target.value)}><option value="">No wrapping</option>{wraps.map((w) => <option key={w.id} value={w.id}>{w.name} (+{rs(w.price)})</option>)}</select></>}
    {extras.length > 0 && <h3 className="text-xl font-bold">3. Extra details</h3>}
    {extras.map((p) => <Row key={p.id} p={p} count={added[p.id] || 0} full={(added[p.id] || 0) >= 10} onLess={() => extra(p.id, -1)} onMore={() => extra(p.id, 1)} />)}
    <p className="text-2xl font-bold">Total {rs(unit)}</p>
    {!complete && <p className="text-sm">{want.big && want.small ? `Still to add: ${want.big - chosen("big")} big, ${want.small - chosen("small")} small.` : "Choose how many big and small flowers to start."}</p>}
    <button className="btn" disabled={!complete} onClick={add}>Add to cart</button> {(size > 0 || stems > 0) && <button className="ml-3 underline" onClick={() => { setWant({ big: 0, small: 0 }); setSeq([]); setWrap(""); setAdded({}); }}>Start over</button>}</div></div></div>);
}
