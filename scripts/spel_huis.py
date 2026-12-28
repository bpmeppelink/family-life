# Decors voor dansen, sluipen, ramen lappen en afwassen, met de borden en het vuil. Gebruik: python3 scripts/spel_huis.py [dans|sluip|raam|afwas]
import sys
from startdelen import *
W, H = 264, 176
def leg(d, q, x, y): d.op(q, round(x), round(y))
def bak(d, x, y, w, h, cols, licht=.55, lijst=2): # houten kast of lijst met schaduw
    d.rect(x - 1, y - 1, w + 2, h + 2, RAND); m = (d.xx >= x) & (d.xx < x + w) & (d.yy >= y) & (d.yy < y + h); d.zet(m, d.trap(licht + (d.ruis(2.2, 26, int(x) + 5, 2) - .5) * .5 - (d.xx - x) / w * .15, cols)); d.rect(x, y, w, 1, cols[-1]); d.rect(x, y, 1, h, cols[-2]); d.rect(x + w - 1, y, 1, h, cols[0])
DON = ['#1c0c10', '#34181a', '#543024', '#7c4a30', '#a86c40', '#d49c5c']
def vloer(d, y0, cols, vx=132, vy=20, br=26, zaad=3): # planken in perspectief
    dy = np.maximum(d.yy - vy, .5); u = (d.xx - vx) / dy * 100; k = np.floor(u / br); r = np.random.default_rng(zaad).random((200, 40)); rij = np.floor(np.log(np.maximum(dy, 1)) * 5 + r[np.clip(k + 100, 0, 199).astype(int), 0] * 3); a = r[np.clip(k + 100, 0, 199).astype(int), np.clip(rij, 0, 39).astype(int)]; f = u / br - k; m = d.yy >= y0
    q = d.ruis(5, 1.2, zaad, 2); d.zet(m, d.trap(.38 + a * .3 + (q - .5) * .35 + (d.yy - y0) / 300, cols)); d.zet(m & (f < .045), cols[0]); d.zet(m & (f >= .045) & (f < .09), cols[-1], .5); return m
