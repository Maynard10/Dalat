"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { track, type ToastAct } from "@/lib/client";

/** Lắng nghe toàn trang: thẻ có data-ev → sự kiện nhấn; data-view → sự kiện hiển thị (một lần mỗi trang). */
export function ClientRoot() {
  const path = usePathname();
  useEffect(() => { track("page_view"); }, [path]);
  useEffect(() => {
    const click = (e: MouseEvent) => { const t = (e.target as Element).closest?.<HTMLElement>("[data-ev]"); if (t) track(t.dataset.ev!, { item: t.dataset.item, label: t.dataset.label }); };
    document.addEventListener("click", click, true); return () => document.removeEventListener("click", click, true);
  }, []);
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver((l) => l.forEach((x) => { if (!x.isIntersecting) return; const d = (x.target as HTMLElement).dataset, k = d.view + "|" + (d.item ?? d.label); io.unobserve(x.target); if (!seen.has(k)) { seen.add(k); track(d.view!, { item: d.item, label: d.label }); } }), { threshold: 0.4 });
    const scan = () => document.querySelectorAll<HTMLElement>("[data-view]:not([data-obs])").forEach((n) => { n.dataset.obs = "1"; io.observe(n); });
    scan(); const mo = new MutationObserver(scan); mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); document.querySelectorAll<HTMLElement>("[data-obs]").forEach((n) => delete n.dataset.obs); };
  }, [path]);
  return <Toasts />;
}
function Toasts() {
  const [t, set] = useState<{ msg: string; act?: ToastAct; id: number } | null>(null); const tm = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { const f = (e: Event) => { set({ ...(e as CustomEvent).detail, id: Date.now() }); clearTimeout(tm.current); tm.current = setTimeout(() => set(null), 5000); }; window.addEventListener("tl:toast", f); return () => window.removeEventListener("tl:toast", f); }, []);
  return (
    <div role="status" aria-live="polite" className="fixed inset-x-0 bottom-20 md:bottom-6 z-[90] flex justify-center px-4 pointer-events-none">
      {t && <div key={t.id} className="anim-sheet pointer-events-auto flex items-center gap-3 bg-petrol-950 text-white rounded-md shadow-pop px-4 py-3 text-[.95rem] max-w-md"><CheckCircle2 className="size-5 text-yellow-500 shrink-0" aria-hidden /><span>{t.msg}</span>{t.act && <Link href={t.act.href} className="font-bold text-yellow-500 underline underline-offset-4 whitespace-nowrap py-1">{t.act.label}</Link>}</div>}
    </div>
  );
}
