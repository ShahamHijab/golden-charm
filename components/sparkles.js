"use client";
import { useEffect } from "react";
// fixed positions (not random) so server and browser render the same stars
const STARS = Array.from({ length: 40 }, (_, i) => ({ left: `${(i * 61.8) % 100}%`, top: `${(i * 37.3 + 7) % 100}%`, fontSize: 8 + ((i * 7) % 14), animationDelay: `${(i * 0.37) % 5}s`, animationDuration: `${2.5 + (i % 5) * 0.7}s` }));
export default function Sparkles() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // a little burst of stars wherever someone clicks or taps
    const burst = (e) => {
      for (let i = 0; i < 7; i++) {
        const s = document.createElement("span"), a = (i / 7) * Math.PI * 2;
        s.textContent = "✦"; s.className = "burst"; s.setAttribute("aria-hidden", "true");
        s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--x:${Math.cos(a) * 36}px;--y:${Math.sin(a) * 36}px`;
        s.onanimationend = () => s.remove(); document.body.appendChild(s);
      }
    };
    addEventListener("pointerdown", burst); return () => removeEventListener("pointerdown", burst);
  }, []);
  return <div aria-hidden="true" className="sky">{STARS.map((st, i) => <span key={i} style={st}>✦</span>)}</div>;
}
