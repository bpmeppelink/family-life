# Portret van Sabine, zelf verzonnen gezicht. Eerst groot en glad geschilderd, daarna verkleind naar getrapte pixels zoals de andere portretten.
# Gebruik: python3 scripts/sabine.py [uitvoer]. Het startscherm haalt hier met figuur() Sabine zonder kamer erachter op.
import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
K = 5; W, H = 183, 214; BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
img = Image.new('RGB', (W * K, H * K), hx('#d8b48c'))
def glad(p, dicht=True, n=10): # vloeiende lijn door de punten
    p = [tuple(map(float, q)) for q in p]; m = len(p); out = []
    for i in range(m if dicht else m - 1):
        a, b, c, d = (p[(i + k) % m] if dicht else p[min(max(i + k, 0), m - 1)] for k in (-1, 0, 1, 2))
        for s in range(n): t = s / n; out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out if dicht else out + [p[-1]]
S = lambda p: [(x * K, y * K) for x, y in p]
def masker(p, zacht=0, gl=True):
    m = Image.new('L', img.size); ImageDraw.Draw(m).polygon(S(glad(p) if gl else p), fill=255); return m.filter(ImageFilter.GaussianBlur(zacht * K)) if zacht else m
def en(a, b): return Image.fromarray((np.asarray(a, float) * np.asarray(b, float) / 255).astype('uint8'))
def verf(m, kleur, k=1.): img.paste(hx(kleur), (0, 0), Image.fromarray((np.asarray(m) * k).astype('uint8')))
def vlek(x, y, rx, ry, kleur, k, zacht, binnen=None): m = Image.new('L', img.size); ImageDraw.Draw(m).ellipse([(x - rx) * K, (y - ry) * K, (x + rx) * K, (y + ry) * K], fill=255); m = m.filter(ImageFilter.GaussianBlur(zacht * K)); verf(en(m, binnen) if binnen else m, kleur, k)
def streek(p, kleur, b0, b1=None, k=1., binnen=None, zacht=0): # penseelstreek die van dik naar dun loopt
    q = glad(p, False, 14); m = Image.new('L', img.size); g = ImageDraw.Draw(m); b1 = b0 if b1 is None else b1
    for i, (x, y) in enumerate(q): t = i / (len(q) - 1); r = (b0 + (b1 - b0) * t) / 2 * K; g.ellipse([x * K - r, y * K - r, x * K + r, y * K + r], fill=255)
    if zacht: m = m.filter(ImageFilter.GaussianBlur(zacht * K))
    verf(en(m, binnen) if binnen else m, kleur, k)
