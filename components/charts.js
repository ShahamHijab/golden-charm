import { rs } from "../lib/store";
function Bars({ title, data, show }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (<div className="rounded-3xl border border-plum/10 bg-card shadow-sm p-3"><h3 className="font-bold">{title}</h3>{!data.length && <p>No sales in this period.</p>}
    {data.map(([k, v]) => <div key={k} className="flex items-center gap-2 text-sm"><span className="w-28 truncate">{k}</span><span className="flex-1"><span className="block h-3 rounded bg-pink" style={{ width: `${(v / max) * 100}%` }} /></span><span>{show(v)}</span></div>)}</div>);
}
export default function Charts({ orders }) {
  const day = {}, top = {};
  for (const o of [...orders].reverse()) {
    if (["Cancelled", "Returned"].includes(o.status)) continue;
    const k = new Date(o.created_at).toLocaleDateString("en-CA"); day[k] = (day[k] || 0) + o.total;
    for (const i of o.items) top[i.name] = (top[i.name] || 0) + i.qty;
  }
  return (<div className="grid gap-3 md:grid-cols-2">
    <Bars title="Order value by day (paid and unpaid)" data={Object.entries(day).slice(-30)} show={rs} />
    <Bars title="Popular products (units)" data={Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 8)} show={String} />
  </div>);
}
