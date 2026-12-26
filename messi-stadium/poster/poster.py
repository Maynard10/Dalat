# Dựng poster: python dang.py && python poster.py -> poster.html (SVG vector)
import json, math, random, sys
from PIL import Image
random.seed(10)
D = json.load(open('quy-dao.json')); sil = Image.open('dang.png').convert('RGB')
W, H, MX = 4961, 6201, 290
INK, SKY, IVO, GOLD = '#0d1a2e', '#86c5ea', '#f6f3ea', '#f2b632'
N = 44906
o = []; A = o.append
# ---- nền áo
SW = W / 7
A(f'<rect width="{W}" height="{H}" fill="{IVO}"/>')
for i in range(0, 7, 2): A(f'<rect x="{i*SW:.2f}" width="{SW:.2f}" height="{H}" fill="{SKY}"/>')
A(f'<rect width="{W}" height="{H}" fill="url(#knit)"/>')
# ---- MESSI: chữ dựng cùng hệ nét
sw, h, y0 = 158, 560, 300; hw = sw / 2; R = 118
def letter(c, x, w):
    l, r, t, b, m = x + hw, x + w - hw, y0 + hw, y0 + h - hw, y0 + h / 2
    T, B = y0, y0 + h
    if c == 'M': return f'M{l} {B}V{T}M{r} {B}V{T}', f'M{x} {T}H{x+sw*1.12}L{x+w/2} {T+h*.52}L{x+w-sw*1.12} {T}H{x+w}V{T+sw*.2}L{x+w/2+sw*.1} {T+h*.92}H{x+w/2-sw*.1}L{x} {T+sw*.2}Z'
    if c == 'E': return f'M{x+w} {t}H{l}V{b}H{x+w}M{l} {m}H{x+w-70}', ''
    if c == 'S': return f'M{x+w-20} {t}H{l+R}A{R} {(m-t)/2} 0 0 0 {l+R} {m}H{r-R}A{R} {(b-m)/2} 0 0 1 {r-R} {b}H{x+20}', ''
    return f'M{l} {B}V{T}', ''
ws = [('M', 960), ('E', 720), ('S', 780), ('S', 780), ('I', sw)]; gap = (W - 2 * MX - sum(w for _, w in ws)) / 4; x = MX
for c, w in ws:
    p, f = letter(c, x, w); A(f'<path d="{p}" fill="none" stroke="{INK}" stroke-width="{sw}"/>'); 
    if f: A(f'<path d="{f}" fill="{INK}"/>')
    x += w + gap
# ---- số 0 = sân nhìn từ trên
k = 19.4; pa, pb = 34 * k, 52.5 * k; T0 = 1110; IN, OUT, r0 = 74, 852, 46
CX = W - MX - pa - OUT; CY = T0 + pb + OUT; B0 = CY + pb + OUT
def rr(cx, cy, a, b, r): return f'M{cx-a+r:.1f} {cy-b:.1f}H{cx+a-r:.1f}A{r} {r} 0 0 1 {cx+a:.1f} {cy-b+r:.1f}V{cy+b-r:.1f}A{r} {r} 0 0 1 {cx+a-r:.1f} {cy+b:.1f}H{cx-a+r:.1f}A{r} {r} 0 0 1 {cx-a:.1f} {cy+b-r:.1f}V{cy-b+r:.1f}A{r} {r} 0 0 1 {cx-a+r:.1f} {cy-b:.1f}Z'
A(f'<path d="{rr(CX,CY,pa+OUT,pb+OUT,r0+OUT)}{rr(CX,CY,pa+IN-24,pb+IN-24,r0+IN-24)}" fill="{INK}" fill-rule="evenodd"/>')
# ---- số 1
S0, S1 = SW, 2 * SW;  # thân số 1 trùng khít một sọc áo
F0 = MX
FL = [(S0 + 200, T0), (S1, T0), (S1, B0), (S0, B0), (S0, T0 + 640), (F0, T0 + 860), (F0, T0 + 470)]
A('<path d="M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in FL) + f'Z" fill="{INK}"/>')
# dáng người khoét từ đám đông
mk = sil.load(); sx = [i for i in range(sil.width) for j in (0,)]; pts = [(i, j) for j in range(sil.height) for i in range(sil.width) if not (mk[i, j][0] > 170 and mk[i, j][1] < 90 and mk[i, j][2] > 170)]
x0, x1, yy0, yy1 = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)
fh = 1370; fs = fh / (yy1 - yy0 + 1); fx = (S0 + S1) / 2 - (x0 + x1 + 1) / 2 * fs; fy = B0 - 118 - (yy1 + 1) * fs
body = set(pts); runs = []
# viền mượt: dò đường bao bằng marching squares trên ảnh đã làm mờ
from PIL import ImageFilter
m = Image.new('L', sil.size, 0); m.putdata([0]); mp = m.load()
for p in pts: mp[p] = 255
m = m.filter(ImageFilter.GaussianBlur(.8)); mp = m.load(); seg = {}
def ip(a, b): return (127.5 - a) / (b - a) if a != b else .5
for j in range(yy0 - 4, yy1 + 4):
    for i in range(x0 - 4, x1 + 4):
        a, b, c, d = mp[i, j], mp[i+1, j], mp[i+1, j+1], mp[i, j+1]; q = (a > 127) | (b > 127) << 1 | (c > 127) << 2 | (d > 127) << 3
        if q in (0, 15): continue
        e = {'t': (i + ip(a, b), j), 'r': (i + 1, j + ip(b, c)), 'b': (i + ip(d, c), j + 1), 'l': (i, j + ip(a, d))}
        for s in {1:['lt'],2:['tr'],3:['lr'],4:['rb'],5:['lt','rb'],6:['tb'],7:['lb'],8:['bl'],9:['bt'],10:['tr','bl'],11:['br'],12:['rl'],13:['rt'],14:['tl']}[q]:
            P, Q = [(round(e[c_][0], 3), round(e[c_][1], 3)) for c_ in s]; seg.setdefault(P, []).append(Q); seg.setdefault(Q, []).append(P)
