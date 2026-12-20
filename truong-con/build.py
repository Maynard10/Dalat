"""Dựng toàn bộ bằng một lệnh:  python build.py  [--tts] [--fast]

--tts  : thu lại giọng kể bằng Piper (cần models/vi_VN-vais1000-medium.onnx) rồi căn lại mọi thứ.
Mặc định dùng voice.wav + sync.json có sẵn.
Kết quả: out/Truong_Con_Nam_Dinh.mp4 và out/Truong_Con_Nam_Dinh.srt
"""
import argparse, os, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.abspath(__file__))


def find_ffmpeg(name):
    p = shutil.which(name)
    if p:
        return p
    base = os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\WinGet\Packages")
    for d, _, files in os.walk(base):
        if name + ".exe" in files:
            return os.path.join(d, name + ".exe")
    sys.exit(f"Không tìm thấy {name}. Cài FFmpeg (vd: winget install Gyan.FFmpeg).")


def run(cmd):
    print(">", " ".join(map(str, cmd)), flush=True)
    subprocess.run(cmd, check=True, cwd=ROOT)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tts", action="store_true")
    a = ap.parse_args()
    ff, fp = find_ffmpeg("ffmpeg"), find_ffmpeg("ffprobe")
    py = sys.executable
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    if a.tts:
        run([py, "tts.py"])
    run([py, "audio.py"])
    run([py, "render.py", "--video", "build/video_noaudio.mp4", "--ffmpeg", ff])
    out = "out/Truong_Con_Nam_Dinh.mp4"
    run([ff, "-v", "error", "-y", "-i", "build/video_noaudio.mp4", "-i", "build/mix.wav",
         "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
         "-movflags", "+faststart", "-t", "61", out])
    sys.path.insert(0, ROOT)
    from captions import write_srt
    write_srt(os.path.join(ROOT, "out", "Truong_Con_Nam_Dinh.srt"))
    run([fp, "-v", "error", "-show_entries", "stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,sample_rate,channels:format=duration",
         "-of", "default=nw=1", out])
    run([ff, "-v", "error", "-i", out, "-f", "null", "-"])
    print("XONG:", out)


if __name__ == "__main__":
    main()
