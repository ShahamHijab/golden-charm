"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { db } from "../lib/store";
let cache;
export const clearSettings = () => { cache = null; };
const load = () => (cache ||= db.from("settings").select("*").then(({ data, error }) => { if (error) cache = null; return Object.fromEntries((data || []).map((r) => [r.key, r.value])); }));
export function useSettings() {
  const [s, set] = useState({});
  useEffect(() => { load().then(set); }, []);
  return s;
}
export function Brand() { return useSettings().brand || "Golden Charm"; }
function Newsletter() {
  const [msg, setMsg] = useState("");
  async function join(e) {
    e.preventDefault();
    const { error } = await db.rpc("subscribe", { p_email: new FormData(e.target).get("email") });
    setMsg(error?.message || "You're on the list.");
  }
  return (<form onSubmit={join} className="mx-auto mb-6 max-w-sm space-y-3"><p className="font-bold">Get an email when we launch something new</p>
    <input className="field" name="email" type="email" placeholder="Email" required /><button className="btn">Subscribe</button> <span role="status">{msg}</span></form>);
}
export function Message() {
  const s = useSettings(), admin = usePathname().startsWith("/admin");
  let phone = (s.whatsapp || "").replace(/\D/g, ""); if (phone.startsWith("0")) phone = "92" + phone.slice(1);
  const user = (s.instagram || "").match(/instagram\.com\/([\w.]+)/)?.[1];
  const links = [phone && ["WhatsApp", `https://wa.me/${phone}?text=${encodeURIComponent("Hi! I have a question about your crafts.")}`], user && ["Instagram", `https://ig.me/m/${user}`]].filter(Boolean);
  if (admin || !links.length) return null;
  return (<details className="fixed bottom-4 right-4 z-30 flex flex-col items-end text-right">
    <summary className="btn cursor-pointer list-none">Message us</summary>
    <div className="mt-2 rounded-3xl border border-plum/10 bg-card p-2 shadow-xl">{links.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="block rounded-full px-4 py-2 font-semibold hover:bg-pink/10">Chat on {name}</a>)}</div>
  </details>);
}
export function Footer() {
  const s = useSettings();
  if (usePathname().startsWith("/admin")) return null;
  return (<footer className="mx-auto max-w-6xl space-y-2 p-4 pb-24 pt-10 text-center text-sm"><div className="stem mb-3" /><Newsletter /><p>{s.footer}</p>{s.return_policy && <details><summary>Return policy</summary>{s.return_policy}</details>}<p>{s.email} {s.phone}</p>
    {["instagram", "facebook"].map((k) => s[k]?.startsWith("https://") && <a key={k} href={s[k]} className="mr-3 underline">{k}</a>)}</footer>);
}
