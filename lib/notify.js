import { db } from "./store";
export async function notify(body) {
  try {
    const { data } = await db.auth.getSession();
    const r = await fetch("/api/notify", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token}` }, body: JSON.stringify(body) });
    return (await r.json()).message;
  } catch { return "Saved, but the email could not be sent"; }
}
