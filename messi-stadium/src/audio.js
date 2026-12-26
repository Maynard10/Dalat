// Tiếng khán đài tổng hợp bằng WebAudio, không dùng file âm thanh.
export function makeAudio() {
  let ac, master, bed, roar, on = false;
  const init = () => {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    const n = ac.sampleRate * 7, buf = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let a = 0, b = 0, e = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .997 * a + .03 * w; b = .96 * b + .12 * w; e = .7 * e + .2 * w; d[i] = (a + b * .6 + e * .15) * .6; } for (let i = 0; i < 9000; i++) { const k = i / 9000; d[i] = d[i] * k + d[n - 9000 + i] * (1 - k); } }
    const src = (rate, f, q, g) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = 7 - 9000 / ac.sampleRate; s.playbackRate.value = rate; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const v = ac.createGain(); v.gain.value = g; s.connect(b).connect(v).connect(master); s.start(); return v; };
    bed = src(.8, 420, .5, .55); src(1.1, 1100, .8, .12);
    roar = ac.createGain(); roar.gain.value = 0; roar.connect(master); for (const [r, f, q] of [[.9, 620, .9], [1.25, 1250, 1.2], [1.6, 2300, 1.4]]) { const v = src(r, f, q, 0); v.disconnect(); v.gain.value = 1.1; v.connect(roar); }
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .13; lg.gain.value = .16; lfo.connect(lg).connect(bed.gain); lfo.start();
  };
  return {
    get on() { return on; },
    toggle() { if (!ac) init(); on = !on; ac.resume(); master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .4); return on; },
    cheer(k = 1) { if (!on) return; const t = ac.currentTime, g = roar.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.9 * k, t, .25); g.setTargetAtTime(.0, t + 1.6, 1.3); },
  };
}
