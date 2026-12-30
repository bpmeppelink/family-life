# Vuur, rook, ontploffingen, kogels en spullen van de shooter. Ontploffingen: wolken van bollen met ruis, vuur in de spleten en roet aan de buitenkant.
from leger import *
import meer as M_
def ruis2(X, Y, s, z): return ruis3(X / s + 100, Y / s + 100, np.full(X.shape, z * 1.7 + 50.), 31) * .55 + ruis3(X / s * 2.1 + 40, Y / s * 2.1 + 40, np.full(X.shape, z * 2.9 + 20.), 32) * .3 + ruis3(X / s * 4.3 + 70, Y / s * 4.3 + 70, np.full(X.shape, z * 4.1 + 20.), 33) * .15
HEET = np.array([hx(c) for c in ('#160c0c', '#2c1210', '#4c1a10', '#7c2410', '#b03a0e', '#dc5c10', '#f48420', '#fcb038', '#ffd868', '#fff4b4', '#ffffff')]); ROET = np.array([hx(c) for c in ('#0c0b0d', '#151417', '#201e22', '#2e2b2f', '#3f3b3e', '#544e50', '#6c6564', '#86807c')])
def wolk(R, t, B, z, plat=1., koel=1.): # een moment van een ontploffing, t van 0 tot 1
    w = int(R * 3.6 * DICHT); X, Y = np.meshgrid((np.arange(w) - w / 2) / DICHT, (np.arange(w) - w * .6) / DICHT); Z = np.full((w, w), -1e3); u = 1 - (1 - t) ** 2.6; st = np.zeros((w, w)); vx, vy = ruis2(X, Y, R * .3, z + t * .6) - .5, ruis2(X + 90, Y, R * .3, z + t * .6) - .5; X2, Y2 = X + vx * R * .42, Y + vy * R * .42
    for a, d, zz, m, w0 in B:
        q = max(0, min(1, (t - w0 * .5) / (1 - w0 * .5)))
        if t < w0 * .5: continue
        x, y = math.cos(a) * d * R * (.3 + .72 * u), math.sin(a) * d * R * (.3 + .72 * u) * plat - R * .55 * q * q; s = R * .42 * m * (.45 + .85 * min(1, q * 3)); h = s * s - (X2 - x) ** 2 - (Y2 - y) ** 2; h = np.where(h > 0, np.sqrt(np.maximum(h, 0)) + zz * R * .25, -1e3); st = np.where(h > Z, q + zz * .12, st); Z = np.maximum(Z, h)
    m = Z > -500; f = ruis2(X, Y, R * .16, z + 7 + t); gy, gx = np.gradient(np.where(m, Z, 0) + f * R * .16); nz = 1 / np.sqrt(gx * gx + gy * gy + .22); l = np.clip((gx * .5 + gy * .75) * nz * .8 + .35, 0, 1)
    top = np.clip(Z / (R * .62), 0, 1); heet = 1.16 - koel * (st * 1.42 + .02) + (f - .5) * 1.1 - top * (.1 + t * .5) + (1 - np.hypot(X, Y - R * .1) / R) * .34; k = np.clip(np.round(heet * 10), 0, 10).astype(int); r = np.clip(np.round((l * .62 + (f - .4) * .3 + t * .16) * 7), 0, 7).astype(int); C = np.where((heet > .3)[..., None], HEET[k], ROET[r])
    if t > .5: m &= f > (t - .5) / .5 * .74
    k = m & ~(np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)); m &= ~k; return np.dstack([C, m * (255. if t < .5 else np.where(heet > .3, 255., 235 - (t - .5) * 190))])
def boem(D, naam, n, R, bollen, zaad, plat=1.):
    r = np.random.default_rng(zaad); B = [(r.uniform(0, 6.283), r.uniform(.1, 1) ** .7, r.uniform(-1, 1), r.uniform(.6, 1.3), r.uniform(0, .3)) for _ in range(bollen)]; w = R * 3.6
    for i in range(n):
        A = wolk(R, (i + .3) / (n - .4), B, zaad, plat)
        if (A[..., 3] > 0).sum() > 6: D[f'{naam}{i}'] = (A, w / 2, w * .6)
        else: A[:2, :2] = 1; A[..., 3][:2, :2] = 1; D[f'{naam}{i}'] = (A, w / 2, w * .6)
