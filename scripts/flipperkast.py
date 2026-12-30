# De flipperkast "UFO boven Ezinge": speelveld, banen, losse figuren en de achterwand. Gebruik: python3 scripts/flipperkast.py (vanuit de hoofdmap; node en fonttools nodig)
# De maten komen uit src/game/flipperbaan.js. Alles wordt drie keer zo groot getekend met hoogte, licht en schaduw, en daarna teruggebracht tot pixels.
import json, math, os, subprocess, sys, io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from fontTools.ttLib import TTFont
S = 3; UIT = 'src/images/flipper'; os.makedirs(UIT, exist_ok=True)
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
def lijnafstand(X, Y, p):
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
        for i in range(1, 16): dx, dy = round(i * 1.5), round(i * 2.1); q = np.zeros_like(hoog); q[dy:, dx:] = hoog[:-dy, :-dx]; s = np.maximum(s, glad(0, 1.2, q - hoog - i * .62))
        out *= (1 - .55 * vaag(s, 1.6))[..., None]
    return out + (sp * 255 * glans * (np.hypot(gx, gy) > .02))[..., None]
def klein(rgb, al=None, s=S, stap=10): # terug naar pixels, met een fijn raster tussen de tinten
    h, w = rgb.shape[0] // s, rgb.shape[1] // s; r = rgb[:h * s, :w * s]
    if al is None: a = r.reshape(h, s, w, s, 3).mean((1, 3)); A = None
    else: q = al[:h * s, :w * s]; A = q.reshape(h, s, w, s).mean((1, 3)); a = (r * q[..., None]).reshape(h, s, w, s, 3).mean((1, 3)) / np.maximum(A, 1e-4)[..., None]
    g = a.mean(-1, keepdims=True); a = g + (a - g) * 1.12; b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w, None]; a = np.clip(np.round((a + b * stap) / stap) * stap, 0, 255)
    return Image.fromarray(np.dstack([a, np.clip(A * 255, 0, 255)]).astype('uint8') if A is not None else a.astype('uint8'))
def tekst(img, x, y, t, n, kleur, rand=None, s=S, anker='mm', dik=1):
    d = ImageDraw.Draw(img); d.text((x * s, y * s), t, font=FONT(n * s), fill=kleur, anchor=anker, stroke_width=dik * s if rand else 0, stroke_fill=rand)
nar = lambda i: np.array(i, np.float32)
DIER = Image.open('src/images/dieren.webp').convert('RGBA').crop((0, 0, 37, 29)); DIER = DIER.crop(DIER.getbbox())
# ---------- landschap: nacht boven Ezinge; ook voor de achterwand ----------
def toren(d, x, y, z, c, licht='#ffd860'): # de losse kerktoren met zadeldak en de kerk ernaast
    P = lambda *p: [(x + a * z, y - b * z) for a, b in p]
    d.polygon(P((0, 0), (0, 34), (7, 46), (14, 34), (14, 0)), fill=c); d.polygon(P((20, 0), (20, 16), (26, 27), (50, 27), (56, 16), (56, 0)), fill=c)
    for a, b in ((5, 24), (5, 12)): d.rectangle([x + a * z, y - (b + 5) * z, x + (a + 3.5) * z, y - b * z], fill=licht)
    for a in (25, 33, 41, 49): d.rectangle([x + a * z, y - 11 * z, x + (a + 3) * z, y - 4 * z], fill=licht)
def huis(d, x, y, z, c, dak, licht='#ffc850'):
    P = lambda *p: [(x + a * z, y - b * z) for a, b in p]
    d.polygon(P((0, 0), (0, 9), (24, 9), (24, 0)), fill=c); d.polygon(P((-2, 9), (4, 19), (20, 19), (26, 9)), fill=dak)
    for a in (4, 10, 17): d.rectangle([x + a * z, y - 7 * z, x + (a + 3) * z, y - 3 * z], fill=licht)
