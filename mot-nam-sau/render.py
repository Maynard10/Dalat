"""Dựng hình phim "Một năm sau": raymarching bằng shader trên GPU -> bloom, chỉnh màu -> FFmpeg.

python render.py --stills room:5,city:3        # ảnh thử vào build/stills
python render.py                               # mọi cảnh -> build/shot_*.mp4
python render.py --shots city,home             # chỉ dựng lại vài cảnh
"""
import argparse, json, math, os, subprocess, time
import moderngl
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1920, 1080, 24
PH = 804                      # khung hình 2.39:1, phần còn lại là dải đen (chỗ đặt phụ đề)
BAR = (H - PH) // 2
SPEC = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
SHOTS = SPEC["shots"]
_t = 0.0
for s in SHOTS:
    s["t0"] = _t
    _t += s["dur"]
TOTAL = _t

# độ phơi sáng, độ mạnh bloom, bóng đổ màu, vùng sáng màu
GRADE = {
    "room": (1.5, .10, (.96, 1.0, 1.06), (1.04, 1.0, .95)), "coffee": (.95, .09, (1.0, .98, .98), (1.05, 1.0, .93)),
    "city": (1.35, .13, (.94, 1.0, 1.08), (1.03, 1.0, .97)), "helix": (1.3, .14, (1, 1, 1), (1, 1, 1)),
    "office": (1.15, .09, (.95, 1.01, 1.04), (.99, 1.01, 1.0)), "sphere": (1.4, .13, (.94, 1.0, 1.07), (1.02, 1, .98)),
    "phone": (1.35, .10, (.97, 1.0, 1.05), (1.04, 1.0, .95)), "home": (1.45, .12, (.96, .99, 1.07), (1.06, 1.0, .92)),
    "dinner": (1.0, .10, (1.0, .98, .97), (1.05, 1.0, .92)), "title": (1.0, .14, (1, 1, 1), (1, 1, 1)),
}
# fade vào / ra (giây)
FADE = {"room": (1.8, 0), "office": (0, .7), "sphere": (.5, .8), "phone": (.6, .4), "home": (.7, .3), "dinner": (.6, 1.1)}
SAMPLES = {"title": 6, "city": 14, "home": 16}
F = "C:/Windows/Fonts/"


def font(name, size):
    return ImageFont.truetype(F + name, size)


# ------------------------------------------------------------ màn hình điện thoại
MSG, REPLY = "Tối nay con về ăn cơm không?", "Dạ, con về."
T_BUZZ, T_SUG, T_SUGOUT, T_TYPE, T_TYPEEND, T_SEND = 1.2, 3.4, 5.0, 8.0, 10.1, 10.8
KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]


def key_xy(ch):
    base = {"ạ": "a", "ề": "e"}.get(ch.lower(), ch.lower())
    for r, row in enumerate(KEYS):
        if base in row:
            i = row.index(base)
            return 350 + (i - (len(row) - 1) / 2) * 68, 1105 + r * 98
    return (350, 1400) if ch == " " else (560, 1400)


def typed(t):
    return REPLY[: int(np.clip((t - T_TYPE) / (T_TYPEEND - T_TYPE), 0, 1) * len(REPLY) + 1e-6)] if t >= T_TYPE else ""


_cache = {}


