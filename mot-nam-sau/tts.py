"""Thu lời dẫn bằng Piper chạy trên máy (vi_VN-vais1000-medium, dữ liệu CC BY 4.0). Xuất voice.wav (48 kHz) và sync.json."""
import io, json, os, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig
ROOT = os.path.dirname(os.path.abspath(__file__)); SR = 48000
SHOTS = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))["shots"]
v = PiperVoice.load(os.path.join(ROOT, "..", "truong-con", "models", "vi_VN-vais1000-medium.onnx"))
cfg = SynthesisConfig(length_scale=1.36, noise_scale=0.5, noise_w_scale=0.4)
out = np.zeros(int(sum(s["dur"] for s in SHOTS) * SR)); t0 = 0; sync = []
for s in SHOTS:
    if s["say"]:
        b = io.BytesIO()
        with wave.open(b, "wb") as w:
            v.synthesize_wav(s["say"], w, syn_config=cfg)
        b.seek(0)
        with wave.open(b) as r:
            sr = r.getframerate(); a = np.frombuffer(r.readframes(r.getnframes()), np.int16) / 32768
        i = np.flatnonzero(np.abs(a) > .008); a = a[max(0, i[0] - 600): i[-1] + 2500]
        # nâng mẫu bằng FFT (không sinh tạp âm gập phổ như nội suy tuyến tính)
        n = int(len(a) * SR / sr); X = np.fft.rfft(a); Y = np.zeros(n // 2 + 1, complex); k = min(len(X), len(Y)); Y[:k] = X[:k]
        a = np.fft.irfft(Y, n) * n / len(a)
        a *= 0.11 / np.sqrt(np.mean(a[np.abs(a) > .01] ** 2))
        p = int((t0 + s["vo_at"]) * SR); out[p:p + n] += a
        e = s["vo_at"] + n / SR; sync.append(dict(id=s["id"], start=s["vo_at"], end=round(e, 3)))
        print(f'{s["id"]:8} {s["vo_at"]:.1f}-{e:.2f} / {s["dur"]}', "TRÀN" if e > s["dur"] - .3 else "")
    t0 += s["dur"]
with wave.open(os.path.join(ROOT, "voice.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump(sync, open(os.path.join(ROOT, "sync.json"), "w"), indent=1)
