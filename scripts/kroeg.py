# De Gouden Puntmuts van binnen: achterwand, vloer met kleed, lichtplassen en schaduwen, meubels, en alle gasten, op ware grootte (16 beeldpunten = 1 meter).
# Schrijft src/images/kroeg/kroeg.webp en src/game/kroegvel.js (de plek van elk deel). Gebruik: python3 scripts/kroeg.py
import os, json
from kunst import *
os.makedirs('src/images/kroeg', exist_ok=True); D = {}
NOOT = ['#1c0c0c', '#34180f', '#542a18', '#7c4424', '#a86434', '#d49454', '#f4c888']; KOPER = ['#3c180c', '#7c3814', '#b86428', '#e89c4c', '#ffd898', '#fff8e0']; IVOOR = ['#a8947c', '#ccbca0', '#e8dcc4', '#faf4e4', '#ffffff']
PLEISTER = ['#5c3818', '#80542a', '#a4743c', '#c49450', '#dcb068']; STEEN = ['#30262c', '#4c4044', '#6c5c5c', '#8c7c74', '#b0a090', '#d4c6b0']; ROOD = ['#3c0610', '#701020', '#a81c2c', '#d83c40', '#f87c68', '#ffd0bc']; GROEN = ['#0c2018', '#183c28', '#28603c', '#409054', '#70bc70', '#b0e498']; GOUD = MESSING
def hout(d, x, y, w, h, cols, licht=0, z=1, staand=False):
    m = (d.xx >= x) & (d.xx < x + w) & (d.yy >= y) & (d.yy < y + h); n = d.ruis(1.7, 14, z) if staand else d.ruis(14, 1.7, z); d.zet(m, d.trap(.34 + n * .38 + licht, cols, .5))
def paneel(d, x, y, w, h, cols, z=1): hout(d, x, y, w, h, cols, -.06, z); d.rect(x, y, w, 1, cols[0]); d.rect(x, y, 1, h, cols[0]); d.rect(x, y + h - 1, w, 1, cols[-3]); d.rect(x + w - 1, y, 1, h, cols[-3])
def tint(c, n=6): # kleurtrap van een kleur: koele schaduw, warm licht
    c = hx(c); S, L = hx('#1c0c28'), hx('#fff4d0'); return ['#%02x%02x%02x' % tuple(int(v) for v in k) for k in [c + (S - c) * k for k in (.72, .48, .24)] + [c] + [c + (L - c) * k for k in (.3, .6)]]
def pul(d, x, y, vol=1): # bierpul van 6 breed en 7 hoog
    d.rect(x - 1, y, 6, 7, RAND); d.rect(x, y + 1, 4, 5, '#e89818'); d.rect(x, y + 1, 1, 5, '#ffe070'); d.rect(x + 2, y + 3, 1, 2, '#ffc848'); d.rect(x - 1, y - 1, 6, 1, RAND); d.rect(x, y - 1, 4, 2, '#fffaf0'); d.rect(x + 1, y - 2, 2, 1, '#ffffff'); d.rect(x + 5, y + 1, 1, 1, '#c4d8e4'); d.rect(x + 5, y + 4, 1, 1, '#c4d8e4'); d.rect(x + 6, y + 2, 1, 2, '#c4d8e4')
def kaars(d, x, y, h=5): d.rect(x, y, 2, h, '#fff0d0'); d.rect(x + 1, y + 1, 1, h - 1, '#d8b888'); d.rect(x, y - 3, 2, 3, '#ffa830'); d.rect(x, y - 2, 1, 2, '#fff4b0'); d.rect(x - 1, y + h, 4, 1, GOUD[4])
def blad(d, x, y, r=4, C=('#1c4820', '#3c8c38', '#80cc58')): # wietblad
    for a, l in ((-90, 1), (-52, .9), (-128, .9), (-12, .7), (-168, .7), (90, .35)): q = math.radians(a); d.lijn(x, y, x + math.cos(q) * r * l, y + math.sin(q) * r * l, C[1] if a != -90 else C[2])
    d.rect(x, y, 1, 1, C[0])
