// Hàng chục nghìn khán giả, đồng thời là "màn hình" xếp chữ bằng bìa màu.
import * as THREE from 'three';
import { ring, TIERS, FONT } from './stadium.js';

const PW = 1024, PH = 53 * 4;
const mkTex = () => { const c = document.createElement('canvas'); c.width = PW * 4; c.height = PH; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return { c, x: c.getContext('2d', { willReadFrequently: false }), t }; };

function person() {
  const P = [], N = [], A = [], I = [];
  const quad = (v, part) => { const b = P.length / 3, e1 = new THREE.Vector3().subVectors(v[1], v[0]), e2 = new THREE.Vector3().subVectors(v[2], v[0]), n = e1.cross(e2).normalize(); for (const p of v) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); A.push(part); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const box = (x0, x1, y0, y1, z0, z1, tp, part, topIn = 0) => { const v = (x, y, z) => new THREE.Vector3(x, y, z), i = topIn; const a = v(x0, y0, z0), b = v(x1, y0, z0), c = v(x1, y0, z1), d = v(x0, y0, z1), e = v(x0 + i, y1, z0), f = v(x1 - i, y1, z0), g = v(x1 - i, y1, z1), h = v(x0 + i, y1, z1); quad([d, c, g, h], part); quad([c, b, f, g], part); quad([a, d, h, e], part); if (tp) quad([h, g, f, e], part); };
  // Thân 6 cạnh thuôn vai, đầu tròn, tay có bàn tay
  const SEG = 7, ringP = [[0, .175, .125, .0], [.52, .200, .130, .01], [.84, .225, .108, .0], [.955, .105, .075, .0], [1.05, .052, .052, .01]], b0 = P.length / 3;
  for (const [y, rx, rz, z] of ringP) for (let i = 0; i < SEG; i++) { const a = i / SEG * 6.28319 + .45; P.push(Math.cos(a) * rx, y, Math.sin(a) * rz + z); const n = new THREE.Vector3(Math.cos(a) / rx, y > .8 ? 5 : .4, Math.sin(a) / rz).normalize(); N.push(n.x, n.y, n.z); A.push(0); }
  for (let r = 0; r < 4; r++) for (let i = 0; i < SEG; i++) { const a = b0 + r * SEG + i, b = b0 + r * SEG + (i + 1) % SEG; I.push(a, a + SEG, b, b, a + SEG, b + SEG); }
  { const s = new THREE.SphereGeometry(.112, 8, 6), b = P.length / 3, q = s.attributes; for (let i = 0; i < q.position.count; i++) { P.push(q.position.getX(i) * .94, q.position.getY(i) * 1.24 + 1.165, q.position.getZ(i) * 1.06); N.push(q.normal.getX(i), q.normal.getY(i), q.normal.getZ(i)); A.push(1); } for (const i of s.index.array) I.push(b + i); }
  for (const [s, id] of [[-1, 2], [1, 3]]) { const b = P.length / 3, pr = [[.93, .052], [.66, .042], [.44, .030], [.36, .036]]; for (const [y, r] of pr) for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28319 + .785; P.push(s * .262 + Math.cos(a) * r, y, Math.sin(a) * r); N.push(Math.cos(a), .2, Math.sin(a)); A.push(id); } for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const a = b + r * 4 + i, c = b + r * 4 + (i + 1) % 4; I.push(a, c, a + 4, c, c + 4, a + 4); } }
  { const v = (x, y) => new THREE.Vector3(x, y, .22); quad([v(-.37, .72), v(.37, .72), v(.37, 1.52), v(-.37, 1.52)], 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); return g;
}

