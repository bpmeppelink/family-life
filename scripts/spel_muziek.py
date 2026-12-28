# Muziek maken (studiogames.js, jam) en optreden met de band (bandgame.js): studio, huiskamer, knoppen, noten en instrumenten.
# Gebruik: python3 scripts/spel_muziek.py
from kunst import *
W, H = 264, 176; ROOD = ['#30080c', '#6c1018', '#a81c24', '#dc3834', '#f87858', '#ffd8b8']; BAKS = ['#1c1024', '#2c1a34', '#402648', '#5a3658', '#7c4c68']; CREME = ['#8c7c6c', '#c0b098', '#e4d8c0', '#f8f4e4', '#ffffff']
KLEUR = [['#4c0818', '#98142c', '#d42c44', '#f85060', '#ff9890', '#ffe8dc'], ['#5c2c04', '#a86008', '#dc9410', '#f8c430', '#ffe878', '#fffce0'], ['#0c3818', '#1c7038', '#30a048', '#58c860', '#a0f098', '#f0ffe0'], ['#0c2050', '#1c4c98', '#2c78d0', '#48a4f0', '#98d4ff', '#f0fcff']]
LET = {'S': ['###', '#..', '###', '..#', '###'], 'T': ['###', '.#.', '.#.', '.#.', '.#.'], 'U': ['#.#', '#.#', '#.#', '#.#', '###'], 'D': ['##.', '#.#', '#.#', '#.#', '##.'], 'I': ['###', '.#.', '.#.', '.#.', '###'], 'O': ['###', '#.#', '#.#', '#.#', '###']}
def neon(d, x, y, k): # roze buis: gloed op de muur, dan de letters met een witte kern
    b = 24 * k; d.rect(x - 4, y - 4, b + 7 - k + 1, 5 * k + 8, '#140c1c'); d.rect(x - 3, y - 3, b + 6 - k, 5 * k + 6, '#241630')
    q = np.zeros((d.h, d.w))
    for i, c in enumerate('STUDIO'):
        for j, r in enumerate(LET[c]):
            for t, z in enumerate(r):
                if z == '#': q[y + j * k:y + j * k + k, x + (i * 4 + t) * k:x + (i * 4 + t) * k + k] = 1
    im = np.array(Image.fromarray((q * 255).astype('uint8')).resize((d.w // 4, d.h // 4), Image.BOX).resize((d.w, d.h), Image.BICUBIC)) / 255
    for n in (1, 2, 3): im = np.maximum(im, .82 * np.array(Image.fromarray((im * 255).astype('uint8')).resize((max(2, d.w // (10 * n)), max(2, d.h // (10 * n))), Image.BOX).resize((d.w, d.h), Image.BICUBIC)) / 255)
    d.a += (np.floor(im * 7 + d.b * .9) / 7)[..., None] * hx('#d83890') * .75; m = q > 0; o = np.zeros_like(m); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; d.zet(o & ~m, '#a01c70'); d.zet(m, '#ff78cc')
    v = m.copy(); v[1:] &= m[:-1]; v[:, 1:] &= m[:, :-1]; d.zet(v if k < 3 else v & np.roll(np.roll(v, -1, 0), -1, 1), '#fff0fc')
def versterker(d, x, y, w, h):
    d.rect(x - 1, y - 1, w + 2, h + 2, RAND); d.rect(x, y, w, h, '#2c2830'); d.rect(x, y, w, 1, '#685c6c'); d.rect(x + 2, y + 2, w - 4, 6, '#c89838'); d.rect(x + 2, y + 2, w - 4, 1, '#ffe488')
    for q in range(x + 4, x + w - 4, 4): d.rect(q, y + 4, 2, 2, '#2c1810')
    m = (d.xx >= x + 2) & (d.xx < x + w - 2) & (d.yy >= y + 10) & (d.yy < y + h - 2); d.zet(m, d.trap(.35 + ((d.xx + d.yy) % 2) * .35 + (y + h / 2 - d.yy) / h * .5, ['#2c241c', '#50463c', '#847464', '#b09c80'])); n = max(1, (h - 12) // (w - 6))
    for k in range(n): d.zet(d.el(x + w / 2 - .5, y + 10 + (h - 12) * (k + .5) / n, w / 2 - 4, (h - 12) / n / 2 - 1) & (np.hypot((d.xx - x - w / 2 + .5) / (w / 2 - 4), (d.yy - y - 10 - (h - 12) * (k + .5) / n) / ((h - 12) / n / 2 - 1)) > .8), '#1c1614', .6)
def kleed(d, cx, cy, rx, ry):
    q = np.hypot((d.xx - cx) / rx, (d.yy - cy) / ry); d.zet(q <= 1, d.trap(.45 + d.ruis(2, 2, 5) * .3 + (((q * 7).astype(int) % 2) == 0) * .25, ['#3c1020', '#701c30', '#a83840', '#d87848'])); d.zet((q <= 1) & (q > .93), '#e8b868')
def plaat(d, x, y): d.rect(x - 1, y - 1, 17, 21, RAND); d.rect(x, y, 15, 19, '#7c4020'); d.rect(x, y, 15, 1, '#dc9850'); d.rect(x + 2, y + 2, 11, 15, '#201828'); d.bol(x + 7, y + 8, 5, 5, MESSING, None); d.ovaal(x + 7, y + 8, 1.5, 1.5, '#a02828'); d.rect(x + 4, y + 15, 7, 1, '#f0e4c8')
def poster(d, x, y): d.rect(x - 1, y - 1, 22, 27, RAND); m = (d.xx >= x) & (d.xx < x + 20) & (d.yy >= y) & (d.yy < y + 25); d.zet(m, d.trap((d.yy - y) / 25, ['#18305c', '#803070', '#e05c50', '#f8b850'])); d.ovaal(x + 10, y + 16, 6, 6, '#ffe890'); d.poly([(x + 5, y + 24), (x + 8, y + 10), (x + 12, y + 10), (x + 15, y + 24)], '#1c1024'); d.rect(x + 9, y + 7, 3, 3, '#1c1024'); d.rect(x + 3, y + 3, 14, 1, '#fff0c0'); d.rect(x + 5, y + 5, 10, 1, '#fff0c0')
def baan(d, x, y, w, h, c, licht): # donker gelakt hout met een zweem van de kleur en snaar in het midden
    m = (d.xx >= x) & (d.xx < x + w) & (d.yy >= y) & (d.yy < y + h); l = .3 + d.ruis(1.6, 26, x + 3) * .28 + licht * .06 + (d.yy - y) / h * .12; d.zet(m, d.trap(l, ['#140e20', '#1e1630', '#2a2042', '#382c58', '#4c3c70'])); d.a[m] += (hx(c) * (np.clip((d.yy[m] - y) / h, 0, 1) ** 2)[:, None]) * .2
    d.rect(x, y, 1, h, '#4c3c70'); d.rect(x + w - 1, y, 1, h, '#0c0814'); d.rect(x + w // 2, y, 1, h, '#8878a8', .55)
def studio(jam):
    d = Doek(W, H, '#000000'); vl = 140 if jam else 72; d.steen(0, vl, BAKS, '#140c1c', 8, 16); d.planken(vl, H, 7 if jam else 5, ['#2c140e', '#4c2618', '#703c24', '#945434', '#bc7848'], 4, 60)
    d.zet((d.yy >= vl - 3) & (d.yy < vl), '#3c2030'); d.zet(d.yy == vl - 3, '#6c4458'); d.a *= (1.12 - np.clip(d.yy / vl - .2, 0, 1) * .22)[..., None]
    if jam:
        poster(d, 60, 62); plaat(d, 5, 62); versterker(d, 1, 90, 24, 52); versterker(d, 62, 104, 21, 38); kleed(d, 42, 163, 41, 11); neon(d, 6, 32, 3)
        d.rect(82, 16, 182, H, RAND); d.buis(83, 16, 4, H - 16, HOUT, MAT, None); d.buis(260, 16, 4, H - 16, HOUT, MAT, None)
        for l in range(4): baan(d, 88 + l * 43, 16, 42, H - 16, KLEUR[l][3], l % 2)
        for y in range(28, H, 32): [(d.rect(q, y, 2, 2, '#ffe890'), d.rect(q, y + 2, 2, 1, '#5c3010')) for q in (84, 261)]
    else:
        versterker(d, 2, 36, 18, 38); versterker(d, 244, 36, 18, 38); poster(d, 160, 24); plaat(d, 190, 28); kleed(d, 132, 79, 128, 6); neon(d, 68, 25, 2); banen(d)
    return d
def banen(d):
    d.rect(0, 85, W, H, RAND); d.ligt(0, 83, W, 4, HOUT, MAT, None)
    for l in range(3): baan(d, 3 + l * 86, 88, 85, H, KLEUR[[0, 1, 3][l]][3], l % 2)
    d.rect(0, 87, 3, H, '#7c4020'); d.rect(261, 87, 3, H, '#7c4020'); d.rect(0, 87, 1, H, '#dc9850'); d.rect(261, 87, 1, H, '#dc9850')
def huiskamer():
    d = Doek(W, H, '#000000'); xx, yy = d.xx, d.yy; m = yy < 72; u, v = xx % 18, (yy + (xx // 18) % 2 * 9) % 18; fl = (np.hypot(u - 9, (v - 8) * 1.1) < 4.6) & (np.hypot(u - 9, (v - 8) * 1.1) > 2.6) | (np.abs(u - 9) + np.abs(v - 8) < 2) | ((np.abs(u - 9) < 1) & (v > 11))
    d.zet(m, d.trap(.42 + fl * .3 - np.abs(xx - 132) / 420 - yy / 400 + d.ruis(20, 20, 3) * .1, ['#3c1838', '#582848', '#7c3c5c', '#a4586c', '#d08484'])); d.zet((yy >= 58) & m, d.trap(.6 - (xx % 22 < 2) * .4 + (yy == 58) * .5 - np.abs(xx - 132) / 500, ['#5c3040', '#8c5458', '#c08c80', '#e8c0a8']))
    d.planken(72, H, 5, ['#4c2414', '#7c4424', '#a86838', '#cc8c50', '#f0b878'], 7, 48)
    for x, k in ((0, 1), (228, -1)): m = (xx >= x) & (xx < x + 36) & (yy < 74) & ((np.abs(xx - (x if k > 0 else x + 36)) < 34 - 14 * np.sin(np.clip(yy / 74, 0, 1) * math.pi))); d.zet(m, d.trap(.45 + np.sin(xx * .95 + yy * .03 * k) * .34 - yy / 400, ROOD)); d.zet(m & (np.abs(yy - 42) < 2), MESSING[4])
    d.rect(88, 23, 20, 22, RAND); d.rect(89, 24, 18, 20, MESSING[4]); d.rect(91, 26, 14, 16, '#fce4e0'); [d.rect(x, y, w, 1, '#d83858') for y, x, w in ((30, 93, 4), (30, 99, 4), (31, 92, 12), (32, 92, 12), (33, 93, 10), (34, 94, 8), (35, 95, 6), (36, 96, 4), (37, 97, 2))]
    d.rect(162, 40, 2, 33, RAND); d.poly([(153, 40), (157, 24), (169, 24), (173, 40)], RAND); m = d.vlak([(155, 39), (158, 25), (168, 25), (171, 39)]); d.gloed(163, 34, 44, '#c87840', .8); d.zet(m, d.trap(.6 + (yy - 24) / 40, ['#c07838', '#f0b860', '#ffe8a0', '#ffffff']))
    kleed(d, 132, 79, 120, 6); banen(d); return d
def knop(w, h, c, druk): # glanzende knop in een metalen ring; het midden ligt op (w / 2, h / 2 - 2)
    d = Doek(w, h); cx, cy = w / 2 - .5, h / 2 - 2; rx, ry = w / 2 - 2, h / 2 - 4; d.ovaal(cx, cy + 3, rx + 1, ry, RAND); d.bol(cx, cy, rx, ry, CHROOM, RAND, 1.05); d.ovaal(cx, cy, rx - 3, ry - 2.6, RAND); d.ovaal(cx, cy + 1, rx - 4, ry - 3.4, c[0]); y = cy - (0 if druk else 2); k = c[1:] if druk else c; d.bol(cx, y, rx - 5, ry - 4, k, None, 1.12 if druk else .98)
    e = ((d.xx - cx + rx * .2) / (rx * .42)) ** 2 + ((d.yy - y + ry * .34) / (ry * .28)) ** 2 <= 1; d.zet(e, c[5], .85 if not druk else .5)
    if druk: d.zet(d.el(cx, y, rx - 5, ry - 4), c[4], .3)
    return d
def noot(w, h, c, heet): # platte schijf met een lichte rand
    d = Doek(w, h); cx, cy = w / 2 - .5, h / 2 - 1; rx, ry = w / 2 - 1.5, h / 2 - 2; d.ovaal(cx, cy + 1.5, rx + 1, ry + .5, RAND); d.ovaal(cx, cy, rx + 1, ry + 1, RAND); d.ovaal(cx, cy + 1, rx, ry, c[1]); d.bol(cx, cy, rx, ry, c[1:] if not heet else [c[3], c[4], c[5], '#ffffff', '#ffffff'], None, 1.02); q = np.hypot((d.xx - cx) / rx, (d.yy - cy) / ry); d.zet((q < .72) & (q > .55), c[5] if not heet else '#ffffff', .55); return d
def kit(w, h, s, sp): # drumstel van voren; de bassdrum staat op (w / 2, h)
    d = Doek(w, h); cx = w / 2 - .5; b = 15 * s
    for k in (-1, 1): # bekkens op een standaard
        x = cx + k * (w / 2 - 12); t = 5; d.buis(round(x), t, 2, h - t - 2, CHROOM, MAT); d.lijn(x, h - 9, x - 5, h - 2, '#98a8bc'); d.lijn(x + 1, h - 9, x + 6, h - 2, '#5c6c80'); d.bol(x + .5, t, 11, 2.6, MESSING, RAND); d.rect(round(x) - 7, t - 1, 6, 1, '#fffbe0'); d.rect(round(x), t - 3, 2, 2, '#ccd8e4')
    for x, y, r, u in ((cx - 25 * sp, h - 21 * s, 10 * s, 11 * s), (cx + 25 * sp, h - 20 * s, 11 * s, 14 * s)):
        [d.lijn(x + q * r * .7, y + u, x + q * r * .95, h - 1, '#98a8bc', 1) for q in (-1, 1)]; d.buis(round(x - r), round(y), round(r * 2), round(u), ROOD); d.ovaal(x - .5, y + u, r + 1, 3, RAND); d.bol(x - .5, y + u - 1, r, 2.4, CHROOM, None); d.bol(x - .5, y, r + 1, 3.6, CHROOM, RAND); d.bol(x - .5, y - .5, r - 1, 2.4, CREME, None, 1.2)
        for q in (-.6, 0, .6): d.rect(x + q * r, y + 5, 1, u - 7, '#ccd8e4')
    cy = h - b - 2; d.ovaal(cx, cy, b + 1.5, b + 1.5, RAND); q = np.hypot(d.xx - cx, d.yy - cy); m = q <= b + .5; d.zet(m, d.trap(.62 - ((d.xx - cx) + (d.yy - cy)) / b * .3, CHROOM)); d.zet(q <= b - 1.2, d.trap(.5 - ((d.xx - cx) + (d.yy - cy)) / b * .25, ROOD)); d.zet(q <= b - 3, RAND); d.zet(q <= b - 3.8, d.trap(.85 - np.hypot(d.xx - cx + b * .3, d.yy - cy + b * .35) / b * .5, CREME))
    for i in range(8): a = i * math.pi / 4 + .39; d.rect(cx + math.cos(a) * (b - .5) - .5, cy + math.sin(a) * (b - .5) - .5, 2, 2, '#ffffff')
    k = max(1, round(s)); [d.rect(round(cx) + x * k - 3 * k, round(cy) + y * k - 3 * k, k, k, '#a81c24') for y, r in enumerate(['..##..', '.####.', '.#####', '######', '.####.', '..#.#.']) for x, z in enumerate(r) if z == '#']; return d # een kipje op het vel
def gitaar(w, h, cx, cy, hoek, s):
    d = Doek(w, h); c, q = math.cos(hoek), math.sin(hoek); u = ((d.xx - cx) * c + (d.yy - cy) * q) / s; v = (-(d.xx - cx) * q + (d.yy - cy) * c) / s; E = lambda a, b, rx, ry: ((u - a) / rx) ** 2 + ((v - b) / ry) ** 2 <= 1
    hals = (u > 8) & (u < 37) & (np.abs(v) < 1.9); kop = (u >= 36) & (u < 45) & (np.abs(v + .4) < 3 + (u - 36) * .12); lijf = (E(-8, 0, 10.5, 10.5) | E(5, 0, 8.5, 9) | ((np.abs(u + 1) < 6) & (np.abs(v) < 7.4))) & ~E(14, -4.6, 4.4, 3.2) & ~E(14, 4.8, 6, 3.6)
    al = hals | kop | lijf; o = al.copy(); o[1:] |= al[:-1]; o[:-1] |= al[1:]; o[:, 1:] |= al[:, :-1]; o[:, :-1] |= al[:, 1:]; d.zet(o, RAND); r = np.hypot((u + 3) / 17, v / 10); d.zet(lijf, d.trap(1.02 - r * .75 - ((d.xx - cx) * .3 + (d.yy - cy) * .5) / 24 / s, ROOD)); d.zet(lijf & (r > .93), CREME[2])
    d.zet(E(-1, 5, 7, 3) & lijf, CREME[3]); d.zet(hals, d.trap(.5 - v * .16, HOUT)); d.zet(hals & (np.floor(u) % 4 == 0), CHROOM[3]); d.zet(hals & (np.floor(u) % 8 == 2) & (np.abs(v) < .8), CREME[4]); d.zet(kop, d.trap(.6 - v * .1, HOUT)); [d.zet((np.hypot(u - a, v - b) < .9), CHROOM[4]) for a in (38, 40.6, 43) for b in (-3, 2.4)]
    for a in (4, -3): d.zet((np.abs(u - a) < 1.6) & (np.abs(v) < 3.6), RAND); d.zet((np.abs(u - a) < 1) & (np.abs(v) < 3), CHROOM[4])
    d.zet((np.abs(u + 10) < 1.1) & (np.abs(v) < 4), CHROOM[4]); d.zet((u > -10) & (u < 37) & ((np.abs(v - .9) < .28) | (np.abs(v + .7) < .28)), '#f0f4f8', .8); [d.zet(np.hypot(u - a, v - b) < 1.3, MESSING[5]) for a, b in ((-12, 6.4), (-7.5, 7.6))]; return d
def piano(w, h, t): # toetsen beginnen op rij t
    d = Doek(w, h); d.rect(0, 0, w, h, RAND); m = (d.xx >= 1) & (d.xx < w - 1) & (d.yy >= 1) & (d.yy < h - 1); d.zet(m, d.trap(.5 + d.ruis(20, 2, 3) * .25 - d.yy / h * .3, HOUT)); d.rect(1, 1, w - 2, 1, '#ffd898'); d.rect(1, t - 2, w - 2, 2, '#4c2412'); d.rect(1, t - 3, w - 2, 1, MESSING[4]); k = max(8, h // 3); d.rect(3, t, w - 6, k, RAND); b = 4 if w < 70 else 5; n = (w - 8) // b; x0 = (w - n * b) // 2
    for i in range(n): d.rect(x0 + i * b, t, b - 1, k - 1, '#fbf8ec'); d.rect(x0 + i * b, t + k - 3, b - 1, 2, '#c8c0b4'); d.rect(x0 + i * b, t, 1, k - 2, '#ffffff')
    for i in range(1, n):
        if i % 7 not in (3, 0): d.rect(x0 + i * b - 2, t, 3, k * .6, '#181420'); d.rect(x0 + i * b - 2, t, 1, k * .6 - 1, '#5c5468')
    y = t + k + 1; d.rect(1, y, w - 2, 2, '#dc9850'); d.rect(1, y + 2, w - 2, 1, '#4c2412')
    if h - y > 8: d.rect(5, y + 5, w - 10, h - y - 8, '#4c2412'); d.rect(6, y + 6, w - 12, h - y - 10, '#94542c'); d.rect(6, y + 6, w - 12, 1, '#4c2412'); [d.rect(w // 2 + q, h - 4, 3, 3, MESSING[4]) for q in (-6, 3)]
    return d
def vuist(): # vuist, licht van links
    d = Doek(16, 13); H_ = ['#6c3420', '#a86040', '#d89468', '#f4bc90', '#ffdcb8']; d.bol(8, 6, 6, 4.6, H_, None, 1.05); [d.lijn(x, 6, x, 9, '#a86040') for x in (5, 8, 11)]; d.rect(3, 3, 5, 1, '#ffdcb8'); d.rand(); return d
def hoofd(n): # iemand uit het publiek, van achteren, met licht van het podium op de haren
    d = Doek(22, 24); c = [['#1c1020', '#3c2030', '#7c4448'], ['#1c1020', '#4c3428', '#a87848'], ['#241c2c', '#5c5468', '#a8a0b4']][n]; d.bol(10.5, 22, 10, 8, ['#140c1c', '#241830', '#3c2848', '#6c4468'], None, .8); d.bol(10.5, 9, 6.5, 7, c, None, .95, 0, -.8)
    if n == 1: d.bol(10.5, 13, 7.5, 7, c, None, .8, 0, -.8)
    if n == 2: d.bol(10.5, 2.5, 3, 2.5, c, None, .95, 0, -.8)
    return d.rand('#100a16')
studio(True).bewaar('muziek'); studio(False).bewaar('band'); huiskamer().bewaar('optreden'); s = {}
for i in range(4): s[f'j{i}'] = knop(44, 36, KLEUR[i], 0); s[f'J{i}'] = knop(44, 36, KLEUR[i], 1)
for i, c in enumerate((0, 1, 3)): s[f'b{i}'] = knop(72, 32, KLEUR[c], 0); s[f'B{i}'] = knop(72, 32, KLEUR[c], 1)
for i in range(4): s[f'n{i}'] = noot(34, 21, KLEUR[i], 0); s[f'N{i}'] = noot(34, 21, KLEUR[i], 1)
for i, c in enumerate((0, 1, 3)): s[f'm{i}'] = noot(44, 15, KLEUR[c], 0); s[f'M{i}'] = noot(44, 15, KLEUR[c], 1)
s['kit'] = kit(82, 62, 1.35, .98); s['drum'] = kit(80, 42, .88, .95); s['gitaar'] = gitaar(82, 66, 53, 42, math.pi + .62, 1.22); s['gitaartje'] = gitaar(48, 38, 31, 24, math.pi + .62, .68); s['piano'] = piano(80, 46, 9); s['toetsen'] = piano(64, 24, 6); s['vuist'] = vuist()
for i in range(3): s[f'h{i}'] = hoofd(i)
vel('muziek-los', s, 400)
