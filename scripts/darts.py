# Het dartspel: de muur van de mancave met het bord (gewoon en van dichtbij), de pijlen en het publiek.
# Gebruik: python3 scripts/darts.py (vanuit de hoofdmap; node, numpy, scipy, pillow, fonttools en brotli nodig). De maten komen uit src/game/dartregels.js.
import json, math, os, subprocess, io
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
UIT = 'src/images/darts'; os.makedirs(UIT, exist_ok=True)
G = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import * as b from './src/game/dartregels.js'; console.log(JSON.stringify({R:b.R,RING:b.RING,VAK:b.VAK}))"], capture_output=True, text=True, check=True).stdout)
R, RING, VAK = G['R'], G['RING'], G['VAK']; RAND = 126
_f = TTFont('node_modules/@fontsource/jersey-15/files/jersey-15-latin-400-normal.woff2'); _f.flavor = None; _b = io.BytesIO(); _f.save(_b); FONT = lambda n: ImageFont.truetype(io.BytesIO(_b.getvalue()), n)
hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
glad = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def ruis(X, Y, s, zaad, lagen=4):
    out = 0; tot = 0; a = 1; X = X - X.min(); Y = Y - Y.min()
    for o in range(lagen):
        r = np.random.default_rng(zaad + o); x, y = X / s * 2 ** o, Y / s * 2 ** o; g = r.random((int(y.max()) + 3, int(x.max()) + 3)); i, j = x.astype(int), y.astype(int); f, e = x - i, y - j; f = f * f * (3 - 2 * f); e = e * e * (3 - 2 * e)
        out = out + a * ((g[j, i] * (1 - f) + g[j, i + 1] * f) * (1 - e) + (g[j + 1, i] * (1 - f) + g[j + 1, i + 1] * f) * e); tot += a; a *= .5
    return (out / tot).astype(np.float32)
def verloop(v, st): c = np.array([hx(s[1]) for s in st]); return np.stack([np.interp(v, [s[0] for s in st], c[:, k]) for k in range(3)], -1).astype(np.float32)
def meng(a, b, k): return a * (1 - np.clip(k, 0, 1)[..., None]) + b * np.clip(k, 0, 1)[..., None]
def licht(alb, h, s, glans=.35, sterk=.3): # hoogte naar licht en slagschaduw, licht van linksboven
    gy, gx = np.gradient(h * s); l = np.sqrt(gx * gx + gy * gy + 2.56); d = (gx * .45 + gy * .6 + 1.6 * .66) / l; sp = np.clip((gx * .24 + gy * .32 + 1.6 * .91) / l, 0, 1) ** 40; out = alb * np.clip(1 + (d - .66) * sterk * 3, .25, 1.7)[..., None]; sch = np.zeros(h.shape, np.float32)
    for i in range(1, 15): dx, dy = round(i * .5 * s), round(i * .75 * s); q = np.zeros_like(h); q[dy:, dx:] = h[:-dy, :-dx]; sch = np.maximum(sch, glad(0, 1, q - h - i * .62))
    return out * (1 - .55 * gaussian_filter(sch, s * .5))[..., None] + (sp * 255 * glans * (np.hypot(gx, gy) > .03))[..., None]
def klein(a, s, al=None, stap=9):
    h, w = a.shape[0] // s, a.shape[1] // s
    if al is None: a = a[:h * s, :w * s].reshape(h, s, w, s, 3).mean((1, 3)); A = None
    else: q = al[:h * s, :w * s]; A = q.reshape(h, s, w, s).mean((1, 3)); a = (a[:h * s, :w * s] * q[..., None]).reshape(h, s, w, s, 3).mean((1, 3)) / np.maximum(A, 1e-4)[..., None]
    g = a.mean(-1, keepdims=True); a = g + (a - g) * 1.12; a = np.clip(np.round((a + np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w, None] * stap) / stap) * stap, 0, 255)
    return Image.fromarray((a if A is None else np.dstack([a, np.where(A > .45, 255, 0)])).astype('uint8'))
