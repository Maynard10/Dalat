"use client";
import { useEffect, useRef, useState } from "react"; import { usePathname } from "next/navigation"; import { MessageSquareText } from "lucide-react"; import { store } from "@/lib/client"; import { useMe } from "@/components/account/me";
type U = { code: string; token: string; unread: number };
/** Báo cho khách quay lại web biết cửa hàng đã trả lời. Khách chưa gửi gì thì không gọi máy chủ. */
export function Inbox() {
  const me = useMe(), p = usePathname(), [l, set] = useState<U[]>([]), at = useRef(0), here = p.startsWith("/yeu-cau/");
  useEffect(() => { const run = () => { const tokens = store.get().asks.map((x) => x.token); if (document.visibilityState !== "visible" || here || (!tokens.length && !me) || Date.now() - at.current < 6e4) return; at.current = Date.now(); fetch("/api/hop-thu", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tokens }) }).then((r) => (r.ok ? r.json() : [])).then(set).catch(() => {}); }; run(); document.addEventListener("visibilitychange", run); return () => document.removeEventListener("visibilitychange", run); }, [p, me, here]);
  if (!l.length || here) return null; const one = l.length === 1;
  return <a href={one ? "/yeu-cau/" + l[0].token : me ? "/tai-khoan" : "/bao-gia/tra-cuu"} className="flex items-center justify-center gap-2 bg-yellow-500 text-petrol-900 font-bold px-4 min-h-11 text-center anim-fade"><MessageSquareText className="size-5 shrink-0" aria-hidden /><span role="status">{one ? `Cửa hàng đã trả lời yêu cầu ${l[0].code}` : `Cửa hàng đã trả lời ${l.length} yêu cầu của bạn`}</span><span className="underline underline-offset-4">Xem</span></a>;
}
