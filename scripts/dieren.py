# De dieren voor op het stuk grond rechts van de tuin, plus bijenkast, voerbak en melkemmer. Elk dier wordt een keer groot getekend:
# groot voor in de winkel (src/images/winkel) en verkleind voor in de wei (src/images/dieren.webp). Gebruik: python3 scripts/dieren.py
import os
from kunst import *
G = 72; UIT = 'src/images/winkel'; wereld = {}; K = 4
WIT = ['#6c6878', '#a09cac', '#cfccd4', '#efece8', '#ffffff']; ZWART = ['#0c0a12', '#1a1822', '#2a2834', '#403e4c', '#686474']; ROZE = ['#8c3c50', '#c46c7c', '#ec9ca4', '#fcc4c4', '#ffe8e4']
WOL = ['#8c7c74', '#beb09c', '#e2d8c4', '#f8f2e4', '#ffffff']; BRUIN = ['#3c1c14', '#6c3820', '#a06034', '#cc9054', '#f0c488']; HOEF = '#2c2028'; GRAS = ['#143820', '#20582c', '#348038', '#58b044', '#94d860']; GOUD = ['#5c3008', '#9c5c10', '#d89020', '#f8c040', '#ffec98']
def lijf(d, cx, cy, rx, ry, C, p=2.6, k=0., vlek=None): # rond lijf met licht van linksboven; vlek = (masker, kleuren)
    u, v = (d.X - cx) / rx, (d.Y - cy) / ry; m = np.abs(u) ** p + np.abs(v) ** p <= 1; l = .82 + k - v * .36 - np.maximum(0, u) * .16 - np.maximum(0, np.abs(v) - .55) * .5 - np.maximum(0, np.abs(u) - .8) * .5
    d.zet(m, d.trap(l, C, .35)); vlek is not None and d.zet(m & vlek[0], d.trap(l - .06, vlek[1], .35)); return m
def poot(d, x, y0, y1, w, C, dx=0, ver=False, knie=0): # ver = aan de andere kant, dus donkerder
    ym = (y0 + y1) / 2; c = C[1] if ver else C[3]; a = x + dx * .45 + knie
    d.poly([(x - w * .62, y0), (x + w * .62, y0), (a + w * .5, ym), (a - w * .5, ym)], c); d.poly([(a - w * .5, ym), (a + w * .5, ym), (x + dx + w * .46, y1), (x + dx - w * .46, y1)], c)
    if not ver: d.poly([(x + w * .1, y0), (x + w * .62, y0), (a + w * .5, ym), (x + dx + w * .46, y1), (x + dx + w * .1, y1), (a + w * .1, ym)], C[2])
    d.rect(x + dx - w * .55, y1 - 1.5, w * 1.2, 1.6, HOEF)
OOG = [1.]; PRIK = [] # kleine dieren krijgen naar verhouding grotere ogen, anders verdwijnen ze
def oog(d, x, y, r=.95, dicht=False):
    r *= OOG[0]; dicht or PRIK.append((x, y, RAND))
    if dicht: d.lijn(x - 1, y, x + 1, y + .3, RAND, .55); return
    d.ovaal(x, y, r, r * 1.1, RAND); d.ovaal(x - r * .3, y - r * .4, r * .38, r * .38, '#ffffff')
