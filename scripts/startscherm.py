# Het startscherm: zomeravond bij het huis, met de kerk en de molen van het dorp, de moestuin en Hans bij het hek.
# Gebruik: python3 scripts/startscherm.py. Letters van het logo: Lilita One (OFL), pad naar het ttf-bestand als argument.
import sys
from PIL import ImageFont
from kunst import *
import startdelen as los, startpaar
W, H = 900, 420; HZ = 236; MOLEN = (140, 183);
KOEIEN = [(196, 262, 26, 'staat', 2, False), (380, 266, 28, 'graast', 1, True), (120, 296, 44, 'graast', 2, False), (226, 294, 46, 'staat', 1, False), (310, 297, 44, 'ligt', 1, True)] # x, grond, breedte, houding, vlekken, gespiegeld
ZON = (424, 220); rg = np.random.default_rng(4)
d = Doek(W, H, '#000000'); yy, xx = d.yy, d.xx
def leg(q, x, y, spiegel=False): # los doek erop, snel
    a, al = (q.a[:, ::-1], q.al[:, ::-1]) if spiegel else (q.a, q.al); x, y = round(x), round(y); x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + q.w), min(H, y + q.h)
    if x1 <= x0 or y1 <= y0: return
    s = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x)); k = (al[s] / 255)[..., None]; d.a[y0:y1, x0:x1] = d.a[y0:y1, x0:x1] * (1 - k) + a[s].clip(0, 255) * k
