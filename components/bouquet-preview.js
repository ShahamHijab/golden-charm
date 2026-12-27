import { img } from "../lib/img";
// flower heads form a dome, each on a drawn stem that meets the others at one tie point
function Paper({ wrap, front }) {
  const white = /white/i.test(wrap.name), net = /net/i.test(wrap.name), id = front ? "netF" : "netB";
  const fill = white ? "#f4f0ea" : "#1d1b20", line = white ? "#cfc6ba" : "#55505c";
  const d = front ? "M14 70 Q34 90 50 88 Q66 90 86 70 L62 120 Q50 125 38 120 Z" : "M6 42 Q28 30 50 40 Q72 30 94 42 L62 118 L38 118 Z";
  return (<g>
    {net && <defs><pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M4 0L0 4" stroke={white ? "#b9ad9d" : "#111"} strokeWidth=".35" /></pattern></defs>}
    <path d={d} fill={fill} fillOpacity={net ? 0.3 : 1} stroke={line} strokeWidth=".6" />
    {net ? <><path d={d} fill={`url(#${id})`} />{[[16, 72], [26, 82], [38, 88], [62, 88], [74, 82], [84, 72], [32, 100], [68, 100], [50, 106], [42, 114], [58, 114]].map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={front ? y : y - 28} r="1.1" fill="#fffaf0" stroke="#bfa46a" strokeWidth=".3" />)}</>
      : <path d={front ? "M26 82L44 118M38 89L48 119M62 89L53 119M75 82L57 118" : "M16 44L42 114M32 38L46 112M68 38L54 112M84 44L58 114"} stroke={line} strokeWidth=".5" fill="none" />}
  </g>);
}
const GREEN = "#3f7d4a";
function Extra({ x, i }) {
  const side = i % 2 ? -1 : 1, level = Math.floor(i / 2);
  if (x.image_url) return <image href={img(x.image_url, 300)} x={50 + side * (26 + level * 3) - 10} y={14 + level * 13} width="20" height="20" />;
  if (/butterfly/i.test(x.name)) return (<g transform={`translate(${50 + side * (24 - level * 3)} ${18 + level * 14}) rotate(${side * 15})`} fill="#e7a93c" stroke="#3a2a18" strokeWidth=".4">
    <path d="M0 0C-3 -9 -11 -8 -9 -2C-8 1 -3 1 0 0C3 -9 11 -8 9 -2C8 1 3 1 0 0" /><path d="M0 0C-7 0 -8 7 -4 7C-2 7 0 3 0 0C7 0 8 7 4 7C2 7 0 3 0 0" /><path d="M0 -3V5M0 -3L-2 -7M0 -3L2 -7" fill="none" /></g>);
  const turn = `rotate(${side * (38 + level * 9)} 50 96)`;
  if (/spiral/i.test(x.name)) return <path transform={turn} d="M50 96V40c0-6 8-6 8-1s-8 5-8-1 8-9 8-4-8 5-8-1 8-9 8-4-8 5-8-1" fill="none" stroke="#c9a24b" strokeWidth=".9" strokeLinecap="round" />;
  return <g transform={turn}><path d="M50 96Q39 60 50 20Q61 60 50 96Z" fill="#5a9a5f" /><path d="M50 96V24" stroke="#2f6b3c" strokeWidth=".5" /></g>;
}
export default function Preview({ flowers, wrap, extras = [] }) {
  const n = flowers.length, head = Math.max(18, 34 - n), spread = Math.min(30, 9 + 6 * Math.sqrt(n));
  const spots = flowers.map((f, i) => {
    const r = n === 1 ? 0 : spread * Math.sqrt((i + 0.5) / n), a = i * 2.39996;
    return { ...f, x: 50 + r * Math.cos(a), y: 44 + r * 0.8 * Math.sin(a) };
  }).sort((a, b) => a.y - b.y);
  const flies = (x) => /butterfly/i.test(x.name);
  return (<div className="relative mx-auto aspect-[4/5] w-full max-w-[15rem] overflow-hidden rounded-[2rem] border border-plum/10 bg-gradient-to-b from-pink/15 to-card md:max-w-sm" role="img" aria-label={`Bouquet preview with ${n} flowers`}>
    {!n && <p className="absolute inset-0 grid place-items-center p-6 text-center">Add a flower to start your bouquet</p>}
    <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full">
      {n > 0 && wrap && <Paper wrap={wrap} />}
      {extras.map((x, i) => !flies(x) && <Extra key={i} x={x} i={i} />)}
      {spots.map((s) => <path key={s.key} d={`M${s.x} ${s.y}Q${(s.x + 50) / 2} 70 50 96L${50 - (s.x - 50) / 4} 118`} fill="none" stroke={GREEN} strokeWidth="1.5" strokeLinecap="round" />)}
      {spots.map((s) => <image key={s.key} className="pop" href={img(s.image_url, 300)} x={s.x - head * (s.flower_size === "small" ? 0.325 : 0.5)} y={s.y - head * (s.flower_size === "small" ? 0.325 : 0.5)} width={s.flower_size === "small" ? head * 0.65 : head} height={s.flower_size === "small" ? head * 0.65 : head} />)}
      {n > 0 && wrap && <Paper wrap={wrap} front />}
      {extras.filter(flies).map((x, i) => <Extra key={i} x={x} i={i} />)}
    </svg>
  </div>);
}
