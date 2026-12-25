# Một năm sau

Phim ngắn 89,5 giây, 1920×1080 (khung 2.39:1), 24 fps. Một người kể lại 12 tháng AI tăng tốc, từ tháng 12/2026 tới tháng 12/2027, và câu hỏi duy nhất nó để lại cho người ấy tự trả lời.

Phim hư cấu, các mốc trong phim không phải dự báo. Không dùng ảnh, nhạc hay video có sẵn: hình dựng bằng shader raymarching, nhạc và hiệu ứng tổng hợp bằng numpy. Giọng đọc: Piper `vi_VN-vais1000-medium` (dữ liệu VAIS-1000, CC BY 4.0).

- `out/Mot_Nam_Sau.mp4`: phim, phụ đề ghi sẵn vào hình. `out/Mot_Nam_Sau.srt`: phụ đề rời.
- `script.json`: lời dẫn, nhãn tháng, thời lượng từng cảnh. `shaders/`: mỗi cảnh một file.
- `tts.py`, `audio.py`, `render.py`, `build.py`: giọng, âm thanh, hình, ghép phim.

```powershell
pip install moderngl numpy pillow piper-tts
```

```powershell
python build.py
```

Chỉ dựng lại một cảnh: `python render.py --shots city`, rồi `python build.py --ghep`. Cần FFmpeg, card đồ họa hỗ trợ OpenGL 3.3 và model giọng trong `../truong-con/models`.
