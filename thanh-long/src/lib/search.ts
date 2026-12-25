import { normalize } from "./format";
import type { Product } from "./types";

/** Từ đồng nghĩa theo cách gọi ở cửa hàng. Mỗi nhóm là một ý, đã bỏ dấu. */
const SYN: string[][] = [
  ["cb", "aptomat", "at to mat", "mcb", "cau dao"], ["chong giat", "rccb", "rcbo", "elcb", "chong ro"], ["co", "cut", "khuyu", "elbow"], ["te", "nga ba", "chu t"],
  ["voi", "robinet", "voi nuoc"], ["o cam", "o dien", "o cam dien"], ["bong den", "bong", "den tron", "bulb"], ["lavabo", "chau rua mat", "bon rua mat"],
  ["bon cau", "bet", "xi bet", "toilet"], ["may bom", "mo to nuoc", "motor nuoc", "bom nuoc"], ["tua vit", "tuoc no vit", "to vit", "vit bake"], ["kim", "kem", "kiem"], ["mo let", "co le", "ket"],
  ["bang tan", "cao su non", "bang keo non"], ["van", "khoa nuoc"], ["sen", "voi tam", "voi sen"], ["con lan", "ru lo", "rulo"], ["ong upvc", "ong pvc", "ong nhua"], ["dau xit", "sung xit", "voi xit vuon"],
  ["bec", "pet tuoi", "bet tuoi", "tuoi phun"], ["xi phong", "siphon", "ong xa", "bo xa", "con tho"], ["but thu dien", "kiem tra dien", "but do dien", "thu dien"], ["binh nong lanh", "may nuoc nong", "may nong lanh"], ["quat", "quat tran", "quat dien"], ["may lanh", "dieu hoa"], ["o khoa", "khoa cua", "khoa treo", "khoa bam"], ["thoat san", "ga thoat", "ga thu san", "pheu"], ["den ban nguyet", "tuyp", "den tuyp", "mang den"], ["am tran", "downlight", "mat ech"], ["may khoan", "khoan"], ["oc vit", "dinh vit", "bu long", "bulong"],
];
/** Cụm dài xét trước: “vòi sen” là sen tắm, không phải “vòi” cộng “sen”. */
const PHRASES = SYN.flatMap((g) => g.map((w) => [w, g] as const)).sort((a, b) => b[0].length - a[0].length);
const INCH: [RegExp, string][] = [[/\b1\.?1\/2(?: ?inch)?\b/g, "phi 49"], [/\b1\.?1\/4(?: ?inch)?\b/g, "phi 42"], [/\b3\/4(?: ?inch)?\b/g, "phi 27"], [/\b1\/2(?: ?inch)?\b/g, "phi 21"]];
export type Doc = { slug: string; name: string; sku: string; t: { name: string; key: string; body: string }; words: string[]; variants: [string, string][] };

const prep = (s: string) => { let x = " " + normalize(s) + " "; for (const [r, v] of INCH) x = x.replace(r, v); return x.replace(/\bphi(\d)/g, "phi $1").replace(/(\d)(mm2|mm|m2|w|a|l|m|cm)\b/g, "$1 $2").replace(/\s+/g, " ").trim(); };
export const buildDoc = (p: Product): Doc => {
  const name = prep(p.name), key = prep([p.sku, p.brand ?? "", p.keywords, p.cat_name].join(" , ")), body = prep([p.summary, ...p.uses, ...p.specs.map((s) => s.v), ...p.variants].join(" , "));
  return { slug: p.slug, name: p.name, sku: prep(p.sku), t: { name, key, body }, words: [...new Set((name + " " + key).split(/[ ,]+/))].filter((w) => w.length > 2), variants: p.variants.map((v) => [v, prep(v)]) };
};
const has = (hay: string, w: string) => (" " + hay.replace(/,/g, " ") + " ").includes(" " + w + " ");
const near = (a: string, b: string) => { // cách nhau tối đa 1 phép sửa
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } }
  return e + (a.length - i) + (b.length - j) <= 1;
};
const STOP = new Set(["cho", "cai", "loai", "mua", "gia", "can", "toi", "o", "tai", "va", "pleiku", "gia", "lai", "bao", "nhieu", "cay", "bo", "mm", "inch"]);
export type Hit = { slug: string; score: number; variant?: string };

/** Tìm không dấu, từ đồng nghĩa, mã hàng, thương hiệu, quy cách; trả về cả quy cách khớp để giữ nguyên tới trang sản phẩm. */
export function search(docs: Doc[], raw: string, limit = 60): Hit[] {
  let s = prep(raw); if (!s) return [];
  const exact = docs.filter((d) => d.sku === s); if (exact.length) return exact.map((d) => ({ slug: d.slug, score: 50 }));
  const groups: string[][] = [];
  for (const [w, g] of PHRASES) if (!groups.includes(g) && has(s, w)) { groups.push(g); s = (" " + s + " ").replace(" " + w + " ", " ").trim(); }
  const spec = s.match(/\b(?:phi )?\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)?(?: (?:mm2|mm|m2|w|a|l|m|cm))?\b/g) ?? [];
  const nums = [...new Set(spec.map((x) => x.match(/\d+(?:\.\d+)?/g)!.at(-1)!))];
  const toks = s.split(/[ ,]+/).filter((w) => w && !STOP.has(w) && !/^\d/.test(w) && w !== "phi" && !/^(mm2|m2|w|a|l|m|cm)$/.test(w));
  const out: Hit[] = [];
  for (const d of docs) {
    let score = 0, hit = 0; const need = groups.length + toks.length;
    for (const g of groups) { const n = g.some((w) => has(d.t.name, w)), k = g.some((w) => has(d.t.key, w)); if (n) { score += 12 + (g.some((w) => d.t.name.startsWith(w + " ")) ? 2 : 0); hit++; } else if (k) { score += 7; hit++; } }
    for (const w of toks) {
      if (has(d.t.name, w)) { score += 9 + (d.t.name.startsWith(w + " ") ? 3 : 0); hit++; } else if (has(d.t.key, w)) { score += 5; hit++; }
      else if (d.words.some((x) => x.startsWith(w))) { score += 4; hit++; } else if (has(d.t.body, w)) { score += 2; hit++; }
      else if (w.length > 4 && d.words.some((x) => near(x, w))) { score += 2; hit++; }
    }
    if (need && hit < Math.ceil(need * 0.6)) continue;
    let variant: string | undefined;
    for (const n of nums) { if (has(d.t.name, n)) { score += 7; continue; } const v = d.variants.find(([, t]) => t.split(/[ x(),→]+/).includes(n)); if (v) { variant = v[0]; score += v[1].includes("→") ? 4 : 6; } else if (has(d.t.key, n)) score += 1; else if (!need) score -= 4; }
    if (!need && !variant && score <= 0) continue;
    if (d.t.name.startsWith(prep(raw))) score += 6;
    if (score > 0) out.push({ slug: d.slug, score, variant });
  }
  // Bỏ phần đuôi chỉ dính một từ chung (“ống” trong “ống nước 60”) khi đã có món khớp hơn hẳn
  out.sort((a, b) => b.score - a.score); return out.filter((h) => h.score >= out[0].score * 0.4).slice(0, limit);
}
