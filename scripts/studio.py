# De studio in de schuur van binnen: achterwand, vloer met kleden en schaduwen, en alle losse spullen, op ware grootte (16 beeldpunten = 1 meter).
# Schrijft src/images/studio/studio.webp; de plek van elk deel staat in studio.js (PLEK). Gebruik: python3 scripts/studio.py
import os
from kunst import *
os.makedirs('src/images/studio', exist_ok=True); D = {}
NACHT = ['#141a26', '#1e2838', '#2a3a50', '#3a4e6a', '#50688a']; NOOT = ['#1c0c0c', '#34180f', '#542a18', '#7c4424', '#a86434', '#d49454', '#f4c888']; LEER = ['#34120c', '#5c2414', '#863c20', '#b05c30', '#d88850', '#f8c08c']
ROOD = ['#3c0610', '#701020', '#a81c2c', '#d83c40', '#f87c68', '#ffd0bc']; ZWART = ['#0c0c14', '#1a1c28', '#2c3040', '#444c60', '#68748c', '#a8b4c8']; IVOOR = ['#a8947c', '#ccbca0', '#e8dcc4', '#faf4e4', '#ffffff']; MAHO = ['#200a0a', '#3c1410', '#642418', '#8c3c24', '#b85c38', '#e4945c']
PAARS = ['#1c0830', '#381458', '#5c2488', '#8438b8', '#b464e4', '#e8b0ff']; KOPER = ['#3c180c', '#7c3814', '#b86428', '#e89c4c', '#ffd898', '#fff8e0']
VLAK = ([0, .12, .5, .88, 1], [.9, .72, .6, .42, .2])
def hout(d, x, y, w, h, cols, licht=0, z=1, staand=False):
    m = (d.xx >= x) & (d.xx < x + w) & (d.yy >= y) & (d.yy < y + h); n = d.ruis(1.7, 14, z) if staand else d.ruis(14, 1.7, z); d.zet(m, d.trap(.34 + n * .38 + licht, cols, .5))
def paneel(d, x, y, w, h, cols, z=1): # verdiept paneel in een houten front
    hout(d, x, y, w, h, cols, -.06, z); d.rect(x, y, w, 1, cols[0]); d.rect(x, y, 1, h, cols[0]); d.rect(x, y + h - 1, w, 1, cols[-3]); d.rect(x + w - 1, y, 1, h, cols[-3])
LET = dict(S='111100111001111', T='111010010010010', U='101101101101111', D='110101101101110', I='111010010010111', O='111101101101111', B='110101110101110', E='111100110100111', R='110101110101101')
def neon(d, t, x, y, buis, kern):
    d.gloed(x + len(t) * 2 - 1, y + 2, len(t) * 2 + 9, buis, .55, 7); w = len(t) * 4 - 1
    for k in (0, 1):
        for n, l in enumerate(t):
            for i, b in enumerate(LET[l]):
                if b == '1': a, c = x + n * 4 + i % 3, y + i // 3; d.rect(a, c, 1, 1, kern) if k else d.rect(a - 1, c - 1, 3, 3, buis, .45)
    d.lijn(x, y + 7, x + w - 1, y + 7, kern); d.rect(x, y + 8, w, 1, buis, .5)