def dans():
    d = Doek(W, H, '#000000'); X, Y = d.xx, d.yy; WL = 84
    dam = np.sin(X * math.pi / 11) * np.cos((Y + (np.floor(X / 11) % 2) * 11) * math.pi / 11); d.zet(Y < WL, d.trap(.36 + (np.abs(dam) > .62) * .2 + (np.abs(dam) > .86) * .14 - np.abs(X - 132) / 420 + (d.ruis(3, 3, 1) - .5) * .12, ['#280c30', '#401848', '#5c2660', '#7c3878', '#a05494', '#c87cb0']))
    for x in (0, W): d.gloed(x, 60, 70, '#30206c', .8, 5)
    # gordijnen links en rechts en een raam met avondlucht
    for s in (0, 1):
        m = (X < 24) if not s else (X >= W - 24); v = X if not s else W - 1 - X; m &= Y < WL + 2; d.zet(m, d.trap(.5 + np.sin(v * 1.15 + np.sin(Y / 24)) * .38 - Y / 400, ['#3c0818', '#6c1428', '#a02838', '#d04c50', '#f08078'])); d.zet((v >= 23) & (v < 24) & (Y < WL + 2), RAND)
    # lambrisering
    m = (Y >= WL - 18) & (Y < WL); u = (X - 2) % 30; r = np.minimum(np.minimum(u, 29 - u), np.minimum(Y - WL + 16, WL - 4 - Y)); d.zet(m, d.trap(.5 + (d.ruis(26, 1.6, 4) - .5) * .3 + (r == 3) * .25 - (r == 4) * .3, DON)); d.rect(0, WL - 20, W, 3, DON[1]); d.rect(0, WL - 20, W, 1, DON[5]); d.rect(0, WL - 3, W, 3, DON[1]); d.rect(0, WL - 3, W, 1, DON[4])
    # schilderij, plank met glazen en flessen
    bak(d, 66, 34, 34, 24, MESSING); d.rect(69, 37, 28, 18, '#3c5c94'); d.bol(88, 43, 4, 4, ['#f8b050', '#ffe890', '#fffbe0'], None); d.zet((X >= 69) & (X < 97) & (Y < 55) & (Y >= 48 + np.sin(X / 4) * 2), '#2c7058'); d.zet((X >= 69) & (X < 97) & (Y < 55) & (Y >= 51 + np.sin(X / 3 + 2)), '#5ca058')
    d.rect(162, 56, 50, 3, DON[1]); d.rect(162, 55, 50, 2, DON[4]); d.rect(162, 55, 50, 1, DON[5])
    for i, (h, c) in enumerate([(15, ['#0c3820', '#1c6838', '#48a860', '#b8f0b0']), (13, ['#4c1010', '#983028', '#e07048', '#ffd0a0']), (16, ['#142c58', '#2c5ca0', '#68a4e0', '#e0f4ff']), (12, ['#5c3808', '#b07818', '#f0c040', '#fff0b0'])]): d.buis(165 + i * 8, 55 - h + 5, 5, h - 5, c); d.buis(166 + i * 8, 55 - h, 3, 5, c)
    for i in range(3): d.buis(197 + i * 5, 49, 4, 6, ['#8c9cc0', '#c4d4f0', '#ffffff'], rand=None)
    vloer(d, WL, DON, vy=-10, br=15); d.a[WL:WL + 5] *= .6
    for x in (6, 236): # boxen
        d.poly([(x - 3, 90), (x + 25, 90), (x + 25, 94), (x - 3, 94)], '#140a12', .6); bak(d, x, 40, 22, 50, ['#0c0a12', '#1c1a26', '#2c2a38', '#444254', '#6c6a80'], .4)
        for y, r in ((52, 6), (74, 9)): d.ovaal(x + 11, y, r + 1, r + 1, '#08060c'); d.bol(x + 11, y, r, r, ['#101018', '#24242e', '#3c3c4c', '#686880', '#a8a8c0'], None, .8); d.ovaal(x + 11, y, r * .72, r * .72, '#14141c'); d.bol(x + 11, y, r * .6, r * .6, ['#181820', '#34343f', '#54545f', '#8c8c9c'], None, .85); d.bol(x + 11, y, r * .28, r * .28, ['#383844', '#9898a8', '#ffffff'], None, 1)
        d.rect(x + 9, 86, 4, 1, '#ff5060')
    d.bewaar('dans')
    # de lichtgevende dansvloer, in vier standen
    KL = [['#380c30', '#7c1c60', '#c83c8c', '#f878b8', '#ffd0e8'], ['#10184c', '#243c94', '#3c70d8', '#78b0fc', '#d8f0ff'], ['#4c2c08', '#94600c', '#e0a020', '#fcd050', '#fff8c0'], ['#083838', '#147068', '#28b098', '#70e8c0', '#dcfff0']]; q = Doek(W, 54 * 4); X, Y = q.xx, q.yy
    for f in range(4):
        y = Y - f * 54; t = (y + 34) / 88; u = (X - 132) / (.80 + t * .22); m = (y >= 0) & (y < 54) & (np.abs(u) < 132); q.zet(m, '#1c0c14'); q.zet(m & ((np.abs(u) > 129.6) | (y < 1) | (y > 51)), '#e0a850'); q.zet(m & (y > 52), '#6c3c18'); k = np.interp(y, [0, 2, 15, 31, 51, 54], [-1, 0, 1, 2, 3, 3]); j = np.floor(k); i = np.floor((u + 126) / 21); fu, fv = (u + 126) / 21 - i, k - j; g = m & (i >= 0) & (i < 12) & (j >= 0) & (j < 3) & (fu > .05) & (fv > .07)
        for c in range(4): z = g & ((i + j * 3 + f) % 4 == c); aan = 1 if c in (0, 2) else .62; q.zet(z, q.trap((.92 - np.hypot(fu - .52, fv - .52) * .95 + (np.abs(fu + fv - .55) < .07) * .3) * aan, KL[c], .7))
    q.bewaar('dansvloer')
