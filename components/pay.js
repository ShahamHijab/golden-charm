"use client";
import { useState } from "react";
import { db } from "../lib/store";
import { uploadPrivate } from "../lib/private";
import { useSettings } from "./info";
const FIELDS = [["bank_name", "Bank"], ["account_title", "Account name"], ["account_number", "Account number"], ["iban", "IBAN"], ["jazzcash", "JazzCash"], ["easypaisa", "Easypaisa"]];
export default function Pay({ number, phone, amount }) {
  const s = useSettings(), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  async function send(e) {
    e.preventDefault(); setBusy(true);
    try {
      const path = await uploadPrivate(new FormData(e.target).get("shot"));
      const { error } = await db.rpc("submit_proof", { p_number: number, p_phone: phone, p_path: path });
      if (error) throw error;
      setMsg("Screenshot received. We will check it and update your payment status.");
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  }
  if (!FIELDS.some(([k]) => s[k])) return <p>Bank transfer details are not available yet. Please message us.</p>;
  return (<div className="space-y-2 rounded-3xl border border-plum/10 bg-card p-4">
    <p className="font-bold">Pay by transfer, using {number} as the reference</p>
    {amount > 0 && <p>Amount to send: <b>Rs. {(amount / 100).toLocaleString("en-PK")}</b></p>}
    {FIELDS.map(([k, label]) => s[k] && <p key={k}>{label}: <b className="select-all break-all">{s[k]}</b></p>)}
    <form onSubmit={send} className="space-y-2"><label className="block">Payment screenshot<input type="file" name="shot" accept="image/png,image/jpeg,image/webp" required className="block" /></label>
      <button className="btn" disabled={busy}>Submit screenshot</button> <span role="status">{msg}</span></form>
  </div>);
}