def gitaar(d, x, y, C, soort='v', bas=False): # staand; x = linkerkant (11 breed), y = bovenkant van de kop. soort: v = v-hoorns, l = een hoorn, a = akoestisch, w = met witte slagplaat
    L = 13 if bas else 11; h = y + 4; b = h + L - 3; hals = ['#3c2010', '#6c4020', '#a87038']
    q = Doek(13, 18); cx = 6
    if soort == 'a': q.zet(q.el(cx, 5, 4.4, 4.2) | q.el(cx, 11.5, 5.8, 5) , '#000000')
    else: q.zet(q.vlak([(1, 2), (3, 3), (4, 5), (8, 5), (9, 2), (11, 0 if soort == 'v' else 3), (11, 4), (10, 7), (12, 11), (11, 15), (8, 16), (4, 16), (1, 15), (0, 11), (2, 7), (1, 4)]), '#000000')
    m = q.al > 0; q.zet(m, q.trap(1.08 - np.hypot(q.xx - 3, q.yy - 4) / 16, C)); q.rand('#180c10')
    if soort == 'a': q.zet(q.el(cx, 5, 3.4, 3.2) | q.el(cx, 11.5, 4.8, 4), q.trap(1.1 - np.hypot(q.xx - 3, q.yy - 5) / 15, C[1:])); q.ovaal(cx, 7.5, 2, 2, '#34180c'); q.rect(4, 13, 5, 1, '#4c2410')
    else:
        if soort in 'wl': q.poly([(4, 5), (9, 5), (9, 12), (7, 13), (4, 9)], '#fbf4e4' if soort == 'w' else '#1c1820')
        for j in (6, 9): q.rect(4, j, 5, 1, '#e4e8f0' if soort != 'l' else '#c8b070'); q.rect(4, j + 1, 5, 1, '#40404c')
        q.rect(4, 13, 5, 1, '#d8dce8'); q.rect(10, 11, 1, 1, '#f8d878'); q.rect(9, 13, 1, 1, '#f8d878')
    d.op(q, x - 1, b); d.rect(x + 4, h, 3, b + 6 - h, '#180c10'); d.rect(x + 4, h, 2, b + 6 - h, hals[1]); d.rect(x + 4, h, 1, b + 6 - h, hals[2]); [d.rect(x + 4, h + 1 + i * 2, 2, 1, '#d8c8a0' if i % 3 == 0 else hals[0]) for i in range((b + 5 - h) // 2)]
    d.rect(x + 3, y, 5, 5, '#180c10'); d.rect(x + 4, y, 3, 4, C[2] if soort == 'v' else NOOT[4]); d.rect(x + 4, y, 1, 4, NOOT[5]); [(d.rect(x + 2, y + 1 + i * 2, 1, 1, '#f8e8b0'), d.rect(x + 8, y + i * 2, 1, 1, '#f8e8b0')) for i in (0, 1)]
# ---------- achterwand ----------
def wand():
    d = Doek(256, 42, NACHT[1]); d.planken(0, 27, 6, NACHT, 3, 84, .02)
    # lambrisering: panelen met een lijst
    d.rect(0, 26, 256, 16, NOOT[0]); hout(d, 0, 28, 256, 10, NOOT[1:5], .05, 5, True)
    for x in range(0, 256, 16): paneel(d, x + 2, 30, 12, 7, NOOT[1:6], x); d.rect(x + 15, 28, 1, 10, NOOT[1])
    d.rect(0, 25, 256, 1, NOOT[6]); d.rect(0, 26, 256, 1, NOOT[4]); d.rect(0, 27, 256, 1, NOOT[1]); hout(d, 0, 38, 256, 3, NOOT[1:5], .15, 8); d.rect(0, 38, 256, 1, NOOT[5]); d.rect(0, 41, 256, 1, NOOT[0])
    # bar: kast met spiegelwand, verlichte planken en flessen in alle maten
    d.rect(1, 10, 53, 28, NOOT[0]); hout(d, 2, 11, 51, 26, NOOT[1:6], .1, 11); m = (d.xx > 3) & (d.xx < 51) & (d.yy > 12) & (d.yy < 36); d.zet(m, d.trap(.95 - np.abs((d.yy - 13) % 12 - 9) / 12 - np.abs(d.xx - 27) / 90, ['#2c140c', '#5c2c10', '#a05818', '#e09830', '#ffd870'], .8))
    d.rect(1, 9, 53, 1, NOOT[6]); d.rect(1, 10, 53, 1, NOOT[3])
    F = [('#1c4c24', '#48a048', '#b0f090'), ('#5c2408', '#b86020', '#ffc070'), ('#203c70', '#4c90d0', '#c0ecff'), ('#5c0c1c', '#b82c3c', '#ff9888'), ('#8c7c60', '#e8dcb8', '#ffffff'), ('#6c4808', '#e0a828', '#fff0a0')]
    x, i = 5, 0
    while x < 48:
        a, b, c = F[(i * 5 + i // 3) % 6]; w = 3 if i % 3 else 4; h = [6, 5, 7, 4][i % 4]; d.rect(x, 23 - h, w, h, a); d.rect(x, 23 - h, w - 1, h, b); d.rect(x, 23 - h, 1, h - 1, c); d.rect(x + 1, 21 - h, 1 + (w > 3), 2, a); d.rect(x + 1, 21 - h, 1, 1, '#f8e0a0'); i % 2 and d.rect(x, 20, w, 2, '#f8ecd0'); x += w + 1; i += 1
    d.rect(3, 23, 49, 2, NOOT[2]); d.rect(3, 23, 49, 1, NOOT[6]); d.rect(3, 35, 49, 2, NOOT[2]); d.rect(3, 35, 49, 1, NOOT[6])
    for i in range(9): x = 5 + i * 5; vol = i % 3 == 1; d.rect(x, 29, 4, 6, '#7c98ac'); d.rect(x, 30, 3, 5, '#e8a020' if vol else '#c4dce8'); d.rect(x, 29, 3, 1, '#ffffff'); d.rect(x, 30, 1, 4, '#fff0a8' if vol else '#ffffff'); d.rect(x + 4, 31, 1, 2, '#a8c0d0')
    neon(d, 'BIER', 20, 2, '#f08018', '#fff0a0')
    # dartbord
    d.ovaal(58.5, 13, 5.6, 5.6, '#140c10'); w = (np.floor((np.arctan2(d.yy - 13, d.xx - 58.5) + .2) / .628) % 2 == 0)
    d.zet(d.el(58.5, 13, 4.7, 4.7) & w, '#e8d8a8'); d.zet(d.el(58.5, 13, 4.7, 4.7) & ~w, '#30303c'); ring = d.el(58.5, 13, 3.4, 3.4) & ~d.el(58.5, 13, 2.3, 2.3); d.zet(ring & w, '#d03038'); d.zet(ring & ~w, '#2c9048'); d.rect(58, 12, 2, 2, '#e83840'); d.lijn(56, 10, 53, 8, '#f8e070'); d.rect(52, 7, 2, 1, '#e84050')
    # paarsblauwe gloed achter de tv
    for y in range(0, 26):
        for x in range(56, 128):
            q = math.hypot(max(66 - x, x - 115, 0), max(5 - y, 0)); k = max(0, 1 - q / 10) * (.5 + BAYER[y % 4, x % 4] * .35)
            if math.hypot(x - 58.5, y - 13) > 6 and x > 53: d.a[y, x] = d.a[y, x] * (1 - k * .55) + hx('#7060ff') * k * .55
    # gouden en zilveren plaat boven de speelkast
    for x, C in ((124, MESSING), (139, CHROOM)): d.rect(x, 0, 13, 12, '#140c10'); d.rect(x + 1, 1, 11, 10, NOOT[5]); d.rect(x + 2, 2, 9, 8, '#f4ead4'); d.bol(x + 6, 5.5, 3.6, 3.6, C[2:], None, 1.1); d.rect(x + 5, 5, 2, 1, '#a02430'); d.rect(x + 5, 6, 2, 1, '#701420'); d.rect(x + 1, 1, 11, 1, NOOT[6])
    neon(d, 'STUDIO', 160, 5, '#e02890', '#ffd0f0')
    # latjeswand met gitaren en een spotje boven elke gitaar
    m = (d.xx >= 188) & (d.yy < 26); u = (d.xx - 188) % 5; d.zet(m, d.trap(.5 + (u == 0) * .3 - (u == 4) * .7 + d.ruis(5, 11, 21) * .25, NOOT[:6], .5)); d.rect(187, 0, 1, 26, NOOT[0])
    for x in (192, 208, 224, 241): d.gloed(x + 5, 1, 13, '#ffb860', .5, 6); d.rect(x + 3, 0, 5, 1, '#fff4c8')
    for (x, C, s, b) in ((192, ROOD, 'v', 0), (208, ['#3c1008', '#8c2c0c', '#d06414', '#f8a830', '#ffe080', '#fff8d0'], 'l', 0), (224, ['#4c9484', '#6cbca8', '#94dcc8', '#bcf0e0', '#e4fff4'], 'w', 0), (241, ['#0c1c48', '#183c88', '#2c68c4', '#58a0f0', '#a8dcff'], 'w', 1)): d.rect(x + 2, 4, 7, 2, '#140c10'); gitaar(d, x, 3, C, s, b)
    return d
D['wand'] = wand()
# ---------- vloer, met kleden en schaduwen erin ----------
def kleed(d, x, y, w, h, C, z): # C: donker, basis, licht, accent, room
    X, Y = d.xx - x, d.yy - y; m = (X >= 0) & (Y >= 0) & (X < w) & (Y < h); e = np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y)); mx, my = np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y); a, b = np.abs(X - (w - 1) / 2), np.abs(Y - (h - 1) / 2)
    [d.rect(q, y + j, 2, 1, C[4]) for q in (x - 2, x + w) for j in range(1, h - 1, 2)]; d.rect(x - 1, y + h, w + 2, 1, '#2c1410', .5)
    d.zet(m, C[1]); d.zet(m & (e <= 0), C[0]); d.zet(m & (e == 1), C[4]); d.zet(m & (e == 2), C[0]); band = m & (e >= 3) & (e <= 7); d.zet(band, C[3]); lang = np.where(my < mx, X, Y); d.zet(band & ((lang % 8 == 3) & (e >= 4) & (e <= 6) | (lang % 8 >= 2) & (lang % 8 <= 4) & (e == 5)), C[4]); d.zet(band & (lang % 8 == 7) & (e == 5), C[1]); d.zet(m & (e == 8), C[0]); d.zet(m & (e == 9), C[2])
    bin = m & (e > 9); q = a / (w / 2 - 11) + b / (h / 2 - 10); d.zet(bin & (q > 1.02), C[0]); d.zet(bin & (np.abs(q - 1.02) < .05), C[2]); d.zet(bin & (q < .62), C[3]); d.zet(bin & (np.abs(q - .62) < .05), C[4]); d.zet(bin & (q < .3), C[1]); d.zet(bin & (np.abs(q - .3) < .05), C[2])
    bl = ((X + 2 * (Y // 6 % 2) * 2) % 8 < 1) & (Y % 6 == 2); d.zet(bin & bl & (q < 1) & (q > .7), C[4]); d.zet(bin & (q > 1.1) & ((X + Y) % 5 == 0) & (Y % 2 == 0), C[2])
    d.a[m] = (d.a[m] * .72 + hx(C[1]) * .22 + hx(C[2]) * .06) * (.9 + d.ruis(3, 2, z)[m] * .2)[..., None]; d.zet(m & (Y % 2 == 0), '#1c1018', .06)
def vloer():
    d = Doek(256, 106); K = ['#4c2414', '#6c381e', '#8c4e2a', '#a86438', '#c4804c']; br = 9; i = (d.xx // br).astype(int); r = np.random.default_rng(4).random((60, 60)); seg = ((d.yy + (i * 29) % 47) // 47).astype(int); t = r[i, seg]; u = d.xx % br
    d.zet(np.ones((106, 256), bool), d.trap(.28 + t * .28 + d.ruis(1.6, 16, 7) * .34 + (u == 0) * .12 - (d.yy / 106) * .04, K, .35)); d.zet(u == br - 1, '#48200f'); v = (d.yy + (i * 29) % 47) % 47; d.zet((v < 1), '#48200f'); d.zet(((v == 2) | (v == 45)) & ((u == 2) | (u == 6)), '#3c1a0e')
    R = np.random.default_rng(12)
    for _ in range(13): x, y = int(R.integers(0, 28)) * br + 4, int(R.integers(8, 100)); d.ovaal(x, y, 2, 3, K[1]); d.rect(x, y - 1, 1, 2, K[0])
    kleed(d, 56, 22, 70, 52, ['#1c2c40', '#345470', '#7ca4b0', '#5c3438', '#d8ccb0'], 5); kleed(d, 148, 22, 104, 50, ['#3c1020', '#7c2c34', '#d88c58', '#2c3850', '#e8d0a0'], 9)
    # lichtplassen: warm bij de bar en het drumstel, blauw voor de tv, roze onder het neon
    for x, y, rr, c, k in ((27, 48, 44, '#ffb040', .17), (91, 22, 40, '#6080ff', .16), (170, 18, 34, '#ff50b0', .12), (218, 40, 48, '#ffb860', .16), (124, 78, 50, '#ffc070', .07)): d.gloed(x, y, rr, c, k, 9)
    # schaduw langs de muren en onder de meubels
    s = np.clip(1 - d.yy / 7, 0, 1) * .5 + np.clip(1 - d.xx / 5, 0, 1) * .3 + np.clip(1 - (255 - d.xx) / 5, 0, 1) * .3
    for x, y, rx, ry in ((29, 37, 32, 6), (91, 14, 33, 5), (91, 42, 17, 4), (91, 77, 33, 5), (137, 16, 15, 4), (172, 15, 23, 4), (204, 15, 13, 4), (235, 15, 13, 4), (214, 46, 29, 7), (13, 50, 7, 3), (42, 50, 7, 3), (12, 101, 10, 4), (246, 50, 9, 3), (70, 105, 9, 3), (193, 64, 6, 3), (232, 104, 25, 5), (42, 104, 21, 4)): s += np.clip(1.25 - np.hypot((d.xx - x) / rx, (d.yy - y) / ry), 0, .5)
    s = np.floor(np.clip(s, 0, .62) * 8 + d.b * .9) / 8; d.a = d.a * (1 - s[..., None]) + hx('#180a10') * s[..., None]
    # snoeren, effectpedalen en de nummerlijst bij de microfoon
    def snoer(p, c='#14121a'):
        for a, b, e in zip(p, p[1:], p[2:]):
            f, g = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), ((b[0] + e[0]) / 2, (b[1] + e[1]) / 2)
            o = None
            for t in np.linspace(0, 1, 14): q = ((1 - t) ** 2 * f[0] + 2 * t * (1 - t) * b[0] + t * t * g[0], (1 - t) ** 2 * f[1] + 2 * t * (1 - t) * b[1] + t * t * g[1]); o and d.lijn(*o, *q, c); o = q
    snoer([(204, 10), (196, 20), (186, 26), (178, 40), (176, 54), (180, 62), (186, 70)]); snoer([(193, 64), (184, 60), (170, 60), (162, 66), (170, 72), (178, 66), (172, 58), (160, 62), (156, 70)]); snoer([(246, 52), (238, 60), (226, 58), (218, 66), (208, 70), (202, 73)], '#7c1c28')
    for x, C in ((184, ROOD), (190, ['#143c5c', '#2878b0', '#60c0f0', '#c0f0ff']), (196, MESSING[2:])): d.rect(x - 1, 70, 7, 8, '#140c10'); d.rect(x, 71, 5, 6, C[2]); d.rect(x, 71, 5, 1, C[-1]); d.rect(x + 1, 72, 1, 1, '#f4f4f4'); d.rect(x + 3, 72, 1, 1, '#f4f4f4'); d.rect(x + 1, 74, 3, 2, '#c8d0dc'); d.rect(x + 2, 73, 1, 1, '#ff5040')
    d.poly([(166, 77), (174, 76), (175, 87), (167, 88)], '#f4ecd8'); [d.rect(168, 79 + j * 2, 5 - j % 2, 1, '#686078') for j in range(4)]; d.rect(169, 76, 3, 1, '#80c0e0')
    # deurmat
    d.rect(115, 90, 28, 12, '#1c0e0c', .6); d.rect(116, 90, 26, 11, '#4c3c34'); d.zet((d.xx >= 117) & (d.xx < 141) & (d.yy >= 91) & (d.yy < 100), d.trap(.4 + d.ruis(1.2, 1.2, 6) * .5, ['#5c483c', '#786050', '#947c64'])); [d.rect(118 + i * 3, 95 + (i % 2), 2, 1, '#d8c09c') for i in range(7)]
    return d
D['vloer'] = vloer()
# ---------- meubels ----------
def bar():
    d = Doek(58, 44); y = 19 # bovenkant van het blad
    paneel_y = y + 9; hout(d, 2, y + 8, 54, 16, NOOT[1:5], .02, 4, True)
    for i in range(4): x = 4 + i * 13; paneel(d, x, y + 10, 11, 9, NOOT[2:6], i); d.rect(x + 1, y + 11, 9, 1, NOOT[1])
    d.rect(2, y + 21, 54, 3, NOOT[0]); d.rect(1, y + 20, 56, 1, MESSING[5]); d.rect(1, y + 21, 56, 1, MESSING[2]); [d.rect(x, y + 20, 2, 4, MESSING[3]) for x in (7, 28, 49)]
    d.rect(1, y, 56, 8, NOOT[0]); hout(d, 1, y, 56, 6, NOOT[2:], .06, 9); d.rect(1, y, 56, 1, NOOT[6]); d.rect(1, y + 6, 56, 1, NOOT[3]); d.rect(1, y + 7, 56, 1, NOOT[1]); d.rect(3, y + 8, 52, 1, '#ffc050'); d.rect(3, y + 9, 52, 1, '#ff9830', .5)
    d.bol(29, y + 15, 6, 4.4, MESSING[2:], RAND, 1.05); d.rect(25, y + 13, 8, 1, '#6c1c18'); d.rect(26, y + 15, 7, 1, '#6c1c18'); d.rect(27, y + 17, 5, 1, '#6c1c18')
    # koperen tapzuil met drie kranen, druppelrooster en vers glas
    d.rect(17, y + 2, 24, 3, RAND); d.rect(18, y + 2, 22, 2, CHROOM[3]); [d.rect(x, y + 2, 1, 2, CHROOM[1]) for x in range(19, 40, 2)]
    d.buis(21, 9, 3, y - 7, KOPER); d.buis(34, 9, 3, y - 7, KOPER); d.ligt(16, 5, 26, 5, KOPER); d.bol(16, 7.4, 2, 2.4, KOPER[1:]); d.bol(41, 7.4, 2, 2.4, KOPER[1:])
    for x, C in ((19, ROOD), (28, IVOOR), (37, ['#0c3418', '#1c6430', '#38a04c', '#80dc78'])): d.rect(x - 1, 0, 4, 6, RAND); d.rect(x, 0, 2, 5, C[2]); d.rect(x, 0, 1, 4, C[-1]); d.rect(x, 10, 2, 3, CHROOM[4]); d.rect(x + 1, 10, 1, 3, CHROOM[2])
    d.rect(26, 13, 6, 8, RAND); d.rect(27, 15, 4, 5, '#f0a020'); d.rect(27, 15, 1, 5, '#ffe070'); d.rect(29, 17, 1, 1, '#ffe8a0'); d.rect(26, 12, 6, 3, '#fffaf0'); d.rect(27, 11, 3, 1, '#ffffff'); d.rect(32, 15, 1, 1, CHROOM[4]); d.rect(33, 16, 1, 2, CHROOM[4]); d.rect(32, 18, 1, 1, CHROOM[4])
    for x in (4, 9): d.rect(x, y - 4, 5, 7, RAND); d.rect(x + 1, y - 4, 3, 6, '#a8c8d8'); d.rect(x + 1, y - 4, 1, 6, '#ffffff'); d.rect(x + 3, y - 2, 1, 4, '#7098b0')
    d.ovaal(49, y + 1.5, 5.4, 2.6, RAND); d.ovaal(49, y + 1, 4.6, 2, '#a83c30'); d.ovaal(49, y - .5, 4, 1.6, '#c88030'); [d.rect(x, y - 2 + (x % 2), 2, 1, '#f8d078') for x in (46, 48, 50)]; d.rect(47, y - 1, 1, 1, '#fff0c0')
    return d.rand()
def kruk():
    d = Doek(15, 20); d.buis(6, 6, 2, 11, CHROOM); d.rect(3, 12, 8, 1, CHROOM[4]); d.rect(3, 13, 8, 1, CHROOM[1]); d.bol(7, 17, 5, 1.6, CHROOM[1:]); d.rect(2, 4, 11, 3, ROOD[0]); d.rect(2, 5, 11, 1, CHROOM[4]); d.bol(7, 3, 5.6, 2, ROOD[1:], RAND, 1.1); d.rect(6, 3, 2, 1, ROOD[1]); return d.rand()
def tvkast():
    d = Doek(60, 20); hout(d, 1, 2, 58, 6, NOOT[2:], .04, 3); d.rect(1, 2, 58, 1, NOOT[6]); d.rect(1, 8, 58, 1, NOOT[1]); hout(d, 2, 9, 56, 8, NOOT[1:5], -.05, 6)
    d.rect(3, 9, 16, 7, '#0c0a12'); d.rect(41, 9, 16, 7, '#0c0a12')
    for x in (4, 42): # luidsprekers achter een roostertje
        for i, r in ((4, 3), (11, 2.4)): d.ovaal(x + i - .5, 12, r, r, ZWART[2]); d.ovaal(x + i - .5, 12, r - 1, r - 1, ZWART[1]); d.rect(x + i - 1, 11, 1, 1, ZWART[4])
    d.rect(21, 9, 18, 7, '#140c14'); d.rect(22, 11, 10, 4, ZWART[2]); d.rect(22, 11, 10, 1, ZWART[4]); d.rect(23, 13, 4, 1, '#0c0a12'); d.rect(30, 13, 1, 1, '#58f0a0'); [d.rect(33 + i, 10 + i % 2, 1, 5 - i % 2, c) for i, c in enumerate(('#e84040', '#f0c040', '#48a0e0', '#e8e0d0', '#50b858'))]
    d.ligt(19, 4, 22, 2, ZWART[1:]); d.rect(38, 4, 1, 1, '#60a0ff'); [d.rect(x, 17, 3, 2, NOOT[1]) for x in (4, 53)]
    d.buis(5, 0, 4, 5, IVOOR, MAT); [d.lijn(7, 1, 7 + a, -0 + abs(a) // 3, '#58a848') for a in (-3, 3)]; d.rect(6, 0, 3, 1, '#8cd860'); d.rect(47, 1, 6, 4, RAND); d.rect(48, 1, 4, 3, '#d8b070'); d.rect(49, 2, 2, 1, '#5c80a0'); return d.rand()
def bank(): # leren chesterfield van achteren, met een geruite plaid
    d = Doek(60, 30); d.rect(8, 1, 44, 6, LEER[1]); [(d.bol(14 + i * 15.5, 4.5, 7.2, 3.6, LEER[1:5], LEER[0], .9)) for i in range(3)]
    d.zet((d.xx >= 5) & (d.xx < 55) & (d.yy >= 7) & (d.yy < 26), d.trap(.78 - (d.yy - 7) / 34 + d.ruis(6, 5, 2) * .1 - np.abs(d.xx - 26) / 170, LEER[:5]))
    d.ligt(5, 7, 50, 4, LEER, MAT)
    for j in range(3):
        for i in range(8 - j % 2): x, y = 9 + i * 6 + (j % 2) * 3, 14 + j * 4; d.rect(x, y, 1, 1, LEER[0]); d.rect(x + 1, y - 1, 1, 1, LEER[4]); d.rect(x - 1, y + 1, 1, 1, LEER[1]); d.rect(x - 2, y + 2, 1, 1, LEER[1]); d.rect(x + 1, y + 1, 1, 1, LEER[1]); d.rect(x + 2, y + 2, 1, 1, LEER[1])
    for x in (1, 52): d.buis(x, 6, 7, 20, LEER[:5], MAT, LEER[0]); d.bol(x + 3, 6, 3.6, 3.4, LEER[1:], LEER[0], 1.0); d.rect(x + 3, 6, 1, 1, LEER[1]); [d.rect(x + 1, 11 + j * 3, 1, 1, MESSING[5]) for j in range(5)]
    d.rect(8, 24, 44, 2, LEER[0]); [d.rect(9 + i * 3, 24, 1, 1, MESSING[4]) for i in range(14)]; [(d.rect(x, 26, 4, 3, NOOT[1]), d.rect(x, 26, 1, 2, NOOT[3])) for x in (4, 52)]
    m = d.vlak([(37, 3), (47, 3), (48, 19), (37, 19)]); d.zet(m, '#c88c28'); d.zet(m & (((d.xx - 37) % 5) < 2), '#8c3428'); d.zet(m & ((d.yy % 5) < 2), '#a85428'); d.zet(m & (d.yy % 5 < 2) & (((d.xx - 37) % 5) < 2), '#5c1c1c'); d.zet(m & (((d.xx - 37) % 5) == 3), '#f0cc70'); d.zet(m & (d.yy < 5), '#ffe0a0', .3); [d.rect(37 + i * 2, 20, 1, 2, '#f0cc70') for i in range(6)]; d.rect(48, 5, 1, 15, LEER[0]); return d.rand()
def tafel(): # kistentafel met controller, chips en een biertje
    d = Doek(32, 18); hout(d, 1, 3, 30, 8, NOOT[2:], .06, 2); [d.rect(1, y, 30, 1, NOOT[3]) for y in (6, 9)]; d.rect(1, 3, 30, 1, NOOT[6]); d.rect(1, 11, 30, 2, NOOT[2]); d.rect(1, 11, 30, 1, NOOT[4]); [(d.rect(x, 13, 3, 4, NOOT[1]), d.rect(x, 13, 1, 4, NOOT[3])) for x in (2, 27)]; [d.rect(x, 11, 2, 2, CHROOM[2]) for x in (1, 29)]
    d.rect(4, 4, 9, 4, ZWART[0]); d.rect(4, 4, 9, 3, ZWART[3]); d.rect(4, 7, 3, 2, ZWART[2]); d.rect(10, 7, 3, 2, ZWART[2]); d.rect(5, 5, 2, 1, ZWART[5]); d.rect(10, 5, 1, 1, '#ff5848'); d.rect(11, 4, 1, 1, '#58c0ff'); d.rect(5, 4, 7, 1, ZWART[4])
    d.ovaal(19, 6, 4.4, 2.6, RAND); d.ovaal(19, 6, 3.6, 2, '#3870a0'); d.ovaal(19, 4.6, 3, 1.4, '#e8a830'); d.rect(17, 3, 2, 1, '#ffd870'); d.rect(20, 4, 2, 1, '#ffd870'); d.rect(25, 0, 3, 8, '#14301c'); d.rect(26, 0, 1, 2, '#f8e0a0'); d.rect(25, 3, 2, 5, '#3c8c48'); d.rect(25, 5, 3, 2, '#f8ecd0'); return d.rand()
def speelkast(): # het scherm (16 x 14 op 4,10) en de lichtbak tekent studio.js erin
    d = Doek(25, 46); d.zet(d.vlak([(2, 1), (22, 1), (22, 24), (23, 30), (23, 44), (1, 44), (1, 30), (2, 24)]), PAARS[2]); d.rect(1, 2, 2, 42, PAARS[4]); d.rect(3, 2, 1, 42, PAARS[3]); d.rect(20, 2, 3, 42, PAARS[1]); d.rect(2, 1, 21, 1, PAARS[5]); d.rect(4, 9, 17, 15, '#0c0814'); d.rect(4, 3, 17, 6, '#ffc030')
    d.zet(d.vlak([(2, 25), (22, 25), (24, 31), (0, 31)]), ZWART[2]); d.rect(2, 25, 21, 1, ZWART[5]); d.rect(0, 31, 25, 2, ZWART[0]); d.rect(1, 31, 23, 1, '#f040a0'); d.rect(6, 25, 1, 3, CHROOM[4]); d.bol(6, 24, 1.6, 1.4, ROOD[1:]); [(d.rect(x, y, 2, 2, c), d.rect(x, y, 1, 1, '#ffffff')) for x, y, c in ((12, 27, '#ffd840'), (15, 26, '#48e070'), (18, 27, '#48b0ff'))]
    d.rect(4, 34, 17, 10, PAARS[1]); d.poly([(4, 44), (4, 40), (16, 34), (21, 34)], '#f040a0'); d.poly([(8, 44), (20, 35), (21, 35), (21, 38), (13, 44)], '#ffa030'); d.rect(9, 35, 7, 7, RAND); d.rect(10, 36, 5, 5, CHROOM[2]); d.rect(10, 36, 5, 1, CHROOM[4]); d.rect(11, 38, 1, 2, '#0c0814'); d.rect(13, 38, 1, 2, '#ff5040'); d.rect(1, 43, 23, 2, ZWART[0]); return d.rand()
def piano():
    d = Doek(44, 44); hout(d, 2, 6, 40, 36, MAHO[:5], .08, 3); d.rect(1, 5, 42, 3, MAHO[3]); d.rect(1, 5, 42, 1, MAHO[5]); d.rect(1, 8, 42, 1, MAHO[0])
    for x in (4, 28): paneel(d, x, 10, 12, 10, MAHO[1:], x); d.lijn(x + 3, 17, x + 6, 12, MAHO[4]); d.lijn(x + 6, 12, x + 9, 17, MAHO[4]); d.rect(x + 5, 14, 3, 3, MESSING[3]); d.rect(x + 5, 14, 2, 1, MESSING[5])
    # bladmuziek
    d.rect(16, 8, 13, 13, RAND); d.rect(17, 9, 11, 11, IVOOR[3]); d.rect(22, 9, 1, 11, IVOOR[1]); [(d.rect(18, y, 4, 1, '#a8a0b0'), d.rect(23, y, 4, 1, '#a8a0b0')) for y in (11, 14, 17)]; [d.rect(x, y, 1, 2, '#201828') for x, y in ((18, 10), (20, 11), (24, 10), (26, 11), (19, 13), (24, 14), (26, 13), (18, 17), (21, 16), (25, 17))]; d.rect(15, 20, 15, 1, MAHO[5])
    # toetsen: 24 witte en de zwarte in groepjes van twee en drie
    d.rect(0, 21, 44, 9, MAHO[1]); d.rect(0, 21, 44, 1, '#a01c28'); d.rect(0, 28, 44, 1, MAHO[4]); d.rect(0, 21, 3, 8, MAHO[3]); d.rect(41, 21, 3, 8, MAHO[3]); d.rect(0, 21, 3, 1, MAHO[5]); d.rect(41, 21, 3, 1, MAHO[5]); d.rect(3, 22, 38, 6, '#fffcf4'); d.rect(3, 27, 38, 1, '#c8c0c8'); [d.rect(x, 25, 1, 3, '#b0a8b4') for x in range(5, 41, 3)]
    for i in range(13): (i % 7 not in (2, 6)) and d.rect(5 + i * 3, 22, 2, 4, '#181420') or None
    d.rect(3, 31, 38, 11, MAHO[1]); paneel(d, 6, 32, 32, 7, MAHO[1:5], 7); [(d.rect(x, 39, 2, 3, MESSING[5]), d.rect(x + 1, 40, 1, 2, MESSING[2])) for x in (18, 21, 24)]; [(d.buis(x, 29, 3, 13, MAHO[1:], METAAL, MAHO[0]), d.rect(x - 1, 41, 5, 1, MAHO[0])) for x in (3, 38)]
    # kandelaar, metronoom en een foto erop
    d.rect(4, 4, 4, 1, MESSING[4]); d.rect(5, 1, 2, 4, '#fff4d8'); d.rect(5, 0, 1, 1, '#ffb030'); d.poly([(36, 0), (38, 0), (40, 5), (34, 5)], NOOT[4]); d.lijn(37, 4, 39, 0, MESSING[5]); d.rect(28, 1, 5, 4, NOOT[5]); d.rect(29, 2, 3, 2, '#88b8d0'); return d.rand()
def drums():
    d = Doek(52, 42); C = ROOD
    for x, y, h in ((5, 12, 26), (45, 8, 30), (10, 6, 28)): d.rect(x, y, 1, h, CHROOM[4]); d.rect(x + 1, y, 1, h, CHROOM[2]); [d.lijn(x, y + h - 5, x + a, y + h, CHROOM[3]) for a in (-4, 4)]
    def bek(x, y, rx, ry=1.6): d.bol(x, y, rx, ry, MESSING[2:], RAND, 1.1, -.4, -.5); d.lijn(x - rx * .5, y, x + rx * .3, y, MESSING[4]); d.rect(x - 1, y - 2, 2, 1, MESSING[6]); d.rect(x - 1, y - 1, 2, 1, MESSING[3])
    def trom(x, y, w, h):
        d.ovaal(x, y + h, w + 1, 3, RAND); d.buis(x - w, y, w * 2 + 1, h, C, METAAL); d.zet(d.el(x, y + h, w, 2) & (d.yy >= y + h), C[1]); d.rect(x - w, y + h - 1, w * 2 + 1, 1, CHROOM[3]); [(d.rect(x + q, y + 2, 1, h - 2, CHROOM[5]), d.rect(x + q, y + h // 2, 1, 1, CHROOM[2])) for q in (-w + 2, 0, w - 2)]
        d.ovaal(x, y, w + .4, 2.4, CHROOM[2]); d.ovaal(x, y - .3, w - .2, 1.8, CHROOM[5]); d.ovaal(x, y, w - 1.2, 1.2, '#e8e0d4'); d.rect(x - w + 2, y - 1, 3, 1, '#ffffff')
    bek(5, 12, 6); trom(18, 10, 6, 7); trom(32, 10, 6, 7); trom(43, 23, 6, 13); trom(8, 22, 6, 6); [d.lijn(x, 36, x + a, 40, CHROOM[3]) for x, a in ((38, -1), (48, 1))]; [d.lijn(8, 28, 8 + a, 34, CHROOM[2]) for a in (-4, 4)]
    [d.lijn(x, 34, x + a, 40, CHROOM[4]) for x, a in ((15, -3), (35, 3))]
    d.ovaal(25, 28, 13, 12.4, RAND); d.zet(d.el(25, 28, 12.2, 11.6), d.trap(.9 - np.hypot(d.xx - 18, d.yy - 20) / 26, C)); d.zet(d.el(25, 28, 10.3, 9.8), CHROOM[2]); d.zet(d.el(25, 28, 9.7, 9.2), d.trap(1.12 - np.hypot(d.xx - 21, d.yy - 24) / 22, ['#a8947c', '#d4c4a4', '#f0e4c8', '#fffaec', '#ffffff'], .4))
    for a in range(8): q = a * math.pi / 4 + .39; d.rect(25 + math.cos(q) * 11.2, 28 + math.sin(q) * 10.7, 1, 2, CHROOM[5])
    d.poly([(21, 23), (23, 23), (23, 27), (27, 27), (27, 23), (29, 23), (29, 33), (27, 33), (27, 29), (23, 29), (23, 33), (21, 33)], '#20141c'); d.rect(20, 23, 1, 10, '#c83038'); d.rect(20, 35, 10, 1, '#c83038'); bek(44, 7, 6.6); bek(11, 5, 6.4)
    d.lijn(12, 20, 5, 18, NOOT[6]); d.lijn(12, 21, 4, 21, NOOT[5]); return d.rand()
def versterker(k): # 0: klassiek zwart met goud, 1: tweed met een los kopje erop
    d = Doek(23, 30); T = [ZWART, ['#4c2c10', '#7c5020', '#b08038', '#d8ac60', '#f4dc98']][k]; y = 7 if k else 6; L = lambda x, y, w, h, z: (d.zet((d.xx >= x) & (d.xx < x + w) & (d.yy >= y) & (d.yy < y + h), d.trap(.42 + ((d.xx + d.yy) % 2) * .16 + (d.yy <= y) * .5 - (d.xx > x + w - 2) * .25, T, .3)))
    L(1, y, 21, 28 - y, 1); [(d.rect(a, b, 2, 2, MESSING[5]), d.rect(a + (a > 5), b + 1, 1, 1, MESSING[2])) for a in (1, 20) for b in (y, 26)]
    d.rect(3, y + 2, 17, 4, MESSING[3] if not k else CHROOM[2]); d.rect(3, y + 2, 17, 1, MESSING[6] if not k else CHROOM[5]); [(d.rect(4 + i * 3, y + 3, 2, 2, '#14101a'), d.rect(4 + i * 3, y + 3, 1, 1, '#f4f4f4')) for i in range(4)]; d.rect(17, y + 3, 2, 2, '#ff4030'); d.rect(17, y + 3, 1, 1, '#ffd0a0')
    m = (d.xx >= 3) & (d.xx < 20) & (d.yy >= y + 7) & (d.yy < 26); G = ['#241c1c', '#3c302c', '#5c4c40', '#7c6c58'] if not k else ['#38281c', '#5c4430', '#806448', '#a08860']; d.zet(m, d.trap(.5 + ((d.xx + d.yy) % 2) * .22 - np.where(d.el(11, y + 13, 6.4, 6.2), .3, 0) - np.where(d.el(11, y + 13, 2.4, 2.4), .2, -.0) + (d.yy < y + 9) * .15, G, .25)); d.rect(5, y + 9, 5, 1, '#fff8e0'); d.rect(6, y + 10, 3, 1, '#c8b890')
    d.rect(8, y - 1, 7, 1, ZWART[3])
    if k: d.rect(4, 0, 15, 7, ZWART[1]); d.rect(4, 0, 15, 1, ZWART[4]); d.rect(5, 2, 13, 3, '#6c2c14'); [(d.rect(6 + i * 4, 2, 2, 3, '#ffb040'), d.rect(6 + i * 4, 2, 1, 2, '#fff0b0')) for i in range(3)]
    else: d.rect(3, 2, 5, 4, '#d8d0c0'); d.rect(3, 2, 5, 1, '#ffffff'); d.rect(4, 4, 3, 1, '#c03838'); d.buis(15, 1, 3, 4, ['#58381c', '#a87030', '#f0c878'], MAT)
    return d.rand()
def standaard(C, soort): d = Doek(15, 33); d.lijn(3, 31, 6, 20, CHROOM[2]); d.lijn(11, 31, 8, 20, CHROOM[2]); gitaar(d, 2, 1, C, soort); d.rect(2, 28, 4, 1, ZWART[3]); d.rect(9, 28, 4, 1, ZWART[3]); return d.rand()
def microfoon(): d = Doek(14, 32); d.rect(6, 7, 1, 21, CHROOM[4]); d.rect(7, 7, 1, 21, CHROOM[2]); d.rect(6, 15, 2, 2, ZWART[2]); d.bol(6.5, 3.5, 2.6, 2.8, CHROOM, RAND, 1.05); d.rect(4, 4, 6, 1, MESSING[4]); d.poly([(5, 7), (9, 7), (8, 10), (6, 10)], ZWART[2]); d.bol(6.5, 29, 5, 1.6, ZWART[1:], RAND); d.poly([(8, 12), (11, 13), (10, 22), (8, 20)], '#d83c40'); d.rect(9, 14, 1, 6, '#f8a080'); return d.rand()
def mengtafel(): # tafel met mengpaneel, laptop, twee luidsprekers en een kop koffie
    d = Doek(44, 34); hout(d, 1, 14, 42, 8, NOOT[2:], .02, 5); d.rect(1, 14, 42, 1, NOOT[6]); d.rect(1, 22, 42, 2, NOOT[1]); d.rect(1, 22, 42, 1, NOOT[4]); [(d.rect(x, 24, 3, 9, ZWART[1]), d.rect(x, 24, 1, 9, ZWART[4])) for x in (3, 38)]; d.rect(6, 26, 32, 1, ZWART[2]); d.rect(30, 27, 7, 6, ZWART[1]); d.rect(30, 27, 7, 1, ZWART[4]); d.rect(32, 29, 3, 1, '#48e070')
    for x in (1, 34): d.rect(x, 0, 9, 15, RAND); d.zet((d.xx > x) & (d.xx < x + 8) & (d.yy > 0) & (d.yy < 14), d.trap(.7 - (d.xx - x) / 16, ZWART[:5])); d.rect(x + 1, 1, 7, 1, ZWART[5]); d.ovaal(x + 4, 4, 1.8, 1.8, '#c8b070'); d.rect(x + 4, 4, 1, 1, '#fff0c0'); d.ovaal(x + 4, 9, 3.2, 3.2, ZWART[0]); d.ovaal(x + 4, 9, 2.4, 2.4, '#e8a830'); d.ovaal(x + 4, 9, 1, 1, '#6c3c10')
    d.poly([(13, 4), (30, 4), (31, 14), (12, 14)], RAND); d.rect(14, 5, 16, 8, '#101828'); [(d.rect(15 + i, 9 - h, 1, h * 2, c)) for i, (h, c) in enumerate(zip([1, 2, 3, 2, 4, 3, 1, 2, 4, 3, 2, 3, 1, 1], ['#40e0a0', '#40e0a0', '#80f080', '#f0e050'] * 4))]; d.rect(14, 5, 16, 1, '#4880c0')
    d.poly([(11, 15), (32, 15), (34, 22), (9, 22)], RAND); d.poly([(12, 15), (31, 15), (33, 21), (10, 21)], ZWART[3]); d.rect(12, 15, 20, 1, ZWART[5])
    for i in range(7): x = 13 + i * 3; d.rect(x, 16, 1, 1, ['#ff5848', '#ffd040', '#48c0ff'][i % 3]); d.rect(x, 18, 1, 3, ZWART[0]); d.rect(x - 1 + 0, 18 + (i * 5) % 3, 2, 1, '#fffaf0')
    d.rect(36, 16, 4, 4, '#d84040'); d.rect(36, 16, 4, 1, '#3c1c10'); d.rect(36, 17, 1, 3, '#ff9880'); d.rect(40, 17, 1, 2, '#d84040'); d.ligt(3, 17, 4, 2, IVOOR, MAT); return d.rand()
def platenkast(): # kast vol lp's met een draaitafel erop; de plaat draait in studio.js (midden op 13,7)
    d = Doek(40, 34); d.rect(2, 13, 36, 19, NOOT[1]); hout(d, 1, 5, 38, 8, NOOT[2:], .05, 4); d.rect(1, 5, 38, 1, NOOT[6]); d.rect(1, 13, 38, 1, NOOT[2]); R = np.random.default_rng(8); K = ['#d84840', '#f0b840', '#4888c8', '#58a860', '#e8dcc0', '#8c4ca0', '#e07838', '#386878', '#f0a0b0', '#2c2c3c']
    for a in (3, 21):
        d.rect(a, 15, 16, 14, '#140a0c'); x = a + 1
        while x < a + 15: c = K[R.integers(0, 10)]; h = int(R.integers(0, 2)); d.rect(x, 16 + h, 1, 13 - h, c); d.rect(x, 19 + int(R.integers(0, 5)), 1, 2, '#fff4dc' if c != '#e8dcc0' else '#a84040'); x += 1 + (R.random() < .25)
    d.rect(1, 29, 38, 2, NOOT[4]); d.rect(1, 29, 38, 1, NOOT[5]); [d.rect(x, 31, 3, 2, NOOT[1]) for x in (3, 34)]
    d.rect(3, 3, 22, 9, RAND); d.rect(4, 3, 20, 7, ZWART[3]); d.rect(4, 3, 20, 1, ZWART[5]); d.rect(4, 10, 20, 1, ZWART[1]); d.ovaal(12.5, 6.5, 7, 3.2, ZWART[0]); d.ovaal(12.5, 6.5, 2, 1, '#e84848'); d.lijn(22, 4, 18, 7, CHROOM[5]); d.rect(22, 3, 2, 2, CHROOM[4]); d.rect(22, 8, 1, 1, '#ff5040')
    d.poly([(28, 2), (36, 0), (37, 9), (29, 11)], '#2c3868'); d.poly([(29, 3), (35, 1), (36, 5), (29, 7)], '#f08848'); d.ovaal(32.5, 4, 1.6, 1.6, '#ffe890'); d.rect(30, 8, 5, 1, '#f8f0e0'); return d.rand()
def balk(): d = Doek(272, 8); hout(d, 0, 0, 272, 8, NOOT[1:6], 0, 14); d.rect(0, 0, 272, 1, NOOT[5]); d.rect(0, 7, 272, 1, NOOT[0]); [(d.rect(x, 0, 1, 8, NOOT[1]), d.rect(x + 2, 3, 1, 1, NOOT[0]), d.rect(x - 2, 3, 1, 1, NOOT[0])) for x in range(68, 272, 68)]; return d
D |= dict(bar=bar(), kruk=kruk(), tvkast=tvkast(), bank=bank(), tafel=tafel(), speelkast=speelkast(), piano=piano(), drums=drums(), amp0=versterker(0), amp1=versterker(1), rood=standaard(ROOD, 'v'), akoestisch=standaard(['#5c2c0c', '#94501c', '#cc8434', '#f0b860', '#ffe4a8'], 'a'), mic=microfoon(), mengtafel=mengtafel(), platenkast=platenkast(), balk=balk())
vel('../studio/studio', D, 272)