const VS = `attribute float part;attribute vec4 a0;attribute vec4 a1;attribute vec4 a2;
uniform float t,T0,ex;uniform sampler2D A,B;uniform vec3 src;varying vec3 col,vL,vC;varying float em,vPart,vr;
void main(){vec3 ip=a0.xyz;float yaw=a0.w,r=a2.w;vec2 uv=a1.xy;vec3 p=position;vec3 n=normal;
 float dl=distance(ip,src)*.011+r*.25;float k=smoothstep(dl,dl+.35,t-T0);
 vec4 ca=uv.x<0.?vec4(0.):texture2D(A,uv),cb=uv.x<0.?vec4(0.):texture2D(B,uv);float on=mix(step(.5,ca.a),step(.5,cb.a),step(.5,k));vec3 cc=k<.5?ca.rgb:cb.rgb;
 float flip=abs(k*2.-1.);float w=t*(1.4+r*1.6)+r*40.;
 float wave=pow(max(0.,sin(atan(ip.z,ip.x)*1.-t*.55)),40.)*(1.-ex);
 float hype=clamp(ex*(.55+.6*fract(r*7.))+wave,0.,1.);
 float up=max(step(.80,fract(r*13.7))*.8,hype)*(1.-on);
 if(part>1.5&&part<3.5){float s=part<2.5?-1.:1.;float a=up*(2.55+.35*sin(w*2.+s))+(1.-up)*.35;vec2 pv=vec2(s*.235,.90);vec2 q=p.xy-pv;a*=s;p.xy=pv+mat2(cos(a),sin(a),-sin(a),cos(a))*q;p.z+=.12*up;}
 if(part>3.5){float sc=on*flip;p.y=.72+(p.y-.72)*sc;p.x*=step(.01,sc);p.y+=.02*sin(w*3.);if(on<.5)p=vec3(0.);}
 p.x+=.035*sin(w)*step(.3,p.y);p.y+=abs(sin(w*2.6))*.20*hype*(1.-.75*on);p*=.92+.16*fract(r*5.);
 float c=cos(yaw),s=sin(yaw);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
 float shade=.30+.62*max(0.,n.y)+.85*max(0.,dot(n,normalize(vec3(-ip.x,34.,-ip.z))));
 float lift=mix(1.05,.52,smoothstep(2.,36.,ip.y));
 vL=position;vC=part>3.5?cc:a2.rgb;vPart=part;vr=r;col=vec3(shade*lift);em=0.;if(part>3.5)col=vec3(1.3*(.85+.3*r)*mix(1.,.8,smoothstep(2.,36.,ip.y)));
 float fl=step(.99955-.0009*ex,fract(sin(dot(vec2(floor(t*9.),r*917.),vec2(12.9898,78.233)))*43758.5453));if(part>.5&&part<1.5)em=fl*14.+step(.985,fract(r*91.))*.5;
 gl_Position=projectionMatrix*viewMatrix*vec4(ip+p,1.);}`;

