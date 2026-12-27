"use client";
import { useState } from "react";
import { colorList } from "../lib/colors";
// the list is saved with the rest of the settings, as one comma-separated value
export default function ColorEditor({ value }) {
  const [list, setList] = useState(() => colorList(value)), [text, setText] = useState("");
  function add() {
    const c = text.replace(/,/g, " ").trim();
    if (c && !list.some((x) => x.toLowerCase() === c.toLowerCase())) setList([...list, c]);
    setText("");
  }
  return (<fieldset className="space-y-2 py-2"><legend className="font-semibold">Custom order colours</legend>
    <input type="hidden" name="custom_colors" value={list.join(",")} />
    <ul className="flex flex-wrap gap-2">{list.map((c) => <li key={c} className="rounded-full bg-pink/10 py-1 pl-4 pr-2">{c} <button type="button" aria-label={`Remove ${c}`} disabled={list.length === 1} className="px-2 text-pink disabled:opacity-30" onClick={() => setList(list.filter((x) => x !== c))}>✕</button></li>)}</ul>
    <div className="flex gap-2"><input className="field" aria-label="New colour" placeholder="Add a colour" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} /><button type="button" className="btn" onClick={add}>Add</button></div>
  </fieldset>);
}