def sluip():
    d = Doek(W, H, '#000000'); X, Y = d.xx, d.yy; WL = 112
    st = np.floor(X / 9) % 2; d.zet(Y < WL, d.trap(.46 + st * .13 + ((X % 18 - 4) ** 2 / 5 + ((Y % 16) - 8) ** 2 / 9 < 1) * .2 + (d.ruis(5, 5, 2) - .5) * .14 - Y / 700, ['#3c3458', '#58506f', '#786c8e', '#988cac', '#bcb0c8', '#e0d8e4']))
    m = (Y >= 92) & (Y < WL); u = X % 26; r = np.minimum(np.minimum(u, 25 - u), np.minimum(Y - 95, WL - 5 - Y)); d.zet(m, d.trap(.66 + (r == 3) * .2 - (r == 4) * .25, ['#6c6470', '#94889a', '#bcb0b8', '#dcd4d4', '#f4f0ec'])); d.rect(0, 91, W, 1, '#fffaf0'); d.rect(0, 92, W, 1, '#5c5060'); d.rect(0, WL - 4, W, 4, '#c8bcc0'); d.rect(0, WL - 4, W, 1, '#ffffff')
    vloer(d, WL, ['#30140c', '#542818', '#7c4024', '#a46034', '#c88448', '#e8b070'], vy=10, br=22); d.a[WL:WL + 4] *= .6
    def raam(x, y, w, h, stuk):
        d.rect(x - 5, y - 5, w + 10, h + 10, RAND); d.rect(x - 4, y - 4, w + 8, h + 8, '#e8dcd0'); d.rect(x - 4, y - 4, w + 8, 1, '#ffffff'); d.rect(x + w + 2, y - 4, 2, h + 8, '#a89ca0'); d.rect(x - 1, y - 1, w + 2, h + 2, RAND); m = (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h); d.zet(m, d.trap((Y - y) / h, ['#0c1438', '#14245c', '#243c84', '#3c5ca8'])); g = np.random.default_rng(int(x)); [d.rect(x + int(a * w), y + int(b * h * .6), 1, 1, '#e8f0ff') for a, b in g.random((9, 2))]
        d.zet(m & (Y > y + h * .8 - np.abs(np.sin(X / 5)) * 5), '#0c1c28')
        if not stuk: d.gloed(x + w * .66, y + 13, 15, '#3c4c78', .7); d.bol(x + w * .66, y + 13, 6, 6, ['#b8c0dc', '#e8ecf8', '#ffffff'], None, 1.1); d.rect(x + w / 2 - 1, y, 3, h, '#e8dcd0'); d.rect(x, y + h * .45, w, 3, '#e8dcd0'); d.rect(x, y + h * .45, w, 1, '#ffffff')
        else: # stukgeslagen: scherven langs de rand
            for p in ([(0, 0), (14, 0), (6, 12), (0, 22)], [(w, 0), (w - 10, 0), (w - 8, 14), (w, 26)], [(0, h), (0, h - 20), (9, h - 8), (16, h)], [(w, h), (w - 18, h), (w - 8, h - 12), (w, h - 18)], [(14, 0), (24, 0), (18, 7)]): p = [(x + a, y + b) for a, b in p]; q = d.vlak(p) & m; d.zet(q, '#a8c8e8', .5); d.zet(q & ((X + Y) % 9 < 2), '#ffffff', .6); [d.lijn(*p[i], *p[i + 1], '#e8f8ff') for i in range(1, len(p) - 1)]
            for i in range(22): t = i / 22; c = np.sin(i * .9) * .3 + .6; a = x + w + 1 + i * .4; [d.rect(a - math.sin((yy - y) / h * 2.6) * (10 + i * .6) + 4, yy, 1, 1, ['#8c6c94', '#b494b8', '#dcc0dc', '#f8e8f4'][int(np.clip(c * 4, 0, 3))]) for yy in range(int(y) - 6, int(y + h) + 14)]
    raam(28, 30, 34, 44, False); raam(196, 26, 36, 50, True)
    # boekenkast en lage kast met lamp
    bak(d, 88, 40, 56, 72, DON, .4); g = np.random.default_rng(5)
    for y in (44, 61, 78, 95):
        d.rect(91, y, 50, 14, '#180a0e'); x = 92
        while x < 137:
            w, h, c = int(g.integers(3, 6)), int(g.integers(9, 13)), [['#5c1418', '#b03830', '#f08060'], ['#14305c', '#3468a8', '#88b8e8'], ['#1c4828', '#408850', '#98d090'], ['#6c4408', '#c88c28', '#f8d878'], ['#4c4038', '#a89880', '#f0e4c8'], ['#3c1848', '#7c4090', '#c890d8']][int(g.integers(6))]
            if g.random() < .12: x += 4; continue
            d.rect(x, y + 14 - h, w, h, c[1]); d.rect(x, y + 14 - h, 1, h, c[2]); d.rect(x + w - 1, y + 14 - h, 1, h, c[0]); d.rect(x, y + 16 - h, w, 1, c[2]); x += w
        d.rect(90, y + 14, 52, 2, DON[3]); d.rect(90, y + 14, 52, 1, DON[5])
    bak(d, 150, 88, 38, 26, DON, .5); [(d.rect(153, y, 32, 9, DON[2]), d.rect(153, y, 32, 1, DON[4]), d.bol(169, y + 5, 1.6, 1.6, MESSING, None)) for y in (91, 102)]; d.buis(165, 74, 6, 14, ['#1c3c5c', '#3c78a0', '#88c4dc', '#e8fcff']); d.poly([(158, 75), (163, 60), (173, 60), (178, 75)], RAND); d.zet(d.vlak([(159, 74), (164, 61), (172, 61), (177, 74)]), d.trap(1 - (X - 158) / 26, ['#a86c48', '#d8a070', '#f8d8a0', '#fff4d0']))
    # vloerkleed, maanlicht en de losse planken
    m = d.vlak([(10, 168), (22, 124), (74, 124), (72, 168)]); e = d.vlak([(14, 165), (25, 127), (71, 127), (69, 165)]); d.zet(m, d.trap(.5 + (d.ruis(2, 2, 7) - .5) * .5, ['#4c1820', '#7c2c34', '#a84448', '#d07060'])); d.zet(e, d.trap(.5 + (d.ruis(2, 2, 8) - .5) * .5, ['#1c2c50', '#2c4878', '#4870a0'])); d.zet(e & (np.abs(np.hypot((X - 46) / 20, (Y - 146) / 13) - .8) < .12), '#e0b060')
    d.zet(d.vlak([(46, 118), (70, 118), (94, 170), (58, 170)]) & (Y >= WL), '#a8b8e8', .26)
    for x in (84, 138):
        d.rect(x - 2, 132, 17, 38, '#1c0a08'); m = (X >= x) & (X < x + 13) & (Y >= 133) & (Y < 168); d.zet(m, d.trap(.62 + (d.ruis(1.6, 14, x, 2) - .5) * .7, ['#54301c', '#845030', '#b87c48', '#e0ac68', '#fcdc9c'])); d.rect(x, 133, 13, 1, '#fff0c0'); [d.rect(x + a, b, 2, 2, '#30201c') for a in (2, 9) for b in (136, 163)]
    g = np.random.default_rng(8)
    for i in range(16): x, y = 190 + int(g.integers(0, 52)), 116 + int(g.integers(0, 20)); d.poly([(x, y), (x + 4, y - 2), (x + 3, y + 1)], '#a8d0f0'); d.rect(x + 1, y - 1, 1, 1, '#ffffff')
    d.bewaar('sluip')
