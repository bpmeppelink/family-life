# Tekent de schatkaart van Bertus: vijf gescheurde stukken perkament op een houten tafel. Schrijft src/images/kaart/1..5.webp (n = stukken die je al hebt).
# Gebruik: python3 scripts/schatkaart.py
import math, os
import numpy as np
from PIL import Image
from kunst import Doek, hx
W, H = 216, 248; X0, Y0, X1, Y1 = 9, 9, 206, 238 # papier
INKT, INKT2, ROOD = '#43200e', '#7a4a26', '#c42418'
GRAS = ['#7c8440', '#96a04c', '#b0b45c', '#c8c474']; STEEN = ['#a8885c', '#c4a474', '#dcc08c', '#ecd8a8']; PAN = ['#8c3818', '#b04c20', '#cc6830', '#e08c4c']
BLAD = ['#3c5420', '#58742c', '#7c9838', '#a4b84c', '#ccd46c']; HOUT = ['#6c4020', '#8c5830', '#b07c48', '#d0a068']; ZWART = ['#201a1c', '#342a2a', '#4c3e3a', '#6a5850']
q = Doek(W, H); rng = np.random.default_rng(4)
def pad(pts, c=INKT, w=1): # inktlijn door een rij punten
    for a, b in zip(pts, pts[1:]): q.lijn(*a, *b, c, w)
def vak(x, y, w, h, c=INKT): pad([(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)], c)
def vlek(cx, cy, rx, ry, cols, k=.6, zaad=1): # waterverf met een rafelige rand
    r = np.hypot((q.xx - cx) / rx, (q.yy - cy) / ry) + (q.ruis(9, 9, zaad, 2) - .5) * .5; m = r < 1; q.zet(m, q.trap(.75 - r * .3 + (q.ruis(6, 6, zaad + 5, 2) - .5) * .7, cols), k); return m
def struik(cx, cy, r, zaad=1, cols=BLAD): # bladerdek van losse bollen, omlijnd met inkt
    g = np.random.default_rng(zaad); b = [(cx + math.cos(a) * r * .55, cy + math.sin(a) * r * .45, r * (.42 + g.random() * .14)) for a in np.arange(0, 6.28, .9)] + [(cx, cy, r * .6)]
    for d, c in ((1.2, INKT), (0, None)):
        for x, y, s in b:
            if c: q.ovaal(x, y, s + d, s + d, c)
            else: q.zet(q.el(x, y, s, s), q.trap(.86 - np.hypot((q.xx - cx) / r + .35, (q.yy - cy) / r + .45) * .5 + (q.ruis(2.4, 2.4, zaad) - .5) * .55, cols))
# ---------- het perkament ----------
q.a[:] = q.trap(.62 + (q.ruis(46, 46, 11, 3) - .5) * .7 + (q.ruis(3, 2, 12) - .5) * .16 - np.clip(1 - np.minimum.reduce([q.xx - X0, X1 - q.xx, q.yy - Y0, Y1 - q.yy]) / 20, 0, 1) * .34, ['#a87840', '#c49858', '#d8b474', '#e8cc90', '#f2dca8', '#faeac4']); q.al[:] = 255
for v in (76, 142): q.zet(np.abs(q.xx - v) < 1, '#a87c48', .35); q.zet((q.xx >= v + 1) & (q.xx < v + 2), '#fff4d0', .45) # vouwen
for v in (86, 162): q.zet(np.abs(q.yy - v) < 1, '#a87c48', .35); q.zet((q.yy >= v + 1) & (q.yy < v + 2), '#fff4d0', .45)
d = np.hypot(q.xx - 176, (q.yy - 190)); q.zet((np.abs(d - 21) < 1.6 + q.ruis(8, 8, 3)) & (q.ruis(12, 12, 8) > .3), '#9c6428', .28) # kring van een bierpul
for o, c in ((5, INKT2), (8, INKT2)): vak(X0 + o, Y0 + o, X1 - X0 - 2 * o - 1, Y1 - Y0 - 2 * o - 1, c)
for i in range(X0 + 8, X1 - 9, 12): q.rect(i, Y0 + 6, 6, 2, INKT2); q.rect(i, Y1 - 8, 6, 2, INKT2)
for i in range(Y0 + 8, Y1 - 9, 12): q.rect(X0 + 6, i, 2, 6, INKT2); q.rect(X1 - 8, i, 2, 6, INKT2)
# ---------- de tuin ----------
vlek(123, 134, 36, 44, GRAS, .75, 21); vlek(180, 112, 26, 24, GRAS, .5, 23); vlek(32, 90, 20, 12, GRAS, .5, 24)
for _ in range(46):
    x, y = int(92 + rng.random() * 60), int(98 + rng.random() * 72)
    if np.hypot((x - 123) / 33, (y - 134) / 40) < 1: q.lijn(x, y, x, y + 2, '#66702c'); q.lijn(x + 2, y + 1, x + 2, y + 2, '#66702c')