STAP = {'sta': (0, 0, 0, 0), 'loop0': (2.4, -2.2, -2.2, 2.4), 'loop1': (.4, -.3, .3, -.4), 'loop2': (-2.2, 2.4, 2.4, -2.2), 'eet': (0, 0, .6, -.4), 'lig': None}
def koe(m, f='sta', C=WIT, V=ZWART):
    d = Maat(44, 34, m); lig = f == 'lig'; z = 9 if lig else 0; s = STAP[f]
    if not lig: [poot(d, x, 20, 32.2, 2.9, C, s[i], True) for i, x in ((1, 14.2), (3, 28.2))]
    d.lijn(6.6, 10 + z, 4.2, 14 + z, C[1], 1.5); d.lijn(4.2, 14 + z, 4.4, 20 + z * .7, C[1], 1.3); d.ovaal(4.4, 21.5 + z * .7, 1.5, 2.2, V[1])
    if not lig: d.bol(15.6, 23, 3.6, 2.6, ROZE, ROZE[0]); d.rect(14, 25, .9, 1.6, ROZE[1]); d.rect(16.6, 25, .9, 1.6, ROZE[1])
    vl = d.el(12, 11 + z, 5.4, 5) | d.el(21.5, 17.5 + z, 5, 4.2) | d.el(26, 9 + z, 3.4, 3.2) | d.el(8, 20 + z, 2.6, 2.6)
    lijf(d, 18, 15 + z, 12.4, 8, C, 2.8, vlek=(vl, V))
    if lig: [(d.bol(x, 31.2, 4, 1.7, C, None), d.rect(x + 3, 30.4, 1.6, 2, HOEF)) for x in (13, 25)]
    else: [poot(d, x, 19.6, 33, 3.3, C, s[i]) for i, x in ((0, 9.2), (2, 23.8))]
    hx_, hy_ = (32.6, 24.4) if f == 'eet' else (34.4, 8.6 + z * .9)
    d.poly([(26, 8 + z), (hx_ - 2, hy_ - 3), (hx_ + 1, hy_ + 3.4), (28, 20 + z)], C[2]); d.poly([(26, 8 + z), (hx_ - 2, hy_ - 3), (hx_ - 1, hy_), (28, 13 + z)], V[1])
    for q in (-1, 1): d.poly([(hx_ - 1 + q * 1.6, hy_ - 3.6), (hx_ - .2 + q * 3.8, hy_ - 6.6), (hx_ + .6 + q * 2, hy_ - 3)], '#f0e0b8')
    d.bol(hx_ - 4.2, hy_ - 1.8, 2.5, 1.4, V, None); d.bol(hx_ + 4, hy_ - 2.4, 1.9, 1.2, V, None)
    lijf(d, hx_, hy_, 3.9, 4.6, V, 2.4, .05); d.poly([(hx_ - .3, hy_ - 4), (hx_ + 1.5, hy_ - 4), (hx_ + 1.9, hy_ + 3), (hx_ - .3, hy_ + 3)], C[4]); lijf(d, hx_ + 1.4, hy_ + 4.2, 3.9, 2.8, ROZE, 2.4, .1)
    d.ovaal(hx_ + .2, hy_ + 3.9, .55, .7, ROZE[0]); d.ovaal(hx_ + 3, hy_ + 3.9, .55, .7, ROZE[0]); oog(d, hx_ - 1.5, hy_ - .8, dicht=lig); oog(d, hx_ + 2.7, hy_ - .8, .8, lig)
    d.lijn(28.4, 19 + z, 32, 16.4 + z * .9, '#a03028', 1.1) if f != 'eet' else None
    f != 'eet' and (d.bol(31.2, 18.6 + z * .8, 1.5, 1.7, GOUD, GOUD[0])); return d
