"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Paperclip, Send } from "lucide-react";
import { useMe } from "@/components/account/me";
import { attribution, copy, store, toast, track } from "@/lib/client";
import { phoneOk } from "@/lib/format";
import { MAX_SEND, shrink } from "@/lib/shrink";
import type { QuoteItem } from "@/lib/types";

type P = { kind: "quote" | "advice" | "photo" | "sourcing" | "contact"; items?: Omit<QuoteItem, "key">[]; note?: string; noteLabel?: string; notePlaceholder?: string; cta?: string; file?: "image" | "any"; fileRequired?: boolean; full?: boolean; item?: string; onDone?: () => void };
/** Form dùng chung cho mọi yêu cầu. Chỉ bắn generate_lead khi máy chủ xác nhận đã lưu. */
export function LeadForm({ kind, items = [], note = "", noteLabel = "Ghi chú", notePlaceholder, cta = "Gửi cho cửa hàng", file, fileRequired, full, item, onDone }: P) {
  const me = useMe();
  const [st, setSt] = useState<"idle" | "busy" | "done">("idle"), [err, setErr] = useState<Record<string, string>>({}), [code, setCode] = useState(""), [token, setToken] = useState(""), [files, setFiles] = useState<string[]>([]); const f = useRef<HTMLFormElement>(null), t0 = useRef(Date.now());
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const d = new FormData(e.currentTarget), er: Record<string, string> = {};
    if (String(d.get("name")).trim().length < 2) er.name = "Cho cửa hàng biết tên để tiện xưng hô";
    if (!phoneOk(String(d.get("phone")))) er.phone = "Số di động gồm 10 số, ví dụ 0905 123 456";
    if (fileRequired && !files.length) er.files = "Chọn ít nhất một ảnh";
    if ((kind === "advice" || kind === "contact" || kind === "sourcing") && !items.length && String(d.get("note")).trim().length < 3) er.note = "Mô tả ngắn điều bạn cần";
    setErr(er); const first = Object.keys(er)[0]; if (first) { f.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
    d.set("kind", kind); d.set("items", JSON.stringify(items)); d.set("elapsed", String(Date.now() - t0.current)); for (const [k, v] of Object.entries(attribution())) d.set(k, v);
    setSt("busy");
    try {
      const up = await Promise.all(d.getAll("files").filter((x): x is File => x instanceof File && x.size > 0).slice(0, 4).map((x) => shrink(x))); d.delete("files"); up.forEach((x) => d.append("files", x));
      if (up.reduce((n, x) => n + x.size, 0) > MAX_SEND) { setErr({ files: "Tệp đính kèm quá lớn (tổng tối đa 4 MB). Bớt tệp hoặc gửi qua Zalo giúp mình." }); setSt("idle"); return; }
      const r = await fetch("/api/yeu-cau", { method: "POST", body: d }), j = await r.json();
      if (!r.ok) { setErr(j.fields ?? { form: j.error ?? "Chưa gửi được, thử lại giúp mình" }); setSt("idle"); return; }
      setCode(j.code); if (j.token) { setToken(j.token); store.ask({ code: j.code, token: j.token }); } setSt("done"); if (kind === "quote") track("submit_quote", { label: String(items.length) }); track("generate_lead", { label: kind, item }); try { sessionStorage.setItem("tl:phone", String(d.get("phone"))); } catch {} onDone?.();
    } catch { setErr({ form: "Mất kết nối. Kiểm tra mạng rồi gửi lại, hoặc gọi cửa hàng." }); setSt("idle"); }
  }
  if (st === "done") return (
    <div role="status" className="bg-green-50 border-l-4 border-green-600 p-5"><p className="flex items-center gap-2 font-extrabold text-lg text-green-600"><CheckCircle2 className="size-6" aria-hidden />Cửa hàng đã nhận yêu cầu</p>
      <p className="mt-2">Mã của bạn: <strong className="text-xl spec tracking-wide">{code}</strong></p><p className="mt-1 text-muted">Cửa hàng trả lời và báo giá ở trang riêng của yêu cầu này. Bạn mở lại web trên máy này là thấy, hoặc giữ link để xem trên máy khác.</p>
      <div className="flex flex-wrap gap-2 mt-4"><a href={token ? "/yeu-cau/" + token : `/bao-gia/tra-cuu?ma=${code}`} className="btn btn-p btn-sm">Mở trang trao đổi</a>{token && <button type="button" className="btn btn-o btn-sm" onClick={async () => { if (await copy(`${location.origin}/yeu-cau/${token}`)) toast("Đã chép link"); }}>Chép link</button>}</div></div>);
  const F = (n: string) => ({ "aria-invalid": !!err[n], "aria-describedby": err[n] ? `${kind}-${n}-e` : undefined }), E = (n: string) => err[n] && <p id={`${kind}-${n}-e`} className="text-red-600 font-semibold text-[.9rem] mt-1">{err[n]}</p>;
  return (
    <form ref={f} onSubmit={submit} noValidate className="grid gap-4">
      {file && <div><label className="flex flex-col items-center justify-center gap-1 border-2 border-dashed border-petrol-200 hover:border-petrol-500 bg-petrol-50 rounded-md p-5 text-center focus-within:border-petrol-700"><Paperclip className="size-6 text-petrol-700" aria-hidden /><span className="font-bold text-petrol-700">{file === "image" ? "Chụp hoặc chọn ảnh món cần tìm" : "Đính kèm ảnh hoặc danh sách vật tư"}</span><span className="text-sm text-muted">{files.length ? files.join(", ") : file === "image" ? "Tối đa 4 ảnh, ảnh lớn được tự thu nhỏ" : "Ảnh, PDF, Excel, CSV. Tối đa 4 tệp, tổng 4 MB"}</span>
        <input type="file" name="files" multiple accept={file === "image" ? "image/*" : "image/*,.pdf,.csv,.xlsx"} className="sr-only" onChange={(e) => setFiles([...(e.target.files ?? [])].slice(0, 4).map((x) => x.name))} {...F("files")} /></label>{E("files")}</div>}
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="lbl" htmlFor={kind + "-name"}>Tên của bạn</label><input id={kind + "-name"} name="name" autoComplete="name" className="field" maxLength={80} defaultValue={me?.name} {...F("name")} />{E("name")}</div>
        <div><label className="lbl" htmlFor={kind + "-phone"}>Số điện thoại</label><input id={kind + "-phone"} name="phone" type="tel" inputMode="tel" autoComplete="tel" className="field" maxLength={16} defaultValue={me?.phone} {...F("phone")} />{E("phone")}</div>
      </div>
      {full && <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="lbl" htmlFor="ctype">Bạn mua cho</label><select id="ctype" name="customer_type" className="field" defaultValue={me?.customer_type}><option value="gia-dinh">Gia đình</option><option value="tho">Thợ điện nước</option><option value="nha-thau">Nhà thầu, công trình</option></select></div>
        <div><label className="lbl" htmlFor="pickup">Muốn ghé lấy lúc (không bắt buộc)</label><input id="pickup" name="pickup_at" type="datetime-local" className="field" /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="addr">Khu vực công trình hoặc nhà (không bắt buộc)</label><input id="addr" name="address" className="field" maxLength={160} defaultValue={me?.address} autoComplete="street-address" /></div></div>}
      <div><label className="lbl" htmlFor={kind + "-note"}>{noteLabel}</label><textarea id={kind + "-note"} name="note" rows={3} className="field" maxLength={2000} defaultValue={note} placeholder={notePlaceholder} {...F("note")} />{E("note")}</div>
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {err.form && <p role="alert" className="bg-red-50 text-red-600 font-semibold p-3 rounded-md">{err.form}</p>}
      <div><button disabled={st === "busy"} className="btn btn-y btn-lg w-full sm:w-auto">{st === "busy" ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-5" aria-hidden />}{st === "busy" ? "Đang gửi" : cta}</button>
        <p className="text-sm text-muted mt-2">Số điện thoại chỉ dùng để trả lời yêu cầu này. <Link href="/bao-mat" className="underline underline-offset-2">Cách bảo vệ dữ liệu</Link></p></div>
    </form>
  );
}
