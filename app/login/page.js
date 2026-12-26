"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "../../lib/store";
export default function Login() {
  const [mode, setMode] = useState("in"), [msg, setMsg] = useState(""), router = useRouter();
  async function go(e) {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), back = location.origin + "/account";
    const r = mode === "in" ? await db.auth.signInWithPassword(f)
      : mode === "up" ? await db.auth.signUp({ email: f.email, password: f.password, options: { emailRedirectTo: back, data: { full_name: f.name, phone: f.phone } } })
      : await db.auth.resetPasswordForEmail(f.email, { redirectTo: back });
    if (r.error) return setMsg(r.error.message);
    if (mode === "in") return router.push("/account");
    setMsg("Check your email for the link.");
  }
  async function social(provider) {
    const { error } = await db.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + "/account" } });
    if (error) setMsg(error.message);
  }
  return (<form onSubmit={go} className="mx-auto max-w-sm space-y-3 rounded-2xl border border-pink/25 bg-card p-6 shadow-xl shadow-pink/10">
    <h1 className="text-3xl font-semibold">{{ in: "Sign in", up: "Create account", reset: "Reset password" }[mode]}</h1>
    {mode !== "reset" && <div className="space-y-2">
      {[["google", "Google"], ["facebook", "Facebook"]].map(([id, name]) => <button type="button" key={id} className="field font-semibold" onClick={() => social(id)}>Continue with {name}</button>)}
      <p className="text-center">or use your email</p></div>}
    {mode === "up" && <><input className="field" name="name" placeholder="Full name" required /><input className="field" name="phone" placeholder="Phone" required /></>}
    <input className="field" name="email" type="email" placeholder="Email" required />
    {mode !== "reset" && <input className="field" name="password" type="password" placeholder="Password" minLength={8} required />}
    <button className="btn">{{ in: "Sign in", up: "Create account", reset: "Send reset link" }[mode]}</button>
    <p role="status">{msg}</p>
    {[["in", "Sign in"], ["up", "Create account"], ["reset", "Forgot password"]].filter(([m]) => m !== mode).map(([m, t]) => <button type="button" key={m} className="mr-4 underline" onClick={() => { setMode(m); setMsg(""); }}>{t}</button>)}
  </form>);
}