def geit(m, f='sta', C=BRUIN):
    d = Maat(34, 31, m); lig = f == 'lig'; z = 9 if lig else 0; s = STAP[f]; B = WIT
    if not lig: [poot(d, x, 18, 29.4, 2, C, s[i] * .8, True) for i, x in ((1, 12), (3, 22))]
    d.poly([(6.6, 10 + z), (3.4, 5.4 + z), (5.6, 5.4 + z), (9, 9.6 + z)], C[3])
    if not lig: d.bol(12.4, 20.4, 2.4, 2, ROZE, ROZE[0])
    lijf(d, 14, 14 + z, 9, 6.2, C, 2.6, vlek=((d.X > 10) & (d.X < 15.4) | d.el(20, 18 + z, 5, 4), B))
    if lig: [(d.bol(x, 28.6, 3.4, 1.4, C, None), d.rect(x + 2.4, 28, 1.4, 1.7, HOEF)) for x in (10, 19)]
    else: [poot(d, x, 17.6, 30, 2.3, C, s[i] * .8) for i, x in ((0, 7.4), (2, 18.4))]
    hx_, hy_ = (25.8, 21) if f == 'eet' else (26, 7.6 + z * .9)
    d.poly([(17.6, 9.4 + z), (hx_ - 2.4, hy_ - 1.6), (hx_ + .6, hy_ + 3), (21.4, 18 + z)], C[2]); d.poly([(17.6, 9.4 + z), (hx_ - 2.4, hy_ - 1.6), (hx_ - 1.6, hy_ + 1), (19, 13 + z)], C[3])
    for q in (0, 1.9): d.lijn(hx_ - 1 + q, hy_ - 2.4, hx_ - 2.6 + q, hy_ - 5.4, '#8c7c60' if q else '#b8a888', 1.2); d.lijn(hx_ - 2.6 + q, hy_ - 5.4, hx_ - 5 + q, hy_ - 6.4, '#8c7c60' if q else '#d8ccac', 1)
    d.poly([(hx_ - 2, hy_ - 1.8), (hx_ - 6.4, hy_ - .6), (hx_ - 5.4, hy_ + 1), (hx_ - 1.6, hy_ + .6)], C[1])
    lijf(d, hx_, hy_ - .2, 3, 2.9, C, 2.2, .06); d.poly([(hx_ - .6, hy_ - 1.6), (hx_ + 5, hy_ + 1), (hx_ + 5.2, hy_ + 3), (hx_ + 3.6, hy_ + 3.8), (hx_ - 1.4, hy_ + 2.4)], B[3]); d.poly([(hx_ + 3.8, hy_ + 1), (hx_ + 5.4, hy_ + 1.4), (hx_ + 5.2, hy_ + 2.4), (hx_ + 4, hy_ + 2.2)], ROZE[1])
    d.poly([(hx_ + 1, hy_ + 3.4), (hx_ + 3.2, hy_ + 3.6), (hx_ + 1.4, hy_ + 7)], B[2]); oog(d, hx_ + .6, hy_ - .2, .85, lig); return d
def schaap(m, f='sta', kaal=False):
    d = Maat(34, 28, m); lig = f == 'lig'; z = 8 if lig else 0; s = STAP[f]; S = ['#140e18', '#2c2430', '#463c48', '#685c68', '#94889a']; r = np.random.default_rng(5)
    if not lig: [poot(d, x, 18, 26.4, 2, S, s[i] * .7, True) for i, x in ((1, 12.2), (3, 21.4))]; [poot(d, x, 18, 27.2, 2.2, S, s[i] * .7) for i, x in ((0, 7.8), (2, 17.6))]
    if kaal: lijf(d, 14, 13.4 + z, 8.4, 5.6, ['#a88c84', '#d4b8ac', '#ecd8c8', '#fcf0e4', '#ffffff'], 2.5); [d.lijn(8 + i * 3, 9.4 + z, 7.4 + i * 3, 16 + z, '#d4b8ac', .5) for i in range(5)]
    else:
        P = [(14 + math.cos(a) * 9, 12.6 + z + math.sin(a) * 6) for a in np.arange(0, 6.28, .48)]; [d.ovaal(x, y, 3.5, 3.3, WOL[0]) for x, y in P]; d.ovaal(14, 12.6 + z, 10, 7.4, WOL[2])
        for x, y in sorted(P + [(8 + i * 4 + (j % 2) * 2, 8.6 + z + j * 3) for j in range(4) for i in range(4)], key=lambda q: q[1]):
            k = 1.06 - (y - 6 - z) / 24; d.zet(d.el(x, y, 3.1, 2.9), d.trap(k - np.hypot((d.X - x) / 3 + .4, (d.Y - y) / 3 + .45) * .34, WOL, .3))
    hx_, hy_ = (25, 20) if f == 'eet' else (25.6, 9.6 + z * .8)
    if kaal: d.poly([(19, 9.6 + z), (hx_ - 1, hy_ - 2), (hx_, hy_ + 3), (20, 17 + z)], '#ecd8c8')
    d.poly([(hx_ - 2, hy_ - 1.4), (hx_ - 6, hy_ + .2), (hx_ - 5, hy_ + 2), (hx_ - 1.4, hy_ + .8)], S[1]); lijf(d, hx_ + .6, hy_ + .8, 3.2, 4.2, S, 2.3, .06); d.poly([(hx_ + 3, hy_ - 1), (hx_ + 6, hy_ + .4), (hx_ + 5, hy_ + 1.6), (hx_ + 3, hy_ + .8)], S[2])
    if not kaal: [d.bol(hx_ + x, hy_ - 3 + abs(x) * .3, 2, 1.8, WOL, None) for x in (-1.6, 2, .3)]
    d.ovaal(hx_ + .4, hy_ + 3.6, .5, .4, ROZE[1]); d.ovaal(hx_ + 2, hy_ + 3.6, .5, .4, ROZE[1]); [(d.ovaal(hx_ + x, hy_ + .4, 1, 1.05, '#ffffff'), d.ovaal(hx_ + x + .2, hy_ + .5, .5, .65, RAND)) if not lig else d.lijn(hx_ + x - .8, hy_ + .6, hx_ + x + .8, hy_ + .6, S[4], .5) for x in (-.8, 2.2)]; lig or PRIK.extend((hx_ + x, hy_ + .3, '#f4f0ea') for x in (-.6, 2.4)); return d
