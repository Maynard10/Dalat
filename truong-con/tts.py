"""Thu giọng kể bằng Piper (vi_VN-vais1000-medium, dữ liệu CC BY 4.0) và căn từng câu vào khung thời gian.

Xuất: voice.wav (48 kHz mono) và sync.json (thời điểm thật của từng câu).
Chạy: python tts.py
"""
import json, wave, io, os
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(ROOT, "models", "vi_VN-vais1000-medium.onnx")
SR_OUT = 48000
TOTAL = 61.0

def synth(voice, text, length_scale):
    buf = io.BytesIO()
    cfg = SynthesisConfig(length_scale=length_scale, noise_scale=0.5, noise_w_scale=0.4)
    with wave.open(buf, "wb") as w:
        voice.synthesize_wav(text, w, syn_config=cfg)
    buf.seek(0)
    with wave.open(buf, "rb") as r:
        sr = r.getframerate()
        a = np.frombuffer(r.readframes(r.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    # cắt khoảng lặng đầu/cuối (giữ 30 ms để không mất âm cuối)
    env = np.abs(a) > 0.008
    idx = np.flatnonzero(env)
    if len(idx):
        pad = int(0.03 * sr)
        a = a[max(0, idx[0] - pad): min(len(a), idx[-1] + pad * 3)]
    # resample tuyến tính lên 48 kHz
    n = int(len(a) * SR_OUT / sr)
    a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a)
    return a

def main():
    voice = PiperVoice.load(MODEL)
    lines = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))["lines"]
    out = np.zeros(int(TOTAL * SR_OUT), dtype=np.float32)
    sync = []
    for i, ln in enumerate(lines):
        slot = ln["end"] - ln["start"]
        target = slot - (0.55 if ln.get("pause_after") else 0.18)
        ls = 1.0
        a = synth(voice, ln["say"], ls)
        dur = len(a) / SR_OUT
        # căn tốc độ: nhanh lên nếu tràn khung, chậm lại nhẹ nếu quá ngắn
        if dur > target or dur < target * 0.82:
            ls = float(np.clip(ls * target / dur * (1.0 if dur > target else 0.93), 0.72, 1.15))
            a = synth(voice, ln["say"], ls)
            dur = len(a) / SR_OUT
        if dur > target:  # lần cuối
            ls = max(0.65, ls * target / dur)
            a = synth(voice, ln["say"], ls)
            dur = len(a) / SR_OUT
        s = int(ln["start"] * SR_OUT)
        out[s:s + len(a)] += a[: len(out) - s]
        sync.append({"i": i, "start": round(ln["start"], 3), "end": round(ln["start"] + dur, 3),
                     "slot_end": ln["end"], "length_scale": round(ls, 3), "text": ln["text"]})
        print(f"{i:2d} {ln['start']:6.2f}-{ln['start']+dur:6.2f} (slot {ln['end']:6.2f}) ls={ls:.2f}  {ln['text']}")
    # chuẩn hoá đỉnh -1 dBFS
    out *= 0.89 / max(1e-6, np.abs(out).max())
    os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
    with wave.open(os.path.join(ROOT, "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR_OUT)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    json.dump(sync, open(os.path.join(ROOT, "sync.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main()
