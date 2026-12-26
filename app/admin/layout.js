"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { db } from "../../lib/store";
import SignOut from "../../components/sign-out";
const MENU = { "Every day": [["", "◈", "Dashboard"], ["orders", "❒", "Orders"], ["products", "✿", "Products"], ["requests", "✎", "Custom requests"], ["inventory", "▦", "Inventory"], ["export", "⤓", "Downloads"]],
  "Your shop": [["categories", "❖", "Categories"], ["bouquet", "❀", "Bouquet builder"], ["coupons", "✂", "Discounts"], ["shipping", "➤", "Delivery fees"], ["reviews", "★", "Reviews"], ["customers", "☺", "Customers"]],
  "Your website": [["sections", "☰", "Homepage layout"], ["banners", "⚑", "Banners"], ["gallery", "❏", "Customer photos"], ["settings", "⚙", "Settings"]] };
export default function AdminLayout({ children }) {
  const path = usePathname(), [ok, setOk] = useState();
  useEffect(() => { db.rpc("is_admin").then(({ data }) => setOk(!!data)); }, []);
  if (ok === undefined) return <p>Opening your studio…</p>;
  if (!ok) return <p>This area is for the store owner. <a className="underline" href="/login">Sign in</a></p>;
  return (<div className="grid items-start gap-6 md:grid-cols-[13rem_1fr]">
    <nav className="flex gap-2 overflow-x-auto rounded-3xl border border-pink/20 bg-card p-3 md:sticky md:top-24 md:max-h-[calc(100vh-7rem)] md:flex-col md:gap-0.5 md:overflow-y-auto">
      {Object.entries(MENU).map(([group, items]) => <div key={group} className="contents"><p className="hidden px-3 pb-1 pt-3 text-xs text-plum/50 md:block">{group}</p>
        {items.map(([h, icon, label]) => { const href = h ? `/admin/${h}` : "/admin"; return <Link key={label} href={href} aria-current={path === href ? "page" : undefined} className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 hover:bg-sun/20 aria-[current=page]:bg-gradient-to-r aria-[current=page]:from-sun/50 aria-[current=page]:to-sun/10 aria-[current=page]:font-medium"><span aria-hidden="true" className="text-pink">{icon}</span>{label}</Link>; })}</div>)}
      <SignOut /></nav>
    <div className="min-w-0">{children}</div>
  </div>);
}
