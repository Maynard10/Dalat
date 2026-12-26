// Sân cỏ, khán đài, mái che, bảng LED, khung thành.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fold } from './figure.js';

export const L = 52.5, W = 34, GOAL_S = 2.3;
export const BOWL = { a: 61, b: 42, r: 15 };
export const TIERS = [{ rows: 22, o: 0, y: 1.7, d: .90, h: .42 }, { rows: 31, o: 21, y: 16.2, d: .88, h: .62 }];

// Chu vi hình chữ nhật bo góc, lệch ra ngoài o. Trả điểm, pháp tuyến hướng vào sân, và nhãn cạnh.
export function ring(o) {
  const { a, b, r } = BOWL, sx = 2 * (a - r), sz = 2 * (b - r), R = r + o, arc = Math.PI / 2 * R, per = 2 * (sx + sz) + 4 * arc;
  const seg = [[sx, 0], [arc, 1], [sz, 2], [arc, 3], [sx, 4], [arc, 5], [sz, 6], [arc, 7]];
  const at = s => {
    s = ((s % per) + per) % per; let i = 0; while (s > seg[i][0] && i < 7) { s -= seg[i][0]; i++; }
    const cx = a - r, cz = b - r;
    switch (i) {
      case 0: return [-cx + s, -(b + o), 0, 1, 0];
      case 2: return [a + o, -cz + s, -1, 0, 1];
      case 4: return [cx - s, b + o, 0, -1, 2];
      case 6: return [-(a + o), cz - s, 1, 0, 3];
    }
    const q = s / R, [px, pz, a0] = { 1: [cx, -cz, -Math.PI / 2], 3: [cx, cz, 0], 5: [-cx, cz, Math.PI / 2], 7: [-cx, -cz, Math.PI] }[i];
    const A = a0 + q; return [px + Math.cos(A) * R, pz + Math.sin(A) * R, -Math.cos(A), -Math.sin(A), -1];
  };
  return { per, at };
}
// Quét một mặt cắt [(o,y)...] theo chu vi. uv.x = mét, uv.y = 0..1 dọc mặt cắt
function sweep(profile, N = 176) {
  const P = [], UV = [], I = [], M = profile.length, uo = profile[0][0], us = [];
  const { a, b, r } = BOWL, base = ring(0), ts = [];
  { const n = N / 8, sx = 2 * (a - r), sz = 2 * (b - r), arc = Math.PI / 2 * r; let s = 0, u = 0; for (const l of [sx, arc, sz, arc, sx, arc, sz, arc]) { for (let i = 0; i < n; i++) { ts.push(s + l * i / n); us.push(u + (l === arc ? Math.PI / 2 * (r + uo) : l) * i / n); } s += l; u += l === arc ? Math.PI / 2 * (r + uo) : l; } ts.push(s - 1e-4); us.push(u); }
  for (const [i, s] of ts.entries()) { const [x, z, nx, nz] = base.at(s); profile.forEach(([o, y], j) => { P.push(x - nx * o, y, z - nz * o); UV.push(us[i], j / (M - 1)); }); }
  for (let i = 0; i < ts.length - 1; i++) for (let j = 0; j < M - 1; j++) { const q = i * M + j; I.push(q, q + 1, q + M, q + 1, q + M + 1, q + M); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  g = g.toNonIndexed(); g.computeVertexNormals(); return g;
}

function pitchTexture() {
  const PX = 30, mx = 8.5, mz = 8, c = document.createElement('canvas'); c.width = (2 * (L + mx)) * PX; c.height = (2 * (W + mz)) * PX;
  const x = c.getContext('2d'); x.scale(PX, PX); x.translate(L + mx, W + mz);
  x.fillStyle = '#1b3d22'; x.fillRect(-90, -60, 180, 120);
  for (let i = -8; i < 8; i++) { x.fillStyle = i & 1 ? '#2b5a31' : '#204826'; x.fillRect(i * L / 7.5, -W - 1.5, L / 7.5 + .02, 2 * W + 3); }
  x.globalAlpha = .13; for (let j = -5; j < 5; j++) if (j & 1) { x.fillStyle = '#7fbf6a'; x.fillRect(-L, j * W / 5, 2 * L, W / 5); } x.globalAlpha = 1;
  const g = x.getImageData(0, 0, c.width, c.height), d = g.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 22; d[i] += n * .8; d[i + 1] += n; d[i + 2] += n * .5; } x.putImageData(g, 0, 0);
  // vết mòn trước khung thành và giữa sân
  for (const [wx, wz, wr] of [[-49, 0, 7], [49, 0, 7], [0, 0, 5], [-41, 0, 3], [41, 0, 3]]) for (let i = 0; i < 260; i++) { const a = Math.random() * 7, r = wr * Math.sqrt(Math.random()); x.fillStyle = `rgba(112,104,58,${.05 + Math.random() * .06})`; x.beginPath(); x.ellipse(wx + Math.cos(a) * r, wz + Math.sin(a) * r * 1.3, .2 + Math.random() * .5, .15 + Math.random() * .3, a, 0, 7); x.fill(); }
  x.strokeStyle = x.fillStyle = 'rgba(214,220,206,.9)'; x.lineWidth = .17;
  const R = (a, b, w, h) => x.strokeRect(a, b, w, h), arc = (cx, cz, r, a, b) => { x.beginPath(); x.arc(cx, cz, r, a, b); x.stroke(); }, dot = (a, b) => { x.beginPath(); x.arc(a, b, .22, 0, 7); x.fill(); };
  R(-L, -W, 2 * L, 2 * W); x.beginPath(); x.moveTo(0, -W); x.lineTo(0, W); x.stroke(); arc(0, 0, 9.15, 0, 7); dot(0, 0);
  for (const s of [-1, 1]) { const e = s * L; R(Math.min(e, e - s * 16.5), -20.16, 16.5, 40.32); R(Math.min(e, e - s * 5.5), -9.16, 5.5, 18.32); dot(e - s * 11, 0); const q = Math.acos(5.5 / 9.15); s > 0 ? arc(L - 11, 0, 9.15, Math.PI - q, Math.PI + q) : arc(-L + 11, 0, 9.15, -q, q); for (const t of [-1, 1]) arc(e, t * W, 1, s > 0 ? (t > 0 ? Math.PI : Math.PI / 2) : (t > 0 ? -Math.PI / 2 : 0), s > 0 ? (t > 0 ? 1.5 * Math.PI : Math.PI) : (t > 0 ? 0 : Math.PI / 2)); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return { t, w: 2 * (L + mx), h: 2 * (W + mz) };
}

function goal(s) {
  const g = new THREE.Group(), w = 7.32 * GOAL_S / 2, h = 2.44 * GOAL_S, d = 2.1 * GOAL_S, r = .15;
  const post = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35, emissive: '#444' });
  const tube = (a, b, R = r) => { const v = new THREE.Vector3(...a), u = new THREE.Vector3(...b), l = v.distanceTo(u), m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, l, 12), post); m.position.copy(v).lerp(u, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u.sub(v).normalize()); m.castShadow = true; g.add(m); };
  tube([0, 0, -w], [0, h, -w]); tube([0, 0, w], [0, h, w]); tube([0, h, -w - r], [0, h, w + r]); tube([d, 0, -w], [d, 0, w], .06);
  for (const z of [-w, w]) { tube([0, h, z], [d * .45, h, z], .06); tube([d * .45, h, z], [d, 0, z], .06); }
  const V = [], line = (a, b) => V.push(...a, ...b), st = .42;
  const prof = [[0, h], [d * .45, h], [d, 0]], along = []; for (let i = 0; i < 2; i++) { const [a, b] = [prof[i], prof[i + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / st); for (let k = 0; k <= n; k++) along.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  for (const [x, y] of along) line([x, y, -w], [x, y, w]);
  for (let z = -w; z <= w + .01; z += st) for (let i = 0; i < along.length - 1; i++) line([...along[i], z], [...along[i + 1], z]);
  for (const z of [-w, w]) { const xm = y => d * .45 + d * .55 * (1 - y / h); for (let y = 0; y < h; y += st) line([0, y, z], [xm(y), y, z]); for (let x = 0; x < d; x += st) line([x, 0, z], [x, x < d * .45 ? h : h * (1 - (x - d * .45) / (d * .55)), z]); }
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
  g.add(new THREE.LineSegments(ng, new THREE.LineBasicMaterial({ color: '#dfe9ea', transparent: true, opacity: .32 })));
  g.position.x = s * L; if (s < 0) g.rotation.y = Math.PI; return g;
}

export const textCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return { c, x: c.getContext('2d'), t }; };
export const FONT = '"Saira Extra Condensed", Bahnschrift, Impact, sans-serif';