R = np.random.default_rng(7); LIJN = '#3a1a1c'
# ---- kamer: muur, raam met avondlicht, lamp en plant ----
verf(masker([(0, 0), (183, 0), (183, 214), (0, 214)], 0, False), '#7ca49c'); vlek(30, 40, 90, 80, '#a8c8b4', .8, 26); vlek(178, 190, 70, 90, '#4c7478', .8, 26)
B = lambda x, y, w, h, c, k=1.: verf(masker([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], 0, False), c, k)
B(-2, 8, 46, 92, '#4c2c28'); B(-2, 10, 44, 88, '#f4e4cc'); B(-2, 13, 40, 82, '#8cc8e8'); B(-2, 13, 40, 34, '#6cb4e4'); vlek(14, 34, 18, 6, '#ffffff', .9, 2); vlek(26, 40, 14, 4, '#f0f8ff', .9, 2); vlek(8, 90, 26, 22, '#5c9c50', 1, 1.5); vlek(32, 94, 16, 16, '#48843c', 1, 1.5); vlek(4, 82, 12, 8, '#8cc060', .9, 2); B(38, 13, 2, 82, '#c8ac90'); B(17, 13, 3, 82, '#f4e4cc'); B(-2, 52, 40, 3, '#f4e4cc'); B(-2, 98, 50, 5, '#fff4dc'); B(-2, 103, 50, 2, '#7c5444')
B(140, 74, 46, 5, '#8c5430'); B(140, 74, 46, 1.4, '#d89858'); B(140, 79, 46, 2, '#3c2420')
for x, w, h, c in [(143, 7, 32, '#b84038'), (150, 5, 28, '#e0a840'), (155, 8, 35, '#3c5c8c'), (163, 6, 30, '#e8dcc0'), (169, 7, 33, '#6c3c5c'), (176, 7, 27, '#488058')]: B(x, 74 - h, w, h, '#30201c'); B(x + .8, 75 - h, w - 1.6, h - 1, c); B(x + .8, 75 - h, 1.4, h - 1, '#fff0d0', .5); B(x + .8, 82 - h, w - 1.6, 1.4, '#ffe8a8', .8)
LOS = __name__ != '__main__'
if LOS: verf(masker([(-5, -5), (190, -5), (190, 220), (-5, 220)], 0, False), '#ff00ff')
# ---- haar achter het gezicht ----
HD, HM, HL, HG = '#3c1c18', '#6c3820', '#a8642c', '#e8a854'
achter = [(94, 23), (68, 26), (50, 42), (43, 64), (43, 82), (36, 97), (37, 111), (28, 126), (30, 141), (23, 154), (29, 168), (40, 176), (60, 176), (92, 160), (124, 176), (144, 177), (155, 168), (161, 153), (153, 140), (155, 125), (147, 111), (149, 97), (142, 82), (142, 62), (135, 42), (119, 27)]
verf(masker(achter), LIJN); A2 = masker([(92 + (x - 92) * .975, 100 + (y - 100) * .982) for x, y in achter]); verf(A2, HD)
for i in range(150): # lange golvende lokken aan weerszijden
    s = 1 if i % 2 else -1; u = R.random(); x0 = 92 + s * (30 + u * 19); sl = 3 + R.random() * 4; ph = 1.2 + R.random() * .5; y0 = 56 + R.random() * 30; y1 = 140 + R.random() * 28
    p = [(x0 + s * (y - 60) * .05 * (1 + u) + math.sin((y - 60) / 14 + ph) * sl * .8, y) for y in np.linspace(y0, y1, 8)]; l = (1 - abs(u - .55) * 1.6) + (.25 if s < 0 else -.1) + (R.random() - .5) * .5; streek(p, HG if l > 1.08 else HL if l > .62 else HM, 2.6 if l < .9 else 1.5, .6, .85, A2)
# ---- hals en trui ----
hals = [(76, 132), (76, 156), (68, 172), (92, 184), (116, 172), (108, 156), (108, 132)]; HU, HUL, HUD, HUS = '#f0b48c', '#fcd4ac', '#d88c68', '#b0604c'
verf(masker([(75, 130), (75, 156), (66, 174), (92, 186), (118, 174), (109, 156), (109, 130)]), LIJN); n = masker(hals); verf(n, HUD); vlek(86, 168, 12, 14, HU, .9, 3, n); vlek(94, 146, 22, 10, HUS, .85, 3, n)
trui = [(4, 222), (12, 194), (34, 180), (66, 172), (92, 176), (118, 172), (150, 180), (171, 194), (180, 222)]; verf(masker([(92 + (x - 92) * 1.02, y - 1.6) for x, y in trui]), LIJN); T = masker(trui); verf(T, '#2c7878'); vlek(48, 192, 34, 18, '#48a094', .9, 7, T); vlek(150, 208, 28, 22, '#184c58', .9, 8, T); vlek(92, 206, 14, 22, '#1f6068', .5, 8, T)
for y in range(176, 222, 6): # kabels in het breiwerk
    for x in range(8, 180, 9): b = y + abs(x - 92) * .16; streek([(x, b), (x + 3, b + 3)], '#6cc0ac' if x < 100 else '#3c8c88', 1.5, .8, .75, T); streek([(x + 7, b), (x + 4, b + 3)], '#184c58', 1.4, .8, .8, T)
