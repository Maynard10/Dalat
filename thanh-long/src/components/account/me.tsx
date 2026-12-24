"use client";
import { createContext, useContext, useEffect } from "react";
import { store, type Store } from "@/lib/client";
export type MeLite = { id: string; name: string; phone: string; customer_type: string; address: string } | null;
const Ctx = createContext<MeLite>(null);
export const useMe = () => useContext(Ctx);
type L = Pick<Store, "quote" | "liked" | "saved">;
const pick = ({ quote, liked, saved }: L): L => ({ quote, liked, saved: saved.slice(0, 30) }), ACC = "tl:acc";
const merge = (a: L, b: L): L => ({ quote: [...a.quote, ...b.quote.filter((x) => !a.quote.some((y) => y.key === x.key))], liked: [...new Set([...a.liked, ...b.liked])], saved: [...a.saved, ...b.saved.filter((x) => !a.saved.some((y) => y.at === x.at))] });
export const callAccount = async (d: Record<string, unknown>, keepalive = false) => { const r = await fetch("/api/tai-khoan", { method: "POST", keepalive, headers: { "content-type": "application/json" }, body: JSON.stringify(d) }).catch(() => null), j = await r?.json().catch(() => null); return { s: r?.status ?? 0, j: (j ?? { error: "Mất kết nối, thử lại giúp mình." }) as { ok?: string | true; error?: string; fields?: Record<string, string> } }; };
/** Rời tài khoản trên máy này: gỡ danh sách để người dùng máy sau không thấy. Bản lưu vẫn còn trên máy chủ. */
export const forget = () => { localStorage.removeItem(ACC); store.set({ quote: [], liked: [], saved: [], recent: [], cats: {}, asks: [] }); try { sessionStorage.removeItem("tl:phone"); } catch {} };

/** Có đăng nhập thì giữ danh sách trên máy chủ. Lần đầu ở máy này: gộp hai bên. Các lần sau: lấy bản máy chủ. */
export function MeProvider({ me, children }: { me: MeLite; children: React.ReactNode }) {
  const id = me?.id;
  useEffect(() => {
    if (!id) return; let last = "", tm: ReturnType<typeof setTimeout> | undefined, ready = false, off = false;
    const push = (bye = false) => { clearTimeout(tm); if (!ready || off || localStorage.getItem(ACC) !== id) return; const v = pick(store.get()), s = JSON.stringify(v); if (s === last) return; const prev = last; last = s; callAccount({ viec: "dong-bo", lists: v }, bye && s.length < 60_000).then((r) => { if (r.s !== 200 && last === s) last = prev; }); };
    const start = JSON.stringify(pick(store.get()));
    fetch("/api/tai-khoan").then((r) => (r.ok ? r.json() : Promise.reject())).then((r: Partial<L>) => {
      if (off) return; const sv: L = { quote: r.quote ?? [], liked: r.liked ?? [], saved: r.saved ?? [] }, here = pick(store.get()), first = localStorage.getItem(ACC) !== id;
      last = JSON.stringify(sv); localStorage.setItem(ACC, id); ready = true;
      if (first) store.set(merge(sv, here)); else if (JSON.stringify(here) === start) store.set(sv); push();
    }).catch(() => {});
    const un = store.watch(() => { clearTimeout(tm); tm = setTimeout(push, 1200); }), hide = () => document.visibilityState === "hidden" && push(true);
    document.addEventListener("visibilitychange", hide); return () => { off = true; clearTimeout(tm); un(); document.removeEventListener("visibilitychange", hide); };
  }, [id]);
  return <Ctx.Provider value={me}>{children}</Ctx.Provider>;
}
