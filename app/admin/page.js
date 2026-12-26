"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, rs } from "../../lib/store";
import Charts from "../../components/charts";
import Stats from "../../components/stats";
export default function Dashboard() {
  const [orders, setOrders] = useState([]), [requests, setRequests] = useState(0), [days, setDays] = useState(30), [low, setLow] = useState(0);
  useEffect(() => {
    db.from("orders").select("*").order("created_at", { ascending: false }).then(({ data }) => setOrders(data || []));
    db.from("material_stock").select("*").then(({ data }) => setLow((data || []).filter((m) => m.ordered - m.used <= +m.low_at).length));
    db.from("custom_requests").select("id").eq("status", "New").then(({ data }) => setRequests(data?.length || 0));
  }, []);
  const recent = orders.filter((o) => Date.now() - new Date(o.created_at) < days * 864e5);
  const cards = [["New orders", orders.filter((o) => o.status === "Pending confirmation").length, "orders"], ["Payments to check", orders.filter((o) => o.payment === "Processing").length, "orders"],
    ["Quote requests", requests, "requests"], ["Materials running low", low, "inventory"], ["Money received", rs(recent.filter((o) => o.payment === "Paid" && !["Cancelled", "Returned"].includes(o.status)).reduce((t, o) => t + o.total, 0)), "orders"]];
  return (<div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-pink/30 bg-gradient-to-br from-sun/40 to-transparent p-6"><div><h1 className="text-4xl font-semibold">Your studio ✦</h1><p>Here is what needs you today.</p></div>
      <Link href="/admin/products?new" className="btn">+ Add product</Link></div>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{cards.map(([label, value, to]) => <Link key={label} href={`/admin/${to}`} className="rounded-3xl border border-pink/20 bg-card p-4 hover:-translate-y-1 hover:shadow-lg"><p className="font-display text-3xl font-bold text-pink">{value}</p><p className="text-sm">{label}</p></Link>)}</div>
    <select value={days} onChange={(e) => setDays(+e.target.value)} aria-label="Period"><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={36500}>All time</option></select>
    <Charts orders={recent} /><Stats days={days} />
  </div>);
}