def spons(): # schuurspons met schuim
    v = Verf(40, 34); X, Y = v.xx, v.yy; m = v.m([(5, 12), (33, 9), (36, 12), (36, 25), (33, 28), (6, 30), (3, 27), (3, 15)]); v.leg(m, '#f8c830', v.bolling(m, 3)); g = np.random.default_rng(3)
    for _ in range(26): x, y, r = 5 + g.random() * 29, 19 + g.random() * 9, .6 + g.random() * 1.1; v.leg(m & (np.hypot(X - x, (Y - y) * 1.3) < r), '#c07c10'); v.leg(m & (np.hypot(X - x + .3, (Y - y + .5) * 1.3) < r * .4), '#8c5008')
    t = v.m([(5, 11), (33, 8), (36.5, 11), (36.5, 16), (34, 17.5), (6, 19.5), (3, 17), (3, 14)]); v.leg(t, '#3c9c50', v.bolling(t, 2) + np.asarray(Image.fromarray((g.random((68, 80)) * 255).astype('uint8')).resize((320, 272)), float) / 255 * .5 - .25)
    for x, y, r in ((9, 10, 5), (17, 7, 6), (26, 8, 5), (33, 12, 3.6), (21, 11, 4), (5, 15, 3), (13, 13, 3)): m = np.hypot(X - x, Y - y) < r; v.leg(m, '#d8f0fc', v.bolling(m, 1.6)); v.leg(np.hypot(X - x + r * .35, Y - y + r * .4) < r * .24, '#ffffff')
    return v.klein(40, 34, '#1c2438')
