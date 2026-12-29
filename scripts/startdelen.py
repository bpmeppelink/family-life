# Losse delen van het startscherm: koeien, molen met wieken, de kerk uit het eigen plaatje en de houten knoppen.
# Alles wordt eerst groot en glad geschilderd en dan verkleind naar scherpe pixels. Gebruikt door scripts/startscherm.py
import math
from PIL import Image, ImageDraw, ImageFilter
from kunst import *
K = 8
def glad(p, n=10): # vloeiende gesloten lijn door de punten
    m = len(p); out = []
    for i in range(m):
        a, b, c, d = (p[(i + k) % m] for k in (-1, 0, 1, 2))
        for s in range(n): t = s / n; out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out
class Verf: # groot schilderij; maten in kleine eenheden
    def __init__(s, w, h): s.w, s.h = w, h; s.a = np.zeros((h * K, w * K, 3)); s.al = np.zeros((h * K, w * K)); s.yy, s.xx = np.mgrid[0:h * K, 0:w * K] / K
    def m(s, p, gl=True): i = Image.new('L', (s.w * K, s.h * K)); ImageDraw.Draw(i).polygon([(x * K, y * K) for x, y in (glad(p) if gl else p)], fill=255); return np.array(i) > 0
    def bolling(s, m, dik=3.): # licht op een rond vlak: links en boven licht, rechts en onder donker
        f = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(dik * K)), float) / 255; gy, gx = np.gradient(f); return np.clip((gx * .75 + gy * 1.) * dik * K * 1.5, -1, 1)
    def leg(s, m, kleur, licht=0.):
        c = hx(kleur) if isinstance(kleur, str) else kleur[m]; l = licht[m][:, None] if isinstance(licht, np.ndarray) else licht
        s.a[m] = c * (1 + np.minimum(l, 0) * .62) + np.maximum(l, 0) * (hx('#ffe2a4') - c) * .75; s.al[m] = 255
    def klein(s, w, kleuren=26, rand='#241428'):
        h = round(s.h * w / s.w); a = Image.fromarray(np.dstack([s.a.clip(0, 255) * (s.al[..., None] > 0), s.al]).astype('uint8')); return pixels(a, w, h, kleuren, rand)
