# Portretten van de drie kroegdames (Fenna, Trui, Noor), 122 x 159 en dan drie keer vergroot, net zo groot als de andere portretten.
# Alle drie verzonnen. Schrijft src/images/<naam>.webp. Gebruik: python3 scripts/kroegdames.py
from kunst import *
def tint(c): c = hx(c); S, L = hx('#1c0c28'), hx('#fff4d0'); return ['#%02x%02x%02x' % tuple(int(v) for v in k) for k in [c + (S - c) * k for k in (.78, .6, .42, .22)] + [c] + [c + (L - c) * k for k in (.18, .36, .58)]]
LICHT = ['#4c1c1c', '#7c3828', '#a85c40', '#cc8058', '#e8a47c', '#f8c49c', '#ffdcb8', '#fff0d8']; TAAN = ['#341414', '#5c2c20', '#84482c', '#a8663f', '#c48454', '#daa070', '#ecbc90', '#fadab4']
W, H = 122, 159
def achter(d):
    d.planken(0, H, 14, ['#2c140e', '#48241a', '#603222', '#78422a', '#8c5232'], 4, 60); [d.rect(x, 0, 3, H, '#30160e') for x in (0, 40, 80, 119)]
    for y in (26, 74): d.rect(0, y, W, 5, '#30160e'); d.rect(0, y, W, 4, '#a86434'); d.rect(0, y, W, 1, '#f0b878')
    F = [('#1c4c24', '#48a048', '#b0f090'), ('#5c2408', '#c87028', '#ffc880'), ('#203c70', '#4c90d0', '#c0ecff'), ('#5c0c1c', '#b82c3c', '#ff9888'), ('#6c5010', '#e0b030', '#fff0a0')]
    for y in (26, 74):
        for i, x in enumerate((6, 18, 29, 88, 99, 110)): a, b, c = F[(i + y) % 5]; d.rect(x - 1, y - 14, 8, 14, RAND); d.rect(x + 1, y - 20, 4, 7, RAND); d.rect(x, y - 13, 6, 13, a); d.rect(x, y - 13, 4, 13, b); d.rect(x + 1, y - 12, 1, 9, c); d.rect(x + 2, y - 19, 2, 6, b); d.rect(x, y - 8, 6, 4, '#f4e8cc')
    d.gloed(61, 60, 80, '#ff9830', .22, 9)
def oog(d, x, y, iris, s, S, lid=0):
    d.zet(d.el(x, y, 7.4, 6), RAND); d.zet(d.el(x, y + .6, 6.4, 5), '#ffffff'); d.zet(d.el(x, y - 3, 6.4, 1.8), '#c8c4dc'); d.ovaal(x - s * .6, y + .8, 3.6, 4.2, RAND); d.ovaal(x - s * .6, y + 1, 2.8, 3.4, iris[0]); d.ovaal(x - s * .6, y + 2.4, 2, 1.8, iris[1]); d.ovaal(x - s * .6, y + .8, 1.4, 1.8, '#0c0814'); d.rect(x - s * .6 - 2, y - 2, 2, 2, '#ffffff')
    if lid: d.zet(d.el(x, y, 7.4, 6) & (d.yy < y - 6 + lid), S[4]); d.zet(d.el(x, y, 7.4, 6) & (np.abs(d.yy - (y - 6 + lid)) < 1), RAND)
    d.lijn(x + s * 6, y - 3, x + s * 9, y - 6, RAND, 2); d.lijn(x + s * 6, y - 1, x + s * 10, y - 3, RAND)
