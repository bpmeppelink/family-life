# Het geschilderde speelveld van de flipperkast "Kommando Kip": kip Henny tegen het vossenleger. Eigen tekeningen, met dikke inktlijnen, chromen biezen, pantserplaten en vuur.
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
        S = s.S; im = im.convert('RGBA'); a = np.array(im, np.float32); a[..., :3] *= a[..., 3:] / 255; im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((round(w * S), round(w * S * im.height / im.width)), Image.LANCZOS); a = np.array(im, np.float32); b = np.minimum(a, a[..., 3:])[..., [2, 1, 0, 3]].astype(np.uint8).copy(order='C')
        q = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, im.width, im.height); c = s.c; c.save(); c.translate(x, y); c.scale(1 / S, 1 / S); c.set_source_surface(q, 0, 0); c.paint(); c.restore(); s.houd = getattr(s, 'houd', []) + [b]; s.sf.flush()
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
def wolk(v, x, y, r, vuur=True, zaad=0): # ontploffing of rook in strakke bollen
    if vuur: # de ontploffingen van Kommando Kip zelf (scripts/kommando)
        i = Image.open(f"scripts/flipper/e_reus{(5, 7, 8)[abs(zaad) % 3]}.png"); v.beeld(i, x - r * 1.2, y - r * 1.2, r * 2.4); return
    g = np.random.default_rng(zaad); b = [(x, y, r * .72)] + [(x + math.cos(h) * r * .62, y + math.sin(h) * r * .56, r * (.36 + g.random() * .2)) for h in np.arange(0, 6.28, .74) + g.random()]
    for u, w, k in b: v.vul(v.rond(u, w, k + .9), INKT)
    for d, z, kl in ((0, 1, '#8c2418' if vuur else '#2c3034'), (.12, .84, '#e0521c' if vuur else '#50585a'), (.22, .64, '#f89828' if vuur else '#788078'), (.3, .42, '#ffe070' if vuur else '#a0a898')):
        for u, w, k in b: v.vul(v.rond(u - k * d, w - k * d, k * z), kl)
    vuur and v.vul(v.rond(x - r * .16, y - r * .16, r * .3), '#fffbe0')
def patroon(v, x, y, h, z=1): # koperen kogel, punt langs hoek h
    c = v.c; c.save(); c.translate(x, y); c.rotate(h); c.scale(z, z); v.vul([(-7, -2.2), (3, -2.2), (3, 2.2), (-7, 2.2)], (0, -2.2, 0, 2.2, [(0, '#fff0a0'), (.4, '#e0a030'), (1, '#7c4810')]), .9); v.vul(glad([(3, -1.9), (6, -1.5), (8.4, 0), (6, 1.5), (3, 1.9)]), (0, -2, 0, 2, [(0, '#ffd0a0'), (.5, '#c86c38'), (1, '#6c2c18')]), .8); v.lijn([(-5.4, -2), (-5.4, 2)], INKT, .6); c.restore()
def raket(v, x, y, h, z=1):
    c = v.c; c.save(); c.translate(x, y); c.rotate(math.radians(h)); c.scale(z, z); v.vul(glad([(-14, -3), (-26, -4), (-32, 0), (-26, 4), (-14, 3)], True), '#f8a028', 1); v.vul(glad([(-14, -1.6), (-23, 0), (-14, 1.6)], True), '#fff4b0'); [v.vul([(-14, q * 3), (-17, q * 9), (-9, q * 8), (-5, q * 3)], '#b82028', 1) for q in (-1, 1)]
    v.vul([(-15, -4), (8, -4), (8, 4), (-15, 4)], (0, -4, 0, 4, [(0, '#c8d0a0'), (.45, '#7c8850'), (1, '#343c20')]), 1.1); v.vul(glad([(8, -4), (15, -3), (21, 0), (15, 3), (8, 4)]), (0, -4, 0, 4, [(0, '#ff9080'), (.5, '#d02830'), (1, '#6c0c1c')]), 1.1); v.lijn([(4, -4), (4, 4)], GOUD, 1.6); v.lijn([(-9, -4), (-9, 4)], INKT, .7); v.lijn([(-13, -2), (6, -2)], '#ffffff', .7, dek=.5); c.restore()