def boom(d, x, y, r, c):
    d.rectangle([x - r * .12, y - r, x + r * .12, y], fill=c)
    for a, b, q in ((0, -1.5, .75), (-.5, -1.15, .55), (.5, -1.2, .55), (.1, -1, .6)): d.ellipse([x + (a - q) * r, y + (b - q) * r, x + (a + q) * r, y + (b + q) * r], fill=c)
def lucht(X, Y, y0, y1, zaad=3): # paarse nacht met melkweg en sterren
    v = (Y - y0) / (y1 - y0); a = verloop(v, [(0, '#0c0830'), (.3, '#22105c'), (.55, '#5a1c86'), (.75, '#a82c84'), (.9, '#f0605c'), (1, '#ffb458')])
    n = ruis(X, Y, 60, zaad, 5); band = np.exp(-((X * .55 + (Y - y0) * .75 - 150) / 60) ** 2); a = meng(a, hx('#5868e8'), np.clip((n - .38) * 2.2, 0, 1) * band * .75 * (1 - glad(.5, .85, v))); a = meng(a, hx('#f080e8'), np.clip((ruis(X, Y, 40, zaad + 9, 5) - .52) * 3, 0, 1) * band * .6 * (1 - glad(.45, .8, v)))
    r = np.random.default_rng(zaad); wx, wy = X.max(), y1 - y0
    for _ in range(210):
        x, y, z = r.random() * wx, y0 + r.random() ** 1.4 * wy * .75, r.random(); d = np.hypot(X - x, Y - y); m = d < 3.5; k = np.clip(1.15 * (.4 + z * .7) - d[m], 0, 1); a[m] = a[m] * (1 - k[:, None]) + hx('#fff8e0') * k[:, None]
        if z > .9: k = np.clip(1 - np.minimum(np.abs(X - x)[m] * 4 + d[m] * .4, np.abs(Y - y)[m] * 4 + d[m] * .4), 0, 1); a[m] += (hx('#a8d0ff') * k[:, None])
    return a
