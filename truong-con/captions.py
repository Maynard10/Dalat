"""Chia lời kể thành cụm phụ đề ngắn theo nhịp giọng trong sync.json và xuất file .srt."""
import json, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))

# số âm tiết khi đọc các token viết bằng số / ghép
SYL = {"1972": 9, "2020": 6, "2020,": 6, "24": 3, "20": 2, "2": 1, "1": 1, "8": 1, "ki-lô-gam": 3}


def syl(tok):
    t = tok.strip(",.“”\"")
    return SYL.get(t, max(1, len(t.split("-"))))

def load():
    lines = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))["lines"]
    sync = json.load(open(os.path.join(ROOT, "sync.json"), encoding="utf-8"))
    return lines, sync

def chunks():
    """Cụm phụ đề lấy từ trường 'cap' (| tách cụm, *...* tô vàng); thời gian chia theo số âm tiết đọc."""
    lines, sync = load()
    out = []
    for i, (ln, sy) in enumerate(zip(lines, sync)):
        groups = []
        for part in ln["cap"].split("|"):
            words, hl = [], False
            for tok in part.split():
                starts, ends = tok.startswith("*"), tok.endswith("*")
                if starts: hl = True
                words.append((tok.strip("*"), hl))
                if ends: hl = False
            groups.append(words)
        weights = []
        for g in groups:
            wsum = sum(syl(t) + (0.7 if t.endswith(",") else 0) for t, _ in g)
            weights.append(wsum)
        t0, t1 = sy["start"], sy["end"]
        k = (t1 - t0) / sum(weights)
        acc = t0
        for g, wgt in zip(groups, weights):
            out.append({"line": i, "start": round(acc, 3), "end": round(acc + wgt * k, 3), "words": g})
            acc += wgt * k
    for a, b in zip(out, out[1:]):
        a["hold"] = round(min(b["start"], a["end"] + 0.35), 3)
    out[-1]["hold"] = round(out[-1]["end"] + 0.45, 3)
    return out

def fmt(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"

def wrap(text, n=34):
    if len(text) <= n:
        return text
    words, best = text.split(), None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        sc = max(len(a), len(b))
        if best is None or sc < best[0]:
            best = (sc, a + "\n" + b)
    return best[1]

def write_srt(path):
    lines, sync = load()
    with open(path, "w", encoding="utf-8") as f:
        n = 0
        for i, (ln, sy) in enumerate(zip(lines, sync)):
            end = min(sy["end"] + 0.3, sync[i + 1]["start"] if i + 1 < len(sync) else sy["end"] + 0.5)
            n += 1
            f.write(f"{n}\n{fmt(sy['start'])} --> {fmt(end)}\n{wrap(ln['text'])}\n\n")

def find_time(line_idx, word):
    for c in chunks():
        if c["line"] == line_idx and any(w == word for w, _ in c["words"]):
            return c["start"]
    raise KeyError(word)

if __name__ == "__main__":
    for c in chunks():
        print(f"{c['start']:6.2f}-{c['hold']:6.2f}  " + " ".join(("*" + w + "*") if h else w for w, h in c["words"]))