export function buildCrowd(scene, density) {
  const pal = ['#8ccbee', '#8ccbee', '#a5d8f3', '#6fb4de', '#cfccc4', '#bdbab2', '#d9d6cd', '#a9a9a6', '#1d2b4d', '#20304e', '#2a2f38', '#15181d', '#8a1538', '#1b4aa0', '#d9b04a', '#b23a34', '#4d5a62'].map(c => new THREE.Color(c));
  const S = 16, bins = Array.from({ length: S }, () => []), rr = Math.random; let row = 0, total = 0;
  for (const T of TIERS) for (let i = 0; i < T.rows; i++, row++) {
    const R = ring(T.o + (i + .5) * T.d - .1), n = Math.floor(R.per / .56);
    for (let j = 0; j < n; j++) {
      const s = R.per * (j + .5) / n, [x, z, nx, nz, side] = R.at(s); const lane = side < 0 ? (j % 24 < 2) : (Math.abs(((side % 2 ? z : x) + 100) % 13.2) < 1.1);
      if (lane || rr() > (side < 0 ? .93 : .985) * density) continue;
      if (side === 0 && i < 6 && !T.o && Math.abs(x - 24) < 5) continue;
      let u = -1, v = (row + .5) / 53; if (side >= 0) { const c = [x, z, -x, -z][side], h = side % 2 ? 40 : 50; u = (side + Math.min(.999, Math.max(.001, c / (2 * h) + .5))) / 4; }
      const jx = (rr() - .5) * .12, y = T.y + i * T.h; const c = pal[rr() * pal.length | 0], q = .8 + rr() * .35;
      bins[Math.floor((Math.atan2(z, x) / 6.28319 + .5) * S) % S].push([x + nz * jx, y, z + nx * jx, Math.atan2(nx, nz) + (rr() - .5) * .5, u, v, 0, 0, c.r * q, c.g * q, c.b * q, rr()]); total++;
    }
  }
  const A = mkTex(), B = mkTex(), U = { t: { value: 0 }, T0: { value: -99 }, ex: { value: 0 }, A: { value: A.t }, B: { value: B.t }, src: { value: new THREE.Vector3(0, 0, 0) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: `const float uD=.66;varying vec3 col,vL,vC;varying float em,vPart,vr;
   void main(){vec3 c=vC;float q=fract(vr*37.),px=fwidth(vL.x);vec3 sk=mix(vec3(.60,.36,.25),vec3(.24,.13,.08),fract(vr*3.3)*fract(vr*3.3));
    if(vPart<.5){float cel=step(.35,vC.b)*step(vC.r,vC.b*.80);float st=step(.5,fract(vL.x*7.6+.25));float far=smoothstep(.06,.02,px);
      if(cel>.5)c=mix(mix(vC,vec3(.62),.35),mix(vC,vec3(.72),st),far);else if(q>.55)c*=mix(1.,.55+.6*step(.5,fract(vL.x*5.3)),far*step(.8,q));
      if(vL.y<.30)c=mix(vec3(.05,.06,.09),vec3(.22,.20,.17),step(.7,q));
      if(vL.y>.86&&fract(vr*19.)>.70)c=mix(vec3(.16,.45,.72),vec3(.8),step(.5,fract(vL.x*11.)));else if(vL.y>.965)c=sk;c*=.62+.38*smoothstep(.0,.75,vL.y);}
    else if(vPart<1.5){float h=vL.y-1.165;float cap=step(.86,fract(vr*53.));vec3 hc=mix(vec3(.022,.016,.012),vec3(.13,.075,.035),step(.7,fract(vr*29.)));if(cap>.5)hc=vC*.8+.03;
      c=sk;if(h>.045-(-vL.z+.02)*1.1||vL.z<-.045)c=hc;else{float far=smoothstep(.03,.01,px);float e=step(length(vec2(abs(vL.x)-.038,h-.012)*vec2(1.,1.5)),.016);float m=step(length(vec2(vL.x,(h+.058)*1.7)),.026);c=mix(c,vec3(.03,.015,.012),max(e,m*.9)*far);}}
    else if(vPart<3.5)c=mix(sk,vC,step(.70-.28*step(.6,q),vL.y));
    gl_FragColor=vec4(c*col*uD+em*vec3(.95,1.,1.05),1.);}`, side: THREE.DoubleSide });
  const base = person();
  for (const b of bins) {
    const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]);
    const f = [new Float32Array(b.length * 4), new Float32Array(b.length * 4), new Float32Array(b.length * 4)], bx = new THREE.Box3(), v = new THREE.Vector3();
    b.forEach((d, i) => { for (let q = 0; q < 12; q++) f[q >> 2][i * 4 + (q & 3)] = d[q]; bx.expandByPoint(v.set(d[0], d[1], d[2])); });
    f.forEach((a, i) => g.setAttribute('a' + i, new THREE.InstancedBufferAttribute(a, 4))); g.instanceCount = b.length;
    g.boundingSphere = bx.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 2; scene.add(new THREE.Mesh(g, mat));
  }
  let cur = 1;
  const draw = (tx, m) => {
    const { x, c } = tx; x.clearRect(0, 0, c.width, c.height);
    if (m) for (let s = 0; s < 4; s++) {
      x.save(); x.translate(s * PW, 0); x.beginPath(); x.rect(0, 0, PW, PH); x.clip(); const [bg, bg2, ink] = m.tifo;
      const n = 11; for (let i = 0; i < n; i++) { x.fillStyle = i & 1 ? bg2 : bg; x.fillRect(i * PW / n, 0, PW / n + 1, PH); }
      const up = 31 * 4; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = ink; x.strokeStyle = bg; x.lineJoin = 'round';
      const T = (t, px, y, w) => { x.font = `800 ${px}px ${FONT}`; const k = Math.min(3.4, w / x.measureText(t).width); x.save(); x.translate(PW / 2, y); x.scale(k, 1); x.lineWidth = 16; x.strokeText(t, 0, 0); x.fillText(t, 0, 0); x.restore(); };
      T(String(m.year), 148, up - 9, PW * .74); T(m.crowd, 74, PH - 16, PW * .84); x.restore();
    }
    tx.t.needsUpdate = true;
  };
  return { total, U, show(m, src) { cur ^= 1; const [from, to] = cur ? [A, B] : [B, A]; U.A.value = from.t; U.B.value = to.t; draw(to, m); U.T0.value = U.t.value; if (src) U.src.value.copy(src); } };
}
