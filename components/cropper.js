"use client";
import { useRef, useState } from "react";
const START = { zoom: 1, x: 0, y: 0 };
// drag to move, slider to enlarge; the 3:4 frame is always fully covered, so there is never empty space
export default function Cropper({ src, trim, onDone, onCancel }) {
  const [v, setV] = useState(trim || START), [size, setSize] = useState(), [error, setError] = useState("");
  const image = useRef(), drag = useRef();
  const ratio = size ? size.w / size.h : 0.75;
  const w = v.zoom * Math.max(1, ratio / 0.75), h = v.zoom * Math.max(1, 0.75 / ratio);
  const hold = (n, len) => Math.min(0, Math.max(1 - len, n));
  const left = hold((1 - w) / 2 + v.x, w), top = hold((1 - h) / 2 + v.y, h);
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, x: left - (1 - w) / 2, y: top - (1 - h) / 2 }; };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const box = e.currentTarget;
    setV({ ...v, x: d.x + (e.clientX - d.px) / box.clientWidth, y: d.y + (e.clientY - d.py) / box.clientHeight });
  };
  function done() {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 1600;
    try {
      c.getContext("2d").drawImage(image.current, left * c.width, top * c.height, w * c.width, h * c.height);
      c.toBlob((b) => onDone(new File([b], "product", { type: b.type }), v), "image/webp", 0.9);
    } catch { setError("This photo could not be resized. Choose it from your device again."); }
  }
  return (<div className="space-y-3">
    <div onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
      className="relative aspect-[3/4] w-full cursor-move touch-none select-none overflow-hidden rounded-t-full rounded-b-2xl border border-pink/40 bg-sun/10">
      <img ref={image} src={src} crossOrigin={src.startsWith("blob:") ? undefined : "anonymous"} alt="Photo being resized" draggable={false}
        onLoad={(e) => setSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })} className="absolute max-w-none"
        style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }} />
    </div>
    <label className="block text-sm">Size<input type="range" className="w-full" min="1" max="3" step="0.01" value={v.zoom} onChange={(e) => setV({ ...v, zoom: +e.target.value })} /></label>
    <p className="text-xs">Drag the photo to move it. What you see in the arch is what shoppers see.</p>
    <div className="flex flex-wrap gap-3"><button type="button" className="btn" disabled={!size} onClick={done}>Save size</button>
      <button type="button" className="underline" onClick={() => setV(START)}>Reset</button><button type="button" className="underline" onClick={onCancel}>Cancel</button></div>
    <p role="alert">{error}</p>
  </div>);
}
