"use client";
import { useEffect, useState } from "react";
import { db, rs, getCart, setCart } from "../../lib/store";
import Pay from "../../components/pay";
import { notify } from "../../lib/notify";
export default function Cart() {
  const [cart, set] = useState([]), [cities, setCities] = useState([]), [city, setCity] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [method, setMethod] = useState("cod"), [pay, setPay] = useState(), [gift, setGift] = useState(false);
  useEffect(() => { set(getCart()); db.from("cities").select("*").eq("active", true).order("name").then(({ data }) => setCities(data || [])); }, []);
  const sub = cart.reduce((s, i) => s + i.unit * i.qty, 0), fee = cities.find((c) => c.id == city)?.fee;
  const remove = (n) => { const c = cart.filter((_, i) => i !== n); set(c); setCart(c); };
  async function order(e) {
    e.preventDefault(); setBusy(true);
    const f = Object.fromEntries(new FormData(e.target));
    const { data, error } = await db.rpc("place_order_v2", { p_method: method, p_gift: gift ? { to: f.to, phone: f.to_phone, message: f.message, wrap: f.wrap === "on", hidePrice: f.hide === "on" } : null, p_name: f.name, p_phone: f.phone, p_email: f.email, p_address: f.address, p_city: +city, p_items: cart, p_coupon: f.coupon });
    setBusy(false);
    if (error) return setMsg("Order not placed: " + error.message);
    notify({ order: data.number }); if (method === "transfer" || data.advance) setPay({ number: data.number, phone: f.phone, amount: data.advance || data.total }); setCart([]); set([]); setMsg(`Order ${data.number} received. Total ${rs(data.total)}, ${method === "cod" ? (data.advance ? `this order needs an advance of ${rs(data.advance)} by transfer below, and the rest on delivery` : "pay cash on delivery") : "pay by transfer below"}. Save this number to track it.`);
  }
  return (<div className="max-w-xl space-y-3">
    <h1 className="text-3xl font-semibold">Your cart</h1>
    {msg && <p role="status" className="rounded-3xl border border-plum/10 bg-card shadow-sm p-3 font-semibold">{msg}</p>}
    {pay && <Pay {...pay} />}
    {!cart.length ? <p>Your cart is empty.</p> : <>
      {cart.map((i, n) => (<div key={n} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-card p-3"><span>{i.qty} × {i.name} {i.opts.join(", ")}</span><span>{rs(i.unit * i.qty)} <button className="underline" onClick={() => remove(n)}>Remove</button></span></div>))}
      <form onSubmit={order} className="space-y-2">
        <input className="field" name="name" placeholder="Full name" required />
        <input className="field" name="phone" placeholder="Phone, 03XXXXXXXXX" pattern="03[0-9]{9}" required />
        <input className="field" name="email" type="email" placeholder="Email" required />
        <textarea className="field" name="address" placeholder="Delivery address" required />
        <select className="field" value={city} onChange={(e) => setCity(e.target.value)} required><option value="">Choose city</option>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <input className="field" name="coupon" placeholder="Discount code (optional)" />
        <p>Subtotal {rs(sub)}{fee != null && `, delivery ${rs(fee)}, total ${rs(sub + fee)}`}</p>
        <label className="block"><input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} /> This is a gift</label>
        {gift && <div className="space-y-2 rounded-3xl bg-pink/10 p-3"><input className="field" name="to" placeholder="Recipient name" required /><input className="field" name="to_phone" placeholder="Recipient phone" required />
          <p className="text-sm">Enter the recipient’s address above.</p><textarea className="field" name="message" maxLength={200} placeholder="Message for the card" />
          <label className="block"><input type="checkbox" name="wrap" /> Gift wrap (any fee is added to your total)</label><label className="block"><input type="checkbox" name="hide" /> Don’t show prices in the parcel</label></div>}
        {[["cod", "Cash on delivery"], ["transfer", "Bank or wallet transfer"]].map(([v, t]) => <label key={v} className="block"><input type="radio" name="method" checked={method === v} onChange={() => setMethod(v)} /> {t}</label>)}
        <button className="btn" disabled={busy}>Place order</button>
      </form></>}
  </div>);
}