# ---------- achterwand ----------
W = 256
def wand():
    d = Doek(W, 42, PLEISTER[2]); d.zet(d.yy < 24, d.trap(.42 + d.ruis(13, 7, 3, 2) * .5 - (d.yy < 9) * (9 - d.yy) * .045, PLEISTER, .7))
    r = np.random.default_rng(5) # barsten met baksteen erachter
    for x, y, w in ((104, 12, 9), (150, 15, 10), (205, 5, 8)):
        m = d.el(x, y, w, 4 + w / 5); d.zet(m, PLEISTER[0]); j = (d.yy // 3).astype(int); u = (d.xx + (j % 2) * 3) % 7; q = d.el(x, y, w - 1, 3 + w / 5); d.zet(q, d.trap(.55 + d.ruis(5, 3, 8) * .4, ['#5c2014', '#8c3820', '#b45830', '#d07c48'])); d.zet(q & ((d.yy % 3 == 2) | (u == 6)), '#6c4024')
    # lambrisering
    d.rect(0, 23, W, 19, NOOT[0]); hout(d, 0, 26, W, 13, NOOT[1:5], .05, 5, True)
    for x in range(0, W, 16): paneel(d, x + 2, 28, 12, 9, NOOT[1:6], x + 1); d.rect(x + 15, 26, 1, 12, NOOT[1])
    d.rect(0, 23, W, 1, NOOT[6]); d.rect(0, 24, W, 1, NOOT[4]); d.rect(0, 25, W, 1, NOOT[1]); hout(d, 0, 38, W, 3, NOOT[1:5], .15, 8); d.rect(0, 38, W, 1, NOOT[5]); d.rect(0, 41, W, 1, NOOT[0])
    # staanders van ruwe stammen met schoren
    for x in (81, 145, 209):
        d.buis(x, 0, 6, 41, NOOT[1:6], MAT); [d.rect(x + 1 + k % 3, 6 + k * 7, 2, 1, NOOT[1]) for k in range(5)]; d.rect(x + 2, 17, 2, 3, NOOT[1])
        for s in (-1, 1): [d.lijn(x + 3 + s * 3, 10 - k, x + 3 + s * 12, 1 - k, NOOT[c]) for k, c in ((-1, 1), (0, 3), (1, 5))]
    # wortels en aarde langs het plafond
    top = 2 + np.sin(d.xx * .11) * 1.3 + d.ruis(5, 99, 6) * 3; d.zet(d.yy < top, d.trap(.3 + d.ruis(3, 2, 9) * .7, ['#20120c', '#38200f', '#54321c', '#74482a'])); d.zet((d.yy >= top) & (d.yy < top + 1), '#8c5c34')
    for x, l, s in ((60, 12, 1), (99, 9, -1), (113, 6, 1), (160, 13, 1), (165, 8, -1), (200, 10, -1), (212, 7, 1)):
        for i in range(l): a = x + round(math.sin(i * .6 + x) * 1.6) + s * i // 4; d.rect(a, 3 + i, 2 if i < l - 4 else 1, 1, '#8c5c34' if i % 3 else '#5c3a20'); (i == l // 2) and d.lijn(a, 3 + i, a + s * 4, 6 + i, '#74482a')
    # drankkast met spiegelwand, verlicht van binnen
    d.rect(1, 3, 78, 37, NOOT[0]); hout(d, 2, 4, 76, 35, NOOT[1:6], .1, 11); d.rect(1, 2, 78, 1, NOOT[6]); d.rect(1, 3, 78, 1, NOOT[4])
    m = (d.xx > 3) & (d.xx < 76) & (d.yy > 5) & (d.yy < 38); d.zet(m, d.trap(1 - np.abs((d.yy - 6) % 11 - 1) / 15 - np.abs(d.xx - 39) / 120, ['#2c140c', '#5c2c10', '#a05818', '#e09830', '#ffd870'], .8))
    F = [('#1c4c24', '#48a048', '#b0f090'), ('#5c2408', '#b86020', '#ffc070'), ('#203c70', '#4c90d0', '#c0ecff'), ('#5c0c1c', '#b82c3c', '#ff9888'), ('#8c7c60', '#e8dcb8', '#ffffff'), ('#6c4808', '#e0a828', '#fff0a0'), ('#381458', '#8438b8', '#e0a8ff')]
    for plank, z in ((16, 0), (27, 3)):
        x, i = 5, z
        while x < 71:
            a, b, c = F[(i * 5 + i // 3) % 7]; k = (i * 7 + z) % 5; w = [3, 4, 3, 5, 3][k]; h = [7, 5, 6, 5, 8][k]
            if k == 3: d.bol(x + 2, plank - 2.4, 2.4, 2.2, ['#5c3018', '#905028', '#c07840', '#e8a868'], None); d.rect(x + 1, plank - 6, 2, 2, '#c07840'); d.rect(x + 1, plank - 7, 2, 1, '#f8e0a0') # kruikje
            else: d.rect(x, plank - h + 2, w, h - 2, a); d.rect(x, plank - h + 2, w - 1, h - 2, b); d.rect(x, plank - h + 2, 1, h - 3, c); d.rect(x + 1, plank - h, 1, 2, b); d.rect(x + 1, plank - h - 1, 1, 1, '#f8e0a0'); i % 2 and d.rect(x, plank - 3, w - 1, 2, '#f8ecd0')
            x += w + 1; i += 1
        d.rect(3, plank, 74, 2, NOOT[2]); d.rect(3, plank, 74, 1, NOOT[6])
    for i in range(12): x = 6 + i * 6; d.rect(x, 29, 4, 5, '#d8e8f0'); d.rect(x + 1, 30, 2, 4, '#a8c8d8'); d.rect(x, 29, 1, 5, '#ffffff'); d.rect(x + 4, 31, 1, 2, '#c4d8e4')
    # staande klok die al sinds 1723 stilstaat, met lijstjes van stamgasten ernaast
    d.rect(154, 6, 13, 34, RAND); hout(d, 155, 7, 11, 32, NOOT[2:], .05, 4, True); d.poly([(153, 7), (160, 2), (167, 7)], NOOT[4]); d.lijn(153, 7, 160, 2, NOOT[6]); d.ovaal(160, 12, 4.4, 4.4, GOUD[3]); d.ovaal(160, 12, 3.4, 3.4, '#fff4d8'); d.lijn(160, 12, 160, 9, RAND); d.lijn(160, 12, 162, 13, RAND); d.rect(157, 19, 7, 14, RAND); d.rect(158, 20, 5, 12, '#5c2c14'); d.rect(160, 20, 1, 7, GOUD[5]); d.bol(160, 28, 1.8, 1.8, GOUD[2:], None)
    # uithangbord met de gouden puntmuts, met een lampje erboven
    d.gloed(186, 10, 24, '#ffb040', .45, 7); d.rect(170, 2, 33, 19, RAND); d.rect(171, 3, 31, 17, GOUD[3]); d.rect(171, 3, 31, 1, GOUD[5]); d.rect(172, 4, 29, 15, '#0c2c20'); d.zet((d.xx >= 173) & (d.xx < 200) & (d.yy >= 5) & (d.yy < 18), d.trap(.9 - np.hypot(d.xx - 186, (d.yy - 11) * 1.5) / 18, ['#0c3424', '#14503a', '#207050'], .8))
    m = d.vlak([(186, 5), (192, 15), (180, 15)]); d.zet(m, d.trap(1.05 - (d.xx - 181) / 12, GOUD[2:])); d.ligt(178, 15, 17, 2, GOUD[2:], MAT, None); d.rect(184, 9, 1, 4, '#ffffff'); [blad(d, x, 13, 4) for x in (175, 197)]; d.rect(183, 0, 7, 2, GOUD[4])
    # gordijn van het podium met een geschilderd decor
    d.rect(214, 2, 42, 39, RAND); m = (d.xx >= 215) & (d.xx < 256) & (d.yy >= 3) & (d.yy < 40); d.zet(m, d.trap(.15 + (d.yy - 3) / 44, ['#141438', '#2c2460', '#5c3080', '#a84888', '#f08c68'], .9)); [d.rect(x, y, 1, 1, '#fff8d0') for x, y in ((226, 8), (232, 13), (240, 9), (245, 14), (229, 18), (237, 17))]; d.bol(240, 14, 3, 3, ['#e8c878', '#fff0b0', '#fffce8'], None)
    d.zet(m & (d.yy > 31 + np.sin(d.xx * .3) * 2.4), '#30204c'); d.zet(m & (d.yy > 35 + np.sin(d.xx * .22 + 2) * 2), '#1c1434')
    for a, b, s in ((215, 225, 1), (246, 256, -1)):
        q = (d.xx >= a + (0 if s > 0 else np.clip((d.yy - 26) / 3, 0, 3) * 0)) & (d.xx < b) & (d.yy >= 3) & (d.yy < 40); d.zet(q, d.trap(.52 + np.sin((d.xx - a) * 1.55) * .34 - (d.yy - 3) / 120, ROOD[:5], .5)); d.rect(a, 27, 10, 2, GOUD[4]); d.rect(a, 28, 10, 1, GOUD[2])
    for i in range(6): x = 218.5 + i * 7; q = d.el(x, 3, 4, 7) & (d.yy >= 3) & (d.xx >= 215); d.zet(q, d.trap(.95 - np.hypot(d.xx - x + 1, d.yy - 3) / 9, ROOD[1:5])); d.zet(q & (((d.xx - x) / 4) ** 2 + ((d.yy - 3) / 7) ** 2 > .72), GOUD[4])
    d.rect(214, 2, 42, 2, GOUD[4]); d.rect(214, 2, 42, 1, GOUD[6])
    # lijstje boven de lei en kaarslantaarns aan de staanders
    for x in (84, 148, 212): d.gloed(x, 15, 11, '#ffa040', .5, 6); d.rect(x - 2, 11, 5, 8, RAND); d.rect(x - 1, 12, 3, 6, '#ffb838'); d.rect(x, 13, 1, 4, '#fffbd0'); d.rect(x - 2, 10, 5, 1, GOUD[4]); d.rect(x - 2, 18, 5, 1, GOUD[3])
    for x, C in ((90, '#d83028'), (131, '#2c8c48')): pass
    return d
D['wand'] = wand()
# ---------- vloer ----------
def vloer():
    H = 106; d = Doek(W, H); K = ['#3c1c10', '#5a2e1a', '#784226', '#965a34', '#b4764a']; br = 10; i = (d.xx // br).astype(int); r = np.random.default_rng(4).random((60, 60)); L = 43; o = (d.yy + (i * 29) % L); t = r[i, (o // L).astype(int)]; u = d.xx % br
    d.zet(np.ones((H, W), bool), d.trap(.26 + t * .3 + d.ruis(1.6, 17, 7) * .34 + (u == 0) * .14 - d.yy / H * .05, K, .35)); d.zet(u == br - 1, '#30150c'); v = o % L; d.zet(v < 1, '#30150c'); d.zet(((v == 2) | (v == L - 2)) & ((u == 2) | (u == 6)), '#1c0c08'); d.zet(((v == 3) | (v == L - 1)) & ((u == 2) | (u == 6)), '#c08858', .5)
    R = np.random.default_rng(21)
    for _ in range(14): x, y = int(R.integers(0, 25)) * br + 4, int(R.integers(8, 100)); d.ovaal(x, y, 2, 3, K[1]); d.rect(x, y - 1, 1, 2, K[0]); d.rect(x + 1, y - 2, 1, 1, K[3])
    # ovaal kleed voor de haard, met paddenstoelen en een rand van blaadjes
    cx, cy = 116, 39; q = ((d.xx - cx) / 41) ** 2 + ((d.yy - cy) / 19) ** 2; e = np.sqrt(q); a = np.arctan2((d.yy - cy) / 19, (d.xx - cx) / 41); d.zet((((d.xx - cx) / 43) ** 2 + ((d.yy - cy - 1.5) / 20) ** 2 <= 1), '#1c0c0c', .5)
    for g, c in ((1, '#e8cc90'), (.96, '#5c1424'), (.93, '#a02c34'), (.74, '#e0b058'), (.71, '#1c4438'), (.42, '#e0b058'), (.385, '#8c2430')): d.zet(e <= g, c)
    d.zet((e > .77) & (e < .9) & (np.sin(a * 22) > .55), '#f0c868'); d.zet((e > .81) & (e < .86) & (np.sin(a * 22) < -.75), '#ff8c70'); d.zet((e > .47) & (e < .66) & (np.sin(a * 14) > .5), '#58a060'); d.zet((e > .53) & (e < .6) & (np.sin(a * 14) < -.7), '#f0d890')
    d.bol(cx, cy - 1, 6, 3.6, ROOD[2:], '#3c0610'); d.rect(cx - 6, cy + 1, 13, 1, '#f8d8c0'); d.rect(cx - 1, cy + 1, 4, 4, '#f4e4c8'); [d.rect(x, y, 2, 1, '#ffffff') for x, y in ((cx - 4, cy - 2), (cx, cy - 3), (cx + 3, cy - 1))]
    m = e <= 1; d.a[m] *= (.86 + d.ruis(3, 2, 3)[m] * .24)[..., None]; d.zet(m & (d.yy % 2 == 0), '#1c1018', .08)
    # rond kleed onder de vatentafel
    # loper bij de trap
    d.rect(114, 90, 30, 13, '#1c0e0c', .6); d.rect(115, 90, 28, 12, '#4c3c34'); d.zet((d.xx >= 116) & (d.xx < 142) & (d.yy >= 91) & (d.yy < 101), d.trap(.4 + d.ruis(1.2, 1.2, 6) * .5, ['#5c483c', '#786050', '#947c64'])); d.poly([(129, 92), (133, 98), (125, 98)], '#e0b050'); d.rect(124, 98, 11, 1, '#b07c28')
    # bierkringen, een plasje, pindadoppen, speelkaarten, blaadjes en mos in de hoeken
    d.zet(d.el(60, 47, 6, 2.6), '#301408', .45); d.rect(56, 46, 3, 1, '#e8b060', .5)
    for x, y in ((28, 52), (33, 55), (52, 58), (74, 88), (92, 86), (104, 76), (190, 78), (196, 83), (176, 40), (150, 70), (170, 88), (226, 96), (64, 98)): d.rect(x, y, 2, 1, '#e0b070'); d.rect(x + 1, y + 1, 1, 1, '#a87840')
    for x, y, c in ((176, 81, '#d83028'), (143, 83, '#201828')): d.rect(x, y, 5, 4, RAND); d.rect(x, y, 4, 3, '#fff8ec'); d.rect(x + 1, y + 1, 1, 1, c)
    r2 = np.random.default_rng(9)
    for k in range(150):
        x = int(r2.integers(0, W)); y = int(H - 1 - abs(r2.normal(0, 2.6))); s = min(abs(x - 129) / 26, 1)
        if s >= 1 and 0 <= y < H: d.rect(x, y, 2, 1, ['#2c4c20', '#48702c', '#6c9438'][k % 3]); d.rect(x, y - 1, 1, 1, '#88b048')
    for k in range(60): x = int(abs(r2.normal(0, 2))); y = int(r2.integers(44, H)); x = x if k % 2 else W - 2 - x; d.rect(x, y, 2, 1, ['#2c4c20', '#48702c', '#6c9438'][k % 3])
    # lichtplassen
    for x, y, rr, c, k in ((123, 10, 58, '#ff8828', .34), (42, 44, 48, '#ffb040', .17), (203, 40, 40, '#a0e060', .07), (203, 34, 44, '#ffb050', .13), (231, 30, 36, '#ff70a0', .16), (159, 72, 38, '#ffc060', .15), (90, 78, 38, '#ffc060', .13), (212, 80, 38, '#ffc060', .14), (10, 98, 24, '#ff7060', .13), (250, 98, 22, '#b070ff', .18)): d.gloed(x, y, rr, c, k, 9)
    s = np.clip(1 - d.yy / 8, 0, 1) * .5 + np.clip(1 - d.xx / 6, 0, 1) * .35 + np.clip(1 - (W - 1 - d.xx) / 6, 0, 1) * .35 + np.clip(1 - (H - 1 - d.yy) / 5, 0, 1) * .2
    for x, y, rx, ry in ((44, 38, 48, 7), (123, 10, 25, 5), (179, 28, 16, 5), (204, 36, 23, 6), (232, 29, 27, 6), (90, 80, 22, 6), (213, 83, 22, 6), (159, 75, 17, 5), (143, 76, 9, 3.4), (175, 76, 9, 3.4), (66, 78, 8, 3), (239, 80, 9, 3.4), (10, 53, 8, 3), (75, 54, 8, 3), (150, 9, 12, 4), (9, 103, 14, 4), (247, 103, 11, 4)): s += np.clip(1.25 - np.hypot((d.xx - x) / rx, (d.yy - y) / ry), 0, .5)
    s = np.floor(np.clip(s, 0, .62) * 8 + d.b * .9) / 8; d.a = d.a * (1 - s[..., None]) + hx('#180a10') * s[..., None]; return d
D['vloer'] = vloer()
# ---------- meubels ----------
def bar():
    d = Doek(88, 46); y = 19; hout(d, 2, y + 8, 84, 17, NOOT[1:5], .02, 4, True)
    for i in range(6): x = 4 + i * 13.6; paneel(d, round(x), y + 10, 12, 10, NOOT[2:6], i + 1); d.rect(round(x) + 1, y + 11, 10, 1, NOOT[1]); X = round(x) + 6; d.poly([(X, y + 12), (X + 3, y + 17), (X - 3, y + 17)], GOUD[3]); d.lijn(X, y + 12, X - 2, y + 16, GOUD[5]); d.rect(X - 4, y + 18, 9, 1, GOUD[2])
    d.rect(2, y + 23, 84, 3, NOOT[0]); d.rect(1, y + 21, 86, 1, GOUD[5]); d.rect(1, y + 22, 86, 1, GOUD[2]); [d.rect(x, y + 21, 2, 5, GOUD[3]) for x in (6, 30, 56, 80)]
    d.rect(1, y, 86, 8, NOOT[0]); hout(d, 1, y, 86, 6, NOOT[2:], .08, 9); d.rect(1, y, 86, 1, NOOT[6]); d.rect(1, y + 6, 86, 1, NOOT[3]); d.rect(1, y + 7, 86, 1, NOOT[1]); d.rect(3, y + 8, 82, 1, '#ffc050'); d.rect(3, y + 9, 82, 1, '#ff9830', .5)
    # koperen tapzuil met drie kranen
    d.rect(46, y + 2, 26, 3, RAND); d.rect(47, y + 2, 24, 2, CHROOM[3]); [d.rect(x, y + 2, 1, 2, CHROOM[1]) for x in range(48, 71, 2)]; d.buis(50, 9, 3, y - 7, KOPER); d.buis(65, 9, 3, y - 7, KOPER); d.ligt(45, 5, 28, 5, KOPER); d.bol(45, 7.4, 2, 2.4, KOPER[1:]); d.bol(72, 7.4, 2, 2.4, KOPER[1:])
    for x, C in ((48, ROOD), (58, ['#4c1c70', '#7c3ca8', '#a868d8', '#d8a8ff']), (67, GROEN)): d.rect(x - 1, 0, 4, 6, RAND); d.rect(x, 0, 2, 5, C[2]); d.rect(x, 0, 1, 4, C[-1]); d.rect(x, 10, 2, 3, CHROOM[4]); d.rect(x + 1, 10, 1, 3, CHROOM[2])
    pul(d, 57, 14); [pul(d, x, y - 4 + k) for x, k in ((5, 0), (13, 2), (78, 0))]
    d.rect(36, y - 2, 6, 5, RAND); d.rect(37, y - 1, 4, 3, '#e8dcb8'); d.rect(37, y - 1, 4, 1, '#ffffff'); kaars(d, 38, y - 6, 4) # kaars op een schoteltje
    return d.rand()
def vaten(): # drie vaten op een rek, het bovenste met een kraantje
    d = Doek(34, 42)
    def vat(x, y, z):
        d.bol(x, y, 7.4, 7.4, NOOT[2:], RAND, 1.0); [d.zet(d.el(x, y, 6, 6) & (d.xx == x + k), NOOT[2]) for k in (-4, -1, 2, 5)]; e = np.hypot(d.xx - x, d.yy - y); d.zet((e < 7.8) & (e > 6.4), d.trap(1 - np.hypot(d.xx - x + 5, d.yy - y + 5) / 16, CHROOM[1:])); d.rect(x - 2, y - 2, 5, 4, NOOT[1]); d.poly([(x, y - 2), (x + 2, y + 1), (x - 2, y + 1)], GOUD[5]); d.rect(x, y + 4, 2, 3, GOUD[4]); d.rect(x - 1, y + 4, 4, 1, GOUD[6])
    hout(d, 1, 37, 32, 4, NOOT[2:], 0, 3); vat(8, 30, 1); vat(25, 30, 2); vat(17, 15, 3); [d.poly([(x, 38), (x + 4, 32), (x + 6, 38)], NOOT[3]) for x in (14,)]; return d.rand()
def kruk(): d = Doek(14, 15); [d.lijn(a, 5, b, 13, NOOT[3], 1) for a, b in ((3, 1), (10, 12))]; d.rect(6, 5, 2, 9, NOOT[2]); d.rect(3, 9, 8, 1, NOOT[4]); d.bol(6.5, 3, 5.6, 2.2, ROOD[1:], RAND, 1.1); d.rect(2, 4, 10, 1, GOUD[4]); return d.rand()
def tafel(ding): # tafel met een pluchen kleedje met kwastjes
    d = Doek(42, 34); y = 11; [(d.buis(x, y + 9, 3, 13, NOOT[1:6], MAT)) for x in (5, 34)]; d.rect(8, y + 17, 26, 2, NOOT[2]); K = ['#280814', '#4c101c', '#7c1c28', '#a83038', '#d05848']
    m = (d.xx >= 2) & (d.xx < 40) & (d.yy >= y) & (d.yy < y + 9); d.zet(m, d.trap(.6 + d.ruis(4, 3, 2) * .2 - (d.yy - y) / 40, K)); X, Y = d.xx - 2, d.yy - y; e = np.minimum(np.minimum(X, 37 - X), np.minimum(Y, 8 - Y)); d.zet(m & (e == 1), GOUD[3]); d.zet(m & (e == 1) & (X % 4 == 1), GOUD[5]); d.zet(m & (e == 0), K[1]); d.rect(2, y, 38, 1, K[4])
    m = (d.xx >= 2) & (d.xx < 40) & (d.yy >= y + 9) & (d.yy < y + 14); d.zet(m, d.trap(.42 + np.sin(d.xx * 1.1) * .22 - (d.yy - y - 9) / 30, K, .4)); [d.rect(2 + k * 4 + 1, y + 11, 2, 1, GOUD[3]) for k in range(9)]; [(d.rect(2 + k * 2, y + 14, 1, 2, GOUD[4 - k % 2]), 0) for k in range(19)]; ding(d, y); return d.rand()
def hap(d, y): # bitterballen met mosterd
    d.ovaal(19, y + 4, 10, 3.6, RAND); d.ovaal(19, y + 3.6, 9.2, 3, '#d8d0c8'); d.ovaal(19, y + 3, 8, 2.4, '#ffffff'); [d.bol(a, b + y, 2.2, 2, ['#5c2c0c', '#8c4c18', '#c07828', '#eab058'], '#3c1808', 1.0) for a, b in ((13, 2), (18, 3), (23, 3), (15.5, -.5), (20.5, -.5), (18, -3.4))]; d.rect(28, y + 2, 5, 4, RAND); d.rect(29, y + 2, 3, 3, '#f0c828'); d.rect(29, y + 2, 1, 1, '#fff4a0'); pul(d, 4, y - 3); d.rect(34, y + 1, 4, 1, '#fff0d0'); kaars(d, 35, y - 4, 4)
def wiet(d, y): # waterpijp, asbak met een joint, zakje wiet en vloeitjes
    d.ovaal(20, y + 5, 6, 2.6, RAND); d.ovaal(20, y + 4.6, 5, 2, '#6898b8'); d.ovaal(20, y + 4.8, 3.8, 1.2, '#1c3040'); d.rect(21, y + 2, 7, 1, '#fff8e8'); d.rect(21, y + 3, 6, 1, '#c8bca0'); d.rect(28, y + 2, 1, 1, '#ff7030')
    d.bol(8, y + 2, 4.4, 4, ['#1c5c48', '#30987c', '#68d8b0', '#c8ffe8'], RAND, 1.05); d.rect(6, y - 9, 4, 8, RAND); d.rect(7, y - 9, 2, 8, '#68d8b0'); d.rect(7, y - 9, 1, 8, '#d8fff0'); d.rect(5, y - 10, 6, 1, GOUD[5]); d.lijn(11, y, 14, y - 4, GOUD[4]); d.rect(13, y - 6, 3, 2, GOUD[3]); d.rect(14, y - 7, 1, 1, '#ff8030'); d.rect(5, y + 3, 6, 1, '#48b0d8')
    d.rect(30, y - 3, 8, 9, RAND); d.rect(31, y - 2, 6, 7, '#b0d8b8'); d.bol(34, y + 2, 2.6, 2.6, ['#1c4820', '#3c7c30', '#68b044', '#a8dc68'], None); d.rect(31, y - 2, 6, 1, '#e85848'); d.rect(31, y, 1, 4, '#ecfff0'); d.rect(14, y + 7, 5, 1, '#f8f0e0')
def dam(d, y): # schaakbord van Kees: wit van berkenhout, zwart van drop
    d.rect(9, y - 1, 20, 10, RAND); d.rect(10, y, 18, 8, GOUD[3]); d.rect(11, y + 1, 16, 7, '#e0bc80'); d.zet((d.xx >= 11) & (d.xx < 27) & (d.yy >= y + 1) & (d.yy < y + 8) & (((d.xx - 11) // 2 + (d.yy - y - 1) // 2) % 2 == 1), '#46704a')
    def stuk(x, o, h, C): d.rect(x - 1, y + o - h, 4, h + 1, RAND); d.rect(x, y + o - h + 1, 2, h - 1, C[1]); d.rect(x, y + o - h + 1, 1, h - 1, C[2]); d.rect(x, y + o - h, 2, 2, C[0])
    Z = ('#4474b4', '#403054', '#8c7ca8'); WT = ('#e86040', '#e8c88c', '#fffbe8'); [stuk(x, o, h, Z) for x, o, h in ((12, 2, 4), (17, 2, 5), (24, 3, 4))]; [stuk(x, o, h, WT) for x, o, h in ((14, 7, 4), (21, 7, 5), (25, 8, 3))]
    pul(d, 32, y - 2); d.ovaal(6, y + 5, 3, 1.6, '#6898b8'); d.rect(5, y + 4, 5, 1, '#fff8e8'); d.rect(9, y + 4, 1, 1, '#ff7030')
def vattafel(): # vat als tafel, met kaarten, geld en een kaars in een fles
    d = Doek(34, 36); m = (d.yy >= 13) & (d.yy < 34) & (np.abs(d.xx - 16.5) < 12.4 + np.sin((d.yy - 13) / 21 * math.pi) * 2); d.zet(m, d.trap(np.interp((d.xx - 2) / 29, *MAT) * .8 + d.ruis(1.8, 12, 4) * .2 - .1, NOOT[1:], .5)); d.zet(m & ((d.xx - 1) % 5 == 0), NOOT[1])
    for y in (17, 27): d.zet(m & (d.yy >= y) & (d.yy < y + 3), d.trap(np.interp((d.xx - 2) / 29, *METAAL), CHROOM[:5])); [d.rect(x, y + 1, 1, 1, CHROOM[0]) for x in (8, 17, 25)]
    d.ovaal(16.5, 12, 15.6, 6, RAND); d.ovaal(16.5, 12, 14.8, 5.2, NOOT[3]); m = d.el(16.5, 11, 14.8, 5); d.zet(m, d.trap(.6 + d.ruis(12, 1.6, 3) * .35, NOOT[2:], .5)); d.zet(m & (d.yy % 4 == 0), NOOT[3])
    for x, y, c in ((7, 9, '#d83028'), (11, 12, '#201828'), (19, 13, '#d83028'), (23, 10, '#201828'), (15, 9, '#d83028')): d.rect(x - 1, y - 1, 6, 5, RAND); d.rect(x, y, 4, 3, '#fffaf0'); d.rect(x + 1, y + 1, 1, 1, c); d.rect(x + 2, y, 1, 1, c)
    [d.bol(x, y, 1.6, 1, GOUD[3:], RAND) for x, y in ((13, 15), (9, 14))]; d.rect(18, 3, 4, 8, RAND); d.rect(19, 4, 2, 6, '#2c7040'); d.rect(19, 4, 1, 5, '#80d088'); kaars(d, 19, 3, 2); d.rect(18, 5, 1, 2, '#fff0d0'); pul(d, 26, 6); pul(d, 2, 6); return d.rand()
def fauteuil(): # groene oorfauteuil met knopen
    d = Doek(32, 34); d.rect(6, 1, 20, 22, GROEN[0]); d.zet(d.vlak([(7, 3), (11, 1), (21, 1), (25, 3), (26, 20), (6, 20)]), d.trap(.8 - (d.yy) / 40 - np.abs(d.xx - 13) / 40 + d.ruis(4, 4, 3) * .15, GROEN)); [(d.rect(x, y, 1, 1, GROEN[0]), d.rect(x + 1, y - 1, 1, 1, GROEN[5])) for x, y in ((11, 6), (16, 6), (21, 6), (13, 10), (18, 10), (11, 14), (21, 14))]
    d.ligt(6, 20, 20, 6, GROEN, MAT); [d.buis(x, 12, 6, 18, GROEN[:5], MAT) for x in (1, 25)]; [d.bol(x, 12, 3.4, 3, GROEN[1:], RAND, 1.0) for x in (3.5, 27.5)]; d.rect(7, 26, 18, 4, GROEN[1]); d.rect(7, 26, 18, 1, GROEN[3]); [d.rect(8 + i * 2, 29, 1, 1, GOUD[5]) for i in range(8)]; [(d.rect(x, 30, 3, 3, NOOT[3]), d.rect(x, 30, 1, 3, NOOT[5])) for x in (3, 26)]; return d.rand()
def haard(f):
    d = Doek(50, 58); d.zet((d.xx >= 10) & (d.xx < 40) & (d.yy < 22), 1 * STEEN_IMG(d, 0)); d.zet((d.xx >= 4) & (d.xx < 46) & (d.yy >= 20) & (d.yy < 56), STEEN_IMG(d, 1)); d.zet((d.xx >= 4) & (d.xx < 46) & (d.yy >= 20) & ((d.xx < 5) | (d.yy < 24)), STEEN[1])
    boog = ((((d.xx - 24.5) / 14) ** 2 + ((d.yy - 38) / 11) ** 2 <= 1) | ((np.abs(d.xx - 24.5) < 14) & (d.yy >= 38))) & (d.yy < 55); rand = ((((d.xx - 24.5) / 17) ** 2 + ((d.yy - 38) / 14) ** 2 <= 1) | ((np.abs(d.xx - 24.5) < 17) & (d.yy >= 38))) & (d.yy < 55)
    an = np.floor(np.arctan2(d.yy - 38, d.xx - 24.5) * 5.2); d.zet(rand, d.trap(.62 + (an % 2) * .16 + d.ruis(3, 3, 5) * .15 - (d.xx - 7) / 120, STEEN)); d.zet(boog, d.trap(.1 + np.clip((d.yy - 32) / 40, 0, 1) + d.ruis(4, 3, 7) * .3, ['#140808', '#2c100c', '#501c10', '#802c14']))
    for x, y, w in ((13, 50, 22), (16, 47, 16)): d.ligt(x, y, w, 3, ['#24100c', '#4c2412', '#7c4020', '#a86434'], MAT); d.rect(x, y, 2, 3, '#e0a868'); d.rect(x + w - 2, y, 2, 3, '#e0a868'); [d.rect(x + k, y + 1, 2, 1, '#ff7828') for k in range(4, w - 3, 5)]
    r = np.zeros_like(d.xx); q0 = f * math.pi / 4 # acht beelden die precies rondlopen; de likken trekken omhoog
    for x, h, w, z in ((16, 11, 4, 0), (20, 16, 4.6, 2.1), (25, 20, 5.2, 4.4), (30, 15, 4.4, 1.2), (33, 10, 3.6, 5.2), (24, 12, 7, 3)):
        q = h + math.sin(q0 + z) * 3.2 + math.sin(q0 * 2 + z * 1.7) * 2.2; up = (50.5 - d.yy) / q; hart = x + (np.sin(d.yy * .42 + q0 + z) * 1.9 + np.sin(d.yy * .8 + q0 * 2 + z) * .8) * np.clip(up, 0, 1); r = np.maximum(r, np.where((up > 0) & (up < 1), (1 - np.abs(d.xx - hart) / (w * np.sqrt(np.clip(1 - up, 0, 1)) + .01)) * (1.25 - up), 0))
    for k in range(3): t = (f / 8 + k / 3) % 1; r = np.maximum(r, np.where(np.hypot((d.xx - 20 - k * 5 - math.sin(t * 6 + k) * 2) / 1.6, (d.yy - 38 + t * 9) / 2.4) < 1 - t, .3, 0)) # losse vlammetjes die opstijgen
    d.zet((r > .02) & (d.yy < 51) & boog, d.trap(r * 1.15, ['#a82010', '#e85018', '#ff9028', '#ffd048', '#fff8c0'], .4)); [d.rect(17 + (k * 7) % 16, 51 + k % 2, 2, 1, '#ff7828' if (f + k) % 4 < 2 else '#c83c10') for k in range(5)]
    d.rect(0, 21, 50, 5, RAND); hout(d, 1, 21, 48, 4, NOOT[2:], .08, 6); d.rect(1, 21, 48, 1, NOOT[6]); d.rect(1, 24, 48, 1, NOOT[2]); d.rect(2, 54, 46, 3, STEEN[1]); d.rect(2, 54, 46, 1, STEEN[4])
    # schilderij van de eerste kabouter, kandelaars, klompje, klaver en sokken van Kees
    d.rect(15, 3, 20, 15, RAND); d.rect(16, 4, 18, 13, GOUD[4]); d.rect(16, 4, 18, 1, GOUD[6]); d.rect(18, 6, 14, 9, '#28483c'); d.poly([(25, 6), (28, 10), (22, 10)], ROOD[3]); d.rect(23, 10, 5, 2, '#f0b890'); d.rect(22, 12, 7, 3, '#f8f4e8'); d.rect(24, 10, 1, 1, RAND); d.rect(26, 10, 1, 1, RAND); d.rect(20, 13, 2, 2, '#3a68b8'); d.rect(29, 13, 2, 2, '#3a68b8')
    kaars(d, 6, 16, 4); kaars(d, 42, 16, 4); d.rect(37, 18, 3, 3, '#c87840'); d.rect(37, 16, 3, 2, '#58a848'); [(d.rect(x, 26, 3, 5, c), d.rect(x + (1 if c != '#4c78b8' else 0), 30, 3, 2, c), d.rect(x, 27, 3, 1, '#ffffff')) for x, c in ((8, '#c83838'), (39, '#4c78b8'))]; return d.rand()
def STEEN_IMG(d, z): j = ((d.yy + z) // 6).astype(int); x = d.xx + (j % 2) * 5; r = np.random.default_rng(3 + z).random((60, 60))[j, (x // 10).astype(int)]; u, v = x % 10, (d.yy + z) % 6; return np.where(((v == 5) | (u == 9))[..., None], hx(STEEN[0]), d.trap(.35 + r * .32 + d.ruis(3, 3, 4) * .2 + ((v == 0) | (u == 0)) * .18, STEEN[1:], .5))
def podium():
    d = Doek(56, 20); hout(d, 1, 1, 54, 11, NOOT[2:], .06, 5); [d.rect(1, y, 54, 1, NOOT[3]) for y in (4, 8)]; d.rect(1, 1, 54, 1, NOOT[6]); d.rect(1, 12, 54, 7, NOOT[0]); hout(d, 1, 12, 54, 6, ROOD[:4], .1, 3); d.rect(1, 12, 54, 1, GOUD[5]); d.rect(1, 17, 54, 1, GOUD[2])
    for i in range(7): x = 5 + i * 7.4; d.gloed(x + .5, 13, 6, '#ffb840', .4, 4); d.bol(x + .5, 14.6, 1.8, 1.8, ['#f09828', '#ffd860', '#fffbd8'], NOOT[0], 1.2)
    return d.rand()
def lamp(): # glas-in-lood
    d = Doek(27, 26); d.rect(13, 0, 1, 8, GOUD[3]); d.rect(12, 7, 3, 2, GOUD[5]); m = d.vlak([(8, 9), (18, 9), (25, 19), (1, 19)]); k = np.floor((d.xx - 13) / np.maximum(d.yy - 2, 1) * 5.4 + 20); cols = [hx(c) for c in ('#d83838', '#f8c840', '#38a058', '#f0a030', '#3c80c8')]; b = np.array(cols)[(k % 5).astype(int)]; l = (1.18 - np.abs(d.xx - 11) / 26 + (d.yy > 16) * .12)[..., None]; d.zet(m, b * l); d.zet(m & (np.abs((d.xx - 13) / np.maximum(d.yy - 2, 1) * 5.4 % 1) < .16), '#3c2010'); d.zet(m & (d.yy == 14), '#3c2010'); d.rect(1, 19, 25, 1, GOUD[4]); d.rect(8, 9, 11, 1, GOUD[6]); d.rect(10, 20, 7, 2, '#fff8d0'); d.rect(12, 22, 3, 1, '#fff0a0'); return d.rand()
def zwam(h, c, w=9): # paddenstoel die een beetje licht geeft
    d = Doek(w * 2 + 4, h + 3); C = tint(c); cx = w + 1; r = h * .42; d.buis(cx - 2, r, 5, h - r, ['#a88c70', '#d4bc98', '#f4e4c8', '#ffffff'], MAT); d.bol(cx + .5, h, 4, 1.6, ['#a88c70', '#d4bc98', '#f4e4c8'], RAND); d.ovaal(cx + .5, r + 1, w, 3, RAND); d.ovaal(cx + .5, r + .6, w - 1, 2.2, '#f8dcb0'); [d.rect(x, r + 1, 1, 2, '#c89c70') for x in range(cx - w + 3, cx + w - 2, 2)]
    m = d.el(cx + .5, r, w, r) & (d.yy <= r); d.zet(d.el(cx + .5, r, w + 1, r + 1) & (d.yy <= r), RAND); d.zet(m, d.trap(1.02 - np.hypot((d.xx - cx + w * .4) / w, (d.yy - r * .35) / r) * .62, C)); [d.ovaal(cx + a * w, r * b, q, q * .8, '#fff8f0') for a, b, q in ((-.45, .55, 1.6), (.1, .3, 1.9), (.55, .65, 1.6), (0, .85, 1.1))]; return d.rand()
def mand(): d = Doek(24, 21); [(d.ligt(x, y, 8, 3, ['#4c2c14', '#7c4c28', '#a87440'], MAT), d.bol(x + 8, y + 1.2, 1.8, 1.8, ['#a87440', '#e0b078', '#f8dcb0'], None)) for x, y in ((4, 2), (10, 4), (3, 5))]; m = (d.yy >= 8) & (d.yy < 20) & (np.abs(d.xx - 11.5) < 10.4 - (d.yy - 8) * .14); d.zet(m, d.trap(.45 + ((d.xx // 3 + d.yy // 2) % 2) * .3 - (d.xx - 4) / 60, ['#4c2c14', '#8c5c2c', '#c08c48', '#ecc480'], .4)); d.rect(1, 8, 21, 2, '#ecc480'); d.rect(1, 9, 21, 1, '#8c5c2c'); return d.rand()
def egel(f): # slaapt voor de haard en ademt
    d = Doek(22, 13); b = f; d.ovaal(10, 10, 9.6, 2, '#1c0c0c'); d.bol(9.5, 7 - b * .5, 8, 5 + b * .5, ['#2c1c14', '#4c3424', '#7c5c40'], None)
    for j in range(4):
        for i in range(6 - j % 2): x = 3 + i * 2.4 + (j % 2) * 1.2; y = 4 + j * 2.2 - b * .5; d.el(9.5, 7, 7.6, 5)[int(y), int(x)] and (d.lijn(x, y, x - 1, y - 1, '#a87c54'), d.rect(x - 1, y - 2, 1, 1, '#f0d4a8'))
    d.bol(17, 9, 2.8, 2.2, ['#a87850', '#e0b488', '#f8d8b0'], None); d.rect(20, 9, 1, 1, '#140c10'); d.rect(17, 8, 2, 1, '#3c2014'); return d.rand()
def mol(): d = Doek(26, 19); d.ovaal(12.5, 14, 12, 4.4, '#30180c'); [d.bol(x, y, 2.6, 1.8, ['#4c2c18', '#74482a', '#a06c40'], None) for x, y in ((3, 14), (6, 16.4), (11, 17), (17, 16.8), (21, 15), (22, 12))]; d.ovaal(12.5, 13, 8.6, 3, '#140805'); d.bol(12.5, 8.5, 5.6, 6.2, ['#28202c', '#443848', '#685a70', '#988aa0'], RAND); d.rect(9, 7, 2, 1, '#100810'); d.rect(15, 7, 2, 1, '#100810'); d.bol(12.8, 9.4, 2, 1.5, ['#c05870', '#f890a8', '#ffd0d8'], None); [d.bol(x, 13, 2.4, 1.5, ['#c07080', '#f0a0b0', '#ffd0d8'], RAND) for x in (6, 19)]; d.poly([(8, 3), (13, -3), (17, 3)], '#e8b030'); d.rect(7, 3, 11, 1, '#fff0a0'); return d.rand()
def trapje(): # kronkelige houten trap omhoog
    d = Doek(34, 14)
    for i in range(3): hout(d, 2 + i, 1 + i * 4, 30 - i * 2, 4, NOOT[2 - min(i, 1):7 - i], .1 - i * .1, i); d.rect(2 + i, 1 + i * 4, 30 - i * 2, 1, NOOT[6 - i]); d.rect(13 + i, 1 + i * 4, 8 - i * 2, 3, '#a02c34'); d.rect(13 + i, 1 + i * 4, 8 - i * 2, 1, '#e87860')
    return d.rand()
def balk():
    d = Doek(W + 16, 8); hout(d, 0, 0, W + 16, 8, NOOT[1:6], 0, 14); d.rect(0, 0, W + 16, 1, NOOT[5]); d.rect(0, 7, W + 16, 1, NOOT[0]); r = np.random.default_rng(3)
    for x in range(20, W + 16, 14): q = int(r.integers(0, 3)); d.rect(x, 0, 2, 4 + q, '#48702c'); d.rect(x + 2, 2, 2, 2, '#6c9438'); d.rect(x - 2, 3 + q, 2, 2, '#88b048'); d.rect(x, 4 + q, 1, 2, '#2c4c20')
    return d
D |= dict(bar=bar(), vaten=vaten(), kruk=kruk(), hap=tafel(hap), wiet=tafel(wiet), dam=tafel(dam), vattafel=vattafel(), fauteuil=fauteuil(), podium=podium(), lamp=lamp(), zwam0=zwam(24, '#d83028', 10), zwam1=zwam(16, '#e8a020', 7), zwam2=zwam(22, '#8c5cd0', 9), mand=mand(), egel0=egel(0), egel1=egel(1), mol=mol(), trapje=trapje(), balk=balk()) | {f'haard{f}': haard(f) for f in range(8)}
exec(open('scripts/kroeg_gasten.py').read())
PLEK = vel('../kroeg/kroeg', D, W + 16)
open('src/game/kroegvel.js', 'w').write('// Gemaakt door scripts/kroeg.py: de plek van elk deel op src/images/kroeg/kroeg.webp\nexport const PLEK = ' + json.dumps(PLEK).replace('"', "'") + ';\n')
