import type { QuoteItem } from "./types";
const UNITS = "cây|cay|cái|cai|chiếc|chiec|con|bộ|bo|cuộn|cuon|mét|met|m|bóng|bong|thùng|thung|lon|hộp|hop|bao|kg|ký|ky|tấm|tam|túi|tui|bịch|bich|gói|goi|lít|lit|sợi|soi|đôi|doi|viên|vien|tuýp|tuyp";
const FIX: Record<string, string> = { cay: "cây", cai: "cái", chiec: "chiếc", bo: "bộ", cuon: "cuộn", met: "mét", m: "mét", bong: "bóng", thung: "thùng", hop: "hộp", ky: "kg", ký: "kg", tam: "tấm", tui: "túi", bich: "bịch", goi: "gói", lit: "lít", soi: "sợi", doi: "đôi", vien: "viên", tuyp: "tuýp" };
const unit = (s?: string) => { const x = (s ?? "").trim().toLowerCase(); return FIX[x] ?? x; };
const n = (s: string) => { const v = parseFloat(s.replace(/\.(?=\d{3}\b)/g, "").replace(",", ".")); return v > 0 && v < 1e6 ? v : 1; };
type L = Omit<QuoteItem, "key">;
const mk = (name: string, qty = 1, u = "", spec = "", note = ""): L => { let nm = name.trim().replace(/^[-–•*+]+\s*|^\d+[.)]\s+/g, "").replace(/[\s:;,–-]+$/, ""); if (!spec) { const m = nm.match(/^(.*\S)\s+((?:phi|Ø|D)\s?\d+(?:[.,]\d+)?(?:\s?mm)?|\d+(?:[.,]\d+)?\s?(?:W|A|mm²|mm2|HP|inch))$/i); if (m) { nm = m[1]; spec = m[2]; } } return { name: nm.slice(0, 200), spec: spec.trim().slice(0, 120), qty, unit: u || "cái", note: note.trim().slice(0, 200) || undefined }; };
/** Một dòng chữ tự do: "Ống uPVC phi 27 – 5 cây", "5 cây ống phi 27", "Co 27 x12". */
export function parseLine(raw: string): L | null {
  const s = raw.replace(/^\s*(?:[-–•*+]|\d+[.)])\s+/, "").trim(); if (s.length < 2) return null; let m;
  if ((m = s.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*(${UNITS})\\s+(.{2,})$`, "i")))) return mk(m[3], n(m[1]), unit(m[2]));
  if ((m = s.match(new RegExp(`^(.*?)[\\s:;,–=-]+(\\d+(?:[.,]\\d+)?)\\s*(${UNITS})\\.?$`, "i")))) return mk(m[1], n(m[2]), unit(m[3]));
  if ((m = s.match(/^(.*?)\s*(?:[x×*]|sl:?|số lượng:?)\s*(\d+)$/i))) return mk(m[1], n(m[2]));
  if ((m = s.match(/^(.*\S)\s*(?:[:=]|\s[–-])\s*(\d+)$/))) return mk(m[1], n(m[2]));
  return mk(s);
}
const nd = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();
const HEAD: [keyof L, RegExp][] = [["qty", /so luong|^sl$|qty|khoi luong/], ["unit", /don vi|dvt|^dv$|unit/], ["spec", /quy cach|kich thuoc|^loai$|size|spec/], ["note", /ghi chu|note/], ["name", /ten|san pham|vat tu|mat hang|hang hoa|name|noi dung/]];
/** Bảng (Excel, CSV): nhận dòng tiêu đề nếu có, nếu không thì đoán cột số lượng. */
export function parseRows(rows: string[][]): L[] {
  const r = rows.map((x) => x.map((c) => String(c ?? "").trim())).filter((x) => x.some(Boolean)); if (!r.length) return [];
  let map: Partial<Record<keyof L, number>> = {}, from = 0;
  for (let h = 0; h < Math.min(r.length, 12); h++) { const t: typeof map = {}; r[h].forEach((c, i) => { const k = HEAD.find(([k, re]) => t[k] === undefined && re.test(nd(c)))?.[0]; if (k) t[k] = i; }); if (t.name !== undefined && Object.keys(t).length > 1) { map = t; from = h + 1; break; } }
  if (map.name === undefined) {
    const w = Math.max(...r.map((x) => x.length)), num = (i: number) => r.filter((x) => /^\d+([.,]\d+)?$/.test(x[i] ?? "")).length / r.length, len = (i: number) => r.reduce((a, x) => a + (/[a-zà-ỹ]/i.test(x[i] ?? "") ? x[i].length : 0), 0);
    const c = Array.from({ length: w }, (_, i) => i); map.name = [...c].sort((a, b) => len(b) - len(a))[0]; const q = c.filter((i) => i > map.name! && num(i) > 0.5)[0]; if (q !== undefined) map.qty = q;
    const u = c.find((i) => i !== map.name && i !== q && r.filter((x) => new RegExp(`^(${UNITS})$`, "i").test(x[i] ?? "")).length / r.length > 0.5); if (u !== undefined) map.unit = u; if (w === 1) return r.flatMap((x) => parseLine(x[0]) ?? []);
  }
  const g = (x: string[], k: keyof L) => (map[k] === undefined ? "" : (x[map[k]!] ?? ""));
  return r.slice(from).flatMap((x) => { const name = g(x, "name"); if (name.length < 2 || /^(tong|cong|tong cong)\b/.test(nd(name))) return []; return [mk(name, n(g(x, "qty") || "1"), unit(g(x, "unit")), g(x, "spec"), g(x, "note"))]; }).slice(0, 300);
}
export const parseText = (t: string): L[] => { const l = t.split(/\r?\n/).filter((x) => x.trim()); return l.some((x) => x.includes("\t")) ? parseRows(l.map((x) => x.split("\t"))) : l.flatMap((x) => parseLine(x) ?? []).slice(0, 300); };
export function parseCsv(t: string): string[][] {
  const s = t.replace(/^\ufeff/, ""), first = s.split("\n")[0], d = [";", "\t", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0], out: string[][] = [[]]; let c = "", q = false;
  for (let i = 0; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === d) { out[out.length - 1].push(c); c = ""; } else if (ch === "\n") { out[out.length - 1].push(c); c = ""; out.push([]); } else if (ch !== "\r") c += ch; }
  out[out.length - 1].push(c); return out;
}