# ---------- het speelveld ----------
def speelveld():
    hor = 420; a = lucht(X, Y, 0, hor)
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); d = ImageDraw.Draw(im); s = S
    maan = np.hypot(X - 212, Y - 372); # maan achter het dorp
    a = nar(im); a += (hx('#ffd890') * .5)[None, None] * np.exp(-(maan / 40) ** 2)[..., None]; k = glad(19.5, 18.5, maan); a = meng(a, hx('#fff0c0') * (1 - .16 * np.clip((ruis(X, Y, 9, 5, 3) - .45) * 5, 0, 1))[..., None], k); im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
    v1, v2 = '#5c1c5c', '#2c0e40'
    d.polygon([(0, hor * s)] + [(x * s, (404 + 6 * math.sin(x / 23) + 4 * math.sin(x / 9)) * s) for x in range(0, 301, 3)] + [(W, hor * s)], fill=v1)
    for x, r in ((40, 9), (55, 12), (72, 8), (120, 9), (190, 10), (238, 13), (255, 9)): boom(d, x * s, 417 * s, r * s, v1)
    toren(d, 98 * s, 421 * s, 1.15 * s, v2); huis(d, 52 * s, 421 * s, 1.1 * s, v2, '#1c0830'); huis(d, 174 * s, 422 * s, 1.0 * s, v2, '#1c0830'); huis(d, 206 * s, 423 * s, 1.25 * s, v2, '#1c0830'); boom(d, 168 * s, 423 * s, 11 * s, v2); boom(d, 88 * s, 423 * s, 9 * s, v2); boom(d, 244 * s, 424 * s, 12 * s, v2); boom(d, 44 * s, 424 * s, 12 * s, v2)
    a = nar(im)
    # akkers in perspectief met een graancirkel
    m = Y > hor; t = (Y - hor) / (TH - hor); diep = 1 / (t + .16); u = (X - 143) * diep; veld = verloop(t, [(0, '#5c5c2c'), (.12, '#3c6c38'), (.45, '#1c5c4c'), (1, '#0c2c40')]); rij = .5 + .5 * np.sin(u * .32); veld = veld * (.78 + .34 * rij * glad(0, .15, t))[..., None] * (.8 + .4 * ruis(X, Y * 2.2, 14, 21, 4))[..., None]
    c = np.hypot((X - 143) / 1.0, (Y - 482) / 1.0); licht_ = hx('#e8c858'); graan = np.zeros(c.shape, np.float32)
    for r, w in ((56, 3.2), (30, 2.2)): graan = np.maximum(graan, glad(w + .7, w - .3, np.abs(c - r)))
    for i in range(6): h = math.radians(60 * i + 30); q = np.hypot(X - 143 - math.cos(h) * 72, Y - 482 - math.sin(h) * 72 * .92); graan = np.maximum(graan, glad(6, 5, q)); h2 = X * 0; dd, _, _ = lijnafstand(X, Y, [(143 + math.cos(h) * 30, 482 + math.sin(h) * 30), (143 + math.cos(h) * 66, 482 + math.sin(h) * 62)]); graan = np.maximum(graan, glad(1.6, .8, dd))
    veld = meng(veld, licht_ * (.62 + .3 * ruis(X, Y, 2.5, 8, 2))[..., None], graan * .72); a = np.where(m[..., None], veld, a); a = meng(a, hx('#ffb060'), np.exp(-((Y - hor) / 4) ** 2) * .55)
    # de lichtstraal van de ufo, en de koe die erin zweeft
    br = 16 + np.clip(Y - 262, 0, 170) * .33; k = glad(1, .62, np.abs(X - 148) / br) * glad(256, 280, Y) * (1 - glad(400, 436, Y) * .95); a += (hx('#58f0d0') * .5) * (k * (1 - .55 * glad(300, 400, Y)) * (.7 + .3 * np.sin((Y - 262) * .22) ** 2))[..., None]
    z = S * 1.35; koe = DIER.resize((round(DIER.width * z), round(DIER.height * z)), Image.LANCZOS).rotate(14, expand=True, resample=Image.BICUBIC); im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); im.paste(koe, (round(148 * S - koe.width / 2), round(388 * S - koe.height / 2)), koe)
    a = nar(im); a = meng(a, hx('#0a0626'), .10 + .16 * glad(430, 640, Y))
    # randen van geschilderde banen: naar de banen toe
    for x0, x1, kl in ((58, 94, '#28c8d8'), (202, 238, '#ff58b8')):
        q = np.abs(X - (x0 + x1) / 2 - (Y - 300) * (.14 if x0 < 143 else -.14)); k = glad(12.5, 11.5, q) * glad(9.5, 10.5, q) * (Y > 300) * (Y < 366) ; a = meng(a, hx(kl), k * .9)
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
        n, x, y, soort, kl = l[:5]; ex = l[5] if len(l) > 5 else 0; q = lampvorm(X, Y, l); rand = glad(1.6, 1.0, q); vul = glad(.2, -.4, q); a = meng(a, hx('#140a24'), rand); a = meng(a, hx(kl) * .40 + hx('#281838') * .4, vul); a = meng(a, hx(kl) * .5 + 80, vul * glad(-1, -3.5, q) * (Y < y - 1) * .4)
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    for l in G['LAMPEN']:
        if l[3] == 'l': tekst(im, l[1] + .4, l[2] - .2, l[5], 15, '#1c0c28')
    tekst(im, 143, 566.3, 'NOG EENS', 9, '#2c1408')
    a = nar(im)
    # wanden
    binnen = veelhoek([p for p in G['WANDEN'][0]['p']] + [[298, 640], [10, 640]]); rd, _, _ = lijnafstand(X, Y, G['WANDEN'][0]['p'] + [[298, 640]]); buiten = ~binnen
    hout = verloop(ruis(X * .5, Y * 4, 16, 40, 4) , [(.2, '#3c1430'), (.5, '#6c2440'), (.8, '#a04048')]); a = np.where(buiten[..., None], hout, a); hoog = np.where(buiten, 8 + 0 * hoog, hoog)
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
    for x, y, r in G['BUMPER']: # ring onder de paddenstoel
        q = np.hypot(X - x, Y - y); a = meng(a, hx('#201038'), glad(18, 17, q)); a = meng(a, hx('#ffe8b0'), glad(17, 16, q) * glad(14, 15, q)); a = meng(a, hx('#d8d0f0'), glad(13.5, 12.5, q)); hoog = np.where(q < 13, 7, hoog)
    a = licht(a, hoog); over = OVER[1]; a *= (1 - .5 * SCHADUW)[..., None] # schaduw van de hoge banen
    vig = np.hypot((X - 150) / 210, (Y - 320) / 420); a *= (1.05 - .3 * glad(.5, 1.05, vig))[..., None]; a = np.where((buiten & (rd > 2))[..., None], a * .8, a)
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
        cx, cy = np.mean(t, 0); m = veelhoek([(cx + (x - cx) * .8, cy + (y - cy) * .8) for x, y in t]).astype(np.float32); m = vaag(m, 1.2); kl = verloop((Y - 450) / 66, [(0, '#48e0f0'), (.5, '#3068d8'), (1, '#6c28b8')] if i == 0 else [(0, '#ff80c8'), (.5, '#e83078'), (1, '#8c1c90')]); leg(glad(.4, .6, m), kl); r_ = glad(.3, .5, m) * glad(.9, .6, m); leg(r_, hx('#ffffff'), .8); hoog = np.maximum(hoog, glad(.3, .8, m) * 11)
        sx = 1 if i == 0 else -1; bl = veelhoek([(cx + sx * q, cy + p) for q, p in ((-1, -17), (5, -4), (1, -4), (6, 10), (-5, -1), (-1, -1), (-6, -14))]); leg(vaag(bl.astype(np.float32), .8), hx('#ffe858')); sch = np.maximum(sch, m)
        for x, y in t: q = np.hypot(X - x, Y - y); leg(glad(3.2, 2.6, q), hx('#e8f0ff')); hoog = np.where(q < 3, 13 * np.sqrt(np.clip(1 - (q / 4) ** 2, 0, 1)), hoog)
    kleuren = (('#18a0b8', '#a0fff8', '#d8ffff'), ('#c82888', '#ffa8e0', '#ffe8f8'))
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
        if w['s'] == 'post': (x, y0), (_, y1) = w['p']; q, _, _ = lijnafstand(X, Y, w['p']); leg(glad(4.6, 4, q), hx('#ff58a8')); leg(glad(2.4, 1.8, q), hx('#ffd0f0')); hoog = np.where(q < 4.4, 9, hoog); sch = np.maximum(sch, q < 4.4)
    # onderplaat, met de afvoer in het midden
    pl = veelhoek([(0, 604), (12, 598), (60, 604), (100, 616), (120, 640), (0, 640)]) | veelhoek([(276, 598), (226, 604), (186, 616), (166, 640), (276, 640)]) | veelhoek([(276, 616), (300, 616), (300, 640), (276, 640)]); k = vaag(pl.astype(np.float32), 1.2); vl = verloop((Y - 598) / 42, [(0, '#e8405c'), (.4, '#a01c50'), (1, '#4c0c38')]); st = (X * .8 + Y) % 22 < 9; vl = np.where((st & (Y > 612))[..., None], verloop((Y - 598) / 42, [(0, '#ffd848'), (1, '#c86c20')]), vl); leg(glad(.4, .6, k), vl); leg(glad(.3, .5, k) * glad(.85, .6, k), hx('#ffe8b0')); hoog = np.maximum(hoog, glad(.3, .8, k) * 9)
    b = licht(a, hoog, .55, .22, False); q = np.zeros_like(sch); q[13:, 8:] = sch[:-13, :-8]; return b, al, vaag(q, 3)
