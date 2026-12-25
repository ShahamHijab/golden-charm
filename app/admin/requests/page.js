"use client";
import { useEffect, useState } from "react";
import { db, rs } from "../../../lib/store";
import { view } from "../../../lib/private";
import { notify } from "../../../lib/notify";
export default function Requests() {
  const [rows, setRows] = useState([]), [msg, setMsg] = useState("");
  const load = () => db.from("custom_requests").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows(data || []));
  useEffect(() => { load(); }, []);
  async function quote(e, r) {
    e.preventDefault(); const f = new FormData(e.target);
    const { error } = await db.from("custom_requests").update({ quote: Math.round(f.get("price") * 100), production_days: +f.get("days"), status: "Quoted" }).eq("id", r.id);
    if (error) return setMsg(error.message);
    setMsg(await notify({ request: r.code })); load();
  }
  return (<div className="space-y-3"><h1 className="text-3xl font-extrabold">Custom requests</h1><p role="status">{msg}</p>{!rows.length && <p>No requests yet.</p>}
    {rows.map((r) => (<div key={r.id} className="space-y-2 rounded-3xl border border-plum/10 bg-card p-4">
      <p className="font-bold">{r.code}, {r.status}{r.order_number && `, order ${r.order_number}`}</p><p>{r.name}, {r.phone}, {r.email}</p><p>{r.description}</p>
      <p>Quantity {r.quantity}. Colours: {r.colours || "any"}. Budget: {r.budget || "not given"}. Needed by: {r.needed_by || "no date"}</p>
      {r.images.map((p, i) => <button key={p} className="mr-3 underline" onClick={() => view(p)}>View image {i + 1}</button>)}
      {r.quote && <p>Quoted {rs(r.quote)}</p>}
      {["New", "Quoted"].includes(r.status) && <form onSubmit={(e) => quote(e, r)} className="flex flex-wrap gap-2"><input type="number" name="price" min="1" placeholder="Price in Rs." required /><input type="number" name="days" min="1" placeholder="Days to make" required /><button className="btn">Send quote</button></form>}
    </div>))}</div>);
}
