"use client";
import { useState } from "react";
import { ClipboardPlus, Minus, Phone, Plus, ReceiptText } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ZaloLink } from "@/components/site/zalo";
import { askPrice } from "@/lib/message";
import { store, toast, track } from "@/lib/client";
import type { Card } from "@/lib/types";
import { LeadForm } from "./lead-form";

export function Qty({ v, set, unit, id }: { v: number; set: (n: number) => void; unit?: string; id?: string }) {
  const b = "grid place-items-center size-11 text-petrol-700 hover:bg-petrol-50 disabled:opacity-40";
  return <div className="inline-flex items-center border border-petrol-200 rounded-md bg-white"><button type="button" className={b} aria-label="Bớt" disabled={v <= 1} onClick={() => set(Math.max(1, v - 1))}><Minus className="size-4" aria-hidden /></button>
    <input id={id} aria-label={"Số lượng" + (unit ? ` (${unit})` : "")} inputMode="numeric" value={v} onChange={(e) => set(Math.min(99999, Math.max(1, parseInt(e.target.value.replace(/\D/g, "")) || 1)))} className="w-12 text-center font-bold spec h-11 bg-transparent" /><button type="button" className={b} aria-label="Thêm" onClick={() => set(v + 1)}><Plus className="size-4" aria-hidden /></button></div>;
}
export function Variants({ p, v, set }: { p: Pick<Card, "variants" | "variant_label" | "slug">; v: string; set: (s: string) => void }) {
  if (!p.variants.length) return null;
  return <fieldset><legend className="lbl">{p.variant_label}: <span className="font-normal text-muted">{v || "chưa chọn"}</span></legend><div className="flex flex-wrap gap-2">{p.variants.map((x) => <label key={x} className="relative"><input type="radio" name={"v-" + p.slug} value={x} checked={v === x} onChange={() => set(x)} className="peer sr-only" /><span className="flex items-center min-h-11 px-3.5 border-2 rounded-md font-semibold spec border-line bg-white hover:border-petrol-500 peer-checked:border-petrol-700 peer-checked:bg-petrol-700 peer-checked:text-white peer-focus-visible:outline-3 outline-yellow-500">{x}</span></label>)}</div></fieldset>;
}
export const addQuote = (p: Card, spec: string, qty: number) => { store.add({ slug: p.slug, name: p.name, spec, qty, unit: p.unit, image: p.image }); track("add_to_quote", { item: p.slug, label: spec }); toast("Đã thêm vào danh sách báo giá", { label: "Xem", href: "/bao-gia" }); };

/** Chọn quy cách + số lượng → câu hỏi giá được soạn sẵn, giữ nguyên lựa chọn ở mọi kênh liên hệ. */
export function AskBody({ p, phone, zalo, spec0 = "", qty0 = 1 }: { p: Card; phone: string; zalo: string; spec0?: string; qty0?: number }) {
  const [v, setV] = useState(spec0), [n, setN] = useState(qty0), msg = askPrice({ name: p.name, spec: v, qty: n, unit: p.unit });
  return (<div className="grid gap-5">
    <Variants p={p} v={v} set={setV} />
    <div className="flex items-center gap-3"><span className="font-bold">Số lượng</span><Qty v={n} set={setN} unit={p.unit} /><span className="text-muted">{p.unit}</span></div>
    <blockquote className="bg-petrol-50 border-l-4 border-yellow-500 p-4 text-[1.02rem]" aria-live="polite">{msg}</blockquote>
    <div className="grid grid-cols-2 gap-2"><a href={`tel:${phone}`} data-ev="click_call" data-item={p.slug} className="btn btn-p"><Phone className="size-5" aria-hidden />Gọi ngay</a>{zalo ? <ZaloLink phone={zalo} text={msg} item={p.slug} /> : <a href={`sms:${phone}?body=${encodeURIComponent(msg)}`} className="btn btn-o">Nhắn tin SMS</a>}</div>
    <div className="border-t border-line pt-5"><p className="h3 mb-3">Hoặc để lại số, cửa hàng gọi lại</p><LeadForm key={v + n} kind="quote" item={p.slug} items={[{ slug: p.slug, name: p.name, spec: v, qty: n, unit: p.unit }]} cta="Gửi hỏi giá" /></div>
  </div>);
}
export function AskButton({ p, phone, zalo, className = "btn btn-y", label = "Hỏi giá", spec, qty }: { p: Card; phone: string; zalo: string; className?: string; label?: string; spec?: string; qty?: number }) {
  const [o, set] = useState(false);
  return (<><button type="button" className={className} onClick={() => set(true)}><ReceiptText className="size-5 shrink-0" aria-hidden />{label}</button><Modal open={o} onClose={() => set(false)} title={"Hỏi giá: " + p.name}><AskBody p={p} phone={phone} zalo={zalo} spec0={spec} qty0={qty} /></Modal></>);
}
export function AddButton({ p, spec = "", qty = 1, className = "btn btn-o", label = "Thêm vào báo giá" }: { p: Card; spec?: string; qty?: number; className?: string; label?: string }) {
  return <button type="button" className={className} onClick={() => addQuote(p, spec, qty)}><ClipboardPlus className="size-5 shrink-0" aria-hidden />{label}</button>;
}