kraag = [(66, 164), (70, 158), (92, 167), (114, 158), (118, 164), (120, 178), (92, 188), (64, 178)]; verf(masker([(92 + (x - 92) * 1.05, 172 + (y - 172) * 1.1) for x, y in kraag]), LIJN); C = masker(kraag); verf(C, '#348884'); vlek(76, 172, 12, 9, '#5cb4a4', .9, 3, C); vlek(114, 176, 9, 9, '#1c5860', .8, 3, C)
for x in range(66, 120, 4): t = (x - 92) / 27; b = (1 - t * t) * 8; streek([(x, 159 + b), (x + t * 1.5, 180 + b * .9)], '#174850', 1.1, 1, .8, C); streek([(x + 1.6, 160 + b), (x + 1.6 + t * 1.5, 179 + b * .9)], '#7ccab4' if x < 96 else '#4c9c94', .9, .9, .6, C)
# ---- gezicht ----
kop = [(92, 44), (74, 47), (63, 62), (60, 84), (61, 102), (63.5, 120), (72, 137), (83, 146.5), (92, 149), (101, 146.5), (112, 137), (120.5, 120), (123, 102), (124, 84), (121, 62), (110, 47)]
verf(masker([(92 + (x - 92) * 1.035, 97 + (y - 97) * 1.022) for x, y in kop]), LIJN); F = masker(kop); verf(F, HU)
vlek(82, 84, 15, 8, HUL, .6, 4, F); vlek(118, 104, 10, 42, HUD, .75, 5, F); vlek(125, 110, 6, 40, HUS, .55, 3, F); vlek(63, 118, 5, 26, HUD, .4, 4, F); vlek(92, 149, 20, 5, HUD, .75, 3, F); vlek(90, 141, 7, 4, HUL, .7, 2.5, F)
vlek(75, 113, 9, 6, '#ec9070', .55, 4, F); vlek(110, 113, 8, 6, '#d87c60', .5, 4, F); vlek(75, 108, 6, 3, HUL, .75, 2.5, F); vlek(107, 107, 5, 3, HUL, .45, 2.5, F); vlek(92, 66, 34, 12, HUS, .7, 3, F); vlek(120, 92, 11, 50, HUS, .4, 5, F); vlek(62, 92, 5, 40, HUS, .45, 3, F)
# neus
streek([(97, 92), (98, 103), (99, 111)], HUD, 3, 4, .55, F, 1.4); streek([(90, 92), (90, 104), (90.5, 111)], HUL, 2.6, 3.6, .8, F, 1.2); vlek(91, 113, 4, 3, '#ffe0c0', .75, 1.2, F); streek([(85, 115), (86, 118), (89, 117.6)], '#b46450', 1.2, .8, .9); streek([(99, 115), (98.4, 118), (95.6, 117.8)], '#a85444', 1.3, .8, .95); streek([(88, 118), (92, 119.4), (96, 118.2)], '#a85444', .8, .8, .75); vlek(92, 121, 7, 1.6, HUD, .6, 1.2, F)
# ogen
def oog(x, s, wenk): # s = -1 links, 1 rechts
    y = 97.6; w = masker([(x - 8, y + 1 - s * .4), (x - 4.5, y - 3.8), (x + .5, y - 4.9), (x + 5, y - 3.7), (x + 8, y + .4 + s * .4 - .6), (x + 4.4, y + 2.2), (x, y + 2.8), (x - 5, y + 2.2)])
    vlek(x, y - 6, 9.5, 4, HUD, .6, 1.6, F); vlek(x, y + 6.5, 8, 2.2, HUD, .4, 1.4, F); verf(w, '#fff8ee'); vlek(x, y - 3.6, 9, 2.6, '#b89890', .85, .8, w)
    ix = x + .6; vlek(ix, y - .7, 4.9, 4.9, '#1c3840', 1, .15, w); vlek(ix, y - .5, 4.1, 4.1, '#3c7c80', 1, .2, w); vlek(ix - .3, y + 1.2, 2.3, 1.5, '#84c8b4', .9, .6, w); vlek(ix, y - .7, 1.9, 2, '#101820', 1, .15, w); vlek(ix - 1.7, y - 2.4, 1.15, 1.15, '#ffffff', 1, .1); vlek(ix + 1.8, y + 1.2, .6, .6, '#ffffff', .9, .1)
    streek([(x - 8.4 - (s < 0) * .8, y + 1 - (s < 0) * 1.6), (x - 4.6, y - 4.1), (x + .4, y - 5.3), (x + 5, y - 4), (x + 8.4 + (s > 0) * .8, y + .6 - (s > 0) * 1.6)], '#2c1218', 1.7 if s < 0 else 1.1, 1.1 if s < 0 else 1.7); streek([(x - 7, y - 6), (x, y - 7.8), (x + 7, y - 6)], HUS, .8, .7, .8); streek([(x - 6, y + 2.6), (x, y + 3.5), (x + 6, y + 2.2)], '#b06850', .7, .6, .8)
    for a in (0, 1.8, 3.6): X = x + s * (8.4 - a * 1.2); streek([(X, y - 1.4 - a * .7), (X + s * 2.2, y - 3.6 - a * .7)], '#2c1218', .9, .4)
    b = y - 12.6 - wenk; streek([(x - s * 7.4, b + 1), (x - s * 2, b - .6), (x + s * 4, b - 1), (x + s * 10, b + 2.8)], '#5c2c1c', 3.4, 1.4); streek([(x - s * 6.4, b + .2), (x - s * 1, b - 1.4), (x + s * 4, b - 1.8)], '#8c5030', .8, .6, .9)
