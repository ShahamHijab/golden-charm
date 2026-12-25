import { db } from "./store";
export async function upload(file) {
  const { data } = await db.auth.getSession();
  const s = await (await fetch("/api/upload", { method: "POST", headers: { authorization: `Bearer ${data.session?.access_token}` } })).json();
  if (s.error) throw new Error(s.error);
  const { cloud, ...fields } = s, body = new FormData();
  Object.entries({ ...fields, file }).forEach(([k, v]) => body.append(k, v));
  const r = await (await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body })).json();
  if (r.error) throw new Error(r.error.message);
  return r.secure_url;
}
