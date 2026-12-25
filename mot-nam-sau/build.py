"""Dựng cả phim: python build.py  (--ghep: chỉ ghép lại từ các cảnh đã dựng trong build/)"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT); os.makedirs("build", exist_ok=True); os.makedirs("out", exist_ok=True)
run = lambda *c: subprocess.run(c, check=True)
if "--ghep" not in sys.argv:
    for f in ("tts.py", "audio.py", "render.py"): run(sys.executable, f)
shots = json.load(open("script.json", encoding="utf-8"))["shots"]; sync = {x["id"]: x for x in json.load(open("sync.json"))}
total = sum(s["dur"] for s in shots)
open("build/list.txt", "w").write("".join(f"file 'shot_{s['id']}.mp4'\n" for s in shots))
# phụ đề nằm trên dải đen dưới (cao 138 px), hiện theo đúng giọng đọc trong sync.json
args, fc, last, t0 = [], "[0:v]drawbox=x=0:y=942:w=iw:h=138:color=black:t=fill,hqdn3d=1.2:1:3:3[v0]", "v0", 0
for s in shots:
    if s["id"] in sync:
        k = len(args) // 6; y = sync[s["id"]]; a, b = t0 + y["start"] - .1, min(t0 + y["end"] + .6, t0 + s["dur"])
        im = Image.new("RGBA", (1920, 138)); ImageDraw.Draw(im).text((960, 69), s["text"], font=ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 42), fill=(240, 236, 228), anchor="mm"); im.save(f"build/sub{k}.png")
        args += ["-loop", "1", "-t", f"{b:.3f}", "-i", f"build/sub{k}.png"]
        fc += f";[{k + 2}:v]format=rgba,fade=in:st={a:.3f}:d=0.15:alpha=1,fade=out:st={b - .25:.3f}:d=0.25:alpha=1[s{k}];[{last}][s{k}]overlay=0:942:enable='between(t,{a:.3f},{b:.3f})':eof_action=pass[v{k + 1}]"
        last = f"v{k + 1}"
    t0 += s["dur"]
OUT = "out/Mot_Nam_Sau.mp4"
run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-i", "build/list.txt", "-i", "build/mix.wav", *args, "-filter_complex", fc, "-map", f"[{last}]", "-map", "1:a",
    "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-profile:v", "high", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=14,aresample=48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(total), OUT)
ts = lambda t: f"{int(t // 3600):02d}:{int(t // 60 % 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"
t0, n = 0, 0
with open("out/Mot_Nam_Sau.srt", "w", encoding="utf-8") as f:
    for s in shots:
        if s["id"] in sync:
            n += 1; y = sync[s["id"]]; f.write(f"{n}\n{ts(t0 + y['start'])} --> {ts(t0 + y['end'] + .5)}\n{s['text']}\n\n")
        t0 += s["dur"]
run("ffmpeg", "-v", "error", "-i", OUT, "-f", "null", "-")          # giải mã toàn bộ để chắc file không lỗi
run("ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate:format=duration,size", "-of", "compact", OUT)
