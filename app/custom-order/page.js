"use client";
import { useEffect, useState } from "react";
import { db, rs } from "../../lib/store";
import { uploadPrivate } from "../../lib/private";
import { notify } from "../../lib/notify";
import Pay from "../../components/pay";
import { useSettings } from "../../components/info";
import { colorList } from "../../lib/colors";
export default function Custom() {
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [found, setFound] = useState(), [cities, setCities] = useState([]), [paid, setPaid] = useState(), colors = colorList(useSettings().custom_colors);
  useEffect(() => { db.from("cities").select("*").eq("active", true).then(({ data }) => setCities(data || [])); }, []);
  const data = (e) => { e.preventDefault(); return new FormData(e.target); };
  async function send(e) {
    const f = data(e); setBusy(true);
    try {
      const files = f.getAll("files").filter((x) => x.size);
      if (files.length > 3) throw new Error("Choose up to 3 images");
      const d = { ...Object.fromEntries(f), files: undefined, images: await Promise.all(files.map(uploadPrivate)) };
      const { data: code, error } = await db.rpc("request_custom", { d });
      if (error) throw error;
      setMsg(`Request sent. Your code is ${code}. Save it to see your quote.`); e.target.reset();
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  }
  async function check(e) {
    const f = data(e), code = f.get("code"), phone = f.get("phone");
    const { data: r } = await db.rpc("get_request", { p_code: code, p_phone: phone });
    setFound(r ? { ...r, code, phone } : null);
  }
  async function answer(accept, form) {
    if (accept && !form.reportValidity()) return;
    const f = new FormData(form);
    const { data: num, error } = await db.rpc("answer_quote", { p_code: found.code, p_phone: found.phone, p_accept: accept, p_city: +f.get("city") || null, p_address: f.get("address") });
    if (error) return setMsg(error.message);
    setFound({ ...found, status: accept ? "Accepted" : "Declined", order: num });
    if (num) { notify({ order: num }); setPaid(num); }
  }
  const box = "space-y-3 rounded-2xl border border-pink/25 bg-card p-6 shadow-xl shadow-pink/10";
  return (<div className="grid items-start gap-6 md:grid-cols-2">
    <form onSubmit={send} className={box}><h1 className="text-3xl font-semibold">Request a custom creation</h1>
      <input className="field" name="name" placeholder="Name" required /><input className="field" name="email" type="email" placeholder="Email" required />
      <input className="field" name="phone" placeholder="Phone, 03XXXXXXXXX" pattern="03[0-9]{9}" required />
      <textarea className="field" name="description" placeholder="What should we make?" maxLength={2000} required />
      <select className="field" name="colours" aria-label="Preferred colour" defaultValue=""><option value="">Preferred colour</option>{colors.map((c) => <option key={c} value={c}>{c}</option>)}</select><input className="field" name="quantity" type="number" min="1" max="100" defaultValue="1" required />
      <input className="field" name="budget" placeholder="Budget range in Rs." /><label className="block">Needed by<input className="field" name="needed_by" type="date" /></label>
      <label className="block">Reference images (up to 3, 5 MB each)<input type="file" name="files" multiple accept="image/png,image/jpeg,image/webp" /></label>
      <button className="btn" disabled={busy}>Send request</button><p role="status" className="font-semibold">{msg}</p></form>
    <div className="space-y-4">
      <form onSubmit={check} className={box}><h2 className="text-2xl font-semibold">See your quote</h2><input className="field" name="code" placeholder="Request code" required /><input className="field" name="phone" placeholder="Phone" required /><button className="btn">Check request</button></form>
      {found === null && <p>No request matches those details.</p>}
      {found && <div className={box}><p>Status: {found.status}</p>
        {found.status === "Quoted" && <form className="space-y-2"><p className="text-xl font-bold">{rs(found.quote)} plus delivery, ready in {found.days} days</p>
          <select className="field" name="city" required><option value="">Choose city</option>{cities.map((c) => <option key={c.id} value={c.id}>{c.name} (+{rs(c.fee)})</option>)}</select>
          <textarea className="field" name="address" placeholder="Delivery address" required />
          <button type="button" className="btn" onClick={(e) => answer(true, e.target.form)}>Accept quote</button> <button type="button" className="underline" onClick={(e) => answer(false, e.target.form)}>Decline</button></form>}
        {found.order && <p>Order {found.order}. Pay cash on delivery, or by transfer below.</p>}
        {paid && <Pay number={paid} phone={found.phone} />}</div>}
    </div></div>);
}
