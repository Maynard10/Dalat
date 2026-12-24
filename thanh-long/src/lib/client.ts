"use client";
import { useSyncExternalStore } from "react";
import type { QuoteItem } from "./types";

/* ---------- Lưu trên máy khách: không cần tài khoản ---------- */
export type Store = { quote: QuoteItem[]; liked: string[]; compare: string[]; recent: string[]; cats: Record<string, number>; saved: { name: string; at: number; items: QuoteItem[] }[]; asks: Ask[] };
/** Yêu cầu gửi từ máy này, để mở lại link trao đổi mà không cần nhớ mã. */
export type Ask = { code: string; token: string; at: number };
const empty: Store = { quote: [], liked: [], compare: [], recent: [], cats: {}, saved: [], asks: [] };
const KEY = "tl:v1";
let state: Store = empty, ready = false;
const subs = new Set<() => void>();
const load = () => { if (ready || typeof window === "undefined") return; ready = true; try { state = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch {} window.addEventListener("storage", (e) => { if (e.key === KEY) { try { state = { ...empty, ...JSON.parse(e.newValue ?? "{}") }; } catch {} subs.forEach((f) => f()); } }); };
const set = (p: Partial<Store>) => { load(); state = { ...state, ...p }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} subs.forEach((f) => f()); };
export function useStore<T>(pick: (s: Store) => T): T {
  return useSyncExternalStore((f) => { load(); subs.add(f); return () => subs.delete(f); }, () => { load(); return pick(state); }, () => pick(empty));
}
export const store = {
  get: () => { load(); return state; }, set,
  watch(f: () => void) { subs.add(f); return () => void subs.delete(f); },
  add(it: Omit<QuoteItem, "key">) { load(); const key = (it.slug ?? it.name) + "|" + it.spec; const ex = state.quote.find((x) => x.key === key); set({ quote: ex ? state.quote.map((x) => (x.key === key ? { ...x, qty: x.qty + it.qty } : x)) : [...state.quote, { ...it, key }] }); },
  toggle(k: "liked" | "compare", slug: string) { load(); const on = !state[k].includes(slug); if (k === "compare" && on && state.compare.length >= 4) { toast("Chỉ so sánh tối đa 4 sản phẩm"); return false; } set({ [k]: on ? [...state[k], slug] : state[k].filter((x) => x !== slug) }); return on; },
  ask(a: Omit<Ask, "at">) { load(); set({ asks: [{ ...a, at: Date.now() }, ...state.asks.filter((x) => x.token !== a.token)].slice(0, 30) }); },
  seen(slug: string, cat: string) { load(); set({ recent: [slug, ...state.recent.filter((x) => x !== slug)].slice(0, 12), cats: { ...state.cats, [cat]: (state.cats[cat] ?? 0) + 1 } }); },
};

/* ---------- Thông báo nhỏ ---------- */
export type ToastAct = { label: string; href: string };
export const toast = (msg: string, act?: ToastAct) => window.dispatchEvent(new CustomEvent("tl:toast", { detail: { msg, act } }));

/* ---------- Đo lường: không gửi tên, số điện thoại, nội dung tin nhắn ---------- */
type Src = { source: string; medium: string; campaign: string };
const rid = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36);
let isNew = false;
export function visitor() { let v = localStorage.getItem("tl:vid"); if (!v) { v = rid(); isNew = true; localStorage.setItem("tl:vid", v); } return v; }
function session(): { id: string; isNew: boolean; src: Src } {
  const now = Date.now(); let s: { id: string; at: number; isNew: boolean; src: Src } | null = null;
  try { s = JSON.parse(localStorage.getItem("tl:ses") ?? "null"); } catch {}
  const u = new URL(location.href), g = (k: string) => (u.searchParams.get(k) ?? "").slice(0, 60), utm = g("utm_source");
  const clean = (x: string) => x.toLowerCase().replace(/[^a-z0-9_.\-]/g, "");
  if (!s || now - s.at > 30 * 60e3 || (utm && clean(utm) !== s.src.source)) {
    visitor(); let src: Src = { source: "truc_tiep", medium: "", campaign: "" };
    if (utm) src = { source: clean(utm), medium: clean(g("utm_medium")), campaign: clean(g("utm_campaign")) };
    else if (g("gclid")) src = { source: "google", medium: "cpc", campaign: "" };
    else if (g("fbclid")) src = { source: "facebook", medium: "social", campaign: "" };
    else if (g("ttclid")) src = { source: "tiktok", medium: "social", campaign: "" };
    else if (document.referrer && new URL(document.referrer).host !== location.host) { const h = new URL(document.referrer).host; src = /google\./.test(h) ? { source: "google", medium: "organic", campaign: "" } : /facebook|fb\./.test(h) ? { source: "facebook", medium: "social", campaign: "" } : /tiktok/.test(h) ? { source: "tiktok", medium: "social", campaign: "" } : /zalo/.test(h) ? { source: "zalo", medium: "social", campaign: "" } : { source: clean(h), medium: "referral", campaign: "" }; }
    s = { id: rid(), at: now, isNew, src };
  }
  s.at = now; localStorage.setItem("tl:ses", JSON.stringify(s)); return s;
}
export const attribution = () => { try { return { ...session().src, visitor_id: visitor() }; } catch { return { source: "", medium: "", campaign: "", visitor_id: "" }; } };
let queue: unknown[] = [], timer: ReturnType<typeof setTimeout> | undefined;
const flush = () => { if (!queue.length) return; const b = JSON.stringify({ events: queue.splice(0, 40) }); if (!navigator.sendBeacon?.("/api/e", new Blob([b], { type: "application/json" }))) fetch("/api/e", { method: "POST", body: b, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {}); };
if (typeof window !== "undefined") document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
export function track(name: string, p: { item?: string; label?: string } = {}) {
  try {
    const s = session();
    queue.push({ name, item: p.item ?? "", label: (p.label ?? "").slice(0, 80), path: location.pathname.replace(/^\/yeu-cau\/.*/, "/yeu-cau"), visitor_id: visitor(), session_id: s.id, is_new: s.isNew, ...s.src });
    clearTimeout(timer); timer = setTimeout(flush, 1200);
    const w = window as unknown as { dataLayer?: unknown[] }; (w.dataLayer ??= []).push({ event: name, item_id: p.item, label: name.startsWith("search") ? undefined : p.label });
  } catch {}
}
export async function copy(text: string) { try { await navigator.clipboard.writeText(text); return true; } catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return ok; } }
