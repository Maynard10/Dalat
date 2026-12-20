"""Dựng hình: truyện tranh chuyển động nhiều lớp (Cairo) -> khung BGRA -> FFmpeg.

python render.py --stills 2,9,12.6      # xuất ảnh thử vào build/stills/
python render.py --video build/video_noaudio.mp4
"""
import argparse, math, os, random, subprocess, sys
import cairo
from captions import chunks

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H, FPS, DUR = 1080, 1920, 30, 61.0
FONT = "Segoe UI"
HAND = "HAND"  # Segoe UI nghiêng: font viết tay sẵn có không đủ dấu tiếng Việt
INK = (0.11, 0.11, 0.15)
CAPS = chunks()


def T(word_line, idx=0):
    """thời điểm bắt đầu cụm phụ đề thứ idx của câu word_line"""
    c = [c for c in CAPS if c["line"] == word_line]
    return c[idx]["start"]


# mốc theo giọng thật (sync.json qua captions)
K = {
    "advice": T(1, 3),        # "hãy tránh xa ma túy"
    "name": T(2, 1), "born": T(2, 2), "home": T(2, 3),
    "nick": T(3, 2),          # "Trường Con."
    "own_live": T(5, 0),
    "happy": T(7, 2),         # "hạnh phúc to"
    "call": T(9, 0), "pawn": T(10, 2), "rent": T(10, 3),
    "dawn": T(12, 0), "police": T(12, 2), "stop": T(12, 3),
    "arrest": T(13, 0), "seize": T(14, 0),
    "trial": T(15, 0), "court": T(15, 2),
    "sentence": T(16, 1),     # "20 năm tù" — chỉ hiện từ đây
    "crime": T(16, 2),
    "back": T(17, 0),
    "end": CAPS[-1]["end"],
}


# ---------------------------------------------------------------- tiện ích
def hexc(h, a=1.0):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, t):
    return a + (b - a) * t


