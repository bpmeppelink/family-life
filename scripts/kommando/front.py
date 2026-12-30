# Het decor van een missie: zeven lagen diep, van onweerslucht en brandende stad tot prikkeldraad vlak voor de camera.
# Lagen: lucht, stad (0.08), ver (0.2), mid (0.42), dicht (0.68), voor (1), vlak (1.5); plus een mistlaag die het spel ertussen laat drijven.
# Draaien: python3 scripts/kommando/front.py [missienummers vanaf 0]. Alles in beeldpunten; een spelpunt is DICHT beeldpunten.
import decor as D_
from decor import *
from vuur import *
S2 = DICHT; HH = H * S2; hz_ = lambda *c: np.array([hx(q) for q in c])
def fb(w, h, sx, sy, z, l=4, rond=True): return ruis(w, h, sx, sy, z, l, rond)
def plek(C, k, x, y, w=150, h=200, ox=75, oy=180, haze=None, kk=0., rond=True, na=None, **q): # beeldhouwwerk k neerzetten met de voet op (x, y) in beeldpunten
    A = k.beeld(w, h, ox, oy, **{'diep': 110, **q}); A = na(A) if na else A; op(C, A, x - ox * S2, y - oy * S2, haze, kk, rond); return A
def sneeuwkap(A, zaad=1, dik=4., nis=16, st=('#6c7888', '#8e9aa8', '#b4bec8', '#d4dae0')): # vuile sneeuw op alles wat naar boven wijst
    m = A[..., 3] > 0; h, w = m.shape; r = fb(w, h, 14, 14, zaad, 3, False); gat = np.zeros(m.shape, int); t = np.full(w, 99)
    for y in range(h): t = np.where(m[y], 0, t + 1); gat[y] = t
    top = m.copy(); top[1:] &= gat[:-1] >= nis; top[0] = False; d = np.full(m.shape, 99); a = np.full(w, 99)
    for y in range(h): a = np.where(top[y], 0, np.where(m[y], a + 1, 99)); d[y] = a
    n = dik * np.clip(r * 3.1 - .75, 0, 1.6); q = m & (d < n); uit = A.copy(); K = hz_(*st); v = np.clip(3 - d / np.maximum(n, 1) * 2.6 + (r - .5) * 2, 0, 3); uit[q] = np.dstack([K[np.round(v).astype(int)], np.full(m.shape, 255.)])[q]; return uit
def vuil(A, zaad, gaten=6, roet=2, bijt=0., modder=.5): # kogelgaten, roet, opspattende modder en weggeslagen hoeken
    r = np.random.default_rng(zaad); A = A.copy(); m = A[..., 3] > 0; h, w = m.shape; ys, xs = np.nonzero(m); f = fb(w, h, 18, 18, zaad + 3, 4, False); y1, y0 = ys.max(), ys.min(); Y, X = np.mgrid[:h, :w]
    if bijt: # stukken uit de bovenkant
        x0, x1 = xs.min(), xs.max(); d = np.full((h, w), 0.)
        for _ in range(int(3 + bijt * 4)): cx = r.uniform(x0, x1); R = r.uniform(.4, 1) * bijt * (y1 - y0) * .5; d = np.maximum(d, 1 - np.hypot((X - cx) / R / 1.1, (Y - y0) / R) + (f - .5) * 1.1)
        weg = m & (d > .12) & (Y < y0 + (y1 - y0) * .62); rand = m & ~weg & (d > -.02); A[weg] = 0; A[rand, :3] *= .42; m = A[..., 3] > 0
    d = (Y - (y1 - 34)) / 34 + (f - .5) * 1.7; q = m & (d > .1); A[q, :3] = A[q, :3] * (1 - .55 * modder) + np.array([52, 42, 32.]) * .55 * modder
    for _ in range(roet): i = r.integers(len(ys)); cx, cy = xs[i], ys[i]; R = r.uniform(16, 34); u = np.clip(1.25 - np.abs(X - cx - (cy - Y) * .12) / (R * (.5 + np.clip((cy - Y) / 90, 0, 1))) , 0, 1) * np.clip((cy + 8 - Y) / 14, 0, 1) * np.clip(1 - (cy - Y) / 110, 0, 1); u = np.round(np.clip(u * (.5 + f), 0, .82) * 5) / 5; A[..., :3] = A[..., :3] * (1 - u[..., None] * .86) + np.array([12, 11, 13.]) * u[..., None] * .86
    for _ in range(gaten):
        i = r.integers(len(ys)); cx, cy = xs[i], ys[i]
        for _ in range(r.integers(3, 9)):
            x, y = int(cx + r.normal(0, 16)), int(cy + r.normal(0, 9)); s = r.integers(1, 3)
            if 2 < y < h - 5 and 2 < x < w - 5 and m[y - 1:y + 4, x - 1:x + 4].all(): A[y - 1:y + s + 1, x - 1:x + s + 1, :3] = np.minimum(255, A[y - 1:y + s + 1, x - 1:x + s + 1, :3] * 1.35 + 8); A[y:y + s, x:x + s, :3] = [14, 12, 14]
    return A
