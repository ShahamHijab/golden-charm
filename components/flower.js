"use client";
import { useState } from "react";
const COLORS = ["#ff6f9f", "#ffb23e", "#b99cff", "#ff8a70"];
// an original pipe-cleaner bloom; tap to twist it into another colour
export default function Flower() {
  const [n, setN] = useState(0), color = COLORS[n % COLORS.length];
  return (<button onClick={() => setN(n + 1)} aria-label="Change flower colour" className="float mx-auto w-52 hover:scale-105 md:w-56">
    <svg viewBox="0 0 200 260" fill="none" strokeLinecap="round">
      <path d="M100 170C96 195 110 215 100 250M101 205q35-35 55-20q-20 35-55 20" stroke="#2f9e63" strokeWidth="10" strokeDasharray="1 4" />
      <g style={{ transform: `rotate(${n * 60}deg)`, transformOrigin: "100px 90px", transition: "transform .7s" }}>
        {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M100 90C60 45 75 8 100 12S140 45 100 90" transform={`rotate(${a} 100 90)`} stroke={color} strokeWidth="15" strokeDasharray="0.5 2.5" style={{ transition: "stroke .5s" }} />)}
      </g>
      <circle cx="100" cy="90" r="17" fill="#ffc531" />
    </svg>
  </button>);
}