def phone_tex(t):
    txt = typed(t)
    sug = 0.0 if t < T_SUG else min(1, (t - T_SUG) / .4) * max(0, min(1, 1 - (t - T_SUGOUT) / .8))
    sent = t >= T_SEND
    pop = min(1.0, max(0.0, (t - T_SEND) / .25))
    caret = (t >= 7.2 and not sent and int(t * 2) % 2 == 0)
    k = (txt, round(sug, 2), sent, round(pop, 2), caret)
    if k in _cache:
        return _cache[k]
    im = Image.new("RGB", (700, 1460), (26, 24, 30))
    d = ImageDraw.Draw(im, "RGBA")
    d.rectangle((0, 0, 700, 190), fill=(38, 35, 42))
    d.text((60, 38), "18:02", font=font("seguisb.ttf", 32), fill=(235, 230, 225))
    d.ellipse((50, 96, 122, 168), fill=(196, 104, 74))
    d.text((86, 131), "M", font=font("seguisb.ttf", 40), fill=(255, 245, 235), anchor="mm")
    d.text((146, 131), "Mẹ", font=font("segoeuib.ttf", 44), fill=(255, 248, 240), anchor="lm")
    f = font("segoeui.ttf", 50)
    d.rounded_rectangle((40, 250, 590, 430), 44, fill=(70, 62, 66))
    d.text((80, 268), "Tối nay con về", font=f, fill=(255, 246, 236))
    d.text((80, 334), "ăn cơm không?", font=f, fill=(255, 246, 236))
    if sent:
        y = 480 + int((1 - pop) * 60)
        w = d.textlength(REPLY, font=f)
        d.rounded_rectangle((660 - w - 80, y, 660, y + 108), 44, fill=(214, 122, 66, int(255 * pop)))
        d.text((620 - w, y + 18), REPLY, font=f, fill=(255, 250, 244, int(255 * pop)))
    if sug > 0:
        a = int(255 * sug)
        d.rounded_rectangle((60, 800, 640, 905), 50, outline=(120, 215, 240, a), width=3, fill=(40, 80, 95, a // 2))
        d.text((350, 852), "AI đang gợi ý trả lời…", font=font("segoeui.ttf", 40), fill=(170, 232, 250, a), anchor="mm")
    d.rounded_rectangle((36, 940, 664, 1030), 45, fill=(52, 48, 56))
    if not sent and txt:
        d.text((72, 984), txt, font=font("segoeui.ttf", 44), fill=(255, 248, 240), anchor="lm")
    elif not caret:
        d.text((72, 984), "Nhắn tin", font=font("segoeui.ttf", 40), fill=(130, 124, 132), anchor="lm")
    if caret:
        x = 72 + (d.textlength(txt, font=font("segoeui.ttf", 44)) if txt else 0) + 4
        d.rectangle((x, 960, x + 4, 1010), fill=(255, 180, 110))
    for r, row in enumerate(KEYS):
        for i, ch in enumerate(row):
            x, y = 350 + (i - (len(row) - 1) / 2) * 68, 1105 + r * 98
            d.rounded_rectangle((x - 30, y - 42, x + 30, y + 42), 10, fill=(66, 62, 70))
            d.text((x, y), ch, font=font("segoeui.ttf", 36), fill=(225, 220, 218), anchor="mm")
    d.rounded_rectangle((180, 1360, 500, 1436), 10, fill=(66, 62, 70))
    d.rounded_rectangle((530, 1360, 664, 1436), 10, fill=(214, 122, 66))
    d.text((597, 1396), "Gửi", font=font("seguisb.ttf", 34), fill=(255, 250, 244), anchor="mm")
    _cache[k] = im
    return im


def tex_to_world(x, y):
    """toạ độ trên màn hình -> mặt bàn (khớp phép xoay trong phone.glsl)"""
    qx, qz = (x / 700 * 2 - 1) * .70, (1 - y / 1460 * 2) * 1.46
    c, s = math.cos(.09), math.sin(.09)
    # GLSL: q = v * M với M = mat2(c,-s,s,c) => nghịch đảo
    return qx * c + qz * s, -qx * s + qz * c


def finger(t):
    if t < 7.1 or t > 12.2:
        return (0, 0, 0, 0)
    step = (T_TYPEEND - T_TYPE) / len(REPLY)
    pts = [(7.1, (900, 2300), .9), (7.85, key_xy("d"), .25)]
    for i, ch in enumerate(REPLY):
        pts.append((T_TYPE + (i + 1) * step, key_xy(ch), 0.0))
    pts += [(T_SEND, (597, 1400), 0.0), (T_SEND + .3, (640, 1500), .25), (12.2, (900, 2400), .9)]
    for (ta, a, ha), (tb, b, hb) in zip(pts, pts[1:]):
        if ta <= t <= tb:
            u = (t - ta) / (tb - ta)
            e = u * u * (3 - 2 * u)
            hop = .10 * math.sin(math.pi * u)
            x, z = tex_to_world(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e)
            return (x, z, ha + (hb - ha) * e + hop, 1)
    return (0, 0, 0, 0)


# ------------------------------------------------------------ GPU
VS = "#version 330\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}"
BLUR = """#version 330
uniform sampler2D t;uniform vec2 d;uniform vec2 r;uniform float thr;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/r;vec3 c=vec3(0);float w=0.;for(int i=-12;i<=12;i++){float g=exp(-float(i*i)/50.);c+=min(texture(t,u+d*float(i)).rgb,vec3(14.))*g;w+=g;}o=vec4(c/w,1);}"""
POST = """#version 330
uniform sampler2D a;uniform sampler2D b1;uniform sampler2D b2;uniform sampler2D b3;uniform vec2 r;uniform float n;uniform float ex;uniform float bl;uniform vec3 sh;uniform vec3 hi;uniform float fade;uniform float fr;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/r;vec2 c=u-.5;vec2 ca=c*dot(c,c)*.0035;
 vec3 x=vec3(texture(a,u+ca).r,texture(a,u).g,texture(a,u-ca).b)/n;
 vec3 b=(texture(b1,u).rgb*.5+texture(b2,u).rgb*.32+texture(b3,u).rgb*.18)/n; x=mix(x,b,bl)+b*bl*.6;
 x*=ex*(1.-.55*dot(c*vec2(1.25,1.),c*vec2(1.25,1.))*1.6)*fade; x=aces(x*.8); x=pow(x,vec3(1./2.2));
 float l=dot(x,vec3(.3,.6,.1)); x*=mix(sh,hi,smoothstep(.1,.7,l));
 float g=(h(gl_FragCoord.xy+fr*17.3)+h(gl_FragCoord.xy*1.3+fr*9.1)-1.)*.028*(1.-.6*l); o=vec4(clamp(x+g*step(.0001,fade),0.,1.),1);}"""


class GPU:
    def __init__(self):
        c = self.c = moderngl.create_standalone_context()
        self.vbo = c.buffer(np.array([-1, -1, 3, -1, -1, 3], "f4").tobytes())
        self.acc_t = c.texture((W, PH), 4, dtype="f4")
        self.acc = c.framebuffer([self.acc_t])
        self.lv = []
        for k in (4, 8, 16):
            sz = (W // k, PH // k)
            ts = [c.texture(sz, 4, dtype="f2") for _ in range(2)]
            for t in ts:
                t.repeat_x = t.repeat_y = False
            self.lv.append((sz, ts, [c.framebuffer([t]) for t in ts]))
        self.acc_t.repeat_x = self.acc_t.repeat_y = False
        self.out = c.framebuffer([c.texture((W, PH), 3)])
        self.blur = self.vao(c.program(vertex_shader=VS, fragment_shader=BLUR))
        self.post = self.vao(c.program(vertex_shader=VS, fragment_shader=POST))
        self.tex = c.texture((700, 1460), 3)
        self.tex.build_mipmaps()
        self.tex.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
        self.tex.anisotropy = 8
        self.sc = {}

    def vao(self, p):
        return p, self.c.vertex_array(p, [(self.vbo, "2f", "p")])

    def scene(self, name):
        if name not in self.sc:
            r = lambda n: open(os.path.join(ROOT, "shaders", n + ".glsl"), encoding="utf-8").read()
            sc = r(name)
            # phần khai báo #define phải đứng trước hàm chung; hàm map của cảnh đứng trước tail
            i = sc.index("Mt mat(")
            tail = r("tail")
            src = r("common") + "\n" + "\n".join(l for l in sc[:i].splitlines()) + "\n" + tail + "\n" + sc[i:] + "\n" + r("main")
            self.sc[name] = self.vao(self.c.program(vertex_shader=VS, fragment_shader=src))
        return self.sc[name]

    def frame(self, name, t, dur, fi, ns, fade):
        p, v = self.scene(name)

        def su(k, x):
            if k in p:
                p[k].value = x
        su("uRes", (W, PH)); su("uT", t); su("uDur", dur); su("uNS", ns); su("uFrame", fi)
        if name == "phone":
            self.tex.write(np.asarray(phone_tex(t).transpose(Image.FLIP_TOP_BOTTOM)).tobytes())
            self.tex.build_mipmaps()
            self.tex.use(0)
            su("uTex", 0)
            su("uScr", float(np.clip((t - T_BUZZ) / .15, 0, 1)))
            su("uFing", finger(t))
        c = self.c
        self.acc.use(); self.acc.clear()
        c.enable(moderngl.BLEND); c.blend_func = moderngl.ONE, moderngl.ONE
        for s in range(ns):
            su("uS", s)
            for y in range(0, PH, 201):      # chia dải để không chạm giới hạn thời gian của driver
                self.acc.scissor = (0, y, W, 201)
                v.render(moderngl.TRIANGLES)
            c.finish()
        self.acc.scissor = None
        c.disable(moderngl.BLEND)
        bp, bv = self.blur
        srct = self.acc_t
        for (sz, ts, fb), sc in zip(self.lv, (1.0, 1.6, 2.4)):
            for k, (tx, d) in enumerate([(srct, (sc / sz[0], 0)), (ts[0], (0, sc / sz[1]))]):
                fb[k].use(); tx.use(0); bp["t"].value = 0; bp["d"].value = d; bp["r"].value = sz
                bv.render(moderngl.TRIANGLES)
            srct = ts[1]
        q, qv = self.post
        self.out.use(); self.acc_t.use(0)
        for i, l in enumerate(self.lv):
            l[1][1].use(i + 1)
        ex, bl, sh, hi = GRADE[name]
        for k, x in dict(a=0, b1=1, b2=2, b3=3, r=(W, PH), n=float(ns), ex=ex, bl=bl, sh=sh, hi=hi, fade=fade, fr=float(fi % 997)).items():
            if k in q:
                q[k].value = x
        qv.render(moderngl.TRIANGLES)
        a = np.frombuffer(self.out.read(components=3, alignment=1), np.uint8).reshape(PH, W, 3)[::-1]
        return a


# ------------------------------------------------------------ chữ
def spaced(d, xy, text, f, fill, sp, anchor="l"):
    w = sum(d.textlength(ch, font=f) + sp for ch in text) - sp
    x = xy[0] - (w / 2 if anchor == "m" else 0)
    for ch in text:
        d.text((x, xy[1]), ch, font=f, fill=fill, anchor="ls")
        x += d.textlength(ch, font=f) + sp


_ov = {}


def overlay(kind, text):
    if (kind, text) not in _ov:
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if kind == "label":
            sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            from PIL import ImageFilter
            spaced(ImageDraw.Draw(sh), (96, BAR + 76), text, font("seguisb.ttf", 30), (0, 0, 0, 190), 5)
            im = Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7)), im)
            spaced(ImageDraw.Draw(im), (96, BAR + 76), text, font("seguisb.ttf", 30), (255, 250, 242, 235), 5)
        elif kind == "title":
            spaced(d, (W / 2, 590), text, font("segoeuil.ttf", 104), (250, 244, 234, 255), 26, "m")
        elif kind == "credit":
            d.text((W / 2, 700), text, font=font("segoeui.ttf", 30), fill=(176, 170, 162, 255), anchor="mm")
        a = np.asarray(im).astype(np.float32)
        ys = np.flatnonzero(a[..., 3].max(1))
        y0, y1 = ys[0], ys[-1] + 1
        _ov[(kind, text)] = (y0, y1, a[y0:y1, :, :3], a[y0:y1, :, 3:] / 255)
    return _ov[(kind, text)]