for y in range(86, 98, 6): # terras achter het huis
    for x in range(56 + (y // 6 % 2) * 4, 160, 9): q.rect(x, y, 8, 5, STEEN[(x * 7 + y) % 3 + 1]); vak(x - 1, y - 1, 9, 6, INKT2)
def midden(y): return 72 + math.sin(y * .045) * 5 # het pad slingert een beetje
for y in range(98, 198, 5):
    for i in range(3): x = round(midden(y) - 9 + i * 7 - (y // 5 % 2) * 3); q.rect(x, y, 6, 4, STEEN[(i * 5 + y) % 4]); vak(x - 1, y - 1, 7, 5, INKT2)
# het huis: pannendak, geveltop met witte lijst, groene deuren
q.poly([(42, 60), (74, 25), (142, 25), (174, 60)], INKT); m = q.vlak([(44, 59), (75, 26), (141, 26), (172, 59)]); q.zet(m, q.trap(.75 - (q.yy - 26) / 60 + (q.yy % 4 < 1) * -.3 + ((q.xx + (q.yy // 4 % 2) * 2) % 5 < 1) * -.2 + (q.ruis(5, 5, 31) - .5) * .4, PAN))
q.rect(52, 58, 112, 28, INKT); q.poly([(56, 60), (108, 22), (160, 60)], INKT)
m = q.vlak([(59, 60), (108, 25), (157, 60)]) | ((q.xx >= 54) & (q.xx < 162) & (q.yy >= 59) & (q.yy < 84)); rij = (q.yy // 3).astype(int)
q.zet(m, q.trap(.6 + (np.random.default_rng(5).random((90, 60))[rij, ((q.xx + rij % 2 * 3) // 6).astype(int)] - .5) * .7, ['#a4563c', '#bc6c4c', '#d08860', '#e0a478'])); q.zet(m & ((q.yy % 3 == 2) | ((q.xx + rij % 2 * 3) % 6 == 5)), '#a86848', .7)
for s in (0, 1, 2): pad([(56 - 2 + s, 61), (108, 23 + s), (162 - s, 61)], '#fff2d0' if s < 2 else INKT)
def raam(x, y, w, h, deur=False):
    q.rect(x - 2, y - 2, w + 4, h + 4, INKT); q.rect(x - 1, y - 1, w + 2, h + 2, '#f8ecc8'); q.rect(x, y, w, h, '#2c5444'); q.poly([(x, y + h // 2), (x + w // 2, y), (x + w - 2, y), (x, y + h - 3)], '#6c9c84')
    q.rect(x + w // 2, y, 1, h, '#f8ecc8'); q.rect(x, y + h * (.66 if deur else .5), w, h * .34 if deur else 1, '#24483a' if deur else '#f8ecc8')
raam(82, 63, 17, 21, True); raam(115, 63, 17, 21, True); raam(60, 65, 13, 11); raam(142, 65, 13, 11); raam(102, 38, 12, 12)
q.rect(130, 13, 9, 14, INKT); q.rect(131, 14, 7, 13, '#b86444'); q.rect(129, 12, 11, 3, INKT); q.rect(130, 13, 9, 1, '#e8a878') # schoorsteen
# de drie moestuinbakken
for n, y in enumerate((100, 130, 160)):
    q.rect(20, y, 34, 22, INKT); q.rect(21, y + 1, 32, 20, '#c07850'); q.rect(21, y + 1, 32, 1, '#e8b088'); [q.rect(x, y + 16, 1, 5, '#8c4c30') for x in range(25, 53, 6)]
    q.rect(24, y + 4, 26, 12, INKT); q.zet((q.xx >= 25) & (q.xx < 49) & (q.yy >= y + 5) & (q.yy < y + 15), q.trap(.5 + (q.ruis(3, 3, 40 + n) - .5) - (q.yy % 4 == 0) * .3, ['#50301c', '#6c4426', '#885a34']))
    for x in (29, 37, 45):
        if n == 0: q.poly([(x - 2, y + 8), (x + 2, y + 8), (x, y + 14)], '#e87c20'); q.rect(x - 1, y + 9, 1, 2, '#ffb050'); pad([(x, y + 8), (x - 3, y + 3)], '#4c7424'); pad([(x, y + 8), (x + 3, y + 3)], '#4c7424'); pad([(x, y + 8), (x, y + 1)], '#7ca03c')
        elif n == 1: pad([(x, y + 13), (x, y)], '#4c7424'); q.ovaal(x - 2, y + 4, 2, 2, '#d83820'); q.ovaal(x + 2, y + 8, 2, 2, '#d83820'); q.rect(x - 3, y + 3, 1, 1, '#ffa080'); q.rect(x + 1, y + 7, 1, 1, '#ffa080'); q.rect(x + 1, y + 2, 2, 1, '#7ca03c')
        else:
            pad([(x, y + 13), (x, y + 2)], '#4c7424')
            for a in (-4, -2, 2, 4): pad([(x, y + 9), (x + a, y + 9 - (6 if abs(a) == 2 else 3))], '#6c9434')
# de perenboom
q.poly([(177, 128), (179, 106), (186, 106), (188, 128), (192, 131), (173, 131)], INKT); q.zet(q.vlak([(178, 128), (180, 104), (185, 104), (187, 128)]), q.trap(.8 - (q.xx - 178) / 11 + (q.xx % 3 == 0) * -.2, HOUT)); struik(182, 96, 20, 51)
for x, y in ((172, 92), (184, 86), (192, 98), (178, 103), (188, 107)): q.ovaal(x, y + 1, 2.4, 3, INKT); q.ovaal(x, y + 1, 1.5, 2.2, '#f0c838'); q.rect(x, y - 2, 1, 2, INKT); q.rect(x - 1, y, 1, 1, '#fff0a0')
# het kippenhok met een kip ervoor
q.rect(160, 150, 30, 20, INKT); q.zet((q.xx >= 161) & (q.xx < 189) & (q.yy >= 151) & (q.yy < 169), q.trap(.75 - (q.xx % 5 == 0) * .5 + (q.ruis(2, 9, 61) - .5) * .3, HOUT)); q.poly([(156, 152), (175, 138), (194, 152)], INKT); q.zet(q.vlak([(159, 151), (175, 140), (191, 151)]), q.trap(.7 - (q.yy % 3 == 0) * .4, PAN)); q.ovaal(175, 164, 5, 7, INKT); q.rect(170, 164, 11, 6, INKT)
q.poly([(178, 174), (184, 172), (188, 168), (191, 170), (189, 176), (184, 179), (179, 178)], INKT); q.poly([(180, 175), (185, 173), (188, 170), (190, 171), (188, 176), (184, 178)], '#fff6e0'); q.rect(188, 166, 2, 2, ROOD); q.rect(192, 171, 2, 1, '#e88c20'); q.rect(189, 170, 1, 1, INKT); q.rect(183, 179, 1, 3, '#c87420'); q.rect(186, 179, 1, 3, '#c87420')
# de mollen, want die weten het ook
for x, y, mol in ((112, 118, 0), (134, 150, 1), (104, 158, 0)):
    q.poly([(x - 11, y + 5), (x - 6, y - 2), (x, y - 5), (x + 6, y - 2), (x + 11, y + 5)], INKT); q.zet(q.vlak([(x - 9, y + 4), (x - 5, y - 1), (x, y - 4), (x + 5, y - 1), (x + 9, y + 4)]), q.trap(.7 - (q.xx - x + 9) / 26 + (q.ruis(2, 2, 71) - .5) * .5, ['#5c3820', '#7c5030', '#a07044', '#c09060']))
    if mol: q.ovaal(x, y - 7, 6.5, 7, INKT); q.ovaal(x, y - 7, 5.5, 6, '#5c4c50'); q.ovaal(x - 1, y - 9, 3, 2.5, '#7c6c6c'); q.ovaal(x, y - 5, 2, 1.6, '#f09c94'); q.rect(x - 3, y - 9, 1, 1, '#ffffff'); q.rect(x + 3, y - 9, 1, 1, '#ffffff'); q.ovaal(x - 6, y, 2.4, 1.8, '#f0b0a0'); q.ovaal(x + 6, y, 2.4, 1.8, '#f0b0a0')
# windroos
cx, cy = 170, 206; q.zet(np.abs(np.hypot(q.xx - cx, q.yy - cy) - 15) < .6, INKT2); q.zet(np.abs(np.hypot(q.xx - cx, q.yy - cy) - 12) < .5, INKT2)
for r, off, a, b in ((12, math.pi / 4, '#c89048', '#8c5828'), (21, 0, '#d84c30', '#7c1c14')):
    for i in range(4):
        t = off + i * math.pi / 2; p = (cx + math.cos(t) * r, cy + math.sin(t) * r)
        for s, c in ((-1, a), (1, b)): z = (cx + math.cos(t + s * math.pi / 4) * r * .24, cy + math.sin(t + s * math.pi / 4) * r * .24); q.poly([(cx, cy), z, p], c); pad([tuple(map(round, z)), tuple(map(round, p))], INKT)
q.ovaal(cx, cy, 2.5, 2.5, INKT); q.ovaal(cx, cy, 1.4, 1.4, '#f8d878'); q.beeld(cx - 2, cy - 29, ['X...X', 'XX..X', 'X.X.X', 'X..XX', 'X...X'], {'X': INKT})
# de zwarte schuur met het drumstel achter de open deuren
q.poly([(20, 200), (32, 184), (84, 184), (96, 200)], INKT); q.zet(q.vlak([(23, 199), (33, 185), (83, 185), (93, 199)]), q.trap(.75 - (q.yy - 185) / 22 - (q.yy % 4 == 0) * .35 + (q.ruis(6, 3, 81) - .5) * .4, PAN))
q.rect(23, 200, 70, 27, INKT); q.zet((q.xx >= 24) & (q.xx < 92) & (q.yy >= 201) & (q.yy < 226), q.trap(.62 - (q.xx % 6 == 0) * .55 + (q.xx % 6 == 1) * .2 + (q.ruis(2, 8, 82) - .5) * .4, ZWART))
q.rect(29, 204, 58, 22, INKT); q.zet((q.xx >= 30) & (q.xx < 86) & (q.yy >= 205) & (q.yy < 226), q.trap(1.05 - np.hypot((q.xx - 52) / 36, (q.yy - 208) / 26) * .8, ['#8c4c1c', '#c07c2c', '#e8ac48', '#fcd880']))
for x, w in ((25, 6), (85, 6)): q.rect(x, 204, w, 23, INKT); q.rect(x + 1, 205, w - 2, 21, '#5c4a42'); q.rect(x + 1, 215, w - 2, 1, INKT)
q.ovaal(37, 210, 5.5, 1.6, INKT); q.ovaal(37, 210, 4.5, .9, '#fff0a0'); q.ovaal(57, 209, 5.5, 1.6, INKT); q.ovaal(57, 209, 4.5, .9, '#fff0a0'); q.lijn(37, 211, 37, 219, INKT); q.lijn(57, 210, 57, 219, INKT)
for x, y, r in ((42, 212, 3.4), (52, 212, 3.4), (47, 217, 6)): q.ovaal(x, y, r + 1, r + 1, INKT); q.ovaal(x, y, r, r, '#c83020' if r > 4 else '#e05838'); q.ovaal(x, y, r * .62, r * .62, '#fff4dc')
for x, y in ((30, 176), (90, 178), (97, 190)): q.lijn(x + 4, y - 8, x + 4, y, INKT); q.ovaal(x + 2, y, 2.6, 2, INKT); q.lijn(x + 4, y - 8, x + 7, y - 5, INKT)
# de route en het kruis
route = [(91, 90), (82, 97)] + [(midden(y) + 1, y) for y in range(103, 178, 4)] + [(70, 182)]
acc = 0; punt = []
for a, b in zip(route, route[1:]):
    n = int(math.dist(a, b))
    for i in range(n):
        acc += 1
        if acc % 9 < 5: x, y = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n; punt.append((x, y))
for r_, c in ((1, '#fff0c8'), (0, ROOD)): [q.rect(x - 1 - r_, y - r_, 3 + 2 * r_, 2 + 2 * r_, c) for x, y in punt]
def kruis(o, c, d):
    for s in (1, -1): q.poly([(KX - 8 * s - d + o, 207 - d + o), (KX - 8 * s + d + 1 + o, 207 - d + o), (KX + 8 * s + d + o, 223 + d + o), (KX + 8 * s - d - 1 + o, 223 + d + o)], c)
KX = 73; kruis(0, '#fff0c8', 3); kruis(1, '#6c100c', 1.5); kruis(0, ROOD, 1.5)
for s in (1, -1): pad([(KX - 8 * s, 206), (KX + 2 * s, 216)], '#f46848')
# ---------- in vijf stukken scheuren ----------
gx = (q.ruis(17, 17, 91, 2) - .5) * 22 + (q.ruis(2.6, 2.6, 92) - .5) * 3; gy = (q.ruis(17, 17, 95, 2) - .5) * 20 + (q.ruis(2.6, 2.6, 96) - .5) * 3
stuk = np.where((q.xx + gx < 102) & (q.yy + gy > 172), 4, np.where(q.yy + gy < 92, np.where(q.xx + gx < 108, 0, 1), np.where(q.xx + gx < 94, 2, 3)))
rafel = (q.ruis(5, 5, 97, 2) - .5) * 5; papier = (q.xx > X0 + rafel) & (q.xx < X1 + rafel) & (q.yy > Y0 + rafel) & (q.yy < Y1 + rafel)
WEG = [(-2, -2), (2, -2), (-2, 0), (2, 1), (-2, 3)] # hoe ver elk stuk van zijn plek ligt zolang de kaart niet af is
schuif = lambda m, dx, dy: np.roll(np.roll(m, dy, 0), dx, 1)
def krimp(m, n=1):
    for _ in range(n): m = m & schuif(m, 1, 0) & schuif(m, -1, 0) & schuif(m, 0, 1) & schuif(m, 0, -1)
    return m
def kaart(n):
    t = Doek(W, H); t.planken(0, H, 31, ['#24120e', '#382016', '#4c2c1c', '#643c24', '#7c4c2e'], 7, 150, .05); t.a *= (1.12 - np.hypot((t.xx - 90) / 200, (t.yy - 90) / 230) * .75)[..., None]
    for i in range(n, 5): # waar nog een stuk ontbreekt: een krijtlijntje op de tafel
        m = krimp(papier & (stuk == i), 4); r = m & ~krimp(m); t.zet(m, '#000000', .16); t.zet(r & ((t.xx + t.yy) % 7 < 4), '#e8d0a0', .6)
    for i in range(n):
        dx, dy = WEG[i] if n < 5 else (0, 0); m0 = papier & (stuk == i); m0 = krimp(m0) if n < 5 else m0; m = schuif(m0, dx, dy); b = schuif(q.a, dx, dy)
        if n < 5: t.zet(schuif(m, 3, 4) & ~m, '#000000', .5); t.zet(schuif(m, 1, 2) & ~m, '#000000', .4)
        t.zet(m, b); r1 = m & ~krimp(m); r2 = krimp(m) & ~krimp(m, 2); binnen = schuif(krimp(papier, 3), dx, dy)
        if n < 5: t.zet(r1 & binnen, '#fff8e0'); t.zet(r2 & binnen, '#f4e0b4', .7); t.zet(r1 & ~binnen, '#6c4020'); t.zet(r2 & ~binnen, '#986434', .6)
        else: t.zet(r1 & binnen & (schuif(m, 1, 1) != m), '#fff4d4', .75); t.zet(r1 & binnen & (schuif(m, -1, -1) != m), '#7c4c28', .75); t.zet(r1 & ~binnen, '#6c4020')
        if i == n - 1 and n < 5: # het nieuwste stuk licht op
            for k, s in ((1, .95), (2, .55), (3, .25)):
                u = m
                for _ in range(k): u = u | schuif(u, 1, 0) | schuif(u, -1, 0) | schuif(u, 0, 1) | schuif(u, 0, -1)
                t.zet(u & ~m & ~sum_(n, i), '#ffd84c', s)
    if n == 5: t.a = np.where(papier[..., None], t.a, np.where((schuif(papier, 3, 4))[..., None], t.a * .5, t.a))
    im = t.img().convert('RGB'); os.makedirs('src/images/kaart', exist_ok=True); im.resize((W * 4, H * 4), 0).save(f'src/images/kaart/{n}.webp', lossless=True, method=6); return im
def sum_(n, i): # de stukken die al lagen
    m = np.zeros((H, W), bool)
    for k in range(i): m |= schuif(krimp(papier & (stuk == k)), *WEG[k])
    return m
ims = [kaart(n) for n in range(1, 6)]
