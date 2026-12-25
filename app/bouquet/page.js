"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { img } from "../../lib/img";
import Preview from "../../components/bouquet-preview";
import { db, rs, getCart, setCart } from "../../lib/store";
export default function Bouquet() {
  const [parts, setParts] = useState([]), [seq, setSeq] = useState([]), [wrapId, setWrap] = useState(""), router = useRouter();
  useEffect(() => { db.from("bouquet_parts").select("*").eq("active", true).order("id").then(({ data }) => { setParts(data || []); (data || []).forEach((p) => { if (p.image_url) new Image().src = img(p.image_url, p.kind === "Flower" ? 300 : 600); }); }); }, []);
  const flowers = parts.filter((p) => p.kind === "Flower"), wraps = parts.filter((p) => p.kind === "Wrapping");
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
  const pick = seq.reduce((m, s) => ({ ...m, [s.id]: (m[s.id] || 0) + 1 }), {}); if (wrapId) pick[wrapId] = 1;
  const unit = parts.reduce((t, p) => t + p.price * (pick[p.id] || 0), 0), stems = seq.length;
  const more = (id) => (pick[id] || 0) < 30 && setSeq([...seq, { id, key: `${Date.now()}-${Math.random()}` }]);
  const less = (id) => { const i = seq.map((s) => s.id).lastIndexOf(id); if (i >= 0) setSeq(seq.filter((_, n) => n !== i)); };
  function add() {
    const opts = parts.filter((p) => pick[p.id]).map((p) => `${pick[p.id]} x ${p.name}`);
    setCart([...getCart(), { name: "Custom bouquet", bouquet: pick, unit, qty: 1, opts }]); router.push("/cart");
  }
  return (<div className="grid items-start gap-6 md:grid-cols-2"><div className="sticky top-20 z-10 md:top-24"><Preview flowers={seq.map((s) => ({ ...byId[s.id], key: s.key }))} wrap={byId[wrapId]} /></div><div className="space-y-3"><h1 className="text-4xl font-extrabold">Build your bouquet</h1>
    {!flowers.length && <p>No flowers are available to choose yet.</p>}
    {flowers.map((p) => (<div key={p.id} className="flex items-center justify-between gap-3 rounded-3xl bg-card p-3 shadow-sm"><span className="flex items-center gap-2">{p.image_url && <img src={img(p.image_url, 100)} alt="" className="h-12 w-12 object-contain" />}{p.name}, {rs(p.price)} each</span>
      <span className="flex items-center gap-3"><button className="btn" aria-label={`Remove ${p.name}`} onClick={() => less(p.id)}>−</button><b>{pick[p.id] || 0}</b><button className="btn" aria-label={`Add ${p.name}`} onClick={() => more(p.id)}>+</button></span></div>))}
    {wraps.length > 0 && <select className="field" aria-label="Wrapping" value={wrapId} onChange={(e) => setWrap(e.target.value)}><option value="">No wrapping</option>{wraps.map((w) => <option key={w.id} value={w.id}>{w.name} (+{rs(w.price)})</option>)}</select>}
    <p className="text-2xl font-bold">{stems} stems, {rs(unit)}</p><button className="btn" disabled={!stems} onClick={add}>Add to cart</button> {stems > 0 && <button className="ml-3 underline" onClick={() => { setSeq([]); setWrap(""); }}>Start over</button>}</div></div>);
}