oog(76.5, -1, 0); oog(107, 1, 1.2)
# mond: een warme, gesloten glimlach, rechts een beetje hoger
boven = [(79, 127.6), (85, 126.4), (90, 125), (92.6, 126), (95.4, 124.8), (100, 125.8), (106.4, 126.2), (100, 129.6), (92.6, 131), (84.5, 130.2)]; onder = [(79, 128.4), (85.5, 130.4), (92.6, 131.2), (100, 130), (106.6, 127), (101.6, 133.4), (93.4, 136.4), (85, 134.4)]
verf(masker(boven), '#b84c4c'); O = masker(onder); verf(O, '#d86c64'); vlek(91, 132, 7, 1.6, '#f8a898', .85, .8, O); streek([(78.4, 127), (84.6, 129.9), (92.6, 131), (100.4, 129.8), (107, 125.8)], '#6c2028', 1.1, .9); streek([(77, 125.2), (77.2, 128.4)], '#b46450', 1, .6, .9); streek([(108.4, 123.8), (108.6, 127.2)], '#a85444', 1.1, .6, .9)
streek([(73, 119), (72, 125), (74, 130)], HUD, 1, .6, .7, F, .4); streek([(113, 118), (114, 124), (112, 129)], HUS, 1, .6, .55, F, .4); vlek(93, 142, 8, 1.4, HUS, .45, 1, F)
for x, y in [(70, 108), (74, 111), (79, 109), (84, 111), (72, 115), (100, 111), (104, 109), (109, 112), (113, 109), (106, 115), (88, 107), (95, 108)]: vlek(x, y, .62, .62, '#c88058', .6, .1, F)
# ---- haar voor: scheiding rechts van het midden, pony opzij gestreken ----
golf = lambda l: [(x + math.sin(y / 8.5) * (1.8 if y > 84 else 0), y) for x, y in l]
L = golf([(103, 25), (82, 24), (61, 33), (48, 54), (43, 80), (38, 104), (33, 126), (32, 148), (42, 166), (57, 164), (54, 144), (59, 124), (57, 102), (60, 84), (68, 76), (83, 66), (100, 52)]); Q = golf([(101, 26), (118, 28), (133, 41), (141, 64), (145, 88), (147, 110), (153, 130), (153, 150), (143, 167), (128, 164), (132, 144), (126, 124), (128, 104), (126, 86), (122, 78), (114, 65), (101, 52)])
for p, s in ((Q, 1), (L, -1)):
    c = (sum(a for a, _ in p) / len(p), sum(b for _, b in p) / len(p)); verf(masker([(c[0] + (x - c[0]) * 1.045, c[1] + (y - c[1]) * 1.022) for x, y in p]), LIJN); m = masker(p); verf(m, HM); h = len(p) // 2
    buiten, binnen = p[:9], [p[0]] + p[:8:-1]
    for i in range(190): # lokken volgen de vorm van buiten naar binnen
        u = R.random(); q = [(a[0] * (1 - u) + b[0] * u + (R.random() - .5) * 1.2, a[1] * (1 - u) + b[1] * u) for a, b in zip(buiten, binnen)]; a, b = sorted(R.random(2) * 7.4); a, b = int(a), min(8, int(b) + 2); glans = math.exp(-((u - .42) / .22) ** 2) * (1 if s < 0 else .55) + (R.random() - .5) * .55; kl = HG if glans > .92 else HL if glans > .42 else HD if glans < -.08 else HM; streek(q[a:b + 1], kl, 1.7 if kl != HG else 1.2, .5, .85, m)
    streek(binnen, LIJN, .7, 1.1, .9); streek([(x + s * 1.4, y - .5) for x, y in binnen[1:]], HL, .6, .9, .7, m)