OA, OL, SCHADUW = overlaag(); OVER = (OA, OL)
# ---------- losse figuren: in een eigen klein vlak ----------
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
    def img(s): i = klein(s.a, s.al, s.z, 8); q = np.array(i); q[..., 3] = np.where(q[..., 3] > 110, 255, 0); return Image.fromarray(q)
def ufo():
    v = Vel(104, 60); v.leg(v.el(52, 38, 50, 17), '#140a28'); v.leg(v.el(52, 41, 40, 14), verloop(v.X / 104, [(0, '#5c6898'), (.5, '#30345c'), (1, '#1c1838')])) 
    v.leg(v.el(52, 36, 49, 15), verloop(v.X / 104 + (v.Y - 36) / 90, [(0, '#8490c0'), (.22, '#f4f8ff'), (.4, '#a8b4d8'), (.62, '#6470a0'), (.8, '#9ca8d0'), (1, '#343864')])); v.leg(v.el(52, 33.5, 40, 10), verloop(v.X / 104, [(0, '#c050d8'), (.35, '#ff98f0'), (.6, '#a838c0'), (1, '#50187c')])); v.leg(v.el(52, 32.5, 27, 7), '#281040')
    # het groene mannetje onder de koepel
    v.bol(52, 24, 9, 8.5, [(0, '#0c4c30'), (.4, '#30a848'), (.75, '#88f068'), (1, '#e0ffb0')], '#0c2820')
    for x in (47.5, 56.5): v.leg(v.el(x, 24, 3.1, 4), '#08080c'); v.leg(v.el(x - .8, 22.4, 1.1, 1.1), '#ffffff')
    v.lijn([(49.5, 29.6), (52, 30.4), (54.5, 29.6)], .5, '#0c4c30'); v.lijn([(47, 17), (44, 11)], .6, '#30a848'); v.lijn([(57, 17), (60, 11)], .6, '#30a848'); v.leg(v.el(44, 10, 1.7, 1.7), '#ffe858'); v.leg(v.el(60, 10, 1.7, 1.7), '#ffe858')
    k = glad(1.02, .98, np.hypot((v.X - 52) / 24, (v.Y - 31) / 25)) * (v.Y < 33.5); r = np.hypot((v.X - 52) / 24, (v.Y - 31) / 25); v.leg(k, '#80e8ff', .2); v.leg(k * glad(.86, .97, r), '#c8f8ff', .8); v.leg(k * v.el(41, 18, 4, 7), '#ffffff', .75)
    return v.img()
