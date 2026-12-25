"""Nhạc và hiệu ứng tự tổng hợp (không dùng mẫu có sẵn), bám theo mốc cảnh, né lời dẫn. Xuất build/mix.wav."""
import json, os, wave
import numpy as np
ROOT = os.path.dirname(os.path.abspath(__file__)); SR = 48000
SHOTS = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))["shots"]
S, t0 = {}, 0.0
for s in SHOTS:
    S[s["id"]] = t0; t0 += s["dur"]
TOTAL = t0; N = int(TOTAL * SR); rng = np.random.default_rng(12)
dry, wet, fx = (np.zeros((N, 2)) for _ in range(3))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR


def smooth(x, n):
    c = np.cumsum(np.concatenate([np.zeros(n), x, np.zeros(n)])); y = (c[n:] - c[:-n]) / n
    return y[n // 2:n // 2 + len(x)]


def add(buf, at, x, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g
    buf[i:i + len(x), 0] += x * np.sqrt(.5 * (1 - pan)); buf[i:i + len(x), 1] += x * np.sqrt(.5 * (1 + pan))


def filt(x, lo, hi):
    n = 2 ** int(np.ceil(np.log2(len(x) + 1))); X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    if lo: X /= np.sqrt(1 + (lo / np.maximum(f, .5)) ** 4)
    if hi: X /= np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X, n)[:len(x)]


def edge(n, a, r):
    e = np.ones(n); i, j = int(a * SR), int(r * SR)
    if i: e[:i] = np.sin(np.linspace(0, np.pi / 2, i)) ** 2
    if j: e[-j:] *= np.cos(np.linspace(0, np.pi / 2, j)) ** 2
    return e


def piano(m, d=3.5, v=1.0):
    t = tt(d); f = hz(m); x = 0
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk < 12000: x = x + np.sin(2 * np.pi * fk * t + k) * np.exp(-t * (1.0 + .55 * k) * (f / 330) ** .4) / k ** (2.1 - .5 * v)
    k = filt(rng.standard_normal(len(t)), 200, 1400) * np.exp(-t * 60) * .12
    return (x + k) * edge(len(t), .004, .4) * v


def pad(ms, d, a=1.5, r=1.5, br=900):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        for c in (-7, 0, 6):
            f = hz(m + c / 100); ph = rng.uniform(0, 6.28)
            x += sum(np.sin(2 * np.pi * f * k * t + ph * k) / k for k in range(1, 7))
    return filt(x, 60, br) * edge(len(t), a, r) / (3 * len(ms))


def pluck(m, d=.5):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * 9) * edge(len(t), .003, .08)


def noise(d, lo, hi): return filt(rng.standard_normal(int(d * SR)), lo, hi)


# ---------------- NHẠC
# giai điệu "về nhà": thưa ở đầu phim, trọn vẹn ở cuối phim
r = S["room"]
add(wet, r + .3, pad([38, 45, 53], 11, 3, 2, 500), .20)
for a, m in [(1.6, 69), (2.6, 72), (3.3, 74), (8.0, 72), (8.8, 69)]: add(wet, r + a, piano(m, 4, .6), .16, .15)
# tăng tốc: tháng 3 -> tháng 6 -> tháng 9
CH = [[50, 57, 62, 65, 69], [46, 53, 58, 65, 70], [53, 60, 65, 69, 72], [48, 55, 60, 64, 67]]
beat = 60 / 112; bar = beat * 4; t = S["coffee"]; k = 0; stop = S["helix"] + 8.6
while t < stop:
    c = CH[k % 4]; lvl = np.interp(t, [S["coffee"], S["city"], S["helix"], stop], [.35, .7, .85, 1.0])
    add(wet, t, pad(c[:4], bar + .8, .5, .8, 500 + 1300 * lvl), .16 + .06 * lvl)
    sub = 2 if t < S["city"] - .1 else 4
    for j in range(4 * sub):
        at = t + j * beat / sub
        if at < stop: add(wet, at, pluck(c[[0, 2, 4, 3, 1, 4, 2, 3][j % 8]] + 12 + (12 if sub == 4 and j % 4 == 2 else 0)), .10 * (.6 + .6 * lvl) * (1.25 if j % sub == 0 else .8), .55 * np.sin(j * 1.7))
    if t >= S["city"] - .1:
        for j in range(8 if t >= S["helix"] - .1 else 4):
            at = t + j * bar / (8 if t >= S["helix"] - .1 else 4)
            if at < stop:
                x = tt(.4); add(dry, at, np.sin(2 * np.pi * (44 * x + 2.2 * (1 - np.exp(-x * 28)))) * np.exp(-x * 9) * edge(len(x), .002, .05), .26)
        add(dry, t, pad([c[0] - 12], bar + .1, .04, .2, 260), .22)
    t += bar; k += 1