# ---------- losse stukken ----------
WRAKST = Stof('#080708', '#141112', '#241c1a', '#3a2a22', '#543c2e', '#74584a', ruis=.4, schaal=(4, 4, 4), vlek=('#0c0604', '#24100a', '#421c10', '#64301a', '#844828', '#a4683c'), vs=(6, 6, 6), deel=.55); PUIN = Stof('#0e0d10', '#1e1d21', '#343338', '#4e4c50', '#6c6a6c', '#929090', ruis=.25, schaal=(3, 3, 3)); STAM2 = Stof('#0a0808', '#171311', '#28211d', '#3e342c', '#5a4d42', '#807264', ruis=.35, schaal=(1.4, 7, 1.4))
def wraktank(k): # uitgebrande tank met scheve toren
    loopwerk(k, -46, 44, -11, 0, 8, 5, 5); k.samen(1).doos(-2, -25, 0, 43, 6, 14, WRAKST, rond=1).doos(38, -22, 0, 9, 5, 13, WRAKST, 32, rond=1).apart(); k.doos(-2, -31, 0, 46, 1, 16, WRAKST); k.duw(-8, -37, 0, -13); k.samen(2).bol(0, 0, 0, 22, 8.4, 13, WRAKST).apart(); k.buis((18, 2, 0), (56, 9, 0), 2.4, WRAKST); k.duw(-4, -8, 0, 50).buis((0, -7, 0), (0, -5.6, 0), 5, WRAKST).pop(); k.pop(); loopwerk(k, -46, 44, 11, 0, 8, 5, 5); [k.doos(x, -25, 17, 6.6, 4.6, 1, WRAKST, x % 7 - 3, rond=.4) for x in (-34, -18, 12, 28)]
def puin(k, zaad=1, b=34, st=None): # hoop steen met wapening
    r = np.random.default_rng(zaad)
    for i in range(int(b * 1.5)): x = r.normal(0, b * .42); t = max(0, 1 - abs(x) / b); y = -r.uniform(0, 1) * t * b * .5; s = r.uniform(2, 7) * (.5 + t * .6); k.doos(x, y, r.uniform(-8, 10), s, s * r.uniform(.4, .9), s, st or (PUIN if i % 4 else D_.KREM), r.uniform(0, 90), r.uniform(0, 90), rond=.6)
    for i in range(3): x = r.uniform(-b * .5, b * .5); k.pil((x, -4, 6), (x + r.uniform(-12, 12), -r.uniform(18, 30), 8), .6, .5, RSTAAL)
def draad(k, b=80): # rol prikkeldraad tussen schuine palen
    for x in np.arange(-b / 2, b / 2 + 1, b / 3): k.pil((x - 4, 1, 4), (x + 4, -20, -3), 1.5, 1.2, STAM2); k.pil((x + 4, 1, -4), (x - 4, -20, 3), 1.5, 1.2, STAM2)
    [k.ring(x, -9.6, math.sin(x) * 2, 8, .42, STAALD, ry=62 + 9 * math.sin(x * 2)) for x in np.arange(-b / 2, b / 2, 4.6)]; [k.pil((-b / 2, y, 3), (b / 2, y + 1, 3), .35, .35, STAALD) for y in (-17, -4)]
def vaandel(k, h=74, b=17, l=46): # rood doek met gouden ster aan een paal
    k.buis((0, -h, 0), (0, 2, 0), 1.3, STAALD); k.pil((0, -h + 3, 2), (b * 2 + 3, -h + 3, 2), 1, 1, STAALD); k.samen(1)
    for i in range(8): k.doos(3 + i * b / 4, -h + 5 + l / 2 + (i % 3) * 1.2, 2 + math.sin(i * 1.4) * 1.6, b / 7, l / 2 + (i * 5 % 4), .7, DROOD, ry=math.cos(i * 1.4) * 30, rond=.4)
    k.apart(); sterretje(k, b + 2, -h + 22, 5.4, 8); k.doos(b + 2, -h + 39, 4.6, 11, .9, .5, GOUDR, rond=.2)
def lantaarn(k, licht=True): k.buis((0, -78, 0), (0, 2, 0), 1.7, STAALD, 2.6); k.pil((0, -77, 0), (15, -82, 3), 1.2, 1, STAALD); k.doos(18, -81.6, 3, 6, 1.6, 2.6, STAALD, 5, rond=.8); licht and k.doos(18, -79.6, 3, 4.4, .7, 2, LAMP, 5, rond=.3); k.buis((0, -8, 0), (0, 0, 0), 3.4, STAALD)
def mast(k, h=120): [k.pil((x, 2, 0), (x * .2, -h, 0), 1.5, 1, STAALD) for x in (-13, 13)]; [k.pil((-13 + 10.4 * q / 7, -h * q / 7, 0), (13 - 10.4 * (q + 1) / 7, -h * (q + 1) / 7, 0), .8, .7, STAALD) for q in range(7)]; [k.pil((13 - 10.4 * q / 7, -h * q / 7, 0), (-13 + 10.4 * (q + 1) / 7, -h * (q + 1) / 7, 0), .8, .7, STAALD) for q in range(7)]; [(k.doos(0, -h + y, 0, b, 1, 1, STAALD), [k.buis((x, -h + y, 0), (x, -h + y + 6, 0), .9, BETON) for x in (-b + 1, b - 1)]) for y, b in ((3, 17), (17, 24))]
def kale(k, zaad, s=1.): # kapotgeschoten boom
    r = np.random.default_rng(zaad)
    def tak(x, y, a, l, d, n):
        x1, y1 = x + math.cos(a) * l, y + math.sin(a) * l; k.pil((x, y, 0), (x1, y1, 0), d, d * .7, STAM2)
        if n: [tak(x1, y1, a + q + r.uniform(-.25, .25), l * r.uniform(.5, .8), d * .6, n - 1) for q in ((-.6, .5) if r.random() < .8 else (.3,))]
    k.samen(2); tak(0, 3, -1.57 + r.uniform(-.14, .14), 40 * s, 4.6 * s, 4); k.apart()
