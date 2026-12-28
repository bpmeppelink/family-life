# Tekent het decor voor biertje tappen (studiogames.js, bier): de messing tap op de bar in de studio.
# Gebruik: python3 scripts/tap.py  ->  src/images/spel/tap.webp (decor), tap-los.webp (hendel, bier en glas naast elkaar)
import math
import numpy as np
from PIL import Image
W, H = 264, 176; yy, xx = np.mgrid[0:H, 0:W].astype(float); hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
B = np.tile(np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16, (50, 70))[:H, :W]
def ramp(v, cols, d=.8): return np.array([hx(c) for c in cols])[np.clip(np.floor(v * (len(cols) - 1) + B[:v.shape[0], :v.shape[1]] * d + .1), 0, len(cols) - 1).astype(int)]
def noise(sx, sy, seed):
    r = np.random.default_rng(seed); g = r.random((int(H / sy) + 3, int(W / sx) + 3)); X, Y = xx / sx, yy / sy; i, j = X.astype(int), Y.astype(int); f, e = X - i, Y - j; f = f * f * (3 - 2 * f); e = e * e * (3 - 2 * e)
    return (g[j, i] * (1 - f) + g[j, i + 1] * f) * (1 - e) + (g[j + 1, i] * (1 - f) + g[j + 1, i + 1] * f) * e
a = np.zeros((H, W, 3))
def put(m, c): a[m] = c[m]
def rect(x, y, w, h, c): a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = hx(c)
MES = ['#2c140c', '#5a2e10', '#8c5418', '#bc8028', '#e0ac40', '#f8d878', '#fffbe0']
metal = lambda t: np.interp(t, [0, .08, .2, .3, .42, .6, .78, .9, 1], [.1, .4, .8, 1.02, .72, .5, .22, .42, .08])
def buis(x, y, w, h, cols=MES, k=0): # staande ronde buis
    m = (xx >= x) & (xx < x + w) & (yy >= y) & (yy < y + h); put(m, ramp(np.clip(metal((xx - x + .5) / w) + k, 0, 1), cols, .55)); rect(x - 1, y, 1, h, '#1c0c0c'); rect(x + w, y, 1, h, '#1c0c0c')
def ligt(x, y, w, h, cols=MES): # liggende ronde buis
    m = (xx >= x) & (xx < x + w) & (yy >= y) & (yy < y + h); put(m, ramp(np.clip(metal((yy - y + .5) / h), 0, 1), cols, .55)); rect(x, y - 1, w, 1, '#1c0c0c'); rect(x, y + h, w, 1, '#1c0c0c')
def bol(cx, cy, r, ry=None, cols=MES):
    ry = ry or r; d = ((xx - cx) / r) ** 2 + ((yy - cy) / ry) ** 2; a[(((xx - cx) / (r + 1)) ** 2 + ((yy - cy) / (ry + 1)) ** 2 <= 1)] = hx('#1c0c0c'); l = 1 - np.hypot((xx - cx) / r + .35, (yy - cy) / ry + .4) * .75; put(d <= 1, ramp(np.clip(l + (d > .75) * (yy > cy) * .15, 0, 1), cols, .55))

# de wand van de studio
pl = np.floor(yy / 13); kn = np.random.default_rng(4).random((30, 30))[pl.astype(int), ((xx + pl * 37) / 70).astype(int)]
put(yy < 140, ramp(np.clip(.2 + kn * .28 + noise(16, 2, 8) * .3 - (yy % 13 > 11) * .4 + (yy % 13 < 1) * .15, 0, 1), ['#141826', '#1e2638', '#2a364c', '#38485f', '#4a5d76']))
# neonletters
F = {'B': ['1110', '1001', '1110', '1001', '1110'], 'I': ['111', '010', '010', '010', '111'], 'E': ['1111', '1000', '1110', '1000', '1111'], 'R': ['1110', '1001', '1110', '1010', '1001']}
neon = np.zeros((H, W), bool); X = 6
for ch in 'BIER':
    for j, r in enumerate(F[ch]):
        for i, c in enumerate(r):
            if c == '1': neon[58 + j * 4:62 + j * 4, X + i * 2:X + i * 2 + 2] = True
    X += len(F[ch][0]) * 2 + 3
glow = np.zeros((H, W))
for s in (3, 7, 14):
    q = neon.astype(float); k = np.exp(-np.arange(-3 * s, 3 * s + 1) ** 2 / (2 * s * s)); k /= k.sum(); q = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, q); q = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 1, q); glow += q
