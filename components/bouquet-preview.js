import { img } from "../lib/img";
// every stem meets at one tie point and fans out left and right, like a hand-held bouquet
function Paper({ wrap, front }) {
  const white = /white/i.test(wrap.name), net = /net/i.test(wrap.name), id = front ? "netF" : "netB";
  const fill = white ? "#f4f0ea" : "#1d1b20", line = white ? "#cfc6ba" : "#55505c";
  const d = front ? "M14 70 Q34 90 50 88 Q66 90 86 70 L62 120 Q50 125 38 120 Z" : "M6 42 Q28 30 50 40 Q72 30 94 42 L62 118 L38 118 Z";
  return (<svg viewBox="0 0 100 125" aria-hidden="true" className="absolute inset-0 h-full w-full drop-shadow-md" style={{ zIndex: front ? 100 : 0 }}>
    {net && <defs><pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M4 0L0 4" stroke={white ? "#b9ad9d" : "#111"} strokeWidth=".35" /></pattern></defs>}
    <path d={d} fill={fill} fillOpacity={net ? 0.3 : 1} stroke={line} strokeWidth=".6" />
    {net ? <><path d={d} fill={`url(#${id})`} />{[[16, 72], [26, 82], [38, 88], [62, 88], [74, 82], [84, 72], [32, 100], [68, 100], [50, 106], [42, 114], [58, 114]].map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={front ? y : y - 28} r="1.1" fill="#fffaf0" stroke="#bfa46a" strokeWidth=".3" />)}</>
      : <path d={front ? "M26 82L44 118M38 89L48 119M62 89L53 119M75 82L57 118" : "M16 44L42 114M32 38L46 112M68 38L54 112M84 44L58 114"} stroke={line} strokeWidth=".5" fill="none" />}
  </svg>);
}
export default function Preview({ flowers, wrap }) {
  const n = flowers.length, step = Math.min(14, 60 / Math.max(1, n - 1));
  return (<div className="relative mx-auto aspect-[4/5] w-full max-w-[15rem] overflow-hidden rounded-[2rem] border border-plum/10 bg-gradient-to-b from-pink/15 to-card md:max-w-sm" role="img" aria-label={`Bouquet preview with ${n} stems`}>
    {!n && <p className="absolute inset-0 grid place-items-center p-6 text-center">Add a flower to start your bouquet</p>}
    {n > 0 && wrap && <Paper wrap={wrap} />}
    {flowers.map((f, i) => {
      // 0, -1, +1, -2, +2: each new stem goes to the other side
      const side = (i % 2 ? -1 : 1) * Math.ceil(i / 2), angle = Math.max(-32, Math.min(32, side * step));
      return (<div key={f.key} className="absolute bottom-[10%] left-1/2 transition-all duration-500" style={{ height: `${72 - (i % 3) * 5}%`, zIndex: 10 + i, transformOrigin: "50% 100%", transform: `translateX(-50%) rotate(${angle}deg)` }}>
        <img src={img(f.image_url, 500)} alt="" className="pop h-full w-auto max-w-none drop-shadow-md" /></div>);
    })}
    {n > 0 && wrap && <Paper wrap={wrap} front />}
  </div>);
}
