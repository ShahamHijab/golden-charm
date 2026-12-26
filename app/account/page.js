"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { db, rs } from "../../lib/store";
function Review({ item }) {
  const [msg, setMsg] = useState("");
  async function send(e) {
    e.preventDefault(); const f = new FormData(e.target);
    const { error } = await db.rpc("submit_review", { p_product: item.id, p_rating: +f.get("r"), p_body: f.get("b") });
    setMsg(error?.message || "Sent. It appears once approved.");
  }
  return (<details><summary className="cursor-pointer underline">Review {item.name}</summary><form onSubmit={send} className="space-y-2">
    <select className="field" name="r" aria-label="Rating">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}</select>
    <textarea className="field" name="b" maxLength={500} required placeholder="Your review" /><button className="btn">Send review</button> <span role="status">{msg}</span></form></details>);
}
export default function Account() {
  const [p, setP] = useState(), [orders, setOrders] = useState([]), [msg, setMsg] = useState(""), router = useRouter();
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, s) => setTimeout(async () => {
      if (!s) return router.push("/login");
      if ((await db.rpc("is_admin")).data) return router.replace("/admin");
      setP((await db.from("profiles").select("*").eq("id", s.user.id).single()).data);
      setOrders((await db.from("orders").select("*").eq("user_id", s.user.id).order("created_at", { ascending: false })).data || []);
    }));
    return () => data.subscription.unsubscribe();
  }, [router]);
  async function save(e) {
    e.preventDefault(); const { password, ...f } = Object.fromEntries(new FormData(e.target));
    let { error } = await db.from("profiles").update(f).eq("id", p.id);
    if (!error && password) ({ error } = await db.auth.updateUser({ password }));
    setMsg(error?.message || "Saved");
  }
  if (!p) return <p>Loading…</p>;
  return (<div className="max-w-xl space-y-4"><h1 className="text-3xl font-semibold">Your account</h1>
    <form onSubmit={save} className="space-y-2">
      {["full_name", "phone", "address"].map((k) => <input key={k} className="field" name={k} placeholder={k.replace("_", " ")} defaultValue={p[k] || ""} />)}
      <input className="field" name="password" type="password" minLength={8} placeholder="New password (optional)" />
      <button className="btn">Save profile</button> <span role="status">{msg}</span></form>
    <h2 className="text-2xl font-semibold">Order history</h2>{!orders.length && <p>No orders yet.</p>}
    {orders.map((o) => <div key={o.id} className="rounded-3xl border border-plum/10 bg-card shadow-sm p-3"><b>{o.number}</b> {o.status}, {rs(o.total)}{o.items.map((i, n) => <p key={n}>{i.qty} × {i.name} {i.opts.join(", ")}</p>)}{o.status === "Delivered" && o.items.filter((i) => i.id).map((i, n) => <Review key={n} item={i} />)}</div>)}
    <button className="underline" onClick={() => db.auth.signOut()}>Sign out</button>
  </div>);
}