def ufolamp(kl): v = Vel(9, 7); v.bol(4.5, 3.5, 3.4, 2.4, [(0, kl[0]), (.6, kl[1]), (1, '#ffffff')], '#281040'); return v.img()
def paddenstoel(aan, kl):
    v = Vel(40, 40); c = [(0, '#5c0c28'), (.35, '#b81c38'), (.7, '#f04850'), (1, '#ffb098')] if not aan else [(0, '#e83030'), (.3, '#ff6848'), (.65, '#ffc070'), (1, '#fffbe0')]
    if kl: c = [(0, '#28105c'), (.35, '#5c2cc0'), (.7, '#9868f8'), (1, '#e0d0ff')] if not aan else [(0, '#7c48ff'), (.3, '#b080ff'), (.65, '#e8c8ff'), (1, '#ffffff')]
    v.bol(20, 20, 16, 16, c)
    for x, y, r in ((13, 13, 4), (25, 11, 3), (28, 21, 3.6), (18, 23, 4.2), (9.5, 23, 2.6), (25, 30, 2.8), (14.5, 31.5, 2.4)): v.leg(v.el(x, y, r, r * .92), '#fff4e0' if not aan else '#ffffff'); v.leg(v.el(x + .5, y + .7, r * .7, r * .6), '#f0d8d0' if not aan else '#fffff0', .7)
    v.leg(v.el(13, 9.5, 5, 2.6), '#ffffff', .4); return v.img()