nar = lambda i: np.array(i.convert('RGB'), np.float32)
# ---------- het bord: X, Y = afstand tot het midden, s = hoe fijn ----------
def bord(a, h, X, Y, s, im_van):
    q = np.hypot(X, Y); hoek = (np.degrees(np.arctan2(X, -Y)) + 369) % 360; i = (hoek // 18).astype(int) % 20; even = i % 2 == 0; r = q / R
    # zachte ring om het bord
    m = q < RAND; foam = verloop(ruis(X, Y, 3, 71, 3), [(.2, '#16121e'), (.8, '#34303f')]); a = np.where(m[..., None], foam, a); h = np.where(m, 9 * np.sqrt(np.clip(1 - ((q - 119) / 7.5) ** 2, 0, 1)) + 1 + 5 * (q < 119), h)
    for b, k in ((124.4, '#e83848'), (122.6, '#5c0c1c')): a = meng(a, hx(k), glad(.9, .3, np.abs(q - b)))
    m = q < 117; a = np.where(m[..., None], verloop(ruis(X, Y, 2, 8, 2), [(.2, '#0c0a10'), (.8, '#26232c')]), a); h = np.where(m, 5, h)
    # sisal: vezels, en vlekken waar veel gegooid wordt
    vezel = ruis(X, Y, 1.1, 5, 2); vlek = ruis(X, Y, 22, 15, 3); ring = (r > RING['d0']) | ((r > RING['t0']) & (r < RING['t1']))
    kl = np.where(even[..., None], np.where(ring[..., None], hx('#d42434'), hx('#1f1b26')), np.where(ring[..., None], hx('#12904c'), hx('#ecd6a4')))
    kl = np.where((r < RING['bull'])[..., None], hx('#12904c'), kl); kl = np.where((r < RING['roos'])[..., None], hx('#dc2436'), kl); kl = kl * (.72 + .5 * vezel + .16 * (vlek - .5))[..., None] + (vezel * 14)[..., None]
    gat = ruis(X, Y, 1.6, 33, 1); slijt = np.exp(-((r - .6) / .12) ** 2) * (np.abs(((hoek + 180) % 360) - 189) < 40) + .5 * np.exp(-(r / .2) ** 2) + .25; kl = kl * (1 - .4 * (gat > .86) * slijt)[..., None]
    m = r < 1; a = np.where(m[..., None], kl, a); h = np.where(m, 7 + vezel * .5, h)
    # draad
    d = np.full(q.shape, 1e9)
    for w in list(RING.values()) + [1]: d = np.minimum(d, np.abs(q - w * R))
    rad = np.minimum(hoek % 18, 18 - hoek % 18) * math.pi / 180 * q; d = np.minimum(d, np.where((r > RING['bull']) & (q < R + 4), rad, 1e9)); k = glad(.85, .45, d); a = meng(a, verloop(np.clip(1 - d / .85, 0, 1), [(0, '#787c8c'), (1, '#f0f2fa')]), k); h = np.where(d < .85, 7 + 1.6 * np.sqrt(np.clip(1 - (d / .9) ** 2, 0, 1)), h)
    d = np.abs(q - 115.2); a = meng(a, hx('#b8bccb'), glad(.9, .4, d)); h = np.where(d < .9, 7, h)
    # cijfers van dik draad
    N = int(round(2 * RAND * s)); im = Image.new('L', (N, N)); dr = ImageDraw.Draw(im)
    for j, n in enumerate(VAK): w = j * math.pi / 10; dr.text(((RAND + math.sin(w) * 108.2) * s, (RAND - math.cos(w) * 108.2 - .6) * s), str(n), font=FONT(round(15 * s)), fill=255, anchor='mm')
    c = np.array(im, np.float32) / 255; u, v = np.clip(((X + RAND) * s).astype(int), 0, N - 1), np.clip(((Y + RAND) * s).astype(int), 0, N - 1); c = c[v, u] * (q < RAND - 2); a = meng(a, hx('#f8f4ec'), c); return a, np.where(c > .5, 7.6, h)
# ---------- de muur ----------
BW, BH, MX, MY = 760, 420, 300, 210
def muur(X, Y, s):
    b = 27; j = np.floor((X + 400) / b); u = (X + 400) % b; t = np.random.default_rng(4).random(80)[j.astype(int)]; n = ruis(X * 1 + j * 31, Y * .1, 5, 60, 4); nerf = .5 + .5 * np.sin((X + 9 * ruis(X + j * 77, Y * .3, 34, 44, 3)) * 1.7 + t * 9)
    a = verloop(n * .62 + nerf * .2 + t * .24, [(.15, '#2a1220'), (.4, '#54262c'), (.62, '#7c3c30'), (.85, '#a85c3c')]); h = 2.4 * glad(0, 1.8, u) * glad(b, b - 1.8, u); a = a * (.35 + .65 * glad(0, 1.4, u) * glad(b, b - 1.2, u))[..., None]
    for y in (-150, 150): q = np.hypot((X + 400) % b - b / 2, Y - y); a = meng(a, hx('#c89868'), glad(1.5, 1, q)); h = np.where(q < 1.5, 3.4, h)
    return a, h
def pil(a): return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
def decor(a, h, s): # vlaggetjes, neon, plank en lijstjes; alles in beeldpunten vanaf linksboven
    im = pil(a); lg = np.zeros(a.shape, np.float32); H_ = Image.fromarray(h.astype('float32')); d, e = ImageDraw.Draw(im), ImageDraw.Draw(H_); P = lambda p: [((x + MX) * s, (y + MY) * s) for x, y in p]
    def vlak(p, k, hg): d.polygon(P(p), fill=k); e.polygon(P(p), fill=hg)
    def doos(x, y, w, g, k, hg): vlak([(x, y), (x + w, y), (x + w, y + g), (x, y + g)], k, hg)
    # vlaggetjeslijn achter het bord langs
    kleur = ['#e03848', '#f0e8d8', '#3070c8', '#f0b830', '#28985c']; pts = [(-300 + i * 4, -168 + 26 * (1 - ((((-300 + i * 4) % 190) - 95) / 95) ** 2)) for i in range(200)]
    for (x, y), (x2, y2) in zip(pts, pts[1:]): d.line(P([(x, y), (x2, y2)]), fill='#e8d8c0', width=s)
    for i in range(0, 198, 5): x, y = pts[i]; x2, y2 = pts[min(199, i + 4)]; vlak([(x + 1, y + 1), (x2 - 1, y2 + 1), ((x + x2) / 2, (y + y2) / 2 + 19)], kleur[(i // 5) % 5], 4)
    # plank met bekers, glazen en een fles: links van het bord
    doos(-262, 86, 126, 7, '#8c4c2c', 9); doos(-262, 93, 126, 3, '#4c2018', 8)
    for x in (-250, -150): doos(x, 96, 5, 12, '#6c3424', 6)
    def beker(x, y, z, k1, k2): vlak([(x - 9 * z, y - 26 * z), (x + 9 * z, y - 26 * z), (x + 6 * z, y - 12 * z), (x + 2 * z, y - 8 * z), (x + 2 * z, y - 4 * z), (x - 2 * z, y - 4 * z), (x - 2 * z, y - 8 * z), (x - 6 * z, y - 12 * z)], k1, 12); vlak([(x - 7 * z, y - 24 * z), (x - 4 * z, y - 24 * z), (x - 3 * z, y - 13 * z), (x - 5 * z, y - 14 * z)], k2, 13); doos(x - 7 * z, y - 5 * z, 14 * z, 5 * z, '#3c2028', 11); [d.arc([(x + q * 9 * z - 5 * z + MX) * s, (y - 24 * z + MY) * s, (x + q * 9 * z + 5 * z + MX) * s, (y - 13 * z + MY) * s], 0, 360, fill=k1, width=int(1.6 * s)) for q in (-1, 1)]
    beker(-188, 86, 1.25, '#e8b030', '#fff0a0'); beker(-228, 86, .9, '#b8c0d0', '#ffffff')
    def pul(x, y): doos(x, y - 18, 13, 18, '#e8a028', 11); doos(x + 2, y - 16, 2, 14, '#ffd870', 12); doos(x + 8, y - 16, 2, 14, '#c87818', 12); doos(x - 1, y - 23, 15, 6, '#fff8e8', 13); d.arc([(x + 9 + MX) * s, (y - 16 + MY) * s, (x + 19 + MX) * s, (y - 4 + MY) * s], 270, 90, fill='#f0c060', width=int(2 * s))
    pul(-168, 86); pul(-252, 86)
    # lijstje met de koe, en een krijtbordje
    doos(-200, -112, 62, 50, '#c88c40', 7); doos(-196, -108, 54, 42, '#5c2c1c', 4); doos(-194, -106, 50, 38, '#88c8e8', 4); doos(-194, -82, 50, 14, '#58a848', 4)
    k = Image.open('src/images/dieren.webp').convert('RGBA').crop((0, 0, 37, 29)); k = k.crop(k.getbbox()); k = k.resize((round(k.width * s), round(k.height * s)), Image.NEAREST); im.paste(k, (round((-186 + MX) * s), round((-98 + MY) * s)), k)
    doos(362, -64, 52, 66, '#a86838', 7); doos(366, -60, 44, 58, '#1c2824', 4)
    for i, t in enumerate(('BIER', 'BIER', 'WATER')): d.text(((388 + MX) * s, (-47 + i * 16 + MY) * s), t, font=FONT(15 * s), fill='#d8e8d8', anchor='mm')
    d.line(P([(369, -14), (407, -15)]), fill='#e87070', width=s)
    a = nar(im); h = np.array(H_)
    # neon: een pijl en de naam
    ni = Image.new('L', im.size); nd = ImageDraw.Draw(ni); [nd.text(((-170 + MX) * s, (y + MY) * s), q, font=FONT(30 * s), fill=0, anchor='mm', stroke_width=k, stroke_fill=255) for y, q in ((-36, 'DE'), (-12, 'ROOS')) for k in (round(1.5 * s), 0)]; n1 = np.array(ni, np.float32) / 255
    ni = Image.new('L', im.size); nd = ImageDraw.Draw(ni); nd.line(P([(-200, 16), (-142, 16)]), fill=255, width=round(1.8 * s)); nd.line(P([(-149, 10), (-138, 16), (-149, 22)]), fill=255, width=round(1.8 * s)); [nd.line(P([(-196 + i * 7, 16), (-204 + i * 7, 16 + q * 8)]), fill=255, width=round(1.8 * s)) for i in range(3) for q in (-1, 1)]; n2 = np.array(ni, np.float32) / 255
    return a, h, [(n1, '#ff4a90', '#ffe0f0'), (n2, '#40e0f0', '#e0ffff')]
def scene(s=3):
    yy, xx = np.mgrid[0:BH * s, 0:BW * s].astype(np.float32); X, Y = (xx + .5) / s - MX, (yy + .5) / s - MY
    a, h = muur(X, Y, s); a, h, neon = decor(a, h, s); q = np.hypot(X, Y); h = np.where(q < 130, np.minimum(h, 2.4), h); a, h = bord(a, h, X, Y, s, None); a = licht(a, h, s)
    # donkere mancave, twee spots op het bord
    k = np.exp(-(np.hypot(X / 1.12, (Y - 4)) / 165) ** 4) * .95; kegel = np.maximum(*[np.exp(-(((X - z * 95) + z * (Y + 210) * .42) / (26 + (Y + 210) * .34)) ** 2) for z in (-1, 1)]) * glad(260, -40, Y); l = np.clip(.30 + .72 * k + .24 * kegel, 0, 1.16)
    a = a * (hx('#5a4a90') / 255 * 1.0 * (1 - l)[..., None] * .62 + hx('#fff0d4') / 255 * l[..., None])
    for m, kl, wit in neon:
        for r, w in ((26, 2.6), (8, 1.1)): a += hx(kl) * (gaussian_filter(m, r * s / 2) * w)[..., None]
        a = meng(a, hx(kl), glad(.1, .5, m)); a = meng(a, hx(wit), glad(.55, .95, gaussian_filter(m, .5 * s) * 1.25))
    klein(a, s).save(f'{UIT}/muur.webp', lossless=True)
def dichtbij(z=2, s=3): # twee keer zo groot, voor de spannende pijlen
    N = 2 * 150 * z * s; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); X, Y = (xx + .5) / (z * s) - 150, (yy + .5) / (z * s) - 150
    a, h = muur(X, Y, z * s); a, h = bord(a, h, X, Y, z * s, None); a = licht(a, h, z * s * .62); l = np.clip(.3 + .78 * np.exp(-(np.hypot(X, Y) / 160) ** 4), 0, 1.1); a = a * hx('#fff0d4') / 255 * l[..., None]; klein(a, s).save(f'{UIT}/dichtbij.webp', quality=92, method=6)
# ---------- de pijlen, driedimensionaal: punt, loop, schacht en vier vinnen ----------
KLEUR = [('#ff4058', '#a0102c', '#ffd0d0'), ('#38a0ff', '#1040a0', '#d0f0ff'), ('#ffd030', '#c07000', '#fff8c0'), ('#40d868', '#0c7038', '#d8ffd0')]
def pijl(schaal, tilt, spin, kl, s=6, schaduw=False):
    W = H = int(2 * math.ceil((46 if abs(tilt[0]) < 1 and tilt[1] < .4 else 80) * schaal)); im = Image.new('RGBA', (W * s, H * s)); d = ImageDraw.Draw(im); ax = np.array([tilt[0], tilt[1], 1.]); ax /= np.linalg.norm(ax); u = np.cross(ax, [0, 1, 0]); u /= np.linalg.norm(u); v = np.cross(ax, u)
    def pr(p):
        if schaduw: x, y = p[0] + p[2] * .22, p[1] + p[2] * .2; return ((W / 2 + x * schaal) * s, (H / 2 + y * schaal) * s)
        f = schaal * (1 + p[2] / 190); return ((W / 2 + p[0] * f) * s, (H / 2 + p[1] * f) * s)
    c1, c2, c3 = KLEUR[kl]; zw = (8, 2, 12, 255)
    def schijf(t, r, k): p = [pr(ax * t + (u * math.cos(w) + v * math.sin(w)) * r) for w in np.linspace(0, 2 * math.pi, 25)[:-1]]; d.polygon(p, fill=zw if schaduw else k)
    def romp(t0, t1, r0, r1, st, k): # van achter naar voren gestapeld, met licht links
        for t in np.arange(t0, t1, .22 / schaal):
            f = (t - t0) / (t1 - t0); r = r0 + (r1 - r0) * f; b = k(t, f); schijf(t, r, tuple(int(x * .5) for x in b) + (255,)); schijf2(t, r, b)
    def schijf2(t, r, b):
        if schaduw: return
        c = ax * t; q = [pr(c + (u * math.cos(w) + v * math.sin(w)) * r * .72 + np.array([-.3, -.3, 0]) * r) for w in np.linspace(0, 2 * math.pi, 17)[:-1]]; d.polygon(q, fill=tuple(int(x) for x in b) + (255,)); q = [pr(c + (u * math.cos(w) + v * math.sin(w)) * r * .26 + np.array([-.5, -.5, 0]) * r) for w in np.linspace(0, 2 * math.pi, 9)[:-1]]; d.polygon(q, fill=tuple(int(min(255, x * 1.3 + 50)) for x in b) + (255,))
    grijs = hx('#c8d0e0'); goud = hx('#e8b858'); don = hx('#6c5030')
    romp(0, 11, .35, .7, 0, lambda t, f: grijs); romp(11, 13, 1.2, 2.3, 0, lambda t, f: goud); romp(13, 32, 2.5, 2.7, 0, lambda t, f: don if int(t * 1.05) % 3 == 0 and .12 < f < .85 else goud); romp(32, 34, 2.3, 1.3, 0, lambda t, f: goud); romp(34, 46, 1.25, 1.35, 0, lambda t, f: hx(c1) * .85)
    vin = [(43, .8), (48, 9.5), (52, 11.5), (60, 11.5), (62, 9), (62, .4)]; L = np.array([-.5, -.7, .5])
    F = []
    for i in range(4): w = spin + i * math.pi / 2; e = u * math.cos(w) + v * math.sin(w); F.append((e[1] * -1, e, abs(np.dot(np.cross(ax, e), L)), i))
    for _, e, l, i in sorted(F, key=lambda q: q[0]):
        p = [pr(ax * t + e * r) for t, r in vin]
        if schaduw: d.polygon(p, fill=zw); continue
        b = hx(c1) * (.62 + .5 * l) if i % 2 == 0 else hx(c2) * (.8 + .6 * l); T = lambda q: tuple(int(min(255, x)) for x in q) + (255,); d.polygon(p, fill=T(b)); d.polygon([pr(ax * t + e * r) for t, r in [(50, 3), (56, 3), (59, 9.5), (54, 9.5)]], fill=T(hx(c3) * (.75 + .3 * l))); d.line(p[1:5], fill=T(hx(c3)), width=max(1, round(.5 * schaal * s)))
    romp(60, 62.5, 1.1, .9, 0, lambda t, f: hx(c3))
    q = np.array(im, np.float32); al = q[..., 3] / 255; uit = klein(q[..., :3], s, al, 8); return uit
def rand(im, k=(20, 8, 24, 255)): a = np.array(im); m = a[..., 3] > 0; n = np.zeros_like(m); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; a[n & ~m] = k; return Image.fromarray(a)
def pijlen():
    delen = {}; T = (.10, .36); V8 = 9
    for z in (1, 2):
        for i, sp in enumerate((.3, .75, 1.2)):
            delen[f'sch{z}{i}'] = pijl(z, T, sp, 0, schaduw=True)
            for k in range(4): delen[f'in{z}{i}{k}'] = rand(pijl(z, T, sp, k))
    for f in range(V8): # vliegend: van groot (vlak voor je) naar klein
        z = 3.1 * (1.12 / 3.1) ** (f / (V8 - 1))
        for k in range(4): t = f / (V8 - 1); delen[f'vl{f}{k}'] = rand(pijl(z, (.02, .75 - .62 * t), .4 + f * .55, k, 4))
    for k in range(4): delen[f'los{k}'] = rand(pijl(.66, (-2.4, 1.5), .5, k)) # om te laten zien hoeveel je er nog hebt
    W = 1400; x = y = rij = 0; plek = {}; al = {}
    for n, im in delen.items():
        b = im.getbbox(); ox, oy = im.width / 2 - b[0], im.height / 2 - b[1]; im = im.crop(b)
        if x + im.width > W: x = 0; y += rij; rij = 0
        plek[n] = [x, y, im.width, im.height, round(ox), round(oy)]; al[n] = im; x += im.width; rij = max(rij, im.height)
    v = Image.new('RGBA', (W, y + rij)); [v.paste(al[n], plek[n][:2]) for n in al]; v.save(f'{UIT}/pijlen.webp', lossless=True); return plek
# ---------- het publiek, van achteren in het tegenlicht: zittend en juichend ----------
def publiek():
    s = 4; W, H = 54, 62; soort = ['krul', 'kaal', 'strohoed', 'baret', 'punt', 'knot', 'kip', 'kort', 'lang', 'puntgeel']; uit = Image.new('RGBA', (W * len(soort), H * 2))
    for i, t in enumerate(soort):
        for p in (0, 1):
            im = Image.new('L', (W * s, H * s)); k = Image.new('L', im.size); d, e = ImageDraw.Draw(im), ImageDraw.Draw(k); o = lambda q, x0, y0, x1, y1: q.ellipse([x0 * s, y0 * s, x1 * s, y1 * s], fill=255); g = lambda q, pp: q.polygon([(x * s, y * s) for x, y in pp], fill=255)
            if t == 'kip':
                y = 24 - 6 * p; o(d, 13, y + 10, 41, y + 40); o(d, 20, y - 2, 35, y + 16); g(e, [(23, y), (22, y - 8), (26, y - 4), (28, y - 9), (30, y - 4), (34, y - 7), (33, y + 1)]); g(d, [(14, y + 18), (5 - 2 * p, y + 8 - 6 * p), (10, y + 30)]); g(d, [(40, y + 18), (49 + 2 * p, y + 8 - 6 * p), (44, y + 30)]); g(d, [(12, 62), (16, 50), (38, 50), (42, 62)])
            else:
                br = 19 if t in ('kaal', 'strohoed') else 16; o(d, 27 - br, 38, 27 + br, 80); o(d, 18, 16, 36, 38); d.rectangle([22 * s, 34 * s, 32 * s, 42 * s], fill=255)
                if t == 'krul': [o(e, 27 + math.cos(w) * 8 - 5, 23 + math.sin(w) * 8 - 5, 27 + math.cos(w) * 8 + 5, 23 + math.sin(w) * 8 + 5) for w in np.linspace(0, 6.28, 10)]; o(e, 18, 14, 36, 32)
                if t == 'strohoed': o(e, 9, 20, 45, 29); o(e, 18, 10, 36, 27)
                if t == 'baret': o(e, 13, 12, 40, 26); g(d, [(16, 24), (38, 24), (38, 46), (16, 46)])
                if t in ('punt', 'puntgeel'): g(e, [(16, 26), (38, 26), (30 if t == 'punt' else 25, 1)]); o(d, 14, 26, 19, 32); o(d, 35, 26, 40, 32)
                if t == 'knot': o(e, 17, 14, 37, 34); o(e, 22, 6, 32, 16)
                if t == 'kort': o(e, 17, 14, 37, 31)
                if t == 'lang': o(e, 16, 14, 38, 34); g(e, [(16, 24), (38, 24), (40, 48), (14, 48)])
                if p: # armen omhoog
                    for q in (-1, 1): x = 27 + q * (br - 3); d.line([(x * s, 46 * s), ((x + q * 5) * s, 30 * s), ((x + q * 3) * s, 13 * s)], fill=255, width=6 * s, joint='curve'); o(d, x + q * 3 - 3.6, 8, x + q * 3 + 3.6, 16)
                    if t in ('kaal', 'kort'): x = 27 + br; g(e, [(x - 4, 0), (x + 5, 0), (x + 4, 11), (x - 3, 11)]) # een pul in de lucht
            a, b = (np.array(q, np.float32) / 255 for q in (im, k)); m = np.maximum(a, b); yy, xx = np.mgrid[0:H * s, 0:W * s] / s; op = np.roll(m, (round(1.6 * s), round(0 * s)), (0, 1)); rl = np.clip(m - op, 0, 1); zl = np.clip(m - np.roll(m, round(1.2 * s), 1), 0, 1)
            kl = verloop(yy / H, [(0, '#3c2048'), (.6, '#241234'), (1, '#120820')]); hoed = {'strohoed': '#6c4c30', 'punt': '#7c1c38', 'puntgeel': '#785020', 'kip': '#9c2030', 'baret': '#403858', 'krul': '#38202c', 'lang': '#584028', 'knot': '#54404c'}.get(t, '#301828'); kl = meng(kl, hx(hoed), b * .9); kl = meng(kl, hx('#ffb878'), rl * .85); kl = meng(kl, hx('#ff5898'), zl * .55 * (yy > 20)); uit.paste(klein(kl, s, m, 9), (i * W, p * H))
    uit.save(f'{UIT}/publiek.webp', lossless=True)
if __name__ == '__main__':
    scene(); dichtbij(); P = pijlen(); publiek(); open('src/game/dartdelen.js', 'w').write('// Gemaakt door scripts/darts.py: plek van elke pijl op het vel [x, y, breedte, hoogte, punt x, punt y]\nexport default ' + json.dumps(P, separators=(',', ':')).replace('"', '') + ';\n')
