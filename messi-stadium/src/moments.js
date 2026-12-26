// Mười khoảnh khắc: dữ liệu + dàn dựng. Mọi chuyển động là hàm thuần của t nên tua đi tua lại được.
import * as THREE from 'three';
import { Figure, POSE, run, blend, sstep, stand, kitCanvas } from './figure.js';
import { GOAL_S, FONT } from './stadium.js';

export const S = 3.2;
const { sin, cos, PI, abs, min, max, atan2, hypot } = Math;
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => min(b, max(a, x));
const GR = '#8f1b3c', BL = '#173f93', YE = '#f0c63c', CE = '#74bfe6', IV = '#f4f1ea', INK = '#14171c';

const K = {
  b05: { base: GR, stripes: { n: 3, c: BL }, sleeve: BL, trim: YE, shorts: '#7f1836', socks: BL, num: '30', name: 'MESSI', ink: YE, front: 1 },
  b07: { base: BL, stripes: { n: 3, c: GR }, sleeve: GR, trim: YE, shorts: '#1a3f8c', socks: BL, num: '19', name: 'MESSI', ink: YE },
  b09: { base: GR, half: BL, sleeve: GR, trim: YE, shorts: '#173a86', socks: BL, num: '10', name: 'MESSI', ink: YE },
  b11: { base: BL, stripes: { n: 5, c: GR }, sleeve: BL, trim: YE, shorts: BL, socks: BL, num: '10', name: 'MESSI', ink: YE },
  b12: { base: GR, stripes: { n: 1, c: BL }, sleeve: GR, trim: '#e07a2c', shorts: '#8f1b3c', socks: GR, num: '10', name: 'MESSI', ink: YE, boots: '#e8792c' },
  b15: { base: BL, stripes: { n: 3, c: GR }, sleeve: BL, trim: YE, shorts: '#1b3a7c', socks: BL, num: '10', name: 'MESSI', ink: YE, boots: '#39a7d6' },
  b17: { base: BL, stripes: { n: 3, c: GR }, sleeve: BL, trim: YE, shorts: '#1c3d85', socks: BL, num: '10', name: 'MESSI', ink: YE, boots: '#d8402c' },
  a21: { base: IV, stripes: { n: 3, c: CE }, sleeve: IV, trim: INK, shorts: '#1b2338', socks: IV, num: '10', name: 'MESSI', ink: INK },
  a22: { base: IV, stripes: { n: 3, c: CE }, sleeve: IV, trim: INK, shorts: IV, socks: IV, num: '10', name: 'MESSI', ink: INK, front: 1, boots: '#d6b04c' },
  a26: { base: IV, stripes: { n: 3, c: '#63b6e2', grad: 1 }, sleeve: IV, trim: INK, shorts: IV, socks: IV, num: '10', name: 'MESSI', ink: '#22252b', edge: '#f4f1ea', boots: '#d6b04c' },
};
K.b17n = { ...K.b17, bare: 1 };
const mate = (k, num) => ({ ...k, name: '', num, front: 0 });
const O = {
  alb: { base: '#f1f1ee', sleeve: '#f1f1ee', trim: '#20242a', shorts: '#f1f1ee', socks: '#f1f1ee' }, get: { base: '#b7d936', sleeve: '#b7d936', trim: '#1b2a4a', shorts: '#b7d936', socks: '#b7d936' },
  mun: { base: '#f3f3f1', sleeve: '#f3f3f1', trim: '#b01c26', shorts: '#f3f3f1', socks: '#f3f3f1' }, rma: { base: '#f5f5f5', sleeve: '#f5f5f5', trim: '#2b3a78', shorts: '#f5f5f5', socks: '#f5f5f5' },
  bay: { base: '#b9152c', stripes: { n: 3, c: '#22355f' }, sleeve: '#b9152c', trim: '#22355f', shorts: '#b9152c', socks: '#b9152c' },
  gkO: { base: '#e58a26', sleeve: '#e58a26', trim: INK, shorts: '#22252b', socks: '#e58a26' }, gkG: { base: '#3f9a5e', sleeve: '#3f9a5e', trim: INK, shorts: '#22252b', socks: '#3f9a5e' }, gkY: { base: '#e9c62f', sleeve: '#e9c62f', trim: INK, shorts: '#e9c62f', socks: '#e9c62f' }, gkB: { base: '#5ba7cf', sleeve: '#5ba7cf', trim: INK, shorts: '#3f6f92', socks: '#5ba7cf' },
  pho: { base: '#2a5fa8', sleeve: '#2a5fa8', trim: '#e8e4da', shorts: '#23272c', socks: '#23272c', boots: '#1b1b1b' },
};
const SK = ['#c9906c', '#7a4a31', '#d8a27e', '#5b3524', '#b97f5c'], HA = '#2c1b11';

// ---------- vật thể ----------
const icosa = (() => { const g = new THREE.IcosahedronGeometry(1, 0).attributes.position, o = []; for (let i = 0; i < g.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(g, i).normalize(); if (!o.some(u => u.distanceTo(v) < .01)) o.push(v); } return o; })();
const ballMat = new THREE.MeshStandardMaterial({ roughness: .38 });
ballMat.onBeforeCompile = s => { s.uniforms.ic = { value: icosa };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;uniform vec3 ic[12];').replace('#include <color_fragment>', `{vec3 n=normalize(vB);float a=-1.,b=-1.,c=-1.;for(int i=0;i<12;i++){float d=dot(n,ic[i]);if(d>a){c=b;b=a;a=d;}else if(d>b){c=b;b=d;}else if(d>c)c=d;}
   float w=fwidth(a);float pent=smoothstep(.930-w,.930+w,a);float sm=smoothstep(.018+w,.006,abs(b-c)*step(a,.93)+step(.93,a));diffuseColor.rgb=mix(vec3(.93),vec3(.03,.035,.045),max(pent,sm*.55));}`); };
export const BR = .125 * S;
const ballG = new THREE.SphereGeometry(BR, 32, 20);
class Ball { constructor(sc) { this.m = new THREE.Mesh(ballG, ballMat); this.m.castShadow = true; sc.add(this.m); } at(x, y, z) { const p = this.m.position; p.set(x, max(BR, y), z); this.m.rotation.set(z / BR * .6, 0, -x / BR * .6); return p; } }

const V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
const path = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'); c.arcLengthDivisions = 300; c.len = c.getLength(); return c; };
export const DIM = { value: 1 };
const trailMat = (col, flat) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: flat ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { h: { value: 1 }, on: { value: 0 }, c: { value: new THREE.Color(col) }, len: { value: 1 }, dim: DIM },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float h,on,len,dim;uniform vec3 c;varying vec2 u;void main(){float e=smoothstep(0.,.18,u.y)*smoothstep(1.,.82,u.y);float dash=smoothstep(.30,.36,abs(fract(u.x*len/1.9)-.5)*-1.+.86);
   float lit=step(u.x,h)*on;float tail=exp(-max(0.,h-u.x)*len*.09);float a=mix(.42*dash,mix(.16*dash,.55+.45*tail,lit),on)*e;gl_FragColor=vec4(c*mix(.9,1.0+1.0*tail,lit),a*smoothstep(0.,.02,u.x)*mix(dim,1.,on));}` });