def pixels(a, w, h, kleuren=26, rand='#241428'): # verkleinen, harde rand, vast aantal kleuren
    r = np.asarray(a.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA'), float); al = r[..., 3] > 118; rgb = Image.fromarray(r[..., :3].astype('uint8')); v = np.array(rgb)
    v[~al] = v[al].mean(0); v = np.array(Image.fromarray(v).quantize(kleuren, Image.MEDIANCUT, dither=Image.NONE).convert('RGB')).astype(float)
    q = Doek(w + 2, h + 2); q.a[1:-1, 1:-1] = v; q.al[1:-1, 1:-1] = al * 255.; q.a[q.al == 0] = 0; return q.rand(rand) if rand else q
def koe(w, houding='staat', zaad=1):
    v = Verf(104, 68); X, Y = v.xx, v.yy; WIT, ZW = np.broadcast_to(hx('#f4e6d8'), v.a.shape), hx('#34283c'); vl = Image.new('L', (v.w * K, v.h * K)); g = ImageDraw.Draw(vl)
    VL = {1: [[(24, 10), (44, 10), (46, 20), (40, 29), (30, 27), (25, 19)], [(58, 8), (84, 0), (84, 20), (74, 30), (64, 28), (62, 18)], [(8, 14), (15, 14), (17, 24), (13, 33), (7, 30)]], 2: [[(10, 10), (30, 10), (32, 22), (24, 32), (12, 28)], [(44, 12), (62, 10), (60, 24), (54, 34), (46, 28)], [(74, 4), (100, 20), (100, 44), (80, 44), (72, 22)]]}[zaad]
    for p in VL: g.polygon([(x * K, y * K) for x, y in glad(p)], fill=255)
    kl = np.where(np.array(vl)[..., None] > 0, ZW, WIT); lig = houding == 'ligt'
    lijf = [(9, 19), (13, 13), (24, 12.5), (36, 15), (50, 15), (64, 11.5), (72, 11), (77, 20), (75, 31), (67, 38), (54, 41), (38, 42), (27, 39), (16, 36), (10, 28)]
    if not lig:
        for p in ([(20, 30), (28, 32), (26, 42), (23, 48), (24, 60), (20, 60), (19, 48), (20, 42)], [(68, 32), (75, 30), (75, 42), (73, 48), (74, 60), (70, 60), (70, 48), (69, 42)]): m = v.m(p); v.leg(m, '#a898a4', v.bolling(m, 1.2) - .25); v.leg(m & (Y > 57.5), '#2c2030')
        m = v.m([(26, 38), (36, 38), (37, 44), (31, 47), (26, 44)]); v.leg(m, '#eca49c', v.bolling(m, 1.5)); [v.leg(v.m([(a, 44), (a + 2, 44), (a + 1.6, 48.5), (a + .4, 48.5)], False), '#d88884') for a in (28, 32.5)]
    m = v.m([(11, 15), (13, 15), (9.5, 26), (9, 38), (10.5, 44), (7.5, 47), (6, 43), (7.5, 36), (7, 26)]); v.leg(m, '#c8b4b0', v.bolling(m, .8)); v.leg(m & (Y > 38), '#34283c')
    m = v.m(lijf); L = v.bolling(m, 5.5) + .12; L[(Y > 14) & (Y < 30) & (np.abs(X - 20 - (Y - 14) * .3) < 1)] -= .12; L[(np.abs(X - 63 - np.sin(Y / 6)) < .9) & (Y > 18)] -= .14; v.leg(m, kl, L)
    if lig:
        for p in ([(14, 34), (28, 34), (36, 40), (30, 44), (16, 44)], [(62, 36), (74, 34), (82, 40), (80, 44), (64, 44)]): m = v.m(p); v.leg(m, '#e8d8cc', v.bolling(m, 2))
    else:
        for p in ([(11, 24), (25, 27), (25, 36), (19, 42), (17, 48), (18, 60), (13.5, 60), (13, 48), (13.5, 42), (10, 34)], [(62, 28), (72, 28), (71, 40), (68.5, 46), (69.5, 60), (65, 60), (64.5, 47), (63, 40)]): m = v.m(p); boven = Y < 31; v.leg(m & ~boven, '#ecdccc', v.bolling(m, 1.8)); v.leg(m & (Y > 57.5), '#2c2030')
    if houding == 'graast': nek = [(62, 12), (72, 11), (82, 22), (91, 38), (88, 45), (80, 42), (73, 33), (66, 28)]; kop = [(83, 36), (90, 36), (94, 43), (96, 53), (94, 59), (89, 60), (86, 53), (82, 44)]; oor = [(83, 37), (78, 34), (74, 36), (78, 40)]; snuit = (Y > 54); oog = (90.5, 43.5); bles = np.abs(X - 92 - (Y - 40) * .2) < 1.6
    else: nek = [(62, 12), (70, 9), (77, 3), (84, 4), (85, 13), (80, 24), (74, 31), (66, 28)]; kop = [(77, 2), (84, .5), (90, 4), (96, 12), (100, 17), (99, 22), (94, 23), (87, 18), (80, 14)]; oor = [(79, 4), (74, 2), (69.5, 5), (75, 8.5)]; snuit = (X + Y * .5 > 105); oog = (87, 7.5); bles = np.abs((X - 84) * .8 - (Y - 1.5)) < 1.6
    m = v.m(nek); v.leg(m, kl, v.bolling(m, 4) + .05); m = v.m(kop); B = v.bolling(m, 2.4); v.leg(m, '#34283c', B + .08); v.leg(m & bles, '#f4e6d8', B); v.leg(m & snuit, '#e8a49c', B); m = v.m(oor); v.leg(m, '#34283c', v.bolling(m, 1) + .1); v.leg((X - oor[1][0] - 1) ** 2 + (Y - oor[1][1] - 3) ** 2 < 1.6, '#f0b0a0') # geel oormerk
    v.leg((X - oog[0]) ** 2 + (Y - oog[1]) ** 2 < 1.3, '#fff4d8'); v.leg((X - oog[0] - .2) ** 2 + (Y - oog[1]) ** 2 < .6, '#140c18'); return v.klein(w)
def molen(w): # achtkante stellingmolen: gemetselde voet, stelling, rieten lijf en kap. Geeft het doek; de as zit op 50%, 29%
    v = Verf(80, 124); X, Y = v.xx, v.yy; r = np.random.default_rng(3); ruis = np.asarray(Image.fromarray((r.random((v.h * 4, v.w * 4)) * 255).astype('uint8')).resize((v.w * K, v.h * K), Image.BICUBIC), float) / 255 - .5
    vak = lambda x0, x1, b0, b1, y0, y1: v.m([(40 + x0 * b0, y0), (40 + x1 * b0, y0), (40 + x1 * b1, y1), (40 + x0 * b1, y1)], False); ZIJ = [(-1, -.55, -.12), (-.55, .1, .3), (.1, .65, -.2), (.65, 1, -.62)]
    for a, b, l in ZIJ: m = vak(a, b, 17.5, 20, 82, 123); v.leg(m, '#b85c44', l + ruis * .3); v.leg(m & ((Y % 3 < .5) | ((X + (Y // 3 % 2) * 3) % 6 < .5)), '#8c4840', l)
    for a, b, l in ZIJ: m = vak(a, b, 9.5, 17, 38, 82); v.leg(m, '#8c6c58', l + ruis * .5 + np.where(Y % 7 < .8, -.25, 0)); 
    for a in (-1, -.55, .1, .65, 1): p = [(40 + a * 9.5 - .5, 38), (40 + a * 9.5 + .5, 38), (40 + a * 17 + .6, 82), (40 + a * 17 - .6, 82)]; v.leg(v.m(p, False), '#f0dcc0', -.1 if a < .3 else -.45)
    for x, y, a, b in ((37, 52, 5, 7), (35, 66, 6, 8), (34, 88, 6, 8)): v.leg(v.m([(x - 1, y - 1), (x + a + 1, y - 1), (x + a + 1, y + b + 1), (x - 1, y + b + 1)], False), '#f8ecd8'); m = v.m([(x, y), (x + a, y), (x + a, y + b), (x, y + b)], False); v.leg(m, '#ffd468'); v.leg(m & ((np.abs(X - x - a / 2) < .45) | (np.abs(Y - y - b / 2) < .45)), '#f8ecd8')
    v.leg(v.m([(33, 103), (43, 103), (43, 123), (33, 123)], False), '#f0dcc0'); m = v.m([(34.2, 104.4), (41.8, 104.4), (41.8, 123), (34.2, 123)], False); v.leg(m, '#246050'); v.leg(m & (np.abs(X - 38) < .4), '#123c34')
    for i in range(7): x = 16 + i * 8; v.leg(v.m([(x - .6, 84), (x + .6, 84), (40 + (x - 40) * .72 + .6, 95), (40 + (x - 40) * .72 - .6, 95)], False), '#5c3428') # schoren
    m = v.m([(12, 81.5), (68, 81.5), (66, 85), (14, 85)], False); v.leg(m, '#a86c44', np.where(Y < 82.6, .5, -.2)); m = v.m([(12, 73.5), (68, 73.5), (68, 75), (12, 75)], False); v.leg(m, '#f8e8cc', -((X - 12) / 90))
    for i in range(12): x = 12.6 + i * 5; v.leg(v.m([(x - .5, 74), (x + .6, 74), (x + .6, 82), (x - .5, 82)], False), '#f8e8cc', -((x - 12) / 90))
    m = v.m([(27, 39), (28, 31), (33, 25), (41, 22), (49, 26), (54, 33), (54, 39)]); v.leg(m, '#7c5c50', v.bolling(m, 4) + ruis * .4); v.leg(v.m([(27, 38), (54, 38), (54, 40.5), (27, 40.5)], False), '#f0dcc0'); m = v.m([(34, 29), (46, 29), (47, 37), (33, 37)], False); v.leg(m, '#246050'); v.leg(m & (Y < 30.2), '#f8ecd8'); return v.klein(w, 30)
def wieken(w, hoek): # vier wieken met hekwerk; de zeilen half opgerold
    v = Verf(96, 96); X, Y = v.xx - 48, v.yy - 48
    for i in range(4):
        a = hoek + i * math.pi / 2; r, z = X * math.cos(a) + Y * math.sin(a), -X * math.sin(a) + Y * math.cos(a); l = -.35 * (math.sin(a) > .3) + .1
        lat = (r > 12) & (r < 46) & (z > 0) & (z < 9.4) & ((np.abs((r - 12) % 4.2 - .7) < .7) | (np.abs(z - 9) < .6) | (np.abs(z - 5) < .5)); v.leg(lat, '#c89c74', l); v.leg((r > 12) & (r < 46) & (z > .8) & (z < 4.8 - (r - 12) * .03), '#f8e8cc', l + np.sin(r * 1.5) * .12); v.leg((r > 12) & (r < 46) & (z > -2.4) & (z < -.6), '#b87c58', l); v.leg((r > 0) & (r < 47) & (np.abs(z) < 1.2), '#5c3430', l + .1); v.leg((r > 38) & (r < 47) & (np.abs(z) < 1.2), '#f4e4d0', l)
    v.leg(X * X + Y * Y < 12, '#3c2430'); v.leg((X + .6) ** 2 + (Y + .8) ** 2 < 3, '#e8b860'); return v.klein(w, 14, '#30182c')
def kerk(schaal): # uitgesneden uit het eigen plaatje van de kerk, met avondlicht
    im = Image.open('src/images/kerk/kerk.webp').convert('RGB'); p = [(299, 440), (299, 300), (303, 298), (303, 212), (352, 142), (352, 123), (369, 123), (370, 136), (399, 115), (401, 62), (396, 48), (414, 48), (409, 62), (409, 113), (443, 104), (443, 87), (463, 87), (463, 112), (482, 160), (503, 208), (503, 260), (785, 208), (806, 330), (806, 512), (372, 440)]
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(p, fill=255); a = np.dstack([np.array(im), np.array(m)])[44:514, 296:810]; h, w = a.shape[:2]; f = a.astype(float); lucht = (f[..., 2] > f[..., 0] + 6) & (np.mgrid[0:h, 0:w][0] < 250) & (f[..., 2] > 130); f[lucht, 3] = 0
    g = f[..., :3].mean(2, keepdims=True); f[..., :3] = np.clip((g + (f[..., :3] - g) * .74) * np.array([1.05, .95, .86]) + np.array([6, 2, 10]), 0, 255); return pixels(Image.fromarray(f.astype('uint8')), round(w * schaal), round(h * schaal), 34, '#30142c')
def bord(w, h, goud=False, zaad=3): # houten knop: gesneden lijst, planken met nerf, koperen spijkers
    q = Doek(w, h); X, Y = q.xx, q.yy; L = ['#38140f', '#5c2614', '#84401c', '#b0642c', '#d88c44', '#f8bc6c', '#ffe4a4'] if not goud else ['#6c2c0c', '#a04c10', '#cc7418', '#f09c28', '#fcc040', '#ffdc70', '#fff4b4']; V = ['#401a14', '#64301c', '#884624', '#a85c30', '#c47840', '#dc9858'] if not goud else ['#b8681c', '#dc8c24', '#f4ac34', '#fcc44c', '#ffd868', '#ffe88c']
    r = 7; dx, dy = np.maximum(0, np.maximum(r - X, X - (w - 1 - r))), np.maximum(0, np.maximum(r - Y, Y - (h - 1 - 3 - r))); dist = r - np.hypot(dx, dy); in_ = np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 4 - Y)); D = np.where((dx > 0) & (dy > 0), dist, in_)
    onder = np.roll(D >= 0, 3, 0) | (D >= 0); q.zet(onder, '#1c0a10'); q.zet(D >= 1, L[1]); boven = (Y - X * h / w < 0) & (Y + X * h / w < h) | (X < h * .5) & (Y < h - X - 3) # lichtkant
    n = q.ruis(26, 1.7, zaad, 2); prof = np.interp(D, [1, 2, 3, 5, 6, 7], [.95, .75, .6, .5, .25, .1]); q.zet((D >= 1) & (D < 8), q.trap(prof + np.where(boven, .12, -.22) + (n - .5) * .3, L, .5)); q.zet((D >= 6.5) & (D < 8), '#38140f' if not goud else '#7c3808')
    pl = (h - 20) / 2 if h > 45 else 99; j = ((Y - 8) // pl); u = (Y - 8) % pl; g = q.ruis(34, 2.1, zaad + 7, 3) + np.sin((Y + q.ruis(50, 8, zaad + 2) * 14) * 1.3) * .07; m = D >= 8; q.zet(m, q.trap(.62 + (g - .5) * 1.0 - (Y - h / 2) / h * .35 + (j % 2) * .06, V, .55)); q.zet(m & (D < 9.5) & boven, L[0], .45); q.zet(m & (u < 1) & (Y > 10), V[0]); q.zet(m & (u >= 1) & (u < 2) & (Y > 10), V[-1], .5)
    for a in (3, w - 7):
        for b in (3, h - 10): q.rect(a, b, 5, 5, '#38140f'); q.bol(a + 2, b + 2, 1.8, 1.8, ['#a85c18', '#f0b040', '#ffe890', '#ffffff'], None, 1.1)
    return q
def stip(q, x, y, w, h, c): q.a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = c; q.al[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = 255
LOOF = ['#0c2026', '#123428', '#1f5230', '#357538', '#639a3c', '#a8c04c', '#f0dc7c']; LOOF = [hx(c) for c in LOOF]
def loof(w, h, bollen, zaad=1, cols=LOOF, licht=0, bloei=None, dicht=1., bl=.07): # gebladerte van losse blaadjes, avondzon van links
    q = Doek(w, h); g = np.random.default_rng(zaad); y0, y1 = min(b[1] - b[3] for b in bollen), max(b[1] + b[3] for b in bollen)
    for x, y, a, b in bollen: q.ovaal(x, y, a, b, cols[0])
    for x, y, a, b in sorted(bollen, key=lambda b: b[1] + b[3]):
        n = int(a * b * 1.15 * dicht); t, r = g.random(n) * 2 * math.pi, np.sqrt(g.random(n)); px, py = np.cos(t) * r, np.sin(t) * r; o = np.argsort(py)
        for u, v in zip(px[o], py[o]):
            l = 2.7 - u * 1.35 - v * 1.25 - ((y + v * b - y0) / (y1 - y0) - .45) * 1.3 + (g.random() - .5) * 1.6 + licht; k = int(np.clip(round(l), 1, len(cols) - 1)); X, Y = int(x + u * a), int(y + v * b); s = int(g.integers(4))
            stip(q, X + 1, Y + 1, 2, 1, cols[k - 1]); stip(q, X, Y, [3, 2, 1, 2][s], [1, 2, 2, 1][s], cols[k])
            if bloei and g.random() < bl and l > 1.6: c = bloei[int(g.integers(len(bloei)))]; stip(q, X, Y - 1, 2, 2, hx(c)); stip(q, X, Y - 1, 1, 1, hx(c) * .5 + 127)
    return q
def kroon(cx, cy, rx, ry, n, zaad, maat=.42):
    g = np.random.default_rng(zaad); l = [(cx, cy, rx * .7, ry * .7)]
    for i in range(n): a = i / n * 2 * math.pi + g.random() * .5; r = .56 + g.random() * .14; s = maat * (.8 + g.random() * .5); l.append((cx + math.cos(a) * rx * r, cy + math.sin(a) * ry * r, rx * s, ry * s))
    return l
def stam(q, x, y0, y1, br): # kronkelende stam met avondlicht aan de linkerkant
    for y in range(y0, y1): k = (y - y0) / (y1 - y0); b = br * (.8 + .5 * k ** 6 + .2 * k); m = x + math.sin(y * .05) * br * .25; r = np.arange(int(m - b), int(m + b)); u = (r - m + b) / (2 * b); l = np.interp(u, [0, .12, .5, 1], [.95, .8, .4, .08]) + np.random.default_rng((y // 3) * 7 + x).random(len(r)) * .25 - .1; c = np.array([hx(c) for c in ['#1c1018', '#3c2220', '#6c3c28', '#a8683c', '#eca85c']]); q.a[y, r] = c[np.clip((l * 5).astype(int), 0, 4)]; q.al[y, r] = 255
if __name__ == '__main__':
    s = Doek(700, 330, '#7c9c54'); x = 6
    for q in (koe(60), koe(60, 'graast', 2), koe(52, 'ligt', 1), koe(30, 'staat', 2), molen(74), wieken(84, .4), wieken(84, .9)): s.op(q, x, 8); x += q.w + 6
    s.op(kerk(.3), 6, 140); s.op(bord(212, 60, True), 190, 150); s.op(bord(150, 60), 190, 220); s.op(bord(104, 32), 360, 230); s.img().convert('RGB').resize((1400, 660), 0).save('/tmp/w/delen.png')
