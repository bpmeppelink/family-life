# Gereedschap voor het tekenen van decors en losse delen in de stijl van de aangeleverde plaatjes:
# licht van linksboven, getrapte kleuren met een fijn raster, donkere randen. Gebruikt door scripts/spel_*.py
import math, warnings
import numpy as np
from PIL import Image, ImageDraw
warnings.filterwarnings('ignore')
RAND = '#1c0c14'; BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) if isinstance(c, str) else np.array(c, float)
METAAL = ([0, .08, .2, .3, .42, .6, .78, .9, 1], [.1, .4, .8, 1.02, .72, .5, .22, .42, .08])  # weerkaatsing in een glanzende buis
MAT = ([0, .1, .3, .55, .8, 1], [.35, .7, .95, .7, .4, .15])
CHROOM = ['#1c2434', '#3c4a60', '#68788e', '#98a8bc', '#ccd8e4', '#ffffff']; MESSING = ['#2c140c', '#5a2e10', '#8c5418', '#bc8028', '#e0ac40', '#f8d878', '#fffbe0']
HOUT = ['#24100c', '#4c2412', '#7c4020', '#b0662e', '#dc9850', '#ffd898']
class Doek:
    def __init__(s, w, h, kleur=None):
        s.w, s.h = w, h; s.a = np.zeros((h, w, 3)); s.al = np.zeros((h, w)); s.yy, s.xx = np.mgrid[0:h, 0:w].astype(float); s.b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
        if kleur: s.a[:] = hx(kleur); s.al[:] = 255
    def ruis(s, sx, sy, zaad, lagen=1, rond=False): # rond = sluit links en rechts aan (sx moet dan op de breedte passen)
        out = 0; tot = 0; amp = 1
        for o in range(lagen):
            r = np.random.default_rng(zaad + o); x, y = s.xx / sx * 2 ** o, s.yy / sy * 2 ** o; g = r.random((int(y.max()) + 3, int(x.max()) + 3)); i, j = x.astype(int), y.astype(int); f, e = x - i, y - j; f = f * f * (3 - 2 * f); e = e * e * (3 - 2 * e); i2 = (i + 1) % round(s.w / sx * 2 ** o) if rond else i + 1
            out = out + amp * ((g[j, i] * (1 - f) + g[j, i2] * f) * (1 - e) + (g[j + 1, i] * (1 - f) + g[j + 1, i2] * f) * e); tot += amp; amp *= .5
        return out / tot
    def trap(s, v, cols, d=.75): c = np.array([hx(k) for k in cols]); return c[np.clip(np.floor(np.clip(np.nan_to_num(v), 0, 1) * (len(cols) - 1) + s.b * d + .5 - d / 2), 0, len(cols) - 1).astype(int)]
    def zet(s, m, c, k=1.): # c = kleur of beeld, k = dekking
        c = hx(c) if isinstance(c, str) else c; c = c[m] if getattr(c, 'ndim', 1) == 3 else c; s.a[m] = s.a[m] * (1 - k) + c * k; s.al[m] = np.maximum(s.al[m], 255 * k)
    def vlak(s, pts): i = Image.new('L', (s.w, s.h)); ImageDraw.Draw(i).polygon([tuple(p) for p in pts], fill=1); return np.array(i) > 0
    def rect(s, x, y, w, h, c, k=1.):
        x, y, w, h = map(round, (x, y, w, h)); m = np.zeros((s.h, s.w), bool); m[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = True; s.zet(m, c, k)
    def poly(s, pts, c, k=1.): s.zet(s.vlak(pts), c, k)
    def el(s, cx, cy, rx, ry): return ((s.xx - cx) / rx) ** 2 + ((s.yy - cy) / ry) ** 2 <= 1
    def ovaal(s, cx, cy, rx, ry, c, k=1.): s.zet(s.el(cx, cy, rx, ry), c, k)
    def bol(s, cx, cy, rx, ry, cols, rand=RAND, licht=.95, lx=-.35, ly=-.42):
        if rand: s.ovaal(cx, cy, rx + 1, ry + 1, rand)
        l = licht - np.hypot((s.xx - cx) / rx - lx, (s.yy - cy) / ry - ly) * .72; s.zet(s.el(cx, cy, rx, ry), s.trap(l, cols, .6))
    def buis(s, x, y, w, h, cols, prof=METAAL, rand=RAND, k=0): # staande buis
        if rand: Doek.rect(s, x - 1, y, w + 2, h, rand)
        m = (s.xx >= x) & (s.xx < x + w) & (s.yy >= y) & (s.yy < y + h); s.zet(m, s.trap(np.interp((s.xx - x + .5) / w, *prof) + k, cols, .5))
    def ligt(s, x, y, w, h, cols, prof=METAAL, rand=RAND):
        if rand: Doek.rect(s, x, y - 1, w, h + 2, rand)
        m = (s.xx >= x) & (s.xx < x + w) & (s.yy >= y) & (s.yy < y + h); s.zet(m, s.trap(np.interp((s.yy - y + .5) / h, *prof), cols, .5))
    def lijn(s, x0, y0, x1, y1, c, w=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1):
            x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
            for q in range(w):
                if 0 <= x + q < s.w and 0 <= y < s.h: s.a[y, x + q] = hx(c); s.al[y, x + q] = 255
    def beeld(s, x, y, rijen, kl):
        for j, r in enumerate(rijen):
            for i, c in enumerate(r):
                if c in kl and 0 <= y + j < s.h and 0 <= x + i < s.w: s.a[y + j, x + i] = hx(kl[c]); s.al[y + j, x + i] = 255
    def gloed(s, cx, cy, r, c, k=.5, treden=5): q = np.clip(1 - np.hypot(s.xx - cx, s.yy - cy) / r, 0, 1); s.a += hx(c) * (np.floor(q * treden + s.b * .9) / treden * k)[..., None]
    def rand(s, c=RAND): m = s.al > 0; n = np.zeros_like(m); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= ~m; s.a[n] = hx(c); s.al[n] = 255; return s
    def op(s, q, x, y): # ander doek erop leggen
        for j in range(q.h):
            for i in range(q.w):
                if q.al[j, i] and 0 <= y + j < s.h and 0 <= x + i < s.w: k = q.al[j, i] / 255; s.a[y + j, x + i] = s.a[y + j, x + i] * (1 - k) + q.a[j, i] * k; s.al[y + j, x + i] = max(s.al[y + j, x + i], q.al[j, i])
    def tegels(s, y0, y1, t, cols, voeg, zaad=1, warm=0):
        i, j = (s.xx // t).astype(int), ((s.yy - y0) // t).astype(int); r = np.random.default_rng(zaad).random((40, 60))[np.clip(j, 0, 39), i]; u, v = s.xx % t, (s.yy - y0) % t; m = (s.yy >= y0) & (s.yy < y1)
        l = .45 + (r - .5) * .35 - (u + v) / t * .13 + ((u == 1) | (v == 1)) * .3 - ((u == t - 2) | (v == t - 2)) * .16 + ((u + v > 4) & (u + v < 7) & (u < 5) & (v < 5)) * .22 + warm; s.zet(m, s.trap(l, cols)); s.zet(m & ((u == t - 1) | (v == t - 1)), voeg)
    def planken(s, y0, y1, dik, cols, zaad=1, lang=70, licht=0):
        j = ((s.yy - y0) // dik).astype(int); r = np.random.default_rng(zaad).random((60, 60))[np.clip(j, 0, 59), ((s.xx + j * 37) / lang).astype(int)]; v = (s.yy - y0) % dik; m = (s.yy >= y0) & (s.yy < y1)
        s.zet(m, s.trap(.3 + r * .3 + s.ruis(18, 1.6, zaad + 3) * .3 + (v == 0) * .2 - (v == dik - 1) * .5 + licht, cols)); s.zet(m & ((s.xx + j * 37) % lang < 1), cols[0])
    def steen(s, y0, y1, cols, voeg, bh=8, bw=16, zaad=2):
        j = ((s.yy - y0) // bh).astype(int); x = s.xx + (j % 2) * (bw // 2); r = np.random.default_rng(zaad).random((60, 60))[np.clip(j, 0, 59), (x // bw).astype(int)]; u, v = x % bw, (s.yy - y0) % bh; m = (s.yy >= y0) & (s.yy < y1)
        s.zet(m, s.trap(.28 + r * .32 + s.ruis(3, 3, zaad) * .22 + ((v == 0) | (u == 0)) * .16 - (v == bh - 2) * .14, cols)); s.zet(m & ((v == bh - 1) | (u == bw - 1)), voeg)
    def img(s): return Image.fromarray(np.dstack([s.a.clip(0, 255), s.al]).astype('uint8'))
    def bewaar(s, naam): (s.img() if (s.al < 255).any() else s.img().convert('RGB')).save(f'src/images/spel/{naam}.webp', lossless=True)
def vel(naam, delen, w): # losse delen onder elkaar in rijen; geeft de plek van elk deel, om over te nemen in de code
    x = y = rij = 0; plek = {}
    for n, d in delen.items():
        if x + d.w > w: x = 0; y += rij; rij = 0
        plek[n] = (x, y, d.w, d.h); x += d.w; rij = max(rij, d.h)
    v = Doek(w, y + rij)
    for n, (a, b, c, e) in plek.items(): v.a[b:b + e, a:a + c] = delen[n].a.clip(0, 255); v.al[b:b + e, a:a + c] = delen[n].al
    v.bewaar(naam); print(naam, ', '.join(f"{n}: [{', '.join(map(str, p))}]" for n, p in plek.items())); return plek
def kip(n, WK=('#8c7c84', '#b8acac', '#dcd4cc', '#f8f4ea', '#ffffff')): # kip die naar rechts kijkt: rennen (0-2), springen (3), stilstaan (4), pikken (5)
    WK = list(WK); q = Doek(34, 34); sp = n == 3; pik = n == 5; po = [((13, 9), (20, 5)), ((15, 5), (18, 8)), ((18, 9), (14, 6)), ((11, 7), (17, 7)), ((13, 8), (18, 8)), ((13, 8), (18, 8))][n]; y0 = [0, -1, 0, -1, 0, 1][n]; hx_, hy_ = (5, 13) if pik else (0, 0)
    for x0, (dx, dy) in ((14, po[0]), (18, po[1])): x1, y1 = dx + 1, 23 + dy - (3 if sp else 0); q.lijn(x0, 23, x1, y1, '#f0a020', 2); q.rect(x1, y1, 5, 1, '#d87810'); q.rect(x1 + 3, y1 + 1, 1, 1, '#d87810')
    q.poly([(9, 12 + y0), (0, 4 + y0), (1, 10 + y0), (0, 13 + y0), (3, 17 + y0), (9, 21 + y0)], WK[2]); q.lijn(1, 5 + y0, 8, 13 + y0, WK[4]); q.lijn(1, 11 + y0, 8, 16 + y0, WK[1]); q.bol(14, 17 + y0, 9.5, 7.6, WK, None, 1.05)
    q.poly([(16, 14 + y0), (19 + hx_, 6 + y0 + hy_), (26 + hx_, 7 + y0 + hy_), (24, 18 + y0), (18, 22 + y0)], WK[3]); q.bol(22 + hx_, 8 + y0 + hy_, 4.6, 4.6, WK, None, 1.1)
    if sp: q.poly([(8, 14), (3, 3), (10, 2), (18, 13), (13, 17)], WK[1]); q.poly([(9, 13), (5, 4), (10, 3), (17, 13)], WK[4]); [q.lijn(5 + k * 3, 4, 10 + k * 2, 13, WK[1]) for k in range(3)]
    else: q.ovaal(13, 17 + y0, 6, 4, WK[1]); q.ovaal(12.6, 16 + y0, 5.6, 3.4, WK[4] if WK[4] == '#ffffff' else WK[3]); [q.lijn(8 + k * 3, 18 + y0, 10 + k * 3, 19 + y0, WK[1]) for k in range(3)]
    x, y = hx_, y0 + hy_; q.rect(19 + x, 1 + y, 3, 4, '#e03030'); q.rect(22 + x, 0 + y, 2, 4, '#e03030'); q.rect(24 + x, 2 + y, 2, 2, '#b01c24'); q.rect(19 + x, 1 + y, 1, 2, '#ff8c78'); q.poly([(26 + x, 7 + y), (31 + x, 9 + y), (26 + x, 11 + y)], '#f8b030'); q.rect(26 + x, 10 + y, 3, 1, '#c87010'); q.rect(25 + x, 11 + y, 2, 4, '#e03030'); oog = '#181018' if WK[3] > '#a' else '#ffe890'; q.rect(23 + x, 7 + y, 2, 2, oog); q.rect(23 + x, 7 + y, 1, 1, '#ffffff'); q.rect(20 + x, 10 + y, 2, 1, '#f8c8b8' if WK[3] > '#d' else WK[2]); return q.rand()
class Maat(Doek): # hetzelfde ding op ware grootte (1) en groot voor in de winkel: alle maten gaan maal s.m
    def __init__(s, w, h, m=1, kleur=None): s.m = m; super().__init__(round(w * m), round(h * m), kleur); s.X, s.Y = (s.xx + .5) / m, (s.yy + .5) / m
    def rect(s, x, y, w, h, c, k=1.): m = s.m; x0, y0 = round(x * m), round(y * m); Doek.rect(s, x0, y0, max(1, round((x + w) * m) - x0), max(1, round((y + h) * m) - y0), c, k)
    def vlak(s, pts): return Doek.vlak(s, [(x * s.m, y * s.m) for x, y in pts])
    def el(s, cx, cy, rx, ry): return ((s.X - cx) / rx) ** 2 + ((s.Y - cy) / ry) ** 2 <= 1
    def bol(s, cx, cy, rx, ry, cols, rand=RAND, licht=.95, lx=-.35, ly=-.42):
        if rand: s.ovaal(cx, cy, rx + 1 / s.m, ry + 1 / s.m, rand)
        s.zet(s.el(cx, cy, rx, ry), s.trap(licht - np.hypot((s.X - cx) / rx - lx, (s.Y - cy) / ry - ly) * .72, cols, .6))
    def buis(s, x, y, w, h, cols, prof=METAAL, rand=RAND, k=0): Doek.buis(s, round(x * s.m), round(y * s.m), max(1, round(w * s.m)), max(1, round(h * s.m)), cols, prof, rand, k)
    def ligt(s, x, y, w, h, cols, prof=METAAL, rand=RAND): Doek.ligt(s, round(x * s.m), round(y * s.m), max(1, round(w * s.m)), max(1, round(h * s.m)), cols, prof, rand)
    def lijn(s, x0, y0, x1, y1, c, w=1):
        m = s.m; r = max(.5, w * m / 2)
        if r < .9: return Doek.lijn(s, x0 * m, y0 * m, x1 * m, y1 * m, c)
        dx, dy = x1 - x0, y1 - y0; t = np.clip(((s.X - x0) * dx + (s.Y - y0) * dy) / max(1e-6, dx * dx + dy * dy), 0, 1); s.zet(np.hypot(s.X - x0 - t * dx, s.Y - y0 - t * dy) * m <= r, c)