def raam():
    d = Doek(W, H, '#000000'); X, Y = d.xx, d.yy; d.steen(0, H, ['#5c2024', '#8c3430', '#b84c3c', '#d86c50', '#f09870'], '#d0ac94', 8, 20)
    d.gloed(0, 0, 260, '#50301c', .6, 6); d.rect(230, 6, 5, 152, '#3c1418', .5); d.rect(36, 6, 196, 156, RAND)
    d.rect(38, 8, 188, 150, '#f4ece0'); [d.rect(38 + i, 8, 1, 150, c) for i, c in ((0, '#ffffff'), (1, '#ffffff'), (8, '#c8bcb0'))]; [d.rect(218 + i, 8, 1, 150, c) for i, c in ((0, '#ffffff'), (6, '#c0b4ac'), (7, '#a89c98'))]
    def hout(x, y, w, h): d.rect(x, y, w, h, '#0c2820'); m = (X >= x + 1) & (X < x + w - 1) & (Y >= y + 1) & (Y < y + h - 1); d.zet(m, d.trap(.5 + (d.ruis(9 if w > h else 2, 2 if w > h else 9, 5) - .5) * .35, ['#143c30', '#205844', '#30785c', '#54a080', '#98d4b4'])); d.rect(x + 1, y + 1, w - 2, 1, '#98d4b4'); d.rect(x + 1, y + 1, 1, h - 2, '#6cb494')
    hout(48, 18, 168, 130); x0, y0, x1, y1 = 56, 26, 208, 140; m = (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1)
    # kamer: warm behang, lamp, bank met kussens, boekenplank, plant, kat
    d.zet(m, d.trap(.52 + (np.floor(X / 8) % 2) * .1 - np.hypot(X - 132, Y - 58) / 260 + (d.ruis(3, 3, 1) - .5) * .1, ['#1c2c48', '#2c4464', '#446484', '#6c8ca4', '#a0b8bc'])); g = Doek(W, H)
    k = m & (Y >= 118); d.zet(k, d.trap(.5 + (d.ruis(16, 1.4, 6) - .5) * .6, HOUT)); d.rect(x0, 117, 152, 2, '#f0dcc0')
    oud = d.a.copy(); d.gloed(132, 52, 62, '#90602c', .95, 7); d.a[~m] = oud[~m]; d.rect(131, 26, 2, 14, '#1c1418'); d.poly([(114, 57), (124, 39), (140, 39), (150, 57)], RAND); d.zet(d.vlak([(115, 56), (125, 40), (139, 40), (149, 56)]), d.trap(1.05 - np.abs(X - 128) / 40 + (X % 5 < 1) * -.15, ['#b05c20', '#e09838', '#fcd068', '#fff4b8'])); d.rect(114, 56, 36, 2, '#fffbe0')
    bak(d, 158, 62, 40, 3, HOUT, .6); [(d.rect(160 + i * 4, 62 - h, 3, h, c), d.rect(160 + i * 4, 62 - h, 1, h, '#ffe8c0')) for i, (h, c) in enumerate([(11, '#b03830'), (9, '#3468a8'), (12, '#c88c28'), (10, '#408850'), (8, '#7c4090'), (11, '#a89880')])]; d.buis(188, 54, 6, 8, ['#8c3c1c', '#d07840', '#f8b878'])
    BK = ['#4c1428', '#7c2840', '#a84458', '#d07080', '#f0a8a8']
    v = Verf(92, 60); [v.leg(q, '#a84458', v.bolling(q, 4)) for q in (v.m([(8, 14), (14, 5), (46, 3), (78, 5), (84, 14), (84, 50), (8, 50)]), v.m([(8, 32), (46, 29), (84, 32), (84, 50), (8, 50)]), v.m([(1, 24), (7, 18), (14, 22), (16, 52), (2, 52)]), v.m([(91, 24), (85, 18), (78, 22), (76, 52), (90, 52)]))]; q = v.m([(20, 14), (36, 12), (39, 28), (22, 31)]); v.leg(q, '#f0c050', v.bolling(q, 3)); q = v.m([(54, 13), (70, 14), (69, 31), (53, 29)]); v.leg(q, '#48a098', v.bolling(q, 3)); v.leg(q & (np.abs((v.xx + v.yy) % 6 - 3) < .8), '#d8f0e0'); leg(d, v.klein(92, 30), 86, 72)
    v = Verf(34, 48); 
    for a, L in ((-1.5, 26), (-1.1, 24), (-2.0, 25), (-.7, 18), (-2.5, 19), (-1.8, 30), (-1.3, 31)): x, y = 17, 34; ex, ey = x + math.cos(a) * L * .6, y + math.sin(a) * L; q = v.m([(x - 1, y), (x + (ex - x) * .4 - 4, y + (ey - y) * .55), (ex, ey), (x + (ex - x) * .6 + 4, y + (ey - y) * .5), (x + 1, y)]); v.leg(q, '#3c8c48', v.bolling(q, 1.6) + math.cos(a) * -.2)
    q = v.m([(8, 33), (26, 33), (23, 47), (11, 47)], False); v.leg(q, '#c86838', v.bolling(q, 2.5)); q = v.m([(7, 31), (27, 31), (27, 35), (7, 35)], False); v.leg(q, '#e08850', v.bolling(q, 1)); leg(d, v.klein(34, 28), 178, 92)
    for s in (0, 1): # gordijnen
        t = (Y - y0) / 114; br = 27 - 12 * np.sin(np.clip(t * 1.25, 0, 1) * math.pi) + t * 3; z = X - x0 if not s else x1 - 1 - X; c = m & (z < br); d.zet(c, d.trap(.62 + np.sin(z / br * 15) * .3 - s * .12, ['#a87c5c', '#d0a880', '#ecd0a8', '#fff0d0', '#ffffff'])); d.zet(c & (z >= br - 1), '#7c543c'); d.zet(c & (np.abs(t - .62) < .02), '#c84848')
    leg(d, kat(), 60, 95); [d.rect(x0, y0 + i, 152, 1, '#0c1828', .5 - i * .1) for i in range(5)]; [d.rect(x0 + i, y0, 1, 114, '#0c1828', .5 - i * .1) for i in range(5)]
    d.rect(30, 152, 204, 13, RAND); d.zet((X >= 31) & (X < 233) & (Y >= 153) & (Y < 164), d.trap(.7 - (Y - 153) / 16 + (d.ruis(8, 2, 9) - .5) * .3, ['#50586c', '#7c8498', '#a8b0c0', '#d0d8e0', '#ffffff'])); d.bewaar('raam')
    f = Doek(W, H);
    for a in ((103, 20, 7, 126), (154, 20, 7, 126), (50, 61, 164, 8)): d.a[:] = 0; d.al[:] = 0; hout(*a); f.zet(d.al > 0, d.a)
    for x, w in ((82, 8), (95, 3), (182, 10)): q = f.vlak([(x, 26), (x + w, 26), (x + w - 28, 140), (x - 28, 140)]) & (f.al == 0); f.a[q] = 255; f.al[q] = 44
    f.bewaar('raam-voor')
    # vuil: grijze waas met regendruppels, spetters en een vogelpoepje
    u = Doek(152, 114); n = u.ruis(30, 24, 3, 4); u.a[:] = u.trap(.45 + (n - .5) * 1.1 + (u.ruis(2, 2, 5) - .5) * .3, ['#5c5038', '#7c6c4c', '#988860', '#b4a47c', '#ccc09c'], 1.); u.al[:] = 132 + np.floor(n * 6 + u.b * .8) * 12; g = np.random.default_rng(6)
    for i in range(34): x, y, r, l = g.random() * 152, g.random() * 95, 1 + g.random() * 2.2, 6 + g.random() * 30; m = (np.hypot(u.xx - x, u.yy - y) < r) | ((np.abs(u.xx - x - np.sin(u.yy / 4) * .8) < .9) & (u.yy < y) & (u.yy > y - l)); u.a[m] = hx('#5c4c30'); u.al[m] = 215; q = np.hypot(u.xx - x + .8, u.yy - y + .8) < r * .4; u.a[q] = hx('#dcd0a8')
    for x, y, r in ((30, 88, 9), (104, 30, 11), (70, 60, 7), (134, 84, 8)): a = np.arctan2(u.yy - y, u.xx - x); m = np.hypot(u.xx - x, u.yy - y) < r * (.6 + .35 * np.sin(a * 7 + x) * np.sin(a * 3 + 1)); u.a[m] = u.trap(.7 - np.hypot(u.xx - x + 2, u.yy - y + 2) / r * .6, ['#3c2c18', '#54401f', '#74582c', '#94784c'])[m]; u.al[m] = 235
    for x, y in ((46, 20), (118, 58)): m = (np.hypot((u.xx - x) / 5, (u.yy - y) / 4) < 1) | ((np.abs(u.xx - x) < 1.6) & (u.yy > y) & (u.yy < y + 15)); u.a[m] = u.trap(.9 - (u.xx - x + 4) / 14, ['#a09888', '#d8d4c4', '#ffffff'])[m]; u.al[m] = 245; u.rect(x - 1, y - 1, 2, 2, '#58584c')
    u.bewaar('raam-vuil')