loops = []; seen = set()
for s in list(seg):
    if s in seen: continue
    L = [s]; seen.add(s); c = s
    while True:
        n = [q for q in seg[c] if q not in seen]
        if not n: break
        c = n[0]; seen.add(c); L.append(c)
    if len(L) > 60: loops.append(L)
FIG = ''.join('M' + 'L'.join(f'{fx+a*fs+fs/2:.1f} {fy+b*fs+fs/2:.1f}' for a, b in L[::2]) + 'Z' for L in loops)
A(f'<clipPath id="fig"><path d="{FIG}" clip-rule="evenodd"/></clipPath>')
near = m.filter(ImageFilter.GaussianBlur(3)).load()
def infig(px, py):
    i, j = int((px - fx) / fs), int((py - fy) / fs); return 0 <= i < sil.width and 0 <= j < sil.height and near[i, j] > 22
halo = m.filter(ImageFilter.GaussianBlur(26)).load()
def hal(px, py):
    i, j = int((px - fx) / fs), int((py - fy) / fs); return halo[i, j] / 255 if 0 <= i < sil.width and 0 <= j < sil.height else 0
A(f'<g clip-path="url(#fig)"><rect x="{S0}" y="{fy}" width="{S1-S0}" height="{B0-fy}" fill="{IVO}"/><rect x="{S0}" y="{fy}" width="{S1-S0}" height="{B0-fy}" fill="url(#knit)"/></g>')
nx = (S0 + S1) / 2; ny = B0 - 118 - 1.245 * 640 * fs
A(f'<text x="{nx:.1f}" y="{ny+62:.1f}" text-anchor="middle" class="n">10</text>')
# ---- khán giả: vai + đầu nhìn từ trên, quay mặt về sân
P = []
rows = 52; pitch = (OUT - IN - 60 - 34) / (rows - 1)
for r in range(rows):
    off = IN + 26 + r * pitch + (34 if r >= 18 else 0); a, b, R_ = pa + off, pb + off, r0 + off
    sa, sb = 2 * (a - R_), 2 * (b - R_); arc = math.pi / 2 * R_; per = 2 * sa + 2 * sb + 4 * arc; n = int(per / 12.2)
    for i in range(n):
        s = (i + .5 + .5 * (r % 2)) / n * per; t = s % per; g = None
        for seg_ in range(8):
            ln = [sa, arc, sb, arc, sa, arc, sb, arc][seg_]
            if t < ln: break
            t -= ln
        c = [(1, -1), (1, 1), (-1, 1), (-1, -1)]
        if seg_ == 0: q = (CX - sa/2 + t, CY - b, 0); u = t; L = sa
        elif seg_ == 2: q = (CX + a, CY - sb/2 + t, 90); u = t; L = sb
        elif seg_ == 4: q = (CX + sa/2 - t, CY + b, 180); u = t; L = sa
        elif seg_ == 6: q = (CX - a, CY + sb/2 - t, 270); u = t; L = sb
        else:
            z = (seg_ - 1) // 2; th = -90 + 90 * z + 90 * t / arc; sxg, syg = c[z]; q = (CX + sxg * sa/2 + R_ * math.cos(math.radians(th)), CY + syg * sb/2 + R_ * math.sin(math.radians(th)), th + 90); u = t; L = arc
        # lối đi: chia đều mỗi cạnh; góc chia theo góc
        nn = {0: 5, 4: 5, 2: 8, 6: 8}.get(seg_, 5); w_ = L / nn; dd = abs((u / w_ + .5) % 1 - .5) * w_
        if dd < 8.5: continue
        P.append((q[0], q[1], q[2], max(0, 1 - (off - IN) / (OUT - IN))))