def vlammen(D, naam, n, b, h, zaad): # brandend vuur dat rondloopt; onderkant op (0, 0)
    w, H = int(b * 2.4 * DICHT), int(h * 1.4 * DICHT); X, Y = np.meshgrid((np.arange(w) - w / 2) / DICHT, (H - np.arange(H)) / DICHT)
    for i in range(n):
        t = i / n; f = lambda T: ruis2(X, Y + T * h * 1.6, b * .34, zaad); v = f(t) * (1 - t) + f(t - 1) * t; g = v + .42 - (Y / h) * .72 - (np.abs(X) / b) ** 2 * (.7 + Y / h * 1.4); m = g > .5; k = np.clip(np.round((g - .42) * 19), 0, 10).astype(int); D[f'{naam}{i}'] = (np.dstack([HEET[k], m * 255.]), w / 2 / DICHT, H / DICHT)
KIST = Stof('#0c0e08', '#1c2012', '#30361e', '#48502c', '#646e42', '#8c9464', ruis=.16, schaal=(5, 1.4, 5)); LAAT = {'M': ['w   w', 'ww ww', 'w w w', 'w   w', 'w   w'], 'H': ['w  w', 'w  w', 'wwww', 'w  w', 'w  w'], 'V': ['www ', 'w  w', 'www ', 'w w ', 'w  w'], 'P': ['wwww', 'w   ', 'www ', 'w   ', 'w   '], 'E': [' ww ', 'w   ', 'w ww', 'w  w', ' ww ']}
def kist(k, l): # munitiekist met een letter in gele verf
    k.samen(.4).doos(0, -6.6, 0, 9, 6.6, 6, KIST, rond=.6).apart(); k.doos(0, -11.6, 0, 9.4, 1.8, 6.4, KIST, rond=.6); [k.doos(x, -6.6, 6, 1, 6.6, .7, STAALD, rond=.2) for x in (-7.4, 7.4)]; k.doos(0, -10, 6.6, 1.6, 1.6, .6, STAALD, rond=.3); k.pil((-9.6, -7, 0), (-9.6, -4, 0), .8, .8, ZOOL); k.stip(-len(LAAT[l][0]) + 1, -7.6, LAAT[l], {'w': '#e8b830'}, 8, 2)