def flipper(h): # punt naar rechts, h = hoek in radialen
    n = 66; v = Vel(n, n); cx, cy = 9, n / 2 - 6; F = G['FL']; c, s = math.cos(h), math.sin(h); u, w = (v.X - cx) * c + (v.Y - cy) * s, -(v.X - cx) * s + (v.Y - cy) * c; t = np.clip(u / F, 0, 1); d = np.hypot(u - t * F, w); R = 7 - t * 2.6
    v.leg(glad(R + 1.3, R + .7, d), '#1c0820'); v.leg(glad(R + .1, R - .3, d), verloop((d / R), [(0, '#e02848'), (1, '#b01038')])); v.leg(glad(R - 1.7, R - 2.2, d), verloop(.5 - ((v.X - cx - u * c) * -s * 0 + w) / 9, [(0, '#c8a060'), (.35, '#ffe8b0'), (.7, '#fffbf0'), (1, '#ffffff')])); v.leg(glad(.9, .4, np.abs(w + R * .72)) * (t > 0) * (t < 1), '#ff98a0', .8)
    v.leg(v.el(cx, cy, 3.2, 3.2), '#5c6488'); v.leg(v.el(cx - .6, cy - .7, 1.8, 1.8), '#e8f0ff'); return v.img()
def kabouter(aan):
    v = Vel(16, 21); v.leg(v.el(8, 16, 6, 4.8), '#180820'); v.leg(v.el(8, 15.8, 5, 3.9), '#3080d0' if not aan else '#60c0ff'); v.leg(v.el(8, 11.5, 5, 4.6), '#180820'); v.leg(v.el(8, 11.4, 4.2, 3.8), '#f8c098'); v.leg(v.el(8, 14.4, 4.2, 3.6), '#f8f8f0'); v.leg(v.el(8.8, 11.8, 1.3, 1.2), '#f07860')
    for x in (6, 10.6): v.leg(v.el(x, 10.4, .8, .9), '#180820')
    v.poly([(2.4, 9.4), (8.6, .8), (13.6, 9.4)], '#e02838' if not aan else '#ff7868', '#180820'); v.poly([(4.2, 8.6), (8.2, 2.8), (7.6, 8.6)], '#ff8878'); return v.img()
def kipje(aan):
    v = Vel(20, 20); L = '#ffe070' if aan else '#f8f4e8'; D = '#c0a890'
    v.poly([(14, 10), (19, 4), (19.4, 12), (14, 15)], L, '#180820'); v.leg(v.el(11, 12.5, 7, 5.6), '#180820'); v.leg(v.el(7, 6.5, 4.4, 4.8), '#180820'); v.leg(v.el(11, 12.4, 6.1, 4.7), L); v.leg(v.el(7, 6.8, 3.5, 4.4), L); v.leg(v.el(12.6, 12.8, 3.6, 2.5), D); v.leg(v.el(12.2, 12.1, 3.4, 2.1), '#ffffff')
    for x in (5, 7, 9): v.leg(v.el(x, 2.4, 1.5, 1.8), '#e82838')
    v.poly([(3.8, 6), (.4, 7.4), (3.8, 8.6)], '#f8a020'); v.leg(v.el(4.6, 9.6, 1.1, 1.6), '#e82838'); v.leg(v.el(6, 6, .9, 1), '#180820')
    for x in (9.5, 12.5): v.lijn([(x, 17), (x, 19.6)], .55, '#f8a020')
    return v.img()
def hok():
    v = Vel(34, 30); v.poly([(3, 12), (31, 12), (31, 29), (3, 29)], '#a82c30', '#180820')
    for x in range(4, 31, 4): v.lijn([(x, 13), (x, 29)], .35, '#701820')
    v.poly([(0, 13), (8, 2), (26, 2), (34, 13)], '#e8b048', '#180820')
    for k in range(4): v.lijn([(2 + k * 1.9, 11 - k * 2.6), (32 - k * 1.9, 11 - k * 2.6)], .45, '#a87020')
    v.leg(v.el(17, 21, 8, 7), '#ffe8c0'); v.leg(v.el(17, 21.3, 6.8, 6), '#241018'); i = v.img(); k = kipje(False); k = k.crop((0, 0, 14, 12)); i.paste(k, (9, 15), k); return i
