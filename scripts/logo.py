# Het logo HAPPY HOME VALLEY: zelf getekende letters van getimmerde planken, met spijkers, blaadjes en een zonnebloem.
# Gebruik: python3 scripts/logo.py (schrijft src/images/start/logo.webp). scripts/icoon.py gebruikt woord() voor het app-icoon.
from kunst import *
HOUT = ['#7a3410', '#a4500f', '#cc7a14', '#eca424', '#fcc83c', '#ffe26c', '#fff6b8']; DONKER = '#3a1410'
T = 13.5; d = None # dikte van een plank; het doek waarop getekend wordt
def dik(m, n):
    o = np.zeros_like(m)
    for a in range(-n, n + 1):
        for b in range(-n, n + 1):
            if a * a + b * b <= n * n + 1: o |= np.roll(np.roll(m, a, 0), b, 1)
    return o
def plank(q, pts, zaad, w=None, ruw=1.):
    w = w or T; p = np.array(pts, float); r = np.random.default_rng(zaad); best = np.full((q.h, q.w), 1e9); U = np.zeros_like(best); V = np.zeros_like(best); NX = np.zeros_like(best); NY = np.zeros_like(best); s0 = 0; n = len(p) - 1
    for i in range(n):
        a, b = p[i], p[i + 1]; L = np.hypot(*(b - a)); t = (b - a) / L; dx, dy = q.xx - a[0], q.yy - a[1]; u = dx * t[0] + dy * t[1]; v = dx * -t[1] + dy * t[0]
        lo, hi = (-1e9 if i == 0 else 0), (1e9 if i == n - 1 else L); D = np.hypot(u - np.clip(u, lo, hi), v); m = D < best
        sv = np.where(v < 0, -1, 1) * D; best = np.where(m, D, best); U = np.where(m, s0 + u, U); V = np.where(m, sv, V); NX = np.where(m, -t[1], NX); NY = np.where(m, t[0], NY); s0 += L
    k1, k2 = r.uniform(-.16, .16, 2); f = lambda z: np.sin(U / 7 + z) * .5 * ruw
    e0 = V * k1 + (np.floor(V / 3) % 2) * .8 * ruw; e1 = s0 + V * k2 - (np.floor(V / 4) % 2) * .8 * ruw
    m = (V > -w / 2 + f(zaad)) & (V < w / 2 + f(zaad * 2.1)) & (U >= e0) & (U <= e1)
    q.zet(np.roll(np.roll(dik(m, 1), 2, 0), 1, 1) & (q.al > 0), DONKER, .55); q.zet(dik(m, 2), DONKER)
    # nerf in de lengte van de plank, met een kwast
    g = np.random.default_rng(zaad + 50).random((40, 60)); j = np.clip((V + 12 + np.sin(U / 11 + zaad) * 1.2) / 2.1, 0, 39).astype(int); i = np.clip(U / 13 + 5 + j * .37, 0, 59).astype(int); nerf = g[j, i]
    l = .60 + (nerf - .5) * .20 - (V * (NX * .4 + NY * .8)) / w * .30 + r.uniform(-.04, .05); q.zet(m, q.trap(l, HOUT, .35)); q.zet(m & (nerf > .86) & (np.abs(V) < w / 2 - 3), HOUT[1], .75)
    S = lambda a, b: np.roll(np.roll(m, a, 0), b, 1); q.zet(m & ~S(-1, 0), HOUT[1]); q.zet(m & ~S(0, -1), HOUT[1]); q.zet(m & ~S(-2, 0) & S(-1, 0), HOUT[2]); q.zet(m & ~S(1, 0), HOUT[6]); q.zet(m & ~S(0, 1), HOUT[5])
    if s0 > 34 and r.random() > .35:
        c = s0 * r.uniform(.36, .62); D = np.hypot((U - c) / 1.7, V - r.uniform(-1.5, 1.5)); q.zet(m & (D < 3.0), HOUT[1]); q.zet(m & (D < 2), HOUT[3]); q.zet(m & (D < 1), HOUT[0])
