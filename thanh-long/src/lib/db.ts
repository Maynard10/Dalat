import "server-only";
import fs from "node:fs";
import path from "node:path";

export type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;
type Driver = { q: Query; tx: <T>(fn: (q: Query) => Promise<T>) => Promise<T>; exec: (sql: string) => Promise<void> };

/** Vercel, Netlify: ổ đĩa chỉ đọc, không lưu tệp tại chỗ được. */
export const serverless = !!(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

/** true khi chưa cấu hình DATABASE_URL: dùng PostgreSQL nhúng (PGlite) và dữ liệu mẫu. */
export const isDemo = !process.env.DATABASE_URL;

async function connect(): Promise<Driver> {
  if (!isDemo) {
    const { default: postgres } = await import("postgres");
    // Transaction pooler của Supabase: không hỗ trợ prepare, và treo nếu dồn nhiều câu trên một kết nối (max_pipeline mặc định 100)
    const sql = postgres(process.env.DATABASE_URL!, { max: Number(process.env.DATABASE_POOL_MAX) || 5, idle_timeout: 20, connect_timeout: 15, prepare: false, max_pipeline: 1 } as object);
    return {
      q: async (t, p = []) => (await sql.unsafe(t, p as never[])) as never,
      tx: (fn) => sql.begin((s) => fn(async (t, p = []) => (await s.unsafe(t, p as never[])) as never)) as never,
      exec: async (t) => void (await sql.unsafe(t)),
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = serverless ? "memory://" : path.join(/*turbopackIgnore: true*/ process.cwd(), process.env.DEMO_DB_DIR || ".data/pg");
  if (!dir.startsWith("memory")) fs.mkdirSync(path.dirname(dir), { recursive: true });
  const pg = await PGlite.create(dir);
  const driver: Driver = {
    q: async (t, p = []) => (await pg.query(t, p)).rows as never,
    tx: (fn) => pg.transaction((t) => fn(async (s, p = []) => (await t.query(s, p)).rows as never)) as never,
    exec: async (t) => void (await pg.exec(t)),
  };
  await migrate(driver);
  return driver;
}

export async function migrate(d: Driver) {
  await d.exec("create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now()); alter table schema_migrations enable row level security");
  const dir = path.join(process.cwd(), "supabase/migrations");
  const done = new Set((await d.q<{ name: string }>("select name from schema_migrations")).map((r) => r.name));
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(f)) continue;
    await d.exec(fs.readFileSync(path.join(dir, f), "utf8"));
    await d.q("insert into schema_migrations(name) values($1)", [f]);
  }
  const [{ n }] = await d.q<{ n: number }>("select count(*)::int n from categories");
  if (!n) await (await import("@/data/seed")).seed(d.q);
}

const g = globalThis as unknown as { __tl_db?: Promise<Driver> };
export const db = () => (g.__tl_db ??= connect().catch((e) => { g.__tl_db = undefined; throw e; }));
export const q: Query = async (t, p) => (await db()).q(t, p);
export const tx = async <T,>(fn: (q: Query) => Promise<T>) => (await db()).tx(fn);
