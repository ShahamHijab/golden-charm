import { createClient } from "@supabase/supabase-js";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data: p } = await db.from("products").select("name,description,price,image_url").eq("slug", slug).maybeSingle();
  if (!p) return {};
  const title = `${p.name}, Rs. ${p.price / 100}`, description = p.description || "Handmade to order";
  return { title, description, openGraph: { title, description, images: p.image_url ? [p.image_url] : [] } };
}
export default function Layout({ children }) { return children; }
