import { currentUser } from "@/lib/auth"; import { q } from "@/lib/db"; import { json } from "@/lib/guard"; export const dynamic = "force-dynamic";
/** Trang quản trị hỏi định kỳ: n = số khách đang chờ, s = dấu thay đổi (đổi thì tải lại danh sách). */
export async function GET() { if (!(await currentUser())) return json({}, 401); const [r] = await q("select (select count(*)::int from leads where waiting or status='new') n, concat_ws('-',(select max(n) from lead_messages),(select count(*) from leads),(select extract(epoch from max(customer_seen_at))::bigint from leads)) s"); return json(r); }
