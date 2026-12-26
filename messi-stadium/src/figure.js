// Nhân vật: khối SDF -> lưới (surface nets) -> gắn xương -> tạo dáng bằng hướng chi thể.
import * as THREE from 'three';

const { min, max, abs, sqrt, sin, cos, PI } = Math;
const hypot = (a, b, c = 0) => sqrt(a * a + b * b + c * c); // Math.hypot chậm hơn nhiều lần
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function cone(x, y, z, ax, ay, az, bx, by, bz, r1, r2) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az;
  const t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(px - dx * t, py - dy * t, pz - dz * t) - mix(r1, r2, t);
}
function ell(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = x - cx, py = y - cy, pz = z - cz;
  const k0 = hypot(px / rx, py / ry, pz / rz), k1 = hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
  return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
}

const Q = Math.SQRT1_2, SH = [0.17, 1.41];
const armT = (ax, y) => (ax - SH[0]) * Q - (y - SH[1]) * Q;

function torsoSD(ax, y, z) {
  const v = clamp((y - 0.84) / 0.62);
  const hx = v < 0.36 ? mix(0.178, 0.160, v / 0.36) : mix(0.160, 0.190, clamp((v - 0.36) / 0.4));
  const hz = v < 0.36 ? mix(0.130, 0.116, v / 0.36) : mix(0.116, 0.128, clamp((v - 0.36) / 0.4));
  const zz = z - 0.012 * sstep(0.4, 0.8, v);
  let d = (Math.pow(Math.pow(ax / hx, 2.5) + Math.pow(abs(zz) / hz, 2.5), 0.4) - 1) * 0.125;
  d = smax(d, (y - (1.492 - 0.33 * ax - 1.6 * zz * zz)) * 0.94, 0.07);
  return d;
}
function sleeveSD(ax, y, z) {
  const e = 0.235;
  const d = cone(ax, y, z, SH[0] - 0.02, SH[1] - 0.005, 0, SH[0] + Q * e, SH[1] - Q * e, 0, 0.066, 0.079);
  return max(d, armT(ax, y) - 0.215);
}
function armSD(ax, y, z) {
  const t = armT(ax, y), w = (ax - SH[0]) * Q + (y - SH[1]) * Q; // t dọc cánh tay, w ngang
  let d = cone(w, t, z, 0, 0, 0, 0, 0.28, 0, 0.049, 0.036);
  d = smin(d, ell(w, t, z, 0.004, 0.165, 0.014, 0.038, 0.075, 0.036), 0.025);
  d = smin(d, ell(w, t, z, 0, 0.15, -0.018, 0.036, 0.085, 0.032), 0.025);
  d = smin(d, cone(w, t, z, 0, 0.28, 0, 0, 0.525, 0.003, 0.034, 0.0235), 0.03);
  d = smin(d, ell(w, t, z, 0.010, 0.345, 0.010, 0.029, 0.070, 0.031), 0.025);
  return smin(d, ell(w, t, z, 0, 0.283, -0.024, 0.016, 0.02, 0.016), 0.02);
}
function hand(x, y, z) {
  const ax = abs(x), t = armT(ax, y), w = (ax - SH[0]) * Q + (y - SH[1]) * Q;
  let d = smin(cone(w, t, z, 0, 0.49, 0.003, 0, 0.55, 0.003, 0.0205, 0.0215), ell(w, t, z, 0, 0.565, 0.003, 0.0165, 0.046, 0.037), 0.02);
  for (let i = 0; i < 4; i++) { const q = i - 1.5, L = 0.665 - 0.007 * q * q; d = smin(d, cone(w, t, z, 0, 0.585, 0.003 + q * 0.0165, -0.006, L, 0.003 + q * 0.0215, 0.0098, 0.0078), 0.006); }
  return smin(d, cone(w, t, z, 0, 0.545, 0.028, -0.006, 0.600, 0.062, 0.0125, 0.0088), 0.012);
}
const TAU = PI * 2;
function shirtFold(x, y, z) {
  const ax = abs(x), a = Math.atan2(x, z), low = sstep(1.28, 0.88, y);
  const ridge = q => 1 - 2 * abs(sin(q)); // nếp sắc ở đỉnh, tròn ở đáy
  let f = 0.0050 * low * sin(a * 7 + 1.6 * sin(y * 7 + x * 5) + 0.8);
  f += 0.0042 * sstep(1.06, 0.92, y) * ridge(y * 34 + 1.8 * sin(a * 2.0 + 0.6) + 0.9 * sin(a * 5));
  const q = hypot(ax - 0.150, y - 1.27); f += 0.0055 * Math.exp(-q * q / 0.0085) * ridge((ax * 0.75 + y) * 44 + 1.3 * sin(z * 24));
  f += 0.0026 * ridge(y * 19 - ax * 22 + 2 * sin(a * 3)) * sstep(0.95, 1.1, y) * sstep(1.42, 1.3, y);
  const t = armT(ax, y); if (t > 0.03 && ax > 0.16) f += 0.0040 * ridge(t * 40 + 1.5 * sin(z * 34 + x * 9)) * sstep(0.03, 0.10, t);
  return f;
}
function bareTorso(ax, y, z) {
  let d = torsoSD(ax * 1.04, y, z * 1.06) + 0.004;
  d = smin(d, ell(ax, y, z, 0.172, 1.395, 0, 0.056, 0.062, 0.054), 0.05);
  d = smin(d, cone(ax, y, z, 0.17, 1.41, 0, 0.255, 1.325, 0, 0.055, 0.045), 0.03);
  d = smin(d, ell(ax, y, z, 0.075, 1.315, 0.098, 0.078, 0.052, 0.030), 0.03);
  d = smin(d, ell(ax, y, z, 0.105, 1.28, -0.095, 0.062, 0.10, 0.030), 0.04);
  for (let i = 0; i < 3; i++) d = smin(d, ell(ax, y, z, 0.034, 1.185 - i * 0.066, 0.104, 0.032, 0.036, 0.0125), 0.026);
  d = smax(d, -cone(ax, y, z, 0, 1.36, 0.142, 0, 0.98, 0.130, 0.004, 0.004), 0.018);
  d = smax(d, -cone(ax, y, z, 0, 1.38, -0.140, 0, 0.92, -0.122, 0.008, 0.008), 0.03);
  return max(smax(d, -ell(ax, y, z, 0, 0.995, 0.128, 0.006, 0.008, 0.012), 0.006), 0.838 - y);
}
function body(x, y, z, bare) {
  const ax = abs(x);
  let shirt = bare ? bareTorso(ax, y, z) : max(smin(torsoSD(ax, y, z), sleeveSD(ax, y, z), 0.05), 0.838 + 0.006 * sin(Math.atan2(x, z) * 3 + 1) - y);
  if (!bare && shirt < 0.05) shirt = max(shirt - shirtFold(x, y, z), 0.838 - y);
  const la = Math.atan2(ax - 0.10, z), hem = sstep(0.86, 0.58, y);
  let shorts = cone(ax, y, z, 0.082, 0.95, 0, 0.118, 0.54, 0.006, 0.098, 0.116);
  shorts = smin(shorts, ell(ax, y, z, 0, 0.93, -0.016, 0.158, 0.13, 0.128), 0.05);
  shorts -= 0.0065 * hem * sin(la * 5 + 1.4 * sin(y * 9) + (x > 0 ? 0.7 : 2.1)) + 0.0035 * (1 - 2 * abs(sin((y + ax * 0.9) * 30 + la * 1.2))) * sstep(0.60, 0.72, y);
  shorts = max(shorts, 0.575 - y);
  let leg = cone(ax, y, z, 0.095, 0.9, 0, 0.108, 0.52, 0.004, 0.083, 0.050);
  leg = smin(leg, ell(ax, y, z, 0.086, 0.575, 0.030, 0.028, 0.052, 0.027), 0.025);      // cơ đùi trong
  leg = smin(leg, ell(ax, y, z, 0.128, 0.605, 0.026, 0.028, 0.070, 0.028), 0.025);      // cơ đùi ngoài
  leg = smin(leg, cone(ax, y, z, 0.108, 0.50, 0.002, 0.115, 0.09, -0.010, 0.046, 0.0295), 0.025);
  leg = smin(leg, ell(ax, y, z, 0.093, 0.365, -0.026, 0.031, 0.088, 0.036), 0.022);     // bắp chân trong
  leg = smin(leg, ell(ax, y, z, 0.128, 0.385, -0.022, 0.028, 0.080, 0.033), 0.022);     // bắp chân ngoài
  leg = smin(leg, ell(ax, y, z, 0.108, 0.505, 0.040, 0.023, 0.028, 0.017), 0.018);      // xương bánh chè
  leg = smin(leg, ell(ax, y, z, 0.108, 0.452, 0.036, 0.014, 0.022, 0.012), 0.018);
  leg = smin(leg, ell(ax, y, z, 0.115, 0.098, -0.008, 0.038, 0.014, 0.022), 0.016);     // mắt cá
  const guard = ell(ax, y, z, 0.110, 0.27, 0.020, 0.034, 0.105, 0.030);                 // bọc ống đồng dưới tất
  const sock = max(smin(leg, guard, 0.015) - 0.0055 - 0.0022 * sin(y * 150 + 2 * sin(ax * 60)) * sstep(0.17, 0.10, y) - 0.0045 * sstep(0.405, 0.42, y), y - 0.44);
  let boot = ell(ax, y, z, 0.124, 0.040, 0.092, 0.040, 0.034, 0.082);
  boot = smin(boot, cone(ax, y, z, 0.121, 0.050, 0.055, 0.116, 0.078, 0.008, 0.032, 0.036), 0.03);
  boot = smin(boot, ell(ax, y, z, 0.116, 0.050, -0.030, 0.033, 0.050, 0.036), 0.025);
  boot = smax(boot, y - 0.104 + 0.25 * max(0, z), 0.01);
  const sole = max(ell(ax, y, z, 0.122, 0.014, 0.036, 0.044, 0.05, 0.140), y - 0.016);
  boot = max(min(boot, sole), 0.004 - y);
  let neck = cone(ax, y, z, 0, 1.40, -0.014, 0, 1.56, 0.002, 0.061, 0.050);
  neck = smin(neck, cone(ax, y, z, 0.020, 1.44, 0.038, 0.050, 1.57, -0.002, 0.012, 0.014), 0.02);
  neck = smin(neck, ell(ax, y, z, 0, 1.525, 0.046, 0.010, 0.014, 0.010), 0.014);
  return min(shirt, shorts, leg, sock, boot, neck, armSD(ax, y, z));
}
function cranium(x, y, z, g) { return ell(x, y, z, 0, 1.668, -0.006, 0.073 + g, 0.092 + g, 0.093 + g); }
const EYE = [0.0305, 1.6500, 0.0715], ER = 0.0128;
function head(x, y, z, fine) {
  const ax = abs(x);
  let d = smin(cranium(x, y, z, 0), ell(x, y, z, 0, 1.612, 0.018, 0.0555, 0.076, 0.069), 0.045);
  d = smin(d, cone(ax, y, z, 0.052, 1.606, 0.000, 0.016, 1.560, 0.062, 0.016, 0.016), 0.03);     // xương hàm
  d = smin(d, ell(ax, y, z, 0.043, 1.628, 0.052, 0.019, 0.012, 0.022), 0.028);                   // gò má
  d = smin(d, ell(x, y, z, 0, 1.557, 0.069, 0.019, 0.013, 0.014), 0.022);
  d = smin(d, ell(ax, y, z, 0.026, 1.6695, 0.0815, 0.024, 0.0065, 0.009), 0.018);                // gờ mày
  d = smax(d, -ell(ax, y, z, 0.0300, 1.6500, 0.0985, 0.0185, 0.0115, 0.0165), 0.014);
  d = smin(d, cone(x, y, z, 0, 1.660, 0.0850, 0, 1.6215, 0.1040, 0.0055, 0.0088), 0.013);
  d = smin(d, ell(x, y, z, 0, 1.6185, 0.1040, 0.0100, 0.0082, 0.0090), 0.007);
  d = smin(d, ell(ax, y, z, 0.0125, 1.6160, 0.0920, 0.0066, 0.0066, 0.0095), 0.006);
  if (fine) {
    d = smax(d, -ell(ax, y, z, 0.0066, 1.6090, 0.0985, 0.0034, 0.0034, 0.0058), 0.003);
    const eye = hypot(ax - EYE[0], y - EYE[1], z - EYE[2]);
    let lid = max(eye - ER - 0.0022, -ell(ax, y, z, EYE[0] + 0.0005, EYE[1] - 0.0011, 0.0885, 0.0126, 0.0043, 0.030));
    d = smin(max(d, -(eye - ER - 0.0004)), lid, 0.0045);
  }
  let lip = smin(ell(x, y, z, 0, 1.5925, 0.0845, 0.0225, 0.0050, 0.0105), ell(ax, y, z, 0.0058, 1.5945, 0.0880, 0.0090, 0.0044, 0.0080), 0.004);
  lip = smin(lip, ell(x, y, z, 0, 1.5830, 0.0845, 0.0190, 0.0060, 0.0100), 0.003);
  d = smin(d, lip, 0.006);
  if (fine) { d = smax(d, -cone(ax, y, z, 0, 1.5882, 0.0985, 0.0245, 1.5872, 0.0830, 0.0016, 0.0012), 0.003); d = smax(d, -ell(x, y, z, 0, 1.6025, 0.0985, 0.0026, 0.006, 0.004), 0.004); }
  let ear = ell(ax, y, z, 0.0775, 1.6370, -0.0060, 0.0085, 0.0290, 0.0175);
  if (fine) { ear = smax(ear, -ell(ax, y, z, 0.0865, 1.6400, -0.0030, 0.0062, 0.0205, 0.0108), 0.004); ear = smin(ear, ell(ax, y, z, 0.0790, 1.6330, 0.0070, 0.004, 0.006, 0.004), 0.004); }
  d = smin(d, ear, 0.008);
  return smin(d, cone(x, y, z, 0, 1.5, -0.008, 0, 1.6, -0.006, 0.051, 0.050), 0.03);
}
const strands = (x, y, z, f) => sin(x * f + 4 * sin(y * 30)) * sin(z * f * 0.7 + x * 40) * 0.5 + sin((x * 0.8 + z) * f * 1.6 + y * 60) * 0.3;
function hairShort(x, y, z) {
  const ax = abs(x);
  let d = cranium(x, y, z, 0.009 + 0.012 * sstep(1.69, 1.75, y) + 0.008 * sstep(0.0, 0.07, z) * sstep(1.71, 1.75, y)) + 0.0050 * strands(x, y, z, 118);
  d = smax(d, -(y - z * 0.95 - 1.645 + 0.55 * max(0, ax - 0.045) + 0.004 * sin(x * 170)) * Q, 0.005);
  return d;
}
function hairLong(x, y, z) {
  const ax = abs(x);
  let cap = cranium(x, y, z, 0.018) ;
  cap = smax(cap, -(y - z * 0.85 - 1.622), 0.012);
  let back = ell(x, y, z, 0, 1.605, -0.034, 0.094, 0.135, 0.085);
  back = smax(back, z - 0.028 - 0.25 * (y - 1.6), 0.02);
  back = smax(back, 1.505 - y + 0.012 * sin(x * 90), 0.012);
  return smin(cap, back, 0.03) + 0.0040 * strands(x, y, z, 105);
}

