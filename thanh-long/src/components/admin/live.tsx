"use client";
import { useEffect, useRef, useState } from "react"; import { usePathname, useRouter } from "next/navigation"; import { Bell } from "lucide-react";
const KEY = "tl:bao-may";
/** Hỏi máy chủ có khách mới hay tin mới: 20 giây một lần ở trang khách, thưa hơn ở trang khác hoặc khi ẩn, để không tốn lượt chạy. */
export function useFresh(first: number) {
  const [n, set] = useState(first), p = usePathname(), r = useRouter(), stamp = useRef(""), cnt = useRef(first), at = p.startsWith("/quan-tri/khach-hang"); useEffect(() => { set(first); cnt.current = first; }, [first]);
  useEffect(() => {
    let tm: ReturnType<typeof setTimeout>, off = false;
    const wait = () => { tm = setTimeout(run, document.visibilityState === "hidden" ? 18e4 : at ? 2e4 : 6e4); };
    const run = async () => { const j = await fetch("/quan-tri/moi").then((x) => (x.ok ? x.json() : null)).catch(() => null); if (off) return;
      if (j) { if (j.n > cnt.current) bell(j.n); cnt.current = j.n; set(j.n); document.title = (j.n ? `(${j.n}) ` : "") + document.title.replace(/^\(\d+\) /, ""); if (stamp.current && stamp.current !== j.s && at) r.refresh(); stamp.current = j.s; } wait(); };
    const back = () => { if (document.visibilityState === "visible") { clearTimeout(tm); run(); } }; tm = setTimeout(run, 2000); document.addEventListener("visibilitychange", back); return () => { off = true; clearTimeout(tm); document.removeEventListener("visibilitychange", back); };
  }, [at, r]);
  return n;
}
function bell(n: number) { try { if (localStorage.getItem(KEY) && Notification.permission === "granted") { const x = new Notification("Có khách đang chờ trả lời", { body: `${n} khách ở trang quản trị Thành Long`, tag: "khach", icon: "/icon.svg" }); x.onclick = () => { focus(); location.href = "/quan-tri/khach-hang?tt=cho"; x.close(); }; } } catch {} }
/** Bật thông báo của trình duyệt trên máy tính. Điện thoại Android và iPhone không hỗ trợ kiểu này nên ẩn nút. */
export function BellButton() {
  const [s, set] = useState<"" | "off" | "on" | "no">(""); useEffect(() => { if (!("Notification" in window) || matchMedia("(pointer: coarse)").matches) return; set(Notification.permission === "denied" ? "no" : Notification.permission === "granted" && localStorage.getItem(KEY) ? "on" : "off"); }, []);
  if (!s) return null; if (s === "no") return <p className="text-sm text-muted max-w-56">Trình duyệt đang chặn thông báo của trang này.</p>;
  return <button type="button" aria-pressed={s === "on"} className="btn btn-o" onClick={async () => { if (s === "on") { localStorage.removeItem(KEY); return set("off"); } const p = await Notification.requestPermission(); if (p === "granted") { localStorage.setItem(KEY, "1"); set("on"); } else if (p === "denied") set("no"); }}><Bell className="size-5" aria-hidden />{s === "on" ? "Đang báo trên máy này" : "Báo khi có khách mới"}</button>;
}