def varken(m, f='sta', C=ROZE):
    d = Maat(36, 25, m); lig = f == 'lig'; z = 5.6 if lig else 0; s = STAP[f]
    if not lig: [poot(d, x, 16, 23.6, 3, C, s[i] * .6, True) for i, x in ((1, 11), (3, 22.4))]
    d.lijn(4.6, 10 + z, 2.6, 8.6 + z, C[1], 1.1); d.lijn(2.6, 8.6 + z, 3.4, 7 + z, C[1], 1.1); d.lijn(3.4, 7 + z, 1.4, 6.4 + z, C[1], 1)
    lijf(d, 15.4, 12 + z, 11.6, 7.4, C, 2.4, vlek=(d.el(10, 9 + z, 3.6, 3) | d.el(18.6, 15.4 + z, 2.8, 2.2), ['#5c2c34', '#844450', '#ac6470', '#cc8890', '#e8b0b0']))
    if not lig: [poot(d, x, 16, 24.2, 3.3, C, s[i] * .6) for i, x in ((0, 7.8), (2, 19.4))]
    else: [d.bol(x, 22.8, 2.8, 1.3, C, C[1]) for x in (10, 20)]
    hx_, hy_ = (27, 16.6) if f == 'eet' else (27.2, 10.4 + z)
    lijf(d, hx_, hy_, 5, 5.4, C, 2.3, .06); [d.poly([(hx_ + a, hy_ - 4), (hx_ + a + b, hy_ - 8), (hx_ + a + 3.4, hy_ - 3.8)], c) for a, b, c in ((-4.4, -.4, C[1]), (.8, 3, C[1]))]; d.poly([(hx_ - 3.6, hy_ - 4.2), (hx_ - 4, hy_ - 6.8), (hx_ - 1.8, hy_ - 4)], C[3])
    d.bol(hx_ + 4, hy_ + 1.4, 2.5, 2.3, ROZE[1:], ROZE[0]); d.ovaal(hx_ + 3.3, hy_ + 1.4, .5, .85, ROZE[0]); d.ovaal(hx_ + 5, hy_ + 1.4, .5, .85, ROZE[0]); oog(d, hx_ - .6, hy_ - 1.2, .85, lig); d.lijn(hx_ + .6, hy_ + 4, hx_ + 2.6, hy_ + 4.2, ROZE[0], .5); return d
def bijenkast(m):
    d = Maat(20, 26, m); H = ['#7c5c30', '#b08c50', '#dcb878', '#f4dca4', '#fff4d0']; [d.rect(x, 20, 2, 5.4, HOUT[1]) for x in (3, 15)]
    for i, y in enumerate((14.4, 8.6)): d.zet((d.X > 2) & (d.X < 18) & (d.Y > y) & (d.Y < y + 5.8), d.trap(.84 - d.X / 40 - (d.Y - y) / 22 + d.ruis(6, 1.2, 3 + i) * .14, H)); d.rect(2, y + 5.2, 16, .7, H[0]); d.rect(2, y, 16, .6, H[4]); d.ligt(8, y + 2, 4, 1.2, HOUT, MAT, None)
    d.rect(5, 18.2, 10, 1, RAND); d.rect(4, 19.6, 12, 1.2, HOUT[4]); d.poly([(0, 8.6), (2, 4.4), (18, 4.4), (20, 8.6)], CHROOM[2]); d.poly([(.6, 8), (2.4, 4.8), (10, 4.8), (9.6, 8)], CHROOM[4]); d.rect(0, 8, 20, 1, CHROOM[1])
    for x, y in ((3.6, 2.4), (15.4, 1.8), (18, 12)): d.ovaal(x, y, 1.2, .9, GOUD[3]); d.rect(x - .2, y - .9, .6, 1.7, RAND); d.ovaal(x - .2, y - 1.3, .8, .6, '#f0f8ff')
    return d