SCHERM = Stof('#101008', '#222214', '#3a3a24', '#565638', '#787852', '#a4a47c', ruis=.1); KOPERK = Stof('#2c1404', '#5c3008', '#a05c14', '#d49030', '#f4c868', glans=.4)
def effecten():
    D = {}
    def maak(n, fn, w=80, h=64, ox=40, oy=40, **q): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy, **{'ss': 3, **q}), ox, oy)
    boem(D, 'groot', 14, 30, 22, 4); boem(D, 'reus', 16, 48, 34, 9); boem(D, 'klein', 9, 14, 9, 2); vlammen(D, 'vuur', 8, 15, 34, 3); vlammen(D, 'vuurk', 8, 7, 16, 5)
    r = np.random.default_rng(6)
    for i in range(7): # opspattende sneeuw en aarde
        t = i / 6; w = 44 * DICHT; X, Y = np.meshgrid((np.arange(w) - w / 2) / DICHT, (np.arange(w) - w * .8) / DICHT); f = ruis2(X, Y + t * 9, 5, 4); g = 1 - np.hypot(X / (7 + 11 * t), (Y + 4 + 8 * t) / (5 + 10 * t)); m = (g + f * .9 > .62 + t * .4) & (Y < 1); C = np.array([hx(c) for c in ('#3a3434', '#5c5656', '#84828a', '#aeb0ba', '#d6dae0')])[np.clip(((f * .9 + g * .5 - Y * .01) * 4.6).astype(int), 0, 4)]; m[0, 0] = True; D[f'stof{i}'] = (np.dstack([C, m * 255.]), 22, 44 * .8)
    for i, (l, d) in enumerate(((13, 5), (20, 4), (9, 2.4))): # mondingsvuur met zijvlammen
        w, h = 34 * DICHT, 26 * DICHT; X, Y = np.meshgrid(np.arange(w) / DICHT - 3, np.arange(h) / DICHT - 13); f = ruis2(X, Y, 2.6, i * 3); g = 1 - np.maximum(X / l, 0) - np.abs(Y) / (d * np.clip(1.1 - X / l, .05, 1)) + (f - .5) * .9; s = np.maximum(*(1 - np.hypot((X - 3) / 3, (Y * q - 4) / 5) for q in (-1, 1))) + (f - .5) * .7; g = np.maximum(g, s * .8); m = (g > .08) & (X > -1.5); D[f'vlam{i}'] = (np.dstack([HEET[np.clip((5.2 + g * 7).astype(int), 4, 10)], m * 255.]), 3, 13)
    V0 = Stof('#ffb040', '#ffd870', '#fff4c0', '#ffffff', gloei=True); V1 = Stof('#c04410', '#f08020', '#ffc040', '#fff0a0', gloei=True)
    maak('kogel', lambda k: k.pil((-10, 0, 0), (2, 0, 0), .3, 1, V0), rand=False); maak('korrel', lambda k: k.pil((-6, 0, 0), (1, 0, 0), .4, 1.3, V1), rand=False)
    for i in range(4): maak(f'vkogel{i}', lambda k: (k.bol(0, 0, 0, 3 + (i % 2) * .4, 3 + (i % 2) * .4, 3, V1), k.bol(-.4, -.4, 3, 1.7, 1.7, 1.4, V0)), rand=False)
    for i in range(6): # hagel: vuurwaaier
        L = (34, 60, 74, 78, 80, 80)[i]; w, h = 100 * DICHT, 64 * DICHT; X, Y = np.meshgrid(np.arange(w) / DICHT - 8, np.arange(h) / DICHT - 32); f = ruis2(X - i * 6, Y, 6, i); br = np.maximum(X, 0) * .3 + 2; g = 1.05 - np.abs(Y) / br - np.maximum(0, X - L * .7) / L * 2 - np.maximum(0, i * 12 - X) / 22 + (f - .5) * 2.2 - i * .1; m = (g > .3) & (X > 0); m[h // 2, 20] = True; D[f'hagel{i}'] = (np.dstack([HEET[np.clip((3 + g * 6 - i * .8).astype(int), 0, 10)], m * 255.]), 8, 32)
    boem(D, 'peper', 8, 8, 7, 12)
    for i in range(8): a = i * 45; maak(f'gran{i}', lambda k: (k.duw(0, 0, 0, a), k.bol(0, 0, 0, 2.4, 3.2, 2.4, KEVLAR), k.doos(0, -3.6, 0, .9, 1, .9, STAALD), k.pil((.9, -3.8, 0), (2.4, -.6, 0), .4, .4, STAALD), k.pop()))
    for i in range(2): maak(f'pijl{i}', lambda k: (k.buis((-7, 0, 0), (3, 0, 0), 1.5, KEVLAR), k.buis((3, 0, 0), (8, 0, 0), 2, STAALD, .4), [k.pil((-7, 0, 0), (-10, q, 0), .8, .3, STAALD) for q in (-3, 3)], k.bol(-12 - i * 2, 0, 0, 5 + i * 2, 1.6, 1.6, V1))); maak(f'raket{i}', lambda k: (k.buis((-8, 0, 0), (4, 0, 0), 2, KEVLAR), k.buis((4, 0, 0), (10, 0, 0), 2.6, KEVLAR, .5), k.doos(-7, 0, 0, 1.8, 4, .5, STAALD, rond=.2), k.bol(-13 - i * 2, 0, 0, 5 + i * 2, 2, 2, V1)))
    maak('bom', lambda k: (k.samen(.6).bol(0, 0, 0, 3.2, 5, 3.2, KEVLAR).buis((0, -4, 0), (0, -7, 0), 1.7, KEVLAR, .9).apart(), k.buis((0, 1.6, 0), (0, 2.6, 0), 3.2, GOUDR), [k.pil((0, -5, 0), (q, -8.4, 0), 1, .5, STAALD) for q in (-3, 3)])); maak('granaatb', lambda k: k.samen(.5).buis((-9, 0, 0), (0, 0, 0), 2.6, KOPERK).buis((0, 0, 0), (9, 0, 0), 2.5, STAALD, .5).apart()); maak('mijn', lambda k: (k.samen(1).buis((0, -3, 0), (0, 0, 0), 5.4, KEVLAR, 6.6).apart(), k.buis((0, -4.4, 0), (0, -3, 0), 2, STAALD), k.bol(0, -4.6, 0, .9, .7, .9, GLOED)))
    maak('val', lambda k: (k.samen(1.4), [k.bol(-18 + i * 6, -46 - (9 - abs(i - 3) ** 2), 0, 4.8, 8.6, 9, SCHERM) for i in range(7)], k.apart(), [k.doos(x, -52 + abs(x) * .3, 8.6, .4, 7, .4, ZOOL, x * .8) for x in (-9, -3, 3, 9)], [k.pil((x, -40 - (1 - abs(x) / 20) * 3, 0), (0, -6, 0), .3, .3, ZAKJES) for x in (-20, -13, -6, 0, 6, 13, 20)]), 90, 90, 45, 78)
    for l in 'MHVPE': maak(f'kist{l}', lambda k: kist(k, l))
    BLIK = Stof('#101214', '#2a2e32', '#50565a', '#82888a', '#b4b8b6', '#e4e4dc', glans=.4)
    maak('mais', lambda k: (k.samen(.4).buis((0, -9, 0), (0, 0, 0), 4.6, BLIK).apart(), k.buis((0, -7.4, 0), (0, -1.6, 0), 4.8, DROOD), k.stip(-3, -5.6, ['wwwwww'], {'w': '#d8b050'}, 6))); maak('peer', lambda k: (k.samen(.8).doos(0, -5, 0, 4.4, 5, 2.6, KEVLAR, rond=2).apart(), k.buis((0, -12, 0), (0, -9.6, 0), 1.6, ZOOL), k.pil((-4.6, -9, 0), (-6, -2, 1), .5, .5, SCHOEN))) # blik en veldfles
    maak('munt', lambda k: (k.doos(0, -9.6, 0, 2.4, 3, .8, DROOD, rond=.2), k.doos(0, -9.6, .6, .7, 3, .6, GOUDR, rond=.1), sterretje(k, 0, -4.4, 1, 4.4))); maak('gouden', lambda k: (k.samen(.6).doos(0, -3, 0, 7, 3, 4, GOUDR, rond=1).apart(), k.doos(0, -6, 0, 5, .5, 3, GOUDR))); maak('bier', lambda k: (k.samen(.6).buis((0, -9, 0), (0, 0, 0), 3, GLASG).buis((0, -14, 0), (0, -9, 0), 1.2, GLASG, 2.6).apart(), k.buis((0, -6.6, 0), (0, -2, 0), 3.2, ZAKJES))) # medaille, goudstaaf en fles
    maak('vat', lambda k: (k.samen(.5).buis((0, -25, 0), (0, 0, 0), 9.2, VATR).apart(), [k.buis((0, y - .6, 0), (0, y + .6, 0), 9.8, VATR) for y in (-24.4, -16.4, -8.4, -.8)], k.bol(-3, -25.6, 2, 1.6, .7, 1.6, STAALD), k.doos(1, -12.4, 9, 4.6, 3.2, .6, GOUDR, 45, rond=.2), k.stip(1.4, -14.4, ['z', 'z', 'z', ' ', 'z'], {'z': '#140c08'}, 12, 2))); maak('hulsje', lambda k: k.pil((-1.6, 0, 0), (1.6, 0, 0), .7, .7, KOPERK), rand=False)
    for i in range(4): r = np.random.default_rng(40 + i); A = wolk(9, .6 + i * .09, [(r.uniform(0, 6.283), r.uniform(0, .7), r.uniform(-1, 1), r.uniform(.8, 1.4), 0) for _ in range(6)], 60 + i); D[f'pluim{i}'] = (A, 16.2, 19.4) # losse rookpluimen
    for i in range(3): maak(f'brok{i}', lambda k: k.doos(0, 0, 0, 2.6 - i * .6, 1.6, 1.6, (STAALD, PANTS, RUBBER)[i], i * 50, 30, 20)) # rondvliegende stukken
    return D
GLASG = Stof('#06100a', '#0e2416', '#1c4428', '#347048', '#6cac78', '#c8ecc4', glans=.5); VATR = Stof('#14060a', '#2c0c0c', '#541410', '#84241a', '#ac4430', '#cc7c5c', ruis=.24, schaal=(4, 6, 4), vlek=('#0c0806', '#20120c', '#3c2214', '#5c361e', '#7c5030', '#a07850'), vs=(5, 5, 5), deel=.62, glans=.1)
# ---------- het pantservoertuig van de speler ----------
def jeep(k, f=0, wip=0): # gepantserde wagen op zes wielen, kijkt naar rechts; draaipunt van het kanon op (-9, -37)
    y = wip; H = KEVLAR
    def w(x, z): k.buis((x, -9, z - 3), (x, -9, z + 3), 9, RUBBER, rond=1.2); [k.doos(x + math.cos(a + f * 1.57) * 8.8, -9 + math.sin(a + f * 1.57) * 8.8, z, 1.2, 1, 3.1, RUBBER, math.degrees(a + f * 1.57), rond=.2) for a in np.arange(0, 6.28, .63)]; k.buis((x, -9, z + 2.4), (x, -9, z + 3.6), 5, H); k.buis((x, -9, z + 3), (x, -9, z + 4.6), 2, STAALD); [k.bol(x + math.cos(a + f * 1.57) * 3.6, -9 + math.sin(a + f * 1.57) * 3.6, z + 3.8, .6, .6, .5, STAALD) for a in np.arange(0, 6.28, 1.05)]
    [w(x, -11) for x in (-26, -3, 25)]; k.samen(1).doos(-6, -20 + y, 0, 36, 6, 11, H, rond=1).doos(-9, -28 + y, 0, 27, 4.4, 10, H, rond=1).doos(29, -21 + y, 0, 9, 4.6, 10, H, 24, rond=1).doos(18, -27 + y, 0, 9, 4, 9.6, H, 34, rond=.8).apart(); k.buis((-9, -36 + y, 0), (-9, -32 + y, 0), 11, H, 12)
    k.doos(4, -28 + y, 10.4, 4.4, 2.4, .6, RUIT, rond=.3); k.doos(-8, -27.6 + y, 10.4, 5, 3, .6, STAALD, rond=.3); [k.bol(q, -23 + y, 11.4, .6, .6, .4, STAALD) for q in range(-38, 28, 6)]; k.doos(-24, -27 + y, 10.4, 5, 3.4, .6, PET, rond=.2); k.doos(-30, -33 + y, 0, 7, 3, 9, VEST, rond=1.4); k.buis((36, -23 + y, 7), (38, -23 + y, 7), 2, GEEL); k.pil((-36, -30 + y, -4), (-40, -56 + y, -4), .5, .3, GEWEER); k.pil((-30, -19 + y, 12), (-8, -19 + y, 12), .9, .9, STAALD); k.doos(6, -18 + y, 11.4, 6, 2.6, 1.4, VEST, rond=.4); [w(x, 11) for x in (-26, -3, 25)]
def geschut(k, hoek=0): # draaiende koepel met dubbele loop
    k.samen(1).bol(0, 0, 0, 7.4, 6.4, 7, KEVLAR).apart(); k.duw(0, 0, 0, hoek); [k.buis((5, q, 3 - q), (25, q, 3 - q), 1.3, GEWEER) for q in (-1.8, 1.8)]; [k.buis((22, q, 3 - q), (27, q, 3 - q), 1.9, STAALD) for q in (-1.8, 1.8)]; k.doos(6, 0, 1, 4, 4, 5, KEVLAR, rond=.8); k.pop(); k.bol(0, 0, 6.4, 2, 2, 1, STAALD)
M_.trekker = lambda k, f=0, wip=0, leeg=True: jeep(k, f, wip); M_.kanon = lambda k, h=0, terug=0, s=1: geschut(k, h)