def den(k, s=1., zaad=1): # besneeuwde spar met losse, hangende takken
    r = np.random.default_rng(zaad); k.pil((0, 3, 0), (0, -118 * s, 0), 3.4 * s, .8 * s, STAM2); N = D_.DEN
    for i in range(int(64 * s) + 14):
        u = r.uniform(0, 1) ** .8; y = (-16 - 100 * u) * s; b = (33 * (1 - u) ** .8 + 4) * s * r.uniform(.7, 1.12); a = r.uniform(0, 6.283); x1, z1 = math.cos(a) * b, math.sin(a) * b * .55; hang = b * r.uniform(.28, .5); k.samen(.8).pil((0, y - 5 * s, 0), (x1 * .6, y + hang * .3, z1 * .6), 2.6 * s, 2.6 * s, N).pil((x1 * .6, y + hang * .3, z1 * .6), (x1, y + hang, z1), 2.6 * s, .5 * s, N).apart()
        if i % 2: k.pil((x1 * .3, y - 4 * s, z1 * .3 + 1), (x1 * .8, y + hang * .55 - 1.6 * s, z1 * .8 + 1), 1.3 * s, 1. * s, D_.SNEEUW)
    k.pil((0, -112 * s, 0), (0, -128 * s, 0), 2 * s, .4, N)
D_.den = den
def obelisk(k): k.duw(0, 0, -20); [k.doos(0, -4 - i * 7, 0, 34 - i * 7, 4, 15 - i * 3, BLOK, rond=.5) for i in range(3)]; k.samen(.6).pil((0, -22, 0), (0, -112, 0), 12, 5, BLOK).apart(); sterretje(k, 0, -122, 2, 17); k.doos(0, -34, 10.4, 6, 7, .8, WRAKST, rond=.4); k.pop()
def ruine(k, b, h, zaad): # muurstuk met lege ramen
    r = np.random.default_rng(zaad); k.doos(0, -h / 2, 0, b / 2, h / 2, 7, STEEN if zaad % 2 else PLAAT, rond=.4)
    for x in np.arange(-b / 2 + 12, b / 2 - 6, 21):
        for y in np.arange(-h + 16, -14, 25): k.doos(x, y, 6.6, 6, 8, 1, ZWART); k.doos(x, y + 9, 7.6, 7, 1.2, 1.6, BETON); r.random() < .3 and k.pil((x - 5, y - 6, 8), (x + 5, y + 6, 8), .9, .9, STAM2)
ZET.update({'den': lambda k, q, M, z: den(k, (1.0, 1.25, .85, 1.4)[z % 4], z), 'puin': lambda k, q, M, z: puin(k, z), 'wrak': lambda k, *a: wraktank(k), 'draad': lambda k, *a: draad(k), 'vaandel': lambda k, *a: vaandel(k), 'lamp': lambda k, *a: lantaarn(k), 'kale': lambda k, q, M, z: kale(k, z, 1.35), 'beeld': lambda k, *a: obelisk(k)})
D_.PLAAT = PLAAT = Stof('#121418', '#23262b', '#393d42', '#54585a', '#747674', '#9c9c96', patroon=blokken); D_.KREM = KREM = Stof('#1c0608', '#380c0e', '#5c1614', '#80241c', '#a43e2c', '#c46a4c', patroon=baksteen); D_.STEEN = STEEN = Stof('#180a08', '#301410', '#4e221a', '#6e3626', '#8e523c', '#b07c60', patroon=baksteen)
D_.LAMP = Stof('#a04c10', '#d88024', '#f4b84c', '#ffe090', gloei=True); D_.SNEEUW = Stof('#4c5868', '#6c7a8c', '#909eae', '#b4c0cc', '#d2dae0', '#e8ecee', ruis=.14, schaal=(7, 4, 7)); D_.DEN = Stof('#060a0a', '#0c1614', '#162420', '#22362c', '#344c3a', '#4e664c', ruis=.4, schaal=(2.4, 2, 2.4)); D_.BLAUW = Stof('#0a141c', '#14283a', '#20405a', '#34607c', '#5484a0', '#84aec0', ruis=.3, schaal=(2, 6, 2)); D_.TREK = KEVLAR; D_.HOUT = Stof('#120c08', '#2a1c12', '#48321e', '#6a4c2e', '#8e6a44', '#b09068', ruis=.3, schaal=(1.4, 7, 1.4)); D_.WITH = Stof('#282624', '#44403c', '#68625a', '#8c8678', '#b0a898', '#d0c8b8', ruis=.3, schaal=(3, 3, 3))
raam0 = D_.raam
def raam(k, x, y, z, b=7, h=9, licht=False): # meestal donker en kapot, soms brandt er iets
    n = int(abs(x * 7 + y * 3)) % 5; raam0(k, x, y, z, b, h, licht and n < 3)
    if n == 1: k.pil((x - b, y - h + 2, z + 2), (x + b, y + h - 3, z + 2), 1.4, 1.4, STAM2); k.pil((x + b, y - h + 3, z + 2.4), (x - b, y + h - 2, z + 2.4), 1.4, 1.4, STAM2)
