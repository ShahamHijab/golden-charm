import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
const env = process.env;
const admin = () => createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const TEXT = { "Pending confirmation": "We received your order", Confirmed: "Your order is confirmed", "In production": "We started making your order",
  Shipped: "Your order has shipped", Delivered: "Your order was delivered", Cancelled: "Your order was cancelled", Paid: "Payment confirmed", "Advance paid": "We received your advance", Refunded: "Your payment was refunded", Failed: "We could not verify your payment. Please check it and send the screenshot again" };
let mailer;
async function send(mail) {
  mailer ||= nodemailer.createTransport({ service: "gmail", pool: true, maxConnections: 1, auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD } });
  try { await mailer.sendMail({ ...mail, from: `"Golden Charm" <${env.GMAIL_USER}>` }); return true; }
  catch (e) { console.error("Email failed:", e.message); return false; }
}
// sends each order email once, only to the address saved on the order
async function orderMail(db, number) {
  const { data: o } = await db.from("orders").select("*").eq("number", number).maybeSingle();
  if (!o) return;
  for (const state of [o.status, o.payment].filter((s) => TEXT[s])) {
    const id = { key: `order:${o.number}:${state}`, email: o.email };
    if ((await db.from("notification_logs").insert({ ...id, status: "sent" })).error) continue;
    const ok = await send({ to: o.email, subject: `${TEXT[state]} (${o.number})`,
      html: `<p>Hi ${esc(o.name)},</p><p>${TEXT[state]}.</p><p>Order ${o.number}, total Rs. ${o.total / 100}</p><p><a href="${env.SITE_URL}/track-order">Track your order</a></p>` });
    if (!ok) await db.from("notification_logs").delete().match(id);
  }
}
async function all(db, table, cols) {
  const out = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await db.from(table).select(cols).order(cols.split(",")[0]).range(i, i + 999);
    if (error) throw error;
    out.push(...data); if (data.length < 1000) return out;
  }
}
async function launch(db, slug) {
  // claim first so a product is announced only once
  const { data: p } = await db.from("products").update({ announced_at: new Date().toISOString() }).eq("slug", slug).eq("published", true).is("announced_at", null).select().maybeSingle();
  if (!p) return "Saved";
  const found = [...await all(db, "orders", "email"), ...await all(db, "profiles", "email")].filter((r) => r.email);
  const emails = [...new Set(found.map((r) => r.email.toLowerCase()))];
  if (emails.length) await db.from("subscribers").upsert(emails.map((email) => ({ email })), { onConflict: "email", ignoreDuplicates: true });
  const list = (await all(db, "subscribers", "email,token,active")).filter((s) => s.active);
  let failed = 0;
  for (const s of list) {
    const ok = await send({ to: s.email, subject: `New launch: ${p.name}`,
      html: `<h2>${esc(p.name)}</h2>${p.image_url ? `<img src="${esc(p.image_url)}" width="400">` : ""}<p>${esc(p.description)}</p><p>Rs. ${p.price / 100}</p><p><a href="${env.SITE_URL}/product/${p.slug}">See it in the shop</a></p><p><a href="${env.SITE_URL}/api/unsubscribe?t=${s.token}">Unsubscribe</a></p>` });
    if (!ok) failed++;
    await db.from("notification_logs").upsert({ key: `launch:${p.id}`, email: s.email, status: ok ? "sent" : "failed" });
  }
  return `Launch email: ${list.length - failed} sent, ${failed} failed`;
}
async function quoteMail(db, code) {
  const { data: r } = await db.from("custom_requests").select("*").eq("code", code).eq("status", "Quoted").maybeSingle();
  if (r) await send({ to: r.email, subject: `Your quote (${r.code})`,
    html: `<p>Hi ${esc(r.name)}, your custom order quote is Rs. ${r.quote / 100} plus delivery.</p><p>Use code ${r.code} and your phone number at <a href="${env.SITE_URL}/custom-order">our custom order page</a> to accept or decline.</p>` });
}
export async function POST(req) {
  const { order, product, request } = await req.json(), db = admin();
  if (order) { await orderMail(db, order); return Response.json({ message: "Saved" }); }
  const user = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { global: { headers: { Authorization: req.headers.get("authorization") || "" } } });
  if (!(await user.rpc("is_admin")).data) return Response.json({ message: "Not allowed" }, { status: 403 });
  if (request) { await quoteMail(db, request); return Response.json({ message: "Quote saved" }); }
  return Response.json({ message: await launch(db, product) });
}