glow = np.floor(np.clip(glow, 0, 1.6) * 6 + B * .9) / 6; a += np.array([210, 110, 24]) * glow[..., None] * .55
e = neon & ~(np.roll(neon, 1, 0) & np.roll(neon, -1, 0) & np.roll(neon, 1, 1) & np.roll(neon, -1, 1)); a[neon] = hx('#fff4b0'); a[e] = hx('#ffb838')
# planken met flessen en glazen
def plank(y):
    rect(176, y, 88, 5, '#7c4824'); rect(176, y, 88, 1, '#e8b070'); rect(176, y + 1, 88, 1, '#b87840'); rect(176, y + 5, 88, 1, '#1c0c0c'); a[y + 6:y + 11, 178:264] *= .62; [rect(x, y + 6, 3, 6, '#5a3018') for x in (186, 250)]
plank(62); plank(104)
FL = [('#17401f', '#2f7a34', '#8cd878'), ('#5a2410', '#a8501c', '#f0a858'), ('#6c4a10', '#d09c28', '#fff0a0'), ('#48122a', '#902c50', '#f08ca0'), ('#1c3c5c', '#3c80a8', '#b0e4f8')]
for i in range(8):
    x = 180 + i * 10; d, m, l = FL[(i * 2 + 1) % 5]; h = 20 + (i * 5) % 4; y = 62 - h
    rect(x - 1, y, 9, h, '#120a14'); rect(x + 1, y - 11, 5, 12, '#120a14'); rect(x, y, 7, h, m); rect(x + 5, y, 2, h, d); rect(x, y, 1, h, d); rect(x + 1, y + 1, 1, h - 3, l); rect(x + 2, y - 9, 3, 11, m); rect(x + 4, y - 9, 1, 10, d); rect(x + 2, y - 8, 1, 7, l); rect(x + 2, y - 11, 3, 3, '#e0ac40' if i % 2 else '#c83830'); rect(x, y + 8, 7, 8, '#f4e8c8'); rect(x, y + 15, 7, 1, '#c0a878'); rect(x + 2, y + 10, 3, 3, ['#c83830', '#2c6ca8', '#388048'][i % 3])
for i in range(7):
    x = 181 + i * 11; y = 86; a[y:104, x:x + 8] = a[y:104, x:x + 8] * .45 + hx('#a8c8dc') * .42; rect(x, y, 8, 1, '#e8f8ff'); rect(x, y, 1, 18, '#7c98ac'); rect(x + 7, y, 1, 18, '#58708a'); rect(x + 2, y + 2, 1, 13, '#f4fcff'); rect(x, 101, 8, 3, '#88a8bc'); rect(x + 1, 101, 6, 1, '#e8f8ff')
# warm licht van boven
sp = np.clip(1 - np.abs(xx - 130) / (34 + yy * .55), 0, 1) * (yy < 140); a *= 1 + (np.floor(sp * 4 + B * .9) / 4)[..., None] * np.array([.55, .4, .16])
# de bar
BY = 138; g = noise(46, 2.2, 5) * .6 + noise(9, 1.3, 6) * .4; put((yy >= BY - 4) & (yy < BY + 14), ramp(np.clip(.22 + g * .5 + np.exp(-((xx - 130) / 70) ** 2) * .28 - (yy > BY + 9) * .2, 0, 1), ['#3c1c10', '#68341a', '#985426', '#c47c3a', '#e8a85c', '#ffd898']))
rect(0, BY - 4, W, 1, '#ffe0a8'); rect(0, BY + 10, W, 1, '#ffd898'); rect(0, BY + 11, W, 3, '#a05c2c'); rect(0, BY + 14, W, 2, '#1c0c0c')
put(yy >= BY + 16, ramp(np.clip(.1 + noise(3, 30, 7) * .5 + noise(12, 40, 9) * .3 - (yy - BY - 16) / 90, 0, 1), ['#24100c', '#401e10', '#643218', '#884a24', '#a8683a']))
for x in range(-8, W, 68): rect(x, BY + 16, 3, 30, '#1c0c0c'); rect(x + 3, BY + 16, 1, 30, '#a8683a'); rect(x + 10, BY + 21, 50, 1, '#1c0c0c'); rect(x + 10, BY + 22, 50, 1, '#a8683a')
for x in range(0, W, 1): # koperen stang langs de bar
    if BY + 27 < H: a[BY + 27:BY + 32, x] = [hx(c) for c in ('#8c5418', '#fffbe0', '#e0ac40', '#8c5418', '#2c140c')]
