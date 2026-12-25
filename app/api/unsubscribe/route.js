import { createClient } from "@supabase/supabase-js";
const page = (body) => new Response(`<!doctype html><meta name="viewport" content="width=device-width">${body}`, { headers: { "content-type": "text/html" } });
// a button, so that email link scanners don't unsubscribe people
export const GET = () => page(`<form method="post"><button>Unsubscribe me</button></form>`);
export async function POST(req) {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { error } = await db.from("subscribers").update({ active: false }).eq("token", new URL(req.url).searchParams.get("t"));
  return page(error ? "That link is not valid." : "You are unsubscribed from new launch emails.");
}