def bak(m, vol): # houten voerbak
    d = Maat(24, 12, m); d.rect(2, 7, 2.4, 5, HOUT[1]); d.rect(19.6, 7, 2.4, 5, HOUT[1]); d.poly([(0, 2.4), (24, 2.4), (21.4, 10), (2.6, 10)], HOUT[2]); d.poly([(0, 2.4), (24, 2.4), (23.4, 4.2), (.6, 4.2)], HOUT[4]); d.rect(2.4, 6.8, 19, .7, HOUT[1]); d.rect(1.6, 2.8, 20.8, 1.5, HOUT[0])
    if vol: r = np.random.default_rng(2); d.ovaal(12, 3, 10, 2.2, GOUD[1]); [d.lijn(x, 3.8, x + r.random() * 4 - 2, .4 + r.random() * 1.8, GOUD[2 + i % 3], .7) for i, x in enumerate(np.linspace(2.6, 21.4, 26))]
    return d
def emmer(m, melk=True): d = Maat(11, 12, m); d.lijn(1, 4, 5.5, .6, CHROOM[2], .7); d.lijn(5.5, .6, 10, 4, CHROOM[2], .7); m_ = d.vlak([(.8, 4), (10.2, 4), (9, 11.6), (2, 11.6)]); d.zet(m_, d.trap(np.interp(d.X / 11, *METAAL), CHROOM)); d.ovaal(5.5, 4, 4.8, 1.4, CHROOM[1]); d.ovaal(5.5, 4, 4, 1, '#ffffff' if melk else CHROOM[2]); return d
def bord(m): # houten bordje 'te koop' met een munt erop
    d = Maat(20, 24, m); d.rect(4, 10, 2.4, 14, HOUT[2]); d.rect(14, 10, 2.4, 14, HOUT[2]); d.rect(4, 10, .8, 14, HOUT[4]); d.rect(14, 10, .8, 14, HOUT[4]); d.zet((d.X > .5) & (d.X < 19.5) & (d.Y > 1) & (d.Y < 13.4), d.trap(.8 - d.Y / 34 + d.ruis(7, 1.4, 4) * .16, HOUT)); d.rect(.5, 1, 19, .8, HOUT[5]); d.rect(.5, 6.8, 19, .6, HOUT[1]); d.rect(.5, 12.8, 19, .8, HOUT[0]); d.bol(10, 7.2, 4, 4, GOUD, GOUD[0], 1.05); d.rect(9.4, 5, 1.3, 4.4, GOUD[1]); return d