def wenk(d, x, y, s, C, sch): [d.rect(x + k, y - round(math.sin((k + 7) / 14 * math.pi) * 2.4) + round(k * s * sch), 1, 3 if abs(k) < 5 else 2, C) for k in range(-7, 8)]
def lok(d, pts, r, C, z=0): # dikke haarlok langs een lijn
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        for t in np.linspace(0, 1, 14): q = (i + t) / (len(pts) - 1); x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; R = r * (1 - q * .55); m = d.el(x, y, R, R); d.zet(m, d.trap(.72 - (d.xx - x + R) / R * .24 + np.sin((d.xx - x) * 1.5 + z) * .13, C, .5))
def rond(q, d): q.rand(); d.op(q, 0, 0)
def dame(naam, hat, haar, S, iris, lippen, soort):
    d = Doek(W, H, '#48241a'); achter(d); HT, HR = tint(hat), tint(haar); cx = 61
    q = Doek(W, H) # haar achter het hoofd
    if soort == 'Fenna': [lok(q, [(cx + s * 24, 62), (cx + s * (33 + k), 88), (cx + s * (30 + k * 2), 110), (cx + s * (31 + k), 134)], 11, HR, k) for s in (-1, 1) for k in (3, 0, -3)]
    elif soort == 'Noor': q.bol(cx, 78, 36, 32, HR, None, .75); q.zet((q.al > 0) & (np.abs(np.sin(q.xx * .55)) < .16), HR[1])
    else: q.bol(cx, 72, 31, 26, HR, None, .9)
    rond(q, d)
    q = Doek(W, H) # hals, schouders en kleren
    TR = dict(Fenna=tint('#e0b048'), Trui=tint('#7c4474'), Noor=tint('#f0e4d0'))[soort]; b = dict(Fenna=46, Trui=54, Noor=45)[soort]; q.buis(cx - 9, 100, 18, 26, S[1:7], MAT, None); m = q.el(cx, 160, b, 42); q.zet(m, q.trap(.78 - np.abs(q.xx - cx + 12) / 90 - (q.yy - 118) / 130 + q.ruis(7, 9, 3) * .12, TR))
    if soort == 'Fenna': # gebreide trui, tuinbroek en rode sjaal
        q.zet(m & (np.abs((q.xx - cx) % 6 - 3) < .8) & (q.yy % 4 < 2), TR[2]); J = tint('#4c5c8c'); k = m & (q.yy > 141) & (np.abs(q.xx - cx) < 27); q.zet(k, q.trap(.62 + q.ruis(2, 2, 5) * .2, J)); [q.zet(m & (np.abs(q.xx - cx - s * 23) < 4) & (q.yy <= 146), q.trap(.6 + q.ruis(2, 2, 6) * .2, J)) for s in (-1, 1)]; q.rect(cx - 27, 141, 55, 1, J[7]); [q.bol(cx + s * 23, 145, 3, 3, MESSING[2:]) for s in (-1, 1)]; R = tint('#c84848')
        q.bol(cx, 120, 22, 8, R, RAND, .95); [q.lijn(cx - 18 + i * 6, 115, cx - 21 + i * 6, 125, R[2]) for i in range(7)]; q.poly([(cx + 8, 122), (cx + 19, 122), (cx + 22, 146), (cx + 11, 146)], RAND); q.poly([(cx + 9, 123), (cx + 18, 122), (cx + 21, 144), (cx + 12, 144)], R[4]); [q.rect(cx + 11 + y // 20, 124 + y, 9, 2, R[7]) for y in (12, 17)]
    elif soort == 'Trui': # paarse jurk, omslagdoek en broche
        V = tint('#48304c'); [q.zet(m & q.vlak([(cx + s * 4, 121), (cx + s * 30, 116), (cx + s * 60, 159), (cx + s * 16, 159)]), q.trap(.7 - (q.yy - 116) / 90 + ((q.xx + q.yy * s) % 7 < 1) * .3, tint('#d8a868'))) for s in (-1, 1)]; q.poly([(cx - 10, 117), (cx, 131), (cx + 10, 117)], TR[5]); q.bol(cx, 131, 5, 4, ['#0c4c3c', '#1c8c68', '#58d0a0', '#d0ffe8'], RAND); q.ovaal(cx, 131, 0, 0, '#ffffff') if 0 else None; del V
    else: # blouse hoog dicht, met een groen vest
        V = tint('#48703c'); [q.zet(m & q.vlak([(cx + s * 9, 121), (cx + s * 28, 117), (cx + s * 60, 159), (cx + s * 7, 159)]), q.trap(.68 - (q.yy - 116) / 110 + q.ruis(2, 2, 8) * .2, V)) for s in (-1, 1)]; [(q.poly([(cx, 121), (cx + s * 14, 114), (cx + s * 15, 124), (cx + s * 5, 128)], RAND), q.poly([(cx + s, 121), (cx + s * 13, 116), (cx + s * 13, 123), (cx + s * 5, 126)], '#fffaf0')) for s in (-1, 1)]; [q.bol(cx, y, 1.6, 1.6, MESSING[3:], RAND) for y in (135, 144, 153)]
    rond(q, d)
    q = Doek(W, H) # hoofd
    for s in (-1, 1): q.poly([(cx + s * 26, 76), (cx + s * 37, 68), (cx + s * 33, 84), (cx + s * 25, 90)], S[4]); q.poly([(cx + s * 28, 78), (cx + s * 34, 73), (cx + s * 31, 83)], S[2])
    w = 30 if soort == 'Trui' else 27; m = q.el(cx, 78, w, 26) | q.el(cx, 92, w - 7, 18); q.zet(m, q.trap(.92 - np.hypot((q.xx - cx + 9) / 44, (q.yy - 74) / 48) * .55, S, .6)); q.rand(); d.op(q, 0, 0)
    [d.zet(d.el(cx + s * 17, 92, 7, 4.4), dict(Fenna='#f07868', Trui='#f07868', Noor='#d86848')[soort], .4) for s in (-1, 1)]
    if soort == 'Fenna': [d.rect(x, y, 1, 1, S[2]) for x, y in ((42, 89), (46, 91), (50, 88), (72, 88), (76, 91), (80, 89), (59, 86), (63, 87))]
    if soort == 'Trui': [d.lijn(cx + s * 9, 92, cx + s * 14, 100, S[3]) for s in (-1, 1)]; [d.lijn(cx + s * 24, 80 + k * 3, cx + s * 27, 79 + k * 4, S[3]) for s in (-1, 1) for k in (0, 1)]
    for s in (-1, 1): oog(d, cx + s * 12, 79, iris, s, S, dict(Fenna=2, Trui=3, Noor=4)[soort]); wenk(d, cx + s * 12, 69 - (3 if s > 0 else 0), s, HR[1] if soort != 'Trui' else '#8c848c', -.16 if s < 0 else -.2)
    d.lijn(cx + 2, 83, cx + 3, 89, S[3]); d.bol(cx, 90, 4.4, 3.4, S[2:], None, 1.05); d.rect(cx - 3, 93, 2, 1, S[1]); d.rect(cx + 2, 93, 2, 1, S[1])
    # brutale scheve mond
    if soort == 'Trui': d.poly([(50, 100), (72, 98), (69, 107), (55, 107)], RAND); d.poly([(52, 101), (70, 99), (68, 102), (54, 103)], '#ffffff'); d.poly([(55, 104), (67, 103), (66, 106), (57, 106)], '#d85868'); d.lijn(50, 100, 72, 98, lippen[0])
    else: d.poly([(51, 101), (58, 99), (61, 100), (64, 98), (74, 96), (68, 104), (60, 106)], lippen[0]); d.poly([(54, 102), (68, 100), (65, 103), (60, 104)], lippen[1]); d.lijn(51, 101, 74, 96, RAND); d.lijn(74, 96, 75, 94, S[2])
    if soort == 'Trui':
        for s in (-1, 1): e = np.hypot((d.xx - cx - s * 12) / 11, (d.yy - 80) / 9); d.zet((e < 1) & (e > .86), '#d8a038'); d.zet((e < 1.06) & (e >= 1), RAND); d.zet((e < .86) & (np.abs(d.xx - cx - s * 12 + d.yy - 80 + 6) < 1.4), '#ffffff', .5)
        d.rect(cx - 2, 78, 4, 2, '#d8a038'); [d.bol(cx + s * 33, 91, 2.4, 3, ['#1c8c68', '#58d0a0', '#d0ffe8']) for s in (-1, 1)]
    if soort == 'Noor': [(d.zet((np.hypot(d.xx - cx - s * 33, d.yy - 93) < 6) & (np.hypot(d.xx - cx - s * 33, d.yy - 93) > 4), MESSING[5])) for s in (-1, 1)]
    q = Doek(W, H) # pony en lokken voor het gezicht
    if soort == 'Fenna': [lok(q, [(cx + s * 6, 56), (cx + s * 22, 62), (cx + s * 28, 78), (cx + s * 29, 98)], 7, HR, s) for s in (-1, 1)]
    elif soort == 'Noor': m = q.vlak([(33, 54), (89, 54), (91, 72), (84, 66), (60, 68), (36, 64), (31, 74)]); q.zet(m, q.trap(.6 + np.sin(q.xx * .8) * .2, HR)); [lok(q, [(cx + s * 29, 58), (cx + s * 31, 84), (cx + s * 26, 104)], 6.5, HR, s) for s in (-1, 1)]
    else: [lok(q, [(cx, 58), (cx + s * 16, 60), (cx + s * 28, 72), (cx + s * 30, 80)], 7, HR, s) for s in (-1, 1)]
    rond(q, d)
    q = Doek(W, H) # puntmuts
    m = q.vlak([(29, 56), (40, 34), (54, 12), (68, 2), (78, 4), (75, 14), (84, 36), (93, 56)]); q.zet(m, q.trap(.86 - (q.xx - 40 + (56 - q.yy) * -.35) / 70 + q.ruis(9, 5, 4) * .12, HT, .6)); q.poly([(42, 46), (46, 46), (62, 14), (60, 13)], HT[7]); [q.lijn(x, y, x + w, y + 2, HT[2], 1) or q.lijn(x, y + 1, x + w, y + 3, HT[3]) for x, y, w in ((66, 22, 9), (60, 36, 16), (72, 45, 12))]
    if soort == 'Trui': [(q.rect(x, y, 6, 6, '#fff0d8'), q.rect(x + 1, y + 1, 4, 4, '#a84878')) for x, y in ((50, 42), (66, 28), (76, 40))]
    m = q.vlak([(24, 52), (61, 46), (98, 52), (99, 63), (61, 57), (23, 63)]); q.zet(m, q.trap(.92 - (q.xx - 24) / 100 - ((q.yy - 50) / 40), HT[1:], .5)); q.lijn(24, 52, 61, 46, HT[7]); q.lijn(61, 46, 98, 52, HT[6]); rond(q, d)
    if soort == 'Fenna': d.poly([(84, 52), (96, 26), (99, 28), (90, 54)], '#f8f0e0'); d.lijn(87, 52, 97, 28, '#a89c90'); [d.lijn(92, 40 - k * 4, 97, 38 - k * 4, '#c8bcb0') for k in range(3)]
    if soort == 'Noor': [d.ovaal(86 + math.cos(a) * 4.4, 53 + math.sin(a) * 4.4, 2.8, 2.8, '#ffffff') for a in np.arange(6) * math.pi / 3]; d.bol(86, 53, 2.6, 2.6, ['#c87818', '#f8c838', '#fff0a0'], None)
    # pul bier in de hand
    x, y = 90, 112; q = Doek(W, H); q.rect(x, y, 20, 34, '#c4d8e4'); q.rect(x + 2, y + 4, 16, 27, '#e89018'); q.zet((q.xx >= x + 2) & (q.xx < x + 18) & (q.yy >= y + 4) & (q.yy < y + 31), q.trap(.95 - (q.xx - x) / 26, ['#a85808', '#d87c10', '#f0a428', '#ffc850', '#ffe890'])); [q.rect(x + k, y + 8, 1, 20, '#fff0b0') for k in (5, 10)]; [q.bol(x + a, y + b, 4.4, 4, ['#d8ccb8', '#f4ecdc', '#ffffff'], None, 1.1) for a, b in ((2, 1), (8, -2), (14, -1), (18, 2))]
    q.zet((np.hypot((q.xx - x - 20) / 8, (q.yy - y - 16) / 11) < 1) & (np.hypot((q.xx - x - 20) / 5, (q.yy - y - 16) / 8) > 1) & (q.xx >= x + 20), '#c4d8e4'); [q.bol(x + 3, y + 12 + k * 5.4, 6.4, 3, S[2:], S[1], 1.0) for k in range(4)]; rond(q, d)
    d.img().convert('RGB').resize((W * 3, H * 3), 0).save(f'src/images/{naam.lower()}.webp', quality=88, method=6)
dame('Fenna', '#28a0a8', '#c8582c', LICHT, ('#2c7c4c', '#78cc78'), ('#b03840', '#e87870'), 'Fenna')
dame('Trui', '#e87c28', '#c4c0c4', LICHT, ('#3c68a0', '#88b8e8'), ('#a83048', '#e87088'), 'Trui')
dame('Noor', '#8c2850', '#342a3c', TAAN, ('#6c3c18', '#c08038'), ('#8c2038', '#c85060'), 'Noor')
