import { createClient } from "@supabase/supabase-js";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const base = process.env.SITE_URL || "http://localhost:3000";
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data } = await db.from("products").select("slug").eq("published", true);
  return ["", "/bouquet", "/custom-order", ...(data || []).map((p) => `/product/${p.slug}`)].map((u) => ({ url: base + u }));
}
