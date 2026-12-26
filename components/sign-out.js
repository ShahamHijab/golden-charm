"use client";
import { db } from "../lib/store";
export default function SignOut() {
  return <button className="whitespace-nowrap rounded-full px-4 py-1.5 underline" onClick={async () => { await db.auth.signOut(); location.assign("/login"); }}>Sign out</button>;
}
