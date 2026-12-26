"use client";
import { useRef, useState } from "react";
// drag to move, slider to resize; positions are fractions of the square frame
export default function Cropper({ src, onDone, onCancel }) {
  const [size, setSize] = useState(), [zoom, setZoom] = useState(1), [pos, setPos] = useState({ x: 0, y: 0 }), [error, setError] = useState("");
  const image = useRef(), drag = useRef();
  const short = size ? Math.min(size.w, size.h) : 1;
  const w = size ? (zoom * size.w) / short : 1, h = size ? (zoom * size.h) / short : 1;
  const left = 0.5 + pos.x - w / 2, top = 0.5 + pos.y - h / 2;
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, ...pos }; };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const box = e.currentTarget.clientWidth;
    setPos({ x: d.x + (e.clientX - d.px) / box, y: d.y + (e.clientY - d.py) / box });
  };
  function done() {
    const c = document.createElement("canvas"); c.width = c.height = 1200;
    try {
      c.getContext("2d").drawImage(image.current, left * 1200, top * 1200, w * 1200, h * 1200);
      c.toBlob((b) => onDone(new File([b], "product", { type: b.type })), "image/webp", 0.9);
    } catch { setError("This photo could not be cropped. Choose it from your device again."); }
  }
  return (<div className="space-y-3">
    <div onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
      className="relative aspect-square w-full cursor-move touch-none select-none overflow-hidden rounded-2xl border border-pink/40 bg-sun/10">
      <img ref={image} src={src} crossOrigin={src.startsWith("blob:") ? undefined : "anonymous"} alt="Photo being cropped" draggable={false}
        onLoad={(e) => setSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })} className="absolute max-w-none"
        style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-t-full border-2 border-dashed border-pink" />
    </div>
    <label className="block text-sm">Size<input type="range" className="w-full" min="0.5" max="3" step="0.01" value={zoom} onChange={(e) => setZoom(+e.target.value)} /></label>
    <p className="text-xs">Drag the photo to move it. The dashed arch shows what shoppers see on the shop page.</p>
    <div className="flex flex-wrap gap-3"><button type="button" className="btn" disabled={!size} onClick={done}>Use this crop</button>
      <button type="button" className="underline" onClick={() => { setZoom(1); setPos({ x: 0, y: 0 }); }}>Reset</button><button type="button" className="underline" onClick={onCancel}>Cancel</button></div>
    <p role="alert">{error}</p>
  </div>);
}
