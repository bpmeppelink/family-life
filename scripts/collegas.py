# Portretten van de collega's voor de mailtjes: de baas, Henk en Ans, elk gewoon, blij en boos. Zelf verzonnen gezichten.
# Eerst groot en glad geschilderd, daarna verkleind naar getrapte pixels zoals de andere portretten. Gebruik: python3 scripts/collegas.py [wie]
import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
K = 5; W, H = 183, 214; LIJN = '#2c141c'
hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) if isinstance(c, str) else c
def glad(p, dicht=True, n=10): # vloeiende lijn door de punten
    p = [tuple(map(float, q)) for q in p]; m = len(p); out = []
    for i in range(m if dicht else m - 1):
        a, b, c, d = (p[(i + k) % m] if dicht else p[min(max(i + k, 0), m - 1)] for k in (-1, 0, 1, 2))
        for s in range(n): t = s / n; out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out if dicht else out + [p[-1]]
spiegel = lambda p, x=92: list(p) + [(2 * x - a, b) for a, b in reversed(p)] # linkerhelft gegeven, rechts vanzelf
class Schilderij:
    def __init__(s): s.a = np.zeros((H * K, W * K, 3)); s.r = np.random.default_rng(4)
    def _leg(s, m, x0, y0, kleur, k=1., binnen=None): # m = uitsnede van het masker (0..1)
        h, w = m.shape; m = m * k
        if binnen is not None: m = m * binnen[y0:y0 + h, x0:x0 + w]
        z = s.a[y0:y0 + h, x0:x0 + w]; z += (hx(kleur) - z) * m[..., None]
    def _teken(s, doos, zacht, teken): # klein doekje om de vorm heen, dat scheelt veel rekenwerk
        r = zacht * 3 + 1; x0, y0 = max(0, int((doos[0] - r) * K)), max(0, int((doos[1] - r) * K)); x1, y1 = min(W * K, int((doos[2] + r) * K) + 1), min(H * K, int((doos[3] + r) * K) + 1)
        if x1 <= x0 or y1 <= y0: return None
        i = Image.new('L', (x1 - x0, y1 - y0)); teken(ImageDraw.Draw(i), x0, y0); i = i.filter(ImageFilter.GaussianBlur(zacht * K)) if zacht else i; return np.asarray(i, float) / 255, x0, y0
    def masker(s, p, gl=True): i = Image.new('L', (W * K, H * K)); ImageDraw.Draw(i).polygon([(x * K, y * K) for x, y in (glad(p) if gl else p)], fill=255); return np.asarray(i, float) / 255
    def vlek(s, x, y, rx, ry, kleur, k=1., zacht=1., binnen=None):
        q = s._teken((x - rx, y - ry, x + rx, y + ry), zacht, lambda g, a, b: g.ellipse([(x - rx) * K - a, (y - ry) * K - b, (x + rx) * K - a, (y + ry) * K - b], fill=255)); q and s._leg(*q, kleur, k, binnen)
    def vak(s, x, y, w, h, kleur, k=1., binnen=None): x0, y0, x1, y1 = (max(0, round(v * K)) for v in (x, y, x + w, y + h)); m = np.ones(s.a[y0:y1, x0:x1].shape[:2]); s._leg(m, x0, y0, kleur, k, binnen)
    def vlak(s, p, kleur, k=1., binnen=None, zacht=0, gl=True):
        P = glad(p) if gl else p; X, Y = zip(*P); q = s._teken((min(X), min(Y), max(X), max(Y)), zacht, lambda g, a, b: g.polygon([(x * K - a, y * K - b) for x, y in P], fill=255)); q and s._leg(*q, kleur, k, binnen)
    def streek(s, p, kleur, b0, b1=None, k=1., binnen=None, zacht=0): # penseelstreek die van dik naar dun loopt
        q = glad(p, False, 14); b1 = b0 if b1 is None else b1; X, Y = zip(*q); r = max(b0, b1)
        def t_(g, a, b):
            for i, (x, y) in enumerate(q): z = (b0 + (b1 - b0) * i / (len(q) - 1)) / 2 * K; g.ellipse([x * K - z - a, y * K - z - b, x * K + z - a, y * K + z - b], fill=255)
        q2 = s._teken((min(X) - r, min(Y) - r, max(X) + r, max(Y) + r), zacht, t_); q2 and s._leg(*q2, kleur, k, binnen)
    def vorm(s, p, tinten, dik=4., licht=.52, kracht=.5, lijn=1.5, gl=True): # rond vlak met licht van linksboven en een donkere rand; geeft het masker
        P = glad(p) if gl else p; m = s.masker(p, gl)
        if lijn: q = P + P[:2]; s.streek_hard(q, LIJN, lijn * 2)
        f = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(dik * K)), float) / 255; gy, gx = np.gradient(f); L = np.clip((gx * .7 + gy) * dik * K * 1.5, -1, 1) * kracht + licht
        t = np.array([hx(c) for c in tinten]); u = np.clip(L, 0, 1) * (len(t) - 1); i = np.minimum(u.astype(int), len(t) - 2); c = t[i] + (t[i + 1] - t[i]) * (u - i)[..., None]; s.a += (c - s.a) * m[..., None]; return m
    def streek_hard(s, q, kleur, b): X, Y = zip(*q); r = s._teken((min(X) - b, min(Y) - b, max(X) + b, max(Y) + b), 0, lambda g, a, c: g.line([(x * K - a, y * K - c) for x, y in q], fill=255, width=round(b * K), joint='curve')); r and s._leg(*r, kleur)
    def klaar(s, naam, F=None): # F = gezicht: krijgt eigen kleuren, anders worden de ogen vaag
        w, h = 157, 184; kl = Image.fromarray(s.a.clip(0, 255).astype('uint8')).resize((w, h), Image.BOX); a = ((np.asarray(kl, float) - 128) * 1.1 + 131).clip(0, 255); b = np.tile(np.array([[0, 2], [3, 1]]) / 4 - .375, (h // 2, w // 2 + 1))[:h, :w]; kl = Image.fromarray((a + b[..., None] * 7).clip(0, 255).astype('uint8'))
        gez = (45, 46, 113, 131); g = kl.crop(gez).quantize(40, Image.MEDIANCUT, kmeans=4, dither=Image.NONE).convert('RGB'); kl = kl.quantize(84, Image.MEDIANCUT, kmeans=2, dither=Image.NONE).convert('RGB'); F is not None and kl.paste(g, gez[:2], Image.fromarray((F * 255).astype('uint8')).resize((w, h), Image.BOX).crop(gez).point(lambda v: 255 * (v > 200))); kl.save(f'src/images/collega/{naam}.webp', lossless=True, method=6)
HUID = {'baas': ['#7c3830', '#b0604a', '#d88e6c', '#f0b088', '#ffd4b0'], 'henk': ['#743424', '#a85c3c', '#d08a5c', '#e8ac7c', '#fcd0a0'], 'ans': ['#8c443c', '#c07058', '#e8a484', '#f8c4a0', '#ffe0c4']}

def oog(s, x, y, zij, iris, hu, stem, wimper=False, z=1.): # zij = -1 links, 1 rechts
    open_ = {'gewoon': 1., 'blij': .74, 'boos': .8}[stem]; t, o = 4.7 * open_ * z, (2.8 if stem != 'blij' else 1.4) * z
    p = [(x - 8 * z, y + 1 - zij * .4), (x - 4.5 * z, y - t * .8), (x + .4, y - t), (x + 5 * z, y - t * .78), (x + 8 * z, y + .4 + zij * .4), (x + 4.4 * z, y + o * .8), (x, y + o), (x - 5 * z, y + o * .8)]
    if stem == 'boos': p[1] = (p[1][0], p[1][1] + (1.6 if zij > 0 else 0)); p[3] = (p[3][0], p[3][1] + (1.6 if zij < 0 else 0))
    s.vlek(x, y - 6, 10, 4.4, hu[1], .55, 1.8); s.vlek(x, y + 6.4, 8.4, 2.4, hu[1], .4, 1.4); w = s.masker(p); s._leg(w, 0, 0, '#fff8ee'); s.vlek(x, y - t + 1, 9, 2.4, '#a88c90', .8, .8, w)
    ix = x + .4; s.vlek(ix, y - .7, 4.7 * z, 4.7 * z, '#1c1820', 1, .15, w); s.vlek(ix, y - .4, 3.9 * z, 3.9 * z, iris[0], 1, .2, w); s.vlek(ix - .2, y + 1.3, 2.4, 1.6, iris[1], .9, .6, w); s.vlek(ix, y - .7, 1.9, 2, '#0c0c14', 1, .15, w); s.vlek(ix - 1.7, y - 2.2, 1.1, 1.1, '#ffffff', 1, .1); s.vlek(ix + 1.8, y + 1.1, .6, .6, '#ffffff', .8, .1)
    s.streek([(p[0][0] - .4, p[0][1]), p[1], p[2], p[3], (p[4][0] + .4, p[4][1])], LIJN, 1.5, 1.5); s.streek([(p[5][0], p[5][1]), (p[6][0], p[6][1] + .3), (p[7][0], p[7][1])], hu[0], .7, .7, .8); s.streek([(x - 7, y - t - 1.4), (x, y - t - 3), (x + 7, y - t - 1.4)], hu[1], .9, .7, .9)
    if wimper:
        for a in (0, 1.9, 3.8): X = x + zij * (8.2 - a * 1.2); s.streek([(X, y - t * .4 - a * .6), (X + zij * 2.6, y - t * .4 - 2.6 - a * .6)], LIJN, 1, .4)
def brauw(s, x, y, zij, c, dik, stem, scheef=0):
    d = {'gewoon': (0, 0), 'blij': (-2.6, -1.2), 'boos': (4.6, -2.4)}[stem]; b, u = y + d[0], y + d[1] + (0 if stem != 'boos' else 0) + scheef
    p = [(x - zij * 8, b + 1), (x - zij * 2, (b + u) / 2 - 1.6), (x + zij * 4, u - 1.8), (x + zij * 10.6, u + 2.2)]; s.streek(p, c[0], dik + .8, dik * .45); s.streek([(a, q - .4) for a, q in p], c[1], dik * .8, dik * .3)
    for i in range(9): t = i / 8; X = x + zij * (-8 + t * 17); Y = b + (u - b) * min(1, t * 1.3) - 1.4 * math.sin(t * 3); s.streek([(X, Y + dik * .3), (X + zij * 2.6, Y - dik * .42)], c[2], .7, .3, .8)
def neus(s, x, y, hu, br, F): # y = onderkant
    s.streek([(x + 4.4, y - 24), (x + 5, y - 12), (x + br * .8, y - 4)], hu[1], 2.4, 4, .6, F, 1.3); s.streek([(x - 1.6, y - 24), (x - 1.6, y - 12), (x - 1.4, y - 5)], hu[4], 2.6, 4, .75, F, 1.2)
    s.vlek(x, y - 3.4, br * .72, 4.6, hu[3], .8, 1.4, F); s.vlek(x - 1.8, y - 5, br * .32, 2, hu[4], 1, .8, F); [s.vlek(x + z * br * .74, y - 1.6, br * .34, 3, hu[2 if z < 0 else 1], .7, .9, F) for z in (-1, 1)]
    for z in (-1, 1): s.streek([(x + z * (br * .86), y - 5), (x + z * (br * 1.06), y - 1.4), (x + z * br * .72, y + .8)], hu[0], .8, 1.1, .9); s.streek([(x + z * br * .56, y + .2), (x + z * br * .26, y - .3)], '#4c1c1c', 1.6, .9, .9)
    s.streek([(x - br * .3, y + 1), (x, y + 1.8), (x + br * .3, y + 1)], hu[0], .9, .9, .8); s.vlek(x + 1, y + 4, br * .9, 2, hu[1], .6, 1.2, F)
def tanden(s, m, x0, x1, y0, y1): # witte rij in een open mond
    s.vlak([(x0, y0), (x1, y0), (x1 - 1, y1), (x0 + 1, y1)], '#fffaf0', 1, m, 0, False)
    for x in np.arange(x0 + 3, x1, 4.4): s.streek([(x, y0), (x, y1)], '#c8b4ac', .5, .5, .7, m)
def oren(s, y, hu, dx=37, z=1.):
    for k in (-1, 1): X = 92 + k * dx; m = s.vorm([(X - k * 4, y - 9 * z), (X + k * 2, y - 13 * z), (X + k * 6.4, y - 8 * z), (X + k * 5.6, y + 3), (X + k * 2, y + 12 * z), (X - k * 4, y + 9 * z)], hu, 2.4, .5 - k * .1); s.streek([(X + k * 3.6, y - 8 * z), (X, y - 6), (X + k * 2.6, y), (X, y + 6)], hu[0], 1.3, .8, .8)
def lok(s, p, tint, b, m=None): s.streek(p, tint[0], b * .4, b * .5, 1, m); s.streek(p, tint[1], b * .3, b * .1, 1, m)

# ---------- de baas ----------
def baas(st):
    s = Schilderij(); hu = HUID['baas'][:]; F = None
    if st == 'boos': hu = ['#7c2420', '#b44434', '#e07c60', '#f49c7c', '#ffc8a8']
    s.vak(0, 0, W, H, '#5c7890'); s.vlek(40, 30, 90, 70, '#8caabc', .7, 24); s.vlek(170, 190, 70, 90, '#34485c', .8, 24) # zijn kantoor: raam met torens en een grafiek die niet de goede kant op gaat
    s.vak(-2, 8, 54, 110, '#1c2434'); s.vak(-2, 10, 51, 106, '#c8d4dc'); s.vak(-2, 13, 47, 100, '#7cc0e8'); s.vak(-2, 13, 47, 40, '#5ca8dc'); s.vlek(20, 36, 18, 5, '#ffffff', .9, 2)
    for x, w, h, c in ((-2, 13, 66, '#4c6c94'), (12, 11, 48, '#64849c'), (24, 12, 74, '#3c5884'), (37, 9, 54, '#587ca0')):
        s.vak(x, 113 - h, w, h, c)
        for i in range(2, w - 2, 4):
            for j in range(4, h - 4, 6): s.vak(x + i, 113 - h + j, 2, 3, '#ffe49c' if (i * 7 + j) % 5 < 2 else '#a8d0e8')
    s.vak(22, 13, 2, 100, '#e8f0f4'); s.vak(-2, 113, 56, 5, '#f0f4f4'); s.vak(-2, 118, 56, 2, '#2c3c50')
    s.vak(136, 20, 50, 58, '#2c1c1c'); s.vak(138, 22, 48, 54, '#fffaf0'); [s.vak(138, y, 48, .8, '#c8d0d8') for y in (34, 46, 58)]; s.streek_hard([(141, 30), (150, 36), (156, 33), (164, 52), (171, 50), (184, 70)], '#d83038', 2.6); s.vlak([(186, 74), (176, 70), (184, 63)], '#d83038', gl=False)
    oren(s, 98, hu, 39)
    hals = [(70, 130), (68, 160), (60, 178), (92, 196), (124, 178), (116, 160), (114, 130)]; n = s.vorm(hals, hu, 5, .4); s.vlek(94, 153, 28, 9, hu[0], .7, 3, n)
    pak = ['#141c34', '#24304c', '#34446c', '#50648c', '#7c90b4']; T = s.vorm([(-4, 224), (6, 190), (34, 176), (62, 166), (92, 184), (122, 166), (150, 176), (177, 190), (188, 224)], pak, 7, .42)
    for x in range(-4, 190, 8): s.streek([(x, 160), (x + (x - 92) * .04, 220)], '#7c90b4', .6, .6, .45, T)
    h = s.vorm([(64, 163), (92, 190), (120, 163), (112, 224), (72, 224)], ['#98a4b8', '#ccd4e0', '#f0f4f8', '#ffffff'], 4, .7, gl=False); d = s.vorm([(86, 184), (98, 184), (103, 224), (81, 224)], ['#6c1020', '#a81c2c', '#d83840', '#f47868'], 3, .5, gl=False); s.vorm([(85, 176), (99, 176), (97, 187), (87, 187)], ['#6c1020', '#a81c2c', '#d83840', '#f47868'], 2, .55); [s.streek([(76, y + 12), (108, y)], '#f8d078', 1.2, 1.2, .9, d) for y in (190, 200, 210, 220)]
    for k in (-1, 1): X = lambda a: 92 + k * a; s.vorm([(X(27), 161), (X(32), 166), (X(12), 190), (X(4), 180)], ['#a8b4c8', '#dce4ec', '#ffffff'], 2, .7, gl=False); s.vorm([(X(31), 164), (X(42), 172), (X(38), 188), (X(44), 191), (X(16), 224), (X(12), 224)], pak, 3, .5 - k * .08, gl=False)
    s.vlak([(139, 203), (142, 193), (146, 199), (150, 190), (155, 200)], '#fff4e0', gl=False); s.streek([(138, 204), (156, 200.6)], pak[0], 1.6, 1.6) # pochet
    kop = spiegel([(92, 40), (74, 42), (60, 54), (54, 74), (54, 98), (55, 118), (62, 138), (76, 151), (92, 155)]); kop.pop(9 if kop[9] == kop[8] else 0); F = s.vorm(kop, hu, 7, .56, .42)
    s.vlek(80, 54, 13, 7, hu[4], .95, 3, F); s.vlek(76, 50, 5, 2.4, '#fff4e0', .9, 1, F); s.vlek(126, 104, 9, 40, hu[1], .55, 5, F); [s.streek([(72 + a, y), (84, y - 1.6), (100, y - 1.6), (112 - a, y + .4)], hu[1], 1, .8, .7, F, .3) for a, y in ((2, 64), (0, 70))]
    [s.vlek(92 + k * 21, 116, 10, 8, '#e87860' if st != 'boos' else '#d84838', .5, 4, F) for k in (-1, 1)]; s.vlek(92, 146, 18, 5, hu[1], .5, 2.4, F); s.vlek(90, 141, 9, 4, hu[4], .6, 2, F)
    G = ['#5c6070', '#8c909c', '#bcc0c8', '#e4e8ec', '#ffffff']
    for k in (-1, 1): # grijs haar opzij, dat hij achterover kamt
        X = lambda a: 92 + k * a; m = s.vorm([(X(30), 56), (X(39), 60), (X(45), 72), (X(45), 88), (X(40), 98), (X(37), 88), (X(35), 78), (X(31), 68)], G, 3, .5 - k * .14, .5)
        for i in range(26): u = s.r.random(); s.streek([(X(31 + u * 8), 58 + u * 4), (X(36 + u * 8), 72), (X(37 + u * 6), 94)], G[int(s.r.integers(0, 5))], 1, .4, .8, m)
    for i in range(5): s.streek([(66 + i * 2, 45 - i * .6), (88, 36 + i * 1.7), (113 - i, 46)], G[3 - i % 2], .9, .5, .85) # de laatste haren
    neus(s, 92, 119, hu, 9.6, F)
    if st == 'boos': [s.streek([(92 + k * 3.4, 88), (92 + k * 2.6, 80)], hu[0], 1.4, .7, .9) for k in (-1, 1)]
    for k in (-1, 1): oog(s, 92 + k * 17, 98, k, ('#486c94', '#98c4e0'), hu, st); brauw(s, 92 + k * 17, 83, k, ('#5c6070', '#a8acb8', '#f0f4f8'), 4.4, st); s.streek([(92 + k * 10, 107), (92 + k * 17, 109.6), (92 + k * 25, 106)], hu[1], 1, .7, .8)
    for k in (-1, 1): s.streek([(92 + k * 12, 118), (92 + k * 18.6, 126), (92 + k * 19, 135 if st != 'blij' else 130)], hu[0], .9, .6, .85); s.streek([(92 + k * 28, 128), (92 + k * 25, 138), (92 + k * 27, 146)], hu[1], 1.2, .7, .7)
    for k in (-1, 1): # zware bril
        X = 92 + k * 17; q = [(X - 13, 90), (X + 13, 90), (X + 12.4, 107), (X + 8, 110), (X - 8, 110), (X - 12.4, 107), (X - 13, 90)]; s.vlak([(X - 10, 92), (X - 3, 92), (X - 9, 106), (X - 11, 104)], '#ffffff', .28, gl=False); s.streek_hard(q + q[:2], '#14141c', 2.8); s.streek_hard([(X - 12, 89.4), (X + 12, 89.4)], '#5c6478', .8); s.streek([(92 + k * 30, 93), (92 + k * 39, 95)], '#14141c', 2.4, 2)
    s.streek([(88, 95), (92, 93), (96, 95)], '#14141c', 2.6)
    if st == 'gewoon': s.streek([(77, 137.4), (85, 134.6), (92, 135.2), (99, 134.6), (107, 137.4)], '#6c2828', 1.5, 1.5); s.vlek(92, 139, 9, 1.8, '#d88070', .9, .8); s.streek([(85, 142), (99, 142)], hu[1], 1, 1, .8)
    if st == 'blij': m = s.vorm([(74, 130), (84, 132.4), (92, 133), (100, 132.4), (110, 130), (105, 139), (92, 143), (79, 139)], ['#4c1018', '#7c2028'], 2, .4, lijn=1); tanden(s, m, 78, 106, 131, 137); s.streek([(80, 143), (92, 146), (104, 143)], '#d07868', 1.6, 1.2, .8)
    if st == 'boos': m = s.vorm([(76, 131), (86, 128.6), (98, 128.6), (108, 131), (111, 142), (102, 147), (82, 147), (73, 142)], ['#3c0c14', '#6c1820'], 2, .4, lijn=1.2); tanden(s, m, 78, 106, 129, 133.4); tanden(s, m, 81, 103, 143.6, 147); s.vlek(92, 142, 8, 2.6, '#d05858', 1, .6, m)
    s.klaar(f'baas-{st}', F)

# ---------- Henk ----------
def henk(st):
    s = Schilderij(); hu = HUID['henk']; s.vak(0, 0, W, H, '#d0a868'); s.vlek(50, 30, 90, 70, '#ecd098', .8, 24); s.vlek(170, 190, 70, 90, '#8c6038', .7, 24) # de kantine: koelkast met briefjes
    s.vak(120, 6, 66, 210, '#3c4858'); s.vak(122, 8, 64, 206, '#dce8ec'); s.vak(122, 8, 4, 206, '#ffffff'); s.vak(122, 66, 64, 2.4, '#5c7080'); s.vak(127, 40, 4, 20, '#7c909c'); s.vak(127, 74, 4, 26, '#7c909c')
    for x, y, c in ((142, 16, '#ffe860'), (162, 26, '#ff98b8'), (146, 40, '#98e0a0')): s.vak(x + 1, y + 1, 15, 15, '#7c909c', .6); s.vak(x, y, 15, 15, c); [s.vak(x + 2, y + 4 + i * 3.4, 10 - i * 2, 1.2, '#5c4c5c', .8) for i in range(3)]; s.vlek(x + 7, y + 1, 1.8, 1.8, '#d83038', 1, .1)
    s.vak(0, 58, 46, 5, '#7c4824'); s.vak(0, 58, 46, 1.4, '#e8b06c'); s.vak(0, 63, 46, 2, '#4c2814')
    for x, c in ((4, '#d84840'), (19, '#3c88b8'), (33, '#f0f0e4')): s.vorm([(x, 44), (x + 11, 44), (x + 10.4, 58), (x + .6, 58)], [c, c, '#ffffff'], 2, .3, lijn=.9, gl=False); s.streek([(x + 11, 47), (x + 14, 50), (x + 10.6, 54)], LIJN, 1.6, 1.6)
    oren(s, 100, hu, 38, 1.08); n = s.vorm([(68, 130), (68, 160), (58, 178), (92, 192), (126, 178), (116, 160), (116, 130)], hu, 5, .42); s.vlek(94, 153, 28, 8, hu[0], .65, 3, n)
    TR = ['#1c3c2c', '#2c5c3c', '#48844c', '#70ac68', '#a8d890']; T = s.vorm([(-6, 224), (4, 192), (34, 178), (62, 168), (92, 186), (122, 168), (150, 178), (180, 192), (190, 224)], TR, 7, .45); 
    for y in range(170, 224, 4): s.streek([(0, y), (92, y + 5), (184, y)], TR[1], .6, .6, .35, T)
    for k in (-1, 1): X = lambda a: 92 + k * a; s.vorm([(X(25), 160), (X(34), 168), (X(24), 189), (X(2), 184), (X(8), 176)], TR, 3, .66 - k * .08, gl=False); s.streek([(X(30), 170), (X(22), 184), (X(6), 182)], '#f0f0d8', .8, .8, .9)
    s.vlek(92, 196, 1.8, 1.8, '#f8f0d8', 1, .1); s.vlek(92, 208, 1.8, 1.8, '#f8f0d8', 1, .1); [s.streek([(92 + k * 30, 172), (92 + k * 24, 196), (122, 212) if k > 0 else (118, 212)], '#2c68b0', 2.6, 2.4) for k in (1,)]; s.vorm([(110, 204), (130, 204), (130, 222), (110, 222)], ['#c8d4dc', '#ffffff'], 2, .8, lijn=1, gl=False); s.vak(113, 208, 6, 7, '#e0a478'); s.vak(113, 207, 6, 2, '#6c3c20'); s.vak(121, 209, 7, 1.4, '#5c6070'); s.vak(121, 212, 5, 1.4, '#98a0ac') # zijn pasje
    F = s.vorm([(92, 40), (72, 44), (59, 58), (55, 78), (55, 102), (57, 124), (66, 142), (80, 152), (92, 154), (104, 152), (118, 142), (127, 124), (129, 102), (129, 78), (125, 58), (112, 44)], hu, 7, .55, .42); s.vlek(80, 70, 14, 6, hu[4], .7, 3, F); s.vlek(126, 108, 8, 38, hu[1], .55, 5, F); [s.vlek(92 + k * 23, 118, 11, 8, '#e87c58', .55, 4, F) for k in (-1, 1)]; [s.vlek(92 + k * 23 - 2, 113, 5, 2.6, hu[4], .6, 2, F) for k in (-1, 1)]
    s.vlek(92, 143, 26, 12, '#8c5c40', .38, 5, F) # stoppels
    for i in range(130): a = s.r.random() * 3.14; q = .72 + s.r.random() * .26; s.vlek(92 + math.cos(a) * 35 * q, 118 + math.sin(a) * 34 * q, .4, .4, '#7c4828', .7, .1, F)
    neus(s, 92, 120, hu, 10.4, F); BR = ['#3c1c10', '#6c3818', '#985428', '#c47c3c', '#eca85c']
    for k in (-1, 1): oog(s, 92 + k * 17, 99, k, ('#6c4420', '#b88448'), hu, st); brauw(s, 92 + k * 17, 85, k, (BR[0], BR[1], BR[2]), 4.6, st, 0 if st != 'gewoon' else k * -1.6)
    if st == 'gewoon': [s.streek([(92 + k * 10, 108), (92 + k * 17, 110), (92 + k * 24, 107)], hu[1], 1.4, .8, .8) for k in (-1, 1)]
    if st == 'boos': [s.streek([(92 + k * 3.6, 91), (92 + k * 2.8, 83)], hu[0], 1.3, .7, .9) for k in (-1, 1)]
    if st == 'blij': [s.streek([(92 + k * 28, 97 + a), (92 + k * 32, 95 + a * 2)], hu[1], .9, .5, .8) for k in (-1, 1) for a in (0, 2.4)]
    # mond, daarna de snor eroverheen
    if st == 'gewoon': s.streek([(80, 139), (92, 137.6), (104, 139.4)], '#6c2828', 1.3, 1.3); s.vlek(92, 141.4, 8, 1.8, '#d88468', .9, .7)
    if st == 'blij': m = s.vorm([(74, 130), (92, 132), (110, 130), (106, 141), (92, 147), (78, 141)], ['#4c1018', '#7c2028'], 2, .4, lijn=1); tanden(s, m, 77, 107, 131, 138.6); s.vlek(92, 145, 7, 2, '#d86868', 1, .6, m); s.streek([(82, 148), (92, 150), (102, 148)], hu[1], 1.2, 1, .8)
    if st == 'boos': m = s.vorm([(79, 144), (82, 138), (92, 136), (102, 138), (105, 144), (92, 142.6)], ['#4c1018', '#7c2028'], 2, .4, lijn=1); tanden(s, m, 82, 102, 137, 141); s.streek([(84, 147), (92, 145.6), (100, 147)], hu[1], 1.4, 1, .8)
    d = {'gewoon': 0, 'blij': -3.4, 'boos': 3}[st]; m = s.vorm([(92, 124), (84, 123), (74, 128), (65, 134 + d), (62, 139 + d), (70, 140 + d * .7), (80, 138), (92, 134), (104, 138), (114, 140 + d * .7), (122, 139 + d), (119, 134 + d), (110, 128), (100, 123)], BR, 2.6, .42)
    for i in range(80): k = -1 if i % 2 else 1; u = s.r.random(); v = s.r.random(); s.streek([(92 + k * (1 + u * 8), 125 + v * 6), (92 + k * (12 + u * 8), 128 + v * 7), (92 + k * (20 + u * 9), 134 + v * 4 + d)], BR[int(np.clip(3.3 - v * 3 + s.r.random(), 0, 4))], 1, .4, .8, m)
    m = s.vorm([(56, 88), (52, 72), (50, 58), (56, 42), (66, 33), (78, 30), (90, 27), (106, 28), (120, 35), (131, 46), (134, 62), (131, 76), (128, 88), (125, 74), (120, 62), (110, 56), (98, 60), (84, 55), (72, 60), (63, 68), (59, 78)], BR, 4, .46, .55) # warrig haar
    for i in range(170):
        a = s.r.random(); X = 54 + a * 78; c = 92 + (X - 92) * .4; g = math.exp(-((a - .3) / .2) ** 2) + s.r.random() * .7 - .35; s.streek([(c + (s.r.random() - .5) * 26, 29 + s.r.random() * 12), ((c + X) / 2 + 4, 42 + s.r.random() * 8), (X + 1, 56 + abs(X - 92) * .7 + s.r.random() * 8)], BR[4] if g > 1.05 else BR[3] if g > .62 else BR[2] if g > .2 else BR[1] if g > -.1 else BR[0], 1.7, .5, .85, m)
    for p in ([(80, 31), (76, 24), (69, 22)], [(98, 28), (103, 20), (111, 19)], [(118, 35), (127, 31), (132, 33)], [(88, 54), (90, 62), (86, 66)]): s.streek(p, LIJN, 4.6, 1.4); s.streek(p, BR[2], 3, .5)
    for k in (-1, 1): m = s.masker([(92 + k * 34, 76), (92 + k * 38, 78), (92 + k * 38, 104), (92 + k * 34, 106)]); s._leg(m, 0, 0, BR[1]); [s.streek([(92 + k * (34.6 + j), 78), (92 + k * (34.6 + j), 104)], BR[2 + j % 2], .7, .4, .8) for j in range(3)]
    s.klaar(f'henk-{st}', F)

# ---------- Ans ----------
def ans(st):
    s = Schilderij(); hu = HUID['ans']; s.vak(0, 0, W, H, '#88bca0'); s.vlek(50, 40, 90, 80, '#c0e4c0', .8, 24); s.vlek(170, 190, 70, 90, '#4c8480', .7, 24) # slingers en taart, want er is altijd iemand jarig
    s.streek_hard(glad([(-4, 10), (40, 26), (92, 14), (140, 26), (188, 8)], False), '#5c3c4c', 1.2)
    for i, x in enumerate(range(2, 184, 17)): y = float(np.interp(x, [-4, 40, 92, 140, 188], [10, 26, 15, 26, 8])); s.vlak([(x - 6.6, y - .4), (x + 6.6, y - .4), (x, y + 15)], LIJN, gl=False); s.vlak([(x - 5.4, y + .4), (x + 5.4, y + .4), (x, y + 12.6)], ['#f04c5c', '#f8c838', '#4ca8e0', '#f088c0', '#68c860'][i % 5], gl=False); s.vlak([(x - 5.4, y + .4), (x - 1.4, y + .4), (x - .6, y + 11)], '#ffffff', .35, gl=False)
    s.vak(146, 108, 40, 5, '#8c5430'); s.vak(146, 108, 40, 1.4, '#e0a468'); s.vak(146, 113, 40, 2, '#3c2420'); s.vorm([(150, 88), (182, 88), (182, 108), (150, 108)], ['#e890a8', '#f8b8c8', '#ffe0e4'], 3, .5, lijn=1.2, gl=False); s.vak(150, 96, 32, 3, '#fff8ec'); [s.vlek(153 + i * 5.4, 88, 3, 3, '#fffaf0', 1, .2) for i in range(6)]; [s.vlek(154 + i * 8, 84, 2.2, 2.2, '#e03048', 1, .1) for i in range(4)]
    s.vak(165, 70, 2.4, 13, '#58a8e0'); s.vlek(166, 66, 2, 3.4, '#ffc838', 1, .3); s.vlek(166, 67, 1, 1.8, '#fff8c0', 1, .2)
    GL = ['#7c4818', '#b47428', '#e0a43c', '#f8cc64', '#fff0a8']; ach = spiegel([(92, 27), (72, 28), (54, 38), (45, 56), (42, 80), (40, 104), (38, 126), (43, 140), (56, 145), (70, 140), (92, 128)]); s.vorm(ach, GL[:3], 6, .4)
    n = s.vorm([(77, 130), (77, 156), (62, 174), (72, 200), (92, 212), (112, 200), (122, 174), (107, 156), (107, 130)], hu, 4, .5); s.vlek(93, 148, 20, 8, hu[0], .55, 3, n); PA = ['#4c1c50', '#7c3078', '#a84c9c', '#d07cc0', '#f4b8e4']
    T = s.vorm([(-2, 224), (8, 194), (34, 180), (62, 170), (78, 192), (92, 202), (106, 192), (122, 170), (150, 180), (175, 194), (186, 224)], PA, 6, .5)
    for i in range(60): x, y = s.r.random() * 176 + 4, 172 + s.r.random() * 46; s.vlek(x, y, 1.7, 1.7, '#fce0f4', .9, .2, T); s.vlek(x, y, .7, .7, '#f8c838', 1, .1, T)
    for k in (-1, 1): X = lambda a: 92 + k * a; s.vorm([(X(29), 167), (X(37), 172), (X(28), 198), (X(1), 206), (X(14), 190)], PA, 3, .68 - k * .1, gl=False)
    for i in range(13): t = (i - 6) / 6; x, y = 92 + t * 21, 182 - t * t * 14; s.vlek(x + .3, y + .4, 2.7, 2.7, '#8c6470', 1, .1); s.vlek(x, y, 2.2, 2.2, '#f0e4dc', 1, .1); s.vlek(x - .7, y - .7, .9, .9, '#ffffff', 1, .1)
    kop = [(92, 44), (74, 47), (63, 62), (59.5, 84), (60, 102), (62.5, 120), (71, 137), (82, 147), (92, 149.5), (102, 147), (113, 137), (121.5, 120), (124, 102), (124.5, 84), (121, 62), (110, 47)]; F = s.vorm(kop, hu, 6.5, .6, .4)
    s.vlek(92, 66, 34, 9, hu[1], .45, 3, F); s.vlek(121, 106, 7, 36, hu[1], .45, 4, F); [s.vlek(92 + k * 19, 115, 10, 6.4, '#f07c78' if st != 'boos' else '#e05c5c', .6, 3.4, F) for k in (-1, 1)]; [s.vlek(92 + k * 19 - 2, 110, 5, 2.4, hu[4], .8, 1.6, F) for k in (-1, 1)]; s.vlek(91, 142, 7, 3, hu[4], .7, 2, F)
    neus(s, 92, 117, hu, 7.4, F)
    for k in (-1, 1): s.vlek(92 + k * 16.4, 91.6, 8.4, 3, '#8cb0d8', .5, 1.5, F); oog(s, 92 + k * 16, 97.4, k, ('#2c8c64', '#98e0a8'), hu, st, True); brauw(s, 92 + k * 16, 83.6, k, ('#8c5820', '#b87c30', '#e0b050'), 2.4, st, -3 if st == 'boos' and k > 0 else 0)
    LP = ['#7c0c24', '#b81c34', '#e03c4c', '#f47c80']
    if st == 'gewoon': s.vorm([(77, 128), (86, 126), (90, 124.8), (92, 126), (94, 124.8), (98, 126), (107, 127.6), (100, 134), (92, 136.4), (84, 134.4)], LP, 2, .5, lijn=.6); s.streek([(76.6, 127), (85, 130), (92, 130.8), (99, 129.8), (107.6, 126.4)], '#5c0c1c', 1.1, 1); s.vlek(90, 133, 5, 1, '#ffb0b0', .85, .5)
    if st == 'blij': s.vorm([(75, 125.4), (83, 125), (90, 124.6), (92, 125.2), (94, 124.6), (101, 125), (109, 125.4), (105, 134.6), (98, 140.4), (92, 141.6), (86, 140.4), (79, 134.6)], LP, 2, .55, lijn=.7); m = s.masker([(78, 127.4), (92, 128.2), (106, 127.4), (102, 134.4), (92, 138.2), (82, 134.4)]); s._leg(m, 0, 0, '#5c1020'); tanden(s, m, 77, 107, 127, 133.6); s.vlek(92, 138, 6, 2.2, '#e87078', 1, .6, m)
    if st == 'boos': s.vorm([(81, 133), (87, 128.6), (92, 129.6), (97, 128.6), (103, 133), (97, 137.4), (92, 138), (87, 137.4)], LP, 2, .5, lijn=.7); s.streek([(80, 134.4), (87, 132.6), (92, 133), (97, 132.6), (104, 134.6)], '#5c0c1c', 1.2, 1.2); [s.streek([(X, 130 + a), (X + z, 137 + a)], hu[1], .9, .5, .8) for X, z, a in ((77, -1, 1), (107, 1, 1))]
    if st != 'boos': [s.streek([(92 + k * 11, 117), (92 + k * (20 if st == 'blij' else 17), 123), (92 + k * (22 if st == 'blij' else 17.6), 129)], hu[1], 1, .6, .8) for k in (-1, 1)]
    for k, p in ((1, [(96, 28), (114, 30), (131, 42), (140, 60), (143, 84), (145, 108), (147, 128), (139, 143), (126, 144), (128, 130), (127, 108), (125, 88), (120, 72), (110, 60), (96, 50)]), (-1, [(100, 27), (80, 26), (60, 35), (47, 52), (42, 78), (39, 104), (36, 126), (43, 142), (57, 145), (57, 130), (58, 108), (60, 88), (67, 76), (82, 66), (102, 50)])):
        m = s.vorm(p, GL, 4.5, .5 - k * .1, .5); bu, bi = p[:9], ([p[0]] + p[:8:-1] + [p[8]])[:9]; bi = [tuple(np.array(glad([p[0]] + p[:8:-1], False))[int(t * (len(glad([p[0]] + p[:8:-1], False)) - 1))]) for t in np.linspace(0, 1, 9)]
        for i in range(170): u = s.r.random(); q = [(a[0] * (1 - u) + b[0] * u + (s.r.random() - .5), a[1] * (1 - u) + b[1] * u) for a, b in zip(bu, bi)]; a, b = sorted(s.r.random(2) * 7.4); a, b = int(a), min(8, int(b) + 2); g = math.exp(-((u - .42) / .2) ** 2) * (1 if k < 0 else .7) + (s.r.random() - .5) * .6; s.streek(q[a:b + 1], GL[4] if g > .98 else GL[3] if g > .5 else GL[2] if g > .15 else GL[1] if g > -.15 else GL[0], 1.6, .5, .85, m)
        s.streek(p[9:], LIJN, 1, .8, .9)
    s.streek([(100, 28), (100, 38), (100, 50)], GL[0], 1.4, 1)
    for k in (-1, 1): s.vlek(92 + k * 33, 128, 3, 3, LIJN, 1, .1); s.vlek(92 + k * 33, 128, 2.3, 2.3, '#f8c838', 1, .1); s.vlek(92 + k * 33 - .7, 127.2, .9, .9, '#fffbe0', 1, .1)
    s.klaar(f'ans-{st}', F)
# ---------- wie er nep is ----------
def prins(st=''): # een prins met een papieren kroon en een plaksnor
    s = Schilderij(); hu = ['#6c3024', '#a45c3c', '#cc8c5c', '#e4ac7c', '#f8d0a4']; s.vak(0, 0, W, H, '#5c1c3c'); s.vlek(60, 60, 90, 90, '#94345c', .8, 26) # gordijn en een geverfd paleis
    for x in range(0, W, 15): s.vak(x, 0, 4, H, '#3c1028', .5); s.vak(x + 7, 0, 3, H, '#c05078', .4)
    GD = ['#7c4410', '#b87420', '#e8ac30', '#fcd858', '#fff8b8']
    for x in range(-6, W, 24): s.vorm([(x, -6), (x + 24, -6), (x + 24, 8), (x + 12, 19), (x, 8)], GD, 3, .5, lijn=1); s.vlek(x + 12, 22, 2.4, 2.4, GD[3], 1, .2)
    oren(s, 102, hu, 35, 1.05); n = s.vorm([(72, 130), (72, 160), (62, 178), (92, 192), (122, 178), (112, 160), (112, 130)], hu, 5, .42); s.vlek(94, 153, 26, 8, hu[0], .65, 3, n)
    T = s.vorm([(-4, 224), (6, 194), (36, 180), (66, 170), (92, 188), (118, 170), (148, 180), (178, 194), (188, 224)], ['#1c1c5c', '#343c94', '#5468c8', '#8ca4ec'], 7, .45); s.vlak([(24, 186), (42, 176), (150, 224), (124, 224)], '#d83848', 1, T, gl=False); s.streek([(24, 187), (124, 226)], GD[3], 1.6, 1.6, 1, T); s.streek([(42, 177), (152, 226)], GD[3], 1.6, 1.6, 1, T)
    for k in (-1, 1): # schouders van een oude borstel
        s.vorm([(92 + k * 84, 192), (92 + k * 72, 182), (92 + k * 52, 180), (92 + k * 50, 188), (92 + k * 70, 196)], GD, 3, .5); [s.streek([(92 + k * (52 + i * 4), 188 + i * .8), (92 + k * (53 + i * 4), 200 + i)], GD[2 + i % 2], 1.8, 1) for i in range(8)]
    for i in range(9): t = (i - 4) / 4; s.vorm([(92 + t * 26 - 6, 176 - abs(t) * 6), (92 + t * 26 + 6, 176 - abs(t) * 6), (92 + t * 28 + 5, 188 - abs(t) * 6), (92 + t * 28 - 5, 188 - abs(t) * 6)], ['#b0a8b8', '#e4e0e8', '#ffffff'], 2, .6, lijn=.8); s.vlek(92 + t * 27, 184 - abs(t) * 6, 1, 1.8, '#1c1820', 1, .1)
    s.vorm([(136, 200), (142, 206), (150, 206), (144, 212), (146, 220), (138, 215), (130, 220), (132, 212), (126, 206), (133, 206)], GD, 2, .6, gl=False) # medaille
    F = s.vorm([(92, 46), (74, 48), (61, 60), (58, 80), (58, 102), (60, 122), (69, 141), (82, 152), (92, 155), (102, 152), (115, 141), (124, 122), (126, 102), (126, 80), (123, 60), (110, 48)], hu, 7, .55, .42); s.vlek(123, 108, 8, 38, hu[1], .5, 5, F); [s.vlek(92 + k * 21, 118, 10, 7, '#e07c58', .5, 4, F) for k in (-1, 1)]
    neus(s, 92, 120, hu, 8.8, F); BK = ['#100c14', '#28202c', '#443848', '#6c5c70', '#a090a4']
    for k in (-1, 1): oog(s, 92 + k * 16, 99, k, ('#5c4420', '#b89048'), hu, 'blij'); brauw(s, 92 + k * 16, 85, k, (BK[0], BK[1], BK[3]), 3.4, 'gewoon', -4 if k > 0 else 0)
    m = s.vorm([(77, 134), (92, 136), (108, 131), (104, 141), (93, 145), (82, 141)], ['#4c1018', '#7c2028'], 2, .4, lijn=1); tanden(s, m, 78, 106, 133, 139.6); s.vlak([(95, 134), (99.4, 134), (99.2, 139.6), (95.2, 139.6)], GD[3], 1, m, gl=False) # gouden tand
    m = s.vorm([(92, 126), (84, 124.6), (75, 129), (66, 127), (59, 118), (62, 131), (72, 137), (84, 135), (92, 131), (101, 133.6), (112, 133), (122, 124), (125, 112), (118, 121), (110, 124.6), (100, 122.6)], BK, 2.4, .45); s.vlak([(116, 116), (125, 109), (129, 114), (120, 122)], '#f4ecc8', .85, gl=False); s.streek([(117, 116.6), (125, 110)], '#ffffff', .8, .8) # snor, rechts met plakband
    for k in (-1, 1): m = s.vorm([(92 + k * 35, 58), (92 + k * 38, 72), (92 + k * 38, 92), (92 + k * 33, 100), (92 + k * 32, 78), (92 + k * 28, 64)], BK, 3, .45)
    m = s.vorm([(50, 66), (46, 26), (62, 44), (74, 16), (90, 40), (108, 14), (120, 43), (138, 24), (134, 66), (92, 72)], GD, 5, .52, gl=False); s.streek([(51, 60), (92, 65), (133, 60)], GD[0], 1.4, 1.4, .8, m); s.streek([(50, 54), (92, 59), (134, 54)], GD[4], 1.2, 1.2, .9, m) # kroon van karton
    for x, y, c in ((62, 57, '#e03850'), (77, 59.6, '#38a0e0'), (92, 60.4, '#50c060'), (107, 59.6, '#e03850'), (122, 57, '#38a0e0')): s.vlek(x, y, 3.4, 3.4, LIJN, 1, .1); s.vlek(x, y, 2.6, 2.6, c, 1, .1); s.vlek(x - .8, y - .8, .9, .9, '#ffffff', 1, .1)
    for x, y in ((46, 25), (74, 15), (108, 13), (138, 23)): s.vlek(x, y, 3.8, 3.8, LIJN, 1, .1); s.vlek(x, y, 2.9, 2.9, GD[3], 1, .1); s.vlek(x - .8, y - .8, 1, 1, '#ffffff', 1, .1)
    s.streek([(133, 58), (142, 66), (145, 72)], '#f4ecdc', .9, .9); s.vorm([(140, 72), (150, 70), (160, 92), (146, 96), (138, 82)], ['#c8b890', '#f4ead0', '#ffffff'], 2, .7, gl=False, lijn=1.1); s.streek([(145, 79), (152, 77)], '#c83040', 1.5, 1.5); s.streek([(147, 85), (154, 83)], '#5c4c5c', 1.2, 1.2) # prijskaartje
    s.klaar('prins', F)
def prijs(st=''): # cadeau met strik, veel te veel confetti
    s = Schilderij(); s.vak(0, 0, W, H, '#f0a020')
    for i in range(20): a, b = i * math.pi / 10, (i + .5) * math.pi / 10; s.vlak([(92, 110), (92 + 260 * math.cos(a), 110 + 260 * math.sin(a)), (92 + 260 * math.cos(b), 110 + 260 * math.sin(b))], '#fcdc50', 1, gl=False)
    s.vlek(92, 110, 60, 60, '#fffad0', .75, 16); s.vlek(92, 192, 66, 9, '#a85c10', .6, 5); R4 = ['#6c1048', '#b42470', '#e84c98', '#fc94c4', '#ffd4e8']; BL = ['#184c94', '#2c80d0', '#58b8f4', '#a8e4ff', '#ffffff']
    s.vorm([(38, 104), (146, 104), (142, 192), (42, 192)], R4, 8, .5, gl=False); [s.vlek(x, y, 3.4, 3.4, '#ffd8ec', .9, .3) for x, y in ((52, 124), (66, 144), (54, 166), (68, 182), (118, 128), (132, 146), (118, 166), (132, 182))]; s.vorm([(82, 104), (102, 104), (102, 192), (82, 192)], BL, 4, .5, lijn=1, gl=False); s.vorm([(32, 86), (152, 86), (152, 108), (32, 108)], R4, 5, .6, gl=False); s.vorm([(81, 86), (103, 86), (103, 108), (81, 108)], BL, 4, .55, lijn=1, gl=False)
    for k in (-1, 1): s.vorm([(92, 82), (92 + k * 14, 60), (92 + k * 36, 46), (92 + k * 48, 58), (92 + k * 40, 78), (92 + k * 18, 86)], BL, 5, .5 - k * .06); s.vorm([(92 + k * 6, 78), (92 + k * 20, 66), (92 + k * 34, 60), (92 + k * 34, 70), (92 + k * 18, 80)], BL[:3], 2, .3, lijn=.8)
    s.vorm([(82, 72), (92, 68), (102, 72), (103, 86), (92, 90), (81, 86)], BL, 3, .55); r = np.random.default_rng(8)
    for i in range(46): x, y = r.random() * W, r.random() * H; a = r.random() * 3; (20 < x < 164 and 40 < y < 200) or s.vlak([(x + math.cos(a + q) * 4, y + math.sin(a + q) * 4) for q in (0, .7, 3.14, 3.84)], ['#e83858', '#38a0e8', '#58c050', '#ffffff', '#a050d0'][i % 5], gl=False)
    s.klaar('prijs')
def bank(st=''): # een bankgebouw van karton, met een plakbandje
    s = Schilderij(); s.vak(0, 0, W, H, '#7cb8dc'); s.vlek(40, 30, 80, 50, '#c4e8f8', .8, 20); [s.vlek(x, y, a, b, '#ffffff', .95, 2) for x, y, a, b in ((34, 36, 22, 7), (44, 30, 12, 8), (150, 50, 20, 6), (142, 45, 10, 6))]; s.vak(0, 178, W, 40, '#8c94a4'); s.vak(0, 178, W, 3, '#c8d0dc'); KT = ['#6c4424', '#a87440', '#d0a064', '#ecc88c', '#fff0c8']
    s.vorm([(22, 78), (162, 78), (162, 182), (22, 182)], KT, 9, .42, gl=False); s.vorm([(12, 80), (92, 28), (172, 80)], KT, 7, .55, gl=False); s.vorm([(34, 74), (92, 38), (150, 74)], KT[:4], 4, .3, lijn=.9, gl=False); s.vorm([(10, 78), (174, 78), (174, 88), (10, 88)], KT, 3, .7, gl=False)
    for x in (30, 58, 108, 136): s.vorm([(x, 90), (x + 18, 90), (x + 17, 170), (x + 1, 170)], KT, 5, .68, gl=False); [s.streek([(x + a, 96), (x + a, 166)], KT[1], .9, .9, .7) for a in (5, 9, 13)]; s.vorm([(x - 3, 88), (x + 21, 88), (x + 19, 95), (x - 1, 95)], KT, 2, .75, lijn=1, gl=False); s.vorm([(x - 2, 168), (x + 20, 168), (x + 21, 176), (x - 3, 176)], KT, 2, .7, lijn=1, gl=False)
    s.vorm([(80, 124), (92, 112), (104, 124), (104, 176), (80, 176)], ['#1c1c2c', '#34344c', '#5c5c7c'], 3, .4); s.vlek(99, 150, 1.8, 1.8, '#f8d048', 1, .1); s.vorm([(8, 176), (176, 176), (180, 188), (4, 188)], KT, 3, .6, gl=False)
    s.vlek(92, 60, 12, 12, LIJN, 1, .1); s.vlek(92, 60, 10.6, 10.6, '#f8d048', 1, .1); s.vlek(89, 57, 5, 5, '#fff4b0', .8, 2); s.streek([(98, 54), (91, 53), (87, 60), (91, 67), (98, 66)], '#8c4c10', 2.4, 2.2); [s.streek([(83.6, y), (94, y)], '#8c4c10', 1.6, 1.4) for y in (58, 62)]
    for p in ([(140, 60), (166, 74), (161, 83), (135, 69)], [(14, 150), (36, 142), (39, 151), (17, 159)]): s.vlak(p, '#f8f4d8', .82, gl=False); s.streek_hard(p[:2], '#ffffff', .8)
    s.klaar('bank')
def maaier(st=''): # drie grasmaaiers op een veld
    s = Schilderij(); s.vak(0, 0, W, H, '#88ccf0'); s.vlek(60, 20, 90, 30, '#d8f4ff', .8, 16)
    s.vorm(glad([(-8, 92), (40, 80), (100, 90), (150, 78), (192, 88)], False) + [(192, 224), (-8, 224)], ['#2c7034', '#4c9c3c', '#7cc44c', '#b8e468'], 14, .5, gl=False); r = np.random.default_rng(2)
    for i in range(260): x, y = r.random() * W, 94 + r.random() * 118; s.streek([(x, y), (x + r.random() * 3 - 1.5, y - 4)], '#c8ec78' if i % 3 else '#2c7034', 1, .4, .7)
    for x, y, z, c in ((128, 118, .62, ['#184c94', '#2c80d0', '#58b8f4', '#c0ecff']), (46, 130, .74, ['#8c5c08', '#d89818', '#f8cc38', '#fff4a8']), (98, 180, 1.05, ['#7c1420', '#c82c34', '#f05c50', '#ffb8a0'])):
        P = lambda q: [(x + a * z, y + b * z) for a, b in q]; s.vlek(x, y + 14 * z, 48 * z, 7 * z, '#1c5030', .6, 2.4)
        for a in (-1, 1): [s.streek_hard(P([(20 + a * 4, -10), (44 + a * 4, -58), (48 + a * 4, -66)]), c2, d * z) for c2, d in ((LIJN, 5.4), ('#a8b4c4', 2.8))]
        s.streek_hard(P([(40, -66), (56, -66)]), LIJN, 8 * z); s.vorm(P([(-42, 10), (-40, -6), (-22, -16), (22, -16), (36, -4), (38, 10)]), c, 5 * z, .5, lijn=1.4); s.vorm(P([(-20, -16), (-16, -32), (10, -34), (16, -16)]), ['#2c3040', '#5c6478', '#98a4b8', '#e0e8f0'], 4 * z, .5, lijn=1.3); s.vorm(P([(-8, -33), (4, -33), (3, -40), (-7, -40)]), ['#1c1c28', '#44485c', '#8890a4'], 2, .5, lijn=1); s.streek(P([(-32, -4), (28, -4)]), c[3], 2 * z, 2 * z, .8)
        for a in (-28, 26): s.vlek(x + a * z, y + 8 * z, 11 * z, 11 * z, LIJN, 1, .1); s.vlek(x + a * z, y + 8 * z, 9.4 * z, 9.4 * z, '#34384c', 1, .1); s.vlek(x + a * z, y + 8 * z, 5 * z, 5 * z, '#d8e0ec', 1, .1); s.vlek(x + a * z, y + 8 * z, 1.8 * z, 1.8 * z, '#5c6478', 1, .1)
    s.vorm([(20, 28), (30, 20), (40, 28), (52, 22), (58, 34), (70, 38), (62, 48), (68, 60), (54, 62), (48, 74), (38, 66), (26, 72), (22, 60), (8, 58), (14, 46), (6, 36)], ['#8c1018', '#d82c30', '#f86850'], 5, .5, gl=False); [s.streek(p, '#ffffff', 3, 3) for p in ([(23, 36), (30, 34), (32, 40), (27, 44), (33, 48), (30, 56), (22, 55)], [(38, 56), (46, 36)], [(48, 46), (54, 44), (55, 50), (48, 57), (56, 57)])]
    s.klaar('maaier')
if __name__ == '__main__':
    import os; os.makedirs('src/images/collega', exist_ok=True)
    for f in (baas, henk, ans):
        if len(sys.argv) < 2 or f.__name__ in sys.argv: [f(st) for st in ('gewoon', 'blij', 'boos')]
    [f() for f in (prins, prijs, bank, maaier) if len(sys.argv) < 2 or f.__name__ in sys.argv]
