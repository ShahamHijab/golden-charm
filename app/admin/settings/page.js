"use client";
import { useState } from "react";
import { db } from "../../../lib/store";
import { useSettings, clearSettings } from "../../../components/info";
import ColorEditor from "../../../components/color-editor";
const KEYS = ["brand", "email", "phone", "whatsapp", "instagram", "facebook", "footer", "headline", "announcement", "return_policy", "bank_name", "account_title", "account_number", "iban", "jazzcash", "easypaisa", "cod_limit", "advance_percent", "gift_wrap_fee"];
export default function Settings() {
  const s = useSettings(), [msg, setMsg] = useState("");
  async function save(e) {
    e.preventDefault();
    const rows = [...new FormData(e.target)].map(([key, value]) => ({ key, value }));
    const { error } = await db.from("settings").upsert(rows, { onConflict: "key" });
    clearSettings(); setMsg(error?.message || "Saved");
  }
  return (<form onSubmit={save} className="max-w-md space-y-2"><h1 className="text-3xl font-semibold">Store settings</h1>
    {KEYS.map((k) => <label key={k} className="block">{k.replace("_", " ")}<input className="field" name={k} defaultValue={s[k] || ""} key={s[k]} /></label>)}
    <ColorEditor key={s.custom_colors} value={s.custom_colors} />
    <button className="btn">Save settings</button> <span role="status">{msg}</span></form>);
}