function ribbon(sc, curve, col, w = .42) {
  const n = 140, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), l = hypot(t.x, t.z) || 1, nx = -t.z / l * w, nz = t.x / l * w; P.push(p.x + nx, .06 + p.y, p.z + nz, p.x - nx, .06 + p.y, p.z - nz); U.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, trailMat(col, true)); m.material.uniforms.len.value = curve.getLength(); m.renderOrder = 2; sc.add(m); return m.material.uniforms;
}
const arcPt = (a, b, h, u, o = new THREE.Vector3()) => o.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + 4 * h * u * (1 - u), lerp(a.z, b.z, u));
function arcTube(sc, a, b, h, col = '#f3c766') {
  const c = new THREE.Curve(); c.getPoint = (u, o) => arcPt(a, b, h, u, o); const g = new THREE.TubeGeometry(c, 70, .11, 6), m = new THREE.Mesh(g, trailMat(col, false)); m.material.uniforms.len.value = c.getLength(); m.renderOrder = 3; sc.add(m); return m.material.uniforms;
}
function ringMark(sc, x, z, col) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, on: { value: 0 }, dim: { value: 1 }, c: { value: new THREE.Color(col) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t,on,dim;uniform vec3 c;varying vec2 u;void main(){float r=length(u);float w=fwidth(r);float a=smoothstep(w*1.6,0.,abs(r-.56))*.9;float q=fract(t*.45);a+=smoothstep(.05,0.,abs(r-.56-q*.4))*(1.-q)*(.25+on);a+=smoothstep(.56,.0,r)*(.10+.22*on);gl_FragColor=vec4(c*a*(.8+.8*on)*dim,1.);}' }));
  m.position.set(x, .05, z); m.renderOrder = 1; sc.add(m); return m;
}

const GX = 52.5 + 1.9;
const faceTo = (x, z, p) => atan2(p.x - x, p.z - z);
function runner(f, c, t, t0, t1, amp = 1) {
  const u = cl((t - t0) / (t1 - t0)), p = c.getPointAt(u), g = c.getTangentAt(min(.999, u));
  f.set(p.x, p.z, atan2(g.x, g.z), run(u * c.len / 9.2 * PI * 2, amp)); return { p, g, u };
}
const dribble = (b, r, side = 0) => { const q = abs(sin(r.u * 26)) * .9; b.at(r.p.x + r.g.x * (1.7 + q) - r.g.z * side, BR, r.p.z + r.g.z * (1.7 + q) + r.g.x * side); };
function defender(f, x, z, t, tp, heroAt, end, slide = 2.2) {
  const h = heroAt(min(t, tp + .05)), yaw = faceTo(x, z, h), k = sstep(tp - .42, tp + .12, t), q = sstep(tp - .4, tp + .7, t) * slide, a = sstep(0, .5, tp - t);
  f.set(x + sin(yaw) * q, z + cos(yaw) * q, yaw, blend(blend(POSE.ready, run(t * 9, .55), a * .8), end, k));
}
const celebrate = (f, x, z, yaw, t, ph) => { const j = max(0, sin(t * 7 + ph)); f.set(x, z, yaw, blend(POSE.arms, POSE.sky, .5 + .5 * sin(t * 3 + ph)), j * .22); };

function trophy(sc) {
  const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: '#e8b446', metalness: 1, roughness: .24, emissive: '#5a3a06' });
  const L = [[0, 0], [.066, 0], [.066, .018], [.062, .022], [.062, .034], [.064, .038], [.058, .058], [.046, .075], [.036, .11], [.033, .15], [.040, .19], [.052, .225], [.060, .25], [.055, .27], [0, .275]].map(v => new THREE.Vector2(...v));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(L, 40), gold)); const b = new THREE.Mesh(new THREE.SphereGeometry(.066, 28, 20), gold); b.position.y = .30; g.add(b);
  for (let k = 0; k < 2; k++) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => { const u = i / 11, a = k * PI + u * 3.6, r = lerp(.050, .066, u); return new THREE.Vector3(cos(a) * r, .05 + u * .23, sin(a) * r); })); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, .013, 8), gold)); }
  for (const y of [.012, .040]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.0672, .0672, .009, 40), new THREE.MeshStandardMaterial({ color: '#1f7a4a', roughness: .4 })); m.position.y = y; g.add(m); }
  g.scale.setScalar(S * 1.25); g.traverse(o => o.castShadow = true); sc.add(g); return g;
}
function confetti(sc, x, z) {
  const n = 1500, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.13, -.2, 0, .13, -.2, 0, .13, .2, 0, -.13, .2, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: 2, uniforms: { t: { value: -1 } }, vertexShader: `attribute vec4 a;uniform float t;varying vec3 c;varying float s;void main(){float q=t-a.w*.5;float an=a.x*6.283;float sp=7.+17.*a.y;float dr=1.-exp(-q*1.7);vec3 o=vec3(cos(an)*sp*.55*dr,1.+(13.+13.*a.z)*dr-2.4*q-.25*q*q,sin(an)*sp*.55*dr);o.xz+=vec2(sin(q*2.+a.x*30.),cos(q*1.7+a.z*30.))*.7;
    float r=q*(5.+6.*a.y)+a.x*9.;vec3 p=position;p=vec3(p.x*cos(r)+p.z*sin(r),p.y,-p.x*sin(r));p=vec3(p.x,p.y*cos(r*.7),p.y*sin(r*.7)+p.z);s=.55+.6*abs(sin(r));c=a.z<.55?vec3(1.,.70,.22):a.z<.8?vec3(.35,.72,.92):vec3(.95);if(q<0.||o.y<.05)p*=0.;gl_Position=projectionMatrix*viewMatrix*vec4(vec3(${x.toFixed(1)},0.,${z.toFixed(1)})+o+p,1.);}`, fragmentShader: 'varying vec3 c;varying float s;void main(){gl_FragColor=vec4(c*s,1.);}' }));
  m.frustumCulled = false; sc.add(m); return m;
}
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

