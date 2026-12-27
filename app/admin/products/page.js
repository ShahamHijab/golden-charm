"use client";
import { useEffect, useState } from "react";
import Cropper from "../../../components/cropper";
import { db, rs } from "../../../lib/store";
import { upload } from "../../../lib/upload";
import { notify } from "../../../lib/notify";
import { img } from "../../../lib/img";
const BLANK = { name: "", price: "", stem_price: 250, flower_size: "big", category: "", description: "", image_url: "", images: [], options: [], featured: false, published: true };
// cuts away the see-through margin so every stem sits at the same point in the bouquet
async function trimEmpty(file) {
  const bmp = await createImageBitmap(file), c = document.createElement("canvas");
  c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext("2d"); g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let l = c.width, t = c.height, r = 0, b = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  if (r <= l || b <= t) return file;
  const out = document.createElement("canvas"); out.width = r - l + 1; out.height = b - t + 1;
  out.getContext("2d").drawImage(c, l, t, out.width, out.height, 0, 0, out.width, out.height);
  return new Promise((done) => out.toBlob((x) => done(new File([x], "stem.png", { type: "image/png" })), "image/png"));
}
export default function Products() {
  const [rows, setRows] = useState([]), [cats, setCats] = useState([]), [p, setP] = useState(), [photos, setPhotos] = useState([]), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [crop, setCrop] = useState(-1), [stem, setStem] = useState();
  const load = () => db.from("products").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows(data || []));
  const open = (x) => { setP(x); setCrop(-1); setStem(); setPhotos((x?.images?.length ? x.images : x?.image_url ? [x.image_url] : []).map((u) => ({ src: u, view: u }))); setMsg(""); scrollTo(0, 0); };
  useEffect(() => { load(); db.from("categories").select("name").then(({ data }) => setCats((data || []).map((c) => c.name))); if (location.search === "?new") open(BLANK); }, []);
  const set = (k, v) => setP({ ...p, [k]: v });
  const edit = (x) => open({ ...x, price: x.price / 100, stem_price: (x.stem_price ?? 25000) / 100, options: x.options.map((o) => ({ label: o.label, price: o.price / 100 })) });
  const add = (files) => setPhotos((list) => [...list, ...files.map((f) => { const u = URL.createObjectURL(f); return { src: u, view: u, file: f }; })].slice(0, 8));
  const change = (i, x) => setPhotos(photos.map((o, n) => n === i ? { ...o, ...x } : o));
  async function save(e) {
    e.preventDefault(); setBusy(true);
    try {
      const { id, created_at, announced_at, slug, ...rest } = p;
      const images = [];
      for (const x of photos) images.push(x.file ? await upload(x.file) : x.view);
      const row = { ...rest, stem_url: stem ? await upload(stem) : p.stem_url || null, images, image_url: images[0] || "", price: Math.round(p.price * 100), stem_price: Math.round(p.stem_price * 100),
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
        {photos[crop] ? <Cropper key={crop} src={photos[crop].src} trim={photos[crop].trim} onCancel={() => setCrop(-1)} onDone={(file, trim) => { change(crop, { file, trim, view: URL.createObjectURL(file) }); setCrop(-1); }} /> : <>
          {photos.map((x, i) => <div key={x.src} className="rounded-2xl border border-pink/30 p-2">
            <div className="zoom"><img src={x.view} alt={`Product photo ${i + 1}`} /></div>
            <div className="flex flex-wrap gap-3 text-sm">{i ? <button type="button" className="underline" onClick={() => setPhotos([x, ...photos.filter((_, n) => n !== i)])}>Make cover</button> : <b>Cover</b>}
              <button type="button" className="underline" onClick={() => setCrop(i)}>Resize</button>
              <button type="button" className="ml-auto underline" onClick={() => setPhotos(photos.filter((_, n) => n !== i))}>Remove</button></div></div>)}
          {photos.length < 8 && <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-pink/40 bg-sun/10 p-6 text-center">✿<br />Add photos (up to 8)
            <input type="file" multiple className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(e) => { add([...e.target.files]); e.target.value = ""; }} /></label>}
        </>}
      </div>
      <div className="space-y-3">{field("name", "Product name", { required: true })}
        {field("price", "Price (Rs.)", { type: "number", min: 0, required: true })}
        <label className="block text-sm">Category<select className="field" required value={p.category} onChange={(e) => set("category", e.target.value)}><option value="">Choose one</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
        {p.category === "Flowers" && <div className="space-y-2 rounded-2xl border border-pink/30 p-3 text-sm">
          {field("stem_price", "Price per flower in a bouquet (Rs.)", { type: "number", min: 0, required: true })}
          <label className="block">Flower type in bouquet builder<select className="field" value={p.flower_size || "big"} onChange={(e) => set("flower_size", e.target.value)}><option value="big">Big flower</option><option value="small">Small flower</option></select></label>
          <p>Bouquet builder image: the flower head only, PNG with the background removed. The stem is drawn for you.</p>
          {(stem || p.stem_url) && <img src={stem ? URL.createObjectURL(stem) : p.stem_url} alt="Bouquet builder flower" className="h-40" />}
          <input type="file" accept="image/png,image/webp" onChange={async (e) => { const f = e.target.files[0]; if (f) setStem(await trimEmpty(f)); }} />
          {(stem || p.stem_url) && <button type="button" className="underline" onClick={() => { setStem(); set("stem_url", null); }}>Remove from builder</button>}
        </div>}
        <label className="block text-sm">Description<textarea className="field" rows={3} value={p.description || ""} onChange={(e) => set("description", e.target.value)} /></label>
        <p className="text-sm">Optional extras, such as a message card</p>
        {p.options.map((o, i) => <div key={i} className="flex gap-2">{["label", "price"].map((k) => <input key={k} className="field" aria-label={k} placeholder={k === "label" ? "Extra" : "Rs."} type={k === "price" ? "number" : "text"} min="0" value={o[k]} onChange={(e) => set("options", p.options.map((x, n) => n === i ? { ...x, [k]: e.target.value } : x))} />)}<button type="button" aria-label="Remove extra" onClick={() => set("options", p.options.filter((_, n) => n !== i))}>✕</button></div>)}
        <button type="button" className="text-sm underline" onClick={() => set("options", [...p.options, { label: "", price: "" }])}>+ Add an extra</button>
        {[["published", "Show in the shop"], ["featured", "Feature on the homepage"]].map(([k, t]) => <label key={k} className="block"><input type="checkbox" checked={p[k]} onChange={(e) => set(k, e.target.checked)} /> {t}</label>)}
        <button className="btn" disabled={busy || crop >= 0}>{busy ? "Saving…" : "Save product"}</button> <button type="button" className="ml-3 underline" onClick={() => open()}>Cancel</button></div>
    </form>}
    {!rows.length && !p && <p className="rounded-3xl bg-card p-8 text-center">No products yet. Add your first creation.</p>}
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{rows.map((x) => <div key={x.id} className="rounded-3xl border border-pink/20 bg-card p-3">
      <div className="zoom">{x.image_url && <img src={img(x.image_url, 400)} alt="" />}</div>
      <p className="mt-2 font-display text-xl font-bold">{x.name}</p><p className="text-pink">{rs(x.price)}</p>
      <div className="flex gap-3 text-sm"><button className="underline" onClick={() => edit(x)}>Edit</button><button className="underline" onClick={() => toggle(x)}>{x.published ? "Hide" : "Show"}</button><span className="ml-auto">{x.published ? "Live" : "Hidden"}</span></div></div>)}</div>
  </div>);
}