def comp(img, kind, text, al):
    if al <= 0 or not text:
        return
    y0, y1, rgb, a = overlay(kind, text)
    a = a * min(1, al)
    img[y0:y1] = (img[y0:y1] * (1 - a) + rgb * a + .5).astype(np.uint8)


def ramp(t, a, b, fi=.35, fo=.35):
    return max(0, min(1, (t - a) / fi, (b - t) / fo))


def full_frame(g, shot, t, fi, ns):
    n, dur = shot["id"], shot["dur"]
    a, b = FADE.get(n, (0, 0))
    fade = 1.0
    if a:
        fade *= min(1, t / a) ** 1.5
    if b:
        fade *= max(0, min(1, (dur - t) / b)) ** 1.5
    pic = g.frame(n, t, dur, fi, ns, fade)
    img = np.zeros((H, W, 3), np.uint8)
    img[BAR:BAR + PH] = pic
    if shot["label"]:
        comp(img, "label", shot["label"], ramp(t, .5 if n != "room" else 1.4, 4.2 if n != "room" else 5.2, .5, .6))
    if n == "title":
        comp(img, "title", SPEC["title"], ramp(t, .5, 5.2, 1.0, .8))
        comp(img, "credit", "Phim hư cấu · Hình, nhạc và giọng đọc do máy tạo", ramp(t, 1.7, 5.2, .8, .8))
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills"); ap.add_argument("--shots", default=""); ap.add_argument("--ns", type=int, default=0)
    a = ap.parse_args()
    g = GPU()
    if a.stills:
        os.makedirs(os.path.join(ROOT, "build", "stills"), exist_ok=True)
        by = {s["id"]: s for s in SHOTS}
        for it in a.stills.split(","):
            n, t = it.split(":")
            st = time.time()
            im = full_frame(g, by[n], float(t), int(float(t) * 24), a.ns or SAMPLES.get(n, 20))
            Image.fromarray(im).save(os.path.join(ROOT, "build", "stills", f"{n}_{t}.png"))
            print(n, t, f"{time.time() - st:.2f}s", flush=True)
        return
    want = a.shots.split(",") if a.shots else [s["id"] for s in SHOTS]
    for s in SHOTS:
        if s["id"] not in want:
            continue
        out = os.path.join("build", "shot_" + s["id"] + ".mp4")
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-profile:v", "high",
                               "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out], stdin=subprocess.PIPE, cwd=ROOT)
        st, f0 = time.time(), round(s["t0"] * FPS)
        for k in range(round(s["dur"] * FPS)):
            ff.stdin.write(full_frame(g, s, k / FPS, f0 + k, a.ns or SAMPLES.get(s["id"], 20)).tobytes())
        ff.stdin.close()
        if ff.wait():
            raise SystemExit("ffmpeg lỗi")
        print(s["id"], round(s["dur"] * FPS), "khung", f"{time.time() - st:.0f}s", flush=True)


if __name__ == "__main__":
    main()