# spiegeling van de tap in het hout
ref = (np.abs(xx - 64) < 13) & (yy >= BY) & (yy < BY + 9); a[ref] = a[ref] * .6 + hx('#f8d878') * .3
# gitaarversterker op de hoek van de bar, want dit is een studio
rect(-1, 98, 39, 38, '#120a14'); rect(0, 99, 37, 36, '#30303c'); rect(0, 99, 37, 1, '#6c7084'); rect(36, 99, 1, 36, '#1c1c26'); rect(2, 101, 33, 7, '#d8a83c'); rect(2, 101, 33, 1, '#fff0a0'); rect(2, 107, 33, 1, '#7c5414')
for i in range(6): rect(4 + i * 5, 103, 3, 3, '#1c0c0c'); rect(5 + i * 5, 103, 1, 1, '#f8f0dc')
rect(2, 110, 33, 23, '#1c1420'); put((xx >= 3) & (xx < 34) & (yy >= 111) & (yy < 132), ramp(np.where((xx + yy) % 2 == 0, .62, .25) + np.clip(1 - np.hypot(xx - 14, yy - 118) / 26, 0, 1) * .3, ['#241a20', '#4c3a34', '#7c6450', '#a88c6c'], .2)); rect(5, 128, 12, 3, '#d8a83c'); rect(5, 128, 12, 1, '#fff0a0')
# lekbak
rect(90, BY - 5, 90, 9, '#1c0c0c'); m = (xx >= 91) & (xx < 179) & (yy >= BY - 4) & (yy < BY + 3); put(m, ramp(np.clip(.75 - (yy - BY + 4) * .1 + np.cos(xx / 9) * .14, 0, 1), ['#2c3444', '#58647c', '#8c9ab0', '#c4d0e0', '#ffffff'])); rect(92, BY - 4, 86, 1, '#ffffff')
for x in range(95, 176, 5): rect(x, BY - 2, 3, 2, '#141824'); rect(x, BY, 3, 1, '#dce8f4')
# de tap: voet, zuil, bol en arm
buis(44, BY - 7, 42, 6); rect(43, BY - 8, 44, 1, '#1c0c0c'); rect(43, BY - 1, 44, 1, '#1c0c0c'); buis(48, BY - 13, 34, 5); rect(47, BY - 14, 36, 1, '#1c0c0c'); buis(52, BY - 17, 26, 3)
buis(55, 60, 20, 61); buis(52, 74, 26, 4); rect(52, 73, 26, 1, '#1c0c0c'); rect(52, 78, 26, 1, '#1c0c0c'); buis(52, 112, 26, 4); rect(52, 111, 26, 1, '#1c0c0c'); rect(52, 116, 26, 1, '#1c0c0c')
ligt(74, 46, 62, 11); buis(84, 44, 5, 15); buis(108, 44, 4, 15); bol(65, 51, 14, 13); buis(60, 34, 10, 5); bol(65, 31, 5)
# emaillen schildje met een kippetje
d = np.hypot(xx - 65, yy - 95); a[d <= 13.5] = hx('#1c0c0c'); put(d <= 12.6, ramp(np.clip(.9 - np.hypot(xx - 60, yy - 89) / 24, 0, 1), MES, .5)); a[d <= 10.2] = hx('#7c1c1c'); a[d <= 9.4] = hx('#f8f0dc')
for j, r in enumerate(['....rr...', '....www..', 'w...wkwyy', 'ww.wwww..', 'wwwwwww..', '.wwwwww..', '..wwww...', '...y.y...']):
    for i, c in enumerate(r):
        if c != '.': rect(61 + i, 91 + j, 1, 1, {'r': '#d83030', 'w': '#b86a30', 'k': '#1c0c0c', 'y': '#f0a020'}[c])
# kraan met tuit
buis(124, 42, 16, 19); rect(123, 41, 18, 1, '#1c0c0c'); rect(123, 61, 18, 1, '#1c0c0c'); buis(122, 50, 20, 4); buis(128, 62, 8, 7); rect(127, 69, 10, 1, '#1c0c0c'); rect(129, 68, 6, 1, '#2c140c')
Image.fromarray(a.clip(0, 255).astype('uint8')).save('src/images/spel/tap.webp', lossless=True)

