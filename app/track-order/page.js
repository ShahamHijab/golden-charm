"use client";
import { useState } from "react";
import { db, rs } from "../../lib/store";
import Pay from "../../components/pay";
export default function Track() {
  const [r, setR] = useState(""), [pay, setPay] = useState();
  async function go(e) {
    e.preventDefault(); const f = new FormData(e.target);
    const { data } = await db.rpc("track_order", { p_number: f.get("n"), p_phone: f.get("p") });
    setPay(data && ["Pending", "Failed"].includes(data.payment) ? { number: data.number, phone: f.get("p"), amount: data.advance || data.total } : null);
    setR(data ? `${data.number}: ${data.status}, payment ${data.payment}, total ${rs(data.total)}${data.advance ? `, advance ${rs(data.advance)}` : ""}` : "No order matches that number and phone.");
  }
  return (<div className="space-y-4"><form onSubmit={go} className="mx-auto max-w-md space-y-3 rounded-2xl border border-pink/25 bg-card p-6 shadow-xl shadow-pink/10">
    <h1 className="text-3xl font-semibold">Track your order</h1>
    <input className="field" name="n" placeholder="Order number" required />
    <input className="field" name="p" placeholder="Phone used at checkout" required />
    <button className="btn">Track order</button><p role="status">{r}</p>
  </form>{pay && <div className="mx-auto max-w-md"><p>Paying by transfer instead of cash? Send your screenshot here.</p><Pay key={pay.number} {...pay} /></div>}</div>);
}