def spijker(q, x, y): x, y = round(x), round(y); q.rect(x - 2, y - 1, 5, 4, '#5c2410'); q.rect(x - 1, y - 2, 3, 5, '#5c2410'); q.rect(x - 1, y - 1, 3, 3, '#b8a8b4'); q.rect(x - 1, y - 1, 2, 2, '#ffffff')
def boog(cx, cy, rx, ry, a0, a1, n=26): return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def letter(c, x, y, b, H_, z): # b = breedte
    h = T / 2; X, Y = x + b, y + H_; P = lambda pts, i, **k: plank(d, pts, z * 10 + i, **k); N = lambda *a: spijker(d, *a)
    if c == 'H':
        P([(x + h, y), (x + h + 1, Y)], 1); P([(X - h, y + 1), (X - h - 1, Y - 1)], 2); m = y + H_ * .5; P([(x - 1, m + 2), (X + 1, m - 2)], 3, w=T - 1); N(x + h, m + 1); N(X - h, m - 2)
    if c == 'A':
        m = (x + X) / 2; P([(m + 3, y), (X - h + 1, Y)], 2); P([(m - 1, y - 1), (x + h - 1, Y)], 1); k = y + H_ * .67; P([(x + 2, k - 1), (X - 1, k + 2)], 3, w=T - 2); N(m - 1, y + 7); N(x + 9, k); N(X - 9, k + 1)
    if c == 'P':
        r = H_ * .325; P([(x + 3, y + h), (X - r - 1, y + h)] + boog(X - r - 1, y + r + 1, r - h + 1, r - h + 1, -80, 80) + [(X - r - 1, y + 2 * r - h + 2), (x + 3, y + 2 * r - h + 2)], 1, w=T - 2); P([(x + h, y - 1), (x + h, Y)], 2); N(x + h, y + 6); N(x + h, y + 2 * r - 4)
    if c == 'Y':
        m = (x + X) / 2; k = y + H_ * .52; P([(X - h + 1, y), (m, k + 4)], 1); P([(x + h - 1, y + 1), (m + 1, k + 4)], 2); P([(m, k - 3), (m + 1, Y)], 3); N(m, k + 4)
    if c == 'O':
        P(boog((x + X) / 2, (y + Y) / 2, b / 2 - h, H_ / 2 - h, 95, 275), 1); P(boog((x + X) / 2, (y + Y) / 2, b / 2 - h, H_ / 2 - h, -95, 95), 2); N((x + X) / 2, y + 6); N((x + X) / 2, Y - 7)
    if c == 'M':
        m = (x + X) / 2; P([(m + 1, y + H_ * .68), (X - h - 1, y + 2)], 2, w=T - 3); P([(m, y + H_ * .70), (x + h + 1, y + 2)], 1, w=T - 3); P([(x + h, y), (x + h - 1, Y)], 3); P([(X - h, y), (X - h + 1, Y)], 4); N(x + h, y + 7); N(X - h, y + 7); N(m, y + H_ * .60)
    if c == 'E':
        for i, (v, l) in enumerate(((h, 0), (H_ / 2, 6), (H_ - h, -1))): P([(x + 4, y + v + (i == 1)), (X - l, y + v - (i == 1))], i + 1, w=T - 1.5)
        P([(x + h, y - 1), (x + h, Y + 1)], 4); N(x + h, y + 7); N(x + h, y + H_ / 2); N(x + h, Y - 7)
    if c == 'V':
        m = (x + X) / 2; P([(X - h + 1, y), (m + 2, Y)], 2); P([(x + h - 1, y + 1), (m - 1, Y + 1)], 1); N(m, Y - 7)
    if c == 'L':
        P([(x + 3, Y - h), (X, Y - h - 1)], 1, w=T - 1); P([(x + h, y), (x + h, Y + 1)], 2); N(x + h, Y - 7)
BR = dict(H=43, A=48, P=40, Y=44, O=47, M=60, E=37, V=47, L=36)
def regel(t, x, y, hoog, z, k=1., gat=6, spatie=20): # x = linkerkant, k = hoe breed de letters zijn; geeft de breedte
    x0 = x
    for i, c in enumerate(t):
        if c == ' ': x += spatie; continue
        letter(c, x, y + [0, 2, -1, 1, 0, 2, -1, 1, 0, 1][i % 10], BR[c] * k, hoog, z + i); x += BR[c] * k + gat
    return x - gat - x0
def schaduw(q, diep=5): # dikke zijkant onder de letters
    m = q.al > 0; s = Doek(q.w, q.h)
    for k in range(diep, 0, -1): s.zet(np.roll(np.roll(m, k, 0), 1, 1), '#280c18')
    s.a[m] = q.a[m]; s.al[m] = 255; return s
def woord(t, hoog, z, k=1., dik_=13.5, gat=6): # los woord, met 8 beeldpunten ruimte eromheen
    global d, T
    T = dik_; b = round(sum(BR[c] * k + gat for c in t) - gat); d = Doek(b + 16, hoog + 22); regel(t, 8, 7, hoog, z, k, gat); return schaduw(d)
def blad(x, y, hoek, l, z=1): # los blad met nerf; hoek waar de punt heen wijst
    a = math.radians(hoek); u = (d.xx - x) * math.cos(a) + (d.yy - y) * math.sin(a); v = -(d.xx - x) * math.sin(a) + (d.yy - y) * math.cos(a); k = np.clip(u / l, 0, 1); br = l * .34 * np.sin(np.pi * k ** .75); m = (u >= 0) & (u <= l) & (np.abs(v) <= br)
    d.zet(dik(m, 1), '#0c2a20'); d.zet(m, d.trap(.62 - v / (l * .34) * .3 * (1 if math.cos(a) >= 0 else -1) + (np.floor((u - np.abs(v) * .8) / 3) % 2) * .16, ['#14503a', '#1f7a34', '#3ca83c', '#7cd048', '#c8f070'], .4)); d.zet(m & (np.abs(v) < .7), '#14503a')
def zonnebloem(x, y, r):
    a = np.arctan2(d.yy - y, d.xx - x); q = np.hypot(d.xx - x, d.yy - y); m = q < r * (.80 + .22 * np.abs(np.cos(a * 6))); d.zet(dik(m, 1), '#5c2410'); d.zet(m, d.trap(.45 + .5 * np.abs(np.cos(a * 6)) - (d.yy - y) / r * .2, ['#d87810', '#f8a818', '#ffd030', '#fff080'], .4)); d.bol(x, y, r * .42, r * .42, ['#38180c', '#5c2c10', '#8c4c18', '#b87028'], '#38140c')
if __name__ == '__main__':
    d = Doek(508, 154); a = regel('HAPPY HOME', 19, 19, 54, 3); b = regel('VALLEY', 205, 84, 54, 21); d = schaduw(d); x0, x1, v0, v1 = 19, 19 + a, 205, 205 + b
    blad(x0 + 1, 20, 200, 20); blad(x0 + 5, 17, 262, 17); blad(x1 - 7, 20, 292, 20); blad(x1 - 3, 24, 338, 19)
    blad(v0 + 1, 103, 200, 21); blad(v0, 107, 140, 22); blad(v1 - 1, 98, 335, 17); blad(v1 - 2, 101, 30, 18); zonnebloem(x0 + 1, 21, 10)
    d.img().save('src/images/start/logo.webp', lossless=True); print(d.w, d.h, a, b)
