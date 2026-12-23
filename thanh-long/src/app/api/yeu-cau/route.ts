import { createLead, LeadInput } from "@/lib/leads"; import { json, limited, sameOrigin } from "@/lib/guard"; import { currentCustomer } from "@/lib/customer"; import { cleanPhone } from "@/lib/format";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Yêu cầu không hợp lệ" }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > 34e6) return json({ error: "Tệp gửi lên quá lớn" }, 413);
  const f = await req.formData().catch(() => null); if (!f) return json({ error: "Dữ liệu không hợp lệ" }, 400);
  const files = f.getAll("files").filter((x): x is File => x instanceof File && x.size > 0), o = Object.fromEntries([...f.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  // Bẫy bot: ô ẩn bị điền hoặc gửi quá nhanh → trả lời như thành công, không lưu.
  if (o.website || Number(o.elapsed) < 1500) return json({ code: "TL000000" });
  let items: unknown; try { items = JSON.parse(o.items || "[]"); } catch { return json({ error: "Danh sách không hợp lệ" }, 400); }
  const r = LeadInput.safeParse({ ...o, items });
  if (!r.success) { const fields: Record<string, string> = {}; for (const i of r.error.issues) { const k = String(i.path[0]); fields[["name", "phone", "note"].includes(k) ? k : "form"] = ["name", "phone"].includes(k) ? i.message : "Kiểm tra lại thông tin đã nhập"; } return json({ error: "Thông tin chưa đúng", fields }, 422); }
  if (await limited("lead", 25, 600) || await limited("lead-phone", 6, 3600, cleanPhone(r.data.phone))) return json({ error: "Bạn gửi hơi nhiều lần. Đợi ít phút hoặc gọi trực tiếp cửa hàng." }, 429);
  try { return json({ code: await createLead(r.data, files, (await currentCustomer())?.id ?? null) }, 201); } catch (e) { console.error("lead", e); return json({ error: e instanceof Error && /[À-ỹ]/.test(e.message) ? e.message : "Chưa lưu được yêu cầu. Vui lòng gọi cửa hàng." }, 400); }
}