const ledMat = (map, rep, gain, speed) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, rep: { value: rep }, t: { value: 0 }, gain: { value: gain }, sp: { value: speed } }, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D map;uniform float rep,t,gain,sp;varying vec2 u;void main(){vec2 q=vec2(u.x/rep+t*sp,u.y);
   vec3 c=texture2D(map,q).rgb;gl_FragColor=vec4(c*gain,1.);}` });

export function buildStadium(scene, q) {
  const out = { led: [], glow: { value: new THREE.Color('#2b6a94') }, flags: { value: 0 } };
  // Cỏ
  const pt = pitchTexture(), gm = new THREE.MeshStandardMaterial({ map: pt.t, roughness: .92 });
  gm.onBeforeCompile = s => { s.uniforms.glow = out.glow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform vec3 glow;' + fold).replace('#include <map_fragment>', `#include <map_fragment>
      {vec3 V=normalize(cameraPosition-vW);float b=vn(vec3(vW.x*.12,0.,vW.z*.12)),n=vn(vec3(vW.x*5.,1.,vW.z*5.)),f=vn(vec3(vW.x*34.,2.,vW.z*16.));
      float nr=1.-smoothstep(10.,60.,distance(cameraPosition,vW));
      diffuseColor.rgb*=.80+.34*b;diffuseColor.rgb*=mix(1.,.62+.42*n+.42*f,nr*.85);
      float cl=vn(vec3(vW.x*1.7,5.,vW.z*1.7)),cr=vn(vec3(vW.x*13.,3.,vW.z*13.));diffuseColor.rgb*=.86+.20*cl+.12*cr;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.12,.62),smoothstep(.60,.90,vn(vec3(vW.x*.55,9.,vW.z*.55)))*.40);
      float sd=mod(floor((vW.x+60.)/7.),2.)*2.-1.;diffuseColor.rgb*=1.+.11*sd*V.x;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `{vec2 a=vec2(58.1,38.6)-abs(vW.xz);float g=exp(-max(0.,a.x)*.42)+exp(-max(0.,a.y)*.42);vec3 V=normalize(cameraPosition-vW);totalEmissiveRadiance+=glow*g*.11*(.6+.8*vn(vec3(vW.x*3.,1.,vW.z*3.)))*(1.+1.5*pow(1.-V.y,3.));}`);
  };
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(pt.w, pt.h).rotateX(-Math.PI / 2), gm); pitch.receiveShadow = true; scene.add(pitch);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(190, 150).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#16232c', roughness: .85 })); apron.position.y = -.06; scene.add(apron);
  scene.add(goal(1), goal(-1));
  for (const [x, z] of [[-L, -W], [L, -W], [-L, W], [L, W]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 3.4), new THREE.MeshStandardMaterial({ color: '#f1efe6' })); p.position.set(x, 1.7, z); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .9), new THREE.MeshStandardMaterial({ color: '#8fd0f2', side: 2 })); f.position.set(.65, 1.25, 0); p.add(f); p.castShadow = true; scene.add(p); }

  // Khán đài bậc
  const conc = new THREE.MeshStandardMaterial({ color: '#26323a', roughness: .95, side: THREE.DoubleSide }), parts = [];
  for (const T of TIERS) { const pr = [[T.o - .5, T.y - (T.o ? 1.4 : 1.7)], [T.o - .5, T.y + .55], [T.o - .4, T.y + .55], [T.o - .4, T.y]]; for (let i = 0; i < T.rows; i++) pr.push([T.o + (i + 1) * T.d - .4, T.y + i * T.h], [T.o + (i + 1) * T.d - .4, T.y + (i + 1) * T.h]); pr.push([T.o + T.rows * T.d + 1.4, T.y + T.rows * T.h]); parts.push(sweep(pr)); }
  const top = TIERS[1].y + TIERS[1].rows * TIERS[1].h, back = TIERS[1].o + TIERS[1].rows * TIERS[1].d + 1.4;
  parts.push(sweep([[back, top], [back, 52]]), sweep([[21, 10.5], [21, 15]]));
  const bowl = new THREE.Mesh(mergeGeometries(parts), conc); bowl.receiveShadow = false; scene.add(bowl);

  // Mái: tấm che, giàn thép, dải đèn
  const roofM = new THREE.MeshStandardMaterial({ color: '#1b262c', roughness: .8, side: THREE.DoubleSide, emissive: '#0a1114' });
  scene.add(new THREE.Mesh(sweep([[16, 51.5], [16, 53.6], [30, 56], [back + 2, 53]]), roofM), new THREE.Mesh(sweep([[16, 51.5], [32, 53.2], [back + 2, 51.5]]), roofM));
  const R0 = ring(0), tr = [], M4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 76; i++) { const [x, z, nx, nz] = R0.at(R0.per * i / 76), a = new THREE.Vector3(x - nx * 17, 50.6, z - nz * 17), b = new THREE.Vector3(x - nx * back, 49.4, z - nz * back), len = a.distanceTo(b), g = new THREE.BoxGeometry(.35, len, .9); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize())); g.applyMatrix4(M4.makeTranslation(...a.clone().lerp(b, .5).toArray())); tr.push(g); }
  scene.add(new THREE.Mesh(mergeGeometries(tr), new THREE.MeshStandardMaterial({ color: '#4d5b60', roughness: .6 })));
  { const lat = [], bar = (a, b, w) => { const l = a.distanceTo(b), g = new THREE.BoxGeometry(w, l, w); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize())); g.applyMatrix4(M4.makeTranslation(...a.clone().lerp(b, .5).toArray())); lat.push(g); };
    for (let i = 0; i < 76; i++) { const [x, z, nx, nz] = R0.at(R0.per * i / 76), at = (o, y) => new THREE.Vector3(x - nx * o, y, z - nz * o), hi = o => 50.4 - (o - 17) * .035, lo = o => hi(o) - 2.6 * Math.sin(Math.min(1, (o - 16) / 34) * 2.6 + .25); let p = at(17, hi(17) - .5);
      for (let k = 1; k <= 8; k++) { const o = 17 + k * 4; const q = at(o, k & 1 ? lo(o) : hi(o)); bar(p, q, .16); p = q; if (k > 1) bar(at(o - 4, lo(o - 4)), at(o, lo(o)), .24); } }
    for (const o of [24, 33, 42]) for (let i = 0; i < 76; i++) { const f = j => { const [x, z, nx, nz] = R0.at(R0.per * j / 76); return new THREE.Vector3(x - nx * o, 49.6, z - nz * o); }; bar(f(i), f(i + 1), .2); }
    scene.add(new THREE.Mesh(mergeGeometries(lat), new THREE.MeshStandardMaterial({ color: '#6c7b80', roughness: .5, metalness: .3 }))); }
  const lamps = [], spots = [], R1 = ring(15.4), nL = 104;
  for (let i = 0; i < nL; i++) { if (i % 13 > 9) continue; const [x, z, nx, nz] = R1.at(R1.per * i / nL), g = new THREE.BoxGeometry(2.9, 1.5, .3); g.rotateX(.62); g.rotateY(Math.atan2(nx, nz)); g.translate(x, 50.7, z); lamps.push(g); spots.push([x, 50.6, z, nx, nz]); }
  scene.add(new THREE.Mesh(mergeGeometries(lamps), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u;varying vec3 n;void main(){u=uv;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;varying vec3 n;void main(){vec2 q=fract(u*vec2(6.,3.))-.5;float r=length(q);float on=step(.5,abs(n.y));float w=fwidth(u.x)*6.;float d=mix(smoothstep(.46,.36,r)+smoothstep(.2,.0,r)*.8,.62,smoothstep(.3,1.,w));gl_FragColor=vec4(mix(vec3(.05),vec3(11.,10.8,9.8),d)*mix(.12,1.,1.),1.);}' })));
  // Luồng sáng
  const bp = [], bu = [], bi = [];
  spots.forEach(([x, y, z, nx, nz], i) => { if (i % 4) return; const k = bp.length / 3, tx = nz, tz = -nx, l = 54; bp.push(x - tx * 1.6, y, z - tz * 1.6, x + tx * 1.6, y, z + tz * 1.6, x + nx * l - tx * 15, 0, z + nz * l - tz * 15, x + nx * l + tx * 15, 0, z + nz * l + tz * 15); bu.push(0, 0, 1, 0, 0, 1, 1, 1); bi.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); });
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(bu, 2)); bg.setIndex(bi);
  const beams = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float e=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x);gl_FragColor=vec4(vec3(.80,.93,.90)*e*pow(clamp(1.-u.y,0.,1.),2.2)*.085,1.);}' })); beams.renderOrder = 5; scene.add(beams);

  // LED viền tầng và quanh sân
  const rib = textCanvas(2048, 64), ad = textCanvas(2048, 64); out.rib = rib; out.ad = ad;
  const ribbon = new THREE.Mesh(sweep([[20.4, 12.1], [20.4, 14.4]]), ledMat(rib.t, ring(20.4).per / 7, 1.1, .010)); scene.add(ribbon); out.led.push(ribbon.material);
  const bx = L + 5.6, bz = W + 4.6, H = 1.5, adM = ledMat(ad.t, 48, .9, -.012); out.led.push(adM);
  const board = (x, z, len, ry) => { const g = new THREE.PlaneGeometry(len, H), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * len); const m = new THREE.Mesh(g, adM); m.position.set(x, H / 2 + .1, z); m.rotation.y = ry; scene.add(m); const b = new THREE.Mesh(new THREE.BoxGeometry(len, H + .15, .3), conc); b.position.set(0, 0, -.2); m.add(b); };
  board(0, -bz, 2 * bx - 6, 0); board(0, bz, 2 * bx - 6, Math.PI); board(bx, 0, 2 * bz - 6, -Math.PI / 2); board(-bx, 0, 2 * bz - 6, Math.PI / 2);

  { // Lan can thép quanh hai tầng
    const steel = new THREE.MeshStandardMaterial({ color: '#b9c4c6', roughness: .35, metalness: .7 }), rail = (o, y) => sweep([[o - .05, y], [o, y + .06], [o + .05, y], [o, y - .06], [o - .05, y]]), g = [rail(20.45, 17.5), rail(20.45, 17.15), rail(-.45, 3.0), rail(-.45, 2.65)];
    for (const [o, y0, h] of [[20.45, 16.7, .85], [-.45, 2.2, .85]]) { const r = ring(o), n = Math.round(r.per / 2.4); for (let i = 0; i < n; i++) { const [x, z] = r.at(r.per * i / n); g.push(new THREE.CylinderGeometry(.035, .035, h, 5).toNonIndexed().translate(x, y0 + h / 2, z)); } }
    scene.add(new THREE.Mesh(mergeGeometries(g), steel)); }
  { // Băng rôn người hâm mộ treo ở tầng trên
    const r = ring(20.3), list = [['VAMOS LEO', '#f3f1ea', '#1d6fa5'], ['ROSARIO SIEMPRE ESTUVO CERCA', '#6fbbe4', '#101820'], ['MESSI 10', '#8f1b3c', '#f0c63c'], ['GRACIAS CAPITÁN', '#f3f1ea', '#101820'], ['VISCA BARÇA', '#173f93', '#f0c63c'], ['VIỆT NAM ♥ MESSI', '#c8202a', '#ffd94a'], ['LA PULGA', '#6fbbe4', '#ffffff'], ['SOÑAMOS CON VOS', '#101820', '#8fd3f7']], n = 26;
    const at = document.createElement('canvas'); at.width = 1024; at.height = 128 * list.length; const x = at.getContext('2d'); list.forEach(([t, bg, fg], i) => { const y = i * 128; x.fillStyle = bg; x.fillRect(0, y, 1024, 128); for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(${k & 1 ? '0,0,0' : '255,255,255'},.035)`; x.fillRect(Math.random() * 1024, y + Math.random() * 128, 3 + Math.random() * 90, 2); } x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 104px ${FONT}`; x.save(); x.translate(512, y + 70); x.scale(Math.min(1.9, 960 / x.measureText(t).width), 1); x.fillText(t, 0, 0); x.restore(); });
    const tx = new THREE.CanvasTexture(at); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const g = [];
    for (let i = 0; i < n; i++) { const w = 8.5, s0 = r.per * (i + .3) / n, k = i * 3 % list.length, P = [], U = [], I = [], N = []; for (let j = 0; j <= 12; j++) { const [px, pz, nx, nz] = r.at(s0 + w * j / 12), b = .05 * Math.sin(j * 2.1 + i); for (const e of [0, 1]) { P.push(px + nx * (.04 + b * e), 16.7 - e * 1.75 - .06 * Math.sin(j / 12 * Math.PI * 3), pz + nz * (.04 + b * e)); U.push(j / 12, 1 - (k + e) / list.length); N.push(nx, 0, nz); } if (j < 12) { const q = j * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); b.setIndex(I); g.push(b); }
    scene.add(new THREE.Mesh(mergeGeometries(g), new THREE.MeshStandardMaterial({ map: tx, roughness: .9, side: 2, emissive: '#fff', emissiveMap: tx, emissiveIntensity: .10 }))); }
  { // Cờ phất ở bốn góc khán đài
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(4.6, 3, 14, 8).translate(2.3, 0, 0); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); const F = [], pole = [];
    for (let i = 0; i < 900 && F.length < 64 * 4; i++) { const T = TIERS[Math.random() < .5 ? 0 : 1], k = 2 + Math.random() * (T.rows - 4) | 0, r = ring(T.o + (k + .5) * T.d), [x, z, , , side] = r.at(r.per * Math.random()); if (side >= 0) continue; const y = T.y + k * T.h; F.push(x, y + 4.2, z, i % 7 + Math.random() * .9); pole.push(new THREE.CylinderGeometry(.035, .035, 4.8, 5).translate(x, y + 3.3, z)); }
    g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(F), 4)); g.instanceCount = F.length / 4;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: 2, uniforms: { t: out.flags }, vertexShader: `attribute vec4 a;uniform float t;varying vec2 u;varying float s,k;void main(){u=uv;k=floor(a.w);float r=fract(a.w)*6.28,q=position.x;float an=sin(t*1.3+r*3.)*.9+r;float w=sin(q*1.9-t*6.+r*5.)*.34*q/4.6+sin(q*.9-t*3.7+position.y+r)*.30*q/4.6;s=.70+.55*cos(q*1.9-t*6.+r*5.)*q/4.6;vec3 p=vec3(q*(1.-.08*abs(w)),position.y-q*.10+.2*w,w);p.xz=vec2(p.x*cos(an)-p.z*sin(an),p.x*sin(an)+p.z*cos(an));gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+p,1.);}`,
      fragmentShader: `varying vec2 u;varying float s,k;void main(){vec3 c;if(k<4.){c=abs(u.y-.5)<.167?vec3(.86,.85,.80):vec3(.16,.47,.75);float r=length((u-.5)*vec2(4.6,3.));float an=atan(u.y-.5,u.x-.5);if(r<.26+.07*step(.0,sin(an*16.)))c=vec3(.85,.52,.06);}else if(k<6.){c=mod(floor(u.x*7.),2.)<.5?vec3(.02,.06,.34):vec3(.36,.01,.05);}else{c=vec3(.70,.02,.03);vec2 q=(u-.5)*vec2(4.6,3.);float an=atan(q.x,q.y);float r=length(q);float st=cos(floor(.5+an/1.2566)*1.2566-an)*r;if(st<.34*1.0&&r<.75&&cos(mod(an+.6283,1.2566)-.6283)*r*1.+abs(sin(mod(an+.6283,1.2566)-.6283))*r*2.6<.78)c=vec3(.92,.70,.05);}gl_FragColor=vec4(c*s*.62,1.);}` })); m.frustumCulled = false; scene.add(m);
    scene.add(new THREE.Mesh(mergeGeometries(pole), new THREE.MeshStandardMaterial({ color: '#d8d8d0', roughness: .6 }))); }
  { // Camera treo dây trên mặt sân
    const c = new THREE.Vector3(-22, 25, -6), g = []; for (const [x, z] of [[-70, -50], [70, -50], [-70, 50], [70, 50]]) g.push(c.x, c.y + .5, c.z, x, 49, z); const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(g, 3)); scene.add(new THREE.LineSegments(l, new THREE.LineBasicMaterial({ color: '#8b979a', transparent: true, opacity: .35 }))); const k = new THREE.MeshStandardMaterial({ color: '#15191b', roughness: .4 }), b = new THREE.Mesh(new THREE.BoxGeometry(.9, .7, .9), k), s = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 12), k); b.position.copy(c); s.position.copy(c).setY(c.y - .6); scene.add(b, s); }

  // Màn hình lớn
  out.screens = [];
  const SW = 46, SHH = 12.4;
  const mk = (x, z, ry, sc) => { const g = new THREE.Group(); g.position.set(x, 43.6, z); g.rotation.set(0, ry, 0); g.scale.setScalar(sc); const f = new THREE.Mesh(new THREE.BoxGeometry(SW + 1.2, SHH + 1.2, 1.2), new THREE.MeshStandardMaterial({ color: '#0b1114', roughness: .5 })); f.position.z = -.7; const s = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHH)); g.add(f, s); scene.add(g); out.screens.push(s); };
  mk(0, -(BOWL.b + 20), 0, 1); mk(BOWL.a + 20, 0, -Math.PI / 2, .9); mk(-BOWL.a - 20, 0, Math.PI / 2, .9); mk(0, BOWL.b + 20, Math.PI, 1);
  // Đường hầm
  const tun = new THREE.Mesh(new THREE.BoxGeometry(9, 4.2, 3), new THREE.MeshStandardMaterial({ color: '#1c4f7c', roughness: .5 })); tun.position.set(24, 2.1, -(BOWL.b - .2)); scene.add(tun);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.1), new THREE.MeshBasicMaterial({ color: '#04070a' })); hole.position.set(24, 1.55, -(BOWL.b - 1.75)); scene.add(hole);
  // Bầu trời
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(420, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.030,.052,.050),vec3(.004,.010,.016),smoothstep(-.05,.6,h));gl_FragColor=vec4(c,1.);}' })));
  return out;
}