def kat():
    v = Verf(48, 46); O = '#e8904c'; ST = lambda m: v.leg(m & (np.sin(v.yy * 1.35 + np.sin(v.xx * .4)) > .55), '#b85c28', v.bolling(m, 3))
    q = v.m([(30, 40), (40, 37), (46, 40), (44, 44), (34, 45)]); v.leg(q, O, v.bolling(q, 2)); ST(q); q = v.m([(12, 28), (18, 20), (28, 22), (36, 32), (36, 44), (10, 45), (9, 36)]); v.leg(q, O, v.bolling(q, 4)); ST(q); q = v.m([(14, 30), (21, 29), (22, 42), (14, 43)]); v.leg(q, '#fff0dc', v.bolling(q, 2))
    for x in (13, 21): q = v.m([(x - 3, 40), (x + 3, 40), (x + 4, 45), (x - 4, 45)]); v.leg(q, '#fff0dc', v.bolling(q, 1.4))
    for p in ([(8, 14), (9, 3), (16, 9)], [(27, 14), (27, 3), (19, 9)]): q = v.m(p, False); v.leg(q, O, v.bolling(q, 1)); q = v.m([((a * 3 + 17.5) / 4, (b * 3 + 12) / 4 + 1) for a, b in p], False); v.leg(q, '#f0a8a0')
    q = v.m([(6, 17), (9, 9), (18, 7), (27, 9), (30, 17), (26, 25), (18, 27), (10, 25)]); v.leg(q, O, v.bolling(q, 3)); [v.leg(q & (np.abs(v.xx - x) < .9) & (v.yy < 12), '#b85c28') for x in (14.5, 18, 21.5)]; v.leg(q & (np.hypot((v.xx - 18) / 6, (v.yy - 22) / 4) < 1), '#fff0dc')
    for x in (12.6, 23.4): v.leg(np.hypot((v.xx - x) / 2.8, (v.yy - 16) / 2.5) < 1, '#a8d048'); v.leg(np.hypot((v.xx - x) / .9, (v.yy - 16) / 2.2) < 1, '#181014'); v.leg(np.hypot(v.xx - x + 1, v.yy - 15) < .6, '#ffffff')
    v.leg(v.m([(16.4, 19.6), (19.6, 19.6), (18, 21.4)], False), '#d86868'); v.leg((np.abs(v.yy - 22.6 - np.abs(np.abs(v.xx - 18) - 1.6) * -.5) < .4) & (np.abs(v.xx - 18) < 3), '#7c3c28'); [v.leg((np.abs(v.yy - 20.5 - (v.xx - 18) * k) < .25) & (np.abs(v.xx - 18) > 6) & (np.abs(v.xx - 18) < 13), '#fff8ec') for k in (-.12, .12)]; return v.klein(48, 30)
