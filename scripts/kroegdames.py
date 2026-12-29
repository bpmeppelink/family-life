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
Z = .3 # weinig raster: gladde huid en stof
def oog(d, x, y, iris, s, S, schaduw): # amandelvormig, met volle wimpers en oogschaduw
    u = (d.xx - x) * s # naar buiten positief
    top = y - 4.8 * np.sqrt(np.clip(1 - (u / 8.4) ** 2, 0, 1)) - np.clip(u, 0, 9) * .16; bod = y + 4.2 * np.sqrt(np.clip(1 - (u / 8) ** 2, 0, 1)) - np.clip(u, 0, 9) * .2; m = (np.abs(u) < 8) & (d.yy >= top) & (d.yy <= bod)
    d.zet((np.abs(u) < 8.8) & (d.yy >= top - 3.4) & (d.yy < top), schaduw, .55); d.zet(m, '#fffaf6'); d.zet(m & (d.yy < top + 2), '#c8c0d8')
    X = x - s * .4; Y = y - .6; i = np.hypot(d.xx - X, d.yy - Y); d.zet(m & (i < 4.9), '#1c1020'); d.zet(m & (i < 4.1), d.trap(.25 + (d.yy - Y + 4) / 9, iris, Z)); d.zet(m & (i < 2), '#0c0614'); d.rect(X - 2, Y - 3, 2, 2, '#ffffff'); d.rect(X + 1, Y + 1, 1, 1, '#ffffff')
    d.zet((np.abs(u) < 8.6) & (d.yy >= top - 1.4) & (d.yy < top + .7), '#1c0c18'); d.zet((u > 1) & (u < 8) & (d.yy > bod - .4) & (d.yy < bod + .6), S[1])
    for k, (q, w) in enumerate(((5, 1.6), (7, 2.6), (8.4, 3.4))): t = y - 4.8 * math.sqrt(max(0, 1 - (q / 8.4) ** 2)) - q * .16; d.lijn(x + s * q, t, x + s * (q + w), t - 2.8 + k * .6, '#1c0c18')
def wenk(d, x, y, s, C, hoog=0): # slanke boog
    for k in np.arange(-7, 8.5, .5): q = (k + 7) / 15; d.rect(x + s * k, y - 1.4 - math.sin(q * 2.7) * 2 - hoog * q, 1, 2 if .1 < q < .65 else 1, C)
def haarbos(d, m, mid, C, z=1, glans=74, freq=.62): # vlak met lange strengen; mid = hartlijn per beeldpunt
    u = d.xx - mid; v = .5 + np.sin(u * freq + z) * .13 + np.sin(u * freq * 2.7 + z * 3 + d.yy * .03) * .11 + np.exp(-((d.yy - glans + np.abs(u) * .4) / 6) ** 2) * .3 - np.clip(d.yy - 100, 0, 60) / 260; d.zet(m, d.trap(v, C[1:], Z)); d.zet(m & (np.sin(u * freq + z) < -.96), C[1])
