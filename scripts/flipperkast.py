# De flipperkast "Operatie Ezinge": speelveld, banen, losse figuren en de achterwand. Gebruik: python3 scripts/flipperkast.py (vanuit de hoofdmap; node en fonttools nodig)
# De maten komen uit src/game/flipperbaan.js. Alles wordt groter getekend met hoogte, licht en schaduw, en daarna teruggebracht tot D pixels per punt. Het geschilderde veld zelf staat in flipperverf.py.
import json, math, os, subprocess, sys, io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from fontTools.ttLib import TTFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import flipperverf as fv, flipperfig as ff
from flipperverf import schilder
S = 4; D = 2; UIT = 'src/images/flipper'; os.makedirs(UIT, exist_ok=True)
G = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import * as b from './src/game/flipperbaan.js'; console.log(JSON.stringify(b))"], capture_output=True, text=True, check=True).stdout)
TW, TH = G['TW'], G['TH']; W, H = TW * S, TH * S
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32); X, Y = (XX + .5) / S, (YY + .5) / S
_f = TTFont('node_modules/@fontsource/jersey-15/files/jersey-15-latin-400-normal.woff2'); _f.flavor = None; _b = io.BytesIO(); _f.save(_b); FONT = lambda n: ImageFont.truetype(io.BytesIO(_b.getvalue()), n)
hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
def ruis(X, Y, s, zaad, lagen=4):
    out = 0; tot = 0; a = 1
    for o in range(lagen):
        r = np.random.default_rng(zaad + o); x, y = X / s * 2 ** o + 3, Y / s * 2 ** o + 3; g = r.random((int(y.max()) + 3, int(x.max()) + 3)); i, j = x.astype(int), y.astype(int); f, e = x - i, y - j; f = f * f * (3 - 2 * f); e = e * e * (3 - 2 * e)
        out = out + a * ((g[j, i] * (1 - f) + g[j, i + 1] * f) * (1 - e) + (g[j + 1, i] * (1 - f) + g[j + 1, i + 1] * f) * e); tot += a; a *= .5
    return (out / tot).astype(np.float32)
def verloop(v, stops):
    p = [s[0] for s in stops]; c = np.array([hx(s[1]) for s in stops]); return np.stack([np.interp(v, p, c[:, k]) for k in range(3)], -1).astype(np.float32)
def meng(a, b, k): k = np.clip(k, 0, 1)[..., None] if getattr(k, 'ndim', 0) == 2 else k; return a * (1 - k) + b * k
def lijnafstand(X, Y, p, marge=26):
    if X.shape == (H, W) and marge: # alleen rekenen in de buurt van de lijn
        x0, x1, y0, y1 = (int(max(0, (f(q[k] for q in p) + g) * S)) for f, g, k in ((min, -marge, 0), (max, marge, 0), (min, -marge, 1), (max, marge, 1))); v = (slice(y0, y1), slice(x0, x1)); uit = [np.full(X.shape, 1e9, np.float32), np.zeros(X.shape, np.float32), np.zeros(X.shape, np.float32)]
        for a, b in zip(uit, _lijn(X[v], Y[v], p)): a[v] = b
        return uit
    return _lijn(X, Y, p)
def _lijn(X, Y, p):
    d = np.full(X.shape, 1e9, np.float32); s = np.zeros(X.shape, np.float32); kant = np.zeros(X.shape, np.float32); loop = 0
    for (ax, ay), (bx, by) in zip(p, p[1:]):
        dx, dy = bx - ax, by - ay; l = math.hypot(dx, dy)
        if l < 1e-6: continue
        t = np.clip(((X - ax) * dx + (Y - ay) * dy) / l / l, 0, 1); q = np.hypot(X - ax - dx * t, Y - ay - dy * t); m = q < d; d = np.where(m, q, d); s = np.where(m, loop + t * l, s); kant = np.where(m, np.sign((X - ax) * dy - (Y - ay) * dx), kant); loop += l
    return d, s, kant
