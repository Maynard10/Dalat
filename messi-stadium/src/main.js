import * as THREE from 'three';
import { buildStadium, buildGrass, textCanvas, FONT } from './stadium.js';
import { buildCrowd } from './crowd.js';
import { buildMoments, stepMoment, DATA, S, DIM } from './moments.js';
import { FIGS } from './figure.js';
import { makePost } from './post.js';
import { makeAudio } from './audio.js';

const $ = s => document.querySelector(s), { min, max, abs, sin, cos } = Math, ease = t => t * t * (3 - 2 * t), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, frame = () => new Promise(r => setTimeout(r, 0));
const load = (k, s) => { $('#bar i').style.transform = `scaleX(${k})`; $('#load p').textContent = s; };

async function boot() {
  const canvas = $('#gl'); let R;
  try { R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { $('#load').classList.add('err'); $('#load p').textContent = 'Trình duyệt chưa bật WebGL 2. Hãy bật tăng tốc phần cứng rồi tải lại trang.'; return; }
  await Promise.race([Promise.all([document.fonts.load('800 80px "Saira Extra Condensed"', 'MESSI 10'), document.fonts.load('600 20px "Be Vietnam Pro"', 'ắ')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = false;
  const weak = /Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.hardwareConcurrency || 8) <= 4;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#0c1716', 130, 420);
  const cam = new THREE.PerspectiveCamera(46, 1, .8, 900);

  load(.05, 'Trải cỏ, dựng khán đài'); await frame();
  const st = buildStadium(scene), grass = buildGrass(scene, weak ? 26000 : 110000);
  load(.18, 'Mở cổng cho khán giả vào sân'); await frame();
  const crowd = buildCrowd(scene, weak ? .5 : 1);
  $('#count').textContent = crowd.total.toLocaleString('vi-VN');

  // Ánh sáng
  scene.add(new THREE.HemisphereLight('#cfe6ea', '#1c3322', .50));
  const suns = [], sun = (x, y, z, i, col, sh) => { const l = new THREE.DirectionalLight(col, i); l.position.set(x, y, z); if (sh) { l.castShadow = true; const c = l.shadow.camera; c.left = -62; c.right = 62; c.top = 48; c.bottom = -48; c.near = 20; c.far = 220; l.shadow.mapSize.set(weak ? 2048 : 4096, weak ? 2048 : 4096); l.shadow.normalBias = .09; l.shadow.bias = -.0004; suns.push(l); scene.add(l.target); l.userData.o = l.position.clone(); } scene.add(l); return l; };
  sun(48, 78, 52, 1.75, '#fff4dc', 1); if (!weak) sun(-56, 74, 38, 1.0, '#e6f4ff', 1); else sun(-56, 74, 38, 1.0, '#e6f4ff'); sun(10, 50, -80, 1.15, '#dff1ff');
  { const es = new THREE.Scene(); es.background = new THREE.Color('#111c1c'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, m = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, .2), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9, 8.4) })); m.position.set(cos(a) * 10, 6, sin(a) * 10); m.lookAt(0, 0, 0); es.add(m); } const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1d4a22' })); f.position.y = -3; es.add(f); const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(es, .03).texture; scene.environmentIntensity = .55; }
  const spot = new THREE.SpotLight('#fff3da', 0, 120, .16, .7, 0); spot.position.set(0, 55, 30); scene.add(spot, spot.target);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.5, 7, 50, 40, 1, true).translate(0, 25, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec3 n,v;varying float h;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);h=position.y/50.;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float o;varying vec3 n,v;varying float h;void main(){float f=pow(abs(dot(normalize(n+1e-5),normalize(v)))+1e-4,2.5);gl_FragColor=vec4(vec3(1.,.95,.82)*f*o*(.05+.12*h*h),1.);}' })); cone.renderOrder = 6; scene.add(cone);

  const M = await buildMoments(scene, async (i, d) => { load(.3 + i * .065, `${d.year}: ${d.title}`); await frame(); });

  // Màn hình lớn: nửa trái chiếu lại, nửa phải là chữ
  const RT = new THREE.WebGLRenderTarget(weak ? 512 : 960, weak ? 246 : 462, { type: THREE.HalfFloatType, samples: 4 }), RC = new THREE.PerspectiveCamera(30, 960 / 462, .5, 600), scr = textCanvas(2048, 552);
  const scrM = new THREE.ShaderMaterial({ uniforms: { a: { value: RT.texture }, b: { value: scr.t }, on: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D a,b;uniform float on,t;varying vec2 u;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(b,u).rgb;float s=.56;if(u.x<s&&on>.01){vec3 r=ac(texture2D(a,vec2(u.x/s,u.y)).rgb*.95);c=mix(c,r,smoothstep(0.,1.,on*1.6-u.x));}
     vec2 g=fract(u*vec2(460.,124.))-.5;float w=smoothstep(.004,.0012,fwidth(u.x));c*=mix(1.,.72+.5*smoothstep(.5,.2,length(g)),w);gl_FragColor=vec4(c*1.12,1.);}` });
  st.screens.forEach(s => s.material = scrM);
  const T = (x, t, px, X, Y, maxW, col, w = 800, sx = 1) => { x.font = `${w} ${px}px ${FONT}`; const k = min(sx, maxW / x.measureText(t).width); x.save(); x.translate(X, Y); x.scale(k, 1); x.fillStyle = col; x.fillText(t, 0, 0); x.restore(); };
  const paint = m => {
    { const { x, c, t } = scr; x.fillStyle = '#071318'; x.fillRect(0, 0, 2048, 552); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
      if (m) { const X = 1204; m.edge.forEach((e, i) => { x.fillStyle = e; x.fillRect(1147 + i * 14, 0, 14, 552); }); T(x, String(m.year), 270, X, 232, 800, '#f4efe2', 800, 1.35); T(x, m.title, 112, X, 362, 800, '#8fd3f7', 700, 1.1); T(x, m.match, 86, X, 470, 800, '#f4efe2', 600, 1.05); }
      else { for (let i = 0; i < 7; i++) { x.fillStyle = i & 1 ? '#f3f1ea' : '#6fbbe4'; x.fillRect(i * 2048 / 7, 0, 2048 / 7 + 1, 552); } x.textAlign = 'center'; T(x, 'MESSI', 300, 700, 384, 1000, '#101820', 800, 1.7); T(x, '10', 540, 1580, 470, 700, '#101820', 800, 1.35); }
      t.needsUpdate = true; }
    const strip = (o, s, bg, fg) => { const { x, c, t } = o; x.fillStyle = bg; x.fillRect(0, 0, 2048, 64); x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = `700 50px ${FONT}`; x.fillStyle = fg; x.save(); x.scale(2048 / x.measureText(s).width, 1); x.fillText(s, 0, 35); x.restore(); t.needsUpdate = true; };
    strip(st.rib, m ? `${m.match}   ◆   ${m.title}   ◆   ${m.year}   ◆   `.toUpperCase() : 'LIONEL MESSI   ◆   2005 – 2026   ◆   MƯỜI KHOẢNH KHẮC   ◆   ', m ? m.edge[0] : '#0f3d5c', m && m.edge[0] === '#74bfe6' ? '#0b1a22' : '#f4efe2');
    strip(st.ad, m ? `${m.stats.map(s => s.join(' ')).join('   ◆   ')}   ◆   `.toUpperCase() : 'MESSI 10   ◆   LA PULGA   ◆   ROSARIO – BARCELONA – PARIS – MIAMI   ◆   ', '#0b2d45', '#cfeaf8');
  };
  paint(null);

  const post = makePost(R, weak);

  let W, H, dpr = min(devicePixelRatio, weak ? 1 : 1.5);
  const size = () => { W = innerWidth; H = innerHeight; R.setPixelRatio(dpr); R.setSize(W, H, false); post.setSize(Math.floor(W * dpr), Math.floor(H * dpr)); cam.aspect = W / H; cam.fov = min(74, max(46, 2 * Math.atan(Math.tan(.56) / cam.aspect) * 57.3)); cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();

  // ---------- Giao diện ----------
  const tl = $('#years'), tags = $('#tags'), card = $('#card');
  const btn = M.map((m, i) => { const b = document.createElement('button'); b.innerHTML = `<b>${m.year}</b><span>${m.title}</span>`; b.setAttribute('aria-label', `${m.year}: ${m.title}`); b.onpointerenter = e => e.pointerType === 'mouse' && setHover(i, 'ui'); b.onpointerleave = () => setHover(-1, 'ui'); b.onfocus = () => b.matches(':focus-visible') && setHover(i, 'ui'); b.onblur = () => setHover(-1, 'ui'); b.onclick = () => go(i); tl.append(b); return b; });
  const tag = M.map(m => { const s = document.createElement('i'); s.textContent = m.year; tags.append(s); return s; });
  M.forEach(m => { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.src = m.photo.src; m.img = im; });
  let hov = -1, src = '', focus = -1, shown = -1, last = -1;
  const act = () => focus >= 0 ? focus : hov;
  function setHover(i, s) { if (i < 0 && src && s !== src) return; hov = i; src = i < 0 ? '' : s; sync(); }
  function go(i) { intro = 1; focus = i; if (i < 0) hov = -1; document.body.classList.toggle('focus', i >= 0); sync(); if (i >= 0) audio.cheer(.7); }
  function sync() {
    const a = act(); if (a === shown) return; shown = a; clearTimeout(sync.t);
    btn.forEach((b, i) => { b.classList.toggle('on', i === a); }); tag.forEach((b, i) => b.classList.toggle('on', i === a));
    if (a >= 0 && innerWidth < 760) btn[a].scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    if (a < 0) { card.classList.remove('in'); sync.t = setTimeout(() => { crowd.show(null); paint(null); last = -1; }, 500); return; }
    fill(M[a]); card.classList.add('in'); if (last !== a) { last = a; crowd.show(M[a], M[a].M.root.position); paint(M[a]); audio.cheer(); }
  }
  function fill(m) {
    const e = (s, t) => card.querySelector(s).textContent = t; card.style.setProperty('--a', m.edge[0]); card.style.setProperty('--b', m.edge[1]);
    e('h2', m.title); e('.yr', m.year); e('.mt', m.match); e('.wh', m.where); e('.tx', m.text); card.querySelector('dl').innerHTML = m.stats.map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('');
    const fg = card.querySelector('figure'), im = fg.querySelector('img'); fg.classList.remove('bad'); im.onerror = () => fg.classList.add('bad'); im.style.objectPosition = m.photo.pos; fg.style.setProperty('--h', m.photo.h || '216px'); im.alt = m.photo.cap; if (im.getAttribute('src') !== m.photo.src) im.src = m.photo.src;
    fg.querySelector('span').textContent = m.photo.cap; const a = fg.querySelector('a'); a.hidden = !m.photo.by; if (m.photo.by) { a.textContent = m.photo.by; a.href = m.photo.page; }
    card.classList.remove('sw'); void card.offsetWidth; card.classList.add('sw');
  }
  const audio = makeAudio(); $('#snd').onclick = () => { const o = audio.toggle(); $('#snd').setAttribute('aria-pressed', o); $('#snd').textContent = o ? 'Tắt tiếng khán đài' : 'Bật tiếng khán đài'; };
  $('#back').onclick = () => go(-1); $('#prev').onclick = () => go((focus + 9) % 10); $('#next').onclick = () => go((focus + 1) % 10);
  addEventListener('keydown', e => { if (e.key === 'Escape') go(-1); else if (e.key === 'ArrowRight') go(focus < 0 ? max(0, hov) : (focus + 1) % 10); else if (e.key === 'ArrowLeft') go(focus < 0 ? 9 : (focus + 9) % 10); });

  // Chuột: quay, zoom, chọn theo khoảng cách trên màn hình
  let mx = -1e4, my = -1e4, down = null, az = 0, el = 0, zoom = 1, azT = 0, elT = 0, zT = 1, drag = false, fa = 0, fe = 0;
  const v = new THREE.Vector3(), pr = (p, o = v) => { o.copy(p).project(cam); return [(o.x * .5 + .5) * W, (-o.y * .5 + .5) * H, o.z]; };
  const home = M.map(m => m.M.root.position.clone()); // chỗ đứng lúc nghỉ: giữ thẻ mở dù cầu thủ đã chạy đi
  const pick = () => {
    let best = -1, bd = 1; M.forEach((m, i) => { for (const r of [m.M.root.position, home[i]]) { const keep = i === hov ? 1.3 : 1; const [x0, y0, z0] = pr(v.set(r.x, .3, r.z)), [x1, y1] = pr(v.set(r.x, S * 1.8, r.z)); if (z0 > 1) continue; const h = abs(y0 - y1), t = min(1, max(0, (my - y0) / ((y1 - y0) || 1))), d = Math.hypot(mx - (x0 + (x1 - x0) * t), my - (y0 + (y1 - y0) * t)) / (max(26, h * .62) * keep); if (d < bd) { bd = d; best = i; } }
      if (m.year === 2012) { const h = 46 * H / 810, [a, b] = pr(v.set(0, 0, -25)); const q = max(abs(mx - a) / (h * 1.7), abs(my - b) / (h * .6)); if (q < bd * .98) { bd = q; best = i; } } });
    return best; };
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; drag = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (down) { const dx = mx - down[0], dy = my - down[1]; if (drag || Math.hypot(dx, dy) > 6) { drag = true; if (focus < 0) { azT -= dx * .0035; elT = min(1, max(-1, elT + dy * .004)); } else { fa -= dx * .006; fe = min(.7, max(-.25, fe + dy * .004)); } down = [mx, my]; } } });
  canvas.addEventListener('pointerup', e => { const tap = down && !drag; down = null; if (!tap) return; mx = e.clientX; my = e.clientY; if (focus >= 0) return; const p = pick(); if (e.pointerType === 'mouse') { if (p >= 0) go(p); } else if (p >= 0 && p === hov) go(p); else setHover(p, 'gl'); });
  canvas.addEventListener('pointerleave', () => { mx = -1e4; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); zT = min(1.25, max(.42, zT * (1 + e.deltaY * .0009))); }, { passive: false });

  // ---------- Vòng lặp ----------
  const glowC = new THREE.Color();
  let intro = calm || location.hash === '#skip' ? 1 : 0, time = 0, tp = performance.now(), ft = 0, slow = 0, n = 0, cf = 0, off = 0, lx = 0, ly = 0, shadowN = 4, sKey = '';
  const cp = new THREE.Vector3(0, 5, 39), cl = new THREE.Vector3(0, 15, -40), wp = new THREE.Vector3(), wl = new THREE.Vector3(), fp = new THREE.Vector3(), fl = new THREE.Vector3(), hs = M.map(m => m.M.root.position.clone()), rp = new THREE.Vector3();
  let fc = M[0], fcN = fp.clone(), flN = fl.clone(), started = false;
  const camOf = (m, a, e, P, L, k = 1) => { const h = hs[m.i], [x, y, z] = m.cam, lk = m.look || [0, 0, 0], c = cos(a), s = sin(a), r = 1 - max(0, e) * .5; P.set(h.x + (x * c + z * s) * r * k, max(1.2, y + e * 14), h.z + (z * c - x * s) * r * k); L.set(h.x + lk[0], S * .92 + lk[1], h.z + lk[2]); };
  function tick(now) {
    requestAnimationFrame(tick); step(min(.05, (now - tp) / 1000), now); tp = now; }
  // Ẩn người của khoảnh khắc khác khi đứng chắn ngay trước ống kính
  const cull = (c, m, d) => { for (const f of FIGS) f.mesh.visible = !(d > 1 && m && f.home !== m.M.home && f.root.position.distanceTo(c.position) < d); };
  function step(dt, now) {
    time += dt; ft += dt; n++; R.info.reset();
    if (dt > .027) slow++; if (n % 90 === 0) { if (slow > 60 && dpr > .75) { dpr = max(.75, dpr * .82); size(); } slow = 0; }
    if (!drag && focus < 0 && src !== 'ui' && mx > -1e3 && matchMedia('(hover:hover)').matches) { const p = intro < 1 ? -1 : pick(); if (p !== hov) setHover(p, 'gl'); canvas.style.cursor = p >= 0 ? 'pointer' : 'grab'; }
    const a = act(); let moved = false; M.forEach((m, i) => { moved = stepMoment(m, dt, i === a, time) || moved; hs[i].lerp(m.M.root.position, 1 - Math.exp(-5 * dt)); });
    { const near = cf > .45 && focus >= 0, h = near ? 19 : 62, X = near ? Math.round(flN.x) : 0, Z = near ? Math.round(flN.z) : 0, key = h + '|' + X + '|' + Z; // xem gần: dồn bản đồ bóng quanh nhân vật
      if (key !== sKey) { sKey = key; shadowN = 2; for (const l of suns) { const c = l.shadow.camera; c.left = -h; c.right = h; c.top = near ? 19 : 48; c.bottom = -c.top; c.updateProjectionMatrix(); l.target.position.set(X, 0, Z); l.position.copy(l.userData.o).add(l.target.position); l.shadow.normalBias = near ? .035 : .09; } } }
    if (moved || shadowN > 0) { R.shadowMap.needsUpdate = true; shadowN--; }

    // Máy quay
    if (intro < 1) intro = min(1, intro + dt / 5.2); az += (azT - az) * min(1, dt * 7); el = damp(el, elT, 7, dt); zoom = damp(zoom, zT, 7, dt); lx = damp(lx, mx > 0 ? mx / W - .5 : 0, 3, dt); ly = damp(ly, mx > 0 ? my / H - .5 : 0, 3, dt);
    const A = az + (calm ? 0 : sin(time * .07) * .035) + lx * .04, zz = zoom, y = (46 + el * 22 - ly * 2) * (.25 + .75 * zz); wp.set(sin(A) * 104 * zz, max(6, y), cos(A) * 87 * zz); wl.set(0, 10.5 - el * 3 - (1 - zz) * 3, 0).addScaledVector(new THREE.Vector3(-sin(A), 0, -cos(A)), 7 * zz);
    if (intro < 1) { const k = ease(intro), q = ease(min(1, intro * 1.15)); wp.lerpVectors(cp, wp, k); wp.y += sin(k * Math.PI) * 3; wl.lerpVectors(cl, wl, q); }
    cf = damp(cf, focus >= 0 ? 1 : 0, calm ? 30 : 2.6, dt); if (focus >= 0) { if (fc !== M[focus]) { fc = M[focus]; fa = fe = 0; } } camOf(fc, fa + (calm ? 0 : sin(time * .25) * .07), fe, fcN, flN, W < 760 ? 1.45 : 1);
    if (!started || cf < .02) { fp.copy(fcN); fl.copy(flN); started = true; } else { const k = 1 - Math.exp(-3.2 * dt); fp.lerp(fcN, k); fl.lerp(flN, k); }
    const e = ease(min(1, cf)); cam.position.lerpVectors(wp, fp, e); cam.position.y += sin(e * Math.PI) * 4; cam.lookAt(wl.clone().lerp(fl, e));
    const vo = (W > 760 ? .15 : 0) * e, vy = (W > 760 ? 0 : .20) * e; if (e > .001) cam.setViewOffset(W, H, W * vo, H * vy, W, H); else if (cam.view) cam.clearViewOffset();
    cam.updateMatrixWorld();

    // Đèn rọi, cỏ, khán giả
    const m = a >= 0 ? M[a] : null; off = damp(off, m ? 1 : 0, 6, dt); if (m) { const h = hs[a]; spot.target.position.set(h.x, 2, h.z); spot.position.set(h.x * .9, 56, h.z + 22); cone.position.set(h.x, 0, h.z); cone.lookAt(h.x * .9, 200, h.z); cone.rotation.set(0, 0, 0); }
    spot.intensity = off * 3.2 * (1 - e * .6); cone.material.uniforms.o.value = off * (1 - e * .8);
    grass.visible = e > .25; grass.userData.U.k.value = max(0, (e - .25) / .75) * S * .30; grass.userData.U.c.value.set(fl.x * .7 + fp.x * .3, fl.z * .7 + fp.z * .3); grass.userData.U.t.value = time;
    crowd.U.t.value = time; crowd.U.ex.value = damp(crowd.U.ex.value, m ? 1 : 0, m ? 4 : 1.2, dt); st.led.forEach(l => l.uniforms.t.value = time); scrM.uniforms.on.value = off; st.glow.value.lerp(glowC.set(m ? m.edge[0] : '#2b6a94'), 1 - Math.exp(-4 * dt)); st.flags.value = time; scrM.uniforms.t.value = time; post.t.value = time; DIM.value = 1 - e * .88; M.forEach(q => q.ring.material.uniforms.dim.value = 1 - e * .75); post.fade.value = damp(post.fade.value, 1, 2.5, dt);

    // Nhãn năm + thẻ
    M.forEach((q, i) => { const [x, yy, z] = pr(q.M.top(v)); const s = tag[i]; const hide = z > 1 || e > .3 || intro < .85; s.style.opacity = hide ? 0 : ''; s.style.transform = `translate(${x.toFixed(1)}px,${(yy - (q.tall ? 26 : 8)).toFixed(1)}px) translate(-50%,-100%)`; });
    if (m && W >= 760) { const cw = card.offsetWidth, ch = card.offsetHeight; if (focus >= 0) { card.style.transform = `translate(${W - cw - max(28, W * .05)}px,${max(20, (H - ch) / 2 - 24)}px)`; } else { const [x, yy] = pr(v.copy(hs[a]).setY(S)); const right = x + 84 + cw < W - 16; const X = right ? x + 84 : max(16, x - 84 - cw), Y = min(H - ch - 104, max(20, yy - ch * .5)); card.style.transform = `translate(${X.toFixed(1)}px,${Math.max(12, Y).toFixed(1)}px)`; } } else if (W < 760) card.style.transform = '';

    st.screens.forEach(q => { const g = q.parent; g.visible = v.copy(cam.position).sub(g.position).dot(wl.clone().set(0, 0, 1).applyQuaternion(g.quaternion)) > 0; });
    if (m && off > .05 && e < .9 && n % 2 === 0) { const [x, y, z] = m.cam, h = hs[a], lk = m.look || [0, 0, 0], q = sin(time * .4) * .12; RC.position.set(h.x + (x * cos(q) + z * sin(q)) * .95, y * .8, h.z + (z * cos(q) - x * sin(q)) * .95); RC.lookAt(h.x + lk[0], S * .9 + lk[1], h.z + lk[2]); RC.fov = 26; RC.updateProjectionMatrix(); const vis = cone.visible; cone.visible = false; cull(RC, m, 15); R.setRenderTarget(RT); R.clear(); R.render(scene, RC); R.setRenderTarget(null); cone.visible = vis; }
    cull(cam, m, 15 * e); fc.M.root.getWorldPosition(rp); rp.y += S * .9; post.foc.value = damp(post.foc.value, max(4, cam.position.distanceTo(rp)), 8, dt); post.render(scene, cam, e * e * .9);
  }
  load(1, 'Bóng lăn'); R.setRenderTarget(post.sceneRT); cone.visible = true; await R.compileAsync(scene, cam); R.setRenderTarget(null); step(.016, 0); await frame();
  $('#load').classList.add('done'); document.body.classList.add('ready'); tp = performance.now(); requestAnimationFrame(tick);
  window.__m = { go, setHover, M, R, step, crowd, get dpr() { return dpr; }, set az(v) { azT = v; }, cam };
}
boot().catch(e => { console.error(e); $('#load').classList.add('err'); $('#load p').textContent = 'Không dựng được sân: ' + e.message; });