def vijver(m): # plat in het gras: water met een rand van keien, lelies en riet; steiger komt er los overheen
    d = Maat(58, 44, m); r = np.random.default_rng(8); W = ['#143c5c', '#1c5c80', '#2c84a8', '#58b0c8', '#a4e0e4']; vorm = lambda k: ((d.X - 29) / (26 * k)) ** 2 + ((d.Y - 23) / (18 * k)) ** 2 + np.sin(np.arctan2(d.Y - 23, d.X - 29) * 3 + .6) * .07
    d.zet(vorm(1) <= 1, W[0]); g = np.sin(d.Y * 1.1 + np.sin(d.X * .3) * 1.4) * .08; d.zet(vorm(.94) <= 1, d.trap(.42 + (23 - d.Y) / 80 + g, W, .3)); [d.lijn(x, y, x + 5, y, W[4], .6) for x, y in ((18, 15), (36, 19), (24, 27), (38, 30), (14, 24))]
    for a in np.arange(0, 6.28, .235): k = 1 - np.sin(a * 3 + .6) * .035; x, y = 29 + math.cos(a) * 26.4 * k, 23 + math.sin(a) * 18.4 * k; d.bol(x, y, 2.3 + r.random() * .9, 1.8 + r.random() * .6, ['#4c4c58', '#74747c', '#a0a0a0', '#c8c8c0', '#ecece4'], '#30303c')
    for x, y in ((40, 23), (44, 27), (17, 18)): d.bol(x, y, 3.2, 2, GRAS, GRAS[0]); d.poly([(x, y), (x + 3.4, y - 1.2), (x + 3.4, y + .8)], W[1])
    d.bol(40, 21.6, 1.7, 1.4, ['#c05080', '#f090b8', '#ffd0e0', '#ffffff'], None); d.ovaal(40, 21.4, .6, .5, GOUD[3])
    for x, h in ((6, 14), (8, 18), (10, 13), (12, 16), (50, 13), (52, 17)): d.lijn(x, 14 + (x > 40) * 4, x + (x % 3 - 1), 14 + (x > 40) * 4 - h * .8, GRAS[2 + x % 2], 1); d.rect(x - .6 + (x % 3 - 1), 14 + (x > 40) * 4 - h * .8, 1.6, 4, HOUT[2])
    return d
def steiger(m): d = Maat(16, 24, m); d.zet((d.X > 1) & (d.X < 15) & (d.Y < 22), d.trap(.72 - ((d.Y % 3) < .6) * .4 + d.ruis(6, 1, 5) * .2, HOUT)); d.rect(1, 21, 14, 1.4, HOUT[1]); [(d.rect(x, 0, 2, 24, HOUT[1]), d.rect(x, 0, .8, 24, HOUT[4])) for x in (0, 14)]; return d
GR = ['#1c4c24', '#2c7030', '#48983c', '#6cb84c', '#a0dc6c']
def grasveld(d): d.zet(d.vlak([(2, 24), (18, 14), (34, 24), (18, 34)]), d.trap(.6 + (d.ruis(3, 2, 4) - .5) * .7, GR)); d.poly([(2, 24), (18, 34), (18, 36), (2, 26)], HOUT[2]); d.poly([(34, 24), (18, 34), (18, 36), (34, 26)], HOUT[1])
def grond(): d = Maat(36, 36, 2); grasveld(d); q = bord(1.15 * 2 / 2 * 1.9); q.rand(); d.op(q, 18, 4); return d
def hek(): # hekje van ronde palen
    d = Maat(36, 30, 2)
    for y in (12, 20): d.ligt(1, y, 34, 3.4, HOUT[1:], MAT, RAND)
    for x in (2.5, 15.5, 28.5): d.buis(x, 5, 5, 23, HOUT[1:], MAT, RAND); d.bol(x + 2.5, 5, 2.5, 1.6, HOUT[3:], RAND, 1.1); [(d.rect(x + 2, y, 1, 1, HOUT[0])) for y in (13.4, 21.4)]
    return d
def moestuin(): # vier rijen aarde met jonge plantjes
    d = Maat(36, 36, 2); A = ['#38200f', '#5a3418', '#7c4c26', '#a06c3c', '#c49058']; d.rect(1, 6, 34, 28, '#8c8c94'); d.rect(1, 6, 34, 1, '#d0d0d0'); d.zet((d.X > 2.6) & (d.X < 33.4) & (d.Y > 7.6) & (d.Y < 32.4), d.trap(.45 + (d.ruis(2, 2, 7) - .5) * .5 - ((d.Y - 7.6) % 6.2 > 4.6) * .35 + ((d.Y - 7.6) % 6.2 < 1) * .2, A))
    for j in range(4):
        for i in range(5): x, y = 6 + i * 6, 11.6 + j * 6.2; [d.bol(x + a, y - b, 1.7, 1.3, GR, GR[0]) for a, b in ((-1.5, 0), (1.5, 0), (0, 1.6))]; j == 2 and d.bol(x, y + .6, 1.3, 1.3, ['#8c1420', '#cc2830', '#f05048', '#ff9880'], None); j == 0 and d.bol(x, y + 1, 1, 1.6, ['#a8400c', '#e07018', '#f89830', '#ffd070'], None)
    return d