def inpoly(x, y, V, pad):
    ins = False
    for i in range(len(V)):
        (a, b), (c, d) = V[i], V[i-1]
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a: ins = not ins
        t = max(0, min(1, ((x-a)*(c-a)+(y-b)*(d-b)) / ((c-a)**2+(d-b)**2)))
        if math.hypot(x-a-t*(c-a), y-b-t*(d-b)) < pad: return False
    return ins
y, r = T0 + 28, 0
while y < B0 - 20:
    xx = S1 - 28 - 6.1 * (r % 2)
    while xx > F0:
        col = (S1 - xx) / 177.25
        if abs((col + .5) % 1 - .5) * 177.25 > 8.5 and inpoly(xx, y, FL, 22) and not infig(xx, y): P.append((xx, y, 0, min(1, hal(xx, y) * 1.9)))
        xx -= 12.2
    r += 1; y += pitch + (18 if r % 40 == 0 else 0)
print('chỗ', len(P)); random.shuffle(P); assert len(P) >= N; P = P[:N]
tone = {}; 
for x, y, an, g in P:
    u = random.random(); z = .10 + .90 * g ** 1.7
    c = '#e9c25a' if u < .012 * z * 3 else IVO if u < .34 * z else SKY if u < .62 * z else '#5f8fb8' if u < .30 + .6 * z else '#3a5878' if u < .75 else '#2b4460'
    ca, sa_ = math.cos(math.radians(an)), math.sin(math.radians(an)); x += random.uniform(-.7, .7); w2, h2 = random.uniform(4.3, 5.0), random.uniform(4.0, 4.8)
    L_ = lambda u, v: (x + u * ca - v * sa_, y + u * sa_ + v * ca); a_, b_, h_ = L_(-w2, 4.6), L_(w2, 4.6), L_(random.uniform(-.5, .5), -3.1)
    tone.setdefault(c, []).append(f'M{a_[0]:.1f} {a_[1]:.1f}A{w2:.1f} {h2:.1f} {an:.0f} 0 1 {b_[0]:.1f} {b_[1]:.1f}ZM{h_[0]-2.5:.1f} {h_[1]:.1f}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0')
for c, v in tone.items(): A(f'<path d="{"".join(v)}" fill="{c}"/>')
# ---- mặt sân
G = lambda x, z: (CX + z * k, CY - x * k)
GR1, GR2 = '#12513f', '#155a46'
A(f'<path d="{rr(CX,CY,pa+IN-24,pb+IN-24,r0+IN-24)}" fill="{GR1}"/>')
for i in range(0, 14, 2): A(f'<rect x="{CX-pa}" y="{CY-pb+i*2*pb/14:.1f}" width="{2*pa}" height="{2*pb/14:.1f}" fill="{GR2}"/>')
ln = []; bx = lambda x0, x1, z: ln.append('M%.1f %.1fL%.1f %.1fL%.1f %.1fL%.1f %.1fZ' % (*G(x0, -z), *G(x1, -z), *G(x1, z), *G(x0, z)))
bx(-52.5, 52.5, 34); ln.append('M%.1f %.1fL%.1f %.1f' % (*G(0, -34), *G(0, 34)))
for s in (-1, 1):
    bx(s*52.5, s*36, 20.16); bx(s*52.5, s*47, 9.16); bx(s*52.5, s*54.4, 3.66)
    dz = math.sqrt(9.15**2 - 5.5**2); a, b = G(s*36, -dz), G(s*36, dz); ln.append(f'M{a[0]:.1f} {a[1]:.1f}A{9.15*k} {9.15*k} 0 0 {1 if s<0 else 0} {b[0]:.1f} {b[1]:.1f}')
