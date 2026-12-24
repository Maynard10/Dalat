import { json, limited, sameOrigin } from "@/lib/guard"; import { customerAnswer, customerSay, customerThread, leadByToken, markSeen } from "@/lib/chat"; import { currentUser } from "@/lib/auth"; import { fromLocalInput } from "@/lib/format";
export const dynamic = "force-dynamic"; type C = { params: Promise<{ token: string }> }; const none = () => json({ error: "Không tìm thấy yêu cầu này" }, 404);
export async function GET(_: Request, { params }: C) { const l = await leadByToken((await params).token); if (!l) return none(); if (!(await currentUser())) await markSeen(l.id); return json(await customerThread(l.id)); }
export async function POST(req: Request, { params }: C) {
  if (!sameOrigin(req)) return json({ error: "Yêu cầu không hợp lệ" }, 403); if (Number(req.headers.get("content-length") ?? 0) > 34e6) return json({ error: "Tệp gửi lên quá lớn" }, 413);
  const l = await leadByToken((await params).token); if (!l) return none();
  if (await limited("yc-nhan", 60, 600) || await limited("yc-nhan-ma", 25, 600, l.id)) return json({ error: "Bạn gửi hơi nhanh. Đợi ít phút hoặc gọi cửa hàng." }, 429);
  const f = await req.formData().catch(() => null); if (!f) return json({ error: "Dữ liệu không hợp lệ" }, 400); const s = (k: string, n: number) => String(f.get(k) ?? "").trim().slice(0, n), viec = s("viec", 20), body = s("body", 2000);
  try {
    if (viec === "nhan") { const files = f.getAll("files").filter((x): x is File => x instanceof File && x.size > 0); if (!body && !files.length) return json({ error: "Viết vài chữ hoặc chọn ảnh" }, 422); await customerSay(l.id, body, files); }
    else if (viec === "dong-y" || viec === "chua-ung") {
      const p = s("pickup", 16), at = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(p) ? fromLocalInput(p) : null; if (p && (!at || isNaN(+at) || +at < Date.now() - 36e5)) return json({ error: "Giờ ghé lấy đã qua hoặc chưa đúng" }, 422);
      const e = await customerAnswer(l.id, s("quote", 40), viec === "dong-y", body, at?.toISOString() ?? null); if (e) return json({ error: e }, 409);
    } else return json({ error: "Yêu cầu không hợp lệ" }, 400);
  } catch (e) { console.error("yeu-cau", e); return json({ error: e instanceof Error && /[À-ỹ]/.test(e.message) ? e.message : "Chưa gửi được. Thử lại hoặc gọi cửa hàng." }, 400); }
  return json(await customerThread(l.id), 201);
}