D_.raam = raam
# ---------- lucht en verte ----------
def verte(M):
    r = np.random.default_rng(11); w = 1500; Y = np.arange(HH)[:, None] / HH; X = np.arange(w)[None] / w; f = fb(w, HH, 420, 130, 3, 5); f2 = fb(w, HH, 170, 58, 8, 5); f3 = fb(w, HH, 40, 14, 5, 3)
    gl = np.exp(-((X - .3) / .2) ** 2) + .8 * np.exp(-((X - .82) / .15) ** 2); v = np.clip((Y - .12) / .58, 0, 1) ** 1.7; L = trap(v * (.62 + .38 * gl) + (f - .5) * .1, ['#0c1018', '#121924', '#1b2532', '#283441', '#3a4450', '#564f52', '#7c5446', '#a85832', '#d4702a', '#f09a40'], .9)
    wo = f * .62 + f2 * .5 + f3 * .12 - .62 + (.35 - np.abs(Y - .3)) * .3; m = wo > 0; ond = np.clip((np.roll(f2 + f * .7, -10, 0) - (f2 + f * .7)) * 9 + .34, 0, 1); lic = ond * (.35 + .65 * np.clip((Y - .1) * 2.2, 0, 1)) * (.5 + .7 * gl) + (1 - np.clip(wo * 7, 0, 1)) * .22; C = trap(np.clip(lic, 0, 1), ['#0a0d13', '#10151d', '#19212b', '#252e39', '#38404a', '#584c4c', '#84503c', '#b4602e', '#dc8436'], .8); L[m] = C[m]; L = np.dstack([L, np.full(L.shape[:2], 255.)])
    def rookzuil(A, x, y, h, b, z, kl=('#14161c', '#1e2128', '#2c3038', '#40434a'), vuurgl=True): # schuine rookkolom
        H1, W1 = A.shape[:2]; yy, xx = np.mgrid[:H1, :W1]; u = np.clip((y - yy) / h, 0, 1.4); hart = x + u ** 1.3 * h * .5; n = fb(W1, H1, 44, 30, z, 4); d = np.abs((xx - hart + W1 / 2) % W1 - W1 / 2) / (b * (.35 + u * 1.5)) + (n - .5) * 1.9 + np.clip(u - .8, 0, 1) * 2.4; q = (d < .8) & (yy <= y); K = hz_(*kl); c = K[np.clip(((n * .9 + (hart - xx) / b * .16 + .1) * len(kl)).astype(int), 0, len(kl) - 1)]
        if vuurgl: gg = np.clip(1 - u * 5, 0, 1)[..., None] * np.clip(1.3 - d, 0, 1)[..., None]; c = c * (1 - gg * .75) + np.array([220, 96, 30.]) * gg * .75
        A[q] = np.dstack([c, np.full((H1, W1), 255.)])[q]
    # laag 1: stad als schaduw tegen de gloed
    S = np.zeros((HH, 1300, 4)); [rookzuil(S, x, y, h, b, i) for i, (x, y, h, b) in enumerate(((210, 400, 330, 34), (640, 396, 300, 24), (980, 404, 370, 40)))]
    for i in range(46): x = i * 28.4 + r.uniform(-12, 12); b = r.uniform(10, 32); h = r.uniform(24, 92) * (1.5 if i % 9 == 4 else 1); xs = np.arange(int(x - b), int(x + b)) % 1300; t = 412 - h + (fb(len(xs) + 4, 2, 9, 9, i, 3, False)[0][:len(xs)] - .5) * (26 if i % 3 == 0 else 4); [S.__setitem__((slice(int(a), HH), c), [*(hx('#262a33') * (1 - (i % 3) * .12) + 8 * (i % 3)), 255]) for a, c in zip(t, xs)]; [S.__setitem__((slice(int(yy), int(yy) + 3), slice(int(xx) % 1296, int(xx) % 1296 + 2)), [*hx(('#e08838', '#a85428', '#14161c')[r.integers(3)]), 255]) for xx in np.arange(x - b + 4, x + b - 4, 7) for yy in np.arange(412 - h + 20, 412, 10) if r.random() < .22]
    for x in (120, 520, 860, 1150): S[290:412, x:x + 4] = [30, 33, 40, 255]; S[288:292, x - 40:x + 14] = [30, 33, 40, 255]; [S.__setitem__((slice(290 + abs(q) // 3, 293 + abs(q) // 3), slice(x + q, x + q + 1)), [30, 33, 40, 255]) for q in range(-38, 2)] # hijskranen
    d = np.clip((np.arange(HH)[:, None] - 300) / 130, 0, 1) * (.34 + .3 * fb(1300, HH, 160, 26, 4)); mm = S[..., 3] > 0; S[..., :3] = np.where(mm[..., None], S[..., :3] * (1 - d[..., None]) + np.array([142, 88, 62.]) * d[..., None], 0)
    # laag 2: torens, fabrieken en flats
    A = np.zeros((HH, 1800, 4)); hz = '#5e5a5e'; [rookzuil(A, x, y, h, b, 20 + i, ('#101216', '#191c22', '#252930', '#363a40')) for i, (x, y, h, b) in enumerate(((330, 380, 360, 38), (1330, 370, 380, 44)))]
    for i, (x, h, b, q) in enumerate(((90, 66, 12, 0), (150, 92, 15, 1), (212, 58, 10, 0), (420, 62, 32, 2), (560, 92, 9, 4), (600, 80, 8, 4), (690, 48, 40, 5), (860, 74, 36, 2), (1010, 96, 14, 3), (1120, 60, 11, 0), (1168, 82, 14, 1), (1290, 58, 38, 2), (1460, 46, 46, 5), (1530, 98, 9, 4), (1690, 70, 30, 2))):
        k = Klei()
        if q < 2: k.buis((0, -h, 0), (0, 4, 0), b * .8, PLAAT if q else KREM); k.buis((0, -h, 0), (0, -h + 4, 0), b, BETON); [k.doos(a, -h * .6, b * .74, 2, 7, 1, ZWART, rond=1.6) for a in (-4, 5)]; ui(k, 0, -h, 0, b, (GOUDR, Stof('#0c1c1c', '#183434', '#2c5450', '#487c70', '#74a894'))[q], (Stof('#101e1a', '#1e3a30', '#34584a', '#507c68'), GOUDR)[q])
        if q == 2: k.doos(0, -h / 2, 0, b, h / 2, 10, PLAAT); [k.doos(a, c, 10.6, 2, 2.8, .6, D_.LAMP if r.random() < .16 else ZWART) for a in np.arange(-b + 5, b - 2, 8) for c in np.arange(-h + 8, -6, 10)]
        if q == 3: k.doos(0, -h / 2, 0, b, h / 2, 10, KREM); k.doos(0, -h, 0, b + 2, 2, 11, BETON); k.pil((0, -h, 0), (0, -h - 42, 0), b, 1, Stof('#101e1a', '#1e3a30', '#34584a', '#507c68')); sterretje(k, 0, -h - 46, 2, 7); k.buis((0, -h + 16, 10), (0, -h + 16, 12), 8, GOUDR)
        if q == 4: k.buis((0, -h, 0), (0, 4, 0), b * .56, KREM, b * .9); [k.buis((0, -h + a, 0), (0, -h + a + 4, 0), b * .62, BETON) for a in (2, 14)]
        if q == 5: k.doos(0, -h / 2, 0, b, h / 2, 12, STEEN); [k.doos(-b + 8 + a * 16, -h - 3, 0, 8, 5, 12, RSTAAL, -18) for a in range(int(b / 8))]; [k.doos(a, -h * .5, 12.6, 5, 8, .8, D_.LAMP if r.random() < .3 else ZWART) for a in np.arange(-b + 9, b - 4, 15)]
        plek(A, k, x, 392, 120, 200, 60, 180, hz, .64, na=lambda P: sneeuwkap(vuil(P, i, 0, 1, .34 if q in (2, 5) else 0, 0), i, 3))
    for i in range(30): k = Klei(); den(k, r.uniform(.24, .4), i) if i % 3 else kale(k, i, .5); plek(A, k, i * 60 + r.uniform(-16, 16), 398 + r.uniform(0, 6), 60, 90, 30, 80, hz, .64, na=lambda P: sneeuwkap(P, i, 2))
    def rug(C, y, amp, sx, z, kl, haze=None, kk=0): # besneeuwde rug met geulen en voren
        w = C.shape[1]; t = y + (fb(w, 2, sx, 9, z, 4)[0] - .5) * amp; d = np.arange(HH)[:, None] - t[None]; m = d >= 0; a = fb(w, HH, 60, 7, z + 5, 4); b = fb(w, HH, 13, 4, z + 6, 3); c = trap(.86 - d / 110 + (a - .5) * .9 + (b - .5) * .35, kl); mod = (a * .7 + b * .4 > .66) & (d > 4); c[mod] = trap(b, ['#26201c', '#3a312a', '#50453a', '#6a5e50'])[mod]; c = c * (1 - kk) + hx(haze) * kk if haze else c; C[m] = np.dstack([c, np.full(d.shape, 255.)])[m]
    rug(A, 390, 12, 240, 9, ['#3c4654', '#56626e', '#76828c', '#98a2a8'], hz, .56)
    # laag 3: verwoeste wijk, masten en dood bos
    B_ = np.zeros((HH, 2200, 4)); hz = '#444a54'; [rookzuil(B_, x, y, h, b, 40 + i, ('#0c0d10', '#14161a', '#1e2126', '#2c3036')) for i, (x, y, h, b) in enumerate(((560, 390, 330, 30), (1700, 390, 390, 36)))]
    for i, x in enumerate((180, 640, 1180, 1760)): k = Klei(); mast(k, 118); plek(B_, k, x + 90, 412, 80, 160, 40, 140, hz, .5)
    for x in range(2200): # kabels tussen de masten
        for a, b in ((270, 730), (730, 1270), (1270, 1850), (1850, 2470)):
            for dx in (0, 2200) if b > 2200 else (0,):
                xx = x + dx
                if a <= xx < b: u = (xx - a) / (b - a); [B_.__setitem__((int(412 - q + 4 * 30 * u * (1 - u)), x), [30, 34, 40, 255]) for q in (204, 232)]
    for i, (x, b, h) in enumerate(((60, 84, 70), (380, 104, 92), (560, 60, 56), (900, 120, 80), (1080, 70, 104), (1420, 110, 72), (1600, 76, 96), (1960, 118, 88), (2110, 60, 60))):
        k = Klei(); k.doos(0, -h / 2, -6, b / 2, h / 2, 12, PLAAT if i % 2 else STEEN, rond=.4); [(k.doos(a, c, 6.4, 5, 6, .7, D_.WITH), k.doos(a, c, 7, 3.8, 4.8, .7, D_.LAMP if r.random() < .14 else ZWART), k.doos(a, c + 7, 8, 6, 1, 2, BETON)) for a in np.arange(-b / 2 + 10, b / 2 - 5, 16) for c in np.arange(-h + 13, -8, 19)]
        if i % 3 == 1: k.doos(-b / 2 + 26, -h - 11, 0, 18, 9, 1, DROOD, rond=.6); sterretje(k, -b / 2 + 26, -h - 11, 2, 6); [k.pil((-b / 2 + 26 + q, -h - 4, -1), (-b / 2 + 26 + q, -h + 2, -1), 1, 1, STAALD) for q in (-12, 12)]
        plek(B_, k, x, 416, 150, 180, 75, 160, hz, .44, na=lambda P: sneeuwkap(vuil(P, i + 40, 3, 3, (.7, .3, 0)[i % 3], .4), i, 4))
    for i in range(22): k = Klei(); kale(k, 60 + i, r.uniform(.7, 1.05)) if i % 3 else den(k, r.uniform(.6, .85), 60 + i); plek(B_, k, i * 100 + r.uniform(-34, 34), 420 + r.uniform(-2, 8), 110, 150, 55, 136, hz, .4, na=lambda P: sneeuwkap(P, i, 3))
    rug(B_, 412, 16, 300, 21, ['#343e4c', '#4c5866', '#6a7684', '#8c98a2', '#aab4bc'], hz, .3)
    # laag 4: vlak achter het pad: muren, puin, wrakken, prikkeldraad
    N = np.zeros((HH, 2600, 4)); hz = '#1c222a'
    for i, (x, q) in enumerate(((100, 'muur'), (330, 'puin'), (520, 'kale'), (720, 'draad'), (900, 'wrak'), (1130, 'muur'), (1330, 'puin'), (1480, 'lamp'), (1640, 'kale'), (1800, 'draad'), (1990, 'muur'), (2180, 'puin'), (2330, 'kale'), (2480, 'egel'))):
        k = Klei(); {'muur': lambda: ruine(k, 96, (74, 58, 84)[i % 3], i), 'puin': lambda: puin(k, i, 40), 'kale': lambda: kale(k, i + 9, 1.25), 'draad': lambda: draad(k, 90), 'wrak': lambda: wraktank(k), 'lamp': lambda: lantaarn(k, False), 'egel': lambda: egel(k)}[q](); plek(N, k, x, 424, 150, 190, 75, 172, hz, .3, na=lambda P: sneeuwkap(vuil(P, i + 80, 3 if q == 'muur' else 0, 1, .8 if q == 'muur' else 0, .5), i, 4))
    rug(N, 420, 20, 260, 33, ['#28323e', '#3c4854', '#566270', '#76828e', '#949ea8'], hz, .1)
    # laag 6: donkere schimmen vlak voor de camera
    F_ = np.zeros((HH, 3600, 4)); don = Stof('#050608', '#090b0e', '#0f1216', '#171b20', '#20252b', '#2c3238')
    for i, x in enumerate(np.arange(120, 3600, 440)):
        k = Klei(); q = i % 4
        if q == 0: [k.pil((a, 20, 0), (a + 6, -34, 0), 4, 3, don) for a in (-60, 60)]; [k.pil((-66, y, 0), (70, y + 5, 0), .9, .9, don) for y in (-26, -12, 2)]; [(k.pil((a, y + 2.5, 0), (a + 5, y - 2, 0), .6, .2, don), k.pil((a + 5, y + 2.5, 0), (a, y - 2, 0), .6, .2, don)) for a in range(-52, 60, 15) for y in (-26, -12, 2)]
        if q == 1: [k.doos(r.normal(0, 40), 14 - r.uniform(0, 16), 0, r.uniform(6, 17), r.uniform(5, 11), 8, don, r.uniform(0, 90), rond=1) for _ in range(16)]
        if q == 2: [k.bol(a, 8 - j * 9, 0, 15, 6.4, 9, don, a % 9 - 4) for j, n in enumerate((5, 4, 2)) for a in np.arange(-n * 12, n * 12, 24)]
        if q == 3: k.samen(3).pil((-40, 30, 0), (10, -20, 0), 6, 3, don).pil((10, -20, 0), (34, -30, 0), 3, 1.4, don).pil((0, -10, 0), (6, -44, 0), 2.6, 1, don).apart()
        op(F_, k.beeld(190, 100, 95, 60, rand=False, naad=99), x - 190, HH - 96, None, 0, True)
    return L, S, A, B_, N, F_
def mistlaag(w=1024, h=150): f = fb(w, h, 260, 46, 5, 5); y = np.arange(h)[:, None] / h; a = np.clip((f - .36) * 2.6, 0, 1) * np.sin(np.pi * y) ** 1.2; b = np.tile(B, (h // 4 + 1, w // 4))[:h, :w]; return np.dstack([np.full((h, w, 3), [150, 150, 154.]), np.floor(a * 7 + b) / 7 * 120])
# ---------- de grond en alles wat erop staat ----------
RAND_ = 13 # zoveel spelpunten sneeuw is er zichtbaar voor de voeten langs
def grond(C, M, schim):
    L = M['lang'] * S2; X = np.arange(L); G = (np.interp(X / S2, *zip(*M['grond'])) + BOVEN) * S2; Y = np.arange(HH)[:, None]; r = np.random.default_rng(7); a = fb(L, HH, 90, 9, 4, 4, False); b = fb(L, HH, 16, 5, 9, 3, False); c = fb(L, HH, 5, 3, 12, 2, False); bov = G - 5 + (fb(L, 2, 36, 9, 2, 3, False)[0] - .5) * 7; voor = G + RAND_ * S2 + (fb(L, 2, 50, 9, 3, 3, False)[0] - .5) * 13; d = Y - bov; u = d / (voor - bov); m = d >= 0
    # bevroren aarde met lagen, keien en wortels
    e = Y - voor; v = .56 - e / 120 + (a - .5) * .8 + (b - .5) * .7 + (c - .5) * .3; v += .14 * (np.mod(e + a * 40, 23) < 2.5); K = trap(v, ['#060608', '#0c0b0e', '#151316', '#201c1d', '#2f2826', '#413730', '#574a3e', '#6c5e50'])
    for _ in range(int(L / 24)):
        cx, dy, s = r.uniform(0, L), r.uniform(20, 120), r.uniform(6, 25); x0, x1 = int(max(0, cx - s * 1.6)), int(min(L, cx + s * 1.6)); cy = np.interp(cx, X, voor) + dy; y0, y1 = int(max(0, cy - s)), int(min(HH, cy + s))
        if y1 <= y0: continue
        q, p = np.mgrid[y0:y1, x0:x1]; p, q = (p - cx) / (s * 1.4), (q - cy) / (s * .85); f = c[y0:y1, x0:x1]; g = b[y0:y1, x0:x1]; ee = np.maximum(np.abs(p * .9 + q * .4), np.abs(q)) + p * p * .3 + (g - .5) * .5; ll = .66 - np.hypot(p + .45, q + .6) * .48 + (f - .5) * .3 - dy / 380; ll -= .3 * (np.abs(p * .6 - q + .2) < .06); mm = ee < .82; K[y0:y1, x0:x1][mm] = trap(ll, ['#08090c', '#12141a', '#1e222a', '#2e343e', '#444c56', '#626a72', '#868c90'])[mm]; K[y0:y1, x0:x1][(ee >= .82) & (ee < .94)] *= .5
    # platgelopen sneeuw: licht achter, sporen en modder in het midden
    l = .80 - np.abs(u - .3) * .34 + (a - .5) * .7 + (b - .5) * .34; W_ = trap(l, ['#38424f', '#4c5866', '#667380', '#86929c', '#a6b0b8', '#c4ccd2', '#dde2e6']); mo = (a * .62 + b * .5 + .16 * np.exp(-((u - .55) / .2) ** 2) > .69); W_[mo] = trap(.5 + (c - .5) * .9 + (b - .5), ['#17120f', '#241d18', '#352b23', '#4a3d31', '#625343'])[mo]
    for spoor in (.42, .78): q = np.abs(u - spoor - (a - .5) * .2) < .05; W_[q & (np.mod(X[None] + np.round(b * 3), 9) < 6)] *= .74 # rupssporen
    for _ in range(int(L / 260)): # inslagkraters
        cx, s = r.uniform(0, L), r.uniform(16, 34); h_ = np.hypot((X - cx) / s, (u - .5) / .42) + (b - .5) * .5; q = h_ < 1.35; W_[q] = np.where((h_ < .8)[..., None], trap(.3 + (Y - G) / 60 + (c - .5) * .5, ['#0a090b', '#16120f', '#251e19', '#392f27']), W_ * .72)[q]
    # slagschaduw van gebouwen en spullen: naar voren en naar rechts
    sch = np.zeros((HH, L), bool); hoog = np.clip((Y - G) / .2, 0, 150)
    for (x0, voet, mas) in schim:
        h, w = mas.shape; xs = np.arange(max(0, x0), min(L, x0 + w + 110)); yy = np.arange(int(max(0, voet - 6)), int(min(HH, voet + 34))); XX, YY = np.meshgrid(xs, yy); hh = np.clip((YY - voet) / .2, 0, 170); sx = (XX - hh * .62 - x0).astype(int); sy = (voet - hh - 1 - (voet - h)).astype(int); ok = (sx >= 0) & (sx < w) & (sy >= 0) & (sy < h); sch[np.ix_(yy, xs)] |= ok & mas[np.clip(sy, 0, h - 1), np.clip(sx, 0, w - 1)]
    W_ = np.where((sch & (np.abs(Y - G) < 60))[..., None], W_ * [.46, .5, .6], W_); W_ = np.where((np.abs(u) < .12)[..., None], W_ * .9, W_)
    lip = (u > .9) & (u < 1.02 + (b - .5) * .5); W_[lip] = trap(.62 + (a - .5) - (u - .9) * 2, ['#2c3642', '#46525f', '#6a7682', '#94a0aa', '#c0c8ce'])[lip]
    ijs = (e > 0) & (e < 15 * np.clip(fb(L, 2, 5, 5, 21, 1, False)[0] * 2.4 - 1.1, 0, 1)); K = np.where((np.clip(e, 0, 14)[..., None] < 14) & (e > 0)[..., None], K * (.45 + .55 * np.clip(e / 14, 0, 1))[..., None], K); K[ijs] = trap(.8 - e / 18, ['#2e3a46', '#54626e', '#8a98a2', '#c0ccd2'])[ijs]
    s_ = np.where((e < 0)[..., None] | lip[..., None], W_, K); q = m; C[q] = np.dstack([s_, np.full((HH, L), 255.)])[q]
    ha = fb(L, 2, 7, 7, 30, 2, False)[0] # dorre sprieten door de sneeuw
    for x in np.nonzero(ha > .68)[0][::3]: h = int(4 + ha[x] * 9); y = int(G[x] - 2 + (x * 7 % 9)); [C.__setitem__((y - q, min(L - 1, int(x + q * .3 * ((x % 3) - 1)))), [*hx(('#6a5c40', '#8a7a54', '#3c3424')[x % 3]), 255]) for q in range(h) if 0 <= y - q < HH]
def voorgrond(M):
    L = M['lang'] * S2; C = np.zeros((HH, L, 4)); schim = []; KAPOT = {'flat': .55, 'muur': .3, 'poortoren': .12}
    for z, q in enumerate(M['bouw']):
        n, x = q[0], q[1]; gy = np.interp(x + (q[3] / 2 if len(q) > 3 else 0), *zip(*M['grond'])); k = Klei()
        if n in BREED: fn, b = BREED[n]; b = q[3] if len(q) > 3 else b; fn(k, b, gy - q[2]); w, ox = int(b + 80), 40
        else: ZET[n](k, q, M, z); w, ox = (330, 110)
        A = k.beeld(w, 250, ox, 236, diep=80); huis = n in ('izba', 'flat', 'muur', 'bunker', 'poortoren', 'raketwagen', 'stalen'); A = vuil(A, z + 5, 7 if huis else 2, 3 if huis else 1, 0 if n not in KAPOT or len(q) > 2 else KAPOT[n], .55); A = sneeuwkap(A, z, 5 if huis else 4); x0, y0 = int((x - ox) * S2), int((gy + BOVEN - 236 + 1) * S2)
        if n not in ('draad',): schim.append((x0, (gy + BOVEN) * S2, A[:236 * S2, :, 3] > 0))
        if n == 'paalbord': # СТОП
            for i in range(4):
                R_ = [('01110', '10001', '10000', '10000', '10000', '10001', '01110'), ('11111', '00100', '00100', '00100', '00100', '00100', '00100'), ('01110', '10001', '10001', '10001', '10001', '10001', '01110'), ('11111', '10001', '10001', '10001', '10001', '10001', '10001')][i]
                for j, q_ in enumerate(R_):
                    for e, c in enumerate(q_):
                        if c == '1': yy, xx = (236 - 45) * S2 + j * 2 - int((i * 6 + e) * .1) , (ox - 21) * S2 + (i * 6 + e) * 4; A[yy:yy + 2, xx:xx + 3, :3] = hx('#d8b868')
        op(C, A, x0, y0)
    grond(C, M, schim); return C
if __name__ == '__main__':
    import os; from concurrent.futures import ThreadPoolExecutor; T = 'src/images/kommando/'
    for nr in [int(q) for q in sys.argv[1:] if q.isdigit()] or [0]:
        M = KAART[nr]; n = nr + 1; verte_, voor_, mist_, mn = verte, voorgrond, mistlaag, 'mist'
        if M['sfeer'] == 'regen': import front2; verte_, voor_, mist_, mn = front2.verte, front2.voorgrond, front2.mistlaag, f'm{n}-mist'
        if M['sfeer'] == 'zon': import front3; verte_, voor_, mist_, mn = front3.verte, front3.voorgrond, front3.mistlaag, f'm{n}-mist'
        P = '/tmp/lagen%d.npz' % n; oud = dict(np.load(P)) if os.path.exists(P) else {}
        if 'v' not in sys.argv or 'verte' not in ' '.join(oud): lagen = verte_(M); oud.update({f'verte{i}': q.astype('uint8') for i, q in enumerate(lagen)})
        if 'a' not in sys.argv: oud['voor'] = voor_(M).astype('uint8')
        np.savez(P, **oud); W = 480 * S2; Z = [('lucht', oud['verte0'], 0), ('stad', oud['verte1'], .08), ('ver', oud['verte2'], .2), ('mid', oud['verte3'], .42), ('dicht', oud['verte4'], .68), ('voor', oud['voor'], 1), ('vlak', oud['verte5'], 1.5)]
        if 'kijk' not in sys.argv:
            def schrijf_(q): Image.fromarray(q[1], 'RGBA').save(T + q[0] + '.webp', lossless=True, method=6)
            dl = [(f'm{n}-{q}', D) for q, D, _ in Z if q != 'voor'] + [(f'm{n}-voor{i}', oud['voor'][:, x:x + 2048]) for i, x in enumerate(range(0, oud['voor'].shape[1], 2048))] + [(mn, mist_().astype('uint8'))]
            with ThreadPoolExecutor(4) as E: list(E.map(schrijf_, dl))
        for i, cx in enumerate((0, 420, 900, 1450, 1880, 2540, M['lang'] - 480)):
            f = Image.new('RGBA', (W, HH))
            for q, D, p in Z: x = int(cx * p * S2) % max(1, D.shape[1]); D2 = D[:, x:x + W]; D2 = np.concatenate([D2, D[:, :W - D2.shape[1]]], 1) if D2.shape[1] < W else D2; f.alpha_composite(Image.fromarray(D2, 'RGBA'))
            f.crop((0, BOVEN * S2, W, HH)).convert('RGB').save(f'/home/user/w/f{i}.png')
