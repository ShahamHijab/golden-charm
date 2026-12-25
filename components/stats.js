import { useEffect, useState } from "react";
import { db } from "../lib/store";
export default function Stats({ days }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { db.rpc("product_stats", { p_days: days }).then(({ data }) => setRows(data || [])); }, [days]);
  return (<div className="overflow-x-auto rounded-3xl border border-plum/10 bg-card p-3"><h3 className="font-bold">Views and sales</h3>
    <table className="w-full text-left text-sm"><thead><tr><th>Product</th><th>Views</th><th>Units sold</th></tr></thead><tbody>{rows.map((r, i) => <tr key={i}><td>{r.name}</td><td>{r.views}</td><td>{r.sold}</td></tr>)}</tbody></table></div>);
}