def molen(h): # wieken, h in graden
    v = Vel(48, 48); 
    for q in range(4):
        r = math.radians(h + q * 90); P = lambda u, w: (24 + math.cos(r) * u - math.sin(r) * w, 24 + math.sin(r) * u + math.cos(r) * w)
        v.poly([P(6, 0), P(21, 0), P(21, 6.5), P(6, 5)], '#f8ecd0', '#281020')
        for u in (9, 12, 15, 18): v.lijn([P(u, 0), P(u, 5.6)], .4, '#c08848')
        v.lijn([P(0, 0), P(22, 0)], 1.1, '#7c4420')
    v.bol(24, 24, 3.6, 3.6, [(0, '#8c5418'), (.6, '#f0b840'), (1, '#fff8c0')]); return v.img()
def uitportret(naam, vak, w): # figuur uit een portret van de gebruiker, verkleind
    i = Image.open(f'src/images/{naam}.webp').convert('RGB').crop(vak); a = nar(i); return i, a
def barend():
    i = Image.open('src/images/barend.webp').convert('RGB').crop((55, 0, 312, 385)); a = nar(i); h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; cx = w / 2 - 4; kroon = (y < 180) & (y > 2) & (np.abs(x - cx) < 116) & (a[..., 0] > a[..., 2] + 25) & (a[..., 0] > 60); kroon |= (y > 138) & (y < 178) & (np.abs(x - cx) < 106); kop = ((x - cx) / 128) ** 2 + ((y - 262) / 112) ** 2 < 1
    m = Image.fromarray(((kroon | (kop & (y > 165))) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)); q = Image.fromarray(np.clip(a * 1.35 + 14, 0, 255).astype('uint8')); q.putalpha(m); q = q.resize((34, 50), Image.LANCZOS); r = np.array(q); r[..., 3] = np.where(r[..., 3] > 120, 255, 0); return Image.fromarray(r)
def henk():
    i = Image.open('src/images/henk.webp').convert('RGB'); m = i.copy(); [ImageDraw.floodfill(m, p, (255, 0, 255), thresh=62) for p in ((2, 2), (363, 2), (30, 150), (345, 150))]; q = np.array(m); al = ~((q[..., 0] == 255) & (q[..., 1] == 0) & (q[..., 2] == 255)); al = Image.fromarray((al * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)); i.putalpha(al); return i
def achterwand():
    global X, Y
    w, h, s = 200, 150, 3; y, x = np.mgrid[0:h * s, 0:w * s].astype(np.float32); x, y = (x + .5) / s, (y + .5) / s; a = lucht(x, y, -10, 138, 12); im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
    d.polygon([(0, h * s)] + [(q * s, (124 + 5 * math.sin(q / 17)) * s) for q in range(0, 201, 3)] + [(w * s, h * s)], fill='#5c1c5c')
    for q, r in ((8, 10), (24, 7), (176, 10), (192, 13)): boom(d, q * s, 134 * s, r * s, '#5c1c5c')
    toren(d, 126 * s, 138 * s, 1.0 * s, '#240c3c'); huis(d, 88 * s, 138 * s, 1.0 * s, '#240c3c', '#160628'); d.rectangle([0, 136 * s, w * s, h * s], fill='#123c3c'); a = nar(im); m = y > 134; a = np.where(m[..., None], verloop((y - 134) / 16, [(0, '#6c7030'), (.4, '#2c6440'), (1, '#0c2c38')]) * (.8 + .3 * np.sin((x - 110) / (y - 126) * 9))[..., None], a)
    im = klein(a, None, s, 9).convert('RGBA'); hk = henk(); hk = hk.crop((40, 10, 330, 330)); hk = hk.resize((82, 90), Image.LANCZOS); q = np.array(hk); q[..., 3] = np.where(q[..., 3] > 130, 255, 0); b = np.pad(q[..., 3] > 0, 2); r = np.zeros_like(b); [r.__ior__(np.roll(b, (j, i), (0, 1))) for j in (-1, 0, 1) for i in (-1, 0, 1)]; o = np.zeros((*b.shape, 4), 'uint8'); o[r] = (28, 8, 32, 255); im.alpha_composite(Image.fromarray(o), (0, 58)); im.alpha_composite(Image.fromarray(q), (2, 60)); return im.convert('RGB')
