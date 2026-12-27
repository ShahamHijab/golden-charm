"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCart } from "../lib/store";
import { Brand } from "./info";
const LINKS = [["/", "Shop"], ["/bouquet", "Build a bouquet"], ["/custom-order", "Custom order"], ["/wishlist", "Favourites"], ["/track-order", "Track order"], ["/account", "Account"]];
export default function Header() {
  const path = usePathname(), [open, setOpen] = useState(false), [count, setCount] = useState(0), [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = () => setCount(getCart().reduce((n, i) => n + i.qty, 0));
    sync(); setOpen(false); addEventListener("cart", sync); return () => removeEventListener("cart", sync);
  }, [path]);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  function toggle() {
    const t = dark ? "light" : "dark"; document.documentElement.dataset.theme = t; setDark(!dark);
    try { localStorage.setItem("theme", t); } catch {}
  }
  const round = "rounded-full border-2 border-plum/10 bg-card px-4 py-2 text-sm font-semibold hover:border-pink";
  return (<header className="sticky top-0 z-20 bg-petal/90 backdrop-blur">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
      <Link href="/" className="mr-auto font-script text-4xl"><Brand /></Link>
      <nav className={`${open ? "grid grid-cols-2" : "hidden"} order-last w-full gap-1 lg:order-none lg:mr-auto lg:flex lg:w-auto`}>
        {LINKS.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined} className="rounded-full px-4 py-2 font-medium hover:bg-pink/10 aria-[current=page]:bg-plum aria-[current=page]:text-petal">{t}</Link>)}
      </nav>
      <button onClick={toggle} aria-label={dark ? "Light mode" : "Dark mode"} className={round}>{dark ? "☀" : "☾"}</button>
      <Link href="/cart" className={round}>Cart{count > 0 && <span className="ml-2 rounded-full bg-sun px-2 text-black">{count}</span>}</Link>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className={`${round} lg:hidden`}>{open ? "Close" : "Menu"}</button>
    </div>
  </header>);
}
