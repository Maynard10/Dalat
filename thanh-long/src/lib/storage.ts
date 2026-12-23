import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

/** Lưu tệp: Supabase Storage khi có cấu hình, ngược lại là thư mục .data/uploads trên máy. */
const SB = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DIR = path.join(process.cwd(), ".data/uploads");
export const storageReady = !!(SB && KEY) || !process.env.VERCEL;

async function put(bucket: "public" | "private", name: string, body: Buffer, mime: string) {
  if (SB && KEY) {
    const r = await fetch(`${SB}/storage/v1/object/${bucket === "public" ? "media" : "leads"}/${name}`, { method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": mime, "Cache-Control": "31536000", "x-upsert": "true" }, body: new Uint8Array(body) });
    if (!r.ok) throw new Error("Không lưu được tệp (" + r.status + ")");
    return;
  }
  const f = path.join(DIR, bucket, name); await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, body);
}
export async function read(bucket: "public" | "private", name: string): Promise<Buffer | null> {
  if (!/^[\w.-]+$/.test(name)) return null;
  if (SB && KEY) { const r = await fetch(`${SB}/storage/v1/object/${bucket === "public" ? "media" : "leads"}/${name}`, { headers: { Authorization: `Bearer ${KEY}` } }); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; }
  return fs.readFile(path.join(DIR, bucket, name)).catch(() => null);
}
/** Ảnh công khai: sharp giải mã lại (loại bỏ EXIF, mã nhúng) và tạo sẵn các cỡ cho <Img>. */
export async function saveImage(file: File) {
  if (file.size > 10e6) throw new Error("Ảnh lớn hơn 10 MB");
  const sharp = (await import("sharp")).default, buf = Buffer.from(await file.arrayBuffer()), id = randomUUID();
  const { width = 0 } = await sharp(buf).metadata().catch(() => { throw new Error("Tệp không phải ảnh hợp lệ"); });
  if (!width) throw new Error("Tệp không phải ảnh hợp lệ");
  await Promise.all([320, 640, 1440].flatMap((w) => (["webp", "avif"] as const).map(async (f) => put("public", `${id}-${w}.${f}`, await sharp(buf).rotate().resize({ width: w, withoutEnlargement: true }).toFormat(f, { quality: f === "avif" ? 55 : 80 }).toBuffer(), "image/" + f))));
  return "/tep/" + id;
}
const DOCS: Record<string, string> = { "application/pdf": "pdf", "text/csv": "csv", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx" };
/** Tệp khách gửi: để riêng tư, chỉ quản trị viên tải được. */
export async function savePrivate(file: File) {
  if (file.size > 8e6) throw new Error("Tệp lớn hơn 8 MB");
  let body = Buffer.from(await file.arrayBuffer()), mime = file.type, ext = DOCS[mime];
  if (!ext) { const sharp = (await import("sharp")).default; body = (await sharp(body).rotate().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer().catch(() => { throw new Error("Chỉ nhận ảnh, PDF, Excel hoặc CSV"); })) as Buffer<ArrayBuffer>; mime = "image/webp"; ext = "webp"; }
  const name = randomUUID() + "." + ext; await put("private", name, body, mime);
  return { path: name, mime, size: body.length, name: file.name.slice(0, 120) };
}
export async function removePrivate(name: string) { if (!/^[\w.-]+$/.test(name)) return; if (SB && KEY) { await fetch(`${SB}/storage/v1/object/leads/${name}`, { method: "DELETE", headers: { Authorization: `Bearer ${KEY}` } }); return; } await fs.rm(path.join(DIR, "private", name), { force: true }); }