for p in ([(100, 30), (88, 40), (74, 52), (64, 66)], [(98, 28), (78, 36), (62, 50), (54, 72)], [(104, 30), (118, 42), (128, 62)]): streek(p, HG, .5, 1.5, .8); 
for p in ([(103, 27), (102, 38), (101, 52)],): streek(p, HD, 1.6, 1.2)
for p in ([(58, 34), (49, 45), (44, 58)], [(134, 40), (142, 54), (146, 66)], [(37, 120), (30, 134), (31, 146)], [(149, 122), (154, 136), (152, 150)]): streek(p, HM, 1.2, .5) # losse haren
for z in (-1, 1): # golvende lokken die spits uitlopen op de schouders
    for x0, y0, x1, y1, br, zw in [(47, 74, 27, 168, 9, 4), (57, 84, 57, 172, 9, -3), (45, 92, 35, 176, 10, 4), (54, 100, 46, 180, 10, -4), (60, 112, 63, 168, 7, 3), (42, 108, 22, 160, 6, 3)]:
        pt = lambda t, u=0: (92 + z * (92 - (x0 + (x1 - x0) * t ** 1.3 + math.sin(t * 6.6 + x0) * zw + u)), y0 + (y1 - y0) * t); lok = lambda u, k, b, o=.95: (streek([pt(t, u) for t in np.linspace(0, .62, 6)], k, b * .12, b, o), streek([pt(t, u * (1 - max(0, t - .62) * 2.4)) for t in np.linspace(.62, 1, 5)], k, b, b * .06, o))
        li = z < 0; lok(0, LIJN, br + 1.3, .75); lok(0, HM, br); lok(br * .27, HD, br * .34, .8); lok(-br * .2, HL, br * (.42 if li else .26), .9); li and lok(-br * .24, HG, br * .15, .95); lok(br * .06, HL, br * .12, .7)
streek([(99, 50), (84, 65), (70, 79), (63, 95), (65, 106)], LIJN, 2.6, .8, .8); streek([(99, 49), (84, 64), (70, 78), (62.6, 95), (64.4, 105)], HL, 1.9, .5); streek([(103, 50), (114, 64), (123, 82), (124, 100)], HM, 2.2, .5)
# oorbelletje en verf klaar: kleine draai, verkleinen en in trappen zetten
for x, y in ((61, 131), (126, 129)): vlek(x, y, 2.2, 2.2, '#7c4c14', 1, .1); vlek(x - .3, y - .3, 1.5, 1.5, '#ffd860', 1, .1); vlek(x - .8, y - .8, .6, .6, '#fffbe0', 1, .1)
w, h = 157, 184 # net zo groot van korrel als de andere portretten
kl = img.resize((w, h), Image.BOX); a = np.asarray(kl, float); a = ((a - 128) * 1.1 + 130).clip(0, 255).astype('uint8'); kl = Image.fromarray(a); gez = (48, 34, 111, 131); g = kl.crop(gez).quantize(30, Image.MEDIANCUT, kmeans=4, dither=Image.NONE).convert('RGB'); lip = kl.crop((60, 104, 98, 120)).quantize(20, Image.MEDIANCUT, kmeans=3, dither=Image.NONE).convert('RGB'); kl = kl.quantize(80, Image.MEDIANCUT, dither=Image.NONE).convert('RGB'); kl.paste(g, gez[:2]); kl.paste(lip, (60, 104))
if __name__ == '__main__': kl.resize((366, 429), Image.NEAREST).save(sys.argv[1] if len(sys.argv) > 1 else 'src/images/sabine.webp', quality=95)
def figuur(b): # uitgeknipt, b pixels breed; geeft kleuren en dekking
    a = np.asarray(img, float); weg = (a[..., 0] > 200) & (a[..., 2] > 200) & (a[..., 1] < 90); q = np.dstack([a, np.where(weg, 0, 255)]).astype('uint8'); return Image.fromarray(q).convert('RGBa').resize((b, round(b * H / W)), Image.BOX).convert('RGBA')