function surfaceNets(f, lo, hi, h) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 2);
  const [nx, ny, nz] = n, S = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), B = 4;
  const at = (i, j, k) => f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = at(i + 1.5, j + 1.5, k + 1.5), skip = abs(c) > h * B * 1.5;
    for (let c2 = k; c2 < min(k + B, nz); c2++) for (let b = j; b < min(j + B, ny); b++) for (let a = i; a < min(i + B, nx); a++)
      S[id(a, b, c2)] = skip ? c : at(a, b, c2);
  }
  const vi = new Int32Array(S.length).fill(-1), P = [], N = [], I = [];
  const E = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]], g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let q = 0; q < 8; q++) { g[q] = S[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (g[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) {
      const t = g[a] / (g[a] - g[b]);
      x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); c++;
    }
    vi[id(i, j, k)] = P.length / 3;
    const X = lo[0] + (i + x / c) * h, Y = lo[1] + (j + y / c) * h, Z = lo[2] + (k + z / c) * h, e = h * 0.6;
    P.push(X, Y, Z);
    const a = f(X + e, Y, Z) - f(X - e, Y, Z), b = f(X, Y + e, Z) - f(X, Y - e, Z), d = f(X, Y, Z + e) - f(X, Y, Z - e), l = hypot(a, b, d) || 1;
    N.push(a / l, b / l, d / l);
  }
  const quad = (a, b, c, d, fl) => fl ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = S[id(i, j, k)] < 0;
    if (s !== S[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
    if (s !== S[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !s);
    if (s !== S[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s);
  }
  return { P, N, I };
}

// Xương: 0 hông 1 lưng 2 ngực 3 đầu | 4 vaiT 5 tayT 6 cẳngT | 7 8 9 phải | 10 đùiT 11 ốngT 12 bànT | 13 14 15 phải
const J = [
  [0, 0.94, 0], [0, 1.06, 0], [0, 1.24, 0], [0, 1.50, -0.004],
  [0.05, 1.42, 0], [0.17, 1.41, 0], [0.17 + Q * 0.28, 1.41 - Q * 0.28, 0],
  [-0.05, 1.42, 0], [-0.17, 1.41, 0], [-0.17 - Q * 0.28, 1.41 - Q * 0.28, 0],
  [0.095, 0.90, 0], [0.108, 0.50, 0.004], [0.115, 0.085, -0.008],
  [-0.095, 0.90, 0], [-0.108, 0.50, 0.004], [-0.115, 0.085, -0.008]].map(v => new THREE.Vector3(...v));
const PARENT = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14];
export const WRIST_LEN = 0.60;

function weights(x, y, z, part, out) {
  if (part && part !== 3) { out.si.push(3, 0, 0, 0); out.sw.push(1, 0, 0, 0); return; }
  const w = new Float32Array(16), ax = abs(x), L = x >= 0, A = L ? 4 : 7, G = L ? 10 : 13;
  if (part === 3) w[A + 2] = 1; else if (part) w[3] = 1;
  else {
    const t = armT(ax, y), aSD = min(armSD(ax, y, z), sleeveSD(ax, y, z)), tSD = torsoSD(ax, y, z);
    const arm = y > 0.8 && ax > 0.1 ? sstep(-0.03, 0.03, tSD - aSD) * sstep(-0.08, 0.10, t) : 0;
    const clav = (1 - arm) * sstep(0.05, 0.16, ax) * sstep(1.26, 1.42, y);
    const fore = sstep(0.235, 0.325, t);
    w[A + 1] = arm * (1 - fore); w[A + 2] = arm * fore; w[A] = clav;
    const r = 1 - arm - clav;
    if (y > 0.72) {
      const hd = sstep(1.46, 1.54, y), ch = sstep(1.12, 1.30, y) * (1 - hd), sp = sstep(0.96, 1.12, y) * (1 - ch - hd);
      const low = 1 - ch - hd - sp, th = low * sstep(0.97, 0.76, y) * sstep(0.0, 0.05, ax) * (y > 0.84 ? 0.55 : 1);
      w[3] += r * hd; w[2] += r * ch; w[1] += r * sp; w[0] += r * (low - th); w[G] += r * th;
    } else {
      const both = 0.5 * sstep(0.03, 0, ax), sh = sstep(0.555, 0.455, y), ft = sstep(0.115, 0.06, y), O = L ? 13 : 10;
      const th = (1 - sh); w[G] += r * th * (1 - both); w[O] += r * th * both;
      w[G + 1] += r * sh * (1 - ft); w[G + 2] += r * sh * ft;
    }
  }
  const o = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), s = o.reduce((q, i) => q + w[i], 0) || 1;
  out.si.push(...o); out.sw.push(...o.map(i => w[i] / s));
}

// Tóc/râu từng sợi: dải mảnh mọc trên bề mặt, uốn theo hướng chải
function fibres(m, n, o, seed) {
  const P = [], N = [], I = [], R = []; let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const nv = m.P.length / 3, p = new THREE.Vector3(), q = new THREE.Vector3(), nn = new THREE.Vector3(), d = new THREE.Vector3(), w = new THREE.Vector3(), g = new THREE.Vector3();
  for (let k = 0, tries = 0; k < n && tries < n * 30; tries++) {
    const i = (rnd() * nv | 0) * 3; p.set(m.P[i], m.P[i + 1], m.P[i + 2]); nn.set(m.N[i], m.N[i + 1], m.N[i + 2]); const c = o(p, nn, d, rnd); if (!c) continue; k++;
    p.x += (rnd() - .5) * .004; p.y += (rnd() - .5) * .004; p.addScaledVector(nn, -.0015);
    d.addScaledVector(nn, -d.dot(nn)).normalize(); g.copy(d).addScaledVector(nn, c.lift).normalize(); w.crossVectors(d, nn).normalize(); const b = P.length / 3, tone = rnd() * .45;
    for (let j = 0; j < 3; j++) { q.copy(p).addScaledVector(g, c.len * j / 2).addScaledVector(d, c.len * .10 * j * j).addScaledVector(nn, -c.len * c.curl * j * j).addScaledVector(w, (rnd() - .5) * c.len * .16 * j); const h = j === 2 ? 0 : c.w * (1 - j * .22) / 2;
      const a = nn.clone().addScaledVector(w, .55).normalize(), e = nn.clone().addScaledVector(w, -.55).normalize(); if (h) { P.push(q.x + w.x * h, q.y + w.y * h, q.z + w.z * h, q.x - w.x * h, q.y - w.y * h, q.z - w.z * h); N.push(a.x, a.y, a.z, e.x, e.y, e.z); R.push(tone, tone); } else { P.push(q.x, q.y, q.z); N.push(nn.x, nn.y, nn.z); R.push(tone); } }
    for (const [x, y, z] of [[0, 1, 2], [1, 3, 2], [2, 3, 4]]) I.push(b + x, b + y, b + z, b + x, b + z, b + y);
  }
  return { P, N, I, R };
}
const CROWN = new THREE.Vector3(0.012, 1.765, -0.035);
const combShort = (p, n, d, r) => { const side = sstep(1.715, 1.655, p.y), fr = sstep(0.0, 0.06, p.z); d.copy(p).sub(CROWN); d.y -= .02; d.x += .05 * fr; d.y += .085 * fr * (1 - side); if (side > .5) d.set(p.x * .2, -1, -.35); return { len: (.030 - .017 * side) * (.7 + .6 * r()), lift: .42 * (1 - side) + .10, curl: .035, w: 1 }; };
const combLong = (p, n, d, r) => { const lo = sstep(1.70, 1.62, p.y), fr = sstep(.02, .07, p.z); d.copy(p).sub(CROWN); d.x += .06 * Math.sign(p.x + .01) * fr; d.y -= .04 + .12 * lo; return { len: .052 * (.7 + .6 * r()), lift: .16 + .1 * r(), curl: .03, w: 1 }; };
const combBeard = (p, n, d, r) => { const ax = abs(p.x); if (p.z < -.004 || p.y > 1.614 - .022 * r() + .42 * max(0, ax - .035) || p.y < 1.535 || (hypot(p.x / .027, (p.y - 1.588) / .0125) < 1 && p.z > .06) || (p.y > 1.6035 && ax < .02 && p.z > .085)) return 0; d.set(p.x * .4, -1, .12); return { len: .0085 * (.7 + .6 * r()), lift: .5, curl: .05, w: .62 }; };
const combBrow = (p, n, d, r) => { const ax = abs(p.x), c = 1.6715 + .10 * min(0, ax - .036) - .30 * max(0, ax - .038); if (p.z < .045 || ax < .0125 || ax > .052 || abs(p.y - c) > .0042 * (1.2 - ax * 11)) return 0; d.set(Math.sign(p.x), .30 - 9 * max(0, ax - .03), 0); return { len: .0105 * (.7 + .5 * r()), lift: .12, curl: .02, w: .55 }; };

const raw = {}, memo = (k, f) => raw[k] ||= f();
function build(lod, long, beard, bare) {
  const h = lod ? 0.0145 : 0.0088, hh = lod ? 0.0072 : 0.0034;
  const P = [], N = [], I = [], part = [], sk = { si: [], sw: [] };
  const add = (m, id) => {
    const b = P.length / 3;
    for (let i = 0; i < m.P.length; i += 3) {
      P.push(m.P[i], m.P[i + 1], m.P[i + 2]); N.push(m.N[i], m.N[i + 1], m.N[i + 2]); part.push(id + (m.R ? m.R[i / 3] : 0));
      weights(m.P[i], m.P[i + 1], m.P[i + 2], id, sk);
    }
    for (const i of m.I) I.push(i + b);
  };
  add(memo('b' + lod + bare, () => surfaceNets((x, y, z) => body(x, y, z, bare), [-0.68, -0.02, -0.18], [0.68, 1.57, 0.22], h)), 0);
  for (const s of [-1, 1]) { const a = s > 0 ? 0.50 : -0.68; add(memo('h' + lod + s, () => surfaceNets(hand, [a, 0.88, -0.055], [a + 0.18, 1.09, 0.085], lod ? 0.0062 : 0.0042)), 3); }
  const H = memo('f' + lod, () => surfaceNets((x, y, z) => head(x, y, z, !lod), [-0.10, 1.50, -0.115], [0.10, 1.775, 0.125], hh)); add(H, 1);
  const C = memo('c' + lod + long, () => surfaceNets(long ? hairLong : hairShort, [-0.12, 1.49, -0.14], [0.12, 1.80, 0.125], lod ? 0.0072 : 0.0052)); add(C, 2);
  const wd = lod ? .0062 : .0030, F = (m, n, f, k, s) => { const r = fibres(m, n, (...a) => { const c = f(...a); if (c) c.w *= k; return c; }, s); add(r, 2); };
  F(C, lod ? 1100 : 5200, long ? combLong : combShort, wd, 77);
  if (!lod) {
    F(H, 420, combBrow, wd, 9); if (beard) F(H, 3600, combBeard, wd, 31);
    for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(ER, 20, 14), a = g.attributes, p = Array.from(a.position.array), m = { P: p.map((v, i) => v + [EYE[0] * s, EYE[1], EYE[2]][i % 3]), N: Array.from(a.normal.array), I: Array.from(g.index.array) }; add(m, 4); }
  }
  const g = new THREE.BufferGeometry(), A = (a, n) => new THREE.Float32BufferAttribute(a, n);
  g.setAttribute('position', A(P, 3)); g.setAttribute('normal', A(N, 3)); g.setAttribute('rest', g.attributes.position); g.setAttribute('restN', g.attributes.normal);
  g.setAttribute('part', A(part, 1)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sk.si, 4)); g.setAttribute('skinWeight', A(sk.sw, 4));
  g.setIndex(I); return g;
}
const cache = {};
const geo = (lod, long, beard, bare) => cache[lod + '|' + !!long + '|' + !!(beard && !lod) + '|' + !!bare] ||= build(lod, !!long, !!beard, !!bare);

