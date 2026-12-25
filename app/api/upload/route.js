import { createClient } from "@supabase/supabase-js";
import { createHash } from "crypto";
// signs an upload only for the signed-in admin; the secret never reaches the browser
export async function POST(req) {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { global: { headers: { Authorization: req.headers.get("authorization") || "" } } });
  const { data: ok } = await sb.rpc("is_admin");
  if (!ok) return Response.json({ error: "Not allowed" }, { status: 403 });
  const timestamp = Math.floor(Date.now() / 1000), folder = "xyz-store", allowed_formats = "jpg,png,webp";
  const signature = createHash("sha1").update(`allowed_formats=${allowed_formats}&folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`).digest("hex");
  return Response.json({ timestamp, folder, allowed_formats, signature, api_key: process.env.CLOUDINARY_API_KEY, cloud: process.env.CLOUDINARY_CLOUD_NAME });
}
