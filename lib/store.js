import { createClient } from "@supabase/supabase-js";
export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const rs = (p) => "Rs. " + (p / 100).toLocaleString("en-PK");
export const getCart = () => { try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; } };
export const setCart = (c) => { localStorage.setItem("cart", JSON.stringify(c)); dispatchEvent(new Event("cart")); };