// ---------- Áo đấu ----------
export function kitCanvas(k) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); x.scale(2, 2);
  for (let s = 0; s < 2; s++) {
    x.save(); x.translate(s * 512, 0); x.beginPath(); x.rect(0, 0, 512, 512); x.clip();
    x.fillStyle = k.base; x.fillRect(0, 0, 512, 512);
    if (k.stripes) {
      const { n, c: col, grad } = k.stripes, w = 512 / (n * 2 + 1);
      for (let i = 0; i < n; i++) {
        const X = w * (2 * i + 1);
        if (grad) { const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#2f86bd'); g.addColorStop(0.35, col); g.addColorStop(1, '#a9dbf3'); x.fillStyle = g; } else x.fillStyle = col;
        x.fillRect(X, 0, w, 512);
      }
    }
    if (k.half) { x.fillStyle = k.half; x.fillRect(s ? 0 : 256, 0, 256, 512); }
    if (k.num) {
      x.fillStyle = k.ink; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
      const T = (t, px, y, sx) => { x.save(); x.translate(256, y); x.scale(sx, 1); x.font = `800 ${px}px "Saira Extra Condensed", Bahnschrift, Impact, sans-serif`; if (k.edge) { x.strokeStyle = k.edge; x.lineWidth = px * 0.07; x.strokeText(t, 0, 0); } x.fillText(t, 0, 0); x.restore(); };
      if (!s) { if (k.name) T(k.name, 66, 128, 1.35); T(k.num, 262, 352, 1.12); } else { if (k.front) T(k.num, 92, 215, 1.1); x.fillStyle = k.ink; x.strokeStyle = k.edge || k.base; x.lineWidth = 4; x.beginPath(); x.moveTo(330, 150); x.lineTo(372, 150); x.quadraticCurveTo(374, 188, 351, 202); x.quadraticCurveTo(328, 188, 330, 150); x.fill(); x.stroke(); x.fillStyle = k.trim === k.ink ? k.sleeve : k.trim; x.fillRect(347, 154, 8, 40); }
    }
    x.restore();
  }
  return c;
}
const texOf = k => { const t = new THREE.CanvasTexture(kitCanvas(k)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export const fold = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

let NZ; const noise3 = () => { if (NZ) return NZ; const d = new Uint8Array(32768); let r = 12345; for (let i = 0; i < d.length; i++) d[i] = (r = (r * 16807) % 2147483647) >> 7 & 255; NZ = new THREE.Data3DTexture(d, 32, 32, 32); NZ.format = THREE.RedFormat; NZ.minFilter = NZ.magFilter = THREE.LinearFilter; NZ.wrapS = NZ.wrapT = NZ.wrapR = THREE.RepeatWrapping; NZ.unpackAlignment = 1; NZ.needsUpdate = true; return NZ; };
function material(k, skin, hair, beard, lod, band, tat) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0 });
  const C = v => new THREE.Color(v);
  const U = { nz: { value: noise3() }, kit: { value: texOf(k) }, cSleeve: { value: C(k.sleeve || k.base) }, cTrim: { value: C(k.trim || k.base) }, cShort: { value: C(k.shorts) }, cSock: { value: C(k.socks) }, cBoot: { value: C(k.boots || '#1d2024') }, cSkin: { value: C(skin) }, cHair: { value: C(hair) }, uOpt: { value: new THREE.Vector4(beard, k.bare ? 1 : 0, lod ? 1 : 0, tat) }, cBand: { value: C(band || '#000') }, uBand: { value: band ? 1 : 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rest,restN;attribute float part;varying vec3 vR,vRN;varying float vPt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=rest;vRN=restN;vPt=part;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D kit;uniform highp sampler3D nz;uniform vec3 cSleeve,cTrim,cShort,cSock,cBoot,cSkin,cHair,cBand;uniform vec4 uOpt;uniform float uBand;varying vec3 vR,vRN;varying float vPt;float gRough,gH,gSkin,gCloth;${fold}
      float vt(vec3 x){vec3 i=floor(x),f=x-i;return textureLod(nz,(i+f*f*(3.-2.*f)+.5)/32.,0.).r;}`)
      .replace('#include <color_fragment>', `
      {vec3 p=vR;float ax=abs(p.x);vec3 c;gRough=.78;gH=0.;gSkin=0.;gCloth=0.;float px=length(fwidth(p));
       float t=(ax-.17)*.70711-(p.y-1.41)*.70711,pw=(ax-.17)*.70711+(p.y-1.41)*.70711,pr=abs(pw);
       float mott=vt(p*30.),pore=vt(p*vec3(900.));vec3 skin=cSkin*mix(vec3(.90,.84,.82),vec3(1.06,1.04,1.02),mott);
       if(vPt>3.5){vec2 q=vec2(ax-.0312,p.y-1.6496);float r=length(q);c=mix(vec3(.60,.56,.53),vec3(.42,.27,.24),smoothstep(.006,.0125,abs(q.x)));
         c=mix(c,mix(vec3(.16,.075,.03),vec3(.05,.022,.010),smoothstep(.0035,.0058,r)),smoothstep(.0062,.0056,r)*step(.0745,p.z));c=mix(c,vec3(.004),smoothstep(.0027,.0022,r)*step(.0745,p.z));c*=smoothstep(.0085,.003,p.y-1.6485);gRough=.06;}
       else if(vPt>2.5){c=skin*mix(1.,.86,smoothstep(.015,.0,abs(fract(t*31.)-.5)*.03)*step(.6,t));gSkin=1.;gRough=.54;
         float nail=step(.648,t)*step(0.,-pw);c=mix(c,cSkin*vec3(1.18,1.05,1.0),nail*.4);}
       else if(vPt>1.5){float k=fract(vPt)*2.2;c=cHair*(.60+.75*k);c*=.75+.5*vt(vec3(p.x*160.,p.y*28.,p.z*110.));gRough=.42;}
       else if(vPt>.5){c=skin;gSkin=1.;gRough=.50+.10*pore;gH=pore*.00022;
         float ck=smoothstep(.028,.0,length(vec2(ax-.042,(p.y-1.622)*1.1)))*step(.02,p.z);c=mix(c,c*vec3(1.10,.80,.76),ck*.55);
         float nz=smoothstep(.016,.0,length(p-vec3(0.,1.618,.106)));c=mix(c,c*vec3(1.10,.80,.76),nz*.5);
         c*=1.-.32*smoothstep(.019,.008,length(vec2((ax-.030)*.85,(p.y-1.6485)*1.5)))*step(.05,p.z);
         float eb=smoothstep(.0052,.002,abs(p.y-(1.6715+.10*min(0.,ax-.036)-.30*max(0.,ax-.038))))*smoothstep(.010,.014,ax)*smoothstep(.054,.046,ax)*step(.045,p.z);
         c=mix(c,cHair*.8,eb*(uOpt.z>.5?.9:.55));
         if(uOpt.z>.5){float ey=smoothstep(1.15,.8,length(vec2((ax-.029)/.0125,(p.y-1.650)/.0052)))*step(.06,p.z);float ir=smoothstep(1.2,.8,length(vec2(ax-.029,p.y-1.650)/.0052))*step(.06,p.z);c=mix(c,vec3(.55,.51,.48),ey);c=mix(c,vec3(.03,.018,.012),ir);}
         else{float e=length(vec2((ax-.0308)/.0138,(p.y-1.6490)/.0053));c=mix(c,vec3(.10,.045,.03),smoothstep(1.25,1.0,e)*step(.074,p.z)*step(1.6495,p.y)*.85);}
         float lip=smoothstep(1.15,.85,length(vec2(p.x/.0225,(p.y-1.5878)/.0100)))*step(.072,p.z);
         c=mix(c,cSkin*vec3(.86,.50,.47),lip*.75);c*=1.-.55*smoothstep(.0016,.0004,abs(p.y-1.5880))*lip;gRough=mix(gRough,.34,lip);
         float bd=smoothstep(1.619,1.588,p.y-.42*max(0.,ax-.035)+.010*(vt(p*90.)-.5))*smoothstep(-.012,.012,p.z)*(1.-lip)*smoothstep(1.527,1.545,p.y);
         c=mix(c,cHair*vec3(1.9,1.35,1.0),clamp(bd*(.45+.55*vt(p*520.))*uOpt.x,0.,1.)*.62);c=mix(c,c*vec3(.86,.88,.92),bd*(1.-uOpt.x)*.35);
         float sc=smoothstep(1.700,1.722,p.y-p.z*.12)*.0;c=mix(c,cHair,sc);}
       else if(p.y>.8&&t>.2180&&pr<.11){c=skin;gSkin=1.;gRough=.52;gH=vn(p*vec3(60.,60.,60.))*.0009;if(t<.228&&length(vec2(pr,p.z))>.052)c=cSleeve*.25;
         if(uOpt.w>.5&&p.x<0.&&t<.525){vec3 q=vec3(t*46.,pw*60.,p.z*60.);float a=vt(q+vt(q*.6)*3.),b=vt(q*2.3+7.);float ln=smoothstep(.055,.02,abs(a-.5))+smoothstep(.05,.02,abs(b-.45))*.7+smoothstep(.62,.74,vt(q*.7+3.))*.55;c=mix(c,vec3(.055,.065,.075),clamp(ln,0.,1.)*.62);}}
       else if(p.y>1.44&&length(p.xz-vec2(0.,-.008))<.0645){c=skin;gSkin=1.;gRough=.52;}
       else if(p.y>.8365){
         vec2 uv=vec2(p.x/.40+.5,(p.y-.84)/.66);bool bk=vRN.z<0.;if(bk)uv.x=1.-uv.x;uv.x=clamp(uv.x,.004,.996)*.5+(bk?0.:.5);
         c=textureGrad(kit,uv,dFdx(p.xy)*vec2(1.25,1.5152),dFdy(p.xy)*vec2(1.25,1.5152)).rgb;float sl=smoothstep(.035,.042,t)*step(pr,.1);c=mix(c,cSleeve,sl);
         if(t>.198&&pr<.1)c=cTrim;if(p.y>1.42&&length(p.xz-vec2(0.,-.004))<.081)c=cTrim;
         if(uBand>.5&&p.x>.212&&pr<.083&&t>.135&&t<.188){c=cBand;c=mix(c,vec3(.9),step(abs(t-.1615),.004));}
         float seam=min(abs(t-.038)+step(.1,pr),abs(p.z+.002)+step(.12,1.-step(.13,ax))+step(1.30,p.y));c*=1.-.28*smoothstep(.0026,.0008,seam);c*=1.-.25*smoothstep(.0014,.0005,abs(p.y-.853));
         if(uOpt.y>.5){c=skin*(1.-.35*smoothstep(.009,.005,length(vec2(ax-.085,p.y-1.300)))*step(0.,p.z));gSkin=1.;gRough=.5;}
         else{gCloth=1.;c*=.955+.09*vt(p*24.);float dirt=smoothstep(.62,.85,vt(p*9.+4.))*smoothstep(1.12,.86,p.y);c=mix(c,c*vec3(.80,.86,.66),dirt*.45);
           float a=vn(p*vec3(15.,6.,15.)+vt(p*7.)*2.4);gH=(1.-abs(a*2.-1.))*.0085;}}
       else if(p.y>.5745){c=cShort;gCloth=1.;if(ax>.17)c=mix(c,cTrim,smoothstep(.0,.004,.012-abs(p.z)));c*=1.-.25*smoothstep(.0014,.0005,abs(p.y-.588));c*=.95+.1*vt(p*22.);gH=(1.-abs(vn(p*vec3(20.,7.,20.)+vt(p*9.)*2.)*2.-1.))*.008;}
       else if(p.y>.4405){c=skin;gSkin=1.;gRough=.52;c=mix(c,c*vec3(1.05,.84,.80),smoothstep(.035,.0,length(vec2(ax-.108,p.y-.505)))*step(0.,p.z)*.5);if(p.y>.560&&length(vec2(ax-.106,p.z-.003))>.0655)c=cShort*.25;}
       else if(p.y>.094+.0*p.z){c=cSock;gCloth=1.;if(p.y>.400&&p.y<.412||p.y>.420&&p.y<.426)c=cTrim;float an=atan(p.z,ax-.112);gH=sin(an*46.)*.00045+vn(p*vec3(40.,90.,40.))*.0012;c*=.93+.1*vt(p*60.);}
       else{c=cBoot;gRough=.30;float lz=step(.03,p.z)*step(p.z,.092)*smoothstep(.017,.013,abs(ax-.121))*step(.052,p.y);c=mix(c,cBoot*.45+.02,lz);
         float lc=smoothstep(.0022,.0012,abs(fract(p.z*82.)-.5)*.0122)*lz;c=mix(c,vec3(.85),lc);gH=lc*.0014;
         float sw=smoothstep(.0045,.003,abs((p.z-.02)*.55-(p.y-.030)))*step(-.03,p.z)*step(p.z,.075);c=mix(c,vec3(.88),sw*.8);if(p.y<.0165){c=mix(vec3(.75),cBoot,.35);gRough=.4;}c=mix(c,c*vec3(.55,.62,.40),smoothstep(.03,.0,p.y)*.6);}
       if(gCloth>.5){float wv=smoothstep(.0016,.0004,px);gH+=(sin(p.x*2600.)*sin(p.y*2600.))*.00012*wv;}
       diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;')
      .replace('#include <normal_fragment_maps>', `
      {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(gH)*FS,hy=dFdy(gH)*FS;
       vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1);det*=faceDirection;
       vec3 gr=sign(det)*(hx*R1+hy*R2);float fade=smoothstep(.09,.02,length(fwidth(vR)));
       vec3 nn=normalize(abs(det)*normal-gr*fade);if(abs(det)>1e-9)normal=nn;}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float rim=pow(1.-nv,2.6);vec3 E=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
       reflectedLight.directDiffuse+=gSkin*(E*vec3(.16,.025,.0)+rim*vec3(.10,.030,.018)*.8);          // da: ánh đỏ dưới da
       reflectedLight.directDiffuse+=gCloth*rim*diffuseColor.rgb*.30;}                                  // vải: viền tơ`)
      .replace('void main() {', '#define FS 3.2\nvoid main() {');
  };
  return m;
}

// ---------- Tư thế: hướng trong hệ nhân vật (x trái, y lên, z trước) ----------
const V = (x, y, z) => [x, y, z];
export const stand = { pel: V(0, 0, 0), chest: V(0, 0, 0), head: V(0, 0, 0), lu: V(.28, -1, .02), lf: V(.12, -1, .22), ru: V(-.28, -1, .02), rf: V(-.12, -1, .22), lt: V(.10, -1, .05), ls: V(.03, -1, -.05), rt: V(-.10, -1, .05), rs: V(-.03, -1, -.05), ft: 0, lift: 0 };
const P = o => ({ ...stand, ...o });
const sw = (a, s = 0) => V(s, -cos(a), sin(a));
export function run(ph, amp = 1) {
  const leg = q => { const a = 0.22 + 0.82 * amp * sin(q), k = 0.25 + 1.45 * amp * Math.pow(max(0, cos(q)), 1.2); return [sw(a), sw(a - k)]; };
  const arm = (q, s) => { const a = 0.05 + 0.85 * amp * sin(q); return [V(.38 * s, -cos(a), sin(a)), V(-.12 * s, .12 + .75 * sin(a), 1)]; };
  const [lt, ls] = leg(ph), [rt, rs] = leg(ph + PI), [lu, lf] = arm(ph + PI, 1), [ru, rf] = arm(ph, -1);
  lt[0] = ls[0] = .05; rt[0] = rs[0] = -.05;
  return P({ pel: V(.16, .18 * sin(ph), 0), chest: V(.26, -.32 * sin(ph), .06 * sin(ph)), head: V(.05, 0, 0), lt, ls, rt, rs, lu, lf, ru, rf, lift: .05 * abs(cos(ph)) * amp });
}
export const POSE = {
  stand,
  ready: P({ pel: V(.25, 0, 0), chest: V(.38, 0, 0), lu: V(.75, -1, .25), lf: V(.6, -.3, .9), ru: V(-.75, -1, .25), rf: V(-.6, -.3, .9), lt: V(.38, -1, .55), ls: V(.12, -1, -.45), rt: V(-.38, -1, .55), rs: V(-.12, -1, -.45) }),
  lunge: P({ pel: V(.3, .3, -.1), chest: V(.45, .3, -.2), lu: V(1, .1, .3), lf: V(1, .3, .5), ru: V(-1, -.2, -.5), rf: V(-1, .2, -.4), lt: V(.35, -.35, 1), ls: V(.1, -1, .55), rt: V(-.3, -1, -.75), rs: V(-.1, -.45, -1), ft: -.3 }),
  slide: P({ pel: V(-.95, .2, .1), chest: V(-.55, .2, .1), head: V(.4, 0, 0), lu: V(.8, -1, -.6), lf: V(.5, -1, -.4), ru: V(-1, .35, .1), rf: V(-1, .6, .4), lt: V(.05, -.12, 1), ls: V(.05, -.10, 1), rt: V(-.45, .12, 1), rs: V(-.1, -.8, -.4), ft: -.6 }),
  fall: P({ pel: V(-.75, .5, .25), chest: V(-.95, .5, .35), head: V(.6, 0, 0), lu: V(1, .2, -.5), lf: V(1, -.4, -.5), ru: V(-1, -.4, -.7), rf: V(-.7, -1, -.5), lt: V(.5, .25, 1), ls: V(.3, -.5, 1), rt: V(-.3, -.35, 1), rs: V(-.2, -1, .35), ft: -.5 }),
  down: P({ pel: V(-1.35, .5, .1), chest: V(-1.05, .4, .1), head: V(.7, 0, 0), lu: V(1, -.35, -.7), lf: V(.8, -.6, -.3), ru: V(-1, -.35, -.7), rf: V(-.8, -.6, -.3), lt: V(.25, .15, 1), ls: V(.2, -.55, 1), rt: V(-.3, .55, 1), rs: V(-.1, -1, .55), ft: -.5 }),
  windL: P({ pel: V(.05, -.45, 0), chest: V(.25, .5, .1), lu: V(.9, -.4, -.9), lf: V(.8, -.2, -.8), ru: V(-1, -.1, .5), rf: V(-.7, .2, .9), lt: V(.18, -.75, -.85), ls: V(.1, -.1, -1), rt: V(-.12, -1, .22), rs: V(-.05, -1, -.25), ft: -.3 }),
  kickL: P({ pel: V(-.22, .35, 0), chest: V(.12, -.45, 0), lu: V(.9, -.5, -.6), lf: V(.8, -.6, -.2), ru: V(-1, -.05, -.45), rf: V(-1, .25, -.2), lt: V(-.02, -.35, 1), ls: V(-.08, -.22, 1), rt: V(-.12, -1, -.05), rs: V(-.03, -1, -.3), ft: -.5 }),
  chipL: P({ pel: V(-.1, .2, 0), chest: V(.3, -.3, 0), head: V(.2, 0, 0), lu: V(1, -.3, -.4), lf: V(1, .1, 0), ru: V(-1, -.2, -.2), rf: V(-1, .3, .2), lt: V(.02, -.75, .75), ls: V(0, -.8, .6), rt: V(-.12, -1, .1), rs: V(-.03, -1, -.35), ft: -.2 }),
  header: P({ pel: V(-.12, .1, .1), chest: V(-.38, .15, .12), head: V(-.28, .25, 0), lu: V(1, -.25, -.3), lf: V(.9, .55, .2), ru: V(-1, -.1, -.2), rf: V(-.8, .8, .4), lt: V(.18, -1, -.25), ls: V(.1, -.55, -1), rt: V(-.18, -1, -.1), rs: V(-.1, -.65, -1), ft: .7 }),
  jumpBad: P({ pel: V(.1, 0, 0), chest: V(.1, 0, 0), head: V(-.5, 0, 0), lu: V(.8, .5, .3), lf: V(.4, 1, .3), ru: V(-.8, -.2, .3), rf: V(-.6, .5, .6), lt: V(.15, -1, .1), ls: V(.1, -1, -.5), rt: V(-.15, -1, .35), rs: V(-.1, -1, -.5), ft: .4 }),
  dive: P({ pel: V(.1, 0, -1.25), chest: V(0, 0, -1.45), head: V(0, 0, .3), lu: V(1, .75, .2), lf: V(1, .55, .2), ru: V(1, .25, .4), rf: V(1, .3, .3), lt: V(-1, -.35, .2), ls: V(-1, -.3, -.4), rt: V(-1, -.65, -.1), rs: V(-.7, -.5, -.8), ft: .5, lift: .55 }),
  spread: P({ pel: V(.1, 0, 0), chest: V(.2, 0, 0), lu: V(1, -.15, .25), lf: V(1, .2, .4), ru: V(-1, -.15, .25), rf: V(-1, .2, .4), lt: V(.65, -1, .3), ls: V(.35, -1, -.3), rt: V(-.65, -1, .3), rs: V(-.35, -1, -.3) }),
  sky: P({ chest: V(-.14, 0, 0), head: V(-.42, 0, 0), lu: V(.42, 1, .16), lf: V(.10, 1, .14), ru: V(-.42, 1, .16), rf: V(-.10, 1, .14) }),
  arms: P({ chest: V(-.1, 0, 0), head: V(-.15, 0, 0), lu: V(.8, 1, .1), lf: V(.45, 1, .2), ru: V(-.8, 1, .1), rf: V(-.45, 1, .2) }),
  shirt: P({ chest: V(-.08, 0, 0), head: V(.02, 0, 0), lu: V(.62, .10, 1), lf: V(-.02, .55, 1), ru: V(-.62, .10, 1), rf: V(.02, .55, 1), lt: V(.22, -1, .05), ls: V(.06, -1, -.05), rt: V(-.22, -1, .05), rs: V(-.06, -1, -.05) }),
  kneel: P({ pel: V(.18, 0, 0), chest: V(.42, 0, 0), head: V(.42, 0, 0), lu: V(.45, -.55, 1), lf: V(-.52, 1, .30), ru: V(-.45, -.55, 1), rf: V(.52, 1, .30), lt: V(.22, -1, .28), ls: V(.05, -.10, -1), rt: V(-.22, -1, .28), rs: V(-.05, -.10, -1), ft: 1.35 }),
  kneelUp: P({ pel: V(-.05, 0, 0), chest: V(-.2, 0, 0), head: V(-.3, 0, 0), lu: V(.75, 1, .2), lf: V(.3, 1, .2), ru: V(-.75, 1, .2), rf: V(-.3, 1, .2), lt: V(.22, -1, .18), ls: V(.05, -.10, -1), rt: V(-.22, -1, .18), rs: V(-.05, -.10, -1), ft: 1.35 }),
  cup0: P({ chest: V(.08, 0, 0), head: V(.35, 0, 0), lu: V(.35, -1, .45), lf: V(-.55, .25, 1), ru: V(-.35, -1, .45), rf: V(.55, .25, 1) }),
  cup1: P({ chest: V(-.16, 0, 0), head: V(-.30, 0, 0), lu: V(.40, 1, .22), lf: V(-.42, 1, .12), ru: V(-.40, 1, .22), rf: V(.42, 1, .12), lt: V(.16, -1, .05), ls: V(.04, -1, -.05), rt: V(-.16, -1, .05), rs: V(-.04, -1, -.05) }),
  clapO: P({ chest: V(-.05, 0, 0), head: V(-.08, 0, 0), lu: V(.62, .85, .45), lf: V(-.20, 1, .30), ru: V(-.62, .85, .45), rf: V(.20, 1, .30) }),
  clapC: P({ chest: V(-.05, 0, 0), head: V(-.08, 0, 0), lu: V(.52, .85, .55), lf: V(-.60, 1, .28), ru: V(-.52, .85, .55), rf: V(.60, 1, .28) }),
  photo: P({ pel: V(.1, 0, 0), chest: V(.12, 0, 0), head: V(-.12, 0, 0), lu: V(.35, -.6, .8), lf: V(-.45, 1, .75), ru: V(-.35, -.6, .8), rf: V(.45, 1, .75), lt: V(.2, -.12, 1), ls: V(.05, -1, -.05), rt: V(-.18, -1, .1), rs: V(-.05, -.12, -1), ft: 0 }),
};
export function blend(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b; const o = {};
  for (const k in stand) o[k] = Array.isArray(stand[k]) ? stand[k].map((_, i) => mix(a[k][i], b[k][i], t)) : mix(a[k], b[k], t);
  return o;
}

const D = new THREE.Vector3(Q, -Q, 0), Dm = new THREE.Vector3(-Q, -Q, 0);
const restThL = J[11].clone().sub(J[10]).normalize(), restShL = J[12].clone().sub(J[11]).normalize(), restThR = J[14].clone().sub(J[13]).normalize(), restShR = J[15].clone().sub(J[14]).normalize();
const TWO = [[5, 'lu', D], [6, 'lf', D], [8, 'ru', Dm], [9, 'rf', Dm], [10, 'lt', restThL], [11, 'ls', restShL], [13, 'rt', restThR], [14, 'rs', restShR]];
const qa = Array.from({ length: 16 }, () => new THREE.Quaternion()), eu = new THREE.Euler(), v3 = new THREE.Vector3(), qI = new THREE.Quaternion(), qT = new THREE.Quaternion();

export const FIGS = [];
export class Figure {
  constructor(scene, S, { kit, skin = '#c98f6b', hair = '#2a1a10', beard = 0, band = 0, tat = 0, long = false, lod = 1, scale = 1 }) {
    this.S = S * scale; this.root = new THREE.Group(); this.root.scale.setScalar(this.S); scene.add(this.root);
    this.bones = J.map((j, i) => { const b = new THREE.Bone(), p = PARENT[i]; b.position.copy(j); if (p >= 0) b.position.sub(J[p]); return b; });
    this.bones.forEach((b, i) => PARENT[i] >= 0 && this.bones[PARENT[i]].add(b));
    const g = geo(lod, long, beard, kit.bare); this.mesh = new THREE.SkinnedMesh(g, material(kit, skin, hair, beard, lod, band, tat));
    this.root.add(this.bones[0]); this.root.add(this.mesh); this.root.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.bones)); this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.6); this.mesh.frustumCulled = true;
    this.pose = stand; this.home = scene; FIGS.push(this);
  }
  set(x, z, yaw, pose, lift = 0, ground = 0) {
    this.pose = pose; const r = this.root; r.position.set(x, ground, z); r.rotation.y = yaw;
    const E = (i, e, base) => { eu.set(e[0], e[1], e[2], 'YXZ'); qa[i].setFromEuler(eu); if (base) qa[i].premultiply(base); };
    E(0, pose.pel); E(2, pose.chest); qa[1].slerpQuaternions(qa[0], qa[2], .5); E(3, pose.head, qa[2]);
    for (const [i, k, rest] of TWO) { v3.set(...pose[k]).normalize(); if (i > 9) { qa[i].setFromUnitVectors(rest, v3); } else { // tay: xoay theo ngực trước để hạn chế xoắn
        qT.copy(qa[2]); const rr = rest.clone().applyQuaternion(qT); qI.setFromUnitVectors(rr, v3); qa[i].copy(qI).multiply(qT); } }
    qa[4].slerpQuaternions(qa[2], qa[5], .30); qa[7].slerpQuaternions(qa[2], qa[8], .30);
    eu.set(pose.ft, 0, 0); qT.setFromEuler(eu);
    for (const [f, s] of [[12, 11], [15, 14]]) { const w = Math.min(1, Math.max(0, -v3.set(...pose[s === 11 ? 'ls' : 'rs']).normalize().y)); qa[f].copy(qT).slerp(qI.copy(qa[s]), 1 - w * .8); }
    for (let i = 0; i < 16; i++) { const p = PARENT[i]; this.bones[i].quaternion.copy(p < 0 ? qa[i] : qI.copy(qa[p]).invert().multiply(qa[i])); }
    // chạm đất: điểm thấp nhất của gối/cổ chân/mũi giày/hông
    const w = [], h = i => { const p = PARENT[i]; const o = v3.copy(J[i]).sub(p < 0 ? J[0] : J[p]); if (p < 0) { w[0] = 0; return; } o.applyQuaternion(qa[p]); w[i] = w[p] + o.y; };
    for (const i of [0, 1, 2, 10, 11, 12, 13, 14, 15]) h(i);
    let lo = Math.min(-.12, w[2] - .10);
    for (const [k, a] of [[11, 12], [14, 15]]) { lo = Math.min(lo, w[k] - .055, w[a] - .05); lo = Math.min(lo, w[a] + v3.set(0, -.08, .15).applyQuaternion(qa[a]).y, w[a] + v3.set(0, -.08, -.03).applyQuaternion(qa[a]).y); }
    this.bones[0].position.set(0, -lo + (pose.lift || 0) + lift, 0);
  }
  hand(left, out, len = WRIST_LEN - .28) { const b = this.bones[left ? 6 : 9]; this.root.updateMatrixWorld(true); return b.localToWorld(out.set((left ? 1 : -1) * Q * len, -Q * len, 0)); }
  top(out) { return out.set(0, 1.8, 0).multiplyScalar(this.S).add(this.root.position); }
}
