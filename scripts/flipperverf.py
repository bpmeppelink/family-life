# Het geschilderde speelveld van de flipperkast, in de stijl van een kast van rond 1980: dikke inktlijnen, chromen biezen, verlichte panelen en golvende banen.
# Wordt gebruikt door scripts/flipperkast.py. Eenheid = 1 punt op de tafel (flipperbaan.js). Getallen op het veld kloppen met flipperspel.js. pip install pycairo
import math, cairo
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
INKT = '#160a1e'; ROOD = '#c4122c'; GOUD = '#f8c040'; CREME = '#fff0cc'
rgb = lambda c: tuple(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5))
def glad(p, dicht=False, n=10): # vloeiende lijn door punten
    q = []; N = len(p); g = (lambda i: p[i % N]) if dicht else (lambda i: p[max(0, min(N - 1, i))])
    for i in range(N if dicht else N - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for j in range(n): t = j / n; q.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return q + ([] if dicht else [p[-1]])
boogp = lambda cx, cy, r, a, b, n=40: [(cx + math.cos(math.radians(a + (b - a) * i / n)) * r, cy + math.sin(math.radians(a + (b - a) * i / n)) * r) for i in range(n + 1)]
class Verf:
    def __init__(s, w, h, S, lettertype):
        s.S = S; s.w, s.h = w, h; s.sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w * S, h * S); s.c = c = cairo.Context(s.sf); c.scale(S, S); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND); s.F = lettertype; s.t = []
    def uit(s):
        a = np.ndarray((s.h * s.S, s.w * s.S, 4), np.uint8, s.sf.get_data()).astype(np.float32); return a[..., 2::-1].copy(), a[..., 3] / 255
    def beeld(s, im, x, y, w): # plaatje op zijn plek, w = breedte in punten
        S = s.S; im = im.convert('RGBA'); im = im.resize((round(w * S), round(w * S * im.height / im.width)), Image.LANCZOS); a = np.array(im, np.float32); a[..., :3] *= a[..., 3:] / 255; b = a[..., [2, 1, 0, 3]].astype(np.uint8).copy(order='C')
        q = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, im.width, im.height); c = s.c; c.save(); c.translate(x, y); c.scale(1 / S, 1 / S); c.set_source_surface(q, 0, 0); c.paint(); c.restore(); s._houd = b; s.sf.flush()
    def pad(s, p, dicht=True):
        c = s.c; c.new_path(); [c.line_to(*q) for q in p]; dicht and c.close_path()
    def kleur(s, k, dek=1): # tekst = vaste kleur, (x0,y0,x1,y1,[(plek,kleur)]) = verloop
        if isinstance(k, str): s.c.set_source_rgba(*rgb(k), dek)
        else:
            g = cairo.LinearGradient(*k[:4]); [g.add_color_stop_rgba(a, *rgb(b), dek) for a, b in k[4]]; s.c.set_source(g)
    def vul(s, p, k, inkt=0, dek=1):
        s.pad(p); s.kleur(k, dek); s.c.fill_preserve()
        if inkt: s.kleur(INKT); s.c.set_line_width(inkt); s.c.stroke()
        s.c.new_path()
    def lijn(s, p, k, w=1, dicht=False, dek=1): s.pad(p, dicht); s.kleur(k, dek); s.c.set_line_width(w); s.c.stroke()
    def chroom(s, p, w=1.8, dicht=False): # glimmende bies
        for k, b, d in ((INKT, w + 1.5, 0), ('#4c5c88', w, 0), ('#a8b8dc', w * .62, -.12), ('#ffffff', w * .28, -.25)): s.c.save(); s.c.translate(d, d); s.lijn(p, k, b, dicht); s.c.restore()
    def rond(s, x, y, r): return boogp(x, y, r, 0, 360, max(16, int(r * 4)))[:-1]
    def vak(s, x0, y0, x1, y1, r): return boogp(x1 - r, y0 + r, r, -90, 0, 6) + boogp(x1 - r, y1 - r, r, 0, 90, 6) + boogp(x0 + r, y1 - r, r, 90, 180, 6) + boogp(x0 + r, y0 + r, r, 180, 270, 6)
    def paneel(s, p, k=None, bies=1.6): # gelakt vlak met zwarte rand en chromen bies
        k = k or (0, min(q[1] for q in p), 0, max(q[1] for q in p), [(0, '#ec2c3c'), (.5, '#c01230'), (1, '#74082c')]); s.vul(p, k); s.chroom(p, bies, True)
    def lint(s, p, w, k, lijnen=3, licht='#a8f0e0', inkt=1.3): # golvende baan met meelopende lijntjes; w = breedte per punt
        q = glad(p); n = len(q); b = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(w)), w); nor = []
        for i in range(n): (x0, y0), (x1, y1) = q[max(0, i - 1)], q[min(n - 1, i + 1)]; l = math.hypot(x1 - x0, y1 - y0) or 1; nor.append(((y1 - y0) / l, -(x1 - x0) / l))
        rand = lambda f: [(x + u * b[i] * f, y + v * b[i] * f) for i, ((x, y), (u, v)) in enumerate(zip(q, nor))]
        s.vul(rand(1) + rand(-1)[::-1], k, inkt)
        for j in range(lijnen): f = -1 + 2 * (j + 1) / (lijnen + 1); s.lijn(rand(f)[2:-3], licht, .55, dek=.75)
    def ster(s, x, y, r0, r1, n, k, draai=0, inkt=0): s.vul([(x + math.cos(draai + math.pi * i / n) * (r1 if i % 2 else r0), y + math.sin(draai + math.pi * i / n) * (r1 if i % 2 else r0)) for i in range(2 * n)], k, inkt)
    def zeg(s, x, y, t, k=CREME, m=7.5, rand=INKT, draai=0, dik=.9): s.t.append((x, y, t, k, m, rand, draai, dik))
    def boogzeg(s, cx, cy, r, a, t, k=CREME, m=7.5, stap=None, onder=False): # tekst langs een cirkel, a = midden in graden
        b = [s.F(120).getlength(q) / 120 * m + .3 for q in t]; tot = sum(b); u = -tot / 2; z = -1 if onder else 1
        for q, w in zip(t, b): h = math.radians(a) + z * (u + w / 2) / r; s.zeg(cx + math.cos(h) * r, cy + math.sin(h) * r, q, k, m, INKT, math.degrees(h) + (90 if not onder else -90)); u += w
    def letters(s, im): # alle tekst als laatste, over het beeld
        S = s.S; im = im.convert('RGBA')
        for x, y, t, k, m, rand, draai, dik in s.t:
            f = s.F(round(m * S)); q = Image.new('RGBA', (int(f.getlength(t)) + 8 * S, round(m * S * 1.6)), (0, 0, 0, 0)); d = ImageDraw.Draw(q)
            if rand: d.text((q.width // 2, q.height // 2), t, font=f, fill=rand, anchor='mm', stroke_width=round(dik * S), stroke_fill=rand)
            d.text((q.width // 2, q.height // 2), t, font=f, fill=k, anchor='mm')
            if draai: q = q.rotate(-draai, expand=True, resample=Image.BICUBIC)
            im.alpha_composite(q, (max(0, round(x * S - q.width / 2)), max(0, round(y * S - q.height / 2))))
        return im.convert('RGB')
def losportret(naam, punten, dr=62): # figuur uit een eigen portret, zonder achtergrond
    i = Image.open(f'src/images/{naam}.webp').convert('RGB'); m = i.copy(); [ImageDraw.floodfill(m, p, (255, 0, 255), thresh=dr) for p in punten]; q = np.array(m); al = ~((q[..., 0] == 255) & (q[..., 1] == 0) & (q[..., 2] == 255)); al = Image.fromarray((al * 255).astype('uint8')).filter(ImageFilter.MinFilter(13)).filter(ImageFilter.MaxFilter(11)); return i, al
def hansuit(): # Hans: hoofd en hemd, uitgesneden met een vorm
    i = Image.open('src/images/hans.webp').convert('RGB'); m = Image.new('L', i.size); d = ImageDraw.Draw(m); d.polygon(glad([(183, 42), (225, 50), (252, 88), (258, 130), (246, 172), (232, 205), (290, 232), (330, 262), (350, 330), (356, 440), (0, 440), (26, 330), (50, 258), (98, 226), (138, 208), (122, 172), (100, 136), (98, 98), (112, 66), (146, 46)], True), fill=255); return i, m
def inktrand(i, al, dik=5, kl=(22, 10, 30), pad=8): # zwarte omtrek, zoals op een echte speelplaat
    a = Image.new('L', (i.width + 2 * pad, i.height + pad)); a.paste(al, (pad, pad)); o = a.filter(ImageFilter.MaxFilter(2 * dik + 1)); q = Image.new('RGBA', a.size, (*kl, 0)); q.putalpha(o); b = Image.new('RGBA', a.size); b.paste(i.convert('RGB'), (pad, pad)); b.putalpha(a); q.alpha_composite(b); return q
def koe(v, x, y, z, draai=0): # de zwevende koe, z = schaal, ongeveer 48 bij 36 punten
    c = v.c; c.save(); c.translate(x, y); c.rotate(math.radians(draai)); c.scale(z, z); W = (0, -14, 0, 14, [(0, '#ffffff'), (.6, '#f0ece8'), (1, '#b8a8c8')]); Z = '#241c34'
    for a, b, d in ((-13, 7, -5), (-6, 9, 1), (9, 9, 4), (15, 7, 9)): v.vul(glad([(a - 2.6, b - 5), (a + 2.6, b - 5), (a + 1.9 + d * .3, b + 7), (a - 1.6 + d * .3, b + 7)], True, 5), W, 1.3); v.vul([(a - 1.7 + d * .3, b + 6), (a + 2 + d * .3, b + 6), (a + 2.2 + d * .32, b + 9), (a - 2 + d * .32, b + 9)], '#5c4458', 1)
    v.lijn(glad([(19, -6), (25, -10), (24, -2), (28, 2)]), INKT, 2.4); v.lijn(glad([(19, -6), (25, -10), (24, -2), (28, 2)]), '#f0ece8', 1.1); v.vul(v.rond(28, 3, 2), Z, .8)
    lijf = glad([(-17, -8), (-6, -11), (8, -10), (18, -9), (21, -1), (18, 7), (6, 10), (-8, 9), (-17, 5)], True); v.vul(glad([(2, 8), (10, 8), (9, 13), (3, 13)], True, 5), '#ffa8b8', 1.1); v.vul(lijf, W, 1.5); v.pad(lijf); c.save(); c.clip()
    for p in ([(-9, -14), (1, -12), (2, -3), (-5, 1), (-11, -4)], [(9, -12), (22, -12), (19, -2), (12, -3)], [(4, 3), (11, 1), (14, 8), (6, 12)], [(-16, 2), (-11, 3), (-12, 11), (-19, 9)]): v.vul(glad(p, True), Z)
    v.lijn(glad([(-14, -8), (-4, -9.5), (8, -8.5), (16, -7.5)]), '#ffffff', 1, dek=.55); c.restore()
    v.vul(glad([(-30, -13), (-34, -16), (-33, -9)], True, 5), '#e8c0c0', 1); v.vul(glad([(-17, -13), (-12, -17), (-13, -10)], True, 5), Z, 1); v.lijn([(-28, -16), (-29.5, -20)], INKT, 3); v.lijn([(-20, -16), (-18, -20)], INKT, 3); v.lijn([(-28, -16), (-29.5, -20)], '#ffe8b0', 1.5); v.lijn([(-20, -16), (-18, -20)], '#ffe8b0', 1.5)
    kop = glad([(-29, -16), (-19, -16), (-16, -9), (-19, 0), (-24, 3), (-29, 0), (-32, -9)], True); v.vul(kop, W, 1.4); v.pad(kop); c.save(); c.clip(); v.vul([(-23, -18), (-14, -18), (-14, -4), (-21, -7)], Z); c.restore(); v.vul(glad([(-30, -3), (-18, -3), (-18, 3), (-24, 5), (-30, 3)], True, 6), '#ffb0b8', 1.2)
    for a in (-27, -21): v.vul(v.rond(a, .6, 1), '#80405c'); v.vul(v.rond(a, -8.5, 2.7), '#ffffff', 1); v.vul(v.rond(a + .5, -9.2, 1.3), Z)
    v.vul(v.rond(-17, 6, 2.4), GOUD, 1); c.restore()
def alien(v, x, y, z): # het groene mannetje als medaillon
    c = v.c; c.save(); c.translate(x, y); c.scale(z, z)
    for a in (-1, 1): v.lijn(glad([(a * 4, -13), (a * 6, -19), (a * 9, -21)]), INKT, 2.6); v.lijn(glad([(a * 4, -13), (a * 6, -19), (a * 9, -21)]), '#58d060', 1.2); v.vul(v.rond(a * 9.6, -21.5, 2.2), GOUD, 1)
    v.vul(glad([(-9, 13), (0, 9), (9, 13), (12, 22), (-12, 22)], True), (0, 10, 0, 22, [(0, '#c048d8'), (1, '#501878')]), 1.3)
    kop = glad([(0, -16), (11, -12), (15, -2), (10, 8), (0, 14), (-10, 8), (-15, -2), (-11, -12)], True); v.vul(kop, (-8, -14, 8, 14, [(0, '#e0ffa0'), (.35, '#7ce860'), (.75, '#30a050'), (1, '#0c5840')]), 1.5)
    for a in (-1, 1): v.vul(glad([(a * 2, 2), (a * 4, -5), (a * 10, -7), (a * 11, -1), (a * 6, 4)], True), '#0a0614', 1); v.vul(v.rond(a * 7 - 1.4, -3.4, 1.7), '#ffffff'); v.vul(v.rond(a * 7 + 1.6, .2, .8), '#a0e8ff')
    v.lijn(glad([(-4, 8.4), (0, 10), (4, 8.4)]), '#0c4030', 1.1); v.lijn(glad([(-9, -10), (-3, -13.4), (3, -13.6)]), '#ffffff', 1.1, dek=.7); c.restore()
def saturnus(v, x, y, r, k):
    c = v.c; g = [(x + math.cos(t / 20 * math.pi) * r * 1.9, y + math.sin(t / 20 * math.pi) * r * .5) for t in range(41)]; g = [(x + (a - x) * .94 + (b - y) * .34, y + (b - y) * .94 - (a - x) * .34) for a, b in g]
    v.lijn(g, INKT, r * .42, True); v.lijn(g, GOUD, r * .24, True); v.lijn(g, '#fff0b0', r * .07, True); v.vul(v.rond(x, y, r), (x - r, y - r, x + r, y + r, k), 1.2); v.pad(v.rond(x, y, r)); c.save(); c.clip()
    for j in (-.45, 0, .4): v.lijn([(x - r, y + j * r + r * .3), (x + r, y + j * r - r * .3)], INKT, r * .12, dek=.35)
    c.restore(); h = g[:21]; v.lijn(h, INKT, r * .42); v.lijn(h, GOUD, r * .24); v.lijn(h, '#fff0b0', r * .07)
def zonrok(v, x, y): # stralenkrans onder een paddenstoel
    v.vul(v.rond(x, y, 28), INKT); v.vul(v.rond(x, y, 27), (x - 20, y - 20, x + 20, y + 20, [(0, '#ff5048'), (1, '#8c0c2c')])); v.chroom(v.rond(x, y, 24.8), 1.4, True); v.vul(v.rond(x, y, 23.6), (x - 15, y - 15, x + 15, y + 15, [(0, '#fffdf0'), (1, '#e0d0c0')])); v.ster(x, y, 23.2, 16.6, 18, INKT); v.vul(v.rond(x, y, 14.4), '#fff0c0', 1)
def schilder(X, Y, S, F, ruis, verloop, meng, G):
    # 1. lucht: strepen licht die uit de ufo spatten, in vlakke kleuren zoals zeefdruk
    dx, dy = X - 148, Y - 255; h = np.arctan2(dy, dx); r = np.hypot(dx, dy); n = ruis((h + 4) * 60, r * .10 + 20, 3.2, 5, 4) * .62 + ruis((h + 4) * 14, r * .05 + 9, 3, 15, 3) * .38; v = n * 1.5 - .36 + np.exp(-r / 95) * .42 - np.clip((r - 150) / 420, 0, .25) + .16 * np.clip((Y - 300) / 110, 0, 1); v = np.round(np.clip(v, 0, 1) * 9) / 9
    a = verloop(v, [(0, '#0e0830'), (.22, '#241058'), (.36, '#4c1478'), (.5, '#94186c'), (.63, '#d83050'), (.78, '#f87830'), (.92, '#ffc048'), (1, '#fff0a0')])
    rg = np.random.default_rng(4)
    for _ in range(150):
        x, y, z = rg.random() * 300, rg.random() * 330, rg.random(); m = (np.abs(X - x) < 3) & (np.abs(Y - y) < 3); d = np.minimum(np.abs(X - x)[m] * 3.4 + np.abs(Y - y)[m] * .8, np.abs(Y - y)[m] * 3.4 + np.abs(X - x)[m] * .8); a[m] = np.where((d < .5 + z * 1.4)[:, None], np.array([255, 248, 220], np.float32), a[m])
    # 2. land: golvende akkers die naar de afvoer stromen
    hor = 418; t = np.clip((Y - hor) / 200, 0, 1.2); f = (X - 143) * (1 + .9 * np.abs(t - .45) ** 1.4) + 13 * np.sin(Y / 27 + X / 48) + 6 * np.sin(Y / 11 - X / 60); b = (f / 9.5) % 1; vak = np.floor(f / 9.5); licht = np.minimum(b, 1 - b)
    g = verloop((np.sin(vak * 2.4) * .5 + .5) * .75 + b * .25, [(0, '#0c4c5c'), (.4, '#14747a'), (.75, '#2c9c84'), (1, '#6cc074')]); g = np.where((licht < .055)[..., None], np.array([188, 244, 214], np.float32), g); g *= (1.08 - .5 * t)[..., None]; a = np.where((Y > hor)[..., None], g, a)
    v = Verf(300, 640, S, F); c = v.c; b = np.dstack([a[..., 2], a[..., 1], a[..., 0], np.full(X.shape, 255)]).clip(0, 255).astype(np.uint8).copy(order='C'); sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, b.shape[1], b.shape[0]); c.save(); c.scale(1 / S, 1 / S); c.set_source_surface(sf, 0, 0); c.paint(); c.restore()
    TEAL = (0, 0, 0, 640, [(0, '#1c6c90'), (.5, '#1c8c94'), (1, '#146070')]); PAARS = (0, 0, 0, 420, [(0, '#5c1c90'), (.5, '#a02480'), (1, '#c83464')])
    # 3. wind en melkweg: linten
    v.lint(boogp(154, 150, 128, 178, 268, 12), [11, 14, 13, 6, 0], TEAL, 5); v.lint(boogp(154, 150, 128, 2, -84, 12), [11, 14, 13, 6, 0], TEAL, 5)
    v.lint([(48, 150), (62, 118), (92, 104), (100, 122), (86, 130)], [4, 9, 8, 4, 0], PAARS, 3, '#ffb0d8'); v.lint([(246, 150), (232, 118), (202, 104), (194, 122), (208, 130)], [4, 9, 8, 4, 0], PAARS, 3, '#ffb0d8')
    v.lint([(98, 220), (120, 216), (132, 206), (122, 198), (112, 206)], [2, 6, 5, 3, 0], TEAL, 2); v.lint([(196, 220), (176, 216), (164, 206), (174, 198), (184, 206)], [2, 6, 5, 3, 0], TEAL, 2)
    v.lint([(8, 440), (40, 420), (62, 384), (58, 350), (72, 330)], [16, 14, 11, 7, 0], TEAL, 5); v.lint([(280, 440), (250, 420), (226, 390), (232, 352), (218, 330)], [16, 14, 11, 7, 0], TEAL, 5)
    saturnus(v, 71, 96, 9.5, [(0, '#ffe0a0'), (.5, '#f07840'), (1, '#781848')]); v.vul(v.rond(229, 100, 9), (222, 92, 238, 110, [(0, '#e8fff8'), (.5, '#58c8c0'), (1, '#144c78')]), 1.2); [v.vul(v.rond(229 + q, 100 + p, z), '#2c8c98', .5) for q, p, z in ((-3, -3, 2), (3, 1, 2.6), (-2, 4, 1.5))]
    # 4. dorp op de kim
    c.save(); c.rectangle(0, 330, 300, 88); c.clip(); v.ster(148, 420, 120, 30, 30, '#ffb848', .05); c.restore()
    def huis(x, y, z, m='#7c1c48', d='#3c0c38', r=False):
        P = lambda *p: [(x + q * z, y - w * z) for q, w in p]; v.vul(P((0, 0), (0, 9), (24, 9), (24, 0)), m, 1); v.vul(P((-2, 9), (5, 20), (19, 20), (26, 9)), d, 1); [v.lijn(P((-1 + k * 1.6, 9 + k * 2.6), (25 - k * 1.6, 9 + k * 2.6)), '#7c2c60', .35) for k in (1, 2, 3)]; [v.vul(P((q, 2), (q, 7), (q + 3.6, 7), (q + 3.6, 2)), '#ffe070', .7) for q in (3, 10, 17)]
    def boom(x, y, r): v.lijn([(x, y), (x, y - r)], INKT, r * .4); [v.vul(v.rond(x + q * r, y + w * r, k * r), kl, 1 if kl != '#48a868' else 0) for q, w, k, kl in ((-.5, -1.1, .55, '#18604c'), (.5, -1.1, .55, '#18604c'), (0, -1.5, .7, '#207858'), (-.2, -1.75, .3, '#48a868'), (.35, -1.3, .22, '#48a868'))]
    huis(52, 420, .95); huis(200, 421, 1.05); boom(44, 421, 10); boom(248, 422, 11); boom(196, 421, 9); huis(170, 420, .8); boom(92, 420, 8)
    P = lambda *p: [(98 + q * 1.05, 420 - w * 1.05) for q, w in p]; v.vul(P((0, 0), (0, 34), (14, 34), (14, 0)), (98, 0, 114, 0, [(0, '#c04858'), (1, '#6c1848')]), 1.2); v.vul(P((-1.5, 34), (7, 47), (15.5, 34)), '#3c0c38', 1.2); [v.vul(P((5, q), (5, q + 6), (9, q + 6), (9, q)), '#ffe070', .7) for q in (6, 16, 26)]; v.vul(P((18, 0), (18, 15), (44, 15), (44, 0)), '#8c2450', 1.1); v.vul(P((16, 15), (24, 27), (40, 27), (46, 15)), '#3c0c38', 1.1); [v.vul(P((q, 3), (q, 10), (q + 1.6, 12), (q + 3.2, 10), (q + 3.2, 3)), '#ffe070', .7) for q in (21, 27, 33, 39)]
    # 5. lichtstraal met de koe
    v.vul([(136, 262), (160, 262), (199, 424), (97, 424)], (0, 262, 0, 424, [(0, '#c8ffe8'), (.55, '#58e8c0'), (1, '#28a890')]), 0, .62)
    for q in range(-3, 4): v.lijn([(148 + q * 3.2, 268), (148 + q * 13.6, 420)], '#e8fff4', .6, dek=.6)
    for j in range(7): y = 372 + j * 8; w = 12 + (y - 262) * .24; v.lijn([(148 - w, y), (148 + w, y)], '#ffffff', .5, dek=.35)
    # 6. medaillon: de graancirkel van Ezinge
    v.vul(v.rond(143, 482, 69), INKT); v.vul(v.rond(143, 482, 67.5), (0, 415, 0, 550, [(0, '#e02c3c'), (.55, '#a01038'), (1, '#4c0834')])); v.chroom(v.rond(143, 482, 66), 1.8, True)
    v.vul(v.rond(143, 482, 36), INKT); v.vul(v.rond(143, 482, 34.5), (0, 448, 0, 516, [(0, '#ffe070'), (.5, '#f08030'), (1, '#b02448')])); v.ster(143, 482, 34, 15, 20, '#7c1450', .08); v.chroom(v.rond(143, 482, 35), 1.8, True)
    for i in range(24): q = math.radians(i * 15 + 7.5); (30 < (i * 15 + 7.5) < 150 or 215 < (i * 15 + 7.5) < 325) or v.vul(v.rond(143 + math.cos(q) * 60.5, 482 + math.sin(q) * 60.5, 1.1), GOUD, .5)
    alien(v, 143, 482, 1.15); v.boogzeg(143, 482, 57.5, -90, 'RED DE KOEIEN VAN', GOUD)
    for i in range(6): q = math.radians(-150 + i * 24); v.vul(v.rond(143 + math.cos(q) * 46, 482 + math.sin(q) * 46, 9.2), INKT); v.chroom(v.rond(143 + math.cos(q) * 46, 482 + math.sin(q) * 46, 8.8), 1.1, True)
    lm = [l for l in G['LAMPEN'] if l[0].startswith('maal')]
    v.lijn(boogp(143, 482, 47, 148, 32, 30), INKT, 17); v.lijn(boogp(143, 482, 47, 148, 32, 30), '#3c0c50', 14.5)
    for l in lm: v.lijn(v.rond(l[1], l[2], 9.6), INKT, 3, True); v.lijn(v.rond(l[1], l[2], 9.6), GOUD, 1.6, True)
    v.boogzeg(143, 482, 50.5, 90, 'BONUS', CREME, onder=True)
    # 7. Henk en Hans, met een stralenkrans
    for naam, x, y, w, kr in (('henk', 45, 375, 67, -1), ('hans', 178, 377, 66, 1)):
        i, al = losportret('henk', ((2, 2), (363, 2), (30, 150), (345, 150))) if naam == 'henk' else hansuit(); q = inktrand(i, al, 6)
        c.save(); v.pad([(0, 300), (300, 300), (300, 454), (212, 454)] + boogp(143, 482, 70, -18, -162, 30) + [(74, 454), (0, 454)]); c.clip(); v.vul(v.rond(x + w / 2, y + 26, 34), INKT); v.vul(v.rond(x + w / 2, y + 26, 32.6), '#ffe890' if kr < 0 else '#b8f8e8'); v.ster(x + w / 2, y + 26, 32.4, 12, 16, '#f07838' if kr < 0 else '#2c98a0'); v.beeld(q, x, y, w); c.restore()
    koe(v, 150, 393, .92, 12)
    # 8. letterbanen bovenin
    v.paneel(glad([(97, 104), (98, 58), (106, 47), (148, 41), (190, 47), (198, 58), (199, 104), (188, 118), (148, 115), (108, 118)], True), (0, 40, 0, 118, [(0, '#3c1060'), (1, '#140828')]), 2)
    for i, (x, y) in enumerate(((118, 106), (148, 103), (178, 106))):
        v.paneel(v.vak(x - 10.4, 50, x + 10.4, 95, 5)); v.vul(v.vak(x - 5, 63, x + 5, 91, 4), INKT); v.vul(v.vak(x - 3.6, 64.5, x + 3.6, 89.5, 3), (0, 64, 0, 90, [(0, '#ffe890'), (.5, '#e88c20'), (1, '#7c2810')])); v.lijn([(x, 68), (x, 86)], INKT, 2.6); v.lijn([(x - .3, 68), (x - .3, 86)], '#e8f0ff', .9); v.lijn([(x - 2.6, 57), (x + 2.6, 57)], GOUD, 1.3); v.lijn([(x, 54.4), (x, 59.6)], GOUD, 1.3); v.chroom(v.rond(x, y, 9), 1.2, True)
    v.boogzeg(154, 150, 121, -93, 'B-O-E MAAKT DE BONUS HOGER', GOUD)
    # 9. paddenstoelen
    for x, y, _ in G['BUMPER']: zonrok(v, x, y)
    v.zeg(147, 156, '1500', GOUD); 
    # 10. panelen bij de hellingen, de letters K-O-E en de gaten
    def draai(p, x, y, h): h = math.radians(h); return [(x + (q - x) * math.cos(h) - (w - y) * math.sin(h), y + (q - x) * math.sin(h) + (w - y) * math.cos(h)) for q, w in p]
    for x, y, hk, naam in ((82.5, 333, -8, 'HOOIBERG'), (210.5, 351, 8, 'KERKDAK')):
        v.paneel(draai(v.vak(x - 12.5, y - 25, x + 12.5, y + 24, 6), x, y, hk), (0, y - 25, 0, y + 24, [(0, '#ffb030'), (.45, '#e0482c'), (1, '#8c0c34')])); v.paneel(draai(v.vak(x - 9, y - 21.5, x + 9, y + 20.5, 4), x, y, hk), INKT, .9)
    v.zeg(87, 363, '25.000', GOUD); v.zeg(207, 381, '25.000', GOUD)
    v.paneel(v.vak(117.5, 303, 178.5, 325, 9), (0, 303, 0, 325, [(0, '#28b0c8'), (1, '#0c3c78')])); [v.lijn([(q, 314), (q + 4, 314)], CREME, 1.2) for q in (136.6, 155.6)]
    for x, y, t, u in ((148, 341, 'UFO', '100.000'), (148, 363, 'SUPER', '500.000')): v.zeg(x - 23, y, t, CREME); v.zeg(x + 26, y, u, GOUD)
    for x, t, k in ((106, 'BAREND', '#c8a0ff'), (190, 'HOK', GOUD)): v.vul(v.rond(x + (1 if x < 143 else -1), 312, 8.6), INKT); v.chroom(v.rond(x + (1 if x < 143 else -1), 312, 8), 1.1, True)
    v.zeg(110, 329, 'BAREND', '#e0c0ff'); v.zeg(188, 329, 'HOK', GOUD)
    # 11. zijkanten: kabouters, kippen, omloop
    for x, z, t, tx in ((34, 1, 'KABOUTERS', 55), (252, -1, 'KIPPENKOORTS', 239)):
        v.paneel(v.vak(x - 7, 334, x + 7, 396, 6)); [v.vul(v.rond(x, q, 6), INKT) for q in (345, 365, 385)]; v.zeg(tx, 366, t, CREME, 7.5, INKT, -90 * z)
    for x0, x1, m in ((11, 41, 26), (251, 275, 263)):
        v.vul([(x0, 170), (x1, 170), (x1, 262), (x1 + (4 if m < 143 else 0), 306), (x0 - (0 if m < 143 else 4), 306), (x0, 262)], (0, 170, 0, 306, [(0, '#f8a030'), (.5, '#d84428'), (1, '#701038')])); [v.vul([(m - 9, y + 8), (m, y), (m + 9, y + 8), (m + 9, y + 13), (m, y + 5), (m - 9, y + 13)], INKT, 0, .75) for y in range(182, 280, 18)]
        v.vul(v.rond(m + (1 if m < 143 else 0), 292, 10), INKT); v.chroom(v.rond(m + (1 if m < 143 else 0), 292, 9.4), 1.1, True)
    # 12. onderste banen
    for z in (1, -1):
        Q = lambda *p: [(q if z > 0 else 286 - q, w) for q, w in p]
        v.paneel(Q((12.5, 452), (29, 452), (29, 511), (12.5, 520))); v.paneel(Q((35, 452), (51, 452), (51, 500), (62, 507), (72, 526), (35, 505)), (0, 452, 0, 526, [(0, '#1c98a0'), (1, '#0c3c60')]))
        for m in (20.7, 43): v.vul(v.vak(*(Q((m - 3.4, 462))[0] if z > 0 else Q((m + 3.4, 462))[0]), *(Q((m + 3.4, 490))[0] if z > 0 else Q((m - 3.4, 490))[0]), 3), INKT); q = Q((m, 466), (m, 486)); v.lijn(q, '#e8f0ff', 1.1); 
        for m in (20.7, 43): v.zeg(Q((m, 0))[0][0], 456.5, '1000', CREME, 7.5)
        v.vul(Q((10, 526), (30, 515), (80, 546), (92, 566), (112, 612), (112, 640), (10, 640)), (0, 515, 0, 640, [(0, '#d01c34'), (1, '#64082c')]), 1.4); v.vul(Q((10, 542), (30, 529), (68, 552), (80, 578), (92, 616), (92, 640), (10, 640)), '#1c0c28', 1); v.chroom(Q((10, 537), (30, 524), (72, 549), (85, 574), (99, 616), (99, 640)), 1.8); v.chroom(Q((10, 550), (30, 537), (60, 556), (71, 580), (82, 616), (82, 640)), 1.2)
        v.lint(Q((14, 600), (24, 566), (44, 562), (52, 580), (40, 588)), [3, 9, 9, 5, 0], (0, 560, 0, 610, [(0, '#e8602c'), (1, '#8c1440')]), 3, '#ffd890'); v.ster(*Q((66, 594))[0], 5, 2, 5, GOUD, -math.pi / 2, .8); v.ster(*Q((20, 556))[0], 3.6, 1.5, 5, GOUD, -math.pi / 2, .7)
    # 13. nog eens: geschakelde ringen boven de afvoer
    for x in (109, 125, 161, 177): v.lijn(v.rond(x, 566 + (4 if x in (125, 161) else 0), 10), INKT, 3.4, True); v.lijn(v.rond(x, 566 + (4 if x in (125, 161) else 0), 10), GOUD, 1.8, True)
    v.paneel(v.vak(119, 557.5, 167, 574.5, 8), '#3c0c50', 1.3); v.lint([(118, 640), (128, 612), (143, 594), (158, 612), (168, 640)], [3, 5, 6, 5, 3], TEAL, 3)
    # 14. hoeken buiten de rand: kabouter en kippen in de wind
    c.save(); c.new_path(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.rectangle(0, 0, 300, 150); c.new_sub_path(); [c.line_to(*q) for q in boogp(154, 150, 146, 180, 360, 60)]; c.close_path(); c.clip(); c.set_fill_rule(cairo.FILL_RULE_WINDING); c.rectangle(0, 0, 300, 150); v.kleur((0, 0, 0, 150, [(0, '#e8402c'), (1, '#8c0c3c')])); c.fill()
    for z in (1, -1):
        Q = lambda *p: [(q if z > 0 else 300 - q, w) for q, w in p]; v.lint(Q((-6, 130), (8, 92), (4, 66), (22, 62), (30, 72)), [8, 9, 7, 4, 0], TEAL, 4); v.lint(Q((128, -4), (92, 8), (72, 4), (66, 20), (76, 26)), [8, 8, 7, 4, 0], TEAL, 4); v.ster(*Q((50, 10))[0], 6, 2.4, 5, GOUD, -math.pi / 2, .9); v.ster(*Q((9, 62))[0], 4, 1.6, 5, GOUD, -math.pi / 2, .8)
    i = Image.open('src/images/bertus.webp').convert('RGB'); m = Image.new('L', i.size); ImageDraw.Draw(m).polygon(glad([(200, 14), (225, 50), (255, 110), (300, 190), (312, 214), (330, 250), (318, 300), (300, 340), (250, 372), (160, 372), (90, 345), (60, 300), (40, 258), (58, 226), (74, 200), (130, 110), (170, 40)], True), fill=255); v.beeld(inktrand(i, m, 7), 6, 7, 42)
    i = Image.open('src/images/kippen.webp').convert('RGB'); m = Image.new('L', i.size); ImageDraw.Draw(m).polygon([(200, 80), (228, 80), (240, 108), (258, 134), (285, 150), (308, 128), (340, 120), (365, 124), (365, 215), (332, 262), (284, 292), (277, 296), (279, 326), (292, 334), (268, 334), (267, 296), (262, 296), (263, 322), (270, 336), (246, 332), (254, 322), (252, 296), (246, 292), (225, 265), (210, 218), (212, 182), (188, 168), (168, 134), (190, 116)], fill=255); v.beeld(inktrand(i, m, 5).crop((162, 66, 374, 352)), 257, 6, 36)
    c.restore(); a, _ = v.uit(); im = v.letters(Image.fromarray(a.clip(0, 255).astype('uint8'))); return np.array(im, np.float32), im