# khớp mảnh thuốc
h = S["helix"] + 5.4
for i, m in enumerate([62, 69, 74, 77, 81, 86]): add(wet, h + i * .055, piano(m, 4, .9), .15, (i - 2.5) / 4)
add(wet, h, pad([50, 57, 62, 65, 69, 74], 3.8, .15, 1.6, 2600), .22)
x = tt(1.6); add(dry, h, np.sin(2 * np.pi * (40 * x + 2 * (1 - np.exp(-x * 9)))) * np.exp(-x * 2.6), .34)
x = tt(1.4); add(wet, h - 1.4, noise(1.4, 700, 7000) * (x / 1.4) ** 3, .10)
# văn phòng: chỉ còn nền trầm
o = S["office"]; add(wet, o + .2, pad([38, 45], 8.3, 1.5, 1.5, 300), .28); add(wet, o + 6.6, piano(57, 4, .6), .17); add(wet, o + 7.3, piano(53, 4, .5), .15)
# quả cầu: dâng lên rồi ngắt hẳn
q = S["sphere"]; d = 9.0; x = np.linspace(0, 1, int(d * SR))
for ms, br, g in [([38, 45, 50, 57], 700, .30), ([62, 65, 69, 74], 2400, .26), ([77, 81, 86], 4200, .15)]:
    p = pad(ms, d, 1.0, .12, br); add(wet, q + .1, p * x[:len(p)] ** (1.1 if br < 1000 else 2.0), g)
for i in range(60):
    at = q + 1.5 + 7.2 * (i / 60) ** .75; add(wet, at, pluck([74, 77, 81, 86, 89][i % 5] + 12, .4), .012 + .03 * i / 60, np.sin(i * 2.3) * .8)
# câu hỏi của mẹ -> bữa cơm: giọng trưởng, đàn một mình
mel = [(0, 69), (1.0, 72), (1.7, 74), (2.9, 72), (3.8, 69), (5.0, 67), (6.0, 69), (6.7, 65)]
p0 = S["phone"] + 8.0
for a, m in mel[:5]: add(wet, p0 + a * .95, piano(m, 4.5, .7), .19, .12)
add(wet, S["phone"] + 10.8, pad([41, 53, 57, 60], 5.2, 1.2, 1.8, 700), .20)
h0 = S["home"] + .6
for at, ch in [(0, [41, 53, 57, 60]), (4.0, [46, 53, 58, 62]), (8.0, [43, 50, 58, 62]), (11.5, [48, 55, 60, 64]), (15.2, [41, 53, 57, 60, 65])]:
    add(wet, h0 + at, pad(ch, 5.2 if at < 15 else 7, 1.0, 1.6 if at < 15 else 3.2, 850), .21)
    for i, m in enumerate(ch): add(wet, h0 + at + i * .22, piano(m, 4.5, .5), .11, -.25)
for a, m in mel: add(wet, h0 + a, piano(m, 4.5, .8), .20, .15)
for a, m in [(8.2, 70), (9.2, 74), (9.9, 77), (11.6, 76), (12.6, 72), (13.6, 74), (15.3, 77), (16.9, 81)]: add(wet, h0 + a, piano(m, 5, .75), .18, .15)

# ---------------- HIỆU ỨNG
n = noise(10.4, 500, 9000) * edge(int(10.4 * SR), 1.8, .5); add(fx, 0, n, .020, -.3); add(fx, 0, noise(10.4, 900, 7000) * edge(int(10.4 * SR), 1.8, .5), .020, .3)
for i in range(130): x = tt(.03); add(fx, rng.uniform(.8, 10), np.sin(2 * np.pi * rng.uniform(1800, 5200) * x) * np.exp(-x * 170), rng.uniform(.004, .018), rng.uniform(-.8, .8))
c = S["coffee"]
for i in range(8):                    # giọt cà phê, khớp hàm drip()
    x = tt(.16); f = 780 + 90 * (i % 3); add(wet, c + i * 1.05 + .56, np.sin(2 * np.pi * (f * x + 900 * x * x)) * np.exp(-x * 32), .10, .1)
for i in range(13): x = tt(.35); add(fx, c + .3 + i * .6, noise(.35, 1800, 8000) * np.sin(np.pi * x / .35) ** 2 * (.6 + .4 * np.sin(x * 160)), .035, .5)
g = S["city"]; add(fx, g - .2, noise(9.4, 50, 420) * edge(int(9.4 * SR), .4, .5), .10)
for i in range(11):
    d = rng.uniform(.7, 1.2); x = tt(d); add(fx, g + .3 + i * .76, noise(d, 500, 3200) * np.sin(np.pi * x / d) ** 3, .055, rng.uniform(-.9, .9))