// ---------- dàn dựng ----------
const hero = (sc, kit, o = {}) => new Figure(sc, S, { kit, skin: '#d29a78', hair: HA, lod: 0, ...o });
const foe = (sc, kit, i = 0, o = {}) => new Figure(sc, S, { kit, skin: SK[i % 5], hair: ['#1c130d', '#3a2616', '#120d0a'][i % 3], lod: 1, scale: 1.05, ...o });

const stage = {
  2005(sc) {
    const c = path([[-24, 20], [-30, 18], [-36, 15]]), M = hero(sc, K.b05, { long: true }), d = foe(sc, O.alb, 2), g = foe(sc, O.gkO, 0), b = new Ball(sc);
    const p0 = V(-20, 11, BR), p1 = V(-34.6, 15.6, BR), pg = V(-GX, 3.2, 1.2), r = ribbon(sc, c, '#8fd3f7'), a1 = arcTube(sc, p0, p1, 4.2, '#9fd9f5'), a2 = arcTube(sc, V(-37.6, 14.2, BR), pg, 6.4), tk = 1.95;
    return { M, r, T: 4.2, tk: 2.05, arcs: [[a1, t => cl(t / 1.35)], [a2, t => cl((t - 1.8) / 1.15)]], upd(t) {
      if (t < 1.7) runner(M, c, t, 0, 1.7); else { const k = sstep(1.7, 1.86, t), e = sstep(2.7, 3.2, t); const q = max(0, t - 2.7) * 4; M.set(-36 + q * .5, 15 + q * .8, lerp(faceTo(-36, 15, pg), .5, e), blend(blend(blend(run(c.len / 9.2 * PI * 2), POSE.windL, sstep(1.66, 1.74, t)), POSE.chipL, k), POSE.arms, e)); }
      d.set(-32.5 - cl(t / 2) * 1.8, 20.5 - cl(t / 2) * 1.2, faceTo(-34, 19, M.root.position), blend(run(t * 9, .8), POSE.lunge, sstep(1.4, 1.9, t)));
      const j = sstep(1.9, 2.35, t); g.set(-45, 9.6, faceTo(-45, 9.6, V(-36, 15)), blend(POSE.spread, POSE.jumpBad, j), j * (1 - sstep(2.5, 2.9, t)) * .25);
      if (t < 1.35) { const q = arcPt(p0, p1, 4.2, t / 1.35); b.at(q.x, q.y, q.z); } else if (t < 1.8) { const k = (t - 1.35) / .45; b.at(lerp(p1.x, -37.6, k), BR + abs(sin(k * PI)) * .7, lerp(p1.z, 14.2, k)); } else { const u = cl((t - 1.8) / 1.15), q = arcPt(V(-37.6, 14.2, BR), pg, 6.4, u); b.at(q.x, u < 1 ? q.y : BR + 1 * max(0, 1 - (t - 2.95) * 2), q.z); }
    } };
  },
  2007(sc) {
    const c = path([[8, 27.5], [15, 26], [23, 22], [30, 17], [37, 12.5], [43, 11], [46.5, 11.4]]), M = hero(sc, K.b07, { long: true }), b = new Ball(sc), r = ribbon(sc, c, '#8fd3f7'), T1 = 4.6, at = t => c.getPointAt(cl(t / T1));
    const D = [[13.5, 30.2, .62], [21.5, 18.4, 1.5], [29.5, 21.6, 2.35], [35.6, 8.8, 3.2]].map(([x, z, tp], i) => [foe(sc, O.get, i), x, z, tp]), g = foe(sc, O.gkO, 2), pg = V(GX, 4.6, 1.5), s0 = V(47.6, 11.2, BR), a = arcTube(sc, s0, pg, 1);
    return { M, r, T: 6.4, tk: 2.5, arcs: [[a, t => cl((t - 4.85) / .45)]], trail: t => cl(t / T1), upd(t) {
      if (t < T1) { const q = runner(M, c, t, 0, T1); dribble(b, q, .35 * sin(q.u * 20)); }
      else { const k = sstep(4.6, 4.72, t), k2 = sstep(4.78, 4.92, t), e = sstep(5.4, 5.8, t), w = max(0, t - 5.4) * 5; M.set(46.5 - w * .4, 11.4 + w * .8, lerp(faceTo(46.5, 11.4, pg), .2, e), blend(blend(blend(run(c.len / 9.2 * PI * 2), POSE.windL, k), POSE.kickL, k2), POSE.arms, e)); const u = cl((t - 4.85) / .45), q = arcPt(s0, pg, 1, u); b.at(q.x, u < 1 ? q.y : max(BR, 1.5 - (t - 5.3) * 4), q.z); }
      D.forEach(([f, x, z, tp], i) => defender(f, x, z, t, tp, at, i % 2 ? POSE.slide : POSE.lunge));
      defender(g, 45.5, 6.2, t, 4.15, at, POSE.slide, 2);
    } };
  },
  2009(sc) {
    const M = hero(sc, K.b09, { long: true }), d = foe(sc, O.mun, 1, { scale: 1.09 }), g = foe(sc, O.gkG, 2, { scale: 1.12 }), b = new Ball(sc), hp = V(-43.4, .2, 8.3), p0 = V(-23, -7, BR), pg = V(-GX, 4.8, 3.6), a1 = arcTube(sc, p0, hp, 6.5, '#9fd9f5'), a2 = arcTube(sc, hp, pg, 1.7);
    return { M, T: 4.2, tk: 1.42, arcs: [[a1, t => cl(t / 1.4)], [a2, t => cl((t - 1.42) / .85)]], upd(t) {
      const j = sstep(.95, 1.35, t) * (1 - sstep(1.62, 2.05, t)), k = sstep(.8, 1.2, t), l = sstep(1.85, 2.2, t), e = sstep(2.4, 2.8, t), x = -42.4 + 4 * (1 - sstep(0, 1.2, t));
      M.set(x - max(0, t - 2.4) * 2, .9 + max(0, t - 2.4) * 4, lerp(-1.95, -.5, e), blend(blend(blend(run(t * 10, .8), POSE.header, k), POSE.ready, l * .6), POSE.arms, e), j * .78);
      const j2 = sstep(1.1, 1.5, t) * (1 - sstep(1.6, 1.95, t)); d.set(-39.6, 3.4, -2, blend(blend(POSE.ready, POSE.jumpBad, sstep(.9, 1.3, t)), stand, sstep(2, 2.5, t)), j2 * .22);
      const v = sstep(1.5, 1.95, t), dn = sstep(2.0, 2.3, t); g.set(-50.4, 1 + v * 1.4, PI / 2, blend(blend(POSE.ready, POSE.jumpBad, v), POSE.stand, sstep(2.6, 3, t)), v * (1 - dn) * .28);
      if (t < 1.4) { const q = arcPt(p0, hp, 6.5, t / 1.4); b.at(q.x, q.y, q.z); } else { const u = cl((t - 1.42) / .85), q = arcPt(hp, pg, 1.7, u); b.at(q.x, u < 1 ? q.y : max(BR, 3.6 - (t - 2.27) * 9), q.z); }
    } };
  },
  2011(sc) {
    const c = path([[13, -15.5], [20, -15.5], [27, -13], [33, -11.8], [39, -10.5], [44.2, -9]]), M = hero(sc, K.b11), b = new Ball(sc), r = ribbon(sc, c, '#8fd3f7'), T1 = 3.5, at = t => c.getPointAt(cl(t / T1));
    const D = [[20.5, -19.5, .75], [27, -8.9, 1.5], [34.6, -15.4, 2.35], [41, -6.6, 3.05]].map(([x, z, tp], i) => [foe(sc, O.rma, i + 1), x, z, tp]), g = foe(sc, O.gkY, 0), s0 = V(45.8, -8.4, BR), pg = V(GX, -4.6, .7), a = arcTube(sc, s0, pg, .5);
    return { M, r, T: 5.4, tk: 1.75, arcs: [[a, t => cl((t - 3.72) / .5)]], trail: t => cl(t / T1), upd(t) {
      if (t < T1) { const q = runner(M, c, t, 0, T1); dribble(b, q, -.35 * sin(q.u * 17)); }
      else { const k2 = sstep(3.62, 3.76, t), e = sstep(4.3, 4.7, t), w = max(0, t - 4.3) * 5; M.set(44.2 - w * .2, -9 - w * .8, lerp(faceTo(44.2, -9, pg), 2.8, e), blend(blend(blend(run(c.len / 9.2 * PI * 2), POSE.windL, sstep(3.5, 3.6, t)), POSE.kickL, k2), POSE.arms, e)); const u = cl((t - 3.72) / .5), q = arcPt(s0, pg, .5, u); b.at(q.x, q.y, q.z); }
      D.forEach(([f, x, z, tp], i) => defender(f, x, z, t, tp, at, i % 2 ? POSE.slide : POSE.lunge));
      const v = sstep(3.75, 4.1, t); g.set(49.6, -4.6, -PI / 2, blend(POSE.spread, POSE.down, v));
    } };
  },
  2012(sc) {
    const M = hero(sc, K.b12), X = 0, Z = -25, cv = document.createElement('canvas'); cv.width = 440; cv.height = 240; const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 300px ${FONT}`; x.letterSpacing = '14px'; x.translate(232, 128); x.scale(1.55, 1); x.fillText('91', 0, 0);
    const D = x.getImageData(0, 0, 440, 240).data; let pts = []; for (let s = 34; s > 9; s -= .25) { pts = []; for (let j = 0, r = 0; j < 240; j += s * .87, r++) for (let i = (r & 1) * s / 2; i < 440; i += s) if (D[((j | 0) * 440 + (i | 0)) * 4 + 3] > 128) pts.push([(i - 220) / 20, (j - 120) / 20]); if (pts.length >= 91) break; }
    while (pts.length > 91) pts.splice(Math.floor(pts.length / 2), 1);
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const im = new THREE.InstancedMesh(ballG, ballMat, pts.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s1 = new THREE.Vector3(1.2, 1.2, 1.2); im.castShadow = true; im.frustumCulled = false; sc.add(im);
    return { M, T: 4.6, tk: 3.6, balls: pts.length, upd(t) {
      pts.forEach(([a, b], i) => { const d = i / 91 * 1.7, u = t - d; let y = 0; if (u < .5) y = 26 * (1 - (max(u, 0) / .5) ** 2); else if (u < .86) { const w = (u - .5) / .36; y = 2.6 * 4 * w * (1 - w); } else if (u < 1.06) { const w = (u - .86) / .2; y = .8 * 4 * w * (1 - w); } if (u < 0) y = -9; p.set(X + a, BR * 1.2 + y, Z + b); e.set(i + min(u, 1), i * 2.1, u < 1 ? u * 4 : 4); m.compose(p, q.setFromEuler(e), s1); im.setMatrixAt(i, m); }); im.instanceMatrix.needsUpdate = true;
      const k = sstep(1.6, 2.3, t); M.set(-15.5, -26, .12, blend(blend(stand, POSE.stand, 1), POSE.sky, k), .008 * sin(t * 3));
    } };
  },
  2015(sc) {
    const c = path([[-25, -22], [-31, -19.5], [-36.5, -15.6], [-40, -13], [-43.6, -12.2]]), M = hero(sc, K.b15, { tat: 1 }), b = new Ball(sc), d = foe(sc, O.bay, 1, { scale: 1.1 }), g = foe(sc, O.gkG, 2, { scale: 1.11 }), r = ribbon(sc, c, '#8fd3f7'), T1 = 2.3, at = t => c.getPointAt(cl(t / T1)), s0 = V(-45, -11.4, BR), pg = V(-GX, -4.4, 1.6), a = arcTube(sc, s0, pg, 5.2);
    return { M, r, T: 4.8, tk: 1.86, arcs: [[a, t => cl((t - 2.52) / .95)]], trail: t => cl(t / T1), upd(t) {
      if (t < T1) { const q = runner(M, c, t, 0, T1); dribble(b, q, .3); } else { const k = sstep(2.4, 2.56, t), e = sstep(3.5, 3.9, t), w = max(0, t - 3.5) * 5; M.set(-43.6 + w * .3, -12.2 - w * .8, lerp(faceTo(-43.6, -12.2, pg), -3.4, e), blend(blend(blend(run(c.len / 9.2 * PI * 2), POSE.windL, sstep(2.3, 2.4, t)), POSE.chipL, k), POSE.arms, e)); const u = cl((t - 2.52) / .95), q = arcPt(s0, pg, 5.2, u); b.at(q.x, u < 1 ? q.y : max(BR, 1.6 - (t - 3.47) * 5), q.z); }
      const h = at(min(t, 1.3)), yaw = faceTo(-41, -17.2, h), f = sstep(1.35, 1.8, t), dn = sstep(1.7, 2.2, t), bk = sstep(0, 1.35, t); d.set(-38.4 - bk * 2.2 - f * 1.4, -18.4 + bk * .8, yaw, blend(blend(blend(POSE.ready, run(t * 8, .4), .5), POSE.fall, f), POSE.down, dn));
      const j = sstep(2.55, 2.95, t); g.set(-48.4, -9, faceTo(-48.4, -9, V(-43.6, -12.2)), blend(POSE.spread, POSE.jumpBad, j), j * (1 - sstep(3.1, 3.4, t)) * .3);
    } };
  },
  2017(sc) {
    const M = hero(sc, K.b17n, { beard: 1, tat: 1, hair: '#4a2c18', skin: '#cf9775' }), cv = document.createElement('canvas'), kc = kitCanvas(K.b17); cv.width = 1056; cv.height = 840;
    { // Áo cầm tay: vẽ hình áo có kênh alpha, lưng áo quay ra ngoài
      const x = cv.getContext('2d'), X = u => (u + .44) * 1200, Y = v => 836 - v * 1200, pt = [[-.25, .004], [.25, .004], [.255, .43], [.33, .335], [.432, .42], [.30, .625], [.25, .66], [.09, .69], [0, .665], [-.09, .69], [-.25, .66], [-.30, .625], [-.432, .42], [-.33, .335], [-.255, .43]];
      const go = p => { x.beginPath(); p.forEach(([u, v], i) => i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v))); x.closePath(); }; x.save(); go(pt); x.clip(); x.fillStyle = K.b17.sleeve; x.fillRect(0, 0, 1056, 840); x.drawImage(kc, 0, 0, 1024, 1024, X(-.262), Y(.70), .524 * 1200, .70 * 1200);
      x.strokeStyle = 'rgba(8,14,40,.45)'; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X(s * .255), Y(.43)); x.quadraticCurveTo(X(s * .235), Y(.55), X(s * .25), Y(.66)); x.stroke(); }
      x.strokeStyle = K.b17.trim; x.lineWidth = 20; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X(s * .33), Y(.335)); x.lineTo(X(s * .432), Y(.42)); x.stroke(); } x.beginPath(); x.moveTo(X(-.09), Y(.69)); x.quadraticCurveTo(X(0), Y(.645), X(.09), Y(.69)); x.stroke(); x.restore(); }
    const t0 = new THREE.CanvasTexture(cv); t0.colorSpace = THREE.SRGBColorSpace; t0.anisotropy = 8;
    const g = new THREE.PlaneGeometry(.88, .70, 34, 28).translate(0, .35, 0);
    const cloth = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t0, roughness: .75, side: 2, alphaTest: .5, alphaToCoverage: true })); cloth.castShadow = true; sc.add(cloth); const base = g.attributes.position.array.slice(), h1 = new THREE.Vector3(), h2 = new THREE.Vector3();
    const c = path([[20, 21], [13, 24], [6, 27], [2, 29]]);
    return { M, T: 6, tk: 4, upd(t) {
      const T1 = 1.9; if (t < T1) runner(M, c, t, 0, T1); else M.set(2, 29, lerp(atan2(-4, 2), 0, sstep(T1, 2.3, t)), blend(run(c.len / 9.2 * PI * 2, .7), POSE.shirt, sstep(T1, 2.5, t)), .004 * sin(t * 2.5));
      const k = sstep(2.0, 2.5, t); M.hand(1, h1); M.hand(0, h2); cloth.visible = k > .02; const d = h1.distanceTo(h2), yaw = M.root.rotation.y; cloth.position.copy(h1).add(h2).multiplyScalar(.5); cloth.rotation.set(-.06, yaw, 0); cloth.scale.setScalar(S * 1.12 * k); cloth.translateY(-.655 * S * 1.12 * k); cloth.translateZ(.10 * S);
      const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const y = base[i + 1], x = base[i]; a[i + 2] = (.68 - y) * .05 * sin(t * 2.6 + x * 9 + y * 4) + .014 * sin(x * 38 + y * 5) * (1 - y * .7); } g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    } };
  },
  2021(sc) {
    const X = -15, Z = 19, M = hero(sc, K.a21, { beard: 1, tat: 1, band: '#2f6fb0', hair: '#3a2416' }), A = [[-27, 27, 1], [-2, 27.5, 2], [-24, 9, 3]].map(([x, z], i) => [foe(sc, mate(K.a21, ['7', '11', '5'][i]), i * 2), path([[x, z], [lerp(x, X, .5) + 1, lerp(z, Z, .5)], [X + (x - X) * .32, Z + (z - Z) * .36]])]);
    return { M, T: 5.6, tk: 1.9, upd(t) {
      const k = sstep(.15, .95, t), u = sstep(2.4, 3.1, t); M.set(X, Z, .25, blend(blend(blend(stand, POSE.ready, .3), POSE.kneel, k), POSE.kneelUp, u), 0);
      A.forEach(([f, c], i) => { const t0 = .9 + i * .25, t1 = 3.1 + i * .2; if (t < t1) runner(f, c, t, t0, t1, .9); else { const p = c.getPointAt(1), yaw = faceTo(p.x, p.z, V(X, Z)); f.set(p.x, p.z, yaw, blend(run(c.len / 9.2 * PI * 2), blend(POSE.arms, POSE.sky, .5 + .5 * sin(t * 4 + i)), sstep(t1, t1 + .35, t)), max(0, sin((t - t1) * 6)) * .16); } });
    } };
  },
  2022(sc) {
    const M = hero(sc, K.a22, { beard: 1, tat: 1, band: '#2f6fb0', hair: '#3a2416' }), H = .62, st = new THREE.Mesh(new THREE.CylinderGeometry(8, 8.3, H, 72), new THREE.MeshStandardMaterial({ color: '#12333f', roughness: .16, metalness: .35 })); st.position.y = H / 2; st.castShadow = st.receiveShadow = true; sc.add(st);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(8.02, .09, 8, 90).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.1, .7) })); rim.position.y = H; sc.add(rim);
    const cup = trophy(sc), cf = confetti(sc, 0, 0), A = [[-2.9, -1.6], [2.9, -1.6], [-5.3, .1], [5.3, .1], [-1.5, -4.2], [1.7, -4.2]].map(([x, z], i) => [foe(sc, mate(K.a22, ['11', '7', '24', '9', '13', '20'][i]), [0, 2, 4, 0, 2, 4][i]), x, z]), a = new THREE.Vector3(), b = new THREE.Vector3();
    return { M, T: 6.4, tk: 2.6, tall: 1, upd(t, on) {
      const k = sstep(1.5, 1.95, t), sh = t < 1.5 ? sin(t * 15) * .03 * sstep(.2, .8, t) : 0; M.set(0, 2, 0, blend(POSE.cup0, POSE.cup1, k), abs(sh) + .05 * k * abs(sin((t - 1.9) * 5)), H); M.hand(1, a); M.hand(0, b); cup.position.copy(a).add(b).multiplyScalar(.5); cup.position.y -= .04 * S; cup.rotation.y = .4;
      A.forEach(([f, x, z], i) => { const e = sstep(1.5, 1.9, t); f.set(x, z, -x * .08, blend(blend(POSE.ready, POSE.arms, .35), blend(POSE.arms, POSE.sky, .5 + .5 * sin(t * 4 + i * 2)), e), e * max(0, sin(t * 6.5 + i * 1.3)) * .2, H); });
      cf.material.uniforms.t.value = on ? t - 1.7 : -1; cf.visible = on;
    } };
  },
  2026(sc) {
    const M = hero(sc, K.a26, { beard: 1, tat: 1, band: '#2f6fb0', hair: '#2e1c12' }), c = path([[21, -19], [22.5, -23], [24, -27]]), A = [[17.6, -31.2], [29.6, -32], [32.2, -29]].map(([x, z], i) => { const f = foe(sc, O.pho, i * 2), m = new THREE.Mesh(new THREE.BoxGeometry(.16, .11, .08), new THREE.MeshStandardMaterial({ color: '#0d0f12', roughness: .4 })), l = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .2, 20).rotateX(PI / 2), m.material); l.position.z = .12; m.add(l); m.scale.setScalar(S); sc.add(m); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(5, 5, 5.4) })); s.scale.setScalar(5); sc.add(s); return [f, x, z, m, s]; }), a = new THREE.Vector3(), b = new THREE.Vector3();
    return { M, T: 6.5, tk: 3.05, upd(t, on) {
      const u = sstep(0, 5, t), p = c.getPointAt(u), g = c.getTangentAt(min(.99, u)), w = run(u * 14, .28), mv = sstep(0, .5, t) * (1 - sstep(4.2, 5, t)), cl2 = .5 + .5 * sin(t * 11), P = blend(POSE.clapO, POSE.clapC, cl2); M.set(p.x, p.z, atan2(g.x, g.z), { ...P, lt: blend(P, w, mv).lt, ls: blend(P, w, mv).ls, rt: blend(P, w, mv).rt, rs: blend(P, w, mv).rs });
      A.forEach(([f, x, z, m, s], i) => { const yaw = faceTo(x, z, p); f.set(x, z, yaw, POSE.photo); f.hand(1, a); f.hand(0, b); m.position.copy(a).add(b).multiplyScalar(.5); m.position.x += sin(yaw) * .1; m.rotation.y = yaw; s.position.copy(m.position); s.position.x += sin(yaw) * .7; s.position.z += cos(yaw) * .7; s.visible = on && Math.sin(t * 4.3 + i * 2.4) > .965; });
    } };
  },
};

const F = 'https://commons.wikimedia.org/wiki/File:', W = 'https://upload.wikimedia.org/wikipedia/commons/', Th = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
const barT = [BL, GR, YE], argT = ['#6fbbe4', '#f3f1ea', '#101820'];
export const DATA = [
  { year: 2005, title: 'Bàn thắng đầu tiên', match: 'Barcelona 2–0 Albacete', where: 'La Liga, Camp Nou, 1/5/2005', crowd: 'MESSI 30', tifo: barT, edge: [BL, GR],
    text: 'Vào sân phút 88, cậu bé áo số 30 nhận đường bấm bóng của Ronaldinho rồi lốp qua đầu thủ môn. Khi đó Messi là cầu thủ trẻ nhất từng ghi bàn cho Barça ở La Liga.',
    stats: [['17', 'tuổi'], ['90+1’', 'phút ghi bàn'], ['30', 'số áo'], ['1', 'bàn đầu tiên cho Barça']], photo: { src: Th + '2/26/Leo_messi_barce_2005.jpg/960px-Leo_messi_barce_2005.jpg', page: F + 'Leo_messi_barce_2005.jpg', by: 'Josep Tomàs, CC BY-SA 4.0', cap: 'Messi mùa 2005–06, gặp Málaga', pos: '50% 12%' }, cam: [9, 6, 14], pos: [-36, 15] },
  { year: 2007, title: 'Solo từ giữa sân', match: 'Barcelona 5–2 Getafe', where: 'Bán kết lượt đi Cúp Nhà vua, 18/4/2007', crowd: 'GETAFE', tifo: barT, edge: [BL, GR],
    text: 'Nhận bóng gần vạch giữa sân, Messi vượt qua cả hàng thủ lẫn thủ môn, gần như tái hiện “bàn thắng thế kỷ” của Maradona. Năm 2019, người hâm mộ bầu đây là bàn đẹp nhất lịch sử Barça.',
    stats: [['~60 m', 'quãng đường dẫn bóng'], ['~12 s', 'từ chạm đầu đến ghi bàn'], ['5', 'cầu thủ bị vượt qua'], ['28’', 'phút ghi bàn']], photo: { src: W + '3/32/Lionel_Messi_goal_19abr2007.jpg', page: F + 'Lionel_Messi_goal_19abr2007.jpg', by: 'Darz Mol, CC BY-SA 2.5 ES', cap: 'Vài giây trước chính bàn thắng này', pos: '50% 40%' }, cam: [-9, 7.5, 15], pos: [27, 19] },
  { year: 2009, title: 'Cú đánh đầu ở Rome', match: 'Barcelona 2–0 Man United', where: 'Chung kết Champions League, 27/5/2009', crowd: 'ROMA', tifo: barT, edge: [BL, GR],
    text: 'Xavi tạt, cầu thủ cao 1m70 bật ngửa giữa hàng thủ có Rio Ferdinand và đánh đầu vượt tầm với của Van der Sar. Barça hoàn tất cú ăn ba đầu tiên trong lịch sử.',
    stats: [['70’', 'phút ghi bàn'], ['1m70', 'chiều cao của Messi'], ['9', 'bàn, vua phá lưới mùa đó'], ['3', 'danh hiệu trong cú ăn ba']], photo: { src: Th + '5/5c/Celebrando_la_Copa_de_Campeones_2008-09.jpg/960px-Celebrando_la_Copa_de_Campeones_2008-09.jpg', page: F + 'Celebrando_la_Copa_de_Campeones_2008-09.jpg', by: 'galkiux, CC BY 2.0', cap: 'Barça ăn mừng ngay sau trận chung kết', pos: '30% 40%' }, cam: [-3, 4.5, 16], look: [2, 1.6, 0], pos: [-42.4, 1] },
  { year: 2011, title: 'Xuyên thủng Bernabéu', match: 'Real Madrid 0–2 Barcelona', where: 'Bán kết lượt đi Champions League, 27/4/2011', crowd: 'BERNABEU', tifo: barT, edge: [BL, GR],
    text: 'Phối hợp với Busquets rồi tăng tốc giữa bốn áo trắng, Messi sệt bóng qua Casillas bằng chân phải. Đó là bàn thứ hai của anh trong đêm.',
    stats: [['87’', 'phút ghi bàn'], ['2', 'bàn trong trận'], ['4', 'cầu thủ Real bị bỏ lại'], ['12', 'bàn ở Champions League 2010–11']], photo: { src: Th + '3/3e/Lass_Messi.jpg/960px-Lass_Messi.jpg', page: F + 'Lass_Messi.jpg', by: 'Addesolen, CC0', cap: 'Cũng ở Bernabéu, tháng 12/2011', pos: '50% 30%' }, cam: [-11, 8, 14], pos: [29, -13] },
  { year: 2012, title: '91 bàn trong một năm', match: 'Betis 1–2 Barcelona', where: 'La Liga, 9/12/2012, trận phá kỷ lục', crowd: '91 BÀN', tifo: barT, edge: [BL, GR],
    text: 'Cú đúp vào lưới Betis đưa Messi vượt mốc 85 bàn mà Gerd Müller giữ từ năm 1972. Anh khép lại năm 2012 với 91 bàn. Trên cỏ là đúng 91 quả bóng.',
    stats: [['91', 'bàn trong năm 2012'], ['85', 'kỷ lục cũ của Müller'], ['79', 'bàn cho Barça'], ['12', 'bàn cho Argentina']], photo: { src: Th + 'f/f8/FC_Barcelona_-_Bayer_04_Leverkusen%2C_7_mar_2012_%2807%29.jpg/960px-FC_Barcelona_-_Bayer_04_Leverkusen%2C_7_mar_2012_%2807%29.jpg', page: F + 'FC_Barcelona_-_Bayer_04_Leverkusen,_7_mar_2012_(07).jpg', by: 'Shai Pal, CC BY-SA 3.0', cap: 'Trận gặp Leverkusen, tháng 3/2012', pos: '50% 25%' }, cam: [9, 9, 20], look: [7, -1.5, 1], pos: [-15.5, -26] },
  { year: 2015, title: 'Boateng ngã xuống', match: 'Barcelona 3–0 Bayern Munich', where: 'Bán kết lượt đi Champions League, 6/5/2015', crowd: 'BOATENG', tifo: barT, edge: [BL, GR],
    text: 'Một nhịp đảo hướng khiến Jérôme Boateng đổ gục, rồi cú lốp bằng chân phải qua Manuel Neuer. Trước đó ba phút, Messi vừa mở tỷ số.',
    stats: [['80’', 'phút ghi bàn'], ['3', 'phút cho 2 bàn thắng'], ['1', 'kiến tạo cho Neymar'], ['58', 'bàn trong mùa 2014–15']], photo: { src: Th + 'f/f4/Moment_of_the_Champions_League_final_FC_Barcelona_-_Juventus_2015.jpg/960px-Moment_of_the_Champions_League_final_FC_Barcelona_-_Juventus_2015.jpg', page: F + 'Moment_of_the_Champions_League_final_FC_Barcelona_-_Juventus_2015.jpg', by: 'Biser Todorov, CC BY 3.0', cap: 'Chung kết gặp Juventus, một tháng sau', pos: '50% 35%' }, cam: [13, 6, 13], pos: [-38, -15] },
  { year: 2017, title: 'Giơ áo trước Bernabéu', match: 'Real Madrid 2–3 Barcelona', where: 'La Liga, El Clásico, 23/4/2017', crowd: '500 BÀN', tifo: barT, edge: [BL, GR],
    text: 'Bàn thắng ở pha bóng cuối cùng cũng là bàn thứ 500 của Messi cho Barça. Anh cởi áo, giơ tên và số 10 lên trước khán đài đối thủ.',
    stats: [['90+2’', 'phút ghi bàn'], ['500', 'bàn cho Barcelona'], ['2', 'bàn trong trận'], ['577', 'trận để chạm mốc 500']], photo: { src: Th + '4/4e/Bar%C3%A7a_6_-_PSG_1%3B_Dimecres_8_de_mar%C3%A7_de_2017_-_33299580926.jpg/960px-Bar%C3%A7a_6_-_PSG_1%3B_Dimecres_8_de_mar%C3%A7_de_2017_-_33299580926.jpg', page: F + 'Bar%C3%A7a_6_-_PSG_1;_Dimecres_8_de_mar%C3%A7_de_2017_-_33299580926.jpg', by: 'Hugo Pérez Marsol, CC BY 2.0', cap: 'Trận 6–1 gặp PSG, tháng 3/2017', pos: '60% 45%' }, cam: [-4, 5, 13.5], pos: [2, 29] },
  { year: 2021, title: 'Quỳ xuống ở Maracanã', match: 'Argentina 1–0 Brazil', where: 'Chung kết Copa América, 10/7/2021', crowd: 'COPA', tifo: argT, edge: [CE, IV],
    text: 'Tiếng còi mãn cuộc vang lên, Messi khuỵu gối, ôm mặt trước khi đồng đội ùa tới. Đây là danh hiệu lớn đầu tiên của anh cùng đội tuyển quốc gia Argentina.',
    stats: [['4', 'bàn tại giải'], ['5', 'kiến tạo tại giải'], ['28', 'năm Argentina chờ danh hiệu lớn'], ['21', 'cơ hội tạo ra']], photo: { src: W + '1/15/Lionel_Messi_-_PSG_v_OM_-_24_October_2021.jpg', page: F + 'Lionel_Messi_-_PSG_v_OM_-_24_October_2021.jpg', by: 'Bigmatbasket, CC BY-SA 4.0', cap: 'Messi trong màu áo PSG, tháng 10/2021', pos: '50% 18%' }, cam: [7, 5.5, 14], pos: [-15, 19] },
  { year: 2022, title: 'Nhà vô địch thế giới', match: 'Argentina 3–3 Pháp (4–2 pen)', where: 'Chung kết World Cup, Lusail, 18/12/2022', crowd: 'CAMPEON', tifo: argT, edge: [CE, IV],
    text: 'Hai bàn trong trận chung kết, một quả luân lưu thành công, rồi chiếc cúp duy nhất còn thiếu. Messi là cầu thủ đầu tiên hai lần giành Quả bóng vàng World Cup.',
    stats: [['7', 'bàn tại giải'], ['3', 'kiến tạo'], ['2', 'bàn trong trận chung kết'], ['2', 'Quả bóng vàng World Cup']], photo: { src: W + '9/93/2022_wc_final_03.jpg', page: F + '2022_wc_final_03.jpg', by: 'Sebas, CC BY 3.0', cap: 'Mừng bàn thứ hai trong trận chung kết', pos: '60% 50%' }, cam: [-6, 5.5, 17], look: [0, 1, 0], pos: [0, 2] },
  { year: 2026, title: 'Tràng vỗ tay ở Miami', match: 'Argentina 3–2 Cabo Verde (h.p.)', where: 'Vòng 32 đội World Cup, Miami, 3/7/2026', crowd: 'GRACIAS', tifo: argT, edge: [CE, IV],
    text: 'Ở tuổi 39, Messi mở tỷ số và có bàn thứ 20 tại các kỳ World Cup, trận thứ tám liên tiếp ghi bàn. Sau 120 phút, anh đi về phía khán đài và vỗ tay cảm ơn.',
    stats: [['20', 'bàn tại World Cup'], ['8', 'trận World Cup liên tiếp ghi bàn'], ['29’', 'phút mở tỷ số'], ['64.478', 'khán giả trên sân']], photo: USER_PHOTO ? { src: USER_PHOTO, cap: 'Sau trận đấu ở Miami (ảnh bạn gửi)', pos: '50% 18%', h: '300px' } : { src: Th + '9/94/Lionel_Messi_Argentina_v_Egypt_7_July_2026-287.jpg/960px-Lionel_Messi_Argentina_v_Egypt_7_July_2026-287.jpg', page: F + 'Lionel_Messi_Argentina_v_Egypt_7_July_2026-287.jpg', by: 'Bryan Berlin, CC BY-SA 4.0', cap: 'Trận gặp Ai Cập, bốn ngày sau', pos: '50% 25%' }, cam: [1.6, 3.2, 12], look: [0, 1.6, 0], pos: [23, -24.5] },
];

export async function buildMoments(scene, tick) {
  const out = [];
  for (const [i, d] of DATA.entries()) {
    await tick(i, d);
    const g = new THREE.Group(); scene.add(g); const s = stage[d.year](g);
    const m = { ...d, ...s, i, t: s.tk, mode: 'idle', hold: 0, on: 0, ring: ringMark(scene, d.pos[0], d.pos[1], d.edge[0] === CE ? '#7cc8ee' : '#6fb2ee') };
    m.upd(m.t, false); out.push(m);
  }
  return out;
}
export function stepMoment(m, dt, active, time) {
  const was = m.mode; if (active && was === 'idle') m.mode = 'rewind'; if (!active) m.mode = 'idle';
  const prev = m.t;
  if (m.mode === 'idle') { m.t += (m.tk - m.t) * min(1, dt * 6); if (abs(m.tk - m.t) < .002) m.t = m.tk; }
  else if (m.mode === 'rewind') { m.t -= dt * max(4, m.T * 2.2); if (m.t <= 0) { m.t = 0; m.mode = 'play'; } }
  else if (m.mode === 'play') { m.t += dt; if (m.t >= m.T) { m.t = m.T; m.mode = 'hold'; m.hold = 1.1; } }
  else if ((m.hold -= dt) < 0) m.mode = 'rewind';
  m.on += ((active ? 1 : 0) - m.on) * min(1, dt * 7);
  const moved = m.t !== prev || active; if (moved) m.upd(m.t, active && m.mode !== 'rewind');
  if (m.r) { m.r.on.value = m.on; m.r.h.value = m.trail ? m.trail(m.t) : cl(m.t / 1.7); }
  if (m.arcs) for (const [u, f] of m.arcs) { u.on.value = m.on; u.h.value = f(m.t); }
  const p = m.M.root.position; m.ring.position.x = p.x; m.ring.position.z = p.z; if (m.year === 2022) m.ring.visible = false;
  m.ring.material.uniforms.on.value = m.on; m.ring.material.uniforms.t.value = time + m.i * .3;
  return moved;
}