def rond(q, d): q.rand(); d.op(q, 0, 0)
def dame(naam, hat, haar, S, iris, lip, schaduw, soort):
    d = Doek(W, H, '#48241a'); achter(d); d.gloed(61, 90, 70, '#ffb060', .16, 9); HT, HR = tint(hat), tint(haar); cx = 60.5; Y, X = d.yy, d.xx; ax = np.abs(X - cx); teken = np.sign(X - cx)
    # lang haar achter het hoofd
    q = Doek(W, H)
    if soort == 'Fenna': rand = 31 + np.sin((Y - 60) * .13) * 3 + np.clip(Y - 80, 0, 80) * .1; m = (ax < rand) & (Y > 52) & (Y < 146 + np.sin(X * .7) * 4); mid = cx + teken * np.sin(Y * .13) * 3
    elif soort == 'Trui': rand = 30 + np.sin((Y - 54) * .16) * 3.4; m = (ax < rand) & (Y > 52) & (Y < 118 - np.clip(ax - 24, 0, 20) * .9 + np.sin(X * .8) * 2); mid = cx + teken * np.sin(Y * .16) * 4
    else: rand = 32 + np.sin((Y - 60) * .05) * 3; m = (ax < rand) & (Y > 52) & (Y < 126 + ax * .25); mid = cx + teken * (Y - 60) * .05
    haarbos(q, m, mid, HR, 1); q.zet(m & (ax < 24) & (Y > 90), HR[1], .6); rond(q, d)
    # hals en kleren
    q = Doek(W, H); n = (ax < 7.5 + np.clip(Y - 112, 0, 20) * .5) & (Y > 98) & (Y < 130); q.zet(n, q.trap(.72 - np.clip(112 - Y, 0, 14) * .045 - (X - cx) / 60, S, Z)); schouder = 123 + (np.clip(ax - 9, 0, 60) / 32) ** 2.4 * 14; b = (ax < 43) & (Y > schouder)
    zacht = .74 - (X - cx + 14) / 130 - np.clip(Y - 126, 0, 40) / 130
    if soort == 'Fenna': # geborduurde trui met een zachte sjaal
        T = tint('#2c5c78'); q.zet(b, q.trap(zacht + np.sin(X * 1.3) * .05, T, Z)); [q.rect(x, 146 + (k % 2) * 2, 2, 2, c) for k, x in enumerate(range(20, 104, 5)) for c in (['#f8d878', '#ff9880', '#fff4e0'][k % 3],)]; q.zet(b & ((np.abs(Y - 142) < .6) | (np.abs(Y - 152) < .6)), '#f8d878')
        R = tint('#d84c54'); m = (ax < 21) & (np.abs(Y - 121 - np.sqrt(np.clip(441 - ax ** 2, 0, 441)) * .22) < 6.5); q.zet(m, q.trap(.72 + np.sin(X * .5 + Y * .5) * .16 - (X - cx) / 80, R, Z)); m2 = q.vlak([(66, 126), (77, 126), (80, 156), (68, 156)]); q.zet(m2, q.trap(.7 + np.sin(X * .8) * .15, R, Z)); [q.rect(68, y, 12, 1, '#ffd8c0') for y in (146, 149)]
    elif soort == 'Trui': # pruimkleurige fluwelen jurk met kanten kraag en parels
        T = tint('#8c2c5c'); q.zet(b, q.trap(zacht + .04 + np.sin((X - cx) * .35 + (Y - 120) * .1 * teken) * .07, T, Z)); m = (Y > 121) & (Y < 130 + np.abs(np.sin(X * .45)) * 4 + np.clip(12 - ax, 0, 12) * .3) & (ax < 21) & (Y > schouder - 3); q.zet(m, q.trap(.85 - (X - cx) / 110, ['#a08898', '#d0bcc8', '#f0e4e8', '#ffffff'], Z)); q.zet(m & (X % 3 == 0) & (Y % 3 == 0), '#c0a8b8')
        [q.bol(cx + k * 3.2, 119 + math.sqrt(max(0, 1 - (k / 5) ** 2)) * 5 - 1, 1.6, 1.6, ['#b8a8b8', '#f4ecf0', '#ffffff'], None) for k in range(-4, 5)]; q.bol(cx, 135, 3.6, 4, ['#0c4c3c', '#1c8c68', '#58d0a0', '#d0ffe8'], MESSING[3]); [q.rect(cx - .5, y, 2, 2, MESSING[5]) for y in (144, 151)]
    else: # witte blouse met strik en een groen fluwelen vest met goudborduursel
        T = tint('#f4e8dc'); q.zet(b, q.trap(zacht + .06 + np.sin(X * .7) * .05, T, Z)); V = tint('#1c6448'); m = b & (ax > 8 + np.clip(150 - Y, 0, 30) * .16) & (ax < 32 + np.clip(Y - 130, 0, 9)); q.zet(m, q.trap(zacht, V, Z)); e = ax - (8 + np.clip(150 - Y, 0, 30) * .16); q.zet(m & (e < 2), MESSING[5]); q.zet(m & (e > 5) & (e < 8) & (Y % 7 < 3), MESSING[4])
        [q.poly([(cx, 126), (cx + s * 13, 120), (cx + s * 14, 131)], '#8c2850') or q.poly([(cx, 126), (cx + s * 11, 122), (cx + s * 11, 126)], '#c84878') or q.poly([(cx, 127), (cx + s * 3, 127), (cx + s * 7, 142), (cx + s * 2, 140)], '#a83460') for s in (-1, 1)]; q.bol(cx, 126.5, 2.6, 2.4, ['#8c2850', '#c84878', '#f088a8'], '#4c1028')
    rond(q, d)
    # puntoren en gezicht: zacht hartvormig met een kleine kin
    q = Doek(W, H)
    for s in (-1, 1): q.poly([(cx + s * 23, 74), (cx + s * 38, 63), (cx + s * 33, 80), (cx + s * 23, 87)], S[5]); q.poly([(cx + s * 26, 77), (cx + s * 35, 67), (cx + s * 31, 79)], S[3])
    b = np.where(Y < 80, 26 - np.clip(66 - Y, 0, 20) * .15, 26 * np.sqrt(np.clip(1 - (np.clip(Y - 80, 0, 32) / 31.5) ** 2, 0, 1)) * (1 - np.clip(Y - 88, 0, 24) * .0085)); m = (ax < b) & (Y > 54) & (Y < 112); l = (.93 if soort != 'Noor' else .97) - ((X - cx + 5) / 54) ** 2 * 1.3 - np.clip(Y - 96, 0, 20) * .012 - np.clip(64 - Y, 0, 9) * .035 - np.clip(ax - 19, 0, 9) * .02; q.zet(m, q.trap(l, S, Z)); rond(q, d)
    for s in (-1, 1): k = np.clip(1 - np.hypot((X - cx - s * 17) / 8, (Y - 91) / 5.4), 0, 1); d.zet(k > .1, lip[2], .16); d.zet(k > .45, lip[2], .2)
    if soort == 'Fenna': [d.rect(x, y, 1, 1, S[3]) for x, y in ((43, 87), (47, 89), (51, 87), (70, 87), (74, 89), (78, 87))]
    for s in (-1, 1): oog(d, cx + s * 12, 78, iris, s, S, schaduw); wenk(d, cx + s * 12, 68, s, HR[1] if soort != 'Trui' else '#6c5c68', 1.6 if soort == 'Noor' and s > 0 else 0)
    # neusje en volle lachende lippen
    d.rect(cx + 2, 84, 1, 4, S[4]); d.rect(cx - 1, 86, 2, 2, S[7]); d.rect(cx - 2, 90, 2, 1, S[2]); d.rect(cx + 2, 90, 2, 1, S[2]); d.rect(cx, 91, 2, 1, S[4])
    u = X - cx; w = 9.5; lijn = 98.4 - (np.abs(u) / w) ** 2 * 2.6; boven = lijn - np.sqrt(np.clip(1 - (u / w) ** 2, 0, 1)) * (2.6 - np.exp(-(u / 1.5) ** 2) * .9); onder = lijn + np.sqrt(np.clip(1 - (u / w) ** 2, 0, 1)) * 5; in_ = np.abs(u) < w; tand = lijn + np.sqrt(np.clip(1 - (u / 7.4) ** 2, 0, 1)) * 2.2
    d.zet(in_ & (Y >= boven) & (Y <= onder), lip[1]); d.zet(in_ & (Y >= boven) & (Y < lijn - .8), lip[0]); d.zet((np.abs(u) < 7.4) & (Y >= lijn - .6) & (Y < tand), '#ffffff'); d.zet((np.abs(u) < 7.6) & (np.abs(Y - tand) < .55), lip[0]); d.zet((np.abs(u + 1) < 3) & (np.abs(Y - 102) < .6), lip[3]); [d.rect(cx + s * 10, 95, 1, 1, S[2]) for s in (-1, 1)]; d.rect(cx - 2, 105, 5, 1, S[4])
    if soort == 'Noor': d.rect(cx + 13, 97, 1, 1, S[0])
    # pony en lokken om het gezicht
    q = Doek(W, H)
    if soort == 'Fenna': g = 6 + (Y - 54) * .78; m = (Y > 52) & (ax > np.minimum(g, 24.5 + np.sin(Y * .13) * 1.5)) & (ax < 31 + np.sin(Y * .13) * 2.5) & (Y < 138 - np.abs(ax - 29) * 3); mid = cx + teken * (np.sin(Y * .13) * 3 + 27)
    elif soort == 'Trui': g = np.where(X < cx - 12, (cx - 12 - X) * 1.5, (X - cx + 12) * .55); m = ((Y > 50) & (Y < 72 - np.clip(16 - g, 0, 16) * .9) & (ax < 30)) | ((ax > 23.5 + np.sin(Y * .2) * 2.2) & (ax < 31 + np.sin(Y * .2) * 2.2) & (Y > 60) & (Y < 117 - np.abs(ax - 27) * 2)); mid = cx - 12 + teken * np.sin(Y * .2) * 3 + (Y - 50) * teken * .8
    else: m = ((Y > 50) & (Y < 65 + (ax / 26) ** 2 * 3) & (ax < 28)) | ((ax > 23.5 - np.clip(Y - 96, 0, 30) * .1) & (ax < 32) & (Y > 60) & (Y < 122 - np.abs(ax - 27))); mid = cx + teken * 0
    haarbos(q, m, mid, HR, 2, 66 if soort != 'Fenna' else 78); rond(q, d)
    # oorbellen
    for s in (-1, 1):
        ex, ey = cx + s * 32, 88
        if soort == 'Noor': r = np.hypot(X - ex, Y - ey - 5); d.zet((r < 6) & (r > 4), MESSING[5]); d.zet((r < 6) & (r > 4) & (X > ex), MESSING[3])
        else: d.rect(ex, ey - 2, 1, 4, MESSING[5]); d.bol(ex, ey + 4, 2.4, 3, ['#1c6c78', '#48b8c0', '#c8fff8'] if soort == 'Fenna' else ['#0c4c3c', '#1c8c68', '#a0f0c8'])
    # puntmuts, met glad licht
    q = Doek(W, H); m = q.vlak([(30, 56), (42, 32), (55, 11), (68, 2), (79, 5), (76, 14), (83, 34), (92, 56)]); q.zet(m, q.trap(.88 - (X - 40 + (56 - Y) * -.35) / 66, HT, Z)); q.poly([(43, 45), (47, 45), (62, 14), (60, 13)], HT[7]); [q.lijn(x, y, x + k, y + 2, HT[2]) or q.lijn(x, y + 1, x + k, y + 3, HT[3]) for x, y, k in ((66, 22, 9), (62, 36, 14), (72, 44, 11))]
    if soort == 'Trui': [(q.bol(x, y, 2.4, 2.4, ['#c0a8b8', '#f4ecf0', '#ffffff'], HT[2])) for x, y in ((52, 40), (62, 26), (72, 38))]
    if soort == 'Fenna': [q.lijn(x, 49, x + 4, 44, '#f8e0a0') or q.lijn(x + 4, 44, x + 8, 49, '#f8e0a0') for x in range(36, 84, 8)]
    m = (np.abs(X - cx) < 36) & (np.abs(Y - 52 - (ax / 36) ** 2 * 6) < 5.4); q.zet(m, q.trap(.92 - (X - 24) / 105 - (Y - 48) / 36, HT[1:], Z)); q.zet(m & (np.abs(Y - 47.4 - (ax / 36) ** 2 * 6) < .7), HT[7]); rond(q, d)
    if soort == 'Fenna': d.poly([(82, 54), (92, 24), (97, 22), (98, 30), (88, 55)], RAND); d.poly([(84, 53), (93, 26), (96, 24), (96, 30), (88, 53)], '#f8f4ec'); d.lijn(86, 53, 95, 27, '#a89c98'); [d.lijn(90 + k, 40 - k * 4, 94 + k, 38 - k * 4, '#c8c0bc') for k in range(3)]
    if soort == 'Noor':
        for bx, by, r in ((82, 54, 3), (90, 57, 2.4)): [d.ovaal(bx + math.cos(a) * r * 1.6, by + math.sin(a) * r * 1.6, r, r, '#ffe4ec' if k % 2 else '#ffffff') for k, a in enumerate(np.arange(6) * math.pi / 3)]; d.bol(bx, by, r * .8, r * .8, ['#c87818', '#f8c838', '#fff0a0'], None)
    # een glas bier, met slanke vingers en gelakte nagels
    x, y = 91, 116; q = Doek(W, H); q.zet((q.xx >= x) & (q.xx < x + 18) & (q.yy >= y) & (q.yy < y + 32), '#c4d8e4'); q.zet((q.xx >= x + 2) & (q.xx < x + 16) & (q.yy >= y + 3) & (q.yy < y + 29), q.trap(.95 - (q.xx - x) / 24, ['#a85808', '#d87c10', '#f0a428', '#ffc850', '#ffe890'], Z)); [q.rect(x + k, y + 7, 1, 19, '#fff0b0') for k in (5, 9)]; [q.bol(x + a, y + b, 4, 3.6, ['#d8ccb8', '#f4ecdc', '#ffffff'], None, 1.1) for a, b in ((2, 1), (7, -2), (12, -1), (16, 1))]
    r = np.hypot((q.xx - x - 18) / 7, (q.yy - y - 15) / 10); q.zet((r < 1) & (r > .66) & (q.xx >= x + 18), '#c4d8e4'); rond(q, d); q = Doek(W, H); [(q.ligt(x - 6, y + 9 + k * 5, 14 - abs(k - 1), 3.6, S[2:], MAT, S[1]), q.rect(x + 6 - abs(k - 1), y + 9 + k * 5, 3, 3, lip[1]), q.rect(x + 6 - abs(k - 1), y + 9 + k * 5, 1, 1, lip[3])) for k in range(4)]; rond(q, d)
    d.img().convert('RGB').resize((W * 3, H * 3), 0).save(f'src/images/{naam.lower()}.webp', quality=88, method=6)
dame('Fenna', '#28a0a8', '#d0602c', LICHT, ('#1c5c3c', '#3c9c5c', '#90e088'), ('#a02c3c', '#d84c58', '#f07870', '#ffc0b8'), '#c88868', 'Fenna')
dame('Trui', '#e87c28', '#d8ccd4', LICHT, ('#24508c', '#4888d0', '#a8dcff'), ('#8c1838', '#c83058', '#f07080', '#ffb0c0'), '#a870a0', 'Trui')
dame('Noor', '#a02c5c', '#3c2c40', TAAN, ('#5c2c10', '#a86428', '#f0b050'), ('#7c1c34', '#b83c54', '#d85c50', '#f8a0a0'), '#8c4860', 'Noor')
