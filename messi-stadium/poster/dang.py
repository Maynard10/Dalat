# Dáng người giơ hai tay chỉ lên trời (nhìn từ sau), dựng bằng khối trơn
import numpy as np
from PIL import Image
U = 640; X, Y = np.meshgrid((np.arange(1000) - 500) / U, (1360 - np.arange(1400)) / U)
def cap(a, b, r1, r2):
    dx, dy = b[0]-a[0], b[1]-a[1]; t = np.clip(((X-a[0])*dx + (Y-a[1])*dy) / (dx*dx+dy*dy), 0, 1); return np.hypot(X-a[0]-t*dx, Y-a[1]-t*dy) - (r1 + (r2-r1)*t)
def ell(c, rx, ry, an=0):
    ca, sa = np.cos(an), np.sin(an); u, v = (X-c[0])*ca+(Y-c[1])*sa, (Y-c[1])*ca-(X-c[0])*sa; k = np.hypot(u/rx, v/ry); return k*(k-1)/(np.hypot(u/rx**2, v/ry**2)+1e-9)
def sm(a, b, k): h = np.maximum(k-abs(a-b), 0)/k; return np.minimum(a, b) - h*h*k/4
def half(p, n): l = np.hypot(*n); return ((X-p[0])*n[0] + (Y-p[1])*n[1]) / l
def leg(s, hip, knee, ank, toe):
    d = sm(cap(hip, knee, .09, .058), cap(knee, ank, .054, .034), .03)
    m = (knee[0]*.62+ank[0]*.38, knee[1]*.62+ank[1]*.38); d = sm(d, ell((m[0]+s*.012, m[1]), .062, .125, s*.10), .04)
    return sm(d, cap((ank[0], ank[1]-.035), toe, .046, .033), .03)
D = np.minimum(leg(-1, (-.095, .90), (-.185, .49), (-.235, .10), (-.300, .035)), leg(1, (.095, .90), (.190, .50), (.262, .10), (.335, .035)))
def short(s, top, hem, n): return np.maximum(cap(top, hem, .116, .098), half(hem, n))
D = np.minimum(D, sm(short(-1, (-.070, .92), (-.168, .585), (-.10, -1)), short(1, (.070, .92), (.172, .590), (.10, -1)), .02))
ys = [.855, .90, 1.00, 1.10, 1.22, 1.34, 1.41, 1.455, 1.49, 1.53]; ws = [.184, .180, .170, .166, .182, .208, .212, .175, .105, .060]
prof = np.interp(Y, ys, ws); 
from numpy import convolve
yy = np.linspace(.8, 1.6, 801); pw = np.convolve(np.pad(np.interp(yy, ys, ws), 30, 'edge'), np.hanning(61)/np.hanning(61).sum(), 'valid'); prof = np.interp(Y, yy, pw)
tor = np.maximum(np.maximum(abs(X) - prof, .862 + .012*np.cos(X*9) - Y), Y - 1.53); D = np.minimum(D, tor)
def arm(s, sh, el, wr, tip):
    d = sm(cap(sh, el, .060, .046), cap(el, wr, .046, .026), .03); f = (el[0]*.62+wr[0]*.38, el[1]*.62+wr[1]*.38); d = sm(d, ell(f, .046, .10, -np.arctan2(wr[0]-el[0], wr[1]-el[1])), .03)
    h = (wr[0]*.72+tip[0]*.28, wr[1]*.72+tip[1]*.28); d = sm(d, ell(h, .036, .046), .02); d = sm(d, cap(h, tip, .015, .0105), .012); d = sm(d, cap((h[0]-s*.02, h[1]-.01), (h[0]-s*.042, h[1]+.026), .013, .011), .01)
    c = (sh[0]*.36+el[0]*.64, sh[1]*.36+el[1]*.64); v = (el[0]-sh[0], el[1]-sh[1]); return d, np.maximum(cap(sh, c, .078, .082), half(c, v))
for a in (arm(-1, (-.165, 1.385), (-.318, 1.600), (-.345, 1.860), (-.352, 2.035)), arm(1, (.165, 1.385), (.328, 1.588), (.372, 1.842), (.386, 2.015))):
    D = np.minimum(D, a[0]); D = sm(D, a[1], .035)
hd = sm(ell((.004, 1.668), .079, .104), cap((0, 1.50), (.003, 1.60), .056, .052), .02)
for s in (-1, 1): hd = np.minimum(hd, ell((.004+s*.080, 1.650), .012, .026, -s*.15))
an = np.arctan2(X-.004, Y-1.67); hd = np.where(Y > 1.67, hd - .005*np.abs(np.sin(an*5.5+.6)) - .004, hd); D = np.minimum(D, hd)
a = np.clip(.5 - D*U, 0, 1)[..., None]; Image.fromarray((np.array([255, 0, 255])*(1-a) + 255*a).astype('uint8')).save('dang.png')
