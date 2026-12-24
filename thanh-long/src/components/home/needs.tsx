"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldAlert } from "lucide-react";
import { needs, type Need } from "@/data/wizard";
import { Img } from "@/components/ui/img";
import { useCards } from "@/components/shop/lists";
import { Grid, GridSkeleton, type Contact } from "@/components/shop/card";
import { LeadForm } from "@/components/shop/lead-form";
import { store, toast, track } from "@/lib/client";

export function Needs({ c, start, page }: { c: Contact; start?: string; page?: boolean }) {
  const [n, setN] = useState<Need | null>(() => needs.find((x) => x.id === start) ?? null), [ans, setAns] = useState<number[]>([]); const top = useRef<HTMLDivElement>(null), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "nearest" }); }, [n, ans.length]);
  if (!n) return (
    <ul className="grid sm:grid-cols-2 border-t border-petrol-200">{needs.map((x) => <li key={x.id} className="border-b border-petrol-200 sm:odd:border-r"><button type="button" onClick={() => { setN(x); setAns([]); track("select_item", { label: "nhu-cau:" + x.id }); }} className="group flex items-center gap-4 w-full text-left min-h-20 md:min-h-24 px-3 md:px-5 hover:bg-white transition-colors -outline-offset-3"><Img src={x.image} alt="" sizes="72px" className="size-14 md:size-18 object-contain shrink-0 transition-transform group-hover:scale-110" /><span className="font-extrabold text-[1.08rem] md:text-xl leading-tight tracking-tight">{x.t}</span><ArrowRight className="size-5 ml-auto shrink-0 text-petrol-500 transition-transform group-hover:translate-x-1" aria-hidden /></button></li>)}</ul>);
  const step = ans.length, done = step >= n.qs.length, opts = ans.map((a, i) => n.qs[i].o[a]);
  const slugs = [...new Set([...opts.flatMap((o) => o.add ?? []), ...n.base])], not = opts.flatMap((o) => o.not ?? []);
  return (
    <div ref={top} tabIndex={-1} className="bg-white p-5 md:p-8 outline-none !shadow-none">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-5"><p className="h3 mr-auto">{n.title}{!done && <span className="text-muted font-normal"> · câu {step + 1}/{n.qs.length}</span>}</p>{step > 0 && <button type="button" onClick={() => setAns(ans.slice(0, -1))} className="link min-h-11">Quay lại</button>}<button type="button" onClick={() => { setN(null); setAns([]); }} className="inline-flex items-center gap-1.5 font-bold text-petrol-700 min-h-11"><RotateCcw className="size-4" aria-hidden />Chọn việc khác</button></div>
      {!done ? <fieldset key={step} className="anim-fade"><legend className="h2 mb-5">{n.qs[step].q}</legend><div className="grid sm:grid-cols-2 gap-3">{n.qs[step].o.map((o, i) => <button type="button" key={o.t} onClick={() => { setAns([...ans, i]); if (step + 1 === n.qs.length) track("use_calculator", { label: "tro-ly:" + n.id }); }} className="text-left font-bold text-lg border-2 border-petrol-200 rounded-md min-h-16 px-5 hover:border-petrol-700 hover:bg-petrol-50 transition-colors">{o.t}</button>)}</div></fieldset>
        : <Result n={n} slugs={slugs} not={not} answers={n.qs.map((q, i) => `${q.q} ${opts[i].t}`)} c={c} page={page} />}
    </div>
  );
}
function Result({ n, slugs, not, answers, c }: { n: Need; slugs: string[]; not: string[]; answers: string[]; c: Contact; page?: boolean }) {
  const d = useCards(slugs, not), items = (d ?? []).map((p) => ({ slug: p.slug, name: p.name, spec: "", qty: 1, unit: p.unit, image: p.image })), risky = n.safety || slugs.some((s) => /^(cb-|day-dien|tu-dien|o-cam|cong-tac)/.test(s));
  return (<div className="anim-fade">
    <p className="h2">Bạn có thể cần những món này</p><p className="text-muted mt-1 mb-6">Gợi ý dựa trên câu trả lời của bạn. Cửa hàng sẽ xác nhận mẫu, giá và hàng còn.</p>
    {risky && <p className="flex gap-3 bg-yellow-100 border-l-4 border-yellow-500 p-4 mb-6"><ShieldAlert className="size-6 shrink-0" aria-hidden /><span>Gợi ý chỉ giúp nhận diện sản phẩm. Phần chọn thông số và đấu nối điện cần thợ điện kiểm tra.</span></p>}
    {!d ? <GridSkeleton n={4} /> : d.length ? <Grid items={d} c={c} list={"tro-ly:" + n.id} /> : <p>Chưa có mẫu phù hợp trên website. Để lại số bên dưới, cửa hàng sẽ tìm giúp.</p>}
    <div className="flex flex-wrap gap-3 mt-8">{items.length > 0 && <button type="button" className="btn btn-y" onClick={() => { items.forEach((i) => { store.add(i); track("add_to_quote", { item: i.slug }); }); toast(`Đã thêm ${items.length} món vào báo giá`, { label: "Xem", href: "/bao-gia" }); }}>Thêm cả {items.length} món vào báo giá</button>}{n.cta && <Link href={n.cta.h} className="btn btn-o">{n.cta.t}</Link>}</div>
    <div className="mt-10 border-t border-line pt-6 max-w-2xl"><p className="h3 mb-4">Nhờ người ở cửa hàng tư vấn thêm</p><LeadForm kind="advice" items={items.map(({ image, ...x }) => (void image, x))} note={answers.join("\n")} noteLabel="Nhu cầu của bạn" cta="Nhận tư vấn" /></div>
  </div>);
}
