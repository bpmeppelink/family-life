# De grote spullen voor de mancave (winkel, tabblad Mancave). Elk ding wordt een keer getekend en twee keer bewaard: groot voor in de winkel
# (src/images/winkel) en op ware grootte voor in de studio (src/images/winkel/mancave.webp). Gebruik: python3 scripts/mancave.py
from kunst import *
G = 72; UIT = 'src/images/winkel'
ROOD = ['#480810', '#8c1420', '#cc2830', '#f05048', '#ff9880', '#ffe0d0']; GROEN = ['#0c2c1c', '#14502c', '#1c7840', '#38a058', '#78d088', '#d8ffd8']; BLAUW = ['#101c48', '#1c3c84', '#3068c0', '#58a0e8', '#a0d4ff', '#f0faff']; GEEL = ['#7c4804', '#b87808', '#e8a818', '#f8d038', '#fff080', '#fffcd8']; WIT = ['#8c94a4', '#b8c0c8', '#dce0e0', '#f4f4ec', '#ffffff']; ZWART = ['#0c0c12', '#1a1a24', '#2c2e3c', '#484c60', '#747c94', '#b4bcd0']; WATER = ['#0c3460', '#145c94', '#2090c4', '#54c0e4', '#a8ecfc', '#ffffff']; ORANJE = ['#6c2408', '#a84408', '#e06c10', '#f89828', '#ffc868', '#fff0b8']; PAARS = ['#2c0c48', '#541c84', '#8c38b8', '#c468e0', '#f0a8ff', '#ffe8ff']; LEER = ['#1c0c08', '#3c1c10', '#643018', '#8c4c28', '#b87444', '#e8ac74']; MAIS = ['#c88820', '#f0c860', '#fff0b0', '#fffbe8', '#ffffff']
def groot(naam, d):
    d.rand(); ys, xs = np.nonzero(d.al > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im = d.img().crop((x0, y0, x1, y1)); w, h = im.size
    if max(w, h) > G: k = G / max(w, h); im = im.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = im.size
    v = Image.new('RGBA', (G, G)); v.paste(im, ((G - w) // 2, (G - h) // 2)); v.save(f'{UIT}/{naam}.webp', lossless=True)
def kist(d, x, y, w, h, C, l=.75, rand=RAND): # rechthoek met licht van linksboven
    if rand: d.zet((d.X >= x - 1 / d.m) & (d.X < x + w + 1 / d.m) & (d.Y >= y - 1 / d.m) & (d.Y < y + h + 1 / d.m), rand)
    d.zet((d.X >= x) & (d.X < x + w) & (d.Y >= y) & (d.Y < y + h), d.trap(l - (d.X - x) / w * .28 - (d.Y - y) / h * .22, C)); d.rect(x, y, w, max(.5, 1 / d.m), C[-2]); d.rect(x, y, max(.5, 1 / d.m), h, C[-2])
def dartbord(m): # kastje met open deurtjes, het bord in het midden
    d = Maat(38, 24, m)
    for x in (0.5, 28.5): kist(d, x, 1, 9, 22, HOUT); kist(d, x + 1.4, 2.6, 6.2, 18.6, ['#0c1410', '#14241c', '#20382c', '#34543f'], .8, HOUT[1]); [d.rect(x + 2.4, 5 + i * 3, 1.6 + i * 7 % 3, .6, '#d8e8dc') for i in range(5)]
    kist(d, 9.5, 0.5, 19, 23, HOUT); cx, cy = 19, 12; r = np.hypot(d.X - cx, d.Y - cy); a = (np.degrees(np.arctan2(d.Y - cy, d.X - cx)) + 9) % 360; vak = (a // 18).astype(int) % 2
    d.zet(r < 9.4, '#14141c'); m1 = r < 8; d.zet(m1 & (vak == 0), '#24222a'); d.zet(m1 & (vak == 1), '#f0dcb0'); ring = ((r > 7) & (r < 8)) | ((r > 4) & (r < 4.9)); d.zet(ring & (vak == 0), '#d83030'); d.zet(ring & (vak == 1), '#289048'); d.zet(r < 1.7, '#289048'); d.zet(r < .85, '#e83030')
    if m > 1: [d.rect(cx + math.cos(k * math.pi / 10) * 8.7 - .3, cy + math.sin(k * math.pi / 10) * 8.7 - .3, .6, .6, '#ffffff') for k in range(20)]
    for x, y, c in ((17.2, 8.2, '#e83830'), (21.4, 13.6, '#3890e8')): d.lijn(x, y, x + 2.6, y + 2.2, '#c8d0dc', .7); d.poly([(x + 2.2, y + 1.8), (x + 5, y + 2.4), (x + 3.2, y + 4.4)], c)
    return d
def popcorn(m, f=0): # rode kar met een glazen kast vol popcorn
    d = Maat(26, 42, m)
    for x in (5, 21): d.bol(x, 37, 4, 4, ZWART[1:]); d.ovaal(x, 37, 2.6, 2.6, GEEL[2]); d.lijn(x - 2.6, 37, x + 2.6, 37, RAND, .6); d.lijn(x, 34.4, x, 39.6, RAND, .6)
    kist(d, 2, 23, 22, 12, ROOD); kist(d, 5, 26, 16, 6, GEEL, .9, ROOD[0]); [d.rect(7 + i * 2.6, 28, 1.6, 2.4, ROOD[1]) for i in range(5)]
    kist(d, 3, 7, 20, 16, ['#5c7c94', '#90b4c8', '#c4e0ec', '#ecf8ff'], .7); r = np.random.default_rng(4); d.zet((d.X > 4) & (d.X < 22) & (d.Y > 16.5 + np.sin(d.X * .9) * .9) & (d.Y < 23), d.trap(.6 + d.ruis(1.5 * m, 1.5 * m, 5) * .5 - .1, MAIS))
    [d.bol(4.8 + r.random() * 16, 17 + r.random() * 5, 1.1, 1, MAIS[1:], None, 1.1) for _ in range(26)]; d.poly([(9, 9), (17, 9), (16, 13), (10, 13)], CHROOM[2]); d.rect(9, 9, 8, .8, CHROOM[5]); [d.bol(10 + r.random() * 6 + f, 8 + (i * 3 + f * 2) % 8, 1, .9, MAIS[1:], None, 1.1) for i in range(5)]
    d.lijn(5, 9, 5, 20, '#ffffff', .8); [d.zet((d.X >= 1) & (d.X < 25) & (d.Y > 2.2) & (d.Y < 7) & ((d.X - 1) // 3 % 2 == k), d.trap(.85 - (d.Y - 2) / 14 - d.X / 80, C)) for k, C in ((0, ROOD), (1, WIT))]; d.rect(1, 6.6, 24, .8, RAND); d.ligt(8, 0, 10, 2.4, GEEL[1:]); d.lijn(24, 24, 26, 21, HOUT[3], 1.2); return d
def flipperkast(m, f=0): # recht van voren: kopkast met een lichtbak, het schuine speelveld en vier poten
    d = Maat(28, 46, m); [d.buis(x, 30, 2, 15, CHROOM, METAAL) for x in (2.4, 23.6)]
    kist(d, 2, 0.8, 24, 15, ZWART); kist(d, 3.6, 2.4, 20.8, 11.4, ['#180838', '#401068', '#8c2090', '#e04898', '#ffa060'], 1.0 - .15 * f, None); d.bol(14, 9, 4.6, 4.6, GEEL if f else ORANJE, None); d.poly([(3.6, 13.8), (9, 8), (12, 11), (17, 7), (24.4, 13.8)], '#201048'); st = lambda x, y, c: (d.rect(x, y, .8, .8, c)); [st(5 + i * 2.7 % 19, 3.4 + i * 1.7 % 5, '#ffffff') for i in range(9)]
    d.rect(7, 3.6, 14, 2.4, '#100818'); [d.rect(8 + i * 2.2, 4.1, 1.4, 1.4, '#ff6030' if (i + f) % 2 else '#ffc040') for i in range(6)]
    v = [(4, 17), (24, 17), (26.4, 33), (1.6, 33)]; d.zet(d.vlak([(3, 16), (25, 16), (27.6, 34), (.4, 34)]), RAND); d.zet(d.vlak([(3.4, 16.4), (24.6, 16.4), (27, 33.6), (1, 33.6)]), CHROOM[3]); d.zet(d.vlak(v), d.trap(.5 - (d.Y - 17) / 60 + d.X / 90, BLAUW)); d.poly([(6, 32), (9, 24), (19, 24), (22, 32)], '#143470')
    for i, (x, y, C) in enumerate(((9, 20.4, ROOD), (17.6, 19.6, GEEL), (13.6, 23.6, GROEN))): d.bol(x, y, 2.1, 1.7, C[1:] if (i + f) % 2 else C[2:], RAND, 1.1); d.ovaal(x, y, .8, .6, '#ffffff')
    for x in (5, 22): d.lijn(x, 21, x + (x - 13.5) * .1, 28, GEEL[4 if f else 2], 1)
    d.lijn(8, 30, 12.4, 31.4, WIT[4], 1.3); d.lijn(19.6, 30, 15.4, 31.4, WIT[4], 1.3); d.bol(16.4 - f * 5, 27.6 - f * 2, 1.1, 1.1, CHROOM[2:], RAND, 1.2); d.lijn(5.4, 18, 4, 31, '#d8f0ff', .6)
    kist(d, 1, 34, 26, 6, ROOD); d.poly([(4, 39.6), (9, 34.6), (12, 34.6), (7, 39.6)], GEEL[3]); d.poly([(13, 39.6), (18, 34.6), (21, 34.6), (16, 39.6)], GEEL[3]); [d.bol(x, 36.4, 1.1, 1.1, WIT, RAND) for x in (2.6, 25.4)]; return d
def jukebox(m, f=0): # ronde kop met gekleurde buizen, een plaat achter glas en een houten buik
    d = Maat(30, 44, m); K = (ORANJE, PAARS, GEEL, BLAUW, ROOD); el = lambda r: (((d.X - 15) / r) ** 2 + ((d.Y - 15) / r) ** 2 <= 1) & (d.Y < 15) | (np.abs(d.X - 15) <= r) & (d.Y >= 15) & (d.Y < 41)
    d.zet(el(14.6), RAND); d.zet(el(14), d.trap(.9 - d.X / 50 - d.Y / 120, HOUT)); d.zet(el(12.6), RAND)
    for i, r in enumerate((12.2, 10.4)): C = K[(i + f) % 5]; v = np.interp((r - np.where(d.Y < 15, np.hypot(d.X - 15, d.Y - 15), np.abs(d.X - 15))) / 1.8, [0, .4, 1], [.5, 1, .45]) + np.sin(d.Y / 3 + f * 2) * .1; d.zet(el(r), d.trap(v, C[1:])); d.zet(el(r - 1.5), RAND)
    d.zet(el(8.6) & (d.Y < 20), d.trap(.8 - (d.Y - 6) / 24, ['#2c1030', '#5c1c4c', '#a03860', '#f08858', '#ffe0a0'])); d.bol(15, 14, 5.6, 2.6, ZWART, RAND); d.ovaal(15, 13.8, 1.8, .8, ROOD[3]); d.lijn(20.6, 9, 17.4, 13, CHROOM[4], .9); d.rect(6.4, 20, 17.2, 1.2, CHROOM[4]); kist(d, 6.6, 21.4, 16.8, 5, WIT, .95); [d.rect(7.6 + i % 5 * 3.2, 22.2 + i // 5 * 2, 2.4, .8, (ROOD[2], BLAUW[2])[i % 2]) for i in range(10)]
    d.zet((np.abs(d.X - 15) < 8.4) & (d.Y > 28) & (d.Y < 39.4), d.trap(.5 + ((d.X + d.Y) % 3 < 1.2) * .3 - ((d.X - d.Y) % 3 < 1) * .3 - (d.Y - 28) / 60, MESSING[1:])); d.poly([(15, 28.6), (20, 33.6), (15, 38.8), (10, 33.6)], ROOD[2]); d.poly([(15, 30.4), (18.2, 33.6), (15, 37), (11.8, 33.6)], K[(f + 2) % 5][4]); kist(d, .8, 40, 28.4, 3, HOUT, .5); return d
def aquarium(m, f=0): # bak met drie vissen, planten en een schatkist, op een houten kast
    d = Maat(46, 38, m); kist(d, 1, 24, 44, 12, HOUT, .7); [kist(d, x, 26, 13, 8, HOUT, .5, HOUT[0]) for x in (2.6, 16.6, 30.6)]; [d.bol(x, 30, .9, .9, MESSING[3:], None) for x in (13.6, 18.6, 41.4)]; d.rect(2, 36, 3, 1.6, HOUT[0]); d.rect(41, 36, 3, 1.6, HOUT[0])
    kist(d, .8, 1, 44.4, 23, ZWART, .6); b = (d.X > 2) & (d.X < 44) & (d.Y > 4) & (d.Y < 22.6); d.zet(b, d.trap(.72 - (d.Y - 4) / 30 + np.sin(d.X * .5 + d.Y * .22 + f * 1.57) * .1, WATER)); d.zet(b & (d.Y > 19.4 + np.sin(d.X * .5)), d.trap(.7 + (d.ruis(1.4 * m, 1.4 * m, 7) - .5) * .8, ['#8c6840', '#c8a068', '#ecd098', '#fff0c8'])); d.rect(2, 2.2, 42, 1.2, '#fff8d0')
    for x, h in ((6, 11), (8.6, 8), (37, 12), (40, 9)): [d.lijn(x + math.sin(q / 2 + f * 1.57) * .9, 20 - q, x + math.sin((q + 1) / 2 + f * 1.57) * .9, 19 - q, GROEN[3 + q % 2], 1.5) for q in range(h)]
    kist(d, 25, 16, 7, 4.6, HOUT, .8); d.rect(25, 17.4, 7, .8, MESSING[4]); d.rect(27.8, 17.2, 1.4, 1.6, MESSING[5]); [d.ovaal(28 + math.sin(i * 2) * .8, 14.6 - ((i * 4 + f) % 12) * .9, .7, .7, '#e8fcff') for i in range(3)]
    for i, (x, y, C, k) in enumerate(((13, 9, ORANJE, 1), (22, 13.4, GEEL, -1), (33, 8, ROOD, 1))): x += (f if f < 3 else 1) * k; w = math.sin(f * 1.57 + i) * .8; d.poly([(x - 2.4 * k, y), (x - 5.4 * k, y - 2.2 + w), (x - 5.4 * k, y + 2.2 + w)], C[2]); d.bol(x, y, 3.4, 2.2, C[1:], None, 1.1); i == 0 and (d.rect(x - .8, y - 2, 1.1, 4, '#ffffff')); d.rect(x + 1.6 * k, y - .9, 1, 1, RAND)
    d.zet(b & (np.abs(d.X - d.Y * -.5 - 14) < 1.4) & (d.Y < 14), '#ffffff', .4); return d
def massagestoel(m): # relaxstoel van rood leer met chromen randen, recht van voren
    d = Maat(34, 38, m); L = ['#3c0c10', '#6c181c', '#a02c2c', '#c84c40', '#e88468', '#ffc8a8']
    def kussen(x, y, w, h, r, l=.9, C=L): # afgerond kussen
        q = np.hypot(np.maximum(np.abs(d.X - x - w / 2) - w / 2 + r, 0), np.maximum(np.abs(d.Y - y - h / 2) - h / 2 + r, 0)); d.zet(q < r + 1 / m, RAND); d.zet(q < r, d.trap(l - (d.X - x) / w * .3 - (d.Y - y) / h * .4, C))
    kussen(5, 33.6, 24, 3.6, 1.6, .7, ZWART[1:]); kussen(7, .8, 20, 27, 5, .85); kussen(9.4, 2.4, 15.2, 6, 2.6, 1.05); [d.lijn(9.4, y, 24.6, y, L[1], .9) for y in (12, 16, 20)]; [d.lijn(9.4, y + .9, 24.6, y + .9, L[4], .5) for y in (12, 16, 20)]; [d.bol(x, y, .8, .8, MESSING[3:], None) for x in (13, 21) for y in (14.2, 18.2)]
    kussen(1, 15, 6.6, 18, 2.4, .85); kussen(26.4, 15, 6.6, 18, 2.4, .75); d.rect(1.8, 17.8, 5, 1, CHROOM[4]); d.rect(27.2, 17.8, 5, 1, CHROOM[4]); kussen(8, 22, 18, 5.6, 2.2, 1.05); kussen(8.8, 28.4, 16.4, 7, 2.2, .85); d.lijn(17, 29, 17, 35, L[1], .8); d.lijn(12, 30, 12, 34, L[4], .5)
    kist(d, 28, 10.4, 3.6, 5, ZWART, .8); d.rect(28.8, 11.2, 2, 1.4, '#58e8a0'); d.rect(28.8, 13.4, .8, .8, '#f04838'); d.rect(30, 13.4, .8, .8, '#f8d038'); [d.lijn(x, y, x + k * 1.6, y - 1.6, '#ffe890', .7) for x, y, k in ((4.6, 7, -1), (4.6, 11, -1), (29.6, 4, 1), (29.6, 7.6, 1))] if m > 1.2 else 0; return d
def pooltafel(m): # van schuin boven, met ballen en een keu
    d = Maat(60, 40, m); [(kist(d, x, 28, 5, 10.6, HOUT, .6), d.rect(x, 36.6, 5, 1, MESSING[4])) for x in (4, 51)]; kist(d, 1, 25, 58, 7, HOUT[:5], .7); kist(d, 0.8, 1, 58.4, 25, HOUT, .85); kist(d, 4, 4, 52, 18.6, GROEN[:5], .74); d.zet((d.X > 4) & (d.X < 56) & (d.Y > 4) & (d.Y < 5.2), GROEN[0]); d.rect(4, 4, .9, 18.6, GROEN[0])
    for x in (4.6, 30, 55.4):
        for y in (4.4, 22.4): d.ovaal(x, y, 2.3, 1.9, MESSING[3]); d.ovaal(x, y, 1.7, 1.4, '#08080c')
    [d.rect(x, y, .9, .9, '#fff4d8') for x in (11, 17, 23, 37, 43, 49) for y in (2, 24)]; d.rect(15, 5, .5, 17.4, GROEN[4], .5)
    KL = [GEEL[3], BLAUW[2], ROOD[2], PAARS[2], ORANJE[3], GROEN[4], '#8c2430', '#1c1c24', GEEL[3], BLAUW[3]]; n = 0
    for r in range(4):
        for k in range(r + 1): x, y = 38 + r * 2.7, 13.4 + (k - r / 2) * 2.9; c = hx(KL[n]); n += 1; d.ovaal(x + .5, y + .9, 1.5, 1.2, GROEN[0]); d.bol(x, y, 1.4, 1.4, [c * .5, c * .8, c, np.minimum(255, c * .5 + 130)], None, 1.1); d.rect(x - .7, y - .8, .6, .6, '#ffffff')
    d.ovaal(17.5, 14.4, 1.5, 1.2, GROEN[0]); d.bol(17, 13.4, 1.4, 1.4, WIT, None, 1.2); d.lijn(1, 20, 14.6, 14.2, '#e8c080', 1); d.lijn(-2, 21.4, 5, 18.4, '#6c2c1c', 1.4); d.rect(14, 14, 1, .9, '#58a0e8'); return d
def motor(m): # klassieke motorfiets, kijkt naar rechts
    d = Maat(54, 34, m)
    for x in (10.6, 43.4):
        d.bol(x, 23.4, 9.6, 9.6, ZWART[:4], RAND); d.ovaal(x, 23.4, 7.2, 7.2, CHROOM[3]); d.ovaal(x, 23.4, 6.3, 6.3, '#201c28'); [d.lijn(x - math.cos(a) * 6.2, 23.4 - math.sin(a) * 6.2, x + math.cos(a) * 6.2, 23.4 + math.sin(a) * 6.2, CHROOM[3], .45) for a in np.arange(0, 3.1, .45)]; d.bol(x, 23.4, 2.2, 2.2, CHROOM[1:], RAND)
    d.lijn(43.4, 23.4, 37.4, 7, CHROOM[1], 2.8); d.lijn(43, 23, 37.2, 7, CHROOM[4], 1.3); d.poly([(35, 13.6), (38, 11.6), (44, 11.2), (50, 13.4), (53, 18), (50.6, 17.6), (46, 14.4), (40, 14.2)], ROOD[2]); d.lijn(38, 12.2, 48, 13, ROOD[4], .8); d.poly([(0.6, 19), (3, 13.6), (9, 11.6), (16, 13), (18.6, 16), (10, 14.4), (4.6, 16.6)], ROOD[2]); d.lijn(3.4, 14.2, 9, 12.4, ROOD[4], .8)
    d.lijn(10.6, 23.4, 22, 16, RAND, 2.6); d.lijn(10.6, 23.4, 22, 16, ZWART[4], 1.3); d.bol(25.6, 23, 6, 5.4, CHROOM, RAND); d.bol(25.6, 23, 2.8, 2.6, CHROOM[2:], CHROOM[0]); kist(d, 24, 14.6, 7.6, 6, CHROOM, .9); [d.rect(24, 15.6 + i * 1.6, 7.6, .6, CHROOM[1]) for i in range(3)]; d.lijn(30, 19, 33.6, 25, MESSING[3], 2.4); d.ligt(6, 27, 27, 2.6, CHROOM); d.lijn(25, 28, 21, 33, CHROOM[2], 1.2)
    d.poly([(10, 12.4), (12, 9.6), (22, 10.4), (25, 13.6), (22, 15), (13, 14.4)], LEER[1]); d.lijn(12, 10.4, 22, 11, LEER[4], .9); m1 = d.vlak([(22.6, 14.4), (23.6, 9.4), (28, 7), (35, 7.4), (38, 10.4), (34, 14.6)]); d.zet(m1, d.trap(1.05 - (d.Y - 7) / 11 - (d.X - 22) / 60, ROOD)); d.lijn(25, 9.6, 34, 9, '#fff0e0', .8); d.ovaal(30, 11.6, 2.4, 1.2, GEEL[3]); d.bol(29.4, 6.8, 1.4, .8, CHROOM[2:], None)
    d.lijn(37.2, 7, 33, 3.4, CHROOM[1], 1.8); d.lijn(37, 6.6, 33, 3.2, CHROOM[4], .8); d.lijn(33, 3.4, 29.6, 4, ZWART[2], 2); d.bol(41, 8, 3, 3, CHROOM[1:], RAND); d.ovaal(42, 8, 1.7, 2.1, '#fff4b0'); return d
if __name__ == '__main__':
    for n, k in (('dartbord', 1.86), ('popcorn', 1.68), ('flipperkast', 1.55), ('jukebox', 1.6), ('aquarium', 1.54), ('massagestoel', 1.9), ('pooltafel', 1.2), ('motor', 1.32)): groot(n, globals()[n](k))
    w = {n: globals()[n](1).rand() for n in ('dartbord', 'massagestoel', 'pooltafel', 'motor')}
    for n, a in (('popcorn', 3), ('flipperkast', 2), ('jukebox', 5), ('aquarium', 4)):
        for f in range(a): w[f'{n}{f}'] = globals()[n](1, f).rand()
    vel('../winkel/mancave', w, 256)