// Cỏ dựng quanh điểm đang xem gần: lá cong, nhận bóng đổ và ánh đèn như mặt sân
export function buildGrass(scene, n) {
  const R = 19, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -.72, .5, 0, .72, .5, 0, 0, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const o = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const r = R * Math.pow(Math.random(), .62), a = Math.random() * 6.2832; o[i * 4] = Math.cos(a) * r; o[i * 4 + 1] = Math.sin(a) * r; o[i * 4 + 2] = Math.random() * 6.28; o[i * 4 + 3] = Math.random(); }
  g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const U = { c: { value: new THREE.Vector2() }, t: { value: 0 }, k: { value: 0 } }, m = new THREE.MeshStandardMaterial({ side: 2, roughness: .62 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 o;uniform vec2 c;uniform float t,k;varying vec3 gc;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(sin(o.z)*.28*position.x-cos(o.z*3.)*.25,1.,cos(o.z)*.28*position.x-sin(o.z*3.)*.25));')
      .replace('#include <begin_vertex>', `vec2 bc=floor(c/2.)*2.;vec2 w=bc+o.xy;float d=length(w-c)/${(R - 2).toFixed(1)};float h=(.16+.15*o.w)*k*smoothstep(1.,.55,d)*step(abs(w.x),${(L + 5).toFixed(1)})*step(abs(w.y),${W + 4}.);
      float wd=.017*(1.+d*1.2)*step(.001,h);vec3 transformed=vec3(position.x*wd*cos(o.z),position.y*h,position.x*wd*sin(o.z));transformed.xz+=position.y*position.y*h*(vec2(cos(o.z*3.),sin(o.z*3.))*(.35+.5*fract(o.w*7.))+vec2(.10*sin(t*1.6+w.x*.6+o.z),0.));transformed+=vec3(w.x,0.,w.y);
      float s=mod(floor((w.x+${(L / 7.5 * 9).toFixed(2)})/${(L / 7.5).toFixed(2)}),2.);gc=mix(vec3(.030,.098,.022),vec3(.048,.135,.031),s)*(.62+.75*o.w);gc=mix(gc,vec3(.15,.145,.05),step(.93,fract(o.w*13.))*.7);
      vec2 a=abs(w);float ln=min(min(abs(a.x-${L}),abs(a.y-${W}.)),min(abs(w.x),abs(length(w)-9.15)));float bx=max(abs(a.x-44.25)-8.25,abs(w.y)-20.16),bs=max(abs(a.x-49.75)-2.75,abs(w.y)-9.16);ln=min(ln,min(abs(bx),abs(bs)));if(ln<.088&&a.x<${L + .1}&&a.y<${W}.1)gc=vec3(.60,.63,.56)*(.8+.3*o.w);
      gc*=.38+.95*position.y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 gc;').replace('#include <color_fragment>', 'diffuseColor.rgb=gc;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=1.12;'); };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.visible = false; mesh.userData.U = U; scene.add(mesh); return mesh;
}
