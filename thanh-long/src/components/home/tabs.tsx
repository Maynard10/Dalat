"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { Grid, type Contact } from "@/components/shop/card";
import type { Card } from "@/lib/types";
export function ProductTabs({ tabs, c }: { tabs: { id: string; t: string; href: string; items: Card[]; note?: string }[]; c: Contact }) {
  const [a, set] = useState(0), id = useId(), t = tabs[a]; if (!t) return null;
  return (<div>
    <div role="tablist" aria-label="Nhóm sản phẩm" className="flex gap-1 overflow-x-auto noscroll border-b-2 border-petrol-700 max-md:-mx-4 max-md:px-4">{tabs.map((x, i) => <button key={x.id} role="tab" id={`${id}-t${i}`} aria-selected={i === a} aria-controls={`${id}-p`} tabIndex={i === a ? 0 : -1} onClick={() => set(i)} onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { const n = (a + d + tabs.length) % tabs.length; set(n); document.getElementById(`${id}-t${n}`)?.focus(); } }} className={`shrink-0 min-h-12 px-4 font-bold rounded-t-md transition-colors -outline-offset-3 ${i === a ? "bg-petrol-700 text-white" : "text-petrol-700 hover:bg-petrol-50"}`}>{x.t}</button>)}</div>
    <div role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-t${a}`} key={t.id} className="anim-fade pt-6">{t.note && <p className="text-muted mb-5">{t.note}</p>}<Grid items={t.items} c={c} list={"tab:" + t.id} /><p className="mt-8"><Link href={t.href} className="btn btn-o">Xem tất cả sản phẩm nhóm này</Link></p></div>
  </div>);
}