glad = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def vaag(a, r): return np.array(Image.fromarray(np.clip(a * 255, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
def veelhoek(p, w=W, h=H, s=S): i = Image.new('L', (w, h)); ImageDraw.Draw(i).polygon([(x * s, y * s) for x, y in p], fill=255); return np.array(i) > 0
def licht(alb, hoog, glans=.5, sterk=.32, schaduw=True): # hoogtekaart naar licht: helling, glans en slagschaduw van linksboven
    gy, gx = np.gradient(hoog * S); nx, ny, nz = -gx, -gy, np.full(hoog.shape, 1.6, np.float32); l = np.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / l, ny / l, nz / l
    L = np.array([-.45, -.6, .66]); d = nx * L[0] + ny * L[1] + nz * L[2]; h = np.array([-.24, -.32, .91]); sp = np.clip(nx * h[0] + ny * h[1] + nz * h[2], 0, 1) ** 40
    v = 1 + (d - .66) * sterk * 3; out = alb * np.clip(v, .25, 1.7)[..., None]
    if schaduw:
        s = np.zeros(hoog.shape, np.float32)
        for i in range(1, 16): dx, dy = round(i * .5 * S), round(i * .7 * S); q = np.zeros_like(hoog); q[dy:, dx:] = hoog[:-dy, :-dx]; s = np.maximum(s, glad(0, 1.2, q - hoog - i * .62))
        out *= (1 - .55 * vaag(s, .53 * S))[..., None]
    return out + (sp * 255 * glans * (np.hypot(gx, gy) > .02))[..., None]
def klein(rgb, al=None, s=S // D, stap=7): # terug naar pixels, met een fijn raster tussen de tinten
    h, w = rgb.shape[0] // s, rgb.shape[1] // s; r = rgb[:h * s, :w * s]
    if al is None: a = r.reshape(h, s, w, s, 3).mean((1, 3)); A = None
    else: q = al[:h * s, :w * s]; A = q.reshape(h, s, w, s).mean((1, 3)); a = (r * q[..., None]).reshape(h, s, w, s, 3).mean((1, 3)) / np.maximum(A, 1e-4)[..., None]
    g = a.mean(-1, keepdims=True); a = g + (a - g) * 1.12; b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w, None]; a = np.clip(np.round((a + b * stap) / stap) * stap, 0, 255)
    return Image.fromarray(np.dstack([a, np.clip(A * 255, 0, 255)]).astype('uint8') if A is not None else a.astype('uint8'))
def tekst(img, x, y, t, n, kleur, rand=None, s=S, anker='mm', dik=1):
    d = ImageDraw.Draw(img); d.text((x * s, y * s), t, font=FONT(n * s), fill=kleur, anchor=anker, stroke_width=dik * s if rand else 0, stroke_fill=rand)
nar = lambda i: np.array(i, np.float32)
def grauw(a, dek=1.): # rauw en somber: doffe middentinten, blauwzwarte schaduw, roet en krassen; vuur en rood blijven diep verzadigd
    h, w = a.shape[:2]; s = h / TH if h > 1000 else 6; Y, X = np.mgrid[0:h, 0:w].astype(np.float32) / s; g = a.mean(-1, keepdims=True); warm = np.clip((a[..., 0] - a[..., 2] - 50) / 110, 0, 1) * np.clip((a[..., 0] - a[..., 1] - 6) / 60, 0, 1); a = g + (a - g) * (.58 + .5 * warm)[..., None]
    x = np.clip(a / 255, 0, 1); x = x ** 1.25; x = x * (1.02 + .1 * warm)[..., None] + (1 - x) ** 5 * np.array([.012, .026, .04]); n = ruis(X, Y, 46, 71, 5); x *= (1 - .42 * glad(.5, .74, n))[..., None]; k = glad(.735, .76, ruis(X * .22 + Y * .05, Y * 3.1, 5, 72, 2)) * glad(.45, .6, ruis(X, Y, 40, 73, 2)); x *= (1 + .22 * k)[..., None]; x *= (.955 + .09 * ruis(X, Y, .6, 74, 1))[..., None]
    return np.clip(x * 255 * dek, 0, 255).astype(np.float32)
# ---------- het speelveld ----------
def speelveld():
    a, _ = schilder(X, Y, S, FONT, ruis, verloop, meng, G); g = a.mean(-1, keepdims=True); a = grauw(a, .8) # rustiger dan de bal en de lampjes
    # lanceerbaan
    k = (X > 278) & (X < 296) & (Y > 180); a = np.where(k[..., None], verloop(np.abs(X - 287) / 9, [(0, '#58607c'), (.7, '#343858'), (1, '#1c1c38')]) * (.85 + .25 * ((Y / 10).astype(int) % 2))[..., None], a)
    # ---- hoogtes en kleuren van de onderdelen
    hoog = np.zeros((H, W), np.float32)
    # gaten
    for (x, y), kl in ((G['UFO'], '#58ffd8'), (G['HOL'], '#7a4a28')):
        q = np.hypot(X - x, Y - y); a = meng(a, hx('#04020c'), glad(9, 8, q)); r_ = glad(12, 11, q) * glad(8, 9, q); a = meng(a, hx(kl), r_); hoog += r_ * 1.5
        if kl == '#7a4a28': n = ruis(X, Y, 4, 3, 3); k = glad(17, 13, q + n * 5) * glad(8, 9.5, q); a = meng(a, verloop(n, [(0, '#3c2010'), (.5, '#7c4c24'), (1, '#c08848')]), k); hoog += k * n * 5
    # lampjes: gedoofd glas in een ring
    for l in G['LAMPEN']:
        n, x, y, soort, kl = l[:5]; ex = l[5] if len(l) > 5 else 0; q = lampvorm(X, Y, l); rand = glad(2.3, 1.8, q); a = meng(a, hx('#140a24'), rand); a = meng(a, verloop((X - x + Y - y) / 22 + .5, [(0, '#ffffff'), (.5, '#b8a890'), (1, '#6c5868')]), glad(1.7, 1.2, q)); rand = glad(.7, .3, q); vul = glad(.2, -.4, q); a = meng(a, hx('#140a24'), rand); fac = .5 + .5 * np.cos(np.arctan2(Y - y, X - x) * 12); a = meng(a, (hx(kl) * .52 + hx('#281838') * .4) * (.86 + .2 * fac)[..., None], vul); a = meng(a, hx(kl) * .5 + 80, vul * glad(-1, -3.5, q) * (Y < y - 1) * .4)
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    for l in G['LAMPEN']:
        if l[3] == 'l': tekst(im, l[1] + .4, l[2] - .2, l[5], 13 if len(l[5]) < 2 else 11, '#1c0c28')
    tekst(im, 143, 566.3, 'NOG EENS', 9, '#2c1408')
    a = nar(im)
    # wanden
    binnen = veelhoek([p for p in G['WANDEN'][0]['p']] + [[298, 640], [10, 640]]); rd, _, _ = lijnafstand(X, Y, G['WANDEN'][0]['p'] + [[298, 640]]); buiten = ~binnen
    hout = verloop(ruis(X * .5, Y * 4, 16, 40, 4) , [(.2, '#28301c'), (.5, '#48542c'), (.8, '#707c44')]); a = np.where((buiten & (Y > 150))[..., None], hout, a); hoog = np.where(buiten, 8 + 0 * hoog, hoog)
    for w in G['WANDEN'][1:]: pass
    for w in G['WANDEN']:
        dd, _, _ = lijnafstand(X, Y, w['p']); st = w['s']; m = glad(2.5, 1.9, dd); prof = np.sqrt(np.clip(1 - (dd / 2.6) ** 2, 0, 1))
        kl = dict(rand=('#5c6484', '#f4f8ff'), gids=('#4858a0', '#d8e8ff'), baan=('#b06820', '#ffe0a0'), post=('#c02868', '#ffd0e8'), kant=('#4858a0', '#d8e8ff'))[st]; a = meng(a, verloop(prof, [(0, kl[0]), (1, kl[1])]), m); hoog = np.where(dd < 2.6, np.maximum(hoog, (9 if st != 'post' else 7) * (.55 + .45 * prof)), hoog)
    for w in G['WANDEN']: # rubberen paaltjes op de vrije uiteinden
        if w['s'] in ('gids', 'baan'):
            for x, y in (w['p'][0], w['p'][-1]): q = np.hypot(X - x, Y - y); a = meng(a, hx('#f8f0e0'), glad(4, 3.4, q)); a = meng(a, hx('#e83850'), glad(2.6, 2, q)); hoog = np.where(q < 4, np.maximum(hoog, 10 * np.sqrt(np.clip(1 - (q / 5) ** 2, 0, 1)) + 1), hoog)
    dd, _, _ = lijnafstand(X, Y, G['KLEP']); a = meng(a, hx('#ffd838'), glad(1.6, 1, dd)); hoog = np.where(dd < 1.6, 6, hoog)
    for t_ in G['SLING']: # rubber om de slingshots
        for p in ((t_[0], t_[1]), (t_[1], t_[2]), (t_[0], t_[2])): dd, _, _ = lijnafstand(X, Y, p); a = meng(a, hx('#f4ece0'), glad(2.4, 1.8, dd)); hoog = np.where(dd < 2.4, 6, hoog)
        for x, y in t_: q = np.hypot(X - x, Y - y); a = meng(a, hx('#b8c0d8'), glad(4, 3.4, q)); hoog = np.where(q < 4, 8, hoog)
    for x, y, r in G['BUMPER']: hoog = np.where(np.hypot(X - x, Y - y) < 13, 7, hoog)
    LICHT = [(20, 160), (274, 160), (42, 262), (250, 262), (57, 258), (239, 258), (95, 243), (201, 243), (120, 296), (176, 296), (32, 452), (254, 452), (79, 538), (207, 538), (20, 334), (266, 334), (20, 396), (266, 396)]
    a = licht(a, hoog)
    for x, y in LICHT + [(q, 70) for q in (103, 133, 163, 193)] + [(69, 480), (217, 480)]: a += (hx('#ffb868') * .42)[None, None] * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / 340)[..., None] # gloeilampjes onder het plastic
    over = OVER[1]; a *= (1 - .5 * SCHADUW)[..., None] # schaduw van de hoge banen
    vig = np.hypot((X - 150) / 210, (Y - 320) / 420); a *= (1.05 - .3 * glad(.5, 1.05, vig))[..., None]; 
    return a
def lampvorm(X, Y, l): # afstand tot de rand van het lampje, negatief is erin
    _, x, y, soort, _ = l[:5]; e = l[5] if len(l) > 5 else 0
    if soort in 'ol': return np.hypot(X - x, Y - y) - (e if soort == 'o' else 7)
    if soort == 'b': return np.hypot(np.maximum(np.abs(X - x) - e, 0), np.maximum(np.abs(Y - y) - 1.5, 0)) - 4.5
    h = math.radians(e); r = l[6]; u, v = (X - x) * math.cos(h) + (Y - y) * math.sin(h), -(X - x) * math.sin(h) + (Y - y) * math.cos(h)
    kop = np.maximum(np.abs(u) * .86 + (v + r) * -0 + (v) * -.5 - r * .5, v - r * .12); kop = np.maximum(np.abs(u) * .8 - (v + r) * .6, v - r * .15); steel = np.maximum(np.abs(u) - r * .38, np.abs(v - r * .45) - r * .6); return np.minimum(kop, steel)
def lampen(): # dezelfde lampjes, maar dan aan
    a = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32)
    for l in G['LAMPEN']:
        q = lampvorm(X, Y, l); m = q < 1.7; c = hx(l[4]); k = glad(0, -5, q); v = meng(np.broadcast_to(c, a.shape), hx('#ffffff'), (.25 + .75 * k) * (1 if l[3] != 'l' else .7)); v = meng(v, c * .45, glad(-.2, .5, q)); a[m] = v[m]; al = np.maximum(al, glad(1.6, 1, q))
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); [tekst(im, l[1] + .4, l[2] - .2, l[5], 15, '#28102c') for l in G['LAMPEN'] if l[3] == 'l']; tekst(im, 143, 566.3, 'NOG EENS', 9, '#401800'); return klein(nar(im), al)
# ---------- wat boven de bal hangt: hellingen, draadrails, plastic ----------
def overlaag():
    a = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32); hoog = np.zeros((H, W), np.float32); sch = np.zeros((H, W), np.float32)
    def leg(k, c, dek=1.): # k = masker 0..1
        nonlocal a, al
        k = np.clip(k * dek, 0, 1); n = k + al * (1 - k); a = np.where((n > 1e-4)[..., None], ((c if getattr(c, 'ndim', 1) == 3 else np.broadcast_to(c, a.shape)) * k[..., None] + a * (al * (1 - k))[..., None]) / np.maximum(n, 1e-4)[..., None], a); al = n
    # plastic op de slingshots
    for i, t in enumerate(G['SLING']):
        cx, cy = np.mean(t, 0); m = veelhoek([(cx + (x - cx) * .8, cy + (y - cy) * .8) for x, y in t]).astype(np.float32); m = vaag(m, 1.2); kl = verloop((Y - 450) / 66, [(0, '#a8b468'), (.5, '#64743c'), (1, '#303c20')] if i == 0 else [(0, '#ff9058'), (.5, '#d83c28'), (1, '#741424')]); leg(glad(.4, .6, m), kl); r_ = glad(.3, .5, m) * glad(.9, .6, m); leg(r_, hx('#ffffff'), .8); hoog = np.maximum(hoog, glad(.3, .8, m) * 11)
        sx = 1 if i == 0 else -1; bl = veelhoek([(cx + sx * q, cy + p) for q, p in ((-1, -17), (5, -4), (1, -4), (6, 10), (-5, -1), (-1, -1), (-6, -14))]); leg(vaag(bl.astype(np.float32), .8), hx('#ffe858')); sch = np.maximum(sch, m)
        for x, y in t: q = np.hypot(X - x, Y - y); leg(glad(3.2, 2.6, q), hx('#e8f0ff')); hoog = np.where(q < 3, 13 * np.sqrt(np.clip(1 - (q / 4) ** 2, 0, 1)), hoog)
    kleuren = (('#7c8c48', '#f0f0a8', '#ffffe0'), ('#c84c24', '#ffc888', '#fff0d8'))
    for i, b in enumerate(G['BANEN']):
        d0, s0, _ = lijnafstand(X, Y, b['p'][:b['top'] + 1]); d1, s1, k1 = lijnafstand(X, Y, b['p'][b['top']:]); c0, c1, c2 = kleuren[i]; s1 = s1 + b['st']
        m = glad(13.6, 13, d0) * (Y < 286); vl = glad(10.6, 10, d0); kolom = np.where((s0 % 16 + d0 * .55) % 16 < 5, 1, 0) * (d0 < 8); vloer = meng(np.broadcast_to(hx(c0) * .75, a.shape), hx(c1), kolom * .75); leg(m * vl, vloer, .74); leg(m * (1 - vl), hx(c1)); rim = m * glad(11.4, 12, d0); leg(rim, hx(c2)); hoog = np.maximum(hoog, m * (10 + np.minimum(s0, 110) * .05) * (1 - .45 * vl)); sch = np.maximum(sch, m * .9)
        # draadrails: twee rails boven, een beugel om de zoveel punten
        eind = glad(-1, 1, s1 - b['st']) ; bg = ((s1 - b['st']) % 24) ; bgl = glad(1.7, 1.1, np.abs(bg - 12)) * (d1 < 8.2); leg(bgl * eind, verloop(np.sqrt(np.clip(1 - (d1 / 8.4) ** 2, 0, 1)), [(0, '#f0f8ff'), (1, '#58648c')]), .95)
        rail = glad(1.7, 1.0, np.abs(d1 - 7.2)); leg(rail * eind, verloop(np.clip(1 - np.abs(d1 - 7.2) / 1.7 + k1 * .0, 0, 1), [(0, '#5c6c98'), (.5, '#b8c8e8'), (1, '#ffffff')])); hoog = np.where((rail > .3) & (s1 > b['st']), 20, hoog); sch = np.maximum(sch, np.maximum(rail, bgl) * eind)
        (x0, y0) = b['p'][0]; kl = glad(13, 12.4, np.abs(X - x0)) * (Y > 283) * (Y < 291); leg(kl, verloop((Y - 283) / 8, [(0, '#e8f0ff'), (1, '#6c7898')])); 
        for yy in (287,): leg(glad(1.6, 1, np.hypot(np.abs(X - x0) - 9, Y - yy)), hx('#384060'))
    # poortje boven de lanceerbaan en kapjes op de palen bovenin
    for w in G['WANDEN']:
        if w['s'] == 'post': (x, y0), (_, y1) = w['p']; q, _, _ = lijnafstand(X, Y, w['p']); eind = (Y < y0 + 1.5) | (Y > y1 - 1.5); leg(glad(5, 4.4, q), hx('#280818')); leg(glad(4.3, 3.7, q), meng(np.broadcast_to(hx('#fff4d8'), a.shape), hx('#d81c34'), eind * 1.)); leg(glad(2, 1.4, q) * ~eind, hx('#ffffff')); leg(glad(1.6, 1.1, np.minimum(np.hypot(X - x, Y - y0), np.hypot(X - x, Y - y1))), hx('#d0d8f0')); hoog = np.where(q < 4.4, 9, hoog); sch = np.maximum(sch, q < 4.4)
    # onderplaat, met de afvoer in het midden
    pl = veelhoek([(0, 604), (12, 598), (60, 604), (100, 616), (120, 640), (0, 640)]) | veelhoek([(276, 598), (226, 604), (186, 616), (166, 640), (276, 640)]) | veelhoek([(276, 616), (300, 616), (300, 640), (276, 640)]); k = vaag(pl.astype(np.float32), 1.2); vl = verloop((Y - 598) / 42, [(0, '#98a468'), (.4, '#5c6838'), (1, '#2c341c')]); vl = meng(vl, hx('#28241c'), glad(7, 8.2, np.minimum(np.abs(X - 143), 1e3) * 0 + (Y - 598) * .8)); leg(glad(.4, .6, k), vl); leg(glad(.3, .5, k) * glad(.85, .6, k), hx('#ffe8b0')); hoog = np.maximum(hoog, glad(.3, .8, k) * 9)
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
    for x, t in ((49, '3 BALLEN'), (237, 'VEEL SUCCES')): d.rounded_rectangle([(x - 31) * S, 612 * S, (x + 31) * S, 628 * S], 2 * S, fill='#fff0cc', outline='#f8c040', width=S); tekst(im, x, 619.8, t, 11 if len(t) < 9 else 9, '#a01030')
    a = nar(im)
    b = licht(a, hoog, .5, .22, False); b = b * .35 + grauw(b, .95) * .65; q = np.zeros_like(sch); q[13:, 8:] = sch[:-13, :-8]; return b, al, vaag(q, 3)
