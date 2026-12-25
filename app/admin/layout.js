import Link from "next/link";
export default function AdminLayout({ children }) {
  return (<><nav className="mb-6 flex gap-2 overflow-x-auto pb-2 font-semibold capitalize">{["", "requests", "products", "categories", "customers", "payments", "shipping", "coupons", "reviews", "bouquet", "banners", "gallery", "sections", "settings", "subscribers"].map((s) => <Link className="whitespace-nowrap rounded-full border border-plum/15 bg-card px-4 py-1.5 hover:border-pink" key={s} href={`/admin/${s}`}>{s || "orders"}</Link>)}</nav>{children}</>);
}
