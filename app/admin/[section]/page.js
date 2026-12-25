"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { db } from "../../../lib/store";
import { notify } from "../../../lib/notify";
import { upload } from "../../../lib/upload";
// field types: text, number, money (entered in Rs.), bool, json, image, date, or a list of choices
const S = {
  products: { add: 1, del: 0, f: { name: "text", slug: "text", category: "category", description: "text", price: "money", image_url: "image", options: "json", production_days: "number", featured: "bool", published: "bool" } },
  categories: { add: 1, del: 1, f: { name: "text", image_url: "image", active: "bool" } },
  shipping: { t: "cities", add: 1, del: 1, f: { name: "text", fee: "money", active: "bool" } },
  coupons: { add: 1, del: 1, f: { code: "text", percent: "number", expires: "date", active: "bool" } },
  payments: { t: "orders", f: { payment: ["Pending", "Processing", "Advance paid", "Paid", "Failed", "Refunded", "Partially refunded"], payment_ref: "text" }, show: ["number", "name", "total"] },
  customers: { t: "profiles", f: { full_name: "text", phone: "text" }, show: ["email"] },
  reviews: { del: 1, f: { approved: "bool" }, show: ["author", "rating", "body"] },
  banners: { add: 1, del: 1, f: { title: "text", image_url: "image", link: "text", starts: "date", ends: "date", active: "bool" } },
  sections: { t: "homepage_sections", add: 1, del: 1, f: { kind: ["headline", "banners", "categories", "featured", "new", "products", "gallery", "text"], title: "text", body: "text", position: "number", visible: "bool" } },
  subscribers: { add: 1, f: { email: "text", active: "bool" } },
  gallery: { add: 1, del: 1, f: { image_url: "image", caption: "text", position: "number", visible: "bool" } },
  bouquet: { t: "bouquet_parts", add: 1, del: 1, f: { name: "text", kind: ["Flower", "Wrapping"], price: "money", image_url: "image", active: "bool" } },
  content: { t: "settings", add: 1, del: 1, f: { key: "text", value: "text" } },
};
export default function Section() {
  const { section } = useParams(), c = S[section], table = c?.t || section;
  const [rows, setRows] = useState([]), [cats, setCats] = useState([]), [msg, setMsg] = useState(""), [n, setN] = useState(0);
  useEffect(() => { if (!c) return; db.from(table).select("*").then(({ data, error }) => { setRows((data || []).sort((a, b) => (a.position ?? 0) - (b.position ?? 0))); setMsg(error?.message || ""); });
    db.from("categories").select("name").then(({ data }) => setCats((data || []).map((x) => x.name))); }, [table, n, c]);
  if (!c) return <p>Page not found.</p>;
  const done = ({ error }) => { setMsg(error ? error.message : "Saved"); if (!error) setN(n + 1); };
  async function submit(e, row) {
    e.preventDefault(); const fd = new FormData(e.target), out = {};
    try {
      for (const [k, type] of Object.entries(c.f)) {
        const v = fd.get(k);
        if (type === "bool") out[k] = v === "on";
        else if (type === "money") out[k] = Math.round(v * 100);
        else if (type === "number") out[k] = Number(v);
        else if (type === "json") out[k] = JSON.parse(v || "[]");
        else if (type === "image") { const file = fd.get(k + "_file"); out[k] = file.size ? await upload(file) : v; }
        else out[k] = v || null;
      }
    } catch (err) { return setMsg(err.message); }
    const res = await (row ? db.from(table).update(out).eq(section === "subscribers" ? "email" : "id", section === "subscribers" ? row.email : row.id) : db.from(table).insert(out));
    done(res);
    if (res.error) return;
    if (section === "payments") await notify({ order: row.number });
    if (section === "products") setMsg(await notify({ product: out.slug }));
  }
  async function move(i, step) {
    const list = [...rows]; [list[i], list[i + step]] = [list[i + step], list[i]];
    const r = await Promise.all(list.map((x, pos) => db.from(table).update({ position: pos + 1 }).eq("id", x.id)));
    done({ error: r.find((x) => x.error)?.error });
  }
  const input = (k, type, v) => {
    const list = type === "category" ? cats : Array.isArray(type) && type;
    if (list) return <select className="field" name={k} defaultValue={v} required>{list.map((o) => <option key={o}>{o}</option>)}</select>;
    if (type === "bool") return <input type="checkbox" name={k} defaultChecked={v ?? true} />;
    if (type === "image") return <span className="block">{v && <img src={v} alt="" className="h-16" />}<input type="hidden" name={k} defaultValue={v || ""} /><input type="file" name={k + "_file"} accept="image/png,image/jpeg,image/webp" /></span>;
    return <input className="field" name={k} type={type === "money" ? "number" : type === "json" ? "text" : type} step="any" required={["name", "slug", "code", "key", "price", "fee", "percent"].includes(k)}
      defaultValue={type === "money" ? (v ?? 0) / 100 : type === "json" ? JSON.stringify(v || []) : v ?? ""} />;
  };
  const card = (row, i) => (<form key={row ? `${row.id || row.email}-${n}` : `new-${n}`} onSubmit={(e) => submit(e, row)} className="space-y-1 rounded-3xl border border-plum/10 bg-card shadow-sm p-3">
    {row && c.show?.map((k) => <p key={k}>{k}: {k === "total" ? "Rs. " + row[k] / 100 : row[k]}</p>)}
    {Object.entries(c.f).map(([k, type]) => <label key={k} className="block text-sm">{k.replace("_", " ")} {input(k, type, row?.[k])}</label>)}
    <button className="btn">{row ? "Save" : "Add"}</button>
    {row && section === "sections" && <span className="ml-3">{i > 0 && <button type="button" className="mr-3 underline" onClick={() => move(i, -1)}>Move up</button>}{i < rows.length - 1 && <button type="button" className="underline" onClick={() => move(i, 1)}>Move down</button>}</span>}
    {row && c.del ? <button type="button" className="ml-3 underline" onClick={async () => done(await db.from(table).delete().eq("id", row.id))}>Delete</button> : null}
  </form>);
  return (<div className="space-y-3"><h1 className="text-3xl font-black capitalize">{section}</h1><p role="status">{msg}</p>
    {c.add && <details><summary className="cursor-pointer font-bold">Add new</summary>{card()}</details>}
    {!rows.length && <p>Nothing here yet.</p>}<div className="grid gap-3">{rows.map(card)}</div></div>);
}
