"use client";
import { useEffect, useState } from "react";
import { db } from "../../../lib/store";
const money = (n) => "Rs. " + Math.round(n).toLocaleString("en-PK");
const num = (n) => +(+n).toFixed(2);
export default function Inventory() {
  const [rows, setRows] = useState([]), [log, setLog] = useState([]), [open, setOpen] = useState(), [msg, setMsg] = useState(""), [q, setQ] = useState("");
  const load = () => db.from("material_stock").select("*").order("name").then(({ data, error }) => { setRows(data || []); if (error) setMsg(error.message); });
  const history = (id) => db.from("material_log").select("*").eq("material_id", id).order("day", { ascending: false }).order("id", { ascending: false }).then(({ data }) => setLog(data || []));
  useEffect(() => { load(); }, []);
  const show = (id) => { setOpen(open === id ? null : id); setLog([]); if (open !== id) history(id); };
  async function run(query, form) {
    const { error } = await query; setMsg(error ? error.message : "Saved");
    if (!error) { form?.reset(); load(); if (open) history(open); }
    return !error;
  }
  const read = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
  async function addMaterial(e) {
    const form = e.target, f = read(e);
    const { data, error } = await db.from("materials").insert({ name: f.name.trim(), unit: f.unit.trim(), low_at: +f.low_at || 0 }).select().single();
    if (error) return setMsg(error.code === "23505" ? "That material is already listed. Use “Ordered” on its row." : error.message);
    await run(+f.qty > 0 ? db.from("material_log").insert({ material_id: data.id, kind: "order", qty: +f.qty, cost: +f.cost || 0 }) : Promise.resolve({}), form);
  }
  const record = (e, id, kind) => { const form = e.target, f = read(e); run(db.from("material_log").insert({ material_id: id, kind, qty: +f.qty, cost: +f.cost || 0, note: f.note || null }), form); };
  function exportCsv() {
    const cell = (v) => `"${String(v).replace(/^([=+@-])/, "'$1").replace(/"/g, '""')}"`;
    const lines = [["Material", "Unit", "Ordered", "Used", "Remaining", "Spent"], ...rows.map((r) => [r.name, r.unit, r.ordered, r.used, r.ordered - r.used, r.spent])].map((l) => l.map(cell).join(","));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" })); a.download = "inventory.csv"; a.click();
  }
  const small = "w-20 rounded-lg border border-pink/30 bg-card px-2 py-1", mini = "rounded-full border border-pink/40 px-3 py-1 text-sm hover:bg-sun/30";
  const list = rows.filter((r) => r.name.toLowerCase().includes(q.toLowerCase())), low = rows.filter((r) => r.ordered - r.used <= +r.low_at);
  return (<div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl font-semibold">Inventory</h1><button className={mini} onClick={exportCsv}>Download as spreadsheet</button></div>
    <p>{rows.length} materials, {money(rows.reduce((t, r) => t + +r.spent, 0))} spent in total</p>
    {low.length > 0 && <p className="rounded-2xl bg-sun/30 p-3">Running low: {low.map((r) => r.name).join(", ")}</p>}
    <details className="rounded-3xl border border-pink/30 bg-card p-4"><summary className="cursor-pointer font-medium">+ New material</summary>
      <form onSubmit={addMaterial} className="mt-3 grid gap-2 sm:grid-cols-3">
        <input className="field" name="name" placeholder="Name, e.g. Red pipe cleaners" required /><input className="field" name="unit" placeholder="Unit" defaultValue="pieces" required /><input className="field" name="low_at" type="number" min="0" step="any" placeholder="Warn me at" />
        <input className="field" name="qty" type="number" min="0" step="any" placeholder="Quantity ordered" /><input className="field" name="cost" type="number" min="0" step="any" placeholder="Total cost (Rs.)" /><button className="btn">Add material</button></form></details>
    <p role="status">{msg}</p><input className="field" placeholder="Search materials" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="overflow-x-auto rounded-3xl border border-pink/20 bg-card"><table className="w-full min-w-[40rem] text-left">
      <thead className="bg-sun/20 text-sm"><tr>{["Material", "Total ordered", "Used", "Remaining", "Spent", ""].map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr></thead>
      {list.map((r) => { const left = r.ordered - r.used; return (<tbody key={r.id} className="border-t border-pink/15">
        <tr><td className="p-3 font-medium">{r.name}<span className="block text-xs text-plum/60">{r.unit}</span></td><td className="p-3">{num(r.ordered)}</td>
          <td className="p-3">{num(r.used)}<form onSubmit={(e) => record(e, r.id, "use")} className="mt-1 flex gap-1"><input className={small} name="qty" type="number" min="0.01" step="any" placeholder="Used" aria-label={`Amount of ${r.name} used`} required /><button className={mini}>Add</button></form></td>
          <td className={`p-3 text-xl font-semibold ${left <= +r.low_at ? "text-red-600" : "text-leaf"}`}>{num(left)}</td>
          <td className="p-3">{money(r.spent)}{r.ordered > 0 && <span className="block text-xs text-plum/60">{money(r.spent / r.ordered)} each, average</span>}</td>
          <td className="p-3"><button className={mini} onClick={() => show(r.id)} aria-expanded={open === r.id}>{open === r.id ? "Close" : "Order / history"}</button></td></tr>
        {open === r.id && <tr><td colSpan={6} className="space-y-2 bg-sun/10 p-4">
          <form onSubmit={(e) => record(e, r.id, "order")} className="flex flex-wrap gap-2"><b>New order:</b><input className={small} name="qty" type="number" min="0.01" step="any" placeholder="Qty" required /><input className={small} name="cost" type="number" min="0" step="any" placeholder="Rs." /><input className="rounded-lg border border-pink/30 bg-card px-2 py-1" name="note" placeholder="Supplier or note" /><button className={mini}>Add to stock</button></form>
          {log.map((l) => <p key={l.id} className="text-sm">{l.day}: {l.kind === "order" ? "ordered" : "used"} {num(l.qty)}{+l.cost > 0 && ` for ${money(l.cost)}`} {l.note} <button className="ml-2 underline" onClick={() => confirm("Remove this entry?") && run(db.from("material_log").delete().eq("id", l.id))}>Undo</button></p>)}
          <button className="text-sm underline" onClick={() => confirm(`Delete ${r.name} and its history?`) && run(db.from("materials").delete().eq("id", r.id))}>Delete this material</button></td></tr>}
      </tbody>); })}
    </table>{!list.length && <p className="p-8 text-center">No materials listed.</p>}</div>
  </div>);
}