def poot(v, x, y, z, k=CREME): # kippenpoot, het teken van Henny's troep
    for h in (-125, -90, -55): v.lijn([(x, y + 2 * z), (x + math.cos(math.radians(h)) * 6 * z, y + 2 * z + math.sin(math.radians(h)) * 7 * z)], k, 1.6 * z)
    v.lijn([(x, y + 2 * z), (x, y + 5.5 * z)], k, 1.6 * z)
def helm(v, x, y, z, k=('#a0ac68', '#5c6838', '#2c341c')): v.vul(glad([(x - 9 * z, y), (x - 8 * z, y - 6 * z), (x, y - 9.5 * z), (x + 8 * z, y - 6 * z), (x + 9 * z, y)]) + [(x + 11 * z, y + 1.6 * z), (x - 11 * z, y + 1.6 * z)], (x - 6 * z, y - 9 * z, x + 8 * z, y + 2 * z, [(0, k[0]), (.5, k[1]), (1, k[2])]), 1.2)
def geweer(v, L=34): # zwaar machinegeweer, loop naar rechts, vanaf 0,0
    ST = (0, -4, 0, 5, [(0, '#c0ccd8'), (.4, '#647084'), (1, '#20283c')]); v.vul([(-16, -2), (-4, -3), (-4, 3), (-15, 6)], (0, -3, 0, 6, [(0, '#c07838'), (1, '#5c2c14')]), 1.2); v.vul([(-5, -4), (12, -4), (12, 4), (-5, 4)], ST, 1.3); v.vul([(12, -2.4), (L, -2.4), (L, 2), (12, 2)], ST, 1.2)
    [v.lijn([(q, -2), (q, 1.6)], INKT, .8) for q in range(15, L - 3, 3)]; v.vul([(L, -3.4), (L + 5, -3.4), (L + 5, 3), (L, 3)], ST, 1.1); v.vul([(0, 4), (4, 4), (2.5, 10), (-1.5, 10)], '#5c2c14', 1.1); v.vul([(6, 4), (12, 4), (13, 11), (7, 12)], '#3c4828', 1.1); v.lijn([(-3, -2.6), (10, -2.6)], '#ffffff', .8, dek=.6); v.vul([(2, -4), (5, -7), (7, -7), (8, -4)], INKT)
