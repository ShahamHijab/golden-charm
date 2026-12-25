import { img } from "../lib/img";
// flowers spiral out from the middle (golden angle), so any number of stems looks balanced
export default function Preview({ flowers, wrap }) {
  const n = flowers.length, size = Math.max(17, 42 - n * 1.3), spread = Math.min(34, 9 + 6 * Math.sqrt(n));
  const spots = flowers.map((f, i) => {
    const r = n === 1 ? 0 : spread * Math.sqrt((i + 0.5) / n), a = i * 2.39996;
    return { ...f, x: 50 + r * Math.cos(a), y: 48 + r * 0.85 * Math.sin(a), tilt: (r * Math.cos(a)) / 2 };
  });
  return (<div className="relative mx-auto aspect-[4/5] w-full max-w-[15rem] md:max-w-sm overflow-hidden rounded-[2rem] border border-plum/10 bg-gradient-to-b from-pink/15 to-card" role="img" aria-label={`Bouquet preview with ${n} stems`}>
    {!n && <p className="absolute inset-0 grid place-items-center p-6 text-center">Add a flower to start your bouquet</p>}
    <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full">
      {spots.map((s) => <path key={s.key} className="transition-all duration-500" style={{ d: `path("M${s.x} ${s.y} Q50 80 ${50 - (s.x - 50) / 4} 116")` }} d={`M${s.x} ${s.y} Q50 80 ${50 - (s.x - 50) / 4} 116`} fill="none" stroke="#2f8f57" strokeWidth="1.6" strokeLinecap="round" />)}
      {n > 0 && wrap && !wrap.image_url && <path d="M18 68 L50 82 L82 68 L60 112 L40 112Z" className="fill-pink" opacity=".9" />}
    </svg>
    {spots.map((s) => <div key={s.key} className="absolute transition-all duration-500" style={{ left: `${s.x}%`, top: `${s.y / 1.25}%`, width: `${size}%`, zIndex: Math.round(s.y), transform: `translate(-50%,-50%) rotate(${s.tilt}deg)` }}>
      {s.image_url ? <img src={img(s.image_url, 300)} alt="" className="pop w-full drop-shadow-lg" /> : <div className="pop grid aspect-square place-items-center rounded-full bg-sun font-bold text-black">{s.name[0]}</div>}
    </div>)}
    {n > 0 && wrap?.image_url && <img src={img(wrap.image_url, 600)} alt="" className="pop absolute bottom-0 left-[10%] w-4/5" style={{ zIndex: 200 }} />}
  </div>);
}
