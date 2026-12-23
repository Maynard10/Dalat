import type { ZodType } from "zod";
import { q } from "@/lib/db"; import { json, limited, sameOrigin } from "@/lib/guard"; import { cleanPhone } from "@/lib/format";
import { changePassword, currentCustomer, Lists, NewPass, Profile, signIn, SignIn, signUp, SignUp, startSession, stopSession } from "@/lib/customer";
export const dynamic = "force-dynamic";
const slow = () => json({ error: "Thử quá nhiều lần. Đợi 15 phút rồi thử lại." }, 429), login = () => json({ error: "Đăng nhập lại để tiếp tục." }, 401);
function read<T>(s: ZodType<T>, v: unknown): { d: T } | { e: Response } { const r = s.safeParse(v); return r.success ? { d: r.data } : { e: json({ error: r.error.issues[0].message, fields: Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])) }, 422) }; }

/** Danh sách của khách đang đăng nhập. */
export async function GET() { const me = await currentCustomer(); if (!me) return login(); const [r] = await q<{ lists: unknown }>("select lists from customers where id=$1", [me.id]); return json(r.lists); }

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Yêu cầu không hợp lệ" }, 403);
  const t = await req.text(); if (t.length > 400_000) return json({ error: "Danh sách quá dài" }, 413);
  let b: Record<string, unknown>; try { b = JSON.parse(t); } catch { return json({ error: "Dữ liệu không hợp lệ" }, 400); }
  if (b?.viec === "dang-ky") {
    const r = read(SignUp, b); if ("e" in r) return r.e; if (await limited("kh-dang-ky", 8, 3600)) return slow();
    const id = await signUp(r.d); if (!id) return json({ error: "Số này đã có tài khoản. Đăng nhập, hoặc gọi cửa hàng nếu quên mật khẩu.", fields: { phone: "Số này đã có tài khoản" } }, 409);
    await startSession(id); return json({ ok: true }, 201);
  }
  if (b?.viec === "dang-nhap") {
    const r = read(SignIn, b); if ("e" in r) return r.e; if ((await limited("kh-dang-nhap", 20, 900)) || (await limited("kh-dang-nhap-so", 8, 900, r.d.phone))) return slow();
    const id = await signIn(r.d); if (!id) return json({ error: "Số điện thoại hoặc mật khẩu chưa đúng." }, 401); await startSession(id); return json({ ok: true });
  }
  if (b?.viec === "dang-xuat") { await stopSession(); return json({ ok: true }); }
  const me = await currentCustomer(); if (!me) return login();
  switch (b?.viec) {
    case "dong-bo": { const r = read(Lists, b.lists); if ("e" in r) return r.e; if (await limited("kh-dong-bo", 120, 600, me.id)) return slow(); await q("update customers set lists=$1::jsonb where id=$2", [r.d, me.id]); return json({ ok: true }); }
    case "ho-so": { const r = read(Profile, b); if ("e" in r) return r.e; await q("update customers set name=$1,customer_type=$2,address=$3 where id=$4", [r.d.name, r.d.customer_type, r.d.address, me.id]); return json({ ok: "Đã lưu thông tin" }); }
    case "mat-khau": { const r = read(NewPass, b); if ("e" in r) return r.e; if (await limited("kh-mat-khau", 8, 900, me.id)) return slow(); if (!(await changePassword(me.id, r.d))) return json({ error: "Mật khẩu hiện tại chưa đúng.", fields: { old: "Chưa đúng" } }, 400); await startSession(me.id); return json({ ok: "Đã đổi mật khẩu. Các máy khác đã bị đăng xuất." }); }
    // Phải khớp cả mã lẫn số điện thoại lúc gửi: có tài khoản mang số đó thôi thì chưa đủ, vì website chưa xác minh số.
    case "them-yeu-cau": { if (await limited("tra-cuu", 12, 600)) return slow(); const [l] = await q("update leads set customer_id=$1 where code=$2 and phone=$3 and (customer_id is null or customer_id=$1) returning id", [me.id, String(b.code ?? "").trim().toUpperCase().slice(0, 12), cleanPhone(String(b.phone ?? "").slice(0, 20))]); return l ? json({ ok: "Đã thêm vào tài khoản" }) : json({ error: "Không tìm thấy. Kiểm tra lại mã và số điện thoại đã dùng khi gửi." }, 404); }
    case "xoa": { if (await limited("kh-xoa", 8, 900, me.id)) return slow(); if (!(await signIn({ phone: me.phone, password: String(b.password ?? "").slice(0, 200) }))) return json({ error: "Mật khẩu chưa đúng." }, 400); await stopSession(); await q("delete from customers where id=$1", [me.id]); return json({ ok: true }); }
  }
  return json({ error: "Yêu cầu không hợp lệ" }, 400);
}
