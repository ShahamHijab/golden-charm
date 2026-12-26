"use client";
import { useEffect, useState } from "react";
import { db, rs } from "../../../lib/store";
import { view } from "../../../lib/private";
import { notify } from "../../../lib/notify";
const STATUS = ["Pending confirmation","Confirmed","In production","Quality check","Ready for dispatch","Shipped","Out for delivery","Delivered","Cancelled","Returned"];
const TABS = { New: (s) => s === STATUS[0], "In progress": (s) => STATUS.indexOf(s) > 0 && STATUS.indexOf(s) < 7, Finished: (s) => STATUS.indexOf(s) >= 7, All: () => true };
export default function Orders() {
  const [orders, setOrders] = useState([]), [tab, setTab] = useState("New"), [q, setQ] = useState(""), [msg, setMsg] = useState("");
  const load = () => db.from("orders").select("*").order("created_at", { ascending: false }).then(({ data }) => setOrders(data || []));
  useEffect(() => { load(); }, []);
  async function save(o, change) {
    const { error } = await db.from("orders").update(change).eq("id", o.id);
    setMsg(error ? error.message : "Saved"); if (!error) { load(); notify({ order: o.number }); }
  }
  const list = orders.filter((o) => TABS[tab](o.status) && `${o.number} ${o.name} ${o.phone}`.toLowerCase().includes(q.toLowerCase()));
  const chip = "rounded-full border border-pink/30 px-4 py-1.5 text-sm hover:bg-sun/20";
  return (<div className="space-y-3"><h1 className="text-4xl font-semibold">Orders</h1>
    <div className="flex flex-wrap gap-2">{Object.keys(TABS).map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`${chip} aria-pressed:bg-sun/50`}>{t} ({orders.filter((o) => TABS[t](o.status)).length})</button>)}</div>
    <input className="field" placeholder="Search name, phone or order number" value={q} onChange={(e) => setQ(e.target.value)} /><p role="status">{msg}</p>
    {!list.length && <p className="rounded-3xl bg-card p-8 text-center">No orders here.</p>}
    {list.map((o) => (<div key={o.id} className="space-y-3 rounded-3xl border border-pink/20 bg-card p-5 shadow-sm">
      <div className="flex flex-wrap justify-between gap-2"><div><p className="font-display text-2xl font-bold">{o.name}</p><p className="text-sm text-plum/60">{o.number}, {new Date(o.created_at).toLocaleDateString("en-GB")}</p></div>
        <div className="text-right"><p className="text-xl text-pink">{rs(o.total)}</p><p className="text-sm">Payment: {o.payment}{o.advance > 0 && `, advance ${rs(o.advance)}`}</p></div></div>
      <ul>{o.items.map((i, n) => <li key={n}>{i.qty} × {i.name} {i.opts.join(", ")} {i.note}</li>)}</ul>
      <p className="text-sm">{o.phone}. {o.address}, {o.city}</p>
      {o.gift && <p className="rounded-xl bg-sun/20 p-2 text-sm">Gift for {o.gift.to}, {o.gift.phone}. {o.gift.wrap && "Wrap it. "}{o.gift.hidePrice && "Hide prices. "}{o.gift.message}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Order status" value={o.status} onChange={(e) => save(o, { status: e.target.value })}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        {o.proof && <button className={chip} onClick={() => view(o.proof)}>View screenshot</button>}
        {o.payment === "Processing" && <><button className="btn" onClick={() => save(o, { payment: o.advance ? "Advance paid" : "Paid" })}>Accept payment</button><button className={chip} onClick={() => save(o, { payment: "Failed" })}>Reject</button></>}
        {["Pending", "Advance paid"].includes(o.payment) && <button className={chip} onClick={() => save(o, { payment: "Paid" })}>Mark fully paid</button>}
        {["Paid", "Advance paid"].includes(o.payment) && <button className={chip} onClick={() => confirm("Mark this payment as refunded?") && save(o, { payment: "Refunded" })}>Mark refunded</button>}
        <a className={chip} target="_blank" rel="noopener noreferrer" href={`https://wa.me/92${o.phone.slice(1)}?text=${encodeURIComponent(`Hi ${o.name}, your order ${o.number} is now: ${o.status}. Total Rs. ${o.total / 100}.`)}`}>WhatsApp</a>
      </div></div>))}
  </div>);
}
