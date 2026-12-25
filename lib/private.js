import { db } from "./store";
export async function uploadPrivate(file) {
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${file.type.split("/")[1]}`;
  const { error } = await db.storage.from("private").upload(path, file);
  if (error) throw error;
  return path;
}
export async function view(path) {
  const { data, error } = await db.storage.from("private").createSignedUrl(path, 120);
  if (error) return alert(error.message);
  location.assign(data.signedUrl);
}
