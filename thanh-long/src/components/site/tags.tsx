"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
/** Mã đo lường bên thứ ba: chỉ tải khi đã cấu hình ID VÀ khách đồng ý. Số liệu nội bộ (/api/e) chạy độc lập. */
const E = { gtm: process.env.NEXT_PUBLIC_GTM_ID, ga: process.env.NEXT_PUBLIC_GA4_ID, ads: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID, adsLead: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL, meta: process.env.NEXT_PUBLIC_META_PIXEL_ID, tt: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID, clarity: process.env.NEXT_PUBLIC_CLARITY_ID };
const any = Object.values(E).some(Boolean), id = (s?: string) => (s ?? "").replace(/[^\w-]/g, "");
const META: Record<string, string> = { view_item: "ViewContent", search: "Search", generate_lead: "Lead", click_call: "Contact", click_zalo: "Contact" };
export function Tags() {
  const [ok, set] = useState<string | null>("x"), secret = usePathname().startsWith("/yeu-cau/"); // địa chỉ trang này là khoá mở trao đổi của khách, không đưa cho bên thứ ba
  useEffect(() => { set(localStorage.getItem("tl:consent")); }, []);
  useEffect(() => {
    if (ok !== "yes") return; const w = window as unknown as { dataLayer: { event?: string; item_id?: string }[]; fbq?: (...a: unknown[]) => void; ttq?: { track: (n: string) => void }; gtag?: (...a: unknown[]) => void };
    w.dataLayer ??= []; const push = w.dataLayer.push.bind(w.dataLayer);
    w.dataLayer.push = (...a) => { for (const e of a) { const n = e?.event, m = n && META[n]; if (n && E.ga && !E.gtm && !n.startsWith("gtm")) w.gtag?.("event", n, { item_id: e.item_id }); if (m) { w.fbq?.("track", m); w.ttq?.track(m === "Lead" ? "SubmitForm" : m); } if (n === "generate_lead" && E.ads && E.adsLead) w.gtag?.("event", "conversion", { send_to: `${E.ads}/${E.adsLead}` }); } return push(...a); };
  }, [ok]);
  if (!any || secret) return null; const pick = (v: string) => { localStorage.setItem("tl:consent", v); set(v); };
  return (<>
    {ok === null && <div role="region" aria-label="Quyền riêng tư" className="fixed z-[80] left-4 right-4 md:right-auto bottom-20 md:bottom-4 md:w-96 bg-white border border-line shadow-pop rounded-md p-4 no-print"><p className="text-[.95rem]">Cho phép cookie đo lường quảng cáo? Website vẫn chạy bình thường nếu bạn từ chối. <Link href="/bao-mat" className="link">Chi tiết</Link></p><div className="flex gap-2 mt-3"><button className="btn btn-o btn-sm flex-1" onClick={() => pick("no")}>Từ chối</button><button className="btn btn-p btn-sm flex-1" onClick={() => pick("yes")}>Đồng ý</button></div></div>}
    {ok === "yes" && <>
      {E.gtm && <Script id="gtm" strategy="lazyOnload" src={`https://www.googletagmanager.com/gtm.js?id=${id(E.gtm)}`} />}
      {(E.ga || E.ads) && !E.gtm && <><Script strategy="lazyOnload" src={`https://www.googletagmanager.com/gtag/js?id=${id(E.ga ?? E.ads)}`} /><Script id="ga" strategy="lazyOnload">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){Array.prototype.push.call(window.dataLayer,arguments)};gtag('js',new Date());${E.ga ? `gtag('config','${id(E.ga)}');` : ""}${E.ads ? `gtag('config','${id(E.ads)}');` : ""}`}</Script></>}
      {E.meta && <Script id="meta" strategy="lazyOnload">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id(E.meta)}');fbq('track','PageView');`}</Script>}
      {E.tt && <Script id="tt" strategy="lazyOnload">{`!function(w,d,t){w.TiktokAnalyticsObject=t;var q=w[t]=w[t]||[];q.methods=['page','track','identify'];q.setAndDefer=function(o,m){o[m]=function(){o.push([m].concat([].slice.call(arguments)))}};q.methods.forEach(function(m){q.setAndDefer(q,m)});q.load=function(e){var u='https://analytics.tiktok.com/i18n/pixel/events.js';q._i=q._i||{};q._i[e]=[];q._t=q._t||{};q._t[e]=+new Date;var s=d.createElement('script');s.async=!0;s.src=u+'?sdkid='+e+'&lib='+t;d.head.appendChild(s)};q.load('${id(E.tt)}');q.page()}(window,document,'ttq');`}</Script>}
      {E.clarity && <Script id="clarity" strategy="lazyOnload">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script','${id(E.clarity)}');`}</Script>}
    </>}
  </>);
}