OA, OL, SCHADUW = overlaag(); OVER = (OA, OL)
# ---------- losse figuren: in een eigen klein vlak ----------
FIJN = 1 # 1 voor het puntenscherm, 2 voor de tafel
class Vel:
    def __init__(s, w, h, z=6): s.w, s.h, s.z = w, h, z; s.im = Image.new('RGBA', (w * z, h * z)); y, x = np.mgrid[0:h * z, 0:w * z].astype(np.float32); s.X, s.Y = (x + .5) / z, (y + .5) / z; s.a = np.zeros((h * z, w * z, 3), np.float32); s.al = np.zeros((h * z, w * z), np.float32)
    def leg(s, k, c, dek=1.): c = hx(c) if isinstance(c, str) else c; k = np.clip(np.asarray(k, np.float32) * dek, 0, 1); n = k + s.al * (1 - k); s.a = np.where((n > 1e-4)[..., None], (np.broadcast_to(c, s.a.shape) * k[..., None] + s.a * (s.al * (1 - k))[..., None]) / np.maximum(n, 1e-4)[..., None], s.a); s.al = n
    def el(s, cx, cy, rx, ry): return glad(1 + .5 / min(rx, ry), 1 - .2 / min(rx, ry), np.hypot((s.X - cx) / rx, (s.Y - cy) / ry))
    def bol(s, cx, cy, rx, ry, stops, rand='#180820', lx=-.35, ly=-.45): 
        if rand: s.leg(s.el(cx, cy, rx + 1, ry + 1), rand)
        s.leg(s.el(cx, cy, rx, ry), verloop(1.02 - np.hypot((s.X - cx) / rx - lx, (s.Y - cy) / ry - ly) * .7, stops))
    def poly(s, p, c, rand=None):
        if rand: m = vaag(veelhoek(p, s.w * s.z, s.h * s.z, s.z).astype(np.float32), s.z * .9); s.leg(glad(.06, .12, m), rand)
        s.leg(veelhoek(p, s.w * s.z, s.h * s.z, s.z), c)
    def lijn(s, p, w, c): d, _, _ = lijnafstand(s.X, s.Y, p); s.leg(glad(w + .15, w - .15, d), c)
    def img(s): i = klein(s.a, s.al, s.z // FIJN, 8 // FIJN + 2); q = np.array(i); q[..., 3] = np.where(q[..., 3] > 110, 255, 0); return Image.fromarray(q)
def figuur(w, h, fn): # tekenen met de verf van flipperverf.py, dan terug naar pixels
    z = 8; v = fv.Verf(w, h, z, FONT); fn(v); a, al = v.uit(); a = a / np.maximum(al, 1e-3)[..., None]; i = klein(a, al, z // FIJN, 8 // FIJN + 2); q = np.array(i); q[..., 3] = np.where(q[..., 3] > 110, 255, 0); return Image.fromarray(q)
def tank(): return figuur(104, 64, lambda v: (setattr(v, 'winst', .86), ff.tank(v, 54, 33, .9)))
def kooi(): return figuur(28, 28, lambda v: ff.kooi(v, 14, 14, .64))
def para(): return figuur(32, 42, lambda v: ff.parachute(v, 16, 20, 1.05))
def held(): return figuur(42, 48, lambda v: ff.heldkop(v, 19, 24, 1.05))
def kist(): return figuur(36, 32, lambda v: ff.kist(v, 18, 14, 1))
def soldaat(aan): return figuur(18, 21, lambda v: (v.vul(v.rond(9, 11, 8.6), '#ffd048', .8) if aan else None, ff.masker(v, 9, 12, .46)))
def vat(aan): return figuur(18, 22, lambda v: ff.vat(v, 9, 11, .95, aan))
def lamp(kl): return figuur(9, 7, lambda v: v.vul(v.vak(1.4, 1.2, 7.6, 5.8, 2), kl, 1))
def paddenstoel(aan, kl): # zeemijn met tuiten
    def f(v):
        k = [(0, '#ff9070'), (.4, '#d02c28'), (1, '#5c0c1c')] if not kl else [(0, '#b8c8d0'), (.4, '#54687c'), (1, '#1c2438')]
        if aan: k = [(0, '#ffffff'), (.35, '#fff0a0'), (.7, '#ffb040'), (1, '#e85020')]
        for i in range(8): h = i * math.pi / 4 + .39; v.lijn([(20 + math.cos(h) * 12, 20 + math.sin(h) * 12), (20 + math.cos(h) * 17, 20 + math.sin(h) * 17)], fv.INKT, 5.4); v.lijn([(20 + math.cos(h) * 12, 20 + math.sin(h) * 12), (20 + math.cos(h) * 16.8, 20 + math.sin(h) * 16.8)], '#c0c8d0' if not aan else '#ffffff', 3.2)
        v.vul(v.rond(20, 20, 14.6), (10, 8, 30, 33, k), 1.5); v.lijn(v.rond(20, 20, 9.6), fv.INKT, .9, True, .6); [v.vul(v.rond(20 + math.cos(q) * 12, 20 + math.sin(q) * 12, 1), '#ffe8c0', .6) for q in np.arange(0, 6.2, .785)]
        v.vul(v.rond(20, 20, 7.6), fv.GOUD if not aan else '#ffffff', 1.1); v.vul([(18.7, 15), (21.3, 15), (20.8, 21.4), (19.2, 21.4)], fv.INKT); v.vul(v.rond(20, 24, 1.3), fv.INKT); v.lijn(glad_boog(20, 20, 12.4, 200, 262), '#ffffff', 1.6, dek=.75)
    if aan: return figuur(40, 40, f)
    from flipperrelief import in_vak
    return figuur(40, 40, lambda v: in_vak(20)(lambda V: (setattr(V, 'mat', 'staal'), V.c.translate(-20, -20), f(V)))(v, 20, 20))
glad_boog = fv.boogp
def flipper(h): # punt naar rechts, h = hoek in radialen
    n = 66; v = Vel(n, n); cx, cy = 9, n / 2 - 6; F = G['FL']; c, s = math.cos(h), math.sin(h); u, w = (v.X - cx) * c + (v.Y - cy) * s, -(v.X - cx) * s + (v.Y - cy) * c; t = np.clip(u / F, 0, 1); d = np.hypot(u - t * F, w); R = 7 - t * 2.6
    v.leg(glad(R + 1.3, R + .7, d), '#1c0820'); v.leg(glad(R + .1, R - .3, d), verloop((d / R), [(0, '#e02848'), (1, '#b01038')])); v.leg(glad(R - 1.7, R - 2.2, d), verloop(.5 - ((v.X - cx - u * c) * -s * 0 + w) / 9, [(0, '#c8a060'), (.35, '#ffe8b0'), (.7, '#fffbf0'), (1, '#ffffff')])); v.leg(glad(.9, .4, np.abs(w + R * .72)) * (t > 0) * (t < 1), '#ff98a0', .8)
    v.leg(v.el(cx, cy, 3.2, 3.2), '#5c6488'); v.leg(v.el(cx - .6, cy - .7, 1.8, 1.8), '#e8f0ff'); return v.img()
def molen(h): # wieken, h in graden
    v = Vel(48, 48); 
    for q in range(4):
        r = math.radians(h + q * 90); P = lambda u, w: (24 + math.cos(r) * u - math.sin(r) * w, 24 + math.sin(r) * u + math.cos(r) * w)
        v.poly([P(6, 0), P(21, 0), P(21, 6.5), P(6, 5)], '#c0ccd8', '#1c1420')
        for u in (9, 12, 15, 18): v.lijn([P(u, 0), P(u, 5.6)], .4, '#50607c')
        v.lijn([P(0, 0), P(22, 0)], 1.1, '#c42420')
    v.bol(24, 24, 3.6, 3.6, [(0, '#8c5418'), (.6, '#f0b840'), (1, '#fff8c0')]); return v.img()
def achterwand(): # brandend dorp in de nacht, met de commando links; de tank rijdt er in het spel voorlangs
    from flipperrelief import vuurbal
    w, h, s = 200, 150, 6; y, x = np.mgrid[0:h * s, 0:w * s].astype(np.float32); x, y = (x + .5) / s, (y + .5) / s
    n = ruis(x * .8, y * 1.3, 38, 4, 6); g = np.exp(-np.abs(y - 128) / 34) * (.55 + .5 * np.exp(-((x - 140) / 60) ** 2)); a = verloop(np.clip(n * .62 - .16 + g * .72, 0, 1), [(0, '#07090d'), (.2, '#12181e'), (.36, '#2a2a2a'), (.52, '#54301c'), (.68, '#9c4414'), (.84, '#dc7c20'), (1, '#ffc458')])
    r_ = np.random.default_rng(3)
    for q in range(56, 206, 9): # huizen in puin, als silhouet met gloed erachter
        b = 14 + r_.random() * 26; top = 134 - b + np.abs(ruis(x, y * 0 + q, 2.4, q, 3) - .5) * 16 + np.abs(x - q) * (r_.random() * .5); m = (np.abs(x - q) < 7) & (y > top); lt = np.clip((y - top) / 40, 0, 1); a = np.where(m[..., None], np.array([15, 14, 15]) + np.array([30, 13, 5]) * lt[..., None], a)
        for j in range(int(b // 9)):
            for z in (-3, 3): m = (np.abs(x - q - z) < 1.1) & (np.abs(y - (128 - j * 8)) < 1.9); a = np.where(m[..., None], hx(('#1c1412', '#ffa438', '#d86418')[int(r_.integers(0, 3))]), a)
    v = fv.Verf(w, h, s, FONT)
    for q, k, r, z in ((122, 98, 17, 81), (184, 88, 21, 84), (150, 110, 12, 85)): v.beeld(vuurbal(z + 40, 'rook'), q - r * 1.2, k - r * 2.6, r * 3); v.beeld(vuurbal(z, 'vuur'), q - r * 1.4, k - r * 1.4, r * 2.8)
    v.beeld(vuurbal(91, 'rook'), 60, 104, 60); v.beeld(vuurbal(92, 'rook'), 130, 112, 74)
    v.vul([(0, 136), (70, 133), (200, 134), (200, 150), (0, 150)], (0, 133, 0, 150, [(0, '#3c3026'), (1, '#12100f')])); ff.held(v, 41, 94, 1.42); fv.vlam(v, 103, 92, 1.1)
    b, al = v.uit(); a = b + a * (1 - al[..., None]); a = a * (1 - .5 * glad(70, 118, np.hypot(x - 100, (y - 75) * 1.2)))[..., None]; return klein(a, None, s // 2, 6)
def logo():
    s = 4; i = Image.new('RGBA', (130 * s, 46 * s)); 
    for dy, k in ((2.4, '#1c0c08'), (0, None)): [tekst(i, 65, y0 + dy, w, n, k or '#fff', k or '#1c0c08', s, dik=2.4) for y0, w, n in ((13, 'OPERATIE', 21), (31, 'EZINGE', 27))]
    a = nar(i); y = np.mgrid[0:a.shape[0], 0:a.shape[1]][0] / s; wit = (a[..., :3].min(-1) / 255)[..., None]; boven = verloop(y, [(5, '#ffffff'), (13, '#c0ccd8'), (14, '#586478'), (21, '#d0d8e0')]); onder = verloop(y, [(21, '#fffbd0'), (30, '#ffd040'), (31.5, '#e85018'), (41, '#ffb040')]); a[..., :3] = np.where((y < 22)[..., None], boven, onder) * wit + a[..., :3] * (1 - wit); q = klein(a[..., :3], a[..., 3] / 255, s // FIJN, 8); r = np.array(q); r[..., 3] = np.where(r[..., 3] > 120, 255, 0); return Image.fromarray(r)
def bewaar(delen, naam, breed):
    x = y = rij = 0; plek = {}
    for n, i in delen.items():
        if x + i.width > breed: x = 0; y += rij; rij = 0
        plek[n] = [x, y, i.width, i.height]; x += i.width; rij = max(rij, i.height)
    v = Image.new('RGBA', (breed, y + rij)); [v.paste(i, tuple(plek[n][:2])) for n, i in delen.items()]; v.save(f'{UIT}/{naam}.webp', lossless=True); return plek
if __name__ == '__main__':
    deel = sys.argv[1] if len(sys.argv) > 1 else 'alles' # 'veld' of 'los' maakt alleen dat deel
    if deel != 'los':
        klein(speelveld()).save(f'{UIT}/veld.webp', quality=93, method=6)
        o = np.array(klein(OA, OL)); o[..., 3] = np.where(o[..., 3] < 40, 0, o[..., 3]); Image.fromarray(o).save(f'{UIT}/boven.webp', quality=93, method=6); lampen().save(f'{UIT}/lampen.webp', quality=93, method=6)
    if deel != 'veld':
        achterwand().save(f'{UIT}/achter.webp', lossless=True); N = 14
        for FIJN, naam in ((1, 'los'), (2, 'los2')):
            delen = dict(tank=tank(), logo=logo(), held=held(), kist=kist(), kooi=kooi(), para=para(), bump0=paddenstoel(0, 0), bump0a=paddenstoel(1, 0), bump1=paddenstoel(0, 1), bump1a=paddenstoel(1, 1), sold=soldaat(0), solda=soldaat(1), vat=vat(0), vata=vat(1), ul0=lamp('#8c2c10'), ul1=lamp('#ffe070'))
            for i in range(8): delen[f'molen{i}'] = molen(i * 11.25)
            for i in range(N): delen[f'flip{i}'] = flipper(G['RUST'] + (G['OP'] - G['RUST']) * i / (N - 1))
            p = bewaar(delen, naam, 396 * FIJN)
            if FIJN == 1: open('src/game/flipperdelen.js', 'w').write('// Plek van elk los deel in images/flipper/los.webp (los2.webp is hetzelfde, twee keer zo fijn); gemaakt door scripts/flipperkast.py\nexport default ' + json.dumps(p).replace('"', "'") + ';\n')