def afwas():
    d = Doek(W, H, '#000000'); X, Y = d.xx, d.yy; d.tegels(0, 36, 16, ['#6c9c98', '#94c0b8', '#c0dcd0', '#e4f0e4', '#ffffff'], '#8ca8a0', 4, .1); g = np.random.default_rng(3); d.planken(36, H, 14, HOUT, 5, 90, .1); d.a[36:39] *= .6; d.a *= 1
    ST = ['#3c4458', '#646e84', '#8c98ac', '#b4c0d0', '#dce4ec', '#ffffff']
    def bakje(x, y, w, h, r, c, k=1.): # afgeronde rechthoek
        qx, qy = np.maximum(0, np.maximum(x + r - X, X - (x + w - 1 - r))), np.maximum(0, np.maximum(y + r - Y, Y - (y + h - 1 - r))); m = np.hypot(qx, qy) <= r; m &= (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h); d.zet(m, c, k); return m
    bakje(36, 22, 196, 154, 12, '#1c0c10', .45); bakje(36, 20, 192, 152, 11, RAND); bakje(37, 21, 190, 150, 10, d.trap(.72 + np.sin((X + Y) / 23) * .16 + (d.ruis(40, 1, 2) - .5) * .2, ST)); bakje(44, 28, 176, 136, 12, ST[5]); bakje(45, 29, 175, 135, 12, ST[0]); bakje(46, 30, 172, 132, 11, d.trap(.35 + (Y - 30) / 200, ST))
    n = d.ruis(24, 14, 7, 3); golf = np.abs(np.sin(X / 9 + n * 9) + np.sin(Y / 7 + n * 7 + 1)); wm = bakje(48, 34, 168, 128, 10, d.trap(.52 - (golf < .16) * -.4 - (Y - 30) / 420 + (n - .5) * .5, ['#0c3c6c', '#145c94', '#2484bc', '#48acd8', '#88d4ec', '#d8f8ff'], .8)); d.zet(wm & (Y < 39), '#0c3050', .45); W_ = wm
    # kraan en knoppen
    d.buis(125, 0, 14, 17, CHROOM); d.ligt(121, 14, 22, 5, CHROOM); d.buis(127, 18, 10, 9, CHROOM); d.ovaal(132, 27, 4, 1.4, '#142030')
    for x, c in ((102, '#e84838'), (162, '#4888e0')): d.bol(x, 11, 8, 7, CHROOM); [d.bol(x + a, 11 + b, 2.6, 2.6, CHROOM) for a, b in ((-8, 0), (8, 0), (0, -7), (0, 7))]; d.bol(x, 11, 3, 3, [c, c, '#ffffff'], RAND, 1.)
    # fles afwasmiddel, borstel en theedoek
    v = Verf(26, 60); q = v.m([(5, 20), (9, 15), (17, 15), (21, 20), (22, 34), (20, 42), (22, 56), (20, 59), (6, 59), (4, 56), (6, 42), (4, 34)]); v.leg(q, '#3cac50', v.bolling(q, 4)); v.leg(q & (v.xx > 7) & (v.xx < 9) & (v.yy > 20) & (v.yy < 54), '#c8ffc0'); e = q & (np.hypot((v.xx - 13) / 7.6, (v.yy - 34) / 9) < 1); v.leg(e, '#fff4c8', v.bolling(q, 4)); 
    for a in range(10): v.leg(e & (np.abs((v.xx - 13) * math.sin(a * .628) - (v.yy - 34) * math.cos(a * .628)) < .6) & (np.hypot(v.xx - 13, v.yy - 34) < 6), '#f0b020')
    v.leg(np.hypot(v.xx - 13, v.yy - 34) < 3.4, '#f8c830'); q = v.m([(9, 7), (17, 7), (18, 15), (8, 15)], False); v.leg(q, '#f0f0e8', v.bolling(q, 2)); q = v.m([(11, 1), (15, 1), (15.5, 7), (10.5, 7)], False); v.leg(q, '#e04838', v.bolling(q, 1)); leg(d, v.klein(26, 28), 5, 44)
    v = Verf(24, 84); q = v.m([(10, 26), (14, 26), (15, 78), (12, 82), (9, 78)]); v.leg(q, '#d89c58', v.bolling(q, 1.6)); q = v.m([(3, 8), (12, 3), (21, 8), (21, 24), (12, 29), (3, 24)]); v.leg(q, '#f8f0d8', v.bolling(q, 3) + ((np.floor(v.xx * 1.2) + np.floor(v.yy * 1.2)) % 2) * .3 - .15); q &= np.hypot(v.xx - 12, v.yy - 16) < 6; v.leg(q, '#4888d0', .1); leg(d, v.klein(24, 20), 236, 40)
    d.bewaar('afwas')
    s = {'spons': spons()}
    for i, (c, n) in enumerate((('#3c68b8', 'b0'), ('#c84840', 'b1'), ('#489048', 'b2'))): # borden met bloemrand
        v = Verf(104, 104); X, Y = v.xx - 52, v.yy - 52; r = np.hypot(X, Y / .96); hk = np.arctan2(Y, X); lg = np.where(r > 33, -(X + Y) / np.maximum(r, 1) * .1, (X + Y) / np.maximum(r, 1) * np.clip(r / 33, 0, 1) ** 5 * .28); m = r < 50; v.leg(m, '#f4f4fa', lg + .02); v.leg((np.abs(r - 47.6) < 1), c, lg); v.leg((np.abs(r - 35.4) < .6), c, lg); v.leg((np.abs(r - 33.4) < 1.2), '#b8c0d4', -lg)
        for a in range(12): t = a * math.pi / 6; x, y = math.cos(t) * 41.4, math.sin(t) * 41.4 * .96; [v.leg(np.hypot(X - x - math.cos(b) * 2.1, Y - y - math.sin(b) * 2.1) < 1.6, c, .1) for b in np.arange(5) * 1.257]; v.leg(np.hypot(X - x, Y - y) < 1.2, '#f8d048'); t += math.pi / 12; x, y = math.cos(t) * 41.4, math.sin(t) * 41.4 * .96; q = np.hypot(((X - x) * math.cos(t) + (Y - y) * math.sin(t)) / 1.4, (-(X - x) * math.sin(t) + (Y - y) * math.cos(t)) / 3.4) < 1; v.leg(q, '#489860', .1)
        v.leg((r < 30) & (np.abs(X * .8 + Y * .5 + 14) < 2.4) & (X < 6), '#ffffff'); s[n] = v.klein(104, 40, '#38405c')
    def saus(v, cs, zaad, n, rmax): # dikke saus met glans
        g = np.random.default_rng(zaad); m = np.zeros(v.al.shape, bool)
        for _ in range(n): a, q, r = g.random() * 6.28, math.sqrt(g.random()) * rmax, 3 + g.random() * 8; m |= np.hypot(v.xx - 48 - math.cos(a) * q, (v.yy - 46 - math.sin(a) * q) * 1.1) < r
        k = v.bolling(m, 2.4); v.leg(m, cs[1], k + np.asarray(Image.fromarray((g.random((23, 24)) * 255).astype('uint8')).resize((v.w * K, v.h * K), Image.BICUBIC), float) / 255 * .6 - .3); return m, g
    v = Verf(96, 92); m, g = saus(v, ['#8c2010', '#d04824'], 4, 26, 27)
    for i in range(15): # slierten spaghetti
        x, y, a = 48 + g.normal() * 13, 46 + g.normal() * 12, g.random() * 6.28; p = []
        for _ in range(26): a += (g.random() - .5) * .9; x += math.cos(a) * 1.9; y += math.sin(a) * 1.9; p.append((x, y)); 
        p = [(x, y) for x, y in p if np.hypot(x - 48, y - 46) < 40]; [v.leg(np.hypot(v.xx - x, v.yy - y) < 1.5, '#b87820') for x, y in p]; [v.leg(np.hypot(v.xx - x + .3, v.yy - y + .4) < .95, '#fcdc80') for x, y in p]
    for _ in range(9): x, y = 48 + g.normal() * 15, 46 + g.normal() * 14; q = np.hypot(v.xx - x, v.yy - y) < 3.2; v.leg(q, '#8c4020', v.bolling(q, 1.4)); q = np.hypot((v.xx - x - 9) / 2.4, v.yy - y - 3) < 1; v.leg(q, '#3c8c38', .1)
    s['v0'] = v.klein(96, 34, '#6c1c10')
    v = Verf(96, 92); m, g = saus(v, ['#4c2408', '#8c5020'], 9, 24, 28)
    for _ in range(9): x, y, a = 48 + g.normal() * 16, 46 + g.normal() * 14, g.random() * 3; c, z = math.cos(a), math.sin(a); q = (np.abs((v.xx - x) * c + (v.yy - y) * z) < 5) & (np.abs(-(v.xx - x) * z + (v.yy - y) * c) < 1.9); v.leg(q, '#f0c050', v.bolling(q, 1.2))
    for _ in range(8): x, y = 48 + g.normal() * 17, 46 + g.normal() * 15; q = np.hypot(v.xx - x, v.yy - y) < 2.6; v.leg(q, '#e87830', v.bolling(q, 1.2))
    s['v1'] = v.klein(96, 34, '#30140c')
    v = Verf(96, 92); m, g = saus(v, ['#3c5810', '#88a438'], 15, 28, 28)
    for _ in range(26): x, y = 48 + g.normal() * 15, 46 + g.normal() * 14; q = np.hypot(v.xx - x, v.yy - y) < 2.3; v.leg(q, '#58a030', v.bolling(q, 1.1) + .1)
    for _ in range(6): x, y = 48 + g.normal() * 15, 46 + g.normal() * 14; q = np.hypot((v.xx - x) / 3.8, v.yy - y) < 1.9 / 1; v.leg(q, '#d0685c', v.bolling(q, 1.4)); v.leg(q & (np.hypot((v.xx - x) / 2.4, v.yy - y) < 1.1), '#f0a088')
    s['v2'] = v.klein(96, 34, '#28380c')
    for i, r in enumerate((3, 5, 7)): q = Doek(18, 18); m = q.el(9, 9, r, r); a = np.hypot(q.xx - 9, q.yy - 9) / r; q.a[m] = hx('#b8ecff'); q.al[m] = np.where(a[m] > .74, 210, 70); z = q.el(9 - r * .38, 9 - r * .42, r * .26, r * .26); q.a[z] = 255; q.al[z] = 255; z = q.el(9 + r * .4, 9 + r * .45, r * .16, r * .16); q.a[z] = 255; q.al[z] = 220; s[f'bel{i}'] = q
    vel('huis-los', s, 312)
if __name__ == '__main__': [f() for n, f in (('dans', dans), ('sluip', sluip), ('raam', raam), ('afwas', afwas)) if len(sys.argv) < 2 or n in sys.argv]
