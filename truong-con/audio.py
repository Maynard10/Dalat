"""Nhạc nền & hiệu ứng tự tổng hợp (không dùng mẫu có bản quyền), trộn với giọng kể.

Xuất build/mix.wav: 48 kHz stereo. Nhạc tự né giọng, hạ trước "Trường bị bắt" và khi đọc tội danh.
"""
import os, wave
import numpy as np
from render import K, DUR

ROOT = os.path.dirname(os.path.abspath(__file__))
SR = 48000
N = int(DUR * SR)
rng = np.random.default_rng(7)
BEAT = 60 / 96


def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_ar(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def add(buf, t0, sig, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    buf[i:i + len(sig), 0] += sig * l
    buf[i:i + len(sig), 1] += sig * r


def lowpass(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X /= np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4) / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))


def pad_tone(freqs, dur, bright=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.6, 0.6):
            ff = f * 2 ** (det / 1200 * 10)
            s += np.sin(2 * np.pi * ff * t) + 0.25 * bright * np.sin(4 * np.pi * ff * t) + 0.08 * bright * np.sin(6 * np.pi * ff * t)
    return s / (len(freqs) * 2) * env_ar(len(t), 0.5, 0.7)


def pluck(f, dur=0.9, bright=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 5.5)
    return s * env_ar(len(t), 0.004, 0.05)


CH = {  # hợp âm (MIDI)
    "Am": [57, 60, 64], "F": [53, 57, 60], "C": [52, 55, 60], "G": [55, 59, 62], "Dm": [50, 57, 62], "E": [52, 56, 59],
}


def music():
    buf = np.zeros((N, 2))
    bar = 4 * BEAT
    prog_a = ["Am", "F", "C", "G"]
    prog_b = ["Am", "F", "Dm", "E"]
    t = 0.0
    k = 0
    drop = K["arrest"] - 0.55          # nhạc hạ trước "Trường bị bắt"
    while t < 61.0:
        dark = t >= 33.8
        name = (prog_b if dark else prog_a)[k % 4]
        notes = CH[name]
        in_gap = drop <= t < K["back"] - 0.2
        # pad
        pg = 0.16 if not in_gap else 0.07
        add(buf, t, pad_tone([note(n) for n in notes], bar + 0.6, 0.8), -0.2, pg)
        add(buf, t, pad_tone([note(notes[0] - 12)], bar + 0.6, 0.4), 0.2, pg * 0.9)
        # arpeggio khi không ở đoạn bắt/xử
        for j in range(8):
            tt = t + j * BEAT / 2
            if tt >= 61 or (drop - 0.05 <= tt < K["back"]):
                continue
            if tt > K["end"] + BEAT:   # dừng sau nhịp giữ cuối
                continue
            seq = [0, 1, 2, 1, 0, 2, 1, 2]
            m = notes[seq[j]] + 12 + (12 if j in (2, 5) else 0)
            gain = 0.10 if t < 37.4 else 0.085
            add(buf, tt, pluck(note(m), 0.9, 0.9), -0.4 if j % 2 else 0.4, gain)
        # nhịp trống nhẹ ở đoạn đèo
        if 37.45 <= t < drop:
            for j in range(4):
                tt = t + j * BEAT
                if tt < drop:
                    n = int(0.35 * SR)
                    tk = np.arange(n) / SR
                    kick = np.sin(2 * np.pi * (55 + 90 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 9)
                    add(buf, tt, kick, 0, 0.32)
        t += bar
        k += 1
    # nốt trầm âm u trong đoạn xét xử
    tt = K["trial"]
    add(buf, tt, pad_tone([note(45), note(52)], K["back"] - tt + 0.4, 0.3), 0, 0.12)
    # hợp âm kết: giữ một nhịp sau chữ "xa" rồi tắt
    tend = K["end"]
    hold = pad_tone([note(n) for n in [57, 60, 64, 69]], BEAT + 0.35, 0.6)
    add(buf, tend - 0.05, hold, 0, 0.2)
    # cắt hẳn sau nhịp giữ
    cut = int((tend + BEAT + 0.3) * SR)
    if cut < N:
        fade = int(0.25 * SR)
        buf[cut - fade:cut] *= np.linspace(1, 0, fade)[:, None]
        buf[cut:] = 0
    return buf


def sfx():
    buf = np.zeros((N, 2))
    # tim bay: tiếng "pop" nhỏ
    for i, tt in enumerate(np.arange(0.4, 5.8, 0.62)):
        n = int(0.08 * SR)
        t = np.arange(n) / SR
        f = 900 + (i % 4) * 140
        add(buf, tt, np.sin(2 * np.pi * f * t * (1 + t * 6)) * np.exp(-t * 45), 0.5, 0.05)
    # con dấu
    t0 = K["nick"]
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (60 + 80 * np.exp(-t * 40)) * t) * np.exp(-t * 12)
    thud += lowpass(rng.standard_normal(n), 900) * np.exp(-t * 35) * 0.6
    add(buf, t0, thud, 0, 0.55)
    # điện thoại rung
    for c0 in np.arange(29.04, 33.5, 1.25):
        n = int(0.75 * SR)
        t = np.arange(n) / SR
        bz = np.sign(np.sin(2 * np.pi * 165 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * t))
        bz = lowpass(bz, 1200) * env_ar(n, 0.02, 0.05)
        add(buf, c0, bz, 0.1, 0.07)
    # chìa khóa leng keng
    for t0 in (33.95, K["rent"]):
        for j in range(7):
            n = int(0.35 * SR)
            t = np.arange(n) / SR
            f = rng.uniform(3200, 6200)
            add(buf, t0 + j * 0.045 + rng.uniform(0, 0.02), np.sin(2 * np.pi * f * t) * np.exp(-t * 22), rng.uniform(-0.6, 0.6), 0.05)
    # tiếng vút chuyển cảnh
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    wh = bandpass(rng.standard_normal(n), 400, 3000) * np.sin(np.pi * t / 0.5) ** 2
    add(buf, 37.0, wh, -0.3, 0.12)
    # tiếng máy xe trên đèo, nhỏ dần khi dừng
    t_end = K["stop"] + 1.0
    n = int((t_end - 37.45) * SR)
    t = np.arange(n) / SR
    rum = lowpass(rng.standard_normal(n), 180) * 2.2 + 0.25 * np.sin(2 * np.pi * 48 * t)
    spd = np.clip(1 - (t - (K["stop"] - 0.2 - 37.45)) / 1.2, 0.0, 1.0)
    add(buf, 37.45, rum * (0.3 + 0.7 * spd) * env_ar(n, 0.3, 0.4), 0, 0.1)
    # lật lịch
    for j in range(8):
        n = int(0.09 * SR)
        t = np.arange(n) / SR
        fl = bandpass(rng.standard_normal(n), 1500, 7000) * np.exp(-t * 40)
        add(buf, K["trial"] + 0.12 + j * 0.125, fl, rng.uniform(-0.4, 0.4), 0.09)
    # tiếng trầm khi hiện mức án
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (42 + 30 * np.exp(-t * 6)) * t) * np.exp(-t * 2.5)
    add(buf, K["sentence"], boom, 0, 0.4)
    return buf


