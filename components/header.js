"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCart } from "../lib/store";
import { Brand } from "./info";
const LINKS = [["/", "Shop"], ["/bouquet", "Build a bouquet"], ["/custom-order", "Custom order"], ["/wishlist", "Favourites"], ["/cart", "Cart"], ["/track-order", "Track order"], ["/account", "Account"]];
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
  return (<header className="sticky top-0 z-20 border-b border-pink/25 bg-petal/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
      <Link href="/" className="mr-auto font-display text-2xl font-bold sm:text-3xl"><span className="gild"><Brand /></span></Link>
      <button onClick={toggle} aria-label={dark ? "Light mode" : "Dark mode"} className="rounded-full border border-plum/20 px-3 py-1.5 text-sm"><span aria-hidden="true">{dark ? "☀" : "☾"}</span><span className="ml-1 hidden sm:inline">{dark ? "Light mode" : "Dark mode"}</span></button>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="rounded-full border border-plum/20 px-3 py-1.5 text-sm lg:hidden">Menu{count > 0 && ` (${count})`}</button>
      <nav className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 lg:flex lg:w-auto lg:flex-row`}>
        {LINKS.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined} className="rounded-full px-4 py-1.5 tracking-wide hover:bg-sun/20 aria-[current=page]:bg-pink/15">{t}{h === "/cart" && count > 0 && <span className="ml-1 rounded-full bg-sun px-2 text-sm text-black">{count}</span>}</Link>)}
      </nav>
    </div>
  </header>);
}