c = G(0, 0); ln.append(f'M{c[0]-9.15*k} {c[1]}a{9.15*k} {9.15*k} 0 1 0 {18.3*k} 0a{9.15*k} {9.15*k} 0 1 0 {-18.3*k} 0')
A(f'<path d="{"".join(ln)}" fill="none" stroke="{IVO}" stroke-opacity=".62" stroke-width="4.5"/>')
# ---- mười khoảnh khắc: quỹ đạo thật lấy từ sân 3D
for t in D['tr']:
    if t['u'] != 'h,on,c,len,dim': continue
    n = t['n']; q = [t['P'][i*3:i*3+3] for i in range(n)]; g = 2 if n == 282 else 7
    C = [[sum(v[a] for v in q[i:i+g]) / g for a in range(3)] for i in range(0, n, g)]
    if g == 7 and abs(C[-1][0]) > 54:  # khung thành trong bản 3D phóng to 2,3 lần: đưa điểm cuối về khung thành thật
        zt = C[-1][2] / 2.3 * 1.25; dz_ = zt - C[-1][2]; C = [[a, y, z + dz_ * (i / (len(C) - 1)) ** 1.4] for i, (a, y, z) in enumerate(C) if abs(a) < 54.1]
    e0, e1 = C[0][1], C[-1][1]; pp = [G(a, z + (0 if g == 2 else (y - e0 - (e1 - e0) * i / (len(C) - 1)) * .5)) for i, (a, y, z) in enumerate(C)]
    d = 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in pp)
    if g == 2: A(f'<path d="{d}" fill="none" stroke="{GOLD}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>')
    else: A(f'<path d="{d}" fill="none" stroke="{GOLD}" stroke-width="8" stroke-linecap="round" stroke-dasharray="0.1 19"/>')
LB = json.loads(open('nhan-nam.json').read())
for i in D['info']:
    a, b = G(i['x'], i['z']); Y = i['year']
    if Y == 2012:
        for q in range(91): rr_, th = 7.4 * math.sqrt(q), q * 2.39996; A(f'<circle cx="{a+rr_*math.cos(th):.1f}" cy="{b+rr_*math.sin(th):.1f}" r="4.4" fill="{GOLD}"/>')
    elif Y == 2022: A(f'<circle cx="{a}" cy="{b}" r="46" fill="{GOLD}"/><circle cx="{a}" cy="{b}" r="66" fill="none" stroke="{GOLD}" stroke-width="5"/>')
    else: A(f'<circle cx="{a}" cy="{b}" r="21" fill="{GR1}" stroke="{GOLD}" stroke-width="9"/>')
    dx, dy, an = LB[str(Y)]; A(f'<text x="{a+dx:.1f}" y="{b+dy:.1f}" text-anchor="{an}" class="yr">{Y}</text>')
# ---- chân poster
T = [(2005, 'Bàn thắng', 'đầu tiên'), (2007, 'Solo từ', 'giữa sân'), (2009, 'Cú đánh đầu', 'ở Rome'), (2011, 'Xuyên thủng', 'Bernabéu'), (2012, '91 bàn trong', 'một năm'), (2015, 'Boateng', 'ngã xuống'), (2017, 'Giơ áo trước', 'Bernabéu'), (2021, 'Quỳ xuống', 'ở Maracanã'), (2022, 'Nhà vô địch', 'thế giới'), (2026, 'Tràng vỗ tay', 'ở Miami')]
cw = (W - 2 * MX) / 10; fy0 = B0 + 330
for i, (yy, a, b) in enumerate(T):
    x = MX + i * cw; A(f'<text x="{x:.1f}" y="{fy0}" class="Y">{yy}</text><text x="{x:.1f}" y="{fy0+78}" class="s">{a}</text><text x="{x:.1f}" y="{fy0+130}" class="s">{b}</text>')
yb = H - 290
A(f'<text x="{MX}" y="{yb}" class="t">Mười khoảnh khắc trên một mặt cỏ</text>')
A(f'<text x="{W-MX}" y="{yb-56}" text-anchor="end" class="s">Mỗi dấu trong số 10 là một khán giả: 44.906 người</text><text x="{W-MX}" y="{yb}" text-anchor="end" class="s">Sân vận động 3D, xem ngay trên trình duyệt</text>')
print('đáy số', B0, 'chân', fy0, 'gap', gap)
css = f"@page{{size:420mm 525mm;margin:0}}html,body{{margin:0}}svg{{display:block;width:100vw;height:auto}}@media print{{svg{{width:420mm;height:524.9mm}}}}text{{fill:{INK}}}.yr{{font:600 58px 'Saira Extra Condensed';fill:{IVO}}}.Y{{font:600 128px 'Saira Extra Condensed'}}.s{{font:400 40px 'Be Vietnam Pro'}}  .n{{font:600 200px 'Saira Extra Condensed'}}.t{{font:600 150px 'Saira Extra Condensed'}}"
open('poster.html', 'w', encoding='utf-8').write(f'<!doctype html><meta charset="utf-8"><title>Messi 10</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400&family=Saira+Extra+Condensed:wght@300;600&display=block"><style>{css}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><defs><pattern id="knit" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M0 0L6 5L12 0M0 5L6 10L12 5" fill="none" stroke="{INK}" stroke-opacity=".05" stroke-width="1.6"/></pattern></defs>' + '\n'.join(o) + '</svg>')