def logo():
    s = 4; i = Image.new('RGBA', (130 * s, 46 * s)); 
    for dx, dy, c in ((0, 2.2, '#1c0830'),): tekst(i, 65 + dx, 14 + dy, 'UFO BOVEN', 20, c, c, s, dik=2.4); tekst(i, 65 + dx, 31 + dy, 'EZINGE', 26, c, c, s, dik=2.4)
    tekst(i, 65, 14, 'UFO BOVEN', 20, '#fff', '#1c0830', s, dik=2); tekst(i, 65, 31, 'EZINGE', 26, '#fff', '#1c0830', s, dik=2); a = nar(i); y = np.mgrid[0:a.shape[0], 0:a.shape[1]][0] / s; wit = (a[..., :3].min(-1) / 255)[..., None]; boven = verloop(y, [(6, '#e8fffb'), (13, '#58f0e0'), (14, '#1890c8'), (21, '#b0f8ff')]); onder = verloop(y, [(21, '#fffbd0'), (30, '#ffd040'), (31.5, '#f07020'), (41, '#ffe060')]); a[..., :3] = np.where((y < 22)[..., None], boven, onder) * wit + a[..., :3] * (1 - wit) * 1; a[..., :3] = np.where(wit > .02, a[..., :3], a[..., :3]); q = klein(a[..., :3], a[..., 3] / 255, s, 8); r = np.array(q); r[..., 3] = np.where(r[..., 3] > 120, 255, 0); return Image.fromarray(r)
def bewaar(delen, naam, breed):
    x = y = rij = 0; plek = {}
    for n, i in delen.items():
        if x + i.width > breed: x = 0; y += rij; rij = 0
        plek[n] = [x, y, i.width, i.height]; x += i.width; rij = max(rij, i.height)
    v = Image.new('RGBA', (breed, y + rij)); [v.paste(i, tuple(plek[n][:2])) for n, i in delen.items()]; v.save(f'{UIT}/{naam}.webp', lossless=True); return plek
if __name__ == '__main__':
    klein(speelveld()).save(f'{UIT}/veld.webp', lossless=True)
    o = np.array(klein(OA, OL)); o[..., 3] = np.where(o[..., 3] < 40, 0, o[..., 3]); Image.fromarray(o).save(f'{UIT}/boven.webp', lossless=True); lampen().save(f'{UIT}/lampen.webp', lossless=True); achterwand().save(f'{UIT}/achter.webp', lossless=True)
    delen = dict(ufo=ufo(), logo=logo(), barend=barend(), hok=hok(), koe=DIER, bump0=paddenstoel(0, 0), bump0a=paddenstoel(1, 0), bump1=paddenstoel(0, 1), bump1a=paddenstoel(1, 1), kab=kabouter(0), kaba=kabouter(1), kip=kipje(0), kipa=kipje(1), ul0=ufolamp(('#7c3c08', '#c88028')), ul1=ufolamp(('#ffb020', '#fff080')))
    for i in range(8): delen[f'molen{i}'] = molen(i * 11.25)
    N = 14
    for i in range(N): delen[f'flip{i}'] = flipper(G['RUST'] + (G['OP'] - G['RUST']) * i / (N - 1))
    p = bewaar(delen, 'los', 396); open('src/game/flipperdelen.js', 'w').write('// Plek van elk los deel in images/flipper/los.webp; gemaakt door scripts/flipperkast.py\nexport default ' + json.dumps(p).replace('"', "'") + ';\n')
