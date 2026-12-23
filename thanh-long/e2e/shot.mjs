// node e2e/shot.mjs <out> <width> <path...>  – chụp toàn trang, báo lỗi console và tràn ngang
import { chromium } from "playwright";
const [out, w, ...paths] = process.argv.slice(2), base = process.env.BASE ?? "http://localhost:3111";
const b = await chromium.launch({ channel: "msedge" });
await Promise.all(paths.map(async (p) => {
  const c = await b.newContext({ viewport: { width: +w, height: +w < 768 ? 800 : 900 }, reducedMotion: "reduce", ignoreHTTPSErrors: true }), g = await c.newPage(), er = [];
  g.on("console", (m) => m.type() === "error" && er.push(m.text().slice(0, 300))); g.on("pageerror", (e) => er.push("PAGE " + e.message.slice(0, 300)));
  const r = await g.goto(base + p, { waitUntil: "load", timeout: 120000 });
  await g.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 400)); });
  const ov = await g.evaluate(() => { const W = document.documentElement.clientWidth; return document.documentElement.scrollWidth > W ? [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 1).slice(0, 4).map((e) => e.tagName + "." + String(e.className).slice(0, 60)) : null; });
  const n = `${out}/${(p.replace(/[^a-z0-9]+/gi, "_") || "home")}-${w}`; await g.screenshot({ path: n + ".png", fullPage: true });
  console.log(r.status(), p, w, ov ? "TRÀN " + JSON.stringify(ov) : "", er.length ? "LỖI " + [...new Set(er)].slice(0, 3).join(" | ") : ""); await c.close();
}));
await b.close();