# ---------- wat de dieren geven ----------
def melk(m): # glazen fles met een rood dopje
    d = Maat(32, 32, m); G_ = ['#7c94b0', '#b4c8dc', '#e4ecf4', '#ffffff', '#ffffff']; d.zet(d.vlak([(12.6, 4), (19.4, 4), (19.4, 11), (23, 15), (23, 28), (21.6, 30), (10.4, 30), (9, 28), (9, 15), (12.6, 11)]), d.trap(np.interp((d.X - 9) / 14, [0, .12, .3, .6, .85, 1], [.4, .85, 1, .8, .5, .3]), G_))
    d.rect(12.6, 7, 6.8, 3.4, '#c8dcec'); d.rect(12.6, 7, 1.4, 3.4, '#ffffff'); d.rect(12, 2.6, 8, 3.2, '#d03838'); d.rect(12, 2.6, 8, 1, '#ff8878'); d.rect(9, 18, 14, 6.4, '#58a0e0'); d.rect(9, 18, 14, .8, '#a0d0f8'); d.ovaal(16, 21, 2.6, 2, '#ffffff'); d.ovaal(15, 20.4, 1, .9, '#2a2834'); d.ovaal(16.6, 22, 1.2, .7, ROZE[2]); d.rect(10.4, 13.6, 1, 14, '#ffffff'); return d
def wol(m): # bol wol met breinaalden
    d = Maat(32, 32, m); [d.lijn(a, 4, b, 26, HOUT[4], 1.4) or d.bol(a, 4, 1.8, 1.8, ['#8c1420', '#cc2830', '#f05048', '#ff9880'], RAND) for a, b in ((25, 9), (28, 14))]; d.bol(15, 19, 11, 10.4, WOL, WOL[0]); m_ = d.el(15, 19, 11, 10.4)
    for k in range(6): d.zet(m_ & (np.abs(np.hypot(d.X - 5, d.Y - 28) - 6 - k * 3.2) < .45), WOL[1]); d.zet(m_ & (d.X > 14) & (np.abs(np.hypot(d.X - 26, d.Y - 12) - 2 - k * 2.6) < .4), WOL[0])
    d.lijn(24, 25, 30, 29, WOL[2], 1.2); return d
def truffel(m): # donkere knol, met een aangesneden helft
    d = Maat(32, 32, m); T = ['#120a10', '#281a20', '#443038', '#685058', '#947c7c']; d.bol(13, 15, 10.5, 9.4, T, T[0]); r = np.random.default_rng(4); [d.bol(13 + math.cos(a) * k * 8.6, 15 + math.sin(a) * k * 7.6, 2, 1.7, T, None, 1.0) for a, k in zip(r.random(34) * 6.28, r.random(34) ** .5)]
    d.bol(22, 22.6, 8, 6.6, T, T[0]); q = d.el(22.6, 22, 6.6, 5.2); d.zet(q, d.trap(.6 + d.ruis(2.4, 1.6, 9) * .3, ['#5c3c2c', '#8c6448', '#b48c68'])); d.zet(q & (np.abs(d.ruis(4, 3, 12) - .5) < .06), '#f0dcb8'); return d
def honing(m): # potje met een honinglepel
    d = Maat(32, 32, m); d.lijn(20, 13, 27, 2, HOUT[4], 1.6); d.zet(d.vlak([(6, 13), (26, 13), (27, 17), (27, 27), (25, 30), (7, 30), (5, 27), (5, 17)]), d.trap(np.interp((d.X - 5) / 22, [0, .12, .3, .65, 1], [.5, .95, .8, .55, .2]), GOUD)); d.ligt(5, 10, 22, 3.6, ['#c8b898', '#ece0c0', '#fffaec'], MAT, RAND)
    d.poly([(13, 10), (18, 10), (17.4, 16), (15.6, 19), (14, 16)], GOUD[3]); d.rect(8, 19, 16, 7.4, '#fff4d8'); d.rect(8, 19, 16, .8, '#ffffff'); d.bol(16, 22.8, 3, 2, GOUD[2:], RAND); [d.rect(x, 21, .9, 3.6, RAND) for x in (15, 17)]; d.ovaal(15, 20.4, 1.6, .9, '#c8e4f4'); d.rect(7, 15, 1.2, 12, GOUD[4]); return d