def stip(q, x, y, w, h, c): q.a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = c; q.al[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = 255
LOOF = ['#0c2026', '#123428', '#1f5230', '#357538', '#639a3c', '#a8c04c', '#f0dc7c']; LOOF = [hx(c) for c in LOOF]
def loof(w, h, bollen, zaad=1, cols=LOOF, licht=0, bloei=None, dicht=1., bl=.07): # gebladerte van losse blaadjes, avondzon van links
    q = Doek(w, h); g = np.random.default_rng(zaad); y0, y1 = min(b[1] - b[3] for b in bollen), max(b[1] + b[3] for b in bollen)
    for x, y, a, b in bollen: q.ovaal(x, y, a, b, cols[0])
    for x, y, a, b in sorted(bollen, key=lambda b: b[1] + b[3]):
        n = int(a * b * 1.15 * dicht); t, r = g.random(n) * 2 * math.pi, np.sqrt(g.random(n)); px, py = np.cos(t) * r, np.sin(t) * r; o = np.argsort(py)
        for u, v in zip(px[o], py[o]):
            l = 2.7 - u * 1.35 - v * 1.25 - ((y + v * b - y0) / (y1 - y0) - .45) * 1.3 + (g.random() - .5) * 1.6 + licht; k = int(np.clip(round(l), 1, len(cols) - 1)); X, Y = int(x + u * a), int(y + v * b); s = int(g.integers(4))
            stip(q, X + 1, Y + 1, 2, 1, cols[k - 1]); stip(q, X, Y, [3, 2, 1, 2][s], [1, 2, 2, 1][s], cols[k])
            if bloei and g.random() < bl and l > 1.6: c = bloei[int(g.integers(len(bloei)))]; stip(q, X, Y - 1, 2, 2, hx(c)); stip(q, X, Y - 1, 1, 1, hx(c) * .5 + 127)
    return q
def kroon(cx, cy, rx, ry, n, zaad, maat=.42):
    g = np.random.default_rng(zaad); l = [(cx, cy, rx * .7, ry * .7)]
    for i in range(n): a = i / n * 2 * math.pi + g.random() * .5; r = .56 + g.random() * .14; s = maat * (.8 + g.random() * .5); l.append((cx + math.cos(a) * rx * r, cy + math.sin(a) * ry * r, rx * s, ry * s))
    return l
def stam(q, x, y0, y1, br): # kronkelende stam met avondlicht aan de linkerkant
    for y in range(y0, y1): k = (y - y0) / (y1 - y0); b = br * (.8 + .5 * k ** 6 + .2 * k); m = x + math.sin(y * .05) * br * .25; r = np.arange(int(m - b), int(m + b)); u = (r - m + b) / (2 * b); l = np.interp(u, [0, .12, .5, 1], [.95, .8, .4, .08]) + np.random.default_rng((y // 3) * 7 + x).random(len(r)) * .25 - .1; c = np.array([hx(c) for c in ['#1c1018', '#3c2220', '#6c3c28', '#a8683c', '#eca85c']]); q.a[y, r] = c[np.clip((l * 5).astype(int), 0, 4)]; q.al[y, r] = 255

# ---- lucht ----
t = np.interp(yy, [0, 50, 105, 155, 195, 222, 240], [0, .16, .36, .56, .76, .92, 1]) + np.clip(1 - np.abs(xx - ZON[0]) / 520, 0, 1) * .07 * (yy / 200)
d.zet(yy < HZ + 6, d.trap(t, ['#1c1f58', '#2c2c74', '#47388c', '#6c4698', '#98549a', '#c86490', '#e87a80', '#f89a70', '#fcbc70', '#fed88c', '#fff0b8'], 1.))
for _ in range(110): x, y = int(rg.integers(0, W)), int(rg.integers(0, 90)); d.rect(x, y, 1, 1, '#ffffff' if rg.random() > .4 else '#a8a8f0', 1 - y / 100)
# wolkenbanken: lage strepen, van onderen door de zon verlicht
lijst = [(92, 26, .60), (124, 20, .565), (150, 16, .55), (180, 9, .54)]
for i, (cy, dik, g0) in enumerate(lijst):
    v = d.ruis(120, 13, 12 + i * 9, 4) - ((yy - cy) / dik) ** 2 * .16; m = v > g0 - .015; diep = np.clip((v - g0) / .13, 0, 1); onder = np.roll(v, -4, 0) < g0
    c = d.trap(.92 - diep * .8 + onder * .35, [['#503c88', '#7c4c98', '#b45c98', '#e87c88', '#ffb488'], ['#6c4894', '#a4589c', '#dc7090', '#fc9c80', '#ffd49c'], ['#a45890', '#dc7488', '#fc987c', '#ffc088', '#ffeab4'], ['#dc7c80', '#f89c78', '#fcbc80', '#ffdca0', '#fff6cc']][i], .8); d.zet(m, c)
d.gloed(*ZON, 200, '#7c3c18', .75, 7); d.gloed(*ZON, 80, '#80581c', .8, 6); d.bol(*ZON, 21, 21, ['#ffd870', '#fff0a8', '#fffbe0', '#ffffff'], None, 1.4)
# vogels in een V
for i in range(-4, 5): x, y = 392 + i * 9, 178 + abs(i) * 6 + (i > 0) * 2; d.lijn(x - 3, y - 2, x, y, '#2c2048'); d.lijn(x, y, x + 3, y - 2, '#2c2048')

# ---- verte ----
def bosrand(y0, amp, sx, zaad, cols, top):
    r = np.random.default_rng(zaad); v = np.zeros(W)
    for x in range(-6, W + 6, 5): R = amp * (.45 + r.random() * .55) * (.6 + .4 * math.sin(x / sx + zaad)); q = np.arange(W); v = np.maximum(v, np.sqrt(np.clip(1 - ((q - x) / (R * .8 + 4)) ** 2, 0, 1)) * R)
    m = (yy >= y0 - v[None]) & (yy < y0 + 10); d.zet(m, d.trap(.75 - (yy - y0 + v) / amp * .7 + d.ruis(3, 3, zaad) * .35, cols)); e = m & ~np.roll(m, 1, 0); zon = np.abs(xx - ZON[0]) < 330; d.zet(e & zon, top)
bosrand(HZ, 9, 200, 2, ['#8c4c84', '#a85c88', '#c87088'], '#fcb088')
AVOND = [hx(c) for c in ['#2c1c3c', '#44304c', '#5c5048', '#7c7848', '#b8a050', '#f0d070']]
def struik(x, y, w, h, z): w, h = int(w), int(h); leg(loof(w, h, kroon(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 9, z), z, AVOND), x - w / 2, y - h)
bosrand(HZ + 3, 12, 200, 6, ['#54305c', '#744468', '#a05c64'], '#f49c6c')
for x, h in ((20, 30), (60, 38), (92, 26), (196, 34), (392, 30), (468, 24), (500, 30)): struik(x, HZ + 5, h * 1.25, h, x)
q = los.molen(58); leg(q, MOLEN[0] - q.w / 2, HZ + 10 - q.h); q = los.kerk(.225); leg(q, 206, HZ + 22 - q.h)
for x, y, w, h in ((204, 6, 30, 26), (240, 9, 30, 15), (270, 10, 28, 12), (298, 13, 34, 17), (328, 15, 48, 52), (354, 11, 38, 36), (112, 11, 32, 17), (168, 11, 28, 18)): struik(x, HZ + y, w, h, x)
bosrand(HZ + 11, 5, 200, 11, ['#3c3450', '#544c50', '#7c6c48'], '#e8b458')

# ---- weiland met sloten ----
GR = ['#143428', '#1f4c2c', '#34692f', '#568838', '#86a43c', '#c4bc4c', '#f8dc78']; m = yy >= HZ + 5; dp = np.clip((yy - HZ - 5) / (H - HZ), 0, 1); zl = np.clip(1 - np.hypot((xx - ZON[0]) / 420, (yy - HZ) / 150), 0, 1)
d.zet(m, d.trap(.34 + zl * .52 - dp * .12 + (d.ruis(60, 5, 8, 3) - .5) * .35 + (d.ruis(2.4, 2, 9) - .5) * (.12 + dp * .32), GR, .8))
def sloot(y0, dik, buig):
    c = y0 + np.sin(xx / 90 + buig) * 3 + (xx - 300) * .012 * buig; m = (yy >= c) & (yy < c + dik); d.zet(m, d.trap(.3 + np.clip(1 - np.abs(xx - ZON[0] - (yy - c) * 3) / 130, 0, 1) * .75 + (d.ruis(14, 1, 5) - .5) * .4, ['#50408c', '#94589c', '#e07c88', '#fcac78', '#ffdc90', '#fffbdc'])); d.zet((yy >= c - 2) & (yy < c), '#28502c'); d.zet((yy >= c + dik) & (yy < c + dik + 1), '#e4cc68')
sloot(HZ + 14, 3, .4); sloot(HZ + 34, 6, -.7); sloot(HZ + 74, 10, .9)
def riet(x, y, n, z): # rietpluimen langs de sloot
    g = np.random.default_rng(z)
    for i in range(n): X = x + int(g.integers(-n, n)); h = int(g.integers(6, 15)); b = int(g.integers(-2, 3)); d.lijn(X, y + int(g.integers(3)), X + b, y - h, ['#1f4c2c', '#568838', '#c4bc4c'][i % 3]); i % 3 == 0 and d.rect(X + b, y - h - 3, 2, 5, '#7c4030')
def knotwilg(x, y, s, z):
    q = Doek(60, 74); g = np.random.default_rng(z); stam(q, 30, 34, 70, 5)
    q.ovaal(30, 35, 8, 6, '#4c3028')
    for i in range(90): a = -math.pi / 2 + (g.random() - .5) * 3.3; r = 12 + g.random() * 12 + 5 * math.cos((a + math.pi / 2) * 1.2); q.lijn(30 + math.cos(a) * 3, 35, 30 + math.cos(a) * r, 35 + math.sin(a) * r * 1.1, ['#1f4c2c', '#568838', '#86a43c', '#e0cc5c'][int(np.clip(1.6 - math.cos(a) * -1.6 + g.random(), 0, 3))])
    q.a[30:37, 24:37][q.al[30:37, 24:37] == 0] = 0; b = los.pixels(q.img(), round(60 * s), round(74 * s), 20); d.zet(d.el(x - 14 * s, y, 26 * s, 3 * s), '#1c4030', .5); leg(b, x - b.w / 2, y - b.h + 2)
for x, y, n in ((60, 276, 9), (196, 273, 7), (330, 276, 10), (520, 275, 8), (118, 312, 14), (300, 308, 12), (404, 306, 14)): riet(x, y, n, x)
g = np.random.default_rng(12) # boterbloemen, klaver en graspollen; naar voren toe groter
for i in range(900):
    y = HZ + 16 + g.random() ** .7 * 150; x = g.random() * 620; k = (y - HZ) / 150
    if d.a[int(y), int(x), 2] > d.a[int(y), int(x), 1]: continue
    if i % 3: d.rect(x, y, 1, 1 + k * 3, '#c4bc4c' if i % 2 else '#1f4c2c'); d.rect(x + 1, y + 1, 1, k * 2, '#86a43c')
    else: d.rect(x, y, 1 + (k > .45), 1 + (k > .6), ['#ffe470', '#fff4e0', '#f8a0b0'][i // 3 % 3])
for x, y, w, h, z, sp in KOEIEN: # koeien met lange schaduwen, van de zon af
    q = los.koe(w, h, z); s = 1 if x + w / 2 > ZON[0] else -1; b = y - 2; d.zet(d.vlak([(x + w * .1, b - 1), (x + w * .8, b - 1), (x + w * .8 + s * w * .55, b + w * .09), (x + w * .1 + s * w * .55, b + w * .09)]), '#1c4030', .55); leg(q, x, y - q.h, sp)
d.a[HZ + 2:HZ + 30] += (np.clip(1 - np.abs(yy - HZ - 12) / 15, 0, 1) * (d.ruis(80, 6, 21, 2) > .47) * .17)[HZ + 2:HZ + 30, :, None] * hx('#ffc890') # avondnevel

# ---- huis ----
hL, hR, hB = 560, 886, 372; cx = (hL + hR) / 2; EL, EH, NOK = hB - 78, hB - 150, 78; SCH = 52; PAN = ['#481830', '#7c2830', '#ac3e2c', '#d85e30', '#f4883c', '#ffb85c', '#ffe090']
MOS = ['#2c2c28', '#4c5030', '#74783c', '#a8a44c', '#dcc868']
def pannen(m, u, v, l, breed=9, hoog=10, k=1., zaad=6): # oud-Hollandse pannen: elke pan een bolle golf met een ronde onderrand, die over de rij eronder valt
    kol = np.floor(u / breed); f = u / breed - kol; golf = np.interp(f, [0, .2, .45, .75, 1], [0, 1.6, 2.4, .8, 0]); v = v - golf + 900 * hoog; rij = np.floor(v / hoog); e = v / hoog - rij
    g = np.random.default_rng(zaad); r = g.random((60, 120))[(rij % 60).astype(int), (kol % 120).astype(int)]; r2 = g.random((60, 120))[(rij % 60).astype(int), (kol % 120).astype(int)]
    vorm = np.interp(f, [0, .1, .28, .42, .62, .82, 1], [-.3, -.02, .2, .22, .02, -.16, -.3]) # licht op de bolling, donker in de goot ernaast
    rug = np.where(e < .14, -.5, np.where(e < .28, -.24, np.where(e > .87, .16, .06 - (e - .28) * .1))) # schaduw van de rij erboven, licht op de onderrand
    licht = l + (vorm + rug) * k + (r - .5) * .13 + (d.ruis(46, 30, zaad + 4, 2) - .5) * .24
    d.zet(m, d.trap(licht, PAN, .3)); mos = m & (d.ruis(17, 9, zaad + 8, 2) + (r2 - .5) * .3 + (e < .3) * .06 > .8); d.zet(mos, d.trap(licht * .9, MOS, .3), .8)
def vorst(x, y, rx, ry, aan): # een ronde vorstpan
    d.ovaal(x, y, rx + 1, ry + 1, '#30101c'); d.zet(d.el(x, y, rx, ry), d.trap(aan - np.hypot((xx - x) / rx + .4, (yy - y) / ry + .5) * .42, PAN[1:], .3))
apex = (cx, NOK + 52)
# schoorsteen, rook, zijvlakken
d.rect(cx + 46, 74, 26, 92, '#30101c'); m = (xx >= cx + 47) & (xx < cx + 71) & (yy >= 75) & (yy < 166); d.zet(m, d.trap(np.interp(xx, [cx + 47, cx + 52, cx + 62, cx + 63], [1, .7, .5, .2]) - ((yy % 6 == 0) | ((xx + (yy // 6 % 2) * 5) % 10 < 1)) * .2, ['#501c2c', '#8c3434', '#c45840', '#f49458'])); d.rect(cx + 43, 71, 32, 5, '#30101c'); d.rect(cx + 44, 72, 30, 3, '#e8b088'); d.rect(cx + 53, 63, 8, 8, '#a04838'); d.rect(cx + 53, 63, 2, 8, '#f8a868')
dak = [(hL - 14, EL + 10), (hL - 14, EL - 6), (cx, NOK), (hR + 14, EL - 6), (hR + 14, EL + 10), (hR - SCH, EH), (hL + SCH, EH)]; d.poly([(a + (4 if a > cx else -3), b + 3) for a, b in dak], '#28101c'); m = d.vlak(dak); sl = (EL - 6 - NOK) / (cx - hL + 14); li = xx < cx
# zijvlakken in perspectief: de rijen lopen met de nok mee naar achteren, de pannen worden naar achteren smaller
ver = np.abs(xx - cx); achter = NOK + ver * sl; voor = np.interp(ver, [0, cx - hL - SCH, cx - hL + 14], [apex[1], EH, EL + 10]); diep = np.clip((voor - yy) / np.maximum(voor - achter, 1), 0, 1); diep = diep ** 1.18
for vl, l0, z in ((m & li, .68, 6), (m & ~li, .3, 16)):
    pannen(vl, diep * 5.6 * 9, ver * 1.02, l0 - diep * .1 - ver / 1500, 9, 11, np.clip((voor - achter) / 52, .55, 1) * (1 if z == 6 else .62), z)
    rand_ = vl & (yy < achter + 2.5); d.zet(rand_, '#ffe0a0' if z == 6 else '#c06850') # de achterste rij vangt het laatste licht
for i in range(9): t = i / 8; y = NOK + 1 + t * 47; vorst(cx, y, 4 + t * 2.4, 4.6, 1.02)
d.rect(cx - 1, NOK - 15, 3, 13, '#30101c'); d.rect(cx, NOK - 14, 1, 12, '#ffd890'); d.bol(cx + .5, NOK - 8, 3, 3, ['#8c4818', '#d89838', '#ffe080', '#fffbd0'], '#30101c', 1.1)
# gevel: rode baksteen, onderaan geel
gevel = d.vlak([(hL, hB), (hL, EL), (hL + SCH, EH), (hR - SCH, EH), (hR, EL), (hR, hB)]); j = (yy // 5).astype(int); x2 = xx + (j % 2) * 6; r = rg.random((90, 90))[j, (x2 // 12).astype(int)]; voeg = (yy % 5 == 4) | (x2 % 12 == 11); lg = .62 - (xx - hL) / (hR - hL) * .24 + (r - .5) * .34 + (yy % 5 == 0) * .1; geel = (hB - yy) < 44 + np.sin(xx * .06) * 7 + (r - .5) * 22
d.zet(gevel, d.trap(lg, ['#4c1c30', '#7c2c38', '#a8423c', '#cc6044', '#ec8c54', '#ffc078'], .5)); d.zet(gevel & geel, d.trap(lg, ['#6c4040', '#94603c', '#bc8848', '#dcb060', '#f8d47c', '#fff0ac'], .5)); d.zet(gevel & voeg, d.trap(lg, ['#5c3440', '#9c6458', '#d09878', '#ecc094'], .4), .75); d.a[gevel & (yy < EH + 14)] *= .68; d.a[gevel & (yy > hB - 5)] *= .6
# schildkap
kap = d.vlak([(hL + SCH - 9, EH), (hR - SCH + 9, EH), apex]); pannen(kap, xx - cx + 450, yy - EH - 1, .66 - (xx - hL) / (hR - hL) * .3 + (yy - apex[1]) / 900)
for s in (-1, 1): d.zet(kap & (np.abs((xx - cx) * s - (yy - apex[1]) * (cx - hL - SCH + 9) / (EH - apex[1])) < 9), '#38101c', .34) # schaduw langs de hoekkepers
for s in (1, -1):
    for i in range(17, -1, -1): t = i / 17; vorst(cx + s * t * (cx - hL - SCH + 9), apex[1] + t * (EH - apex[1]) - 1, 6.4, 4.2, 1.02 if s < 0 else .72)
vorst(cx, apex[1] - 2, 7.4, 5, 1.06)
d.rect(hL + SCH - 16, EH - 1, hR - hL - 2 * SCH + 32, 8, '#30182c'); d.rect(hL + SCH - 15, EH, hR - hL - 2 * SCH + 30, 5, '#f8e4c4'); d.rect(hL + SCH - 15, EH, hR - hL - 2 * SCH + 30, 1, '#ffffff'); d.rect(hL + SCH - 15, EH + 4, hR - hL - 2 * SCH + 30, 1, '#b89098')
for a, b, s in ((hL - 14, hL + SCH + 2, 1), (hR + 14, hR - SCH - 2, -1)):
    for i in range(abs(b - a) + 1): t = i / abs(b - a); y = EL + 8 + t * (EH - EL - 8); d.rect(a + s * i, y - 1, 1, 10, '#30182c'); d.rect(a + s * i, y, 1, 7, '#fce8c8' if s > 0 else '#c8a0a4'); d.rect(a + s * i, y, 1, 1, '#ffffff' if s > 0 else '#ecc8c0')
# warm verlichte ramen en deuren
WARM = ['#b8602c', '#e89038', '#fcc050', '#ffe480', '#fffbd0']
def raam(x, y, w, h, vakken=(2, 2), lamp=0):
    d.rect(x - 5, y - 5, w + 10, h + 10, '#30182c'); d.rect(x - 4, y - 4, w + 8, h + 8, '#f0dcc0'); d.rect(x - 4, y - 4, w + 8, 1, '#ffffff'); d.rect(x + w + 2, y - 4, 2, h + 8, '#b08c90'); d.rect(x - 1, y - 1, w + 2, h + 2, '#30182c'); m = (xx >= x) & (xx < x + w) & (yy >= y) & (yy < y + h); d.zet(m, d.trap(.88 - np.hypot((xx - x - w / 2) / w, (yy - y - h * .35) / h) * .75, WARM))
    for k in (0, 1): gm = m & (np.abs(xx - (x + k * (w - 1))) < w * .24 - (yy - y) / h * w * .06); d.zet(gm, d.trap(.4 + ((xx // 2) % 3) * .2 + (.2 if k == 0 else 0), ['#a04838', '#d87848', '#f8b070']))
    for i in range(1, vakken[0]): d.rect(x + w * i / vakken[0] - 1, y, 2, h, '#f0dcc0')
    for i in range(1, vakken[1]): d.rect(x, y + h * i / vakken[1] - 1, w, 2, '#f0dcc0')
    d.rect(x - 7, y + h + 5, w + 14, 4, '#30182c'); d.rect(x - 6, y + h + 5, w + 12, 2, '#d8b8a8')
def deur(x, w, h):
    y = hB - h; d.rect(x - 6, y - 6, w + 12, h + 6, '#30182c'); d.rect(x - 5, y - 5, w + 10, h + 5, '#f0dcc0'); d.rect(x - 5, y - 5, w + 10, 1, '#ffffff'); d.rect(x - 1, y - 1, w + 2, h + 1, '#1c1c2c'); d.rect(x, y, w, h, '#1c5048'); m = (xx >= x + 3) & (xx < x + w - 3) & (yy >= y + 3) & (yy < y + 18); d.zet(m, d.trap(.8 - (xx - x) / w * .3, WARM)); [d.rect(x + 3 + i * (w - 6) / 6, y + 3, 1, 15, '#1c5048') for i in range(1, 6)]
    for k in (0, 1):
        a = x + k * w / 2; d.rect(a, y + 21, w / 2, h - 21, '#123c3c'); d.rect(a + 1, y + 22, w / 2 - 2, h - 23, '#246458'); d.rect(a + 1, y + 22, 1, h - 23, '#68b090'); m = (xx >= a + 5) & (xx < a + w / 2 - 5) & (yy >= y + 26) & (yy < hB - 24); d.rect(a + 4, y + 25, w / 2 - 8, h - 48, '#123c3c'); d.zet(m, d.trap(.95 - np.hypot((xx - x - w / 2) / w, (yy - y - h * .4) / h) * .7, WARM)); d.rect(a + 4, y + h * .52, w / 2 - 8, 2, '#246458'); d.rect(a + 5, hB - 19, w / 2 - 10, 14, '#123c3c'); d.rect(a + 6, hB - 18, w / 2 - 12, 12, '#2c7464')
    d.rect(x + w / 2 - 5, y + h * .6, 2, 7, '#ffe080'); d.rect(x + w / 2 + 3, y + h * .6, 2, 7, '#ffe080'); d.rect(x - 8, hB - 2, w + 16, 5, '#d0b0a0'); d.rect(x - 8, hB - 2, w + 16, 1, '#fff0d0')
raam(cx - 25, EH + 16, 20, 24, (1, 2)); raam(cx + 8, EH + 13, 32, 28, (2, 1)); raam(hL + 26, hB - 66, 34, 38); raam(hR - 60, hB - 66, 34, 38); deur(cx - 78, 70, 98); deur(cx + 8, 70, 98)
for x in (cx - 86, cx, cx + 86): d.lijn(x, hB - 96, x, hB - 82, '#1c1424'); d.rect(x - 2, hB - 97, 5, 1, '#1c1424')
# buitenlampen en warm licht op de gevel
for x in (cx - 92, cx + 88): d.gloed(x, hB - 72, 46, '#9c5c18', .8, 5); d.rect(x - 4, hB - 80, 9, 13, '#241828'); d.rect(x - 2, hB - 77, 5, 8, '#fff4b0'); d.poly([(x - 6, hB - 80), (x, hB - 86), (x + 7, hB - 80)], '#241828')
# klimroos tegen de linkerkant van de gevel
leg(loof(120, 150, [(18, 130, 12, 18), (14, 104, 11, 18), (18, 78, 11, 18), (26, 56, 13, 14), (42, 40, 15, 10), (62, 28, 15, 9), (82, 24, 14, 7)], 8, bloei=['#f8788c', '#ffb0a8', '#fff0dc'], bl=.12), hL - 12, hB - 146)

# ---- erf en moestuin ----
pad = np.clip(1 - np.abs(xx - (cx - 10 - (yy - hB) * 1.7)) / (92 + (yy - hB) * 1.5), 0, 1) + (d.ruis(9, 5, 31) - .5) * .12; m = (yy >= hB - 3) & (pad > .06); rij = np.floor((yy - hB) / 6); kol = np.floor((xx + (rij % 2) * 8) / 16); r = rg.random((20, 90))[np.clip(rij, 0, 19).astype(int), np.clip(kol, 0, 89).astype(int)]
d.zet(m, d.trap(.62 + (r - .5) * .35 - np.abs(xx - cx) / 900 + d.ruis(3, 2, 6) * .12, ['#5c3040', '#8c5048', '#b87850', '#e0a860', '#fcd888'])); d.zet(m & (((yy - hB) % 6 < 1) | ((xx + (rij % 2) * 8) % 16 < 1)), '#6c3c40', .7)
for x in (cx - 43, cx + 43): q = np.clip(1 - np.abs(xx - x - (yy - hB) * -.3) / (34 + (yy - hB) * .8), 0, 1) * np.clip(1 - (yy - hB) / 46, 0, 1) * (yy >= hB); d.a += (np.floor(q * 5 + d.b * .9) / 5)[..., None] * hx('#90602c') * .6
b = Doek(190, 190); stam(b, 96, 90, 186, 11); leg(b, 802, 196); leg(loof(220, 170, kroon(110, 84, 100, 74, 13, 5, .4), 5, [hx(c) for c in ['#101c2c', '#1c3430', '#345034', '#5c7038', '#98944044'[:7], '#dcbc54', '#ffe48c']], bloei=['#f8d860', '#f8f098'], bl=.03, licht=-.3), 796, 134)
b = Doek(100, 130); stam(b, 50, 50, 128, 6); leg(b, 484, 240); leg(loof(120, 100, kroon(60, 50, 50, 42, 10, 9, .42), 9, licht=.3), 474, 196)
for x, y, w, h, z, bl in [(548, 340, 74, 46, 3, ['#8c78e0', '#c0a8f8', '#f0e0ff']), (846, 344, 70, 48, 4, ['#f890b0', '#ffd0d8']), (606, 356, 40, 28, 6, ['#fff4d8', '#ffffff'])]: leg(loof(w, h, kroon(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 7, z, .46), z, bloei=bl, bl=.2), x, y)
# lampjesslinger van de boom naar het huis
for i in range(0, 100): t = i / 99; x, y = 540 + t * 40, 250 + t * 48 + math.sin(t * math.pi) * 22; d.rect(x, y, 1, 1, '#241828')
for i in range(8): t = (i + .5) / 8; x, y = 540 + t * 40, 252 + t * 48 + math.sin(t * math.pi) * 22; d.gloed(x, y + 2, 11, '#a8702c', .9, 4); d.rect(x - 1, y, 3, 4, '#fff8c8')
# bedden met groente links vooraan
def bed(x, y, w, soort, z):
    d.rect(x - 2, y + 2, w + 4, 20, '#28141c'); m = (xx >= x) & (xx < x + w) & (yy >= y - 6) & (yy < y + 12); d.zet(m, d.trap(.5 + (d.ruis(4, 2, z) - .5) * .8, ['#28141c', '#4c2424', '#744030', '#a4663c'])); m = (xx >= x) & (xx < x + w) & (yy >= y + 8) & (yy < y + 21); d.zet(m, d.trap(.62 + d.ruis(20, 1.5, z) * .3 - (yy - y - 8) / 30, ['#3c1c20', '#6c3828', '#a86438', '#dc9c54', '#ffd084']))
    for i in range(int(w // 22)):
        X = x + 12 + i * 22 + (i % 2) * 3
        if soort == 'kool': leg(loof(26, 20, [(13, 11, 11, 8), (13, 9, 7, 6)], i + z, [hx(c) for c in ['#143c3c', '#246050', '#48906c', '#84bc80', '#c8e09c', '#fcf8c0']], .6), X - 13, y - 12)
        if soort == 'pompoen': leg(loof(30, 18, [(15, 9, 13, 7)], i + z), X - 15, y - 10); d.bol(X + 2, y + 1, 9, 7, ['#903010', '#d05818', '#f48828', '#ffb850', '#ffe898'], RAND, 1.05); [d.lijn(X + 2 + a, y - 4, X + 2 + a * 1.4, y + 5, '#b84c14') for a in (-4, 0, 4)]; d.rect(X + 1, y - 9, 3, 4, '#3c6030')
        if soort == 'tomaat':
            d.lijn(X, y - 44, X, y + 2, '#a87048', 2); leg(loof(26, 46, [(13, 12, 9, 10), (12, 26, 11, 12), (13, 38, 10, 7)], i + z), X - 13, y - 44)
            for a, b in ((-6, -28), (4, -20), (-3, -12), (6, -34), (1, -4)): d.bol(X + a, y + b, 3, 3, ['#a01c20', '#e03c2c', '#ff8860', '#ffe0c0'], RAND, 1.1)
bed(326, 330, 96, 'tomaat', 3); bed(300, 368, 130, 'pompoen', 5); bed(440, 380, 72, 'kool', 8)
bed(20, 336, 160, 'kool', 11); bed(190, 342, 96, 'pompoen', 14)
# zonnebloemen
for x, y, h in [(436, 366, 78), (452, 370, 60), (424, 372, 52)]:
    d.lijn(x, y - h, x, y, '#2c5c30', 2); [leg(loof(18, 9, [(9, 4, 8, 3)], x + k), x - 16 + k * 14, y - h * (.35 + k * .22)) for k in (0, 1)]
    for a in np.linspace(0, 2 * math.pi, 15)[:-1]: d.lijn(x, y - h, x + math.cos(a) * 10, y - h + math.sin(a) * 9, '#f8b828' if math.cos(a) > .1 else '#ffe470', 2)
    d.bol(x + .5, y - h + .5, 4.6, 4.4, ['#3c1c18', '#6c3820', '#a86430'], None)
# hek vooraan, met bloemen
for x in range(-6, W, 15):
    if 636 < x < 760: continue
    d.poly([(x - 1, H), (x - 1, H - 38), (x + 4, H - 45), (x + 10, H - 38), (x + 10, H)], '#30182c'); d.poly([(x, H), (x, H - 37), (x + 4, H - 43), (x + 9, H - 37), (x + 9, H)], '#f0d4bc' if x < 560 else '#d8b4b0'); d.rect(x, H - 37, 2, 37, '#fffbe8'); d.rect(x + 7, H - 36, 2, 36, '#b48898')
for y in (H - 30, H - 11):
    for a, b in ((0, 640), (755, W)): d.rect(a, y, b - a, 6, '#30182c'); d.rect(a, y, b - a, 4, '#ecccb4'); d.rect(a, y, b - a, 1, '#ffffff')
g = np.random.default_rng(2)
for i in range(30):
    x = -20 + i * 33 + int(g.integers(-6, 6))
    if 620 < x < 745: continue
    leg(loof(48, 34, kroon(24, 19, 21, 13, 6, i, .5), i + 40, bloei=[['#f8788c', '#ffc0b8'], ['#ffffff', '#fff0b0'], ['#a88cf0', '#dcc8ff'], ['#ffb040', '#ffe080']][i % 4], bl=.16), x, H - 21 + (i % 3) * 3)
# avondkleur: iets warmer bij de zon, donkerder in de hoeken
v = np.clip(np.hypot((xx - 480) / 620, (yy - 230) / 330) - .55, 0, 1); d.a *= (1 - np.floor(v * 9 + d.b * .8)[..., None] / 9 * .55); d.gloed(*ZON, 260, '#3c1c08', .55, 7)
# Hans en Sabine, hele figuren op schaal met de deuren (startpaar.py)
wie = sys.argv[2] if len(sys.argv) > 2 else 'bank'; q = startpaar.PAAR[wie]()
if wie == 'bank': d.zet(d.el(524, 372, 58, 4), '#0c2420', .5); leg(q, 466, 375 - q.h)
else: d.zet(d.vlak([(684, 391), (736, 391), (770, 400), (724, 402)]), '#3c1c2c', .5); leg(q, 662, 395 - q.h)
kip = Image.open('src/images/spel/kip-los.webp').convert('RGBA').crop((0, 0, 34, 34)); q = Doek(34, 34); a = np.array(kip).astype(float); q.a, q.al = a[..., :3] * np.array([1.02, .92, .86]), a[..., 3]; leg(q, 706 if wie == 'bank' else 746, H - 48)
d.img().convert('RGB').save(sys.argv[3] if len(sys.argv) > 3 else 'src/images/start/avond.webp', lossless=True)

# ---- logo: dikke gouden letters met houtnerf, en een bordje aan touwtjes ----
def letters(tekst, maat, cols, zaad, rand=4, diep=6, wip=0, nerf=.3):
    f = ImageFont.truetype(sys.argv[1], maat); br = [f.getlength(c) + maat * .035 for c in tekst]; m0 = Image.new('L', (int(sum(br)) + 40, int(maat * 1.25) + 30)); g = ImageDraw.Draw(m0); x = 20.; r = np.random.default_rng(zaad)
    for i, c in enumerate(tekst): g.text((x, 6 + (r.integers(-wip, wip + 1) if wip else 0)), c, font=f, fill=255); x += br[i]
    m = np.array(m0) > 110; h, w = m.shape; q = Doek(w, h)
    def dik(m, n):
        o = np.zeros_like(m)
        for a in range(-n, n + 1):
            for b in range(-n, n + 1):
                if a * a + b * b <= n * n + 1: o |= np.roll(np.roll(m, a, 0), b, 1)
        return o
    om = dik(m, rand)
    for k in range(diep, 0, -1): q.zet(np.roll(om, k, 0), '#280c18')
    q.zet(om, '#5c1c18'); q.zet(dik(m, rand - 1), '#8c3418'); ys = np.nonzero(m.any(1))[0]; y0, y1 = ys[0], ys[-1]
    q.zet(m, q.trap(1 - (q.yy - y0) / (y1 - y0) * .8 - (q.ruis(26, 2.2, zaad, 2) > .6) * .12 * nerf / .3, cols, .8)); S = lambda a, b: np.roll(np.roll(m, a, 0), b, 1)
    q.zet(m & ~S(-2, 0), cols[1]); q.zet(m & ~S(-1, 0), cols[0]); q.zet(m & ~S(0, -2), cols[1], .7); q.zet(m & ~S(2, 0), '#fffbdc'); q.zet(m & ~S(0, 1), '#fff4c0'); return q
GOUD = ['#a03c10', '#cc6414', '#f0941c', '#fcbc34', '#ffdc60', '#fff0a0']; A = letters('FAMILY LIFE', 71, GOUD, 5, wip=2); B = letters('HAPPY HOME', 22, ['#c89058', '#e8c088', '#f8e0b0', '#fff4d8', '#ffffff'], 3, 2, 2, nerf=0)
W2, H2 = A.w + 20, 134; d = Doek(W2, H2); W, H = W2, H2; yy, xx = d.yy, d.xx; bw, bx, by = B.w - 6, 236, 88
for x in (bx + 16, bx + bw - 18):
    for y in range(66, by + 4): d.rect(x + (y // 3) % 2, y, 3, 1, '#30141c'); d.rect(x + 1, y, 1, 1, '#f0c078' if (y // 2) % 2 else '#a87040')
d.rect(bx - 2, by - 2, bw + 4, 34, '#280c18'); m = (xx >= bx) & (xx < bx + bw) & (yy >= by) & (yy < by + 29); d.zet(m, d.trap(.6 + (d.ruis(30, 1.8, 3, 2) - .5) * .9 - (yy - by) / 90 - (yy == by + 16) * .4, ['#50201c', '#803c20', '#a85c2c', '#cc8440', '#ecb068'])); d.rect(bx, by, bw, 1, '#ffd890'); d.rect(bx, by + 27, bw, 2, '#50201c')
for x in (bx + 3, bx + bw - 6):
    for y in (by + 3, by + 22): d.rect(x, y, 3, 3, '#30141c'); d.rect(x, y, 2, 2, '#ffe090')
def leg2(q, x, y): d.op(q, x, y)
leg2(B, bx - 3, by - 3); leg2(A, 4, 2)
leg2(loof(60, 40, kroon(30, 20, 26, 14, 8, 4, .5), 3, licht=.7, bloei=['#ffffff', '#f8889c', '#ffc0c8'], bl=.14), 0, 48); leg2(loof(56, 36, kroon(28, 18, 24, 13, 8, 6, .5), 6, licht=.7, bloei=['#ffffff', '#ffe080'], bl=.14), W2 - 64, 0)
d.img().save('src/images/start/logo.webp', lossless=True); print(d.w, d.h)
# ---- knoppen en wieken ----
for n, w, h, g in (('verder', 190, 62, True), ('nieuw', 132, 62, False), ('muziek', 104, 32, False)): los.bord(w, h, g).img().save(f'src/images/start/{n}.webp', lossless=True)
N = 12; fr = [los.wieken(74, i / N * math.pi / 2) for i in range(N)]; v = Image.new('RGBA', (fr[0].w * N, fr[0].h)); [v.paste(f.img(), (i * f.w, 0)) for i, f in enumerate(fr)]; v.save('src/images/start/wieken.webp', lossless=True); print('wieken', fr[0].w, fr[0].h)
