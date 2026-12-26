"use client";
import { useEffect, useState } from "react";
import Cropper from "../../../components/cropper";
import { db, rs } from "../../../lib/store";
import { upload } from "../../../lib/upload";
import { notify } from "../../../lib/notify";
import { img } from "../../../lib/img";
const BLANK = { name: "", price: "", category: "", description: "", production_days: 5, image_url: "", options: [], featured: false, published: true };
export default function Products() {
  const [rows, setRows] = useState([]), [cats, setCats] = useState([]), [p, setP] = useState(), [file, setFile] = useState(), [preview, setPreview] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [crop, setCrop] = useState("");
  const load = () => db.from("products").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows(data || []));
  const open = (x) => { setP(x); setFile(); setCrop(""); setPreview(x?.image_url || ""); setMsg(""); scrollTo(0, 0); };
  useEffect(() => { load(); db.from("categories").select("name").then(({ data }) => setCats((data || []).map((c) => c.name))); if (location.search === "?new") open(BLANK); }, []);
  const set = (k, v) => setP({ ...p, [k]: v });
  const edit = (x) => open({ ...x, price: x.price / 100, options: x.options.map((o) => ({ label: o.label, price: o.price / 100 })) });
  async function save(e) {
    e.preventDefault(); setBusy(true);
    try {
      const { id, created_at, announced_at, slug, ...rest } = p;
      const row = { ...rest, image_url: file ? await upload(file) : p.image_url, price: Math.round(p.price * 100), production_days: +p.production_days,
        options: p.options.filter((o) => o.label.trim()).map((o) => ({ label: o.label.trim(), price: Math.round(o.price * 100) })) };
      const newSlug = slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36);
      const { error } = await (id ? db.from("products").update(row).eq("id", id) : db.from("products").insert({ ...row, slug: newSlug }));
      if (error) throw error;
      const note = await notify({ product: newSlug }); open(); setMsg(note); load();
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  }
  async function toggle(x) { const { error } = await db.from("products").update({ published: !x.published }).eq("id", x.id); if (error) return setMsg(error.message); if (!x.published) setMsg(await notify({ product: x.slug })); load(); }
  const field = (k, label, props) => <label className="block text-sm">{label}<input className="field" value={p[k] ?? ""} onChange={(e) => set(k, e.target.value)} {...props} /></label>;
  return (<div className="space-y-4">
    <div className="flex items-center justify-between gap-3"><h1 className="text-4xl font-semibold">Products</h1>{!p && <button className="btn" onClick={() => open(BLANK)}>+ Add product</button>}</div>
    <p role="status">{msg}</p>
    {p && <form onSubmit={save} className="grid gap-5 rounded-3xl border border-pink/30 bg-card p-5 shadow-lg lg:grid-cols-[16rem_1fr]">
      <div className="space-y-2">
        {crop ? <Cropper key={crop} src={crop} onCancel={() => setCrop("")} onDone={(f) => { setFile(f); setPreview(URL.createObjectURL(f)); setCrop(""); }} /> : <>
          <label className="grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-t-full rounded-b-2xl border-2 border-dashed border-pink/40 bg-sun/10 text-center">
            {preview ? <img src={preview} alt="Product photo" className="h-full w-full object-cover" /> : <span>✿<br />Tap to add a photo</span>}
            <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = e.target.files[0]; if (f) setCrop(URL.createObjectURL(f)); e.target.value = ""; }} /></label>
          {preview && <button type="button" className="w-full text-sm underline" onClick={() => setCrop(preview)}>Crop or resize this photo</button>}
        </>}
      </div>
      <div className="space-y-3">{field("name", "Product name", { required: true })}
        <div className="grid grid-cols-2 gap-3">{field("price", "Price (Rs.)", { type: "number", min: 0, required: true })}{field("production_days", "Days to make", { type: "number", min: 1, required: true })}</div>
        <label className="block text-sm">Category<select className="field" required value={p.category} onChange={(e) => set("category", e.target.value)}><option value="">Choose one</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="block text-sm">Description<textarea className="field" rows={3} value={p.description || ""} onChange={(e) => set("description", e.target.value)} /></label>
        <p className="text-sm">Optional extras, such as a message card</p>
        {p.options.map((o, i) => <div key={i} className="flex gap-2">{["label", "price"].map((k) => <input key={k} className="field" aria-label={k} placeholder={k === "label" ? "Extra" : "Rs."} type={k === "price" ? "number" : "text"} min="0" value={o[k]} onChange={(e) => set("options", p.options.map((x, n) => n === i ? { ...x, [k]: e.target.value } : x))} />)}<button type="button" aria-label="Remove extra" onClick={() => set("options", p.options.filter((_, n) => n !== i))}>✕</button></div>)}
        <button type="button" className="text-sm underline" onClick={() => set("options", [...p.options, { label: "", price: "" }])}>+ Add an extra</button>
        {[["published", "Show in the shop"], ["featured", "Feature on the homepage"]].map(([k, t]) => <label key={k} className="block"><input type="checkbox" checked={p[k]} onChange={(e) => set(k, e.target.checked)} /> {t}</label>)}
        <button className="btn" disabled={busy || !!crop}>{busy ? "Saving…" : "Save product"}</button> <button type="button" className="ml-3 underline" onClick={() => open()}>Cancel</button></div>
    </form>}
    {!rows.length && !p && <p className="rounded-3xl bg-card p-8 text-center">No products yet. Add your first creation.</p>}
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{rows.map((x) => <div key={x.id} className="rounded-3xl border border-pink/20 bg-card p-3">
      <div className="zoom aspect-square">{x.image_url && <img src={img(x.image_url, 400)} alt="" className="h-full w-full object-cover" />}</div>
      <p className="mt-2 font-display text-xl font-bold">{x.name}</p><p className="text-pink">{rs(x.price)}</p>
      <div className="flex gap-3 text-sm"><button className="underline" onClick={() => edit(x)}>Edit</button><button className="underline" onClick={() => toggle(x)}>{x.published ? "Hide" : "Show"}</button><span className="ml-auto">{x.published ? "Live" : "Hidden"}</span></div></div>)}</div>
  </div>);
}