def vlam(v, x, y, z): v.ster(x, y, 13 * z, 5 * z, 7, '#f07020', .2, 1); v.ster(x + z, y, 9.4 * z, 3.6 * z, 7, '#ffd048', .2); v.vul(v.rond(x, y, 3.4 * z), '#fffbe8')
def henny(v, x, y, z): # kip Henny: blauwe bandana, patroongordel en een te groot geweer
    c = v.c; c.save(); c.translate(x, y); c.scale(z, z); WIT = (-18, -30, 20, 34, [(0, '#ffffff'), (.5, '#f4ecdc'), (1, '#b8a0a0')])
    v.vul(glad([(-20, 8), (-34, 0), (-32, 10), (-38, 14), (-28, 20), (-30, 28), (-16, 26)], True), WIT, 1.6)
    v.vul(glad([(-19, 34), (-23, 16), (-15, 0), (-10, -12), (10, -12), (16, 0), (23, 14), (21, 34)]), WIT, 1.7); [v.lijn(glad([(q, w), (q + 3, w + 3), (q + 6, w)]), '#c8b0a8', 1) for q, w in ((-16, 14), (10, 8), (-14, 24), (12, 26))]
    for i in range(8): u = -15 + i * 4.4; patroon(v, u, 4 + i * 3.4, -.95, .62)
    [v.lijn(glad([(-9, -24), (-22 - q, -27 - 2 * q), (-29 - q, -20 + 3 * q)]), INKT, 6) or v.lijn(glad([(-9, -24), (-22 - q, -27 - 2 * q), (-29 - q, -20 + 3 * q)]), '#2c70d0', 3.6) for q in (0, 3)]
    v.vul(glad([(-8, -31), (-11, -41), (-4, -38), (-2, -46), (4, -39), (10, -43), (9, -31)], True), (0, -46, 0, -30, [(0, '#ff6858'), (1, '#b01028')]), 1.5)
    v.vul(glad([(-12, -8), (-13, -22), (-8, -33), (4, -35), (13, -28), (13, -14), (11, -6)], True), WIT, 1.6)
    v.vul(glad([(10, -21), (21, -18), (26, -13), (18, -12), (10, -12)], True, 6), (0, -21, 0, -11, [(0, '#ffd050'), (1, '#d06810')]), 1.4); v.lijn([(12, -15), (23, -14)], INKT, .9); v.vul(glad([(9, -11), (14, -10), (13, -1), (8, -3)], True), (0, -11, 0, 0, [(0, '#ff5048'), (1, '#a01028')]), 1.2)
    v.vul(v.rond(7, -20, 4.3), '#ffffff', 1.2); v.vul(v.rond(8.6, -19.6, 2.1), INKT); v.vul(v.rond(9.3, -20.4, .8), '#ffffff'); v.lijn([(1, -25.6), (12, -22.4)], INKT, 2.6)
    v.vul(glad([(-13, -22), (-8, -31), (4, -32), (13, -27), (13.6, -23), (4, -27.4), (-8, -25.4)], True), (0, -32, 0, -22, [(0, '#68b0ff'), (1, '#1c48a0')]), 1.4); poot(v, 3, -29, .42)
    c.save(); c.translate(6, 14); c.rotate(-.5); geweer(v); c.restore(); v.vul(glad([(-20, 6), (-8, 8), (4, 13), (10, 20), (0, 25), (-14, 23), (-23, 16)], True), WIT, 1.6); [v.lijn(glad([(-6 + q, 23 - q * .1), (-2 + q, 18)]), '#a08888', 1) for q in (0, 5)]; c.restore()
def vos(v, x, y, z, baas=True): # vossenkop: generaal Reinaert, of een soldaat met helm
    c = v.c; c.save(); c.translate(x, y); c.scale(z, z); OR = (-14, -14, 16, 16, [(0, '#ffb058'), (.4, '#e8702c'), (1, '#8c2c1c')])
    v.vul(glad([(-15, 26), (-16, 16), (-6, 9), (6, 9), (16, 16), (15, 26)]), (0, 9, 0, 26, [(0, '#8c60d0'), (1, '#341c60')] if baas else [(0, '#6c7840'), (1, '#28301c')]), 1.4)
    if baas: [v.vul(glad([(q * 9, 15), (q * 17, 14), (q * 19, 19), (q * 10, 19)], True, 5), GOUD, 1.1) for q in (-1, 1)]; v.vul([(-3, 12), (3, 12), (0, 24)], '#b81c28', 1)
    for q in (-1, 1): v.vul([(q * 7, -9), (q * 16, -23), (q * 16, -3)], OR, 1.4); v.vul([(q * 9.5, -10), (q * 14.4, -18), (q * 14, -6)], '#38141c')
    v.vul(glad([(-15, -6), (-9, -12), (9, -12), (15, -6), (17, 3), (9, 7), (3, 14), (-3, 14), (-9, 7), (-17, 3)], True), OR, 1.6)
    for q in (-1, 1): v.vul(glad([(q * 17, 3), (q * 10, 1.4), (q * 4, 5), (q * 1.4, 13), (q * 4, 13.6), (q * 9, 8)], True, 6), '#fff0dc', .9)
    for q in (-1, 1): v.vul([(q * 2.4, -.6), (q * 10.6, -5), (q * 10, .6), (q * 5, 2)], '#ffe860', 1); v.vul(v.rond(q * 6.6, -1, 1.5), INKT); v.lijn([(q * 1.6, -2.6), (q * 11.6, -7.6)], INKT, 2.4)
    v.vul(glad([(-3, 9), (0, 7.8), (3, 9), (0, 12.4)], True, 6), INKT); v.lijn(glad([(-6, 13.6), (0, 16), (7, 11.6)]), INKT, 1.3); v.vul([(3, 14.6), (5.4, 13.6), (4.8, 17.6)], '#ffffff', .7)
    if baas: v.lijn(v.rond(6.6, -.6, 4.8), INKT, 2.4, True); v.lijn(v.rond(6.6, -.6, 4.8), GOUD, 1.2, True); v.lijn([(-13, -3), (-8, 6)], '#7c1c1c', 1.2); v.vul(glad([(-16, -10), (-20, -19), (-8, -25), (8, -25), (20, -19), (16, -10)]), (0, -25, 0, -9, [(0, '#a078e0'), (1, '#40246c')]), 1.6); v.vul(glad([(-16, -13), (0, -16), (16, -13), (16, -9), (0, -12), (-16, -9)], True, 6), '#a81c28', 1.1); v.vul(glad([(-15, -9), (0, -12.6), (15, -9), (10, -6), (0, -8.4), (-10, -6)], True, 6), '#181420', 1); v.vul(v.rond(0, -19, 3.4), GOUD, 1); v.vul([(-1.8, -20.4), (1.8, -20.4), (0, -16.8)], INKT)
    else: helm(v, 0, -7, 1.55); v.lijn([(-12, -9), (12, -9)], '#2c341c', 1)
    c.restore()
