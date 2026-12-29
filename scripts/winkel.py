# Alles wat je in de winkel kunt kopen. Elk ding wordt een keer getekend en twee keer bewaard: groot voor in de winkel
# (src/images/winkel) en op ware grootte voor in de tuin en de studio (src/images/winkel/wereld.webp). Gebruik: python3 scripts/winkel.py
import os
from kunst import *
G = 72; UIT = 'src/images/winkel'; os.makedirs(UIT, exist_ok=True); wereld = {}
GROEN = ['#143820', '#20582c', '#348038', '#58b044', '#94d860', '#dcf8a0']; ROOD = ['#480810', '#8c1420', '#cc2830', '#f05048', '#ff9880', '#ffe0d0']; BLAUW = ['#101c48', '#1c3c84', '#3068c0', '#58a0e8', '#a0d4ff', '#f0faff']; STEEN = ['#4c4c58', '#74747c', '#9c9ca0', '#c4c4c0', '#e4e4dc', '#ffffff']; BAKSTEEN = ['#4c1c14', '#7c3420', '#a85030', '#cc7448', '#e89c68', '#ffcc98']; WIT = ['#8c94a4', '#b8c0c8', '#dce0e0', '#f4f4ec', '#ffffff']; ORANJE = ['#6c2408', '#a84408', '#e06c10', '#f89828', '#ffc868', '#fff0b8']; WATER = ['#10406c', '#1c6ca0', '#38a0cc', '#70ccec', '#c0f0ff', '#ffffff']; GEEL = ['#7c4804', '#b87808', '#e8a818', '#f8d038', '#fff080', '#fffcd8']; PAARS = ['#2c0c38', '#541c5c', '#84347c', '#b85ca0', '#e8a0c8', '#fce4f0']
def groot(naam, d): # netjes in het midden van een vierkant, met een schaduw eronder
    d.rand(); ys, xs = np.nonzero(d.al > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im = d.img().crop((x0, y0, x1, y1)); w, h = im.size
    if max(w, h) > G: k = G / max(w, h); im = im.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = im.size
    v = Image.new('RGBA', (G, G)); v.paste(im, ((G - w) // 2, (G - h) // 2)); v.save(f'{UIT}/{naam}.webp', lossless=True)
# ---------- groente voor op de zaadzakjes, midden op (18, 18) in een vak van 36 ----------
def loof(d, x, y, n, h, br=9, k=GROEN):
    for i in range(n): a = (i - (n - 1) / 2) / max(1, n - 1) * 2; x1, y1 = x + a * br, y - h + abs(a) * h * .3; d.lijn(x, y, x1, y1, k[1], 2); d.lijn(x, y, x1, y1, k[4], .8); d.bol(x1, y1, 3.6, 4.4, k[1:], k[0], 1.1); d.lijn(x1, y1 + 3, x1, y1 - 2.4, k[5], .5)
def wortel(d):
    loof(d, 24, 11, 4, 9, 7)
    for i in range(26): t = i / 25; d.bol(24 - t * 15, 13 + t * 17, 5.6 * (1 - t) ** .7 + .7, 5 * (1 - t) ** .7 + .7, ORANJE[1:], ORANJE[0] if i in (0, 25) else None, 1.05)
    for t, w in ((.15, 5), (.35, 4), (.55, 3), (.72, 2)): x, y = 24 - t * 15, 13 + t * 17; d.lijn(x - w * .3, y - w * .4, x + w * .6, y + w * .2, ORANJE[1], .5)
    d.lijn(20, 13, 13, 22, ORANJE[5], .8)
def sla(d):
    for a in range(9): q = a / 9 * 6.28; d.bol(18 + math.cos(q) * 10, 20 + math.sin(q) * 8, 6.4, 5.6, GROEN, GROEN[0]); d.lijn(18 + math.cos(q) * 5, 20 + math.sin(q) * 4, 18 + math.cos(q) * 13, 20 + math.sin(q) * 11, GROEN[4], .5)
    for x, y, r in ((13, 18, 6), (23, 18, 6), (18, 23, 6.5), (18, 16, 6.5)): d.bol(x, y, r, r * .9, ['#348038', '#6cb848', '#a4dc68', '#d4f498', '#f8ffd8'], '#287030')
    for x in (-5, 0, 5): d.lijn(18, 25, 18 + x, 14 + abs(x) * .5, '#f4ffd8', .7)
def tomaat(d):
    d.bol(18, 20, 13, 11.5, ROOD); d.ovaal(12.5, 14.5, 3, 2, ROOD[5]); d.ovaal(18, 11, 5, 1.8, ROOD[1])
    for a in range(5): q = a / 5 * 6.28 + .3; d.poly([(17, 10), (19, 12), (18 + math.cos(q) * 9, 11.5 + math.sin(q) * 5)], GROEN[2]); d.lijn(18, 11, 18 + math.cos(q) * 7, 11.5 + math.sin(q) * 4, GROEN[4], .5)
    d.lijn(18, 11, 20, 5, GROEN[2], 1.6); d.lijn(18, 10, 19.5, 5, GROEN[4], .5)
def aardbei(d):
    m = d.vlak([(5, 13), (9, 9), (18, 8), (27, 9), (31, 13), (29, 21), (23, 29), (18, 33), (13, 29), (7, 21)]); d.zet(m, d.trap(1.02 - np.hypot(d.X - 12, d.Y - 13) / 24, ROOD))
    for j in range(5):
        for i in range(5 - j % 2): x, y = 9 + i * 4.6 + (j % 2) * 2.3, 14 + j * 3.8; abs(x - 18) < 12 - j * 2 and (d.rect(x, y, 1, 1.4, '#ffe890'), d.rect(x, y + 1.4, 1, .6, ROOD[1]))
    for a in (-11, -6, 0, 6, 11): d.poly([(16, 6), (20, 6), (18 + a, 13 - abs(a) * .1), (18 + a * .5 - 1, 11)], GROEN[3] if a % 2 else GROEN[2])
    d.lijn(18, 8, 20, 3, GROEN[2], 1.6)
def pompoen(d):
    for x, r in ((8, 6.5), (28, 6.5), (12, 7.5), (24, 7.5), (18, 7)): d.bol(x, 21, r, 11, ORANJE, ORANJE[0], 1.0)
    d.poly([(15, 12), (16, 4), (22, 3), (21, 12)], GROEN[1]); d.lijn(17.5, 5, 17.5, 11, GROEN[4], .8); d.poly([(21, 9), (30, 4), (33, 9), (27, 12)], GROEN[2]); d.lijn(22, 9, 31, 7, GROEN[4], .5); d.ovaal(10, 14, 2, 2.6, ORANJE[5])
def radijs(d): loof(d, 18, 15, 3, 9, 9); R = ['#6c0c34', '#a41c50', '#d83c74', '#f470a0', '#ffb8d0', '#fff0f4']; d.lijn(18, 28, 19, 34, '#f4e8ec', 1.4); d.bol(18, 22, 9, 8.4, R); d.zet(d.el(18, 22, 9, 8.4) & (d.Y > 27.5), '#fff4f4'); d.ovaal(14, 18, 2, 1.8, R[5])
def mais(d):
    m = d.vlak([(14, 30), (11, 20), (13, 9), (18, 2), (23, 9), (25, 20), (22, 30)]); d.zet(m, d.trap(.85 - np.abs(d.X - 16) / 11 + ((d.X % 2.6 > .7) & ((d.Y + (np.floor(d.X / 2.6) % 2) * 1.2) % 2.6 > .7)) * .28 - .18, GEEL)); d.zet(d.vlak([(4, 14), (11, 20), (15, 34), (18, 35), (10, 32)]), GROEN[2]); d.zet(d.vlak([(32, 12), (25, 20), (20, 34), (17, 35), (27, 31)]), GROEN[1]); d.zet(d.vlak([(9, 20), (15, 26), (18, 35), (12, 31)]), GROEN[3]); d.lijn(6, 17, 14, 32, GROEN[5], .6); d.lijn(30, 16, 21, 32, GROEN[3], .6)
def biet(d): loof(d, 18, 15, 3, 9, 9); [d.lijn(18, 15, 18 + a, 7, '#d83068', .9) for a in (-8, 0, 8)]; B = ['#2c0418', '#580c30', '#841c4c', '#b03c6c', '#e07ca0', '#ffd0e0']; d.lijn(18, 29, 16, 35, B[2], 1.2); d.bol(18, 22, 10, 9, B); d.ovaal(14, 18, 2, 1.6, B[5]); [d.lijn(12, y, 24, y + .6, B[1], .4) for y in (24, 27)]
def boerenkool(d):
    K = ['#0c2c30', '#1c5048', '#307860', '#58a47c', '#94d4a4', '#dcfcdc']; d.buis(16, 22, 4, 13, ['#7c9858', '#b0c880', '#e0f0b0'], MAT)
    for x, y, r in ((8, 18, 6), (28, 18, 6), (10, 10, 6), (26, 10, 6), (18, 7, 6), (13, 20, 6), (23, 20, 6), (18, 14, 7)):
        d.bol(x, y, r, r * .9, K, K[0]); [d.bol(x + math.cos(a) * r * .9, y + math.sin(a) * r * .8, 1.5, 1.4, K[2:], None) for a in np.arange(0, 6.2, .8)]; d.lijn(x, y + r * .6, x, y - r * .5, K[5], .5)
def spruitjes(d):
    for x, y in ((10, 24), (26, 24), (18, 12)): d.bol(x, y, 8, 7.6, GROEN); [(d.zet(d.el(x + q, y + 1.5, 6.2, 6.4) & d.el(x, y, 8, 7.6), GROEN[1]), d.zet(d.el(x + q * 1.12, y + 1.9, 6.2, 6.4) & d.el(x, y, 7.8, 7.4), d.trap(1 - np.hypot(d.X - x + 3, d.Y - y + 3) / 12, GROEN[1:]))) for q in (4.4, -4.4)]; d.lijn(x - 2, y - 6, x - 5.4, y + 1, GROEN[5], .6); d.rect(x - 1.5, y + 6, 3, 2, '#e0f0b8')
SPIN = ['#0c2c1c', '#17502c', '#2a7a3c', '#4ca450', '#84d074', '#dcffc0']; PREI = ['#0c302c', '#1c5448', '#34806c', '#6cb898', '#a8e0c0', '#ecfff0']
def spinazie(d):
    for x, y, a in ((9, 13, -.5), (27, 13, .5), (18, 10, 0), (12, 20, -.25), (24, 20, .25)): d.bol(x, y, 6, 8, SPIN, SPIN[0]); d.lijn(18, 30, x, y - 5, SPIN[4], .8); [d.lijn(x - a * 2, y + q, x + s * 3.6 - a * 2, y + q - 2.4, SPIN[4], .4) for q in (-2, 2) for s in (-1, 1)]
    d.buis(15, 25, 6, 9, ['#8c3058', '#d86890', '#ffc0d4'], MAT); d.rect(12.5, 26, 11, 2.4, HOUT[4]); d.rect(12.5, 26, 11, .8, HOUT[5])
def erwt(d):
    for dx, dy, o in ((-1, -7, 0), (0, 5, 1)):
        m = d.vlak([(3 + dx, 13 + dy), (9 + dx, 10 + dy), (20 + dx, 13 + dy), (31 + dx, 20 + dy), (33 + dx, 24 + dy), (24 + dx, 25 + dy), (12 + dx, 21 + dy)]); d.zet(m, d.trap(.8 - (d.Y - 10 - dy) / 24, GROEN))
        if o: d.lijn(5 + dx, 14 + dy, 31 + dx, 23 + dy, GROEN[1], 5); [d.bol(9 + dx + i * 5, 14.6 + dy + i * 1.9, 3, 3, ['#2c7018', '#54a828', '#90dc48', '#ccff88', '#ffffe0'], GROEN[0]) for i in range(5)]
        else: d.lijn(6 + dx, 13 + dy, 30 + dx, 21 + dy, GROEN[5], .7)
        d.lijn(3 + dx, 13 + dy, 1 + dx, 9 + dy, GROEN[2], 1.4)
def boon(d): # vier lange, dunne bonen, schuin over elkaar
    for x0, y0, x1, y1, b in ((22, 3, 33, 21, 3), (14, 4, 30, 28, 3), (6, 7, 24, 32, 3), (3, 16, 14, 34, 2.5)):
        P = [(x0 + (x1 - x0) * t + math.sin(t * 3.14) * b, y0 + (y1 - y0) * t - math.sin(t * 3.14) * b) for t in np.linspace(0, 1, 40)]
        for q, C in ((2.7, [GROEN[0]] * 2), (1.9, GROEN[1:])): [d.bol(x, y, q - abs(n / 39 - .5) * 1.4, q - abs(n / 39 - .5) * 1.4, C, None, 1.0) for n, (x, y) in enumerate(P)]
        [d.rect(P[n][0] - .9, P[n][1] - .9, 1, 1, GROEN[5]) for n in (6, 12, 18, 25, 31)]; d.lijn(x0, y0, x0 - 2, y0 - 2.4, '#d8e8a0', 1)
def courgette(d):
    for i in range(40): t = i / 39; d.bol(7 + t * 20, 28 - t * 18 - math.sin(t * 3.1) * 2, 5.4 - t * 1.6, 5.4 - t * 1.6, SPIN[1:], SPIN[0] if i in (0, 39) else None, 1.0)
    for q in (-2.6, 0, 2.4): d.lijn(6 + q * .6, 25 + q, 25 + q * .4, 9 + q, SPIN[4], .6)
    r = np.random.default_rng(5); [d.rect(8 + t * 18 + a, 26 - t * 17 + b, .8, .8, SPIN[5]) for t, a, b in zip(r.random(16), r.random(16) * 5 - 2, r.random(16) * 5 - 2)]
    d.poly([(25, 6), (29, 3), (33, 6), (31, 10), (28, 12)], '#8ca048'); d.lijn(27, 6, 31, 8, '#d8e890', .9)
def paprika(d):
    for x, r in ((9, 7), (27, 7), (18, 8)): d.bol(x, 21, r, 12, ROOD, ROOD[0], 1.02)
    d.ovaal(7, 15, 1.6, 3.4, ROOD[5]); d.ovaal(17, 14, 1.2, 2.6, ROOD[4]); d.ovaal(18, 10.6, 8, 2.4, GROEN[1]); d.ovaal(17, 10, 6, 1.5, GROEN[3]); d.lijn(18, 10, 20, 3, GROEN[2], 2.6); d.lijn(17.4, 9, 19, 3, GROEN[4], .8)
def prei(d):
    for a, k in ((22, 1), (34, 1), (26, 2), (32, 3)): d.poly([(16, 20), (21, 21), (a + 2, 3 + abs(a - 28) * .5), (a - 3, 1 + abs(a - 28) * .5)], PREI[k]); d.lijn(18, 20, a, 3 + abs(a - 28) * .5, PREI[min(5, k + 2)], .5)
    for i in range(30): t = i / 29; d.bol(20 - t * 12, 17 + t * 13, 3.8, 3.8, ['#94b070', '#c4dc9c', '#e8f4cc', '#ffffff'] if t < .45 else ['#b8ac88', '#e4dcc0', '#fffaf0', '#ffffff'], None, 1.0)
    for a in (-3, -1, 1, 3): d.lijn(8, 31, 6 + a, 35, '#e8dcb0', .6)
def bloemkool(d):
    for x, y, r in ((6, 22, 6.5), (30, 22, 6.5), (11, 29, 6), (25, 29, 6), (18, 30, 6)): d.bol(x, y, r, r * 1.05, GROEN, GROEN[0]); d.lijn(18, 32, x, y - 4, GROEN[5], .7)
    for x, y in ((10, 12), (26, 12), (18, 8), (9, 19), (27, 19), (14, 15), (22, 15), (18, 21), (18, 14)): d.bol(x, y, 5, 4.6, ['#94805c', '#c8b88c', '#ece0bc', '#fffaec', '#ffffff'], '#a89468', 1.0); [d.rect(x + math.cos(a) * 2.6, y + math.sin(a) * 2.2, .9, .9, '#ffffff' if a > 3 else '#d4c498') for a in (1, 2.4, 3.8, 5)]
def halmen(d, C, T): # drie aren in een bosje met een lint
    for a, y0 in ((-.5, 4), (.5, 4), (0, 0)):
        P = lambda u: (18 + math.sin(a) * u, 32 - y0 * .3 - math.cos(a) * u); d.lijn(*P(0), *P(16), C[1], 2); d.lijn(*P(0), *P(16), C[3], .8)
        if not T: [d.lijn(*P(13 + n * 3), P(26)[0] + q * (4 - n), P(27)[1] + n, C[2 + n % 2], .6) for n in range(3) for q in (-1, 1)]
        top = P(28 if T else 21); d.lijn(*P(12), *P(26 if T else 20), C[0], 6.4 if T else 5.4)
        for n in range(6 if T else 5): x, y = P(12 + n * 2.8 if T else 11 + n * 2.3); [d.bol(x + q * 1.7 * math.cos(a), y + q * 1.7 * math.sin(a), 1.7, 1.5, C[2:], None, 1.15) for q in (-1, 1)]
        T and d.bol(*top, 1.2, 1.8, C[2:], C[0], 1.1)
    for x in (-5, -2, 2, 5): d.lijn(18, 28, 18 + x, 35, C[2 + (x > 0)], 1.4)
    B = ROOD if T else BLAUW; d.rect(14.5, 27, 7, 3, B[2]); d.rect(14.5, 27, 7, 1, B[4])
GRAAN = ['#5c3008', '#94580c', '#cc8c1c', '#f0bc3c', '#ffe080', '#fffbd0']; GERST = ['#5c4420', '#947038', '#c4a050', '#e4c878', '#f8e8ac', '#fffce8']; HOP = ['#2c4c10', '#54801c', '#84b030', '#b4d850', '#dcf48c', '#fcffdc']
def tarwe(d): halmen(d, GRAAN, True)
def gerst(d): halmen(d, GERST, False)
def hop(d): # twee bellen van schubben onder een blad
    d.lijn(18, 3, 9, 10, GROEN[1], 1.6); d.lijn(18, 3, 27, 13, GROEN[1], 1.6)
    for cx, cy in ((9.5, 19), (26, 23)):
        for j in range(5): [d.bol(cx + q * (3, 4.6, 4.4, 3, 0)[j], cy - 7 + j * 3.6 - abs(q) * .9, 3, 3.4, HOP[1:], HOP[0], 1.05) for q in ((-1, 1, 0) if j < 4 else (0,))]
    for x, y in ((17, 5), (23, 3), (22, 8)): d.bol(x, y, 4.2, 3.2, GROEN[1:], GROEN[0]); d.lijn(x - 3, y, x + 2, y, GROEN[4], .5)
KLEUR = dict(tarwe=GRAAN, gerst=['#102c40', '#1c5070', '#3080a4', '#58b0cc', '#a0dcec', '#ecfcff'], hop=HOP, wortel=ORANJE, sla=GROEN, tomaat=ROOD, aardbei=['#4c0c28', '#8c1c44', '#cc3868', '#f06c94', '#ffb0c4', '#fff0f4'], pompoen=['#4c2404', '#844808', '#bc7010', '#e89c28', '#ffd068', '#fff4c0'], radijs=['#500828', '#8c1848', '#c83870', '#f06ca0', '#ffb0cc', '#fff0f8'], mais=GEEL, biet=PAARS, boerenkool=['#0c2838', '#184c5c', '#2c7884', '#50a8a8', '#98dcd0', '#ecfff4'], spruitjes=['#1c3810', '#38601c', '#5c8c2c', '#8cbc48', '#c4e880', '#f8ffd8'], spinazie=SPIN, erwt=['#2c4c08', '#4c7c10', '#7cb020', '#acd848', '#dcf890', '#fcffe0'], boon=['#0c3038', '#14505c', '#207c84', '#40a8a4', '#8cd8c8', '#e8fff4'], courgette=['#4c4808', '#807c10', '#b4ac20', '#dcd448', '#f4f090', '#fffee0'], paprika=ROOD, prei=PREI, bloemkool=BLAUW)
def zakje(k): # papieren zakje met een gekleurde band, een venster met de groente en een ribbelrand boven
    d = Maat(56, 72, 1); C = KLEUR[k]; m = (d.X > 3) & (d.X < 53) & (d.Y > 5) & (d.Y < 70); pl = np.interp(d.X, [3, 6, 14, 40, 50, 53], [.55, .95, .86, .76, .56, .35]); d.zet(m, d.trap(pl + d.ruis(5, 9, 3) * .1 - .06, ['#8c6c48', '#b89468', '#dcbc8c', '#f4dcb0', '#fff4d8']))
    kop = m & (d.Y < 17); d.zet(kop, d.trap(pl - .12 + (d.Y < 7) * .2, C)); d.zet(m & (d.Y >= 17) & (d.Y < 18), RAND); d.zet(m & (d.Y >= 18) & (d.Y < 19), '#fff8e0'); [d.rect(x, 8, 1, 5, C[1]) for x in range(6, 52, 3)]; [d.rect(x + 1, 8, 1, 5, C[4]) for x in range(6, 52, 3)]; d.zet(m & (d.Y >= 62), d.trap(pl - .2, C)); d.zet(m & (d.Y >= 61) & (d.Y < 62), RAND)
    d.ovaal(28, 40, 21.5, 20, C[1]); d.zet(d.el(28, 40, 20, 18.6), d.trap(1 - d.Y / 110, ['#c8dcb0', '#e8f4cc', '#fffff0'])); q = Maat(36, 36, 1); globals()[k](q); q.rand(); d.op(q, 10, 22)
    for i, (x, y) in enumerate(((9, 65), (14, 66), (42, 66), (47, 65))): d.rect(x, y, 2, 2, C[5]); d.rect(x + 1, y + 1, 1, 1, C[2])
    d.rect(18, 65, 20, 1, C[5]); d.rect(22, 67, 12, 1, C[4]); d.poly([(47, 5), (53, 5), (53, 11)], '#00000000'[:7], 0) ; d.lijn(5, 20, 5, 60, '#fffcec'); return d
for k in KLEUR: groot('zaad-' + k, zakje(k))
# ---------- voor de tuin ----------
def molentje(m):
    d = Maat(18, 30, m); d.buis(8.2, 9, 1.6, 21, HOUT[1:], MAT if m > 1 else ([0, 1], [.8, .8]), None); cx, cy = 9, 8.5
    for i, C in enumerate((ROOD, GEEL, BLAUW, GROEN)):
        a = i * math.pi / 2 - .35; P = lambda r, t: (cx + math.cos(a + t) * r, cy + math.sin(a + t) * r); d.poly([(cx, cy), P(8, -.05), P(7, .75)], C[3]); d.poly([(cx, cy), P(7, .75), P(4, 1.25)], C[1]); d.lijn(cx, cy, *P(7.4, .1), C[4], .6)
    d.bol(cx, cy, 1.7, 1.7, MESSING, RAND if m > 1 else None, 1.1); d.rand(); return d
def bloembak(m):
    d = Maat(26, 19, m); r = np.random.default_rng(3)
    for i in range(13): d.bol(2.5 + i * 1.75, 8 - (i * 5 % 3) * 1.3, 2.6, 2.6, GROEN, None)
    for i, (x, y) in enumerate(((3, 6), (6.5, 3), (10, 6.4), (13, 2.6), (16.3, 5.8), (19.6, 3), (23, 6))):
        C = (ROOD, GEEL, WIT, PAARS)[i % 4]
        if m < 2: d.rect(x - 1, y - 1, 3, 3, C[2]); d.rect(x - 1, y - 1, 2, 2, C[4]); d.rect(x, y, 1, 1, '#ffe050' if i % 4 != 1 else '#a05010'); continue
        for k in range(6): a = k * 1.047; d.bol(x + math.cos(a) * 1.5, y + math.sin(a) * 1.5, 1.05, 1.05, C[1:], C[1])
        d.bol(x, y, .9, .9, GEEL[1:] if i % 4 != 1 else HOUT, None)
    for j in range(2): d.zet((d.X >= 1) & (d.X < 25) & (d.Y >= 9.5 + j * 4) & (d.Y < 13.5 + j * 4), d.trap(.72 - (d.Y - 9.5 - j * 4) * .11 - d.X / 90 + d.ruis(5 * m, .8 * m, 4 + j) * .22, HOUT)); d.rect(1, 9.5 + j * 4, 24, .8, HOUT[5])
    d.rect(1, 13.3, 24, .6, HOUT[0]); [(d.rect(x, 9.5, 2, 8, HOUT[2]), d.rect(x, 9.5, .7, 8, HOUT[4]), d.rect(x + .6, 11, .8, .8, HOUT[0]), d.rect(x + .6, 15, .8, .8, HOUT[0])) for x in (2, 22)]; [d.rect(x, 17.5, 2.4, 1.2, HOUT[1]) for x in (2, 21.6)]; d.rand(); return d
def vogelbad(m):
    d = Maat(22, 24, m); d.bol(11, 21.4, 7, 2, STEEN); d.buis(8.4, 11, 5.2, 10, STEEN, METAAL, None); d.bol(11, 20, 4.6, 1.7, STEEN, None); d.bol(11, 12, 4.4, 1.5, STEEN, None); d.bol(11, 8.6, 10, 4.2, STEEN, None); d.bol(11, 7.4, 10, 3.2, STEEN, None, 1.1); d.zet(d.el(11, 7.5, 8, 2.1), d.trap(.3 + (d.X - 4) / 26 + np.sin(d.X * 1.3 + d.Y * 2) * .16, WATER)); d.rect(6, 7, 3.4, .6, WATER[5])
    d.bol(16, 4.2, 2.6, 2, ['#2c4058', '#48688c', '#7ca0c0', '#c0dcec'], None); d.bol(14, 2.4, 1.6, 1.6, ['#2c4058', '#48688c', '#7ca0c0', '#c0dcec'], None); d.ovaal(15, 4.8, 1.5, 1.2, '#f08040'); d.rect(11.6, 2.2, 1.2, .8, '#f0b040'); d.rect(13.4, 1.8, .7, .7, RAND); d.poly([(17.6, 3), (21, 1.6), (18.4, 5)], '#48688c'); d.rand(); return d
VK = (ROOD, GEEL, BLAUW, WIT, GROEN)
def vlag(d, x0, y0, x1, y1, h, C): d.poly([(x0, y0), (x1, y1), ((x0 + x1) / 2, (y0 + y1) / 2 + h)], C[2]); mx, my = (x0 + x1) / 2, (y0 + y1) / 2; d.poly([(x0, y0), (mx, my), (mx, my + h)], C[3]); d.lijn(x0, y0, x1, y1, C[4], 1)
def vlaggetjes(m): # over de hele achtergevel
    d = Maat(86, 17, m); f = lambda x: 1 + math.sin(x / 86 * math.pi) * 5
    for i in range(12): x = 1.5 + i * 7; vlag(d, x, f(x) + 1, x + 5.6, f(x + 5.6) + 1, 7.5, VK[i % 5])
    [d.lijn(i, f(i), i + 1, f(i + 1), '#fff8e0', .8) for i in range(85)]; d.rand(); return d
def vlaggetjes_winkel(): # twee slingers onder elkaar, dan zie je ze goed
    d = Maat(36, 36, 2)
    for y0, k in ((2, 0), (18, 2)):
        f = lambda x: y0 + math.sin(x / 36 * math.pi) * 4.5
        for i in range(4): x = 2.2 + i * 8.2; vlag(d, x, f(x) + .5, x + 7, f(x + 7) + .5, 11, VK[(i + k) % 5])
        [d.lijn(i, f(i), i + 1, f(i + 1), '#fff8e0', .7) for i in range(35)]; [d.bol(x, f(x), 1.2, 1.2, MESSING, RAND) for x in (1.5, 34.5)]
    return d
def lampion(d, x, y, r, C): # bol van papier met ribbels en licht van binnen
    d.zet(d.el(x, y, r, r * 1.12), d.trap(1.08 - np.hypot((d.X - x) / r + .15, (d.Y - y) / r - .05) * .62 - ((d.Y - y) % (r * .45) < r * .12) * .16, C)); d.rect(x - r * .45, y - r * 1.25, r * .9, r * .28, HOUT[1]); d.rect(x - r * .45, y + r * 1.0, r * .9, r * .28, HOUT[1]); d.lijn(x, y + r * 1.2, x, y + r * 1.7, C[2], .7)
LC = ((4.6, 12, ROOD), (18.6, 18, GEEL), (32.6, 10, BLAUW))
def lampionnen(m):
    d = Maat(46, 28, m); [(d.lijn(x + 1, 0, x + 1, y - 5, '#4c3428', .7), lampion(d, x + 1, y, 5, C)) for x, y, C in LC]; d.rand(); return d
def lampionnen_winkel():
    d = Maat(36, 36, 2); f = lambda x: 2 + math.sin(x / 36 * math.pi) * 3; [d.lijn(i, f(i), i + 1, f(i + 1), '#4c3428', .8) for i in range(35)]; [(d.lijn(x, f(x), x, y - r, '#4c3428', .7), lampion(d, x, y, r, C)) for x, y, r, C in ((8, 15, 6.6, ROOD), (28, 14, 6.2, BLAUW), (18, 25, 7.4, GEEL))]; return d
# ---------- grote plannen ----------
def sproeier(m):
    d = Maat(16, 17, m); d.ligt(1, 13, 14, 2.6, BLAUW, MAT, None); d.rect(2, 15.4, 3, 1.2, BLAUW[0]); d.rect(11, 15.4, 3, 1.2, BLAUW[0]); d.buis(6.4, 6, 3.2, 7.4, CHROOM, METAAL, None); d.bol(8, 12.4, 3.4, 1.4, MESSING, None); d.ligt(1.6, 3.4, 12.8, 2.4, MESSING, METAAL, None); d.bol(8, 4.4, 2.6, 2.4, MESSING, RAND if m > 1 else None, 1.05)
    for x in (1.4, 12.6): d.rect(x, 1.6, 2, 2.4, CHROOM[2]); d.rect(x, 1.6, .7, 2.4, CHROOM[5])
    d.ligt(12.6, 11.8, 3.4, 1.6, GROEN, MAT, None); return d
def sproeier_winkel():
    d = Maat(36, 36, 2); q = sproeier(3.2); q.rand(); d.op(q, 10, 17)
    for k in (-1, 1):
        for n, (v, h) in enumerate(((17, 13), (11, 8))):
            for i in range(7): t = i / 6; x, y = 18 + k * (3.6 + t * v), 11 - math.sin(t * 2.6) * h * .8 + t * 6; r = .5 + .35 * (i % 3 == 0) + t * .35; i and y > .8 and abs(x - 18) < 17 and (d.ovaal(x, y, r, r * 1.3, WATER[2 + i % 2]), d.rect(x - r * .5, y - r * .6, .5, .5, '#ffffff'))
    return d
def maaier(m, oog=True):
    d = Maat(22, 15, m); ZW = ['#101218', '#24282f', '#404850', '#687480', '#a4b0b8']; d.zet(d.vlak([(1, 7), (3, 4), (19, 5), (21, 9), (21, 12), (1, 12)]), d.trap(.6 - (d.Y - 5) / 12, ZW)); m1 = d.vlak([(1.6, 7.6), (3, 3.4), (7, 1), (13, 1), (18, 4), (20, 8)]); d.zet(m1, d.trap(1.0 - np.hypot(d.X - 7, d.Y - 2) / 15, ORANJE)); d.lijn(3.6, 4, 8, 1.8, ORANJE[5], .7); d.rect(2, 7.6, 18.6, .7, ORANJE[1])
    d.rect(8, .4, 4, 1.4, ROOD[2]); d.rect(8, .4, 2, .6, ROOD[4]); d.rect(17.6, 6, 2.6, 2.2, '#0c3040'); d.rect(17.6, 6, 1.6, 1.2, '#90f8ff'); d.rect(13.4, 3.4, 1.4, .8, '#a0ff80')
    for x, r in ((5.4, 3.7), (17.4, 2.5)):
        d.bol(x, 14.6 - r, r, r, ZW, RAND if m > 1 else None, .8); d.bol(x, 14.6 - r, r * .5, r * .5, CHROOM[1:], None)
        if m > 1: [d.lijn(x + math.cos(a) * r * .75, 14.6 - r + math.sin(a) * r * .75, x + math.cos(a) * r, 14.6 - r + math.sin(a) * r, ZW[0], .5) for a in np.arange(0, 6.2, .52)]
    return d
def maaier_winkel():
    d = Maat(36, 36, 2); g = np.random.default_rng(2)
    for i in range(46): x = i * .8; h = 3 + g.random() * 4 + (x < 9) * 5; d.lijn(x, 35, x + g.random() * 2 - 1, 34 - h, GROEN[1 + i % 4], .8)
    q = maaier(2.9); q.rand(); d.op(q, 8, 18)
    for i in range(44): x = i * .84; d.lijn(x, 35.5, x + g.random() * 1.6 - .8, 33.6 - g.random() * 1.4 - (x < 7) * 6, GROEN[2 + i % 4], .7)
    return d
def bal(m, f=0, r=8): # discobol: rijen spiegeltjes die meedraaien
    d = Maat(20, 29, m); d.rect(9.6, 0, .9, 11, CHROOM[1]); cx, cy = 10, 19; d.rect(8.6, 9.6, 2.8, 1.8, CHROOM[3]); ny = np.clip((d.Y - cy) / r, -1, 1); w = np.sqrt(np.maximum(0, 1 - ny * ny)); nx = np.clip((d.X - cx) / r / np.maximum(w, 1e-3), -1, 1); lon = np.arcsin(nx) + f * .1; lat = np.arcsin(ny); st = .4; i, j = np.floor(lon / st).astype(int), np.floor(lat / st).astype(int); R = np.random.default_rng(8).random((40, 40))[(j + 10) % 40, (i + 10) % 40]; m_ = d.el(cx, cy, r, r)
    l = .92 - np.hypot((d.X - cx) / r + .35, (d.Y - cy) / r + .4) * .62 + (R - .5) * .55; d.zet(m_, d.trap(l, ['#1c1c3c', '#3c4474', '#7080ac', '#a8b8d8', '#dce8f8', '#ffffff'], .4))
    for lo, c in ((.86, '#ff70c0'), (.78, '#60e0ff'), (.72, '#ffe060')): d.zet(m_ & (R > lo - .05) & (R < lo) & (l < .8), c)
    if m > 1.5: d.zet(m_ & (((lon % st) < .05) | ((lat % st) < .05)), '#1c1c3c')
    return d
def bal_winkel():
    d = Maat(36, 36, 2)
    for a, c in ((.35, '#ff50b0'), (1.2, '#ffd840'), (2.0, '#50d8ff'), (2.8, '#70f070')): d.poly([(18, 20), (18 + math.cos(a - .13) * 24, 20 + math.sin(a - .13) * 24), (18 + math.cos(a + .13) * 24, 20 + math.sin(a + .13) * 24)], c, .5)
    d.al[d.al > 0] = 150; q = bal(2.6, 0, 9); q.rand(); d.op(q, 10, -12)
    for x, y, r in ((11, 9, 3.4), (28, 15, 2.6), (24, 5, 2)): d.lijn(x - r, y, x + r, y, '#ffffff', .6); d.lijn(x, y - r, x, y + r, '#ffffff', .6); d.bol(x, y, r * .35, r * .35, ['#ffffff', '#ffffff'], None)
    return d
def oven(m, f=0):
    d = Maat(28, 40, m); d.buis(17, 1, 5, 12, ['#24242c', '#44444c', '#6c7078', '#a0a8b0', '#dce4e8'], METAAL, None); d.rect(16, 0, 7, 2, '#44444c'); d.rect(16, 0, 5, .8, '#a0a8b0')
    k = d.el(14, 17, 13, 11.5) & (d.Y < 27) | ((d.X > 1) & (d.X < 27) & (d.Y > 17) & (d.Y < 27)); bh, bw = 2.6, 5; j = np.floor(d.Y / bh); u = (d.X + (j % 2) * bw / 2); R = np.random.default_rng(6).random((40, 40))[j.astype(int) % 40, np.floor(u / bw).astype(int) % 40]; voeg = ((d.Y % bh) < (.45 if m > 1 else .9)) | ((u % bw) < (.45 if m > 1 else .9)); d.zet(k, d.trap(1.0 - np.hypot((d.X - 8) / 23, (d.Y - 9) / 26) * .85 + (R - .5) * .3 - voeg * .2, BAKSTEEN))
    d.ovaal(14, 19.5, 7.6, 7.6, STEEN[1]); d.rect(6.4, 19.5, 15.2, 7.5, STEEN[1]); q = d.el(14, 19.5, 7.6, 7.6) & (d.Y < 19.5) | ((d.X > 6.4) & (d.X < 21.6) & (d.Y >= 19.5) & (d.Y < 27)); h = np.arctan2(d.Y - 19.5, d.X - 14); d.zet(q, d.trap(.7 - (d.X - 6) / 34 - (np.where(d.Y < 19.5, h * 5 % 2 < .5, d.Y % 2.6 < .6)) * .3, STEEN)); g = d.el(14, 19.8, 5.4, 5.4) & (d.Y < 19.8) | ((d.X > 8.6) & (d.X < 19.4) & (d.Y >= 19.8) & (d.Y < 26.4)); d.zet(g, d.trap(.1 + (d.Y - 14) / 13 * .8, ['#180808', '#3c1008', '#7c2008', '#c84010']))
    for i, (x, hh) in enumerate(((10.6, 5), (13, 8), (15.6, 6.4), (17.6, 4.4))):
        hh = hh + ((f + i) % 3 - 1) * 1.2; d.poly([(x - 1.7, 25.6), (x - 1.2, 25.6 - hh * .5), (x + ((f + i) % 3 - 1) * .5, 25.6 - hh), (x + 1.3, 25.6 - hh * .45), (x + 1.7, 25.6)], '#f06010'); d.poly([(x - 1, 25.6), (x, 25.6 - hh * .62), (x + 1, 25.6)], '#ffc030'); d.rect(x - .4, 25.6 - hh * .3, .8, hh * .3, '#fffcd0')
    d.ligt(9, 25, 10, 1.6, HOUT, MAT, None); d.rect(0, 27, 28, 2.6, STEEN[4]); d.rect(0, 27, 28, .7, STEEN[5]); d.rect(0, 28.9, 28, .8, STEEN[1]); b = (d.X > 1) & (d.X < 27) & (d.Y > 29.6); d.zet(b, d.trap(.62 - (d.X - 1) / 50 - ((d.Y % 3.4) < .6) * .24 - (((d.X + np.floor(d.Y / 3.4) % 2 * 3) % 6) < .6) * .2, STEEN)); d.rect(5, 31, 18, 9, '#180c0c')
    for x, y in ((8, 37.8), (12.4, 37.8), (16.8, 37.8), (20.6, 37.8), (10.2, 34.4), (14.6, 34.4), (18.8, 34.4)): d.bol(x, y, 2, 1.8, HOUT[1:], None); d.ovaal(x, y, 1.1, 1, HOUT[4]); m > 1 and d.ovaal(x, y, .5, .45, HOUT[2])
    return d
def kas(m, vol=False): # spanten van wit hout; het glas laat de planten zien
    d = Maat(44, 60, m); huis = d.vlak([(1, 18), (22, 1), (43, 18), (43, 59), (1, 59)])
    if vol: # in de winkel staan er vast tomatenplanten in
        d.zet(huis, d.trap(.9 - d.Y / 90, ['#5c98a4', '#88c0c4', '#b4e0dc', '#dcf8f0'])); d.rect(2, 50, 40, 8, HOUT[1]); d.rect(2, 50, 40, 1.4, HOUT[3])
        for x in (8, 16, 28, 36):
            d.lijn(x, 51, x, 24, HOUT[3], .8); [d.bol(x + (-1) ** i * 2.6, 48 - i * 4.4, 3.4, 2.8, GROEN, GROEN[0]) for i in range(6)]; [d.bol(x - (-1) ** i * 2.4, 45 - i * 6, 1.9, 1.8, ROOD, ROOD[0]) for i in range(4)]
    s = (d.X + d.Y * .8) % 26; d.zet(huis, '#c8f0f4', .3 if vol else .17); d.zet(huis & (s < 5), '#ffffff', .42); d.zet(huis & (s > 7) & (s < 8.6), '#ffffff', .34)
    if vol: d.al[huis] = 255
    W_ = WIT; L = lambda a, b, c, e, w=2: (d.lijn(a, b, c, e, W_[0], w + (.8 if m > 1 else 0)), d.lijn(a - .2, b - .3, c - .2, e - .3, W_[3], w * .7))
    for x in (11.5, 32.5): d.rect(x, 10, 1, 48, W_[1]); d.rect(x, 10, .6, 48, W_[3])
    for y in (18, 37): d.rect(0, y, 44, 2, W_[0]); d.rect(0, y, 44, 1.2, W_[4])
    for x in (0, 21, 42): d.rect(x, 17 if x != 21 else 2, 2, 42, W_[0]); d.rect(x, 17 if x != 21 else 2, 1.2, 42, W_[4])
    L(1, 18, 22, 1); L(43, 18, 22, 1); [L(x, 18, 22, 1.6, .8) for x in (11.5, 32.5)]; d.rect(0, 56, 44, 4, STEEN[2]); d.rect(0, 56, 44, 1.2, STEEN[5]); d.rect(0, 59, 44, 1, STEEN[0]); d.rect(18, 40, 1.8, 4, MESSING[4]); d.bol(22, 2, 1.7, 1.7, MESSING, RAND); return d
def kuip(m, deel, f=0): # deel: achter, water of voor
    d = Maat(56, 42, m); cx, cy = 28, 14
    if deel == 'achter': d.bol(cx, cy + 1, 27, 12, HOUT, None, .75); q = np.hypot((d.X - cx) / 27, (d.Y - cy) / 12); d.zet(q <= 1, d.trap(.78 - (d.X - cx) / 90 + ((np.arctan2((d.Y - cy) * 2.2, d.X - cx) * 5.5 % 1) < .14) * -.4, HOUT)); d.zet(d.el(cx, cy + .6, 23.6, 9.6), HOUT[1]); d.zet(d.el(cx, cy + 2, 23, 8.8), WATER[0])
    if deel == 'water':
        q = d.el(cx, cy + 2, 22.4, 8.2); g = np.sin(d.X * .5 + f * 1.05 + np.sin(d.Y * .9 + f)) + np.sin(d.Y * 1.5 - f * 1.05 + d.X * .16); d.zet(q, d.trap(.46 + g * .12 + (d.X - cx) / -130, WATER)); r = np.random.default_rng(5)
        for i in range(26): a, k = r.random() * 6.28, math.sqrt(r.random()) * .86; s = .5 + ((i + f) % 6) / 6 * 1.5; d.bol(cx + math.cos(a) * 21 * k, cy + 2 + math.sin(a) * 7.4 * k, s, s * .8, WATER[3:], None, 1.1)
    if deel == 'voor':
        u = (d.X - cx) / 27; bo = cy + np.sqrt(np.maximum(0, 1 - u * u)) * 11.4; m_ = (np.abs(u) < 1) & (d.Y >= bo - 1.4) & (d.Y < bo + 14.2); hoek = np.arcsin(np.clip(u, -1, 1)); v = hoek * 6.4 % 1; d.zet(m_, d.trap(.74 - np.abs(u + .3) * .42 - (v < .13) * .4 + ((v > .13) & (v < .3)) * .16 + d.ruis(1.4 * m, 9 * m, 3) * .16 - .06, HOUT)); d.zet(m_ & (d.Y < bo + .8), d.trap(1 - np.abs(u + .3) * .5, HOUT))
        for y in (3, 10.4): d.zet(m_ & (d.Y >= bo + y) & (d.Y < bo + y + 1.8), d.trap(np.interp((hoek + 1.57) / 3.14, *METAAL), CHROOM)); d.zet(m_ & (d.Y >= bo + y + 1.8) & (d.Y < bo + y + 2.5), HOUT[0])
    return d
def eendje(m): d = Maat(11, 10, m); d.bol(5, 6.4, 4.2, 2.9, GEEL[1:], None); d.poly([(1.6, 6), (0, 3), (3.6, 4.4)], GEEL[3]); d.bol(7.2, 3, 2.5, 2.4, GEEL[1:], None, 1.05); d.rect(9.4, 3, 1.6, 1.1, '#f07818'); d.rect(7.8, 2, .9, .9, RAND); return d
def hottub_winkel():
    d = Maat(56, 42, 1.28)
    for q in ('achter', 'water', 'voor'): d.op(kuip(1.28, q), 0, 0) if q != 'voor' else (d.op(eendje(1.9).rand(), 38, 8), d.op(kuip(1.28, q), 0, 0))
    v = Doek(72, 72); v.op(d, 0, 18)
    for x, y in ((18, 20), (34, 15), (26, 8), (52, 10)): [v.zet(v.el(x + math.sin(i * .9) * 2.4, y - i + 3, 1.8 - i * .1, 1.2), '#ffffff', .75) for i in range(9)]
    return v
def keuken(): # een hoekje van de nieuwe keuken: groene kastjes, marmer, rood fornuis en koperen pannen
    d = Maat(36, 36, 2); KG = ['#0c2c28', '#184c40', '#286c58', '#40947c', '#7cc8a8']; MA = ['#a8a8b0', '#d0d0d0', '#ecece8', '#ffffff']; d.zet(d.Y < 21, d.trap(.72 - ((d.X % 4 < .5) | (d.Y % 4 < .5)) * .5 + d.ruis(9, 9, 3) * .12, ['#c0b898', '#e0d8bc', '#f8f0d8', '#fffcf0']))
    d.poly([(20, 0), (34, 0), (35, 7), (19, 7)], CHROOM[1]); m = d.vlak([(20.6, 0), (33.4, 0), (34.2, 6), (19.8, 6)]); d.zet(m, d.trap(np.interp((d.X - 19) / 16, *METAAL), CHROOM)); d.rect(19, 6, 16, 1.2, MESSING[4]); d.rect(0, 3.4, 16, 1, HOUT[3]); d.rect(0, 3.4, 16, .4, HOUT[5])
    for x, r in ((3, 2.6), (8.4, 3), (13.6, 2.2)): d.lijn(x, 4, x, 8, MESSING[2], .7); d.bol(x, 9.6, r, r, ['#5c2410', '#a04c20', '#d88040', '#ffc088', '#fff0d8'], RAND)
    d.rect(0, 18, 36, 3, MA[1]); d.zet((d.Y >= 18) & (d.Y < 20), d.trap(.7 + (d.ruis(5, 5, 6, 2) - .5) * .9, MA)); d.rect(0, 20.6, 36, .8, MA[0]); d.zet(d.Y >= 21.4, d.trap(.5 - (d.Y - 21) / 60, KG))
    for x in (0, 9): d.rect(x + .8, 22.6, 7.6, 12, KG[1]); d.zet((d.X > x + 1.4) & (d.X < x + 7.8) & (d.Y > 23.2) & (d.Y < 34), d.trap(.8 - (d.X - x) / 22 - (d.Y - 23) / 40, KG)); d.rect(x + 2.6, 24.6, 4, 8, KG[1]); d.rect(x + 3, 25, 3.6, 7.6, KG[2]); d.bol(x + 7, 28, .8, .8, MESSING, RAND)
    d.rect(18.6, 17, 16.8, 18.6, RAND); d.zet((d.X > 19) & (d.X < 35) & (d.Y > 17.4) & (d.Y < 35), d.trap(.85 - (d.X - 19) / 30 - (d.Y - 17) / 60, ROOD)); d.rect(19, 17.4, 16, 1.4, CHROOM[4]); [d.bol(x, 21, 1, 1, MESSING, RAND) for x in (21.4, 24.6, 29.4, 32.6)]; d.rect(21, 24, 12, 8, RAND); d.zet((d.X > 21.6) & (d.X < 32.4) & (d.Y > 24.6) & (d.Y < 31.4), d.trap(.2 + (d.Y - 24) / 11, ['#2c0c08', '#7c2008', '#e06010', '#ffc040'])); d.ligt(21, 22.6, 12, 1, CHROOM)
    d.buis(23, 11.6, 9, 5.4, BLAUW, METAAL); d.bol(27.5, 11.6, 5, 1.2, BLAUW, RAND); d.bol(27.5, 10, 1, .9, MESSING, RAND); d.rect(21, 13, 2, 1, BLAUW[1]); d.rect(32, 13, 2, 1, BLAUW[1]); d.buis(4, 13, 4, 5, WIT, MAT); [d.lijn(6, 13, 6 + a, 9 - abs(a) * -.4, GROEN[3], .9) for a in (-3, -1, 1, 3)]; d.bol(13, 16, 2.4, 2, ROOD, RAND); return d
def bertus(): # Bertus is de tuinkabouter: hij komt uit zijn eigen plaatje
    import cv2
    f = np.array(Image.open('src/images/bertus.webp').convert('RGB')); h, w = f.shape[:2]; m = np.full((h, w), cv2.GC_PR_BGD, 'uint8'); cv2.fillPoly(m, [np.array([(int(a * w), int(b * h)) for a, b in ((.55, .05), (.74, .4), (.8, .55), (.72, .72), (.95, .98), (.08, .98), (.28, .72), (.2, .55), (.28, .4))])], int(cv2.GC_PR_FGD)); cv2.fillPoly(m, [np.array([(int(a * w), int(b * h)) for a, b in ((.55, .1), (.68, .4), (.68, .66), (.8, .97), (.2, .97), (.32, .66), (.34, .4))])], int(cv2.GC_FGD)); m[:, :int(w * .02)] = 0; m[:int(h * .02)] = 0
    cv2.grabCut(cv2.cvtColor(f, cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); a = ((m == 1) | (m == 3)).astype('uint8') * 255; a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((5, 5), 'uint8')); n, lab, st, _ = cv2.connectedComponentsWithStats(a); a[lab != 1 + np.argmax(st[1:, 4])] = 0; ys, xs = np.nonzero(a); im = Image.fromarray(np.dstack([f, a])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); k = 70 / max(im.size); q = np.array(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)).astype(float); d = Doek(q.shape[1] + 2, q.shape[0] + 2); d.a[1:-1, 1:-1] = q[..., :3]; d.al[1:-1, 1:-1] = (q[..., 3] > 130) * 255; d.a[d.al == 0] = 0; return d
groot('kabouter', bertus()); groot('molentje', molentje(2.35)); groot('bloembak', bloembak(2.7)); groot('vogelbad', vogelbad(2.9)); groot('vlaggetjes', vlaggetjes_winkel()); groot('lampionnen', lampionnen_winkel())
ZWART = ('#14141c', '#282c3c', '#444c64', '#6c7894', '#a4b4c8'); BRUIN = ('#54200c', '#84381c', '#b45c2c', '#d88444', '#f8b878')
def zit(k): # twee keer zo groot met gladde schuine randen (scale2x)
    v = Doek(k.w * 2, k.h * 2); f = np.pad(np.dstack([k.a, k.al]), ((1, 1), (1, 1), (0, 0))); P, A, B, C, D = f[1:-1, 1:-1], f[:-2, 1:-1], f[1:-1, 2:], f[1:-1, :-2], f[2:, 1:-1]; e = lambda a, b: (a == b).all(2)
    for (j, i), m, q in (((0, 0), e(C, A) & ~e(C, D) & ~e(A, B), A), ((0, 1), e(A, B) & ~e(A, C) & ~e(B, D), B), ((1, 0), e(D, C) & ~e(D, B) & ~e(C, A), C), ((1, 1), e(B, D) & ~e(B, A) & ~e(D, C), D)): u = np.where(m[..., None], q, P); v.a[j::2, i::2] = u[..., :3]; v.al[j::2, i::2] = u[..., 3]
    return v
t = Maat(36, 36, 2); [t.lijn(i * .8, 35.6, i * .8 + (i * 7 % 3) - 1, 33 - (i * 5 % 4) * .6, GROEN[2 + i % 3], .8) for i in range(45)]; t.op(zit(kip(4, ZWART)), 2, 3); groot('truus', t)
groot('sproeier', sproeier_winkel()); groot('maaier', maaier_winkel()); groot('disco', bal_winkel()); groot('oven', oven(1.8)); groot('kas', kas(1.2, True)); groot('keuken', keuken()); groot('hottub', hottub_winkel())
# ---------- op ware grootte ----------
def klein(k, w): # de kippen in de tuin zijn 14 beeldpunten breed
    im = k.img(); h = round(k.h * w / k.w); q = np.array(im.resize((w, h), Image.LANCZOS)).astype(float); d = Doek(w, h); d.a = ((q[..., :3] - 128) * 1.1 + 134).clip(0, 255); d.al = (q[..., 3] > 110) * 255.; d.a[d.al == 0] = 0; return d
for n in ('molentje', 'bloembak', 'vogelbad', 'vlaggetjes', 'lampionnen'): wereld[n] = globals()[n](1)
wereld['sproeier'] = sproeier(1).rand(); wereld['maaier'] = maaier(1).rand(); l = Doek(22, 15); l.a, l.al = wereld['maaier'].a[:, ::-1], wereld['maaier'].al[:, ::-1]; wereld['maaierL'] = l; wereld['kas'] = kas(1); wereld['eend'] = eendje(1).rand(); wereld['kuipA'] = kuip(1, 'achter').rand(); wereld['kuipV'] = kuip(1, 'voor').rand()
for f in range(6): wereld[f'water{f}'] = kuip(1, 'water', f)
for f in range(3): wereld[f'oven{f}'] = oven(1, f).rand()
for f in range(4): wereld[f'bal{f}'] = bal(1, f).rand()
for c, C in (('wit', None), ('bruin', BRUIN), ('zwart', ZWART)):
    for i, n in enumerate((4, 0, 5)): wereld[f'{c}{i}'] = klein(kip(n, C) if C else kip(n), 15)
vel('../winkel/wereld', wereld, 256)