def ease(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def ease_back(t):
    t = clamp(t)
    s = 1.7
    t -= 1
    return t * t * ((s + 1) * t + s) + 1


def prog(t, a, b):
    return clamp((t - a) / (b - a)) if b > a else float(t >= a)


def src(c, col, a=None):
    if len(col) == 3:
        col = (*col, 1.0)
    c.set_source_rgba(col[0], col[1], col[2], col[3] if a is None else a)


def rrect(c, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    c.close_path()


def heart_path(c, x, y, s):
    c.move_to(x, y + 0.6 * s)
    c.curve_to(x - 1.15 * s, y - 0.1 * s, x - 0.55 * s, y - 1.0 * s, x, y - 0.42 * s)
    c.curve_to(x + 0.55 * s, y - 1.0 * s, x + 1.15 * s, y - 0.1 * s, x, y + 0.6 * s)
    c.close_path()


def heart(c, x, y, s, a=1.0, col="#ff4d6d"):
    heart_path(c, x, y, s)
    src(c, hexc(col), a)
    c.fill_preserve()
    src(c, INK, a * 0.9)
    c.set_line_width(max(2, s * 0.14))
    c.stroke()


def outline(c, w, a=1.0):
    src(c, INK, a)
    c.set_line_width(w)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.stroke()


def fill_ol(c, col, w, a=1.0):
    src(c, hexc(col) if isinstance(col, str) else col, a)
    c.fill_preserve()
    outline(c, w, a)


def set_font(c, size, font=FONT, bold=True):
    slant = cairo.FONT_SLANT_NORMAL
    if font == HAND:
        font, slant = FONT, cairo.FONT_SLANT_ITALIC
    c.select_font_face(font, slant, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size)


def text(c, s, x, y, size, col=(1, 1, 1), a=1.0, font=FONT, bold=True, align="c",
         stroke=0, scol=INK, sa=None, measure=False):
    set_font(c, size, font, bold)
    adv = c.text_extents(s).x_advance
    if measure:
        return adv
    xb = x - adv / 2 if align == "c" else (x - adv if align == "r" else x)
    yb = y + size * 0.36
    c.move_to(xb, yb)
    c.text_path(s)
    if stroke:
        src(c, scol, a if sa is None else sa)
        c.set_line_width(stroke)
        c.set_line_join(cairo.LINE_JOIN_ROUND)
        c.stroke_preserve()
    src(c, col if len(col) == 4 else (*col, 1), a)
    c.fill()
    c.new_path()
    return adv


def lin_grad(c, x0, y0, x1, y1, stops):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for o, col in stops:
        g.add_color_stop_rgba(o, *col)
    return g


def rad_grad(c, x, y, r, stops, r0=0):
    g = cairo.RadialGradient(x, y, r0, x, y, r)
    for o, col in stops:
        g.add_color_stop_rgba(o, *col)
    return g


def glow(c, x, y, r, col, a):
    cc = hexc(col) if isinstance(col, str) else col
    c.set_source(rad_grad(c, x, y, r, [(0, (*cc[:3], a)), (1, (*cc[:3], 0))]))
    c.arc(x, y, r, 0, 2 * math.pi)
    c.fill()


class Cam:
    """camera với thị sai: depth 0 = xa (đứng yên), 1 = mặt phẳng nhân vật, >1 = tiền cảnh"""
    def __init__(self, x=0, y=0, zoom=1.0, shake=(0, 0)):
        self.x, self.y, self.zoom, self.shake = x, y, zoom, shake

    def layer(self, c, depth):
        c.save()
        c.translate(W / 2 + self.shake[0], H / 2 + self.shake[1])
        z = 1 + (self.zoom - 1) * depth
        c.scale(z, z)
        c.translate(-self.x * depth, -self.y * depth)
        return self

    def __enter__(self):
        return self

    def __exit__(self, *a):
        pass


def end(c):
    c.restore()


# ---------------------------------------------------------------- nhân vật
STYLES = {
    "yellow": dict(shirt="#f4c22b", hair="tuft", haircol="#2b2630", pants="#3b4a6b"),
    "grandma": dict(shirt="#8e6cc0", hair="bun", haircol="#c9c4cf", pants="#4a3d5c", glasses=True),
    "teen": dict(shirt="#3fae7a", hair="cap", haircol="#2b2630", capcol="#e2553f", pants="#2f3542"),
    "uncle": dict(shirt="#4b7fd1", hair="flat", haircol="#2b2630", pants="#5a4a3a", mustache=True),
    "girl": dict(shirt="#ef7fa4", hair="pony", haircol="#4a2e2a", pants="#34495e"),
}


def viewer(c, x, y, R, style, t, ex=None, phone=True, glow_a=1.0, seated=True, phone_dx=0.0):
    """Khán giả hư cấu: đầu tròn, thân nhỏ, tay chân nét mảnh. (x, y) = tâm đầu."""
    st = STYLES[style]
    ex = {**dict(brow=0.0, lift=0.0, smile=0.3, look=(0, 0.25), nod=0.0, mouth_o=0.0, blink_seed=0, tilt=0.0), **(ex or {})}
    lw = R * 0.075
    # nhịp thở & chớp mắt
    breathe = math.sin(t * 2.1 + ex["blink_seed"]) * R * 0.015
    blink_t = (t + ex["blink_seed"] * 0.73) % 3.7
    blink = 1 - clamp(1 - abs(blink_t - 0.08) / 0.08) if blink_t < 0.16 else 1.0
    hy = y + ex["nod"] * R * 0.12 + breathe
    # thân
    tx0, ty0 = x, y + R * 0.95
    tw, th = R * 1.15, R * 1.35
    # chân
    hip_y = ty0 + th * 0.95
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for s in (-1, 1):
        if seated:
            c.move_to(x + s * tw * 0.22, hip_y)
            c.line_to(x + s * tw * 0.42, hip_y + R * 0.35)
            c.line_to(x + s * tw * 0.40, hip_y + R * 1.15)
            c.line_to(x + s * tw * 0.40 + s * R * 0.16, hip_y + R * 1.17)
        else:
            c.move_to(x + s * tw * 0.2, hip_y)
            c.line_to(x + s * tw * 0.26, hip_y + R * 1.3)
            c.line_to(x + s * tw * 0.26 + s * R * 0.16, hip_y + R * 1.32)
        src(c, INK)
        c.set_line_width(lw * 1.25)
        c.stroke()
    # quần
    c.move_to(x - tw * 0.46, hip_y - th * 0.18)
    c.line_to(x + tw * 0.46, hip_y - th * 0.18)
    c.line_to(x + tw * 0.40, hip_y + R * 0.18)
    c.line_to(x - tw * 0.40, hip_y + R * 0.18)
    c.close_path()
    fill_ol(c, st["pants"], lw)
    # áo
    c.move_to(x - tw * 0.36, ty0 + breathe)
    c.curve_to(x - tw * 0.58, ty0 + th * 0.4, x - tw * 0.52, ty0 + th * 0.8, x - tw * 0.48, hip_y - th * 0.1)
    c.line_to(x + tw * 0.48, hip_y - th * 0.1)
    c.curve_to(x + tw * 0.52, ty0 + th * 0.8, x + tw * 0.58, ty0 + th * 0.4, x + tw * 0.36, ty0 + breathe)
    c.close_path()
    fill_ol(c, st["shirt"], lw)
    # cổ áo
    c.move_to(x - R * 0.18, ty0 + breathe + 2)
    c.line_to(x, ty0 + R * 0.22 + breathe)
    c.line_to(x + R * 0.18, ty0 + breathe + 2)
    outline(c, lw * 0.7)
    # điện thoại & tay
    px, py = x + phone_dx * R, y + R * 1.62 + breathe
    pw, ph = R * 0.62, R * 0.98
    sh_y = ty0 + R * 0.22 + breathe
    for s in (-1, 1):
        sx = x + s * tw * 0.46
        hx = px + s * pw * 0.42 if phone else x + s * tw * 0.55
        hyy = py + ph * 0.18 if phone else hip_y
        ex_ = sx + s * R * 0.42
        ey_ = (sh_y + hyy) / 2 + R * 0.3
        c.move_to(sx, sh_y)
        c.curve_to(ex_, ey_, ex_, ey_, hx, hyy)
        outline(c, lw * 1.2)
    if phone:
        c.save()
        c.translate(px, py)
        c.rotate(-0.05)
        rrect(c, -pw / 2, -ph / 2, pw, ph, R * 0.09)
        fill_ol(c, "#2c2d3a", lw * 0.8)
        # mặt lưng + camera
        rrect(c, -pw / 2 + R * 0.06, -ph / 2 + R * 0.06, R * 0.2, R * 0.2, R * 0.05)
        src(c, hexc("#4a4c5e"))
        c.fill()
        c.arc(-pw / 2 + R * 0.16, -ph / 2 + R * 0.16, R * 0.045, 0, 2 * math.pi)
        src(c, hexc("#111"))
        c.fill()
        # viền sáng màn hình (màn hình hướng vào người xem)
        rrect(c, -pw / 2, -ph / 2, pw, ph, R * 0.09)
        src(c, hexc("#9fd8ff"), 0.55 * glow_a)
        c.set_line_width(lw * 0.5)
        c.stroke()
        c.restore()
        # bàn tay
        for s in (-1, 1):
            c.arc(px + s * pw * 0.48, py + ph * 0.16, R * 0.1, 0, 2 * math.pi)
            fill_ol(c, "#fbf6ee", lw * 0.7)
    # đầu
    c.save()
    c.translate(x, hy)
    c.rotate(ex["tilt"])
    hair_back(c, st, R, lw)
    c.arc(0, 0, R, 0, 2 * math.pi)
    fill_ol(c, "#fbf6ee", lw)
    if phone and glow_a > 0:
        c.save()
        c.arc(0, 0, R - lw / 2, 0, 2 * math.pi)
        c.clip()
        c.set_source(rad_grad(c, phone_dx * R, R * 1.4, R * 1.5, [(0, (0.55, 0.8, 1, 0.42 * glow_a)), (1, (0.55, 0.8, 1, 0))]))
        c.paint()
        c.restore()
    face(c, R, lw, ex, blink)
    hair_front(c, st, R, lw)
    c.restore()
    return px, py - ph / 2


def hair_back(c, st, R, lw):
    if st["hair"] == "bun":
        c.arc(0, -R * 1.02, R * 0.36, 0, 2 * math.pi)
        fill_ol(c, st["haircol"], lw)
    if st["hair"] == "pony":
        c.move_to(R * 0.75, -R * 0.45)
        c.curve_to(R * 1.5, -R * 0.4, R * 1.45, R * 0.6, R * 1.05, R * 0.9)
        c.curve_to(R * 1.25, R * 0.3, R * 1.1, -R * 0.1, R * 0.7, -R * 0.05)
        c.close_path()
        fill_ol(c, st["haircol"], lw)


def hair_front(c, st, R, lw):
    h = st["hair"]
    if h == "tuft":
        c.move_to(-R * 0.92, -R * 0.35)
        pts = [(-0.85, -0.85), (-0.55, -0.72), (-0.42, -1.18), (-0.15, -0.86), (0.08, -1.25), (0.28, -0.88),
               (0.58, -1.12), (0.62, -0.74), (0.95, -0.78), (0.93, -0.35)]
        for px, py in pts:
            c.line_to(px * R, py * R)
        c.curve_to(R * 0.6, -R * 0.62, -R * 0.6, -R * 0.62, -R * 0.92, -R * 0.35)
        c.close_path()
        fill_ol(c, st["haircol"], lw)
    elif h in ("bun", "flat", "pony"):
        c.arc(0, 0, R, math.pi * 1.08, math.pi * 1.92)
        c.curve_to(R * 0.5, -R * 0.55, -R * 0.5, -R * 0.55, -R * 0.97, -R * 0.24)
        c.close_path()
        fill_ol(c, st["haircol"], lw)
    elif h == "cap":
        c.arc(0, 0, R * 1.02, math.pi * 1.05, math.pi * 1.95)
        c.curve_to(R * 0.5, -R * 0.42, -R * 0.5, -R * 0.42, -R * 1.0, -R * 0.18)
        c.close_path()
        fill_ol(c, st["capcol"], lw)
        # lưỡi trai quay ngược
        c.move_to(R * 0.55, -R * 0.82)
        c.curve_to(R * 1.0, -R * 1.15, R * 1.35, -R * 0.95, R * 1.25, -R * 0.7)
        c.curve_to(R * 1.0, -R * 0.75, R * 0.8, -R * 0.62, R * 0.6, -R * 0.55)
        c.close_path()
        fill_ol(c, st["capcol"], lw)
        c.arc(0, -R * 1.0, R * 0.07, 0, 2 * math.pi)
        fill_ol(c, st["capcol"], lw * 0.6)
    if st.get("glasses"):
        for s in (-1, 1):
            c.arc(s * R * 0.32, -R * 0.02, R * 0.2, 0, 2 * math.pi)
            outline(c, lw * 0.7)
        c.move_to(-R * 0.12, -R * 0.04)
        c.line_to(R * 0.12, -R * 0.04)
        outline(c, lw * 0.6)
    if st.get("mustache"):
        c.move_to(-R * 0.3, R * 0.3)
        c.curve_to(-R * 0.15, R * 0.18, R * 0.15, R * 0.18, R * 0.3, R * 0.3)
        c.curve_to(R * 0.12, R * 0.26, -R * 0.12, R * 0.26, -R * 0.3, R * 0.3)
        c.close_path()
        fill_ol(c, "#2b2630", lw * 0.6)


def face(c, R, lw, ex, blink):
    lx, ly = ex["look"]
    # mắt
    for s in (-1, 1):
        c.save()
        c.translate(s * R * 0.32 + lx * R * 0.08, -R * 0.02 + ly * R * 0.08)
        c.scale(1, max(0.08, blink))
        c.arc(0, 0, R * 0.085, 0, 2 * math.pi)
        c.restore()
        src(c, INK)
        c.fill()
    # lông mày
    for s in (-1, 1):
        base = -R * 0.3 - ex["lift"] * R * 0.1
        inner = base - ex["brow"] * R * 0.13
        outer = base + ex["brow"] * R * 0.03
        c.move_to(s * R * 0.14, inner)
        c.line_to(s * R * 0.5, outer)
        src(c, INK)
        c.set_line_width(lw * 1.5)
        c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.stroke()
    # miệng
    my = R * 0.42
    if ex["mouth_o"] > 0.05:
        c.save()
        c.translate(0, my)
        c.scale(1, 1.25)
        c.arc(0, 0, R * 0.07 * (0.6 + ex["mouth_o"]), 0, 2 * math.pi)
        c.restore()
        fill_ol(c, "#5a2b2b", lw * 0.6)
    else:
        w = R * 0.17
        c.move_to(-w, my)
        c.curve_to(-w / 2, my + ex["smile"] * R * 0.16, w / 2, my + ex["smile"] * R * 0.16, w, my)
        outline(c, lw * 0.9)


def live_badge(c, x, y, s=1.0, a=1.0, t=0.0):
    """Nhãn 'ĐANG XEM' đặt phía trên biểu tượng LIVE: chỉ vai người xem."""
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    set_font(c, 40)
    w1 = c.text_extents("ĐANG XEM").x_advance + 48
    rrect(c, -w1 / 2, -36, w1, 64, 32)
    src(c, (1, 1, 1), a)
    c.fill_preserve()
    outline(c, 5, a)
    # icon con mắt
    text(c, "ĐANG XEM", 0, -4, 40, INK, a)
    # LIVE
    pulse = 0.5 + 0.5 * math.sin(t * 6)
    w2 = 150
    rrect(c, -w2 / 2, 44, w2, 52, 12)
    src(c, hexc("#e8323c"), a)
    c.fill_preserve()
    outline(c, 5, a)
    c.arc(-w2 / 2 + 28, 70, 8, 0, 2 * math.pi)
    src(c, (1, 1, 1), a * (0.5 + 0.5 * pulse))
    c.fill()
    text(c, "LIVE", 12, 68, 32, (1, 1, 1), a)
    c.restore()


def hearts_stream(c, x, y, t, t0, t1, seed=1, rate=3.0, spread=1.0, scale=1.0, a=1.0, cols=("#ff4d6d", "#ff8fab", "#ffb703")):
    rnd = random.Random(seed)
    n = int((t1 - t0) * rate) + 1
    for k in range(n):
        birth = t0 + k / rate + rnd.random() * 0.2
        life = 2.0 + rnd.random() * 0.8
        dx = (120 + rnd.random() * 260) * spread
        sz = (18 + rnd.random() * 16) * scale
        col = cols[rnd.randrange(len(cols))]
        age = t - birth
        if 0 <= age <= life and birth <= t1:
            p = age / life
            hx = x + dx * ease_out(min(1, p * 2.2)) + math.sin(age * 4 + k) * 22 * scale
            hy = y - 420 * scale * ease_out(p) - age * 30
            al = a * (min(1, age / 0.2)) * (1 - p) ** 0.6
            heart(c, hx, hy, sz * (0.6 + 0.4 * min(1, age / 0.25)), al, col)


# ---------------------------------------------------------------- cảnh 1 & 9: khán giả áo vàng
def room(c, cam, t, dark):
    # tường xa
    cam.layer(c, 0.35)
    wall_top = lerp(0.96, 0.32, dark)
    c.set_source(lin_grad(c, 0, -1400, 0, 1400, [(0, (0.22 * wall_top, 0.24 * wall_top, 0.42 * wall_top, 1)),
                                                 (1, (0.36 * wall_top, 0.3 * wall_top, 0.42 * wall_top, 1))]))
    c.rectangle(-1600, -1800, 3200, 3600)
    c.fill()
    # cửa sổ thành phố đêm
    wx, wy, ww, wh = -560, -820, 520, 600
    rrect(c, wx, wy, ww, wh, 18)
    c.set_source(lin_grad(c, 0, wy, 0, wy + wh, [(0, hexc("#0e1636")), (1, hexc("#3a2c5c"))]))
    c.fill_preserve()
    outline(c, 14)
    rnd = random.Random(7)
    c.save()
    rrect(c, wx, wy, ww, wh, 18)
    c.clip()
    for i in range(9):
        bx = wx + i * 62 - 10
        bh = 160 + rnd.random() * 260
        c.rectangle(bx, wy + wh - bh, 56, bh)
        src(c, hexc("#1b1f3e"))
        c.fill()
        for r in range(int(bh // 34)):
            for q in range(2):
                on = rnd.random() < lerp(0.55, 0.2, dark)
                if on:
                    c.rectangle(bx + 8 + q * 24, wy + wh - bh + 12 + r * 34, 14, 16)
                    src(c, hexc("#ffd27a"), 0.85)
                    c.fill()
    c.restore()
    c.move_to(wx + ww / 2, wy)
    c.line_to(wx + ww / 2, wy + wh)
    c.move_to(wx, wy + wh / 2)
    c.line_to(wx + ww, wy + wh / 2)
    outline(c, 10)
    # kệ và cây
    rrect(c, 160, -620, 460, 26, 6)
    fill_ol(c, "#8a5a3c", 8)
    rrect(c, 220, -760, 90, 140, 14)
    fill_ol(c, "#d9644a", 7)
    for k in range(5):
        c.save()
        c.translate(265, -760)
        c.rotate(-0.9 + k * 0.45 + math.sin(t * 1.3 + k) * 0.04)
        c.move_to(0, 0)
        c.curve_to(-30, -70, 30, -120, 0, -150)
        c.curve_to(-10, -100, 30, -60, 0, 0)
        fill_ol(c, "#4caf72", 6)
        c.restore()
    for k in range(3):
        rrect(c, 400 + k * 46, -740, 38, 120, 5)
        fill_ol(c, ["#5c7cfa", "#f59f00", "#e64980"][k], 6)
    end(c)
    # ghế sofa (lớp giữa)
    cam.layer(c, 0.7)
    rrect(c, -900, 180, 1800, 520, 90)
    fill_ol(c, lerp_col("#c4553c", "#5a2a2e", dark), 12)
    for s in (-1, 1):
        rrect(c, s * 760 - 170, 300, 340, 600, 80)
        fill_ol(c, lerp_col("#a8432f", "#4a2226", dark), 12)
    end(c)
    # đèn bàn: tắt khi tối
    cam.layer(c, 0.85)
    if dark < 0.5:
        glow(c, 560, -120, 520, "#ffcf7a", 0.35 * (1 - dark * 2))
    c.move_to(520, 60)
    c.line_to(600, 60)
    c.line_to(560, -120)
    c.close_path()
    fill_ol(c, "#6c4a3a", 8)
    c.move_to(470, -120)
    c.line_to(650, -120)
    c.line_to(600, -250)
    c.line_to(520, -250)
    c.close_path()
    fill_ol(c, lerp_col("#ffe3a3", "#6d6470", dark), 8)
    end(c)


def lerp_col(a, b, t):
    A, B = hexc(a), hexc(b)
    return tuple(lerp(A[i], B[i], t) for i in range(4))


def scene_viewer(c, t, dark=0.0, tl=0.0, ending=False):
    if not ending:
        zoom = lerp(1.32, 1.5, ease(tl / 6))
        cam = Cam(30, lerp(120, 90, ease(tl / 6)), zoom)
    else:
        zoom = lerp(1.28, 1.42, ease(tl / 3.5))
        cam = Cam(30, 115, zoom)
    room(c, cam, t, dark)
    cam.layer(c, 1.0)
    if not ending:
        # đổi nét mặt khi nghe lời khuyên
        p = prog(t, K["advice"] - 0.6, K["advice"] + 0.2)
        nod = math.sin((t - K["advice"]) * 7) * 0.6 * prog(t, K["advice"], K["advice"] + 0.2) * (1 - prog(t, 5.6, 5.95))
        ex = dict(smile=lerp(0.55, 0.1, p), lift=lerp(0.0, 1.0, prog(t, 2.9, 3.4)) * (1 - p * 0.4),
                  brow=lerp(-0.1, 0.55, p), mouth_o=0.6 * prog(t, 3.0, 3.3) * (1 - prog(t, 4.2, 4.5)),
                  nod=nod, look=(0.1, 0.35), blink_seed=0.3)
    else:
        ex = dict(smile=-0.35, brow=0.85, lift=0.2, look=(0, 0.55), nod=0.25, blink_seed=1.1, tilt=-0.06)
    px, py = viewer(c, 40, 0, 230, "yellow", t, ex, glow_a=1.0 if not ending else 1.4)
    if not ending:
        hearts_stream(c, px + 90, py + 40, t, 0.25, 5.8, seed=3, rate=3.2, scale=1.1)
    else:
        # một trái tim cuối cùng rơi xuống, mờ dần
        a = 1 - prog(t, 58.2, 59.6)
        if a > 0:
            p = prog(t, 57.3, 59.6)
            heart(c, px + 330 + math.sin(t * 3) * 20, py - 260 + 300 * ease(p), 30, a * 0.9, "#8a8fa3")
    end(c)
    # tiền cảnh mờ: mép chăn
    cam.layer(c, 1.45)
    c.move_to(-900, 820)
    c.curve_to(-500, 700, -200, 860, 100, 780)
    c.curve_to(400, 700, 700, 840, 900, 760)
    c.line_to(900, 1400)
    c.line_to(-900, 1400)
    c.close_path()
    fill_ol(c, lerp_col("#6fa7c9", "#24324a", dark), 16)
    for k in range(6):
        c.move_to(-760 + k * 300, 860)
        c.curve_to(-700 + k * 300, 940, -640 + k * 300, 980, -600 + k * 300, 1100)
        outline(c, 8, 0.35)
    end(c)
    # bóng tối cảnh cuối
    if dark > 0:
        c.set_source(rad_grad(c, W / 2, H * 0.55, H * 0.75, [(0, (0.02, 0.03, 0.08, 0.25 * dark)), (1, (0.01, 0.01, 0.04, 0.82 * dark))]))
        c.paint()
    # nhãn vai: 'ĐANG XEM' trên LIVE, đặt ngay lần đầu xuất hiện
    if not ending:
        live_badge(c, 250, 420, 1.35, 1.0, t)
        # mũi tên chỉ vào người xem

    else:
        live_badge(c, 250, 420, 1.35, 0.75 * (1 - prog(t, 60.3, 60.9)), t)


# ---------------------------------------------------------------- cảnh 2: bàn gỗ & ghi chép
def wood(c, x, y, w, h, seed=2, base="#a8703f"):
    c.rectangle(x, y, w, h)
    src(c, hexc(base))
    c.fill()
    rnd = random.Random(seed)
    pw = 210
    n = int(w // pw) + 2
    for i in range(n):
        px = x + i * pw
        shade = 0.9 + rnd.random() * 0.18
        bc = hexc(base)
        c.rectangle(px, y, pw, h)
        src(c, (bc[0] * shade, bc[1] * shade, bc[2] * shade, 1))
        c.fill()
        for g in range(5):
            gx = px + 20 + g * 38 + rnd.random() * 10
            c.move_to(gx, y)
            for yy in range(0, int(h), 120):
                c.line_to(gx + math.sin(yy * 0.01 + g + i) * 9, y + yy)
            src(c, (0.35, 0.2, 0.1, 0.22))
            c.set_line_width(3)
            c.stroke()
        c.move_to(px, y)
        c.line_to(px, y + h)
        src(c, (0.25, 0.13, 0.06, 0.8))
        c.set_line_width(6)
        c.stroke()


def scene_notes(c, t):
    tl = t - 5.97
    pan = ease(prog(tl, 0.0, 1.3))
    shake = (0, 0)
    if K["nick"] <= t < K["nick"] + 0.2:
        a = (1 - (t - K["nick"]) / 0.2) * 14
        shake = (math.sin(t * 90) * a, math.cos(t * 77) * a)
    cam = Cam(lerp(-760, 40, pan), lerp(-60, 30, pan), lerp(1.05, 1.16, ease(prog(tl, 1.3, 7.2))), shake)
    cam.layer(c, 1.0)
    wood(c, -2200, -1600, 4400, 3200)
    # cốc trà bốc khói
    mx, my = -880, -160
    c.arc(mx, my, 150, 0, 2 * math.pi)
    fill_ol(c, "#e9edf2", 10)
    c.arc(mx, my, 118, 0, 2 * math.pi)
    fill_ol(c, "#7a4a22", 7)
    c.arc(mx + 165, my, 52, -1.2, 1.2)
    outline(c, 22)
    c.arc(mx + 165, my, 52, -1.2, 1.2)
    src(c, hexc("#e9edf2"))
    c.set_line_width(10)
    c.stroke()
    for k in range(3):
        c.move_to(mx - 40 + k * 40, my - 40)
        for j in range(8):
            c.line_to(mx - 40 + k * 40 + math.sin(t * 3 + j * 0.9 + k) * 14, my - 40 - j * 30)
        src(c, (1, 1, 1), 0.3)
        c.set_line_width(8)
        c.stroke()
    # kính
    for s in (-1, 1):
        c.arc(-560 + s * 70, 380, 58, 0, 2 * math.pi)
        src(c, (0.8, 0.9, 1, 0.25))
        c.fill_preserve()
        outline(c, 9)
    c.move_to(-512, 380)
    c.line_to(-608, 380)
    outline(c, 8)
    # sổ ghi chép
    nx, ny, nw, nh = -300, -560, 700, 920
    c.save()
    c.translate(nx + nw / 2, ny + nh / 2)
    c.rotate(0.03)
    rrect(c, -nw / 2 + 14, -nh / 2 + 18, nw, nh, 14)
    src(c, (0, 0, 0, 0.25))
    c.fill()
    rrect(c, -nw / 2, -nh / 2, nw, nh, 14)
    fill_ol(c, "#fbf6e6", 9)
    for i in range(11):
        y = -nh / 2 + 140 + i * 70
        c.move_to(-nw / 2 + 30, y)
        c.line_to(nw / 2 - 30, y)
        src(c, hexc("#8fb3d9"), 0.55)
        c.set_line_width(3)
        c.stroke()
    c.move_to(-nw / 2 + 90, -nh / 2)
    c.line_to(-nw / 2 + 90, nh / 2)
    src(c, hexc("#e07a7a"), 0.6)
    c.set_line_width(3)
    c.stroke()
    for i in range(7):
        c.arc(-nw / 2 + 120 + i * 80, -nh / 2, 16, math.pi, 0)
        outline(c, 7)
    text(c, "ghi chép của người kể", -nw / 2 + 110, -nh / 2 + 80, 30, (0.35, 0.35, 0.45), 0.8, HAND, False, "l")
    blue = (0.12, 0.2, 0.55)

    def write(s, y, t0, size=62, bold=True, col=blue, dur=0.55):
        p = prog(t, t0, t0 + dur)
        if p <= 0:
            return
        set_font(c, size, HAND, bold)
        wdt = c.text_extents(s).x_advance
        c.save()
        c.rectangle(-nw / 2 + 100, y - size, (wdt + 30) * p, size * 1.6)
        c.clip()
        text(c, s, -nw / 2 + 112, y, size, col, 1, HAND, bold, "l")
        c.restore()

    write("Trịnh Xuân Trường", -nh / 2 + 190, K["name"], 66)
    write("sinh năm 1972", -nh / 2 + 330, K["born"], 56, False)
    write("quê: Nam Định", -nh / 2 + 470, K["home"], 56, False)
    # gạch chân tên
    p = prog(t, K["name"] + 0.5, K["name"] + 0.9)
    if p > 0:
        c.move_to(-nw / 2 + 112, -nh / 2 + 236)
        c.line_to(-nw / 2 + 112 + 560 * p, -nh / 2 + 232)
        src(c, hexc("#f4c22b"), 0.9)
        c.set_line_width(10)
        c.stroke()
    # con dấu mực tự vẽ (không phải dấu chính thức)
    if t >= K["nick"] - 0.2:
        p = prog(t, K["nick"] - 0.2, K["nick"])
        sc = lerp(1.9, 1.0, ease_out(p))
        a = clamp(p * 1.5)
        c.save()
        c.translate(20, 240)
        c.rotate(-0.12)
        c.scale(sc, sc)
        sw, sh = 520, 170
        rrect(c, -sw / 2, -sh / 2, sw, sh, 20)
        src(c, hexc("#d8342c"), a * 0.92)
        c.set_line_width(12)
        c.stroke()
        rrect(c, -sw / 2 + 16, -sh / 2 + 16, sw - 32, sh - 32, 12)
        c.set_line_width(4)
        c.stroke()
        text(c, "TRƯỜNG CON", 0, 12, 82, hexc("#d8342c"), a * 0.92)
        text(c, "biệt danh trên mạng", 0, -54, 22, hexc("#d8342c"), a * 0.85, FONT, True)
        # vệt mực loang
        rnd = random.Random(11)
        for k in range(14):
            c.arc(-sw / 2 + rnd.random() * sw, -sh / 2 + rnd.random() * sh, 3 + rnd.random() * 5, 0, 2 * math.pi)
            src(c, hexc("#d8342c"), a * 0.35)
            c.fill()
        c.restore()
        # cán con dấu nhấc lên
        lift = prog(t, K["nick"] + 0.05, K["nick"] + 0.6)
        if lift < 1:
            c.save()
            c.translate(20 + 160 * ease(lift), 240 - lerp(380, 0, ease_out(p)) - 700 * ease(lift))
            c.rotate(-0.12)
            rrect(c, -280, -60, 560, 60, 12)
            fill_ol(c, "#5b3a29", 9)
            rrect(c, -60, -260, 120, 210, 40)
            fill_ol(c, "#8b5a3c", 9)
            c.arc(0, -290, 80, 0, 2 * math.pi)
            fill_ol(c, "#8b5a3c", 9)
            c.restore()
    c.restore()
    end(c)
    # tiền cảnh: bút chì lướt nhanh hơn
    cam.layer(c, 1.6)
    c.save()
    c.translate(620, 760)
    c.rotate(-0.5)
    rrect(c, -40, -480, 80, 820, 10)
    fill_ol(c, "#f4c22b", 10)
    c.move_to(-40, 340)
    c.line_to(0, 470)
    c.line_to(40, 340)
    c.close_path()
    fill_ol(c, "#f1d6a8", 10)
    c.restore()
    end(c)


# ---------------------------------------------------------------- cảnh 3: nhiều khán giả
def scene_crowd(c, t):
    tl = t - 13.24
    pb = ease(prog(tl, 0, 2.4))
    cam = Cam(lerp(-245, 0, pb), lerp(-120, -80, pb), lerp(3.2, 0.98, pb))
    # trời đêm
    cam.layer(c, 0.1)
    c.set_source(lin_grad(c, 0, -1800, 0, 1800, [(0, hexc("#0b1030")), (0.6, hexc("#2b2156")), (1, hexc("#4a2d5e"))]))
    c.rectangle(-3000, -3000, 6000, 6000)
    c.fill()
    rnd = random.Random(5)
    for k in range(60):
        sx, sy = rnd.uniform(-1200, 1200), rnd.uniform(-1600, 200)
        tw = 0.5 + 0.5 * math.sin(t * 3 + k)
        c.arc(sx, sy, 2 + rnd.random() * 2.5, 0, 2 * math.pi)
        src(c, (1, 1, 0.9), 0.4 + 0.5 * tw)
        c.fill()
    end(c)
    # nhà xa
    cam.layer(c, 0.45)
    for k in range(8):
        bx = -1400 + k * 360
        bh = 700 + (k * 137) % 400
        c.rectangle(bx, 1200 - bh, 300, bh + 800)
        src(c, hexc("#221a3e"))
        c.fill()
    end(c)
    # khối nhà cắt lớp với 4 phòng
    cam.layer(c, 1.0)
    rrect(c, -500, -620, 1000, 1500, 18)
    fill_ol(c, "#e8d9c4", 14)
    rooms = [(-245, -330, "#3a5a8c", "yellow", 0.0), (245, -330, "#7a4d7a", "grandma", 0.4),
             (-245, 420, "#3d6b5a", "teen", 0.9), (245, 420, "#8c5a3a", "uncle", 1.3)]
    phones = []
    for (rx, ry, col, who, ph) in rooms:
        rw, rh = 430, 600
        rrect(c, rx - rw / 2, ry - rh / 2, rw, rh, 12)
        c.set_source(lin_grad(c, 0, ry - rh / 2, 0, ry + rh / 2, [(0, hexc(col)), (1, lerp_col(col, "#101020", 0.5))]))
        c.fill_preserve()
        outline(c, 12)
        c.save()
        rrect(c, rx - rw / 2, ry - rh / 2, rw, rh, 12)
        c.clip()
        # đèn phòng & đồ vật nhỏ riêng
        glow(c, rx - 120, ry - 200, 200, "#ffd27a", 0.25)
        rrect(c, rx - rw / 2, ry + 170, rw, 140, 0)
        src(c, (0, 0, 0, 0.22))
        c.fill()
        R = 72
        ex = dict(smile=0.35 + 0.25 * math.sin(t * 1.7 + ph), brow=0.1 * math.sin(t * 2 + ph),
                  nod=0.4 * math.sin(t * 3.1 + ph * 2), look=(0.2 * math.sin(t + ph), 0.4), blink_seed=ph * 3)
        hx, hy = viewer(c, rx + 10, ry - 120, R, who, t + ph, ex)
        phones.append(cam_xy(cam, hx, hy, 1.0))
        c.restore()
    # mái và dây phơi
    c.move_to(-560, -620)
    c.line_to(0, -800)
    c.line_to(560, -620)
    c.close_path()
    fill_ol(c, "#b5523b", 14)
    end(c)
    # trái tim bay từ mỗi điện thoại về bong bóng LIVE chung
    bx, by = W / 2, 290
    on_air = prog(t, K["own_live"], K["own_live"] + 0.4)
    for i, (px, py) in enumerate(phones):
        rnd = random.Random(20 + i)
        for k in range(10):
            ph0 = (t * 0.45 + k / 10 + rnd.random() * 0.05) % 1.0
            if tl < 1.6:
                continue
            x = lerp(px, bx, ease(ph0)) + math.sin(ph0 * 9 + k) * 30
            y = lerp(py, by, ease(ph0)) - math.sin(ph0 * math.pi) * 120
            heart(c, x, y, 16 + 6 * math.sin(ph0 * math.pi), 0.85 * math.sin(ph0 * math.pi) * prog(tl, 1.6, 2.2))
    # bong bóng LIVE (không có hình người)
    a = prog(tl, 1.4, 2.0)
    if a > 0:
        s = 1 + 0.25 * ease_back(on_air) + 0.04 * math.sin(t * 5)
        c.save()
        c.translate(bx, by)
        c.scale(s, s)
        glow(c, 0, 0, 240, "#ff4d6d", 0.35 * a * (0.6 + 0.6 * on_air))
        rrect(c, -150, -80, 300, 160, 44)
        src(c, hexc("#e8323c"), a)
        c.fill_preserve()
        outline(c, 9, a)
        c.move_to(-30, 80)
        c.line_to(0, 125)
        c.line_to(30, 80)
        src(c, hexc("#e8323c"), a)
        c.fill()
        c.arc(-82, 0, 16, 0, 2 * math.pi)
        src(c, (1, 1, 1), a * (0.6 + 0.4 * math.sin(t * 6)))
        c.fill()
        text(c, "LIVE", 25, -2, 74, (1, 1, 1), a)
        c.restore()
        if on_air > 0:
            # micro: ông tự lên sóng (chỉ biểu tượng)
            c.save()
            c.translate(bx + 220, by - 40)
            c.scale(on_air, on_air)
            rrect(c, -30, -70, 60, 100, 30)
            fill_ol(c, "#f1f3f5", 8)
            c.arc(0, 0, 55, 0.2, math.pi - 0.2)
            outline(c, 8)
            c.move_to(0, 55)
            c.line_to(0, 90)
            outline(c, 8)
            c.restore()
            for k in range(3):
                r = 110 + ((t * 120 + k * 60) % 180)
                c.arc(bx, by, r * 1.3, -0.6, 0.6)
                src(c, (1, 1, 1), 0.5 * (1 - (r - 110) / 180) * on_air)
                c.set_line_width(7)
                c.stroke()


def cam_xy(cam, x, y, depth):
    z = 1 + (cam.zoom - 1) * depth
    return (W / 2 + (x - cam.x * depth) * z, H / 2 + (y - cam.y * depth) * z)


# ---------------------------------------------------------------- cảnh 4a: mâm cơm
def scene_meal(c, t):
    tl = t - 19.47
    down = ease(prog(tl, 0, 1.6))
    push = ease(prog(t, 20.6, K["happy"]))
    cam = Cam(0, lerp(-950, 180, down), lerp(1.0, 1.22, push))
    cam.layer(c, 0.4)
    c.set_source(lin_grad(c, 0, -2000, 0, 1600, [(0, hexc("#5a3a2e")), (1, hexc("#c98b55"))]))
    c.rectangle(-2500, -3000, 5000, 6000)
    c.fill()
    # cửa sổ chiều
    rrect(c, -620, -1500, 520, 640, 16)
    c.set_source(lin_grad(c, 0, -1500, 0, -860, [(0, hexc("#ffb36b")), (1, hexc("#ff7e5f"))]))
    c.fill_preserve()
    outline(c, 12)
    end(c)
    cam.layer(c, 0.75)
    glow(c, 0, -820, 700, "#ffd58a", 0.55)
    c.move_to(0, -1700)
    c.line_to(0, -1000)
    outline(c, 8)
    c.move_to(-160, -820)
    c.curve_to(-140, -1000, 140, -1000, 160, -820)
    c.close_path()
    fill_ol(c, "#e9a23b", 10)
    end(c)
    cam.layer(c, 1.0)
    # bàn
    rrect(c, -1500, -100, 3000, 1800, 0)
    fill_ol(c, "#8a5634", 12)
    # mâm tròn
    c.save()
    c.translate(0, 300)
    c.scale(1, 0.62)
    c.arc(0, 0, 560, 0, 2 * math.pi)
    fill_ol(c, "#b23a2e", 16)
    c.arc(0, 0, 500, 0, 2 * math.pi)
    src(c, hexc("#c94a3a"))
    c.fill()
    c.restore()
    # đĩa rau giữa
    c.save()
    c.translate(0, 270)
    c.scale(1, 0.6)
    c.arc(0, 0, 150, 0, 2 * math.pi)
    fill_ol(c, "#f4f1ea", 10)
    rnd = random.Random(3)
    for k in range(14):
        c.arc(rnd.uniform(-90, 90), rnd.uniform(-70, 70), 30, 0, 2 * math.pi)
        fill_ol(c, "#4caf50", 5)
    c.restore()
    # hai bát cơm
    for s in (-1, 1):
        bx, by = s * 300, 350
        c.save()
        c.translate(bx, by)
        c.move_to(-140, -30)
        c.curve_to(-130, 120, 130, 120, 140, -30)
        c.close_path()
        fill_ol(c, "#f4f7fb", 11)
        c.move_to(-110, 40)
        c.curve_to(-40, 60, 40, 60, 110, 40)
        src(c, hexc("#3b6fd1"))
        c.set_line_width(10)
        c.stroke()
        c.save()
        c.scale(1, 0.35)
        c.arc(0, -90, 140, 0, 2 * math.pi)
        fill_ol(c, "#f4f7fb", 10)
        c.restore()
        c.move_to(-120, -32)
        c.curve_to(-90, -130, 90, -130, 120, -32)
        c.close_path()
        fill_ol(c, "#ffffff", 8)
        rnd = random.Random(9 + s)
        for k in range(16):
            c.save()
            c.translate(rnd.uniform(-90, 90), rnd.uniform(-90, -40))
            c.rotate(rnd.random() * 3)
            c.scale(1, 0.5)
            c.arc(0, 0, 9, 0, 2 * math.pi)
            c.restore()
            src(c, (0.85, 0.85, 0.82, 0.8))
            c.fill()
        # khói
        for k in range(3):
            c.move_to(-50 + k * 50, -120)
            for j in range(10):
                c.line_to(-50 + k * 50 + math.sin(t * 2.6 + j * 0.8 + k * 2 + s) * 18, -120 - j * 34)
            src(c, (1, 1, 1), 0.33)
            c.set_line_width(12)
            c.stroke()
        c.restore()
        # đũa
        c.save()
        c.translate(bx + s * 40, by + 190)
        c.rotate(s * 0.08)
        for d in (-14, 14):
            rrect(c, -230, d - 6, 460, 13, 6)
            fill_ol(c, "#d9a066", 5)
        c.restore()
    end(c)
    # ánh ấm
    c.set_source(rad_grad(c, W / 2, H * 0.55, H * 0.8, [(0, (1, 0.8, 0.5, 0.0)), (1, (0.2, 0.08, 0.02, 0.45))]))
    c.paint()


# ---------------------------------------------------------------- cảnh 4b: phố trọ chiều muộn
def scene_street(c, t):
    tl = t - 25.07
    p = ease(prog(tl, 0, 3.9))
    cam = Cam(lerp(-120, 160, p), lerp(120, 40, p), lerp(1.45, 1.0, ease(prog(tl, 0, 1.6))))
    dusk = prog(tl, 0, 3.9)
    cam.layer(c, 0.05)
    c.set_source(lin_grad(c, 0, -1400, 0, 900, [(0, lerp_col("#f39a5c", "#4a3a78", dusk)), (0.7, lerp_col("#ffc77a", "#e5826a", dusk)), (1, hexc("#ffd9a0"))]))
    c.rectangle(-3000, -3000, 6000, 6000)
    c.fill()
    glow(c, -300, 60, 420, "#fff2c4", 0.75 * (1 - dusk * 0.6))
    c.arc(-300, 60, 90, 0, 2 * math.pi)
    src(c, hexc("#fff1c9"), 1 - dusk * 0.5)
    c.fill()
    end(c)
    cam.layer(c, 0.2)
    rnd = random.Random(4)
    x = -1800
    while x < 1800:
        w = rnd.uniform(120, 260)
        h = rnd.uniform(200, 520)
        c.rectangle(x, 300 - h, w, h + 900)
        src(c, lerp_col("#a26a7a", "#4a3660", dusk))
        c.fill()
        x += w + 10
    end(c)
    cam.layer(c, 0.45)
    for k in range(9):
        tx = -1500 + k * 380
        c.arc(tx, 300, 170, 0, 2 * math.pi)
        src(c, lerp_col("#5f7a4a", "#2f3d36", dusk))
        c.fill()
        c.rectangle(tx - 15, 300, 30, 300)
        c.fill()
    end(c)
    # dãy phòng trọ
    cam.layer(c, 0.75)
    c.rectangle(-1700, 260, 3400, 1500)
    src(c, hexc("#6b6a6e"))
    c.fill()
    for k in range(8):
        ux = -1500 + k * 400
        rrect(c, ux, 0, 380, 560, 6)
        fill_ol(c, ["#f1dcb5", "#e8c9a6", "#f3e3c3"][k % 3], 10)
        # mái tôn
        c.move_to(ux - 20, 10)
        c.line_to(ux + 400, 10)
        c.line_to(ux + 380, -60)
        c.line_to(ux, -60)
        c.close_path()
        fill_ol(c, "#4f7ea0", 9)
        # cửa & cửa sổ
        lit = prog(t, 26.0 + (k * 0.37) % 2.4, 26.3 + (k * 0.37) % 2.4)
        rrect(c, ux + 40, 200, 140, 340, 4)
        fill_ol(c, "#4c6b7f", 8)
        rrect(c, ux + 220, 220, 120, 120, 4)
        c.set_source(lin_grad(c, 0, 220, 0, 340, [(0, lerp_col("#30384a", "#ffd27a", lit)), (1, lerp_col("#30384a", "#ffb347", lit))]))
        c.fill_preserve()
        outline(c, 8)
        if lit > 0:
            glow(c, ux + 280, 280, 200, "#ffcf7a", 0.35 * lit)
            glow(c, ux + 150, 20, 90, "#fff1b8", 0.6 * lit)
        # bóng đèn hiên
        c.arc(ux + 150, 20, 14, 0, 2 * math.pi)
        fill_ol(c, lerp_col("#999999", "#fff4c2", lit), 5)
        # biển số phòng chung chung
        rrect(c, ux + 230, 120, 100, 50, 6)
        fill_ol(c, "#ffffff", 5)
        text(c, f"P.{k + 1}", ux + 280, 143, 26, INK)
    end(c)
    # tiền cảnh: cột điện, dây, xe máy
    cam.layer(c, 1.3)
    for px in (-620, 780):
        rrect(c, px - 22, -1300, 44, 2600, 10)
        fill_ol(c, "#6b5d55", 10)
        rrect(c, px - 120, -1080, 240, 22, 6)
        fill_ol(c, "#6b5d55", 8)
    for k in range(4):
        c.move_to(-1400, -1050 + k * 30)
        c.curve_to(-620, -900 + k * 20, 780, -870 + k * 25, 1500, -1020 + k * 30)
        src(c, INK, 0.9)
        c.set_line_width(5)
        c.stroke()
    # xe máy
    mx, my = 200, 760
    for s in (-1, 1):
        c.arc(mx + s * 190, my + 90, 85, 0, 2 * math.pi)
        fill_ol(c, "#2c2d3a", 12)
        c.arc(mx + s * 190, my + 90, 32, 0, 2 * math.pi)
        fill_ol(c, "#b7bcc7", 8)
    c.move_to(mx - 200, my + 60)
    c.curve_to(mx - 120, my - 60, mx + 40, my - 40, mx + 80, my + 20)
    c.line_to(mx + 200, my - 40)
    c.line_to(mx + 230, my + 70)
    c.line_to(mx - 200, my + 90)
    c.close_path()
    fill_ol(c, "#c0392b", 11)
    rrect(c, mx - 170, my - 70, 220, 48, 22)
    fill_ol(c, "#2c2d3a", 10)
    c.move_to(mx + 190, my - 40)
    c.line_to(mx + 160, my - 190)
    c.line_to(mx + 110, my - 200)
    outline(c, 14)
    end(c)
    # ánh hoàng hôn
    c.set_source(lin_grad(c, 0, 0, 0, H, [(0, (1, 0.5, 0.3, 0.12 * (1 - dusk))), (1, (0.1, 0.05, 0.2, 0.3 * dusk))]))
    c.paint()


# ---------------------------------------------------------------- cảnh 5a: điện thoại rung
def scene_phone(c, t):
    tl = t - 29.04
    cam = Cam(0, lerp(80, 0, ease(prog(tl, 0, 4.8))), lerp(1.12, 1.28, ease(prog(tl, 0, 4.8))))
    cam.layer(c, 1.0)
    wood(c, -2000, -1600, 4000, 3200, seed=6, base="#8f5c35")
    # tấm giấy nhỏ ghi ngày
    pa = ease(prog(tl, 0.4, 0.9))
    c.save()
    c.translate(-60, -500)
    c.rotate(-0.06)
    c.scale(max(pa, 1e-3), max(pa, 1e-3))
    rrect(c, -210, -80, 420, 160, 8)
    fill_ol(c, "#fff3a8", 8)
    text(c, "02.01.2020", 0, -10, 64, (0.12, 0.2, 0.55), 1, HAND, True)
    text(c, "buổi chiều", 0, 52, 34, (0.3, 0.3, 0.4), 1, HAND, False)
    c.restore()
    # nhịp rung
    cyc = tl % 1.25
    buzzing = cyc < 0.75 and tl < 4.5
    jx = math.sin(t * 160) * 9 if buzzing else 0
    jr = math.sin(t * 140) * 0.03 if buzzing else 0
    c.save()
    c.translate(60 + jx, 120)
    c.rotate(0.12 + jr)
    pw, ph = 420, 840
    rrect(c, -pw / 2 + 18, -ph / 2 + 24, pw, ph, 56)
    src(c, (0, 0, 0, 0.3))
    c.fill()
    rrect(c, -pw / 2, -ph / 2, pw, ph, 56)
    fill_ol(c, "#22232e", 12)
    rrect(c, -pw / 2 + 22, -ph / 2 + 22, pw - 44, ph - 44, 40)
    c.set_source(lin_grad(c, 0, -ph / 2, 0, ph / 2, [(0, hexc("#2b3a67")), (1, hexc("#14182e"))]))
    c.fill()
    # màn hình cuộc gọi đến chung chung: chỉ biểu tượng, không tên, không số
    pulse = (tl * 1.4) % 1.0
    for k in range(2):
        r = 70 + ((pulse + k * 0.5) % 1.0) * 140
        c.arc(0, 180, r, 0, 2 * math.pi)
        src(c, hexc("#40c057"), 0.5 * (1 - (r - 70) / 140))
        c.set_line_width(6)
        c.stroke()
    c.arc(0, 180, 70, 0, 2 * math.pi)
    src(c, hexc("#40c057"))
    c.fill()
    # biểu tượng ống nghe
    c.save()
    c.translate(0, 180)
    c.rotate(math.sin(t * 30) * 0.15 if buzzing else 0)
    c.move_to(-34, -18)
    c.curve_to(-30, 30, 10, 44, 34, 30)
    c.line_to(26, 12)
    c.line_to(10, 18)
    c.curve_to(-4, 10, -12, -2, -14, -14)
    c.line_to(-4, -28)
    c.line_to(-20, -40)
    c.close_path()
    src(c, (1, 1, 1))
    c.fill()
    c.restore()
    for k in range(3):
        rrect(c, -120, -260 + k * 60, 240 - k * 60, 22, 11)
        src(c, (1, 1, 1, 0.18))
        c.fill()
    c.restore()
    # vạch rung
    if buzzing:
        for s in (-1, 1):
            for k in range(3):
                c.arc(60 + s * 10, 120, 300 + k * 45, (-0.35 if s > 0 else math.pi - 0.35), (0.35 if s > 0 else math.pi + 0.35))
                src(c, (1, 1, 1), 0.6 - k * 0.15)
                c.set_line_width(8)
                c.stroke()
    end(c)


# ---------------------------------------------------------------- cảnh 5b: chìa khóa & giấy cầm cố
def car_key(c, x, y, rot, col="#2c2d3a", tag=None, tagcol="#ffffff"):
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    c.arc(0, -210, 70, 0, 2 * math.pi)
    outline(c, 14)
    rrect(c, -80, -150, 160, 220, 50)
    fill_ol(c, col, 11)
    for k in range(3):
        c.arc(0, -90 + k * 60, 20, 0, 2 * math.pi)
        fill_ol(c, "#5f6273", 6)
    rrect(c, -22, 70, 44, 200, 8)
    fill_ol(c, "#c9ccd6", 9)
    for k in range(4):
        c.rectangle(22, 110 + k * 36, 18, 18)
        fill_ol(c, "#c9ccd6", 6)
    if tag:
        c.move_to(20, -270)
        c.line_to(60, -420)
        outline(c, 5)
        c.save()
        c.translate(40, -480)
        c.rotate(0.1 - rot)
        rrect(c, -135, -60, 290, 120, 14)
        fill_ol(c, tagcol, 8)
        c.arc(-108, 0, 12, 0, 2 * math.pi)
        fill_ol(c, "#8f5c35", 4)
        text(c, tag, 22, 0, 42, INK, 1, HAND, True)
        c.restore()
    c.restore()


def scene_keys(c, t):
    tl = t - 33.84
    whip = ease(prog(t, 37.05, 37.45))
    cam = Cam(lerp(-60, 120, ease(prog(tl, 0, 3.2))) + whip * 1400, 0, lerp(1.25, 1.12, ease(prog(tl, 0, 3.0))))
    cam.layer(c, 1.0)
    wood(c, -2400, -1600, 5200, 3200, seed=6, base="#8f5c35")
    # giấy ghi chú cầm cố
    c.save()
    c.translate(-140, -420)
    c.rotate(0.06)
    rrect(c, -260, -200, 520, 400, 8)
    fill_ol(c, "#fff3a8", 9)
    text(c, "CẦM CỐ", 0, -90, 96, (0.12, 0.2, 0.55), 1, HAND, True)
    text(c, "(giấy ghi chú)", 0, 10, 34, (0.3, 0.3, 0.4), 1, HAND, False)
    c.move_to(-180, 80)
    c.line_to(180, 80)
    c.move_to(-180, 130)
    c.line_to(100, 130)
    outline(c, 5, 0.5)
    c.restore()
    car_key(c, -130 + math.sin(t * 2) * 4, 360, -0.25 + math.sin(t * 2.4) * 0.03, "#2c2d3a")
    # chìa khóa xe thuê trượt vào
    p = ease_out(prog(t, K["rent"] - 0.1, K["rent"] + 0.45))
    if p > 0:
        car_key(c, lerp(1100, 250, p), 330, lerp(0.6, 0.18, p), "#e2553f", tag="XE THUÊ", tagcol="#ffffff")
    end(c)
    if whip > 0:
        for k in range(26):
            y = (k * 97) % H
            c.rectangle(0, y, W, 6)
            src(c, (1, 1, 1), 0.25 * whip)
            c.fill()


# ---------------------------------------------------------------- cảnh 6: đường đèo
def ridge(x, seed, amp, freq):
    return (math.sin(x * freq + seed) * 0.5 + math.sin(x * freq * 2.3 + seed * 1.7) * 0.3
            + math.sin(x * freq * 5.1 + seed * 0.3) * 0.2) * amp


def scene_road(c, t):
    tl = t - 37.45
    dawn = ease(prog(t, K["dawn"], K["dawn"] + 3.2))
    # tốc độ: chậm dần khi gặp hiệu dừng
    stop_p = prog(t, K["stop"] - 0.2, K["stop"] + 1.1)
    speed = lerp(1.0, 0.0, ease(stop_p))
    # quãng đường tích lũy (xấp xỉ)
    dist = tl * 1.0 if t < K["stop"] - 0.2 else (K["stop"] - 0.2 - 37.45) + 0.55 * (1.1) * ease(stop_p) * 0.9
    curve = math.sin(tl * 0.7) * 0.6
    hz = H * 0.43
    vx = W / 2 + curve * 140
    # trời
    c.set_source(lin_grad(c, 0, 0, 0, hz, [(0, lerp_col("#070b24", "#1c2a5e", dawn)),
                                            (0.75, lerp_col("#141a44", "#6b5b9a", dawn)),
                                            (1, lerp_col("#1d2150", "#f0a27a", dawn))]))
    c.rectangle(0, 0, W, hz + 2)
    c.fill()
    rnd = random.Random(8)
    for k in range(70):
        sx, sy = rnd.uniform(0, W), rnd.uniform(0, hz * 0.8)
        c.arc(sx, sy, 1.5 + rnd.random() * 2, 0, 2 * math.pi)
        src(c, (1, 1, 1), (0.8 - dawn * 0.7) * (0.6 + 0.4 * math.sin(t * 3 + k)))
        c.fill()
    # núi nhiều lớp, mỗi lớp trượt khác tốc độ
    layers = [(0.06, "#1f2350", "#5b5f9a", 300, 0.004, 1.0), (0.15, "#191c3f", "#45487a", 220, 0.006, 2.0),
              (0.32, "#121430", "#2f3160", 170, 0.009, 3.5)]
    for (spd, cn, cd, amp, fq, sd) in layers:
        off = dist * 900 * spd + curve * 300 * spd * 4
        c.move_to(0, H)
        for x in range(0, W + 21, 20):
            y = hz - 40 - amp * 0.6 + ridge(x + off, sd, amp, fq) - (amp * 0.3 if spd > 0.2 else 0)
            c.line_to(x, y)
        c.line_to(W, H)
        c.close_path()
        src(c, lerp_col(cn, cd, dawn))
        c.fill()
    # mặt đường phối cảnh
    c.move_to(vx - 8, hz)
    c.line_to(vx + 8, hz)
    c.line_to(W / 2 + 900, H)
    c.line_to(W / 2 - 900, H)
    c.close_path()
    src(c, lerp_col("#2a2b36", "#3f3f4e", dawn))
    c.fill()
    # sườn đồi hai bên
    for s in (-1, 1):
        c.move_to(vx + s * 8, hz)
        c.line_to(W / 2 + s * 900, H)
        c.line_to(W / 2 + s * 1600, H)
        c.line_to(W / 2 + s * 1600, hz)
        c.close_path()
        src(c, lerp_col("#13261e", "#2e4a37", dawn))
        c.fill()

    def proj(xw, z):
        # z: khoảng cách (1 = gần), xw: lệch ngang (-1..1 = mép đường)
        k = 1.0 / z
        y = hz + (H - hz) * k
        x = vx + (W / 2 - vx) * k + xw * 900 * k
        return x, y, k

    # vạch sơn giữa
    phase = (dist * 6.0) % 1.0
    for i in range(14):
        z0 = 1.0 + (i - phase) * 1.6
        z1 = z0 + 0.7
        if z0 < 0.95:
            continue
        x0, y0, k0 = proj(0, z0)
        x1, y1, k1 = proj(0, z1)
        c.move_to(x0 - 26 * k0, y0)
        c.line_to(x0 + 26 * k0, y0)
        c.line_to(x1 + 26 * k1, y1)
        c.line_to(x1 - 26 * k1, y1)
        c.close_path()
        src(c, (1, 1, 1), 0.85)
        c.fill()
    # mép đường
    for s in (-1, 1):
        c.move_to(*proj(s * 0.92, 60)[:2])
        c.line_to(*proj(s * 0.92, 1.0)[:2])
        src(c, (1, 1, 1), 0.7)
        c.set_line_width(10)
        c.stroke()
    # cột tiêu
    phase2 = (dist * 3.0) % 1.0
    for i in range(12)[::-1]:
        z = 1.0 + (i - phase2) * 2.2
        if z < 0.8:
            continue
        for s in (-1, 1):
            x, y, k = proj(s * 1.12, z)
            h = 260 * k
            rrect(c, x - 16 * k, y - h, 32 * k, h, 6 * k)
            src(c, (0.95, 0.95, 0.95))
            c.fill()
            c.rectangle(x - 16 * k, y - h, 32 * k, h * 0.25)
            src(c, hexc("#e03131"))
            c.fill()
    # đèn xa & biển dừng (hư cấu, không phải hình ảnh thật)
    lp = prog(t, K["police"] - 0.9, K["stop"] + 0.6)
    if lp > 0:
        z = lerp(40, 4.2, ease(lp))
        x, y, k = proj(0.55, z)
        blink = 0.5 + 0.5 * math.sin(t * 14)
        glow(c, x - 40 * k * 4, y - 140 * k, 240 * k * 3 + 30, "#ff4040", 0.55 * blink * clamp(lp * 2))
        glow(c, x + 40 * k * 4, y - 140 * k, 240 * k * 3 + 30, "#4a7bff", 0.55 * (1 - blink) * clamp(lp * 2))
        sx, sy, sk = proj(1.25, z * 0.92)
        hpole = 420 * sk
        c.rectangle(sx - 8 * sk, sy - hpole, 16 * sk, hpole)
        src(c, hexc("#bbbbbb"))
        c.fill()
        r = 120 * sk
        c.save()
        c.translate(sx, sy - hpole)
        c.new_path()
        for j in range(8):
            ang = math.pi / 8 + j * math.pi / 4
            c.line_to(math.cos(ang) * r, math.sin(ang) * r)
        c.close_path()
        src(c, hexc("#d62828"))
        c.fill_preserve()
        src(c, (1, 1, 1))
        c.set_line_width(max(2, 10 * sk))
        c.stroke()
        if r > 30:
            text(c, "DỪNG", 0, -2, r * 0.55, (1, 1, 1))
        c.restore()
    # xe nhìn từ phía sau: kính tối, không thấy người bên trong
    bounce = math.sin(t * 13) * 4 * speed
    cx, cy = W / 2 + curve * 20, H * 0.80 + bounce
    sway = curve * 0.02
    c.save()
    c.translate(cx, cy)
    c.rotate(sway)
    # đèn pha chiếu phía trước
    c.move_to(-170, -170)
    c.line_to(vx - cx - 260, hz - cy + 120)
    c.line_to(vx - cx + 260, hz - cy + 120)
    c.line_to(170, -170)
    c.close_path()
    c.set_source(lin_grad(c, 0, -170, 0, hz - cy, [(0, (1, 0.95, 0.75, 0.25)), (1, (1, 0.95, 0.75, 0))]))
    c.fill()
    c.save()
    c.scale(1, 0.18)
    c.arc(0, 1400, 420, 0, 2 * math.pi)
    src(c, (0, 0, 0, 0.45))
    c.fill()
    c.restore()
    rrect(c, -330, 110, 110, 150, 30)
    fill_ol(c, "#1a1a20", 10)
    rrect(c, 220, 110, 110, 150, 30)
    fill_ol(c, "#1a1a20", 10)
    c.move_to(-360, 160)
    c.line_to(-340, -20)
    c.line_to(340, -20)
    c.line_to(360, 160)
    c.close_path()
    fill_ol(c, "#cfd5de", 12)
    c.move_to(-280, -20)
    c.line_to(-220, -200)
    c.line_to(220, -200)
    c.line_to(280, -20)
    c.close_path()
    fill_ol(c, "#cfd5de", 12)
    c.move_to(-240, -35)
    c.line_to(-195, -180)
    c.line_to(195, -180)
    c.line_to(240, -35)
    c.close_path()
    c.set_source(lin_grad(c, 0, -180, 0, -35, [(0, hexc("#1c2233")), (1, hexc("#0c0f18"))]))
    c.fill_preserve()
    outline(c, 8)
    c.move_to(-150, -160)
    c.line_to(-90, -160)
    c.line_to(-150, -60)
    src(c, (1, 1, 1, 0.12))
    c.fill()
    brake = 0.4 + 0.6 * prog(t, K["stop"] - 0.3, K["stop"])
    for s in (-1, 1):
        rrect(c, s * 260 - 60, 20, 120, 54, 14)
        fill_ol(c, "#ff3b3b", 8)
        glow(c, s * 260, 47, 150, "#ff2d2d", 0.5 * brake)
    rrect(c, -100, 70, 200, 60, 8)
    fill_ol(c, "#f8f9fa", 7)
    c.restore()
    c.set_source(lin_grad(c, 0, H * 0.9, 0, H, [(0, (0, 0, 0, 0)), (1, (0, 0, 0, 0.5))]))
    c.paint()


# ---------------------------------------------------------------- cảnh 7: lịch & tang vật, lật lịch
def calendar(c, x, y, day, month, year, sub=None, a=1.0, s=1.0, rot=0.0):
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(s, s)
    rrect(c, -230, -270, 460, 560, 22)
    src(c, (0, 0, 0, 0.3 * a))
    c.fill()
    rrect(c, -240, -290, 460, 560, 22)
    src(c, (1, 1, 1), a)
    c.fill_preserve()
    outline(c, 10, a)
    c.save()
    rrect(c, -240, -290, 460, 560, 22)
    c.clip()
    c.rectangle(-240, -290, 460, 120)
    src(c, hexc("#d8342c"), a)
    c.fill()
    c.restore()
    text(c, f"THÁNG {month} · {year}", -10, -230, 44, (1, 1, 1), a)
    text(c, day, -10, -10, 230, INK, a)
    if sub:
        text(c, sub, -10, 180, 44, (0.35, 0.35, 0.45), a)
    for k in range(4):
        c.arc(-150 + k * 94, -290, 14, 0, 2 * math.pi)
        fill_ol(c, "#dddddd", 6, a)
    c.restore()


def scene_arrest(c, t):
    tl = t - K["arrest"]
    cam = Cam(lerp(-60, 0, ease(prog(tl, 0, 4))), 0, lerp(1.0, 1.1, ease(prog(tl, 0, 4.8))))
    c.set_source_rgb(0.05, 0.05, 0.08)
    c.paint()
    cam.layer(c, 0.6)
    glow(c, 0, -200, 1000, "#ffd9a0", 0.22)
    end(c)
    cam.layer(c, 1.0)
    rrect(c, -1400, 260, 2800, 1400, 0)
    src(c, hexc("#3a2a22"))
    c.fill()
    flip = prog(t, K["trial"] + 0.1, K["trial"] + 1.1)
    if flip <= 0:
        calendar(c, -160, -230, "03", 1, 2020, "rạng sáng")
    else:
        # lật nhanh các trang lịch tới tháng 8
        months = [1, 2, 3, 4, 5, 6, 7, 8]
        idx = min(7, int(flip * 8))
        day = "24" if idx == 7 else "··"
        calendar(c, -160, -230, day if idx == 7 else "··", months[idx], 2020, "xét xử sơ thẩm" if idx == 7 else None)
        pg = (flip * 8) % 1.0
        if idx < 7:
            # trang cũ bay lên
            prev_day = "03" if idx == 0 else "··"
            calendar(c, -160 + 120 * pg, -230 - 520 * ease(pg), prev_day, months[idx], 2020, None,
                     a=1 - pg, rot=0.35 * pg)
    # tang vật minh họa: gói niêm phong, không mô tả chất bên trong
    pa = ease_out(prog(t, K["seize"], K["seize"] + 0.45))
    if pa > 0 and flip < 0.3:
        c.save()
        c.translate(lerp(700, 150, pa), 420)
        c.rotate(-0.08)
        rrect(c, -170, -130, 340, 260, 30)
        fill_ol(c, "#b08b5e", 10, 1 - flip * 3)
        c.move_to(-170, -20)
        c.line_to(170, -20)
        src(c, hexc("#d9c08a"), 1 - flip * 3)
        c.set_line_width(26)
        c.stroke()
        c.restore()
        c.save()
        c.translate(lerp(700, 150, pa) - 20, 600)
        c.rotate(0.05)
        rrect(c, -210, -50, 420, 100, 10)
        fill_ol(c, "#ffffff", 7, 1 - flip * 3)
        text(c, "gần 1 kg · niêm phong", 0, 0, 34, INK, 1 - flip * 3)
        c.restore()
    end(c)
    # nhãn mốc ngày bắt
    a = prog(tl, 0.1, 0.4) * (1 - prog(t, K["trial"], K["trial"] + 0.3))
    if a > 0:
        rrect(c, 70, 250, 520, 80, 40)
        src(c, hexc("#111"), 0.75 * a)
        c.fill()
        text(c, "03.01.2020 · bị bắt", 330, 290, 42, (1, 1, 1), a)


# ---------------------------------------------------------------- cảnh 8: phòng xử trống & mức án
def scene_court(c, t):
    tl = t - (K["court"] - 0.3)
    cam = Cam(0, lerp(-40, 60, ease(prog(tl, 0, 7.5))), lerp(1.0, 1.25, ease(prog(tl, 0, 7.5))))
    cam.layer(c, 0.5)
    c.set_source(lin_grad(c, 0, -1400, 0, 800, [(0, hexc("#3d2b22")), (1, hexc("#6e4d36"))]))
    c.rectangle(-2000, -2000, 4000, 4000)
    c.fill()
    for k in range(9):
        c.rectangle(-1300 + k * 300, -1400, 14, 1600)
        src(c, (0, 0, 0, 0.18))
        c.fill()
    # cửa sổ cao & vệt sáng
    for s in (-1, 1):
        rrect(c, s * 560 - 110, -1100, 220, 420, 110)
        fill_ol(c, "#f6e7c1", 10)
        c.move_to(s * 560 - 110, -680)
        c.line_to(s * 560 + 110, -680)
        c.line_to(s * 200 + 260, 700)
        c.line_to(s * 200 - 260, 700)
        c.close_path()
        src(c, (1, 0.95, 0.8, 0.08))
        c.fill()
    end(c)
    cam.layer(c, 0.75)
    # bục xét xử trơn (không quốc huy, không biểu tượng thật)
    rrect(c, -760, -420, 1520, 120, 10)
    fill_ol(c, "#7a4f30", 12)
    rrect(c, -720, -300, 1440, 380, 10)
    fill_ol(c, "#8f5e3a", 12)
    for k in range(3):
        x = -420 + k * 420
        rrect(c, x - 90, -680, 180, 280, 40)
        fill_ol(c, "#5b2a2a", 10)
    for k in range(5):
        rrect(c, -660 + k * 280, -260, 240, 300, 8)
        outline(c, 6, 0.35)
    end(c)
    cam.layer(c, 1.0)
    # hàng ghế trống phối cảnh
    for r in range(4):
        y = 260 + r * 230
        w = 1100 + r * 260
        rrect(c, -w / 2, y, w, 70, 12)
        fill_ol(c, "#6b4428", 11)
        rrect(c, -w / 2, y + 70, w, 40, 8)
        fill_ol(c, "#55361f", 10)
        for k in range(6):
            lx = -w / 2 + 40 + k * (w - 80) / 5
            c.rectangle(lx - 10, y + 110, 20, 110)
            fill_ol(c, "#4a2f1c", 6)
    end(c)
    # nhãn ngày xét xử + nguồn
    a = prog(t, K["court"] - 0.2, K["court"] + 0.2)
    if a > 0:
        rrect(c, 70, 250, 640, 80, 40)
        src(c, hexc("#111"), 0.75 * a)
        c.fill()
        text(c, "24.08.2020 · xét xử sơ thẩm", 390, 290, 40, (1, 1, 1), a)
        text(c, "Nguồn: Báo Nghệ An (24/08/2020),", 74, 372, 31, (1, 1, 1), a, FONT, True, "l", stroke=7)
        text(c, "Cổng TTĐT Công an tỉnh Nghệ An (30/08/2020)", 74, 414, 31, (1, 1, 1), a, FONT, True, "l", stroke=7)
    # mức án: chỉ xuất hiện khi lời đọc đến con số
    p = prog(t, K["sentence"], K["sentence"] + 0.25) * (1 - prog(t, 56.95, 57.25))
    if p > 0:
        c.set_source_rgba(0, 0, 0, 0.45 * p)
        c.paint()
        s = lerp(1.35, 1.0, ease_out(p))
        c.save()
        c.translate(500, 760)
        c.scale(s, s)
        rrect(c, -170, -170, 340, 70, 35)
        src(c, (1, 1, 1), p)
        c.fill()
        text(c, "ÁN SƠ THẨM", 0, -135, 40, INK, p)
        text(c, "20 NĂM TÙ", 0, 20, 150, hexc("#ffd43b"), p, FONT, True, "c", stroke=22)
        c.restore()


# ---------------------------------------------------------------- lớp phủ
def overlay_caption(c, t):
    cur = None
    for ch in CAPS:
        if ch["start"] <= t < ch["hold"]:
            cur = ch
    if not cur:
        return
    age = t - cur["start"]
    pop = lerp(0.86, 1.0, ease_back(age / 0.12)) if age < 0.12 else 1.0
    words = cur["words"]
    size = 84
    set_font(c, size)
    sp = c.text_extents(" ").x_advance
    widths = [c.text_extents(w).x_advance for w, _ in words]
    total = sum(widths) + sp * (len(words) - 1)
    maxw = 800
    if total > maxw:
        size = size * maxw / total
        set_font(c, size)
        sp = c.text_extents(" ").x_advance
        widths = [c.text_extents(w).x_advance for w, _ in words]
        total = sum(widths) + sp * (len(words) - 1)
    cx, cy = 500, 1290
    c.save()
    c.translate(cx, cy)
    c.scale(pop, pop)
    x = -total / 2
    pos = []
    for (w, h), wd in zip(words, widths):
        pos.append((w, h, x))
        x += wd + sp
    for w, h, x in pos:  # bóng đổ
        text(c, w, x + 5, 7, size, (0, 0, 0), 0.5, FONT, True, "l", stroke=18, scol=(0, 0, 0, 1), sa=0.5)
    for w, h, x in pos:
        text(c, w, x, 0, size, hexc("#ffd43b") if h else (1, 1, 1), 1, FONT, True, "l", stroke=14)
    c.restore()


def overlay_tag(c, t):
    text(c, "PHIM MINH HỌA", 60, 205, 26, (1, 1, 1), 0.7, FONT, True, "l", stroke=6, sa=0.5)


# ---------------------------------------------------------------- dàn cảnh
SCENES = [
    (0.0, lambda c, t: scene_viewer(c, t, 0.0, t)),
    (5.97, scene_notes),
    (13.24, scene_crowd),
    (19.47, scene_meal),
    (25.07, scene_street),
    (29.04, scene_phone),
    (33.84, scene_keys),
    (37.45, scene_road),
    (K["arrest"] - 0.05, scene_arrest),
    (K["court"] - 0.3, scene_court),
    (57.25, lambda c, t: scene_viewer(c, t, 1.0, t - 57.25, ending=True)),
]
# kiểu chuyển cảnh tại mỗi mốc (thời lượng hòa, kiểu)
TRANS = {5.97: (0.3, "push"), 13.24: (0.22, "fade"), 19.47: (0.25, "fade"), 25.07: (0.3, "fade"),
         29.04: (0.0, "cut"), 33.84: (0.0, "cut"), 37.45: (0.0, "cut"), K["arrest"] - 0.05: (0.0, "cut"),
         K["court"] - 0.3: (0.25, "fade"), 57.25: (0.22, "fade")}


def draw_scene(idx, t):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(surf)
    c.set_source_rgb(0, 0, 0)
    c.paint()
    SCENES[idx][1](c, t)
    return surf


def frame(t):
    idx = max(i for i, (s, _) in enumerate(SCENES) if s <= t + 1e-9)
    surf = draw_scene(idx, t)
    c = cairo.Context(surf)
    # chuyển cảnh: hòa với cảnh trước trong nửa đầu khoảng chuyển
    s0 = SCENES[idx][0]
    d, kind = TRANS.get(s0, (0, "cut"))
    if idx > 0 and d > 0 and t < s0 + d:
        p = (t - s0) / d
        prev = draw_scene(idx - 1, t)
        if kind == "push":
            c.set_source_surface(prev, -W * ease(p), 0)
            c.paint()
        else:
            c.set_source_surface(prev, 0, 0)
            c.paint_with_alpha(1 - ease(p))
    overlay_tag(c, t)
    overlay_caption(c, t)
    # tắt dần cuối phim
    if t > 60.55:
        c.set_source_rgba(0, 0, 0, 0.88 * ease(prog(t, 60.55, 60.95)))
        c.paint()
    return surf


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", default="")
    ap.add_argument("--video", default="")
    ap.add_argument("--ffmpeg", default="ffmpeg")
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--end", type=float, default=DUR)
    a = ap.parse_args()
    if a.stills:
        os.makedirs(os.path.join(ROOT, "build", "stills"), exist_ok=True)
        for s in a.stills.split(","):
            t = float(s)
            frame(t).write_to_png(os.path.join(ROOT, "build", "stills", f"t{t:06.2f}.png"))
            print("still", t)
    if a.video:
        n0, n1 = int(round(a.start * FPS)), int(round(a.end * FPS))
        cmd = [a.ffmpeg, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS),
               "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", a.video]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        for i in range(n0, n1):
            t = i / FPS
            surf = frame(t)
            surf.flush()
            p.stdin.write(bytes(surf.get_data()))
            if i % 60 == 0:
                print(f"frame {i}/{n1}", flush=True)
        p.stdin.close()
        p.wait()


if __name__ == "__main__":
    main()