def soldaat(v, x, y, z): # vos met helm die terugschiet, kijkt naar links
    c = v.c; c.save(); c.translate(x, y); c.scale(z, z); v.vul(glad([(14, 24), (30, 20), (40, 8), (34, 2), (24, 12), (12, 16)], True), (10, 0, 40, 24, [(0, '#e8702c'), (1, '#8c2c1c')]), 1.5); v.vul(glad([(30, 5), (40, 8), (38, 0), (33, 0)], True, 5), '#fff0dc', 1); v.vul(glad([(-15, 36), (-17, 18), (-8, 8), (9, 8), (18, 18), (17, 36)]), (0, 8, 0, 36, [(0, '#788448'), (1, '#28301c')]), 1.6); v.lijn([(-12, 11), (13, 32)], INKT, 4.6); v.lijn([(-12, 11), (13, 32)], '#8c5828', 2.6); vos(v, 0, -4, 1.05, False)
    c.save(); c.translate(-2, 22); c.scale(-1, 1); c.rotate(-.4); geweer(v, 28); c.restore(); v.vul(glad([(16, 15), (4, 18), (-7, 24), (-2, 30), (12, 28), (19, 24)], True), (0, 15, 0, 30, [(0, '#788448'), (1, '#343e20')]), 1.5); v.vul(v.rond(-6, 26.6, 3.4), '#38201c', 1.1); c.restore()
def mijn(v, x, y): # waarschuwingskrans onder een zeemijn
    v.vul(v.rond(x, y, 28), INKT); v.vul(v.rond(x, y, 27), GOUD); n = 14
    for i in range(n): a, b, d = i * 2 * math.pi / n, (i + .5) * 2 * math.pi / n, .22; v.vul([(x + math.cos(q) * r, y + math.sin(q) * r) for q, r in ((a, 27), ((a + b) / 2, 27), (b, 27), (b + d, 19), ((a + b) / 2 + d, 19), (a + d, 19))], INKT)
    v.chroom(v.rond(x, y, 26.6), 1.4, True); v.chroom(v.rond(x, y, 19), 1.4, True); v.vul(v.rond(x, y, 18), '#2c1410')
def staal(v, p, licht=False): # geklonken pantserplaat
    y0, y1 = min(q[1] for q in p), max(q[1] for q in p); v.paneel(p, (0, y0, 0, y1, [(0, '#98a468'), (.5, '#5c6838'), (1, '#2c341c')] if licht else [(0, '#707c88'), (.5, '#404a58'), (1, '#1c2430')]), 1.5)