# ---------- groot voor in de winkel ----------
def groot(naam, d, gras=False):
    d.rand(); ys, xs = np.nonzero(d.al > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im = d.img().crop((x0, y0, x1, y1)); w, h = im.size; g = G - (4 if gras else 0)
    if max(w, h) > g: k = g / max(w, h); im = im.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = im.size
    v = Image.new('RGBA', (G, G)); y = (G - h) // 2 + (6 if gras else 0)
    if gras: t = Doek(G, G); r = np.random.default_rng(3); [Doek.lijn(t, x, min(71, y + h + 1), x + r.integers(-1, 2), y + h - 2 - r.integers(1, 5), GRAS[1 + i % 4]) for i, x in enumerate(range(3, 69))]; [Doek.rect(t, 2, y + h - 1, 68, 3, GRAS[1])]; v.paste(im, ((G - w) // 2, y)); v.alpha_composite(t.img())
    else: v.paste(im, ((G - w) // 2, y))
    v.save(f'{UIT}/{naam}.webp', lossless=True)
# grootte in de wei naast Frans (31 beeldpunten, 1,85 m): een koe komt tot zijn schouders, een geit, schaap en varken tot zijn middel of heup
MAAT = {'koe': .78, 'geit': .68, 'schaap': .68, 'varken': .66}
def passend(q): # aanvullen tot hele beeldpunten, met de poten precies op de onderrand
    w, h = -(-q.w // K) * K, -(-q.h // K) * K; n = Doek(w, h); n.a[h - q.h:, :q.w] = q.a; n.al[h - q.h:, :q.w] = q.al; return n
def klein(fn, *a, maat=1, **k): # groot getekend en dan verkleind: scherper dan meteen klein tekenen
    PRIK.clear(); OOG[0] = 1 if maat == 1 else 1.3; q0 = fn(K * maat, *a, **k); q = passend(q0); OOG[0] = 1; b, h = q.w // K, q.h // K; P = q.a * (q.al[..., None] > 0); n = (q.al > 0).reshape(h, K, b, K).sum((1, 3)); c = P.reshape(h, K, b, K, 3).sum((1, 3)) / np.maximum(1, n)[..., None]
    d = Doek(b + 2, h + 2); d.a[1:-1, 1:-1] = ((c - 128) * 1.12 + 131).clip(0, 255); d.al[1:-1, 1:-1] = (n >= K * K * .45) * 255.; d.a[d.al == 0] = 0
    if maat < .7: [Doek.rect(d, int(x * maat) + 1, int(y * maat + (q.h - q0.h) / K) + 1, 1, 1, c) for x, y, c in PRIK] # ogen als scherp puntje
    return d
if __name__ == '__main__':
    for n, fn in (('koe', koe), ('geit', geit), ('schaap', schaap), ('varken', varken)): groot(n, fn(1.6 if n == 'koe' else 2), True); [wereld.__setitem__(f'{n}-{f}', klein(fn, f, maat=MAAT[n]).rand()) for f in STAP]
    for f in STAP: wereld[f'kaal-{f}'] = klein(schaap, f, True, maat=MAAT['schaap']).rand()
    groot('bijen', bijenkast(2.6)); groot('vijver', vijver(1.2)); wereld['bijenkast'] = klein(bijenkast).rand(); wereld['bak0'] = klein(bak, False).rand(); wereld['bak1'] = klein(bak, True).rand(); wereld['emmer'] = klein(emmer).rand(); wereld['bord'] = klein(bord).rand(); wereld['vijver'] = klein(vijver); wereld['steiger'] = klein(steiger).rand()
    groot('grond', grond()); groot('hek', hek()); groot('moestuin', moestuin())
    for n, fn in (('melk', melk), ('wol', wol), ('truffel', truffel), ('honing', honing)):
        for v, w in (("g", 116), ("k", 40)): q = fn(4).rand(); q.img().resize((w, w), Image.LANCZOS).save(f'src/images/eten/{v}-{n}.webp', lossless=True)
    vel('../dieren', wereld, 276)
