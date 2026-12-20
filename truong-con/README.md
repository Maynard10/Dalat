# Trường Con Nam Định và lời khuyên trên livestream: YouTube Short (61 s)

Truyện tranh chuyển động, vẽ vector nhiều lớp. Giọng kể tiếng Việt tổng hợp, phụ đề ghi thẳng vào hình, kèm file .srt.

## Bàn giao

| File | Nội dung |
|------|----------|
| `out/Truong_Con_Nam_Dinh.mp4` | 1080×1920, 30 fps, H.264 High yuv420p, AAC stereo 48 kHz, faststart, 61,0 s, khoảng -14 LUFS |
| `out/Truong_Con_Nam_Dinh.srt` | Phụ đề theo câu |
| `TIEU_DE_MO_TA.txt` | Tiêu đề và mô tả: ghi rõ phim minh họa, nguồn báo chí, ghi công giọng đọc |
| `NGUON_VA_GHI_CHU.md` | Đối chiếu từng câu với nguồn, các điểm nguồn ghi khác nhau, hạn chế đã biết |

## Mã dựng (sửa được)

| File | Vai trò |
|------|---------|
| `script.json` | Lời kể: `text` (phụ đề), `say` (chữ đưa vào máy đọc, số viết thành chữ), `cap` (chia cụm phụ đề, `*...*` = tô vàng), khung thời gian |
| `tts.py` | Thu giọng bằng Piper, căn từng câu vào khung, xuất `voice.wav` và `sync.json` |
| `sync.json` | Thời điểm thật của từng câu. Mọi cảnh, cụm phụ đề và hiệu ứng đều bám theo file này |
| `captions.py` | Chia cụm phụ đề, xuất .srt |
| `render.py` | Toàn bộ cảnh, nhân vật, camera thị sai, chuyển cảnh, phụ đề (Cairo) |
| `audio.py` | Nhạc nền và hiệu ứng tự tổng hợp, né giọng, hạ nhạc trước câu bắt và khi đọc tội danh |
| `build.py` | Chạy cả quy trình và kiểm tra bằng ffprobe và giải mã toàn bộ |

## Chạy lại

```powershell
pip install pycairo numpy piper-tts
```

```powershell
python build.py
```

Thêm `--tts` để thu lại giọng: cần file `models/vi_VN-vais1000-medium.onnx` và `.onnx.json`, tải từ `huggingface.co/rhasspy/piper-voices`, thư mục `vi/vi_VN/vais1000/medium`.
Cần FFmpeg (`winget install Gyan.FFmpeg`). Bản xuất mất khoảng 10–15 phút trên máy này.

Xem thử vài khung hình:

```powershell
python render.py --stills 2,12.6,54.3
```

## Thay giọng đọc

Giọng Piper hiện tại đọc chưa thật rõ một số tên riêng (xem `NGUON_VA_GHI_CHU.md`). Có hai cách thay:

1. Thu giọng người thật, hoặc dùng giọng tổng hợp có giấy phép thương mại. Lưu thành `voice.wav` (48 kHz, mono, 16-bit), đọc mỗi câu bắt đầu đúng mốc `start` trong `script.json`. Sau đó sửa `sync.json` cho khớp (`start` và `end` thật của từng câu), rồi chạy `python build.py`.
2. Sửa `tts.py` để gọi bộ tổng hợp khác. Cảnh, phụ đề và nhạc sẽ tự căn lại theo `sync.json` mới.

## Nguyên tắc nội dung đã áp dụng

- Chỉ hoạt họa khán giả hư cấu, đồ vật và không gian. Không vẽ, không giả giọng, không dựng lời nói mới của người thật.
- Người áo vàng là khán giả, có nhãn "ĐANG XEM" phía trên biểu tượng LIVE ngay khung đầu.
- Điện thoại reo không có tên người gọi hay nội dung tin nhắn. Không có hình người đang gọi điện.
- Không có giấy tờ, con dấu, quốc huy hay phát ngôn giả của cơ quan chức năng. "TRƯỜNG CON" là dấu mực tự vẽ, ghi rõ "biệt danh trên mạng".
- Tang vật chỉ là một gói niêm phong. Không có cảnh liên quan ma túy mang tính phô trương.
- "20 NĂM TÙ" chỉ hiện khi lời đọc tới con số, luôn kèm nhãn "ÁN SƠ THẨM". Ngày bắt (03.01.2020) và ngày xử (24.08.2020) hiện ở hai cảnh riêng.
- Không có màn hình kêu gọi đăng ký hay quảng cáo. Không tự đăng lên mạng.