# losse delen: hendel (16x34 op 0,0), bier (54x60 op 20,0) en de voorkant van het glas (88x72 op 80,0)
a = np.zeros((H, W, 3)); al = np.zeros((H, W)); HOUT = ['#24100c', '#4c2412', '#7c4020', '#b0662e', '#dc9850', '#ffd898']
def kegel(x, y0, y1, br, cols):
    for y in range(y0, y1):
        w = br(y); l = int(round(x - w / 2)); r = int(round(x + w / 2))
        for X in range(l - 1, r + 1):
            if 0 <= X < W: a[y, X] = hx('#1c0c0c') if X in (l - 1, r) else ramp(np.full((H, W), np.clip(metal((X - l + .5) / (r - l)), 0, 1)), cols, .5)[y, X]; al[y, X] = 255
kegel(8, 1, 24, lambda y: 6 + 5 * math.sin(min(1, (y - 0) / 9) * math.pi / 2) - max(0, y - 9) * .3, HOUT); a[0, 5:11] = hx('#1c0c0c'); al[0, 5:11] = 255; kegel(8, 24, 28, lambda y: 9, MES); kegel(8, 28, 34, lambda y: 5, MES)
gl = np.interp(xx - 20, [0, 5, 13, 26, 42, 50, 54], [.35, .78, 1, .74, .5, .3, .5]); m = (xx >= 20) & (xx < 74) & (yy < 60); put(m, ramp(np.clip(gl - .1 + yy / 60 * -.16 + noise(14, 9, 3) * .16, 0, 1), ['#7c3c0c', '#ac5c10', '#d88418', '#f0ac2c', '#fcd050', '#fff0a0'])); al[m] = 255
def veeg(x, y, w, h, c, k): a[y:y + h, x:x + w] = hx(c); al[y:y + h, x:x + w] = k
o = 80 # glas: binnenkant loopt van o+4 tot o+58, van y=4 tot 64
veeg(o + 1, 4, 3, 64, '#c8e4f4', 190); veeg(o, 4, 1, 64, '#28384c', 255); veeg(o + 1, 5, 1, 60, '#ffffff', 230); veeg(o + 58, 4, 3, 64, '#7c9cb4', 200); veeg(o + 61, 4, 1, 64, '#28384c', 255); veeg(o + 1, 64, 60, 5, '#b8d4e4', 235); veeg(o + 1, 64, 60, 1, '#f8ffff', 255); veeg(o + 1, 68, 60, 1, '#6c88a0', 255); veeg(o + 1, 69, 60, 1, '#28384c', 255)
veeg(o + 1, 3, 60, 2, '#e8f8ff', 235); veeg(o, 2, 62, 1, '#28384c', 255); veeg(o + 5, 4, 52, 1, '#90b0c4', 170)
for x in (12, 27, 42): # geslepen vakken
    for y in (12, 37):
        veeg(o + x, y, 11, 21, '#fff8d8', 26); veeg(o + x, y, 1, 21, '#fff8d8', 120); veeg(o + x, y, 11, 1, '#fff8d8', 110); veeg(o + x + 10, y + 1, 1, 20, '#5a2e10', 70); veeg(o + x + 1, y + 20, 10, 1, '#5a2e10', 70)
veeg(o + 7, 9, 3, 50, '#ffffff', 170); veeg(o + 11, 9, 1, 30, '#ffffff', 90)
r = np.random.default_rng(6) # druppels op het koude glas
for _ in range(26): X, Y = o + 5 + int(r.integers(0, 52)), 24 + int(r.integers(0, 38)); veeg(X, Y, 1, 2, '#ffffff', 210); veeg(X, Y + 2, 1, 1, '#9c6420', 120)
ox, oy = o + 62, 34; d1 = np.hypot((xx - ox) / 21, (yy - oy) / 25); d2 = np.hypot((xx - ox) / 12.5, (yy - oy) / 16.5); m = (d1 <= 1) & (d2 >= 1) & (xx >= ox) & (yy < 72) # dik glazen oor
rand = m & ((np.hypot((xx - ox) / 20, (yy - oy) / 24) > 1) | (np.hypot((xx - ox) / 13.5, (yy - oy) / 17.5) < 1)); a[m] = hx('#a4c4d8'); al[m] = 215; q = np.hypot((xx - ox) / 17.5, (yy - oy) / 21.5); a[m & (q > .97) & (q < 1.05) & (yy < 46)] = hx('#ffffff'); a[m & (q < .9)] = hx('#6c8ca4'); a[rand] = hx('#28384c'); al[rand] = 255
Image.fromarray(np.dstack([a.clip(0, 255), al]).astype('uint8')).crop((0, 0, 168, 72)).save('src/images/spel/tap-los.webp', lossless=True)