def klink(v, *p): [v.vul(v.rond(x, y, 1.2), '#c8d0c0', .7) for x, y in p]
def strepen(v, p, stap=8): # zwart-gele waarschuwing binnen een vorm
    c = v.c; v.vul(p, GOUD); v.pad(p); c.save(); c.clip(); x0, x1, y0, y1 = min(q[0] for q in p), max(q[0] for q in p), min(q[1] for q in p), max(q[1] for q in p); h = y1 - y0
    for q in np.arange(x0 - h, x1 + h, stap): v.vul([(q, y1), (q + stap / 2, y1), (q + stap / 2 + h, y0), (q + h, y0)], INKT)
    c.restore(); v.lijn(p, INKT, 1.1, True)
def schilder(X, Y, S, F, ruis, verloop, meng, G):
    # 1. lucht: kruitdamp en vuur dat uit de tank spat, in vlakke kleuren zoals zeefdruk
    dx, dy = X - 148, Y - 250; h = np.arctan2(dy, dx); r = np.hypot(dx, dy); n = ruis((h + 4) * 60, r * .10 + 20, 3.2, 5, 4) * .6 + ruis((h + 4) * 14, r * .05 + 9, 3, 15, 3) * .4; v = n * 1.5 - .40 + np.exp(-r / 90) * .42 - np.clip((r - 150) / 420, 0, .22) + .2 * np.clip((Y - 290) / 110, 0, 1); v = np.round(np.clip(v, 0, 1) * 9) / 9
    a = verloop(v, [(0, '#0c1c28'), (.22, '#14343c'), (.36, '#2c4c44'), (.5, '#6c4430'), (.63, '#b84c20'), (.78, '#ec8028'), (.92, '#ffc048'), (1, '#fff0a0')])
    # 2. grond: camouflage met inktranden
    hor = 418; n1 = ruis(X, Y * 1.25, 34, 31, 3); n2 = ruis(X + 90, Y * 1.25 + 40, 30, 57, 3); g = np.broadcast_to(np.array([92, 104, 56], np.float32), a.shape).copy()
    for q, kl in ((n1 - .54, (56, 72, 44)), (n2 - .56, (132, 104, 60)), (.40 - n1, (34, 44, 36)), (.34 - n2, (160, 144, 92))): g = np.where((q > 0)[..., None], np.array(kl, np.float32), g); g = np.where((np.abs(q) < .007)[..., None], np.array([22, 16, 26], np.float32), g)
    t = np.clip((Y - hor) / 210, 0, 1); g *= (1.05 - .42 * t)[..., None]; a = np.where((Y > hor)[..., None], g, a)
    v = Verf(300, 640, S, F); c = v.c; b = np.dstack([a[..., 2], a[..., 1], a[..., 0], np.full(X.shape, 255)]).clip(0, 255).astype(np.uint8).copy(order='C'); sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, b.shape[1], b.shape[0]); c.save(); c.scale(1 / S, 1 / S); c.set_source_surface(sf, 0, 0); c.paint(); c.restore()
    P2 = lambda r, h: (154 + math.cos(math.radians(h)) * r, 150 + math.sin(math.radians(h)) * r)
    # 3. patroonbanden langs de rand, rook en vuur
    for z in (1, -1):
        for i in range(13): q = 183 + i * 4.6; q = q if z > 0 else 180 - q; patroon(v, *P2(129, q), math.radians(q), 1.05)
        for w in (125, 133): v.lijn([P2(w, (181 + i * 5) if z > 0 else -1 - i * 5) for i in range(12)], INKT, 2.4); v.lijn([P2(w, (181 + i * 5) if z > 0 else -1 - i * 5) for i in range(12)], '#8c7848', 1.1)
    for x, y, q, f, k in ((68, 134, 17, 0, 1), (56, 112, 11, 0, 2), (86, 116, 13, 1, 3), (232, 134, 17, 0, 4), (246, 112, 11, 0, 5), (210, 114, 13, 1, 6), (104, 200, 15, 0, 7), (192, 198, 15, 0, 8), (62, 306, 14, 0, 9), (236, 306, 13, 0, 11), (58, 352, 17, 1, 10), (236, 362, 16, 1, 12)): wolk(v, x, y, q, bool(f), k)
    # 4. het dorp in puin, met brandende ramen
    def ruine(x, y, z):
        P = lambda *p: [(x + q * z, y - w * z) for q, w in p]; v.vul(P((0, 0), (0, 16), (4, 20), (7, 15), (12, 17), (15, 10), (20, 12), (24, 6), (24, 0)), '#5c3428', 1.1); [v.vul(P((q, 3), (q, 9), (q + 4, 9), (q + 4, 3)), k, .8) for q, k in ((3, '#ffb040'), (10, INKT), (17, '#ffb040'))]; v.lijn(P((4, 20), (10, 27)), INKT, 1.4); v.lijn(P((1, 12), (6, 12.6)), '#8c5840', .6); v.lijn(P((8, 12), (14, 12.4)), '#8c5840', .6)
    ruine(50, 421, 1.05); ruine(196, 421, 1.15); ruine(168, 420, .8); ruine(232, 421, .9)
    P = lambda *p: [(97 + q * 1.1, 420 - w * 1.1) for q, w in p]; v.vul(P((0, 0), (0, 40), (3, 36), (6, 44), (9, 34), (14, 37), (14, 0)), (97, 0, 114, 0, [(0, '#a06048'), (1, '#4c2420')]), 1.3); [v.vul(P((5, q), (5, q + 6), (9, q + 6), (9, q)), '#ffb040', .8) for q in (6, 16, 26)]; v.vul(P((18, 0), (18, 15), (26, 24), (30, 17), (34, 21), (39, 12), (44, 14), (44, 0)), '#6c3828', 1.2); [v.vul(P((q, 3), (q, 10), (q + 1.6, 12), (q + 3.2, 10), (q + 3.2, 3)), '#ffb040', .8) for q in (21, 28, 35)]
    # 5. mondingsvuur van de tank, met daaronder een gevangen koe
    v.vul([(138, 262), (158, 262), (190, 420), (106, 420)], (0, 262, 0, 420, [(0, '#fff8d0'), (.4, '#ffc050'), (1, '#b84818')]), 0, .72)
    for q in range(-3, 4): v.lijn([(148 + q * 2.8, 268), (148 + q * 11, 418)], '#fff4c0', .7, dek=.55)
    # 6. schietschijf: generaal Reinaert
    v.vul(v.rond(143, 482, 69), INKT); v.vul(v.rond(143, 482, 67.5), (0, 415, 0, 550, [(0, '#788858'), (.5, '#48583a'), (1, '#1c2820')])); v.chroom(v.rond(143, 482, 66), 1.8, True)
    klink(v, *[(143 + math.cos(math.radians(i * 15 + 7.5)) * 61, 482 + math.sin(math.radians(i * 15 + 7.5)) * 61) for i in range(24) if not (30 < i * 15 + 7.5 < 150 or 205 < i * 15 + 7.5 < 335)])
    v.vul(v.rond(143, 482, 36), INKT); v.vul(v.rond(143, 482, 34.5), (0, 448, 0, 516, [(0, '#ffe890'), (1, '#f0a038')])); v.vul(v.rond(143, 482, 29), '#c42420', 1); v.vul(v.rond(143, 482, 23), '#ffe8a8', 1); [v.lijn([(143 + a_ * 22, 482 + b_ * 22), (143 + a_ * 34, 482 + b_ * 34)], INKT, 2) for a_, b_ in ((1, 0), (-1, 0), (0, 1), (0, -1))]; v.chroom(v.rond(143, 482, 35), 1.8, True)
    vos(v, 143, 482, 1.08); v.boogzeg(143, 482, 57.5, -90, 'BEVRIJD DE KOEIEN VAN', GOUD)
    for i in range(6): q = math.radians(-150 + i * 24); v.vul(v.rond(143 + math.cos(q) * 46, 482 + math.sin(q) * 46, 9.2), INKT); v.chroom(v.rond(143 + math.cos(q) * 46, 482 + math.sin(q) * 46, 8.8), 1.1, True)
    v.lijn(boogp(143, 482, 47, 148, 32, 30), INKT, 17); v.lijn(boogp(143, 482, 47, 148, 32, 30), '#3c1c14', 14.5)
    for l in G['LAMPEN']:
        if l[0].startswith('maal'): v.lijn(v.rond(l[1], l[2], 9.6), INKT, 3, True); v.lijn(v.rond(l[1], l[2], 9.6), GOUD, 1.6, True)
    v.boogzeg(143, 482, 50.5, 90, 'BONUS', CREME, onder=True)
    # 7. Henny tegen het vossenleger
    c.save(); v.pad([(0, 300), (300, 300), (300, 454), (212, 454)] + boogp(143, 482, 70, -18, -162, 30) + [(74, 454), (0, 454)]); c.clip()
    v.ster(76, 408, 46, 27, 13, '#ffd048', .1, 1.4); v.ster(76, 408, 36, 22, 13, '#fff0a8', .3); v.ster(214, 408, 44, 26, 13, '#d83c20', .1, 1.4); v.ster(214, 408, 35, 21, 13, '#f88030', .3); henny(v, 75, 417, .98); vlam(v, 118, 411, .85); soldaat(v, 217, 416, .95); vlam(v, 183, 423, .7); c.restore()
    koe(v, 151, 397, .74, 8); helm(v, 134, 384.5, .78)
    # 8. letterbanen bovenin
    staal(v, glad([(97, 104), (98, 58), (106, 47), (148, 41), (190, 47), (198, 58), (199, 104), (188, 118), (148, 115), (108, 118)], True)); klink(v, (103, 56), (193, 56), (103, 110), (193, 110), (133, 47.5), (163, 47.5))
    for i, (x, y) in enumerate(((118, 106), (148, 103), (178, 106))):
        v.paneel(v.vak(x - 10.4, 50, x + 10.4, 95, 3)); strepen(v, v.vak(x - 9, 51.6, x + 9, 58, 1), 6); v.vul(v.vak(x - 5.4, 62, x + 5.4, 92, 3), INKT); patroon(v, x, 78, -math.pi / 2, 1.65); v.chroom(v.rond(x, y, 9), 1.2, True)
    v.boogzeg(154, 150, 121, -93, 'B-A-M MAAKT DE BONUS HOGER', GOUD)
    # 9. zeemijnen
    for x, y, _ in G['BUMPER']: mijn(v, x, y)
    v.zeg(147, 157, '1500', GOUD)
    # 10. panelen bij de hellingen, de letters K-O-E en de gaten
    def draai(p, x, y, h): h = math.radians(h); return [(x + (q - x) * math.cos(h) - (w - y) * math.sin(h), y + (q - x) * math.sin(h) + (w - y) * math.cos(h)) for q, w in p]
    for x, y, hk in ((82.5, 333, -8), (210.5, 351, 8)):
        strepen(v, draai(v.vak(x - 13.5, y - 26, x + 13.5, y + 25, 4), x, y, hk), 9); v.chroom(draai(v.vak(x - 13.5, y - 26, x + 13.5, y + 25, 4), x, y, hk), 1.4, True); v.paneel(draai(v.vak(x - 9, y - 21.5, x + 9, y + 20.5, 3), x, y, hk), INKT, .9)
    v.zeg(87, 364, '25.000', GOUD); v.zeg(207, 382, '25.000', GOUD)
    v.paneel(v.vak(117.5, 303, 178.5, 325, 5)); klink(v, (121, 306.5), (175, 306.5), (121, 321.5), (175, 321.5))
    for x, y, t, u in ((145, 341, 'DORSER', '100.000'), (148, 363, 'SUPER', '500.000')): v.zeg(x - 23, y, t, CREME); v.zeg(174, y, u, GOUD)
    for x in (107, 189): v.vul(v.rond(x, 312, 8.6), INKT); v.chroom(v.rond(x, 312, 8), 1.1, True)
    v.zeg(109, 329, 'BUNKER', CREME); v.zeg(189, 329, 'HOK', GOUD)
    # 11. zijkanten: kabouters, kippen, omloop
    for x, z, t, tx in ((34, 1, 'VOSSEN', 55), (252, -1, 'KIPPENKOORTS', 239)): staal(v, v.vak(x - 7, 334, x + 7, 396, 3), True); [v.vul(v.rond(x, q, 6), INKT) for q in (345, 365, 385)]; v.zeg(tx, 366, t, CREME, 7.5, INKT, -90 * z)
    for x0, x1, m in ((11, 41, 26), (251, 275, 263)):
        staal(v, [(x0, 170), (x1, 170), (x1, 262), (x1 + (4 if m < 143 else 0), 306), (x0 - (0 if m < 143 else 4), 306), (x0, 262)], True); [v.vul([(m - 9, y + 8), (m, y), (m + 9, y + 8), (m + 9, y + 13), (m, y + 5), (m - 9, y + 13)], GOUD, 1) for y in range(182, 280, 18)]; v.vul(v.rond(m + (1 if m < 143 else 0), 292, 10), INKT); v.chroom(v.rond(m + (1 if m < 143 else 0), 292, 9.4), 1.1, True)
    # 12. onderste banen, met bommen in de hoeken
    for z in (1, -1):
        Q = lambda *p: [(q if z > 0 else 286 - q, w) for q, w in p]; v.paneel(Q((12.5, 452), (29, 452), (29, 511), (12.5, 520))); staal(v, Q((35, 452), (51, 452), (51, 500), (62, 507), (72, 526), (35, 505)), True)
        for m in (20.7, 43): x = Q((m, 0))[0][0]; v.vul(v.vak(x - 4, 462, x + 4, 490, 2), INKT); patroon(v, x, 477, -math.pi / 2, 1.3); v.zeg(x, 456.5, '1000', CREME)
        v.vul(Q((10, 526), (30, 515), (80, 546), (92, 566), (112, 612), (112, 640), (10, 640)), GOUD, 1.4); strepen(v, Q((10, 526), (30, 515), (80, 546), (92, 566), (112, 612), (112, 640), (10, 640)), 13); v.vul(Q((10, 542), (30, 529), (68, 552), (80, 578), (92, 616), (92, 640), (10, 640)), (0, 529, 0, 640, [(0, '#5c6838'), (1, '#1c2418')]), 1.2); v.chroom(Q((10, 526), (30, 515), (80, 546), (92, 566), (112, 612), (112, 640)), 1.6); v.chroom(Q((10, 542), (30, 529), (68, 552), (80, 578), (92, 616), (92, 640)), 1.6); wolk(v, *Q((36, 588))[0], 20, True, 30 + z); raket(v, *Q((52, 574))[0], -62 if z > 0 else -118, .95); klink(v, *Q((16, 547), (30, 537), (62, 556), (75, 584), (84, 610)))
    # 13. nog eens
    for z in (1, -1):
        for i in range(4): patroon(v, 143 + z * (31 + i * 5.4), 566, -math.pi / 2, .95)
    v.paneel(v.vak(119, 557.5, 167, 574.5, 4), '#3c1c14', 1.3); wolk(v, 143, 622, 21, True, 41); v.ster(143, 600, 8, 3.4, 5, GOUD, -math.pi / 2, 1.2)
    # 14. hoeken buiten de rand: raketten door de rook
    c.save(); c.new_path(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.rectangle(0, 0, 300, 150); c.new_sub_path(); [c.line_to(*q) for q in boogp(154, 150, 146, 180, 360, 60)]; c.close_path(); c.clip(); c.set_fill_rule(cairo.FILL_RULE_WINDING); c.rectangle(0, 0, 300, 160); v.kleur((0, 0, 0, 150, [(0, '#d8602c'), (.5, '#8c2c20'), (1, '#2c3428')])); c.fill()
    for z in (1, -1):
        Q = lambda *p: [(q if z > 0 else 300 - q, w) for q, w in p]; wolk(v, *Q((2, 78))[0], 20, False, 51 + z); wolk(v, *Q((92, 1))[0], 15, False, 55 + z); wolk(v, *Q((8, 50))[0], 15, True, 61 + z); wolk(v, *Q((60, 4))[0], 13, True, 65 + z); raket(v, *Q((32, 24))[0], -40 if z > 0 else -140, .95)
    c.restore(); a, _ = v.uit(); im = v.letters(Image.fromarray(a.clip(0, 255).astype('uint8'))); return np.array(im, np.float32), im