x = tt(6.0); add(fx, o, (np.sin(2 * np.pi * 100 * x) + .5 * np.sin(2 * np.pi * 200 * x) + .2 * np.sin(2 * np.pi * 700 * x)) * np.interp(x, [0, .1, 2.1, 6], [0, 1, 1, 0]), .012)
for k in range(11):                   # đèn tắt từng hàng, tiến dần về máy quay
    x = tt(.5); add(wet, o + 2.1 + k * .36, (np.sin(2 * np.pi * 78 * x) * np.exp(-x * 20) + noise(.5, 700, 3800) * np.exp(-x * 75) * .9), .10 + .022 * k)
add(fx, q, noise(9.5, 120, 700) * edge(int(9.5 * SR), .8, .5) * (1 + .4 * np.sin(np.linspace(0, 14, int(9.5 * SR)))), .06)
b = S["phone"]; add(fx, b, noise(13, 80, 500) * edge(13 * SR, .5, .6), .012)
for a, d in [(1.2, .55), (1.95, .45)]:
    x = tt(d); add(fx, b + a, filt(np.sign(np.sin(2 * np.pi * 152 * x)) * (.7 + .3 * np.sin(2 * np.pi * 27 * x)), 90, 900) * edge(len(x), .02, .04), .14)
x = tt(1.8); add(wet, b + 5.1, np.sin(2 * np.pi * (1320 * x - 170 * x * x)) * np.exp(-x * 2.2) * edge(len(x), .2, .3), .022, -.4)
for i in range(11): x = tt(.05); add(fx, b + 8 + (i + 1) * 2.1 / 11, (noise(.05, 900, 5000) + np.sin(2 * np.pi * 420 * x)) * np.exp(-x * 110), .05, .1)
x = tt(.3); add(wet, b + 10.8, np.sin(2 * np.pi * (620 * x + 900 * x * x)) * np.exp(-x * 13), .10)
m = S["home"]; L = 9 + 8 + 1.5
for f, rt, pn, gg in [(4150, 17, -.6, .011), (4600, 21, .55, .009), (3650, 13, .1, .007)]:   # dế
    x = tt(L); w = np.clip(np.sin(2 * np.pi * rt * x), 0, 1) ** 2 * (np.sin(2 * np.pi * .55 * x + rt) > -.35)
    w = smooth(w, 240); add(fx, m, np.sin(2 * np.pi * f * x) * w * np.interp(x, [0, 1, 9, 9.6, L - 1.5, L], [0, 1, 1, .3, .3, 0]), gg, pn)
for i in range(15): x = tt(.2); add(fx, m + .29 + i * np.pi / 5.4, noise(.2, 250, 2600) * np.exp(-x * 26) * np.minimum(1, x * 90), .055 * np.exp(-i * .04), .1)
z = S["dinner"]
for a, f in [(4.6, 2350), (4.78, 3120), (6.1, 2700)]:
    x = tt(.7); add(wet, z + a, (np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 2.71 * x)) * np.exp(-x * 13), .022, .3)

# ---------------- VANG, TRỘN
ir_t = tt(3.2); M = 2 ** int(np.ceil(np.log2(N + len(ir_t))))
rev = np.zeros((N, 2))
for ch in range(2):
    ir = filt(rng.standard_normal(len(ir_t)), 180, 4200) * np.exp(-ir_t * 2.1) * np.minimum(1, ir_t * 60); ir /= np.sqrt((ir ** 2).sum())
    rev[:, ch] = np.fft.irfft(np.fft.rfft(wet[:, ch], M) * np.fft.rfft(ir, M), M)[:N]
with wave.open(os.path.join(ROOT, "voice.wav")) as w: voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
sm = smooth(np.abs(voice), 12000); duck = 1 - .74 * np.clip(sm / .03, 0, 1)
music = wet + dry + rev * .55
T = np.arange(N) / SR; cut = S["phone"] - .35
gate = np.interp(T, [0, cut, cut + .3, b + 7.6, b + 8.0, TOTAL - 1.6, TOTAL], [1, 1, .10, .10, 1, 1, 0])     # im lặng trước tin nhắn của mẹ
mix = music * (duck * gate)[:, None] + fx * np.interp(T, [0, TOTAL - 1.5, TOTAL], [1, 1, 0])[:, None] * (.45 + .55 * (duck - .26) / .74)[:, None] + voice[:, None] * 1.5
print("đỉnh", np.abs(mix).max().round(2), "| RMS từng cảnh:", {k: float(np.sqrt((mix[int(v * SR):int((v + 5) * SR)] ** 2).mean()).round(3)) for k, v in S.items()})
mix = np.tanh(mix * .9 / max(1, np.abs(mix).max() * .8)) 
with wave.open(os.path.join(ROOT, "build", "mix.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32000).astype(np.int16).tobytes())
