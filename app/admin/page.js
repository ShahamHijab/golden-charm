"use client";
import { useEffect, useState } from "react";
import { db, rs } from "../../lib/store";
import { notify } from "../../lib/notify";
import { view } from "../../lib/private";
import Stats from "../../components/stats";
import Charts from "../../components/charts";
const STATUS = ["Pending confirmation","Confirmed","In production","Quality check","Ready for dispatch","Shipped","Out for delivery","Delivered","Cancelled","Returned"];
export default function Admin() {
  const [ok, setOk] = useState(false), [orders, setOrders] = useState([]), [days, setDays] = useState(30), [msg, setMsg] = useState("");
  async function load() {
    const { data: admin } = await db.rpc("is_admin"); setOk(!!admin); if (!admin) return;
    setOrders((await db.from("orders").select("*").order("created_at", { ascending: false })).data || []);
  }
  useEffect(() => { load(); }, []);
  async function save(q) { const { error } = await q; setMsg(error ? error.message : "Saved"); load(); }
  const form = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
  async function login(e) { const f = form(e); const { error } = await db.auth.signInWithPassword(f); setMsg(error?.message || ""); load(); }
  if (!ok) return (<form onSubmit={login} className="max-w-sm space-y-2"><h1 className="text-3xl font-black">Owner sign in</h1><input className="field" name="email" type="email" placeholder="Email" required /><input className="field" name="password" type="password" placeholder="Password" required /><button className="btn">Sign in</button><p>{msg}</p></form>);
  return (<div className="space-y-8"><p role="status">{msg}</p>
    <select value={days} onChange={(e) => setDays(+e.target.value)}><option value={1}>Last 24 hours</option><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={36500}>All time</option></select>
    {(() => { const r = orders.filter((o) => Date.now() - new Date(o.created_at) < days * 864e5), sum = (a) => rs(a.reduce((t, o) => t + o.total, 0));
      return <p className="text-lg font-bold">{r.length} orders. Paid revenue {sum(r.filter((o) => o.payment === "Paid" && !["Cancelled", "Returned"].includes(o.status)))}. COD outstanding {rs(r.filter((o) => ["Pending", "Advance paid"].includes(o.payment) && o.method === "cod" && !["Cancelled", "Returned"].includes(o.status)).reduce((t, o) => t + o.total - (o.payment === "Advance paid" ? o.advance : 0), 0))}.</p>; })()}
    <Charts orders={orders.filter((o) => Date.now() - new Date(o.created_at) < days * 864e5)} />
    <Stats days={days} />
    <section><h2 className="text-2xl font-black">Orders</h2>{!orders.length && <p>No orders yet.</p>}
      {orders.map((o) => (<div key={o.id} className="my-2 rounded-3xl border border-plum/10 bg-card shadow-sm p-3">
        <p className="font-bold">{o.number}, {o.name}, {o.phone}, {rs(o.total)}</p><p>{o.address}, {o.city}</p>
        {o.items.map((i, n) => <p key={n}>{i.qty} × {i.name} {i.opts.join(", ")} {i.note}</p>)}
        <select value={o.status} onChange={(e) => save(db.from("orders").update({ status: e.target.value }).eq("id", o.id)).then(() => notify({ order: o.number }))}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        {o.advance > 0 && <b className="mr-3">Advance {rs(o.advance)}</b>}
        {o.gift && <p>Gift for {o.gift.to}, {o.gift.phone}. {o.gift.wrap && "Wrap it. "}{o.gift.hidePrice && "Hide prices. "}{o.gift.message}</p>}
        <a className="mr-3 underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/92${o.phone.slice(1)}?text=${encodeURIComponent(`Hi ${o.name}, your order ${o.number} is now: ${o.status}. Total Rs. ${o.total / 100}.`)}`}>Send WhatsApp update</a>
        <span className="ml-3">Payment: {o.payment}</span>{o.proof && <button className="ml-3 underline" onClick={() => view(o.proof)}>View screenshot</button>}
        {o.payment === "Processing" && [[o.advance ? "Advance paid" : "Paid", "Accept"], ["Failed", "Reject"]].map(([v, t]) => <button key={v} className="ml-3 underline" onClick={() => save(db.from("orders").update({ payment: v }).eq("id", o.id)).then(() => notify({ order: o.number }))}>{t} payment</button>)}
        {["Pending", "Advance paid"].includes(o.payment) && <button className="ml-3 underline" onClick={() => save(db.from("orders").update({ payment: "Paid" }).eq("id", o.id)).then(() => notify({ order: o.number }))}>Mark COD collected</button>}
      </div>))}</section>
  </div>);
}
