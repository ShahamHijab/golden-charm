"use client";
import { useEffect, useState } from "react";
import { db } from "../lib/store";
const local = () => { try { return JSON.parse(localStorage.getItem("wish")) || []; } catch { return []; } };
let cache;
const user = async () => (await db.auth.getSession()).data.session?.user;
async function load() {
  if (!(await user())) return local();
  if (local().length) { for (const id of local()) await db.from("wishlists").insert({ product_id: id }); localStorage.removeItem("wish"); }
  return ((await db.from("wishlists").select("product_id")).data || []).map((r) => r.product_id);
}
export function useWish() {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    const sync = () => (cache ||= load()).then(setIds);
    const reset = () => { cache = null; sync(); };
    sync(); addEventListener("wish", sync);
    const { data } = db.auth.onAuthStateChange((e) => (e === "SIGNED_IN" || e === "SIGNED_OUT") && setTimeout(reset));
    return () => { removeEventListener("wish", sync); data.subscription.unsubscribe(); };
  }, []);
  return ids;
}
export default function Heart({ id, className = "" }) {
  const ids = useWish(), on = ids.includes(id);
  async function toggle(e) {
    e.preventDefault();
    const now = await (cache ||= load()), next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
    if (await user()) await (now.includes(id) ? db.from("wishlists").delete().eq("product_id", id) : db.from("wishlists").insert({ product_id: id }));
    else localStorage.setItem("wish", JSON.stringify(next));
    cache = Promise.resolve(next); dispatchEvent(new Event("wish"));
  }
  return <button onClick={toggle} aria-pressed={on} aria-label="Favourite" className={`h-10 w-10 rounded-full bg-card text-2xl leading-none text-pink shadow hover:scale-110 ${className}`}>{on ? "♥" : "♡"}</button>;
}