def read_mono(path):
    with wave.open(path, "rb") as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        assert w.getframerate() == SR
    out = np.zeros(N)
    out[: min(N, len(a))] = a[:N]
    return out


def main():
    voice = read_mono(os.path.join(ROOT, "voice.wav"))
    mus = music()
    # né giọng: hạ nhạc theo đường bao giọng
    env = np.abs(voice)
    win = int(0.05 * SR)
    env = np.convolve(env, np.ones(win) / win, mode="same")
    rel = int(0.35 * SR)
    sm = np.convolve(env, np.ones(rel) / rel, mode="same")
    duck = 1 - 0.68 * np.clip(sm / (sm.max() * 0.35), 0, 1)
    # hạ thêm khi đọc tội danh và mức án
    t = np.arange(N) / SR
    crime = ((t >= K["sentence"] - 0.9) & (t < K["back"])).astype(float)
    crime = np.convolve(crime, np.ones(int(0.3 * SR)) / int(0.3 * SR), mode="same")
    duck *= 1 - 0.5 * crime
    # hạ hẳn nhạc trước "Trường bị bắt", giữ thấp qua đoạn bắt và xét xử
    drop = K["arrest"] - 0.55
    auto = np.interp(t, [0, drop - 0.35, drop, K["back"] - 0.4, K["back"]], [1, 1, 0.22, 0.22, 1])
    duck *= auto
    mus *= duck[:, None]
    fx = sfx()
    mix = mus + fx + np.stack([voice, voice], axis=1) * 0.95
    mix /= max(1.0, np.abs(mix).max() / 0.97)
    with wave.open(os.path.join(ROOT, "build", "mix.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print("mix ok", mix.shape, "peak", np.abs(mix).max())


if __name__ == "__main__":
    main()
