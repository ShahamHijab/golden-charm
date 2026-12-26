"use client";
import { useState } from "react";
import { db } from "../../../lib/store";
// Supabase returns at most 1000 rows per request, so read in pages
async function all(table, order) {
  const out = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await db.from(table).select("*").order(order).range(i, i + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    out.push(...data); if (data.length < 1000) return out;
  }
}
const rs = (v) => (v == null ? "" : v / 100);
const day = (v) => (v ? new Date(v).toLocaleDateString("en-CA") : "");
export default function Export() {
  const [from, setFrom] = useState(""), [to, setTo] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  async function download() {
    setBusy(true); setMsg("Preparing your file…");
    try {
      const [{ default: Excel }, orders, people, products, stock, log, materials, requests, subs, cities, coupons] = await Promise.all([import("exceljs"), all("orders", "created_at"), all("profiles", "id"), all("products", "created_at"),
        all("material_stock", "name"), all("material_log", "id"), all("materials", "id"), all("custom_requests", "id"), all("subscribers", "email"), all("cities", "name"), all("coupons", "id")]);
      const within = (v) => (!from || day(v) >= from) && (!to || day(v) <= to);
      const sales = orders.filter((o) => within(o.created_at)), name = Object.fromEntries(materials.map((m) => [m.id, m.name]));
      const sheets = {
        Orders: sales.map((o) => ({ Order: o.number, Date: day(o.created_at), Name: o.name, Phone: o.phone, Email: o.email, City: o.city, Address: o.address, Status: o.status, "Delivery Rs": rs(o.shipping), "Discount Rs": rs(o.discount), "Total Rs": rs(o.total), "Gift for": o.gift?.to || "" })),
        "Order items": sales.flatMap((o) => o.items.map((i) => ({ Order: o.number, Date: day(o.created_at), Item: i.name, Extras: (i.opts || []).join(", "), Note: i.note || "", Qty: i.qty, "Unit Rs": rs(i.unit), "Line Rs": rs(i.unit * i.qty) }))),
        Payments: sales.map((o) => ({ Order: o.number, Date: day(o.created_at), Method: o.method === "cod" ? "Cash on delivery" : "Transfer", Payment: o.payment, "Total Rs": rs(o.total), "Advance Rs": rs(o.advance) })),
        Inventory: stock.map((m) => ({ Material: m.name, Unit: m.unit, "Total ordered": +m.ordered, Used: +m.used, Remaining: m.ordered - m.used, "Spent Rs": +m.spent })),
        "Material history": log.filter((l) => within(l.day)).map((l) => ({ Date: l.day, Material: name[l.material_id], Type: l.kind === "order" ? "Ordered" : "Used", Qty: +l.qty, "Cost Rs": +l.cost, Note: l.note || "" })),
        "Custom requests": requests.filter((r) => within(r.created_at)).map((r) => ({ Code: r.code, Date: day(r.created_at), Name: r.name, Phone: r.phone, Description: r.description, Qty: r.quantity, "Quote Rs": rs(r.quote), Status: r.status, Order: r.order_number || "" })),
        Customers: people.map((p) => ({ Name: p.full_name || "", Email: p.email || "", Phone: p.phone || "", Address: p.address || "" })),
        Subscribers: subs.map((s) => ({ Email: s.email, Subscribed: s.active ? "Yes" : "No" })),
        Products: products.map((p) => ({ Product: p.name, Category: p.category, "Price Rs": rs(p.price), Live: p.published ? "Yes" : "No" })),
        "Delivery fees": cities.map((c) => ({ City: c.name, "Fee Rs": rs(c.fee), Active: c.active ? "Yes" : "No" })),
        Discounts: coupons.map((c) => ({ Code: c.code, Percent: c.percent, Expires: c.expires || "", Active: c.active ? "Yes" : "No" })),
      };
      const book = new Excel.Workbook();
      for (const [title, rows] of Object.entries(sheets)) {
        const sheet = book.addWorksheet(title, { views: [{ state: "frozen", ySplit: 1 }] });
        if (!rows.length) { sheet.addRow(["Nothing to show"]); continue; }
        sheet.columns = Object.keys(rows[0]).map((k) => ({ header: k, key: k, width: ["Address", "Description", "Email"].includes(k) ? 36 : 18 }));
        sheet.addRows(rows); sheet.getRow(1).font = { bold: true };
      }
      const url = URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const a = document.createElement("a"); a.href = url; a.download = `golden-charm-${day(Date.now())}.xlsx`; a.click();
      setMsg("Downloaded.");
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  }
  return (<div className="max-w-xl space-y-4"><h1 className="text-4xl font-semibold">Downloads</h1>
    <p>One Excel file with a separate sheet for orders, payments, inventory, customers and more.</p>
    <div className="grid grid-cols-2 gap-3">{[["From", from, setFrom], ["To", to, setTo]].map(([label, value, set]) => <label key={label} className="block text-sm">{label}<input type="date" className="field" value={value} onChange={(e) => set(e.target.value)} /></label>)}</div>
    <p className="text-sm">Leave the dates empty for everything. Dates apply to orders, payments, requests and material history.</p>
    <button className="btn" onClick={download} disabled={busy}>Download Excel file</button><p role="status">{msg}</p></div>);
}
