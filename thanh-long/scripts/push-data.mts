/** npm run db:push – chép toàn bộ dữ liệu trên máy (.data/pg) lên DATABASE_URL, giữ nguyên mã và ngày tháng. Dừng lại nếu nơi nhận đã có sản phẩm. */
import fs from "node:fs"; import path from "node:path"; import { PGlite } from "@electric-sql/pglite"; import postgres from "postgres";
// bỏ sessions và rate_limits: chỉ là dữ liệu tạm
const T = ["settings", "users", "categories", "products", "banners", "campaigns", "campaign_products", "vouchers", "leads", "lead_items", "lead_notes", "lead_messages", "attachments", "articles", "events"];
const url = process.env.DATABASE_URL, src = process.env.DEMO_DB_DIR || ".data/pg", tmp = ".data/pg-chep"; if (!url) { console.error("Chưa có DATABASE_URL trong .env.local."); process.exit(1); }
const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} }); let code = 0;
try {
  const [{ co }] = await sql`select to_regclass('public.products') is not null co`;
  if (!co) await sql.begin(async (tx) => { await tx.unsafe("create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now()); alter table schema_migrations enable row level security"); for (const f of fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).sort()) { await tx.unsafe(fs.readFileSync("supabase/migrations/" + f, "utf8")); await tx`insert into schema_migrations(name) values(${f})`; } });
  const [{ n }] = await sql`select count(*)::int n from products`; if (n) throw new Error(`Nơi nhận đã có ${n} sản phẩm nên không chép đè.`);
  // website có thể đang mở .data/pg, nên đọc từ bản sao
  fs.rmSync(tmp, { recursive: true, force: true }); fs.cpSync(src, tmp, { recursive: true, filter: (f) => path.basename(f) !== "postmaster.pid" }); const pg = await PGlite.create(tmp);
  await sql.begin(async (tx) => { for (const t of T) {
    const { rows: [r] } = await pg.query<{ j: string; n: number }>(`select coalesce(jsonb_agg(to_jsonb(x)),'[]')::text j, count(*)::int n from ${t} x`);
    await tx.unsafe(`insert into ${t} ${t === "events" ? "overriding system value " : ""}select * from jsonb_populate_recordset(null::${t}, ($1::text)::jsonb)`, [r.j]);
    const [c] = await tx.unsafe(`select count(*)::int n, coalesce(md5(string_agg(md5(to_jsonb(x)::text), '' order by md5(to_jsonb(x)::text))),'') h from ${t} x`), { rows: [l] } = await pg.query<{ h: string }>(`select coalesce(md5(string_agg(md5(to_jsonb(x)::text), '' order by md5(to_jsonb(x)::text))),'') h from ${t} x`);
    if (c.n !== r.n) throw new Error(`Bảng ${t}: trên máy ${r.n} dòng, nơi nhận ${c.n}`); console.log(`${t.padEnd(18)} ${String(c.n).padStart(4)} dòng  ${c.h === l.h ? "khớp" : "KHÁC NỘI DUNG"}`);
  } await tx`select setval(pg_get_serial_sequence('events','id'), coalesce((select max(id) from events), 1))`; });
  console.log("Đã chép xong.");
} catch (e) { console.error("Không chép được, nơi nhận giữ nguyên:", (e as Error).message); code = 1; }
await sql.end({ timeout: 3 }); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} process.exit(code);
