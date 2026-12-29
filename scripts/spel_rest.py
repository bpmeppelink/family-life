# Peren plukken, de mailtjes en kleren vouwen: decors en losse delen. Gebruik: python3 scripts/spel_rest.py [peren|mail|vouw]
import sys
from startdelen import *
from hoofden import el
W, H = 264, 176
def leg(d, q, x, y): d.op(q, round(x), round(y))
def korrel(v, nx, ny, zaad): r = np.random.default_rng(zaad).random((ny, nx)) * 255; return np.asarray(Image.fromarray(r.astype('uint8')).resize((v.w * K, v.h * K), Image.BICUBIC), float) / 255 - .5
def blok(v, x, y, w, h, r): X, Y = v.xx, v.yy; return np.hypot(np.maximum(0, np.maximum(x + r - X, X - (x + w - r))), np.maximum(0, np.maximum(y + r - Y, Y - (y + h - r)))) <= r
def kern(q): u = Doek(q.w - 2, q.h - 2); u.a[:] = q.a[1:-1, 1:-1]; u.al[:] = q.al[1:-1, 1:-1]; return u # zonder de extra rand eromheen

# ---------- peren plukken ----------
def peer(rot=False):
    v = Verf(20, 25); X, Y = v.xx, v.yy; m = v.m([(10, 6), (13, 8.5), (14.2, 12.5), (17.6, 17), (16.6, 22), (12, 24.4), (7.6, 24.2), (3.2, 21.6), (2.6, 17), (5.8, 12.5), (7, 8.5)]); L = v.bolling(m, 2.6); n = korrel(v, 10, 12, 4)
    if rot:
        v.leg(m, '#a87038', L + n * .5); v.leg(m & (el(v, 12.6, 18.5, 4.2, 3.8) | el(v, 6.8, 20, 2, 2.4) | el(v, 9.4, 11, 1.8, 2)), '#5c3018', L * .6); v.leg(el(v, 13, 18, 1.5, 1.4), '#241010'); q = el(v, 14.6, 15.8, 1.5, 1.3) | el(v, 15.8, 14.2, 1.3, 1.3); v.leg(q, '#e8b0a0', v.bolling(q, .8)); v.leg(el(v, 16.2, 13.9, .45, .45), '#241010')
    else:
        v.leg(m, '#d0cc40', L + n * .16); q = m & (np.hypot((X - 15) / 7, (Y - 17) / 8) < 1); v.leg(q, '#dc9c3c', L); v.leg(m & (np.random.default_rng(2).random(X.shape) > .996), '#8c8c28', L); v.leg(m & el(v, 6.6, 17, 1.5, 2.8, .3), '#fffbc8'); v.leg(m & el(v, 8.6, 10.5, .8, 1.6, .2), '#fff8b0')
    q = v.m([(9.4, 7), (10.6, 7), (12.4, 2), (10.8, 1.6)], False); v.leg(q, '#6c4024')
    q = v.m([(11, 4.6), (13.5, 1.6), (18, .8), (18.6, 3), (15.4, 5.8)]); v.leg(q, '#8c7830' if rot else '#4c9c34', v.bolling(q, 1.2)); v.leg(q & (np.abs(Y - 5.4 + (X - 11) * .5) < .3), '#d0b868' if rot else '#b8e070'); return v.klein(18, 20, '#30180c')
def mand(voor):
    v = Verf(60, 44); X, Y = v.xx - 30, v.yy
    if not voor:
        r = np.hypot(X / 23, (Y - 19) / 17); m = (np.abs(r - .94) < .07) & (Y < 19); v.leg(m, '#b87838', v.bolling(m, 1.1) + np.sin(np.arctan2(Y - 19, X) * 40) * .22); m = np.hypot(X / 26, (Y - 19) / 6) < 1; v.leg(m, '#4c2814', -.3); v.leg(m & (Y < 18) & (np.sin(X * 1.5) > 0), '#7c4824', -.1); return v.klein(60, 14)
    m = v.m([(4, 19), (56, 19), (50, 41), (10, 41)], False) & (Y > 19 + 4.6 * np.sqrt(np.clip(1 - (X / 26) ** 2, 0, 1)) - 2) & (Y < 38 + 3.4 * np.sqrt(np.clip(1 - (X / 21) ** 2, 0, 1))); u = np.arcsin(np.clip(X / (26 - (Y - 19) * .26), -1, 1)) * 26; b = 4.6 * np.sqrt(np.clip(1 - (X / 26) ** 2, 0, 1)); rij = np.floor((Y - b) / 3.1); f = ((Y - b) / 3.1) % 1; g = (u / 5 + (rij % 2) * .5) % 1; v.leg(m, '#cc8c44', np.sin(f * math.pi) * .75 - .48 + np.sin(g * math.pi) * .3 - (X / 26) * .28); v.leg(m & ((g < .13) | (f < .1)), '#5c3014', -.1)
    r = (Y - 19) - 5 * np.sqrt(np.clip(1 - (X / 27.5) ** 2, 0, 1)); m = (np.abs(r) < 2.3) & (np.abs(X) < 27.6); v.leg(m, '#e0a458', np.sin((r + 2.3) / 4.6 * math.pi) * .5 - .25 + np.sin((X + r * 1.6) * 1.3) * .28 - X / 26 * .2); return v.klein(60, 20, '#30180c')
def peren():
    d = Doek(W, H, '#000000'); X, Y = d.xx, d.yy; d.zet(Y < 130, d.trap(Y / 118, ['#3c88d0', '#58a4e0', '#7cc0ec', '#a4d8f4', '#ccecf8', '#f4f8e8'], 1.))
    v = d.ruis(56, 13, 8, 4) - ((Y - 74) / 30) ** 2 * .12; w = v > .53; d.zet(w, d.trap(1. - np.clip((v - .53) * 2, 0, .3) - (np.roll(v, -3, 0) < .53) * .45, ['#94b8d8', '#c0d8ec', '#e4f0f8', '#ffffff']))
    for y0, a, z, c in ((112, 9, 3, ['#5c94ac', '#7cb0b8', '#a0c8c4']), (117, 8, 7, ['#2c6450', '#48885c', '#74ac68', '#a4cc7c'])): h = a * (.6 + d.ruis(15, 400, z, 3)); m = (Y >= y0 - h) & (Y < 130); d.zet(m, d.trap(.8 - (Y - y0 + h) / 14 + (d.ruis(3, 3, z) - .5) * .4, c))
    leg(d, molen(26), 14, 80); z = wieken(34, .5); leg(d, z, 28 - z.w / 2, 80 + 12 - z.h / 2); q = kerk(.1); leg(d, q, 196, 120 - q.h + 4)
    for x, w_, h in ((6, 26, 15), (44, 34, 18), (186, 24, 13), (252, 40, 22), (90, 40, 15), (170, 34, 16)): leg(d, loof(w_, h, kroon(w_ / 2, h / 2, w_ / 2 - 2, h / 2 - 2, 6, x), x, [hx(c) for c in ['#1c4840', '#2c6448', '#448450', '#6ca858', '#a0cc68']]), x - w_ / 2, 123 - h)
    m = Y >= 119; d.zet(m, d.trap(.60 - np.abs(X - 132) / 900 + (d.ruis(40, 6, 5, 3) - .5) * .4 + (d.ruis(2, 2.4, 9) - .5) * .5 - (Y - 119) / 340, ['#1c5030', '#2c7034', '#48943c', '#70b444', '#a0d050', '#d8ec78'], .8)); d.zet(m & (Y < 121), '#c0dc70')
    for x in range(-6, W, 19): # hek van gekloofd hout
        h = 30 + (x * 7) % 4; d.poly([(x + 3, 134), (x + 15, 134), (x + 24, 138), (x + 8, 138)], '#1c5030', .5); d.rect(x + 2, 134 - h, 8, h + 1, RAND); z = (X >= x + 3) & (X < x + 9) & (Y >= 135 - h) & (Y < 134); d.zet(z, d.trap(.85 - (X - x - 3) / 7 + (d.ruis(1.6, 14, 30 + x) - .5) * .5, HOUT[1:]))
    for y in (109, 121): z = (Y >= y) & (Y < y + 5); d.rect(0, y - 1, W, 7, RAND); d.zet(z, d.trap(.9 - (Y - y) / 6 + (d.ruis(18, 1.3, y) - .5) * .5, HOUT[1:]))
    for x in range(-6, W, 19): d.rect(x + 5, 111, 1, 1, '#e8e4e0'); d.rect(x + 5, 123, 1, 1, '#e8e4e0')
    d.zet(d.el(138, 156, 84, 9) & (d.ruis(6, 3, 6) > .25), '#1c5030', .55)
    v = Verf(130, 160); xx, yy = v.xx - 60, v.yy; n = korrel(v, 40, 12, 5) + korrel(v, 90, 26, 6) * .6 # stam, wortels en takken
    M = np.zeros(v.al.shape, bool)
    for p in ([(56, 78), (40, 52), (16, 34), (0, 28), (0, 20), (20, 25), (46, 42), (66, 66)], [(66, 78), (84, 50), (108, 32), (130, 28), (130, 20), (104, 24), (80, 38), (58, 64)], [(54, 70), (52, 40), (44, 10), (54, 10), (64, 40), (68, 70)], [(60, 64), (70, 36), (82, 10), (90, 12), (78, 40), (72, 70)]): M |= v.m(p)
    m = M | v.m([(49, 60), (60, 54), (71, 60), (73, 90), (74, 118), (78, 132), (92, 143), (108, 149), (92, 150), (78, 147), (72, 153), (62, 148), (52, 154), (46, 147), (32, 151), (18, 149), (34, 142), (44, 131), (48, 116), (49, 90)]); v.leg(m, '#84543a', v.bolling(m, 4) * 1.1 + n * .55); st = np.sin(xx * (1.05 - np.clip(yy - 120, 0, 40) * .012) + np.sin(yy / 13) * 1.6 + n * 1.6); v.leg(m & (st > .8), '#3c2018', -.1); v.leg(m & (st < -.86) & (xx < 4), '#c08c58', .1); q = el(v, 63, 98, 4, 6); v.leg(q, '#5c3420', v.bolling(q, 1.6)); v.leg(el(v, 63.4, 98.6, 2.2, 3.8), '#241010'); leg(d, v.klein(130, 24, '#24120e'), 72, 2)
    LF = [hx(c) for c in ['#123428', '#1c5030', '#2c7434', '#4c9c38', '#80c040', '#bce058', '#f4f890']]; g = np.random.default_rng(3)
    leg(d, loof(300, 60, [(x, 16 + 4 * math.sin(x / 17), 26, 24 + 6 * math.sin(x / 23)) for x in range(0, 320, 24)], 5, LF[:5], -.5, dicht=.8), -18, -6)
    for x, y, a, b, z in ((30, 26, 48, 25, 11), (238, 24, 46, 26, 12), (92, 20, 38, 23, 13), (176, 22, 40, 23, 14)): leg(d, loof(int(a * 2 + 12), int(b * 2 + 12), kroon(a + 6, b + 6, a, b, 10, z, .36), z, LF, .25), x - a - 6, y - b - 6)
    p = peer()
    for x, y in ((20, 35), (50, 44), (92, 38), (124, 34), (160, 42), (188, 36), (216, 45), (244, 34)): d.lijn(x, y - 14, x, y - 9, '#4c2c1c'); leg(d, p, x - 10, y - 12)
    for i in range(90): # gras, klaver en gevallen blaadjes
        x, y = g.integers(0, W), 132 + int(g.random() * 42); k = i % 5
        if 86 < x < 184 and y < 157: continue # niet op de stam
        if k < 2: d.lijn(x, y, x + g.integers(-2, 3), y - 4, '#d8ec78' if k else '#1c5030')
        elif k == 2: d.rect(x, y, 3, 1, '#ffffff'); d.rect(x + 1, y - 1, 1, 3, '#ffffff'); d.rect(x + 1, y, 1, 1, '#f8c830')
        elif k == 3: d.rect(x, y, 2, 2, '#f8d040'); d.rect(x, y, 1, 1, '#fff4a0')
        else: d.rect(x, y, 3, 2, '#c88c30'); d.rect(x, y, 2, 1, '#f0c050')
    d.bewaar('peren'); vel('peren-los', {'peer': p, 'rot': peer(True), 'achter': mand(False), 'voor': mand(True), 'bord': bord(50, 27)}, 128)

# ---------- mailtjes ----------
def afzender(k): # portretje van 34 x 34
    v = Verf(34, 34); X, Y = v.xx, v.yy; B = {'baas': '#5c7c94', 'henk': '#c89858', 'ans': '#88b490', 'spam': '#5c1c34'}[k]; v.leg(Y >= 0, B, np.clip(.45 - np.hypot(X - 10, Y - 8) / 34, -.4, .45))
    if k == 'spam': # een hengel met een wachtwoordbriefje eraan: phishing
        m = el(v, 17, 17, 14, 14); v.leg(m, '#8c2c40', v.bolling(m, 4)); m = blok(v, 6, 12, 22, 15, 1.5); v.leg(m, '#fff4e0', -.0); v.leg(m & (np.abs(np.abs(X - 17) * .72 + Y - 20.6) < .7) & (Y < 21), '#b89c84'); v.leg(m & (Y > 25.6), '#d8c0a8'); r = np.hypot(X - 14.6, Y - 13); q = (np.abs(X - 17.6) < .9) & (Y < 13) | (np.abs(r - 3.2) < .9) & (Y > 12.6); v.leg(q, '#d8e4f0', v.bolling(q, .8)); v.leg(v.m([(10.4, 13.6), (13.4, 13.6), (11.2, 9.6)], False), '#d8e4f0'); m = el(v, 25, 24, 6, 6); v.leg(m, '#f8c030', v.bolling(m, 1.6)); v.leg((np.abs(X - 25) < 1) & (Y > 20) & (Y < 25), '#4c1414'); v.leg(el(v, 25, 27, 1.1, 1), '#4c1414'); return kern(v.klein(34, 24))
    x, y = 17, 16.5; HU = {'baas': '#eca888', 'henk': '#e4a078', 'ans': '#f0b894'}[k]; KL = {'baas': '#34405c', 'henk': '#4c7c50', 'ans': '#9c4c84'}[k]
    if k == 'ans': m = el(v, x, y - 1, 11.6, 12) | blok(v, 6, 12, 22, 14, 6); v.leg(m, '#b87c2c', v.bolling(m, 3))
    m = v.m([(1, 36), (3, 28.5), (11, 25.5), (17, 25), (23, 25.5), (31, 28.5), (33, 36)]); v.leg(m, KL, v.bolling(m, 2.6)); m = blok(v, 13.4, 21, 7.2, 7, 2); v.leg(m, HU, -.28)
    if k == 'baas': v.leg(v.m([(12.6, 25.6), (21.4, 25.6), (17, 34)], False), '#f8f4f0'); m = v.m([(16, 27), (18, 27), (19.2, 34), (14.8, 34)], False); v.leg(m, '#c83038', v.bolling(m, 1)); [v.leg(v.m([(x + s * 4.8, 24.8), (x + s * 7, 27), (x + s * 1, 34), (x + s * 2.4, 34)], False), '#4c5c7c') for s in (-1, 1)]
    if k == 'henk': [v.leg(v.m([(x + s * .4, 27.8), (x + s * 4, 25), (x + s * 6.4, 27.6), (x + s * 3, 30.4)], False), '#74a86c', .1) for s in (-1, 1)]
    if k == 'ans': v.leg(np.hypot(X - x, (Y - 23.6) * 1.2) < 5.2, HU, -.1); [v.leg(el(v, x + a, 27.6 - abs(a) * .24, .9, .9), '#fff8f0') for a in np.arange(-6, 7, 2)]
    for s in (-1, 1): q = el(v, x + s * 8.6, y + 1, 1.7, 2.6); v.leg(q, HU, v.bolling(q, 1))
    b = 1.1 if k == 'henk' else 1; m = el(v, x, y, 8.2 * b, 9.8) | el(v, x, y + 3.6, 6.4 * b, 6.8); L = v.bolling(m, 2.6); v.leg(m, HU, L); [v.leg(el(v, x + s * 4.8, y + 3.4, 2, 1.4), '#e88c74', 0.) for s in (-1, 1) if k != 'baas']
    if k == 'baas':
        for s in (-1, 1): m = el(v, x + s * 7.8, y - 3.4, 2.2, 4.8) & ~el(v, x, y + 1, 7.2, 8); v.leg(m, '#b8b8c0', v.bolling(m, 1.2))
        v.leg(el(v, x - 2, y - 8, 3, 1.1, -.2), '#ffe0c8'); [v.leg((np.abs(X - x) < 4) & (np.abs(Y - y + q) < .3), HU, -.4) for q in (5.4, 7)]
    if k == 'henk':
        m = v.m([(8.6, 14), (8, 8), (12, 4.4), (18, 3.4), (24, 5.4), (26.2, 9), (25.4, 14), (23.8, 10.6), (18, 9.6), (13, 10), (10.4, 11)]); v.leg(m, '#7c4420', v.bolling(m, 1.8) + np.sin(X * 2.4 + Y) * .14); m = v.m([(11.6, y + 6), (17, y + 3.7), (22.4, y + 6), (20.6, y + 6.8), (17, y + 5.8), (13.4, y + 6.8)]); v.leg(m, '#84481f', v.bolling(m, 1))
    if k == 'ans': # blonde bob met lok, rode lippen
        for s in (-1, 1): m = v.m([(13, 4), (x + s * 5, 3.4), (x + s * 10.4, 8), (x + s * 11.6, 16), (x + s * 11, 23.4), (x + s * 8.4, 24.6), (x + s * 8, 17), (x + s * 7.6, 11), (13, 9.6)]); v.leg(m, '#eab444', v.bolling(m, 1.8)); v.leg(m & (np.abs(np.abs(X - x) - 9.6) < .5) & (Y > 9), '#b47c28')
        m = v.m([(12, 4.4), (20, 4), (25.4, 10), (24.6, 13), (20, 10.6), (14, 9)]); v.leg(m, '#f8cc60', v.bolling(m, 1.4))
    q = kern(v.klein(34, 200)); R = q.rect; lijn = '#4c2420'; iris, wenk = {'baas': ('#486c94', '#a8a8b0'), 'henk': ('#6c4824', '#5c2c14'), 'ans': ('#2c8454', '#a8701c')}[k] # het gezicht pixel voor pixel, anders wordt het vaag
    for a in (12, 19): R(a, 16, 3, 2, '#fffaf0'); R(a + 1, 16, 1, 2, iris if k != 'henk' else '#2c1810'); R(a, 15, 3, 1, lijn); R(a, 13, 3, 1, wenk)
    R(17, 17, 1, 3, HU, 1); R(18, 17, 1, 3, '#c07c60'); R(16, 20, 3, 1, '#a85c48')
    if k == 'baas': # bril en een streng mondje
        for a in (11, 18): R(a, 14, 5, 1, '#241c2c'); R(a, 18, 5, 1, '#241c2c'); R(a, 14, 1, 5, '#241c2c'); R(a + 4, 14, 1, 5, '#241c2c')
        R(16, 15, 2, 1, '#241c2c'); R(9, 15, 2, 1, '#241c2c'); R(23, 15, 2, 1, '#241c2c'); R(12, 12, 4, 1, wenk); R(18, 12, 4, 1, wenk); R(14, 23, 6, 1, '#7c3430'); R(13, 24, 1, 1, '#a85c48'); R(20, 24, 1, 1, '#a85c48')
    if k == 'henk': R(12, 12, 3, 1, wenk); R(19, 12, 3, 1, wenk); R(15, 24, 4, 1, '#a04838')
    if k == 'ans': R(13, 22, 8, 1, '#b82c44'); R(14, 23, 6, 1, '#ffffff'); R(14, 24, 6, 1, '#b82c44'); R(15, 25, 4, 1, '#e0606c'); R(9, 21, 1, 2, '#ffe890'); R(24, 21, 1, 2, '#ffe890')
    return q
def knop(w, h, cols, teken): # glanzende knop
    v = Verf(w, h + 4); X, Y = v.xx, v.yy; m = blok(v, 0, 0, w, h + 4, 6); v.leg(m, cols[0]); m = blok(v, 1, 1, w - 2, h - 1, 5); v.leg(m, cols[1], .35 - Y / h * .6); m2 = blok(v, 3, 2.4, w - 6, h * .36, 4); v.leg(m2, cols[2], .1); m3 = blok(v, 3, 4.4, w - 6, h * .36 - 1, 4); v.leg(m3, cols[1], .2)
    if teken == 'bak':
        m = v.m([(10, 11), (22, 11), (20.6, 25), (11.4, 25)], False); v.leg(m, '#fff4ec', v.bolling(m, 2)); [v.leg((np.abs(X - 16 - k * (1.12 - Y * .008)) < .6) & (Y > 13) & (Y < 23.4), cols[0]) for k in (-3, 0, 3)]; m = blok(v, 8.4, 7.4, 15.2, 2.6, 1); v.leg(m, '#fff4ec'); v.leg(blok(v, 13.4, 5.2, 5.2, 3, 1), '#fff4ec')
    else: m = blok(v, 8, 8, 18, 14, 1.4); v.leg(m, '#fffaf0', .0); v.leg(m & (np.abs(np.abs(X - 17) * .74 + Y - 16.6) < .75) & (Y < 17), cols[0]); m = v.m([(20, 22.5), (27, 16.6), (27, 20.4), (31, 20.4), (31, 24.6), (27, 24.6), (27, 28)], False); v.leg(m, '#ffe070')
    return kern(v.klein(w, 22, cols[0]))
def mail():
    d = Doek(W, H, '#000000'); X, Y = d.xx, d.yy; d.planken(0, H, 19, ['#30140c', '#5c2c18', '#8c4c28', '#b87440', '#dca064', '#f8d098'], 7, 110, .04); d.gloed(132, 100, 190, '#4c3418', .5, 6)
    q = Image.open('src/images/start/avond.webp').convert('RGB').crop((0, 60, 552, 324)).resize((234, 112), Image.BOX) # het eigen weiland als bureaublad
    def vak(x, y, w, h, r): return np.hypot(np.maximum(0, np.maximum(x + r - X, X - (x + w - 1 - r))), np.maximum(0, np.maximum(y + r - Y, Y - (y + h - 1 - r)))) <= r + .3
    d.zet(vak(10, 10, 250, 122, 7), '#24100c', .5); d.zet(vak(7, 2, 250, 126, 7), RAND); m = vak(8, 3, 248, 124, 6); d.zet(m, d.trap(.85 - (X + Y) / 420 - (Y > 121) * .15, ['#1c2030', '#343c50', '#586478', '#8c98ac', '#ccd4e0'])); d.zet(vak(11, 5, 242, 117, 4), '#0c0c14'); f = Doek(W, H); f.a[7:119, 15:249] = np.asarray(q, float) * .82; d.zet(vak(15, 7, 234, 112, 2), f.a); d.rect(15, 108, 234, 11, '#141428', .72); d.rect(15, 108, 234, 1, '#8878b0', .6)
    for i, c in enumerate(('#f0b040', '#58b8e8', '#e86070', '#70c860')): d.rect(180 + i * 11, 110, 8, 7, c); d.rect(180 + i * 11, 110, 8, 1, '#ffffff', .6); d.rect(182 + i * 11, 112, 4, 3, '#ffffff', .75)
    d.rect(226, 111, 1, 5, '#8878b0'); [d.rect(230 + i * 3, 115 - i, 2, i + 2, '#e8e4f8') for i in range(3)]; d.rect(242, 112, 4, 4, '#e8e4f8'); d.ovaal(132, 124, 1.6, 1.4, '#a8f0c0')
    d.bewaar('mail')
    v = Verf(220, 85); XX, YY = v.xx, v.yy; m = blok(v, 0, 0, 220, 85, 4); v.leg(m, '#fffaf0', -.02 * (YY > 60)); k = m & (YY < 40); v.leg(k, '#e8dcf0', .25 - YY / 80); v.leg(m & (np.abs(YY - 40) < .5), '#b8a4c4'); [v.leg(el(v, 197 + i * 7, 7, 2.4, 2.4), c) for i, c in enumerate(('#70c860', '#f0b840', '#e86058'))]
    vel('mail-los', {'blad': v.klein(220, 40, '#241c34'), 'baas': afzender('baas'), 'henk': afzender('henk'), 'ans': afzender('ans'), 'spam': afzender('spam'), 'weg': knop(116, 32, ['#5c1018', '#d83c38', '#ffa48c'], 'bak'), 'ja': knop(116, 32, ['#10401c', '#3ca048', '#b4f08c'], 'brief')}, 260)

# ---------- kleren vouwen ----------
TORSO = [(50, 34), (90, 34), (92, 106), (48, 106)]
def stof(v, m, kl, kreuk, dik=3.4, zaad=1): # stof met plooien
    n = korrel(v, 9, 9, zaad); p = np.sin(v.xx * .34 + v.yy * .16 + n * 9) * np.clip(korrel(v, 6, 6, zaad + 1) * 2 + .5, 0, 1); v.leg(m, kl, np.clip(v.bolling(m, dik) * .75 + p * kreuk + n * kreuk, -1, .8))
def ruit(u, w): # de blauwe ruit van Hans
    a, b = (u % 15) < 5.4, (w % 15) < 5.4; r, q = np.abs(u % 15 - 10.2) < .7, np.abs(w % 15 - 10.2) < .7; k = np.zeros(u.shape + (3,)); k[:] = hx('#3454a0'); k[a ^ b] = hx('#7c8cc8'); k[a & b] = hx('#f0e8f0'); k[r | q] = hx('#cc4454'); return k
def kleed(soort):
    v = Verf(140, 140); X, Y = v.xx, v.yy
    if soort == 'hemd':
        for s in (-1, 1): m = v.m([(70 + s * 18, 35), (70 + s * 21, 34.4), (70 + s * 37, 47), (70 + s * 52, 62), (70 + s * 40, 76), (70 + s * 29, 67), (70 + s * 18, 60)], False); c, z = math.cos(.72), math.sin(.72); U, V = (X - 70) * s, Y; stof(v, m, ruit(U * c + V * z, V * c - U * z), .34, 2.6, 3); e = m & (U * c + V * z * .98 > 80.6); v.leg(e, '#2c4484', v.bolling(m, 2)); 
        m = v.m([(50, 35), (60, 32), (80, 32), (90, 35), (91, 70), (92, 104), (80, 107), (70, 105.6), (60, 107), (48, 104), (49, 70)], False); stof(v, m, ruit(X + np.sin(Y / 11) * .8, Y + np.sin(X / 9) * .7), .3, 3.4, 5)
        v.leg(v.m([(60, 32), (80, 32), (70, 48)], False), '#141a34'); v.leg(v.m([(63, 32), (77, 32), (74, 37), (66, 37)], False), '#24346c', -.2); k = m & (np.abs(X - 70) < 2.6) & (Y > 46); v.leg(k, '#4c68b0', .16); v.leg(m & (np.abs(X - 73) < .5) & (Y > 46), '#1c2c5c')
        for s in (-1, 1): q = v.m([(70 + s * 10, 31), (70 + s * 13.4, 36), (70 + s * 7, 46), (70, 47.4), (70 + s * 5, 36)], False); v.leg(q, '#5870b8', v.bolling(q, 1.6) + .06); q = blok(v, 70 + s * 13 - 5.6, 54, 11.2, 12.6, 1.4); v.leg(q, ruit(X + 3, Y + 2), v.bolling(q, 1) - .05); v.leg(q & (Y < 57), '#2c4484', .1)
        for y in range(52, 104, 11): v.leg(el(v, 70, y, 1.25, 1.25), '#fff4dc'); v.leg(el(v, 70.2, y + .2, .5, .5), '#8c7458')
        return kern(v.klein(140, 40, '#141830'))
    if soort == 'shirt':
        B = '#3c94dc'
        for s in (-1, 1): m = v.m([(70 + s * 18, 35), (70 + s * 21, 34), (70 + s * 35, 41), (70 + s * 45, 50), (70 + s * 34, 64.6), (70 + s * 18, 57)], False); stof(v, m, B, .4, 2.4, 3 + s); c = (X - 70) * s * .82 + Y * .57; v.leg(m & (c > 62.6), '#ffd048', .1)
        m = v.m([(50, 35), (60, 32.4), (80, 32.4), (90, 35), (90.6, 70), (92, 105), (70, 107), (48, 105), (49.4, 70)], False); stof(v, m, B, .32, 3.6, 8); v.leg(m & (np.abs(Y - 103.6) < .35), '#1c5c98'); r = np.hypot((X - 70) / 10.6, (Y - 32) / 9); v.leg(m & (r < 1), '#ffd048', -.05); v.leg(m & (r < .76), '#1c4c84', -.2)
        k = Verf(36, 36); XX, YY = k.xx, k.yy # de kip op het shirt
        for x, y in ((13, 28), (19, 28)): k.leg((np.abs(XX - x) < .8) & (YY > y) & (YY < y + 6), '#f09828'); k.leg((np.abs(YY - y - 6) < .7) & (np.abs(XX - x - 1) < 2.6), '#f09828')
        q = k.m([(4, 8), (9, 11), (13, 16), (20, 14), (23, 7), (28, 5), (31, 9), (29, 18), (26, 26), (17, 30), (8, 27), (4, 19)]); k.leg(q, '#fff8ec', k.bolling(q, 3)); q = k.m([(9, 18), (17, 17), (22, 20), (17, 25), (11, 24)]); k.leg(q, '#dcd0d0', k.bolling(q, 1.6)); [k.leg(el(k, a, b, 1.9, 2), '#e03838', .1) for a, b in ((24, 5), (27, 3.4), (30, 5))]; k.leg(k.m([(30.6, 9), (35.4, 11), (30.6, 12.8)], False), '#f8b030'); k.leg(el(k, 30, 14.6, 1.4, 2), '#e03838'); k.leg(el(k, 28, 9.6, 1.1, 1.2), '#201420'); k.leg(el(k, 27.7, 9.2, .4, .4), '#ffffff')
        x0, y0 = 53 * K, 56 * K; n = k.al > 0; ring = np.array(Image.fromarray((n * 255).astype('uint8')).filter(ImageFilter.MaxFilter(13))) > 0; z = v.a[y0:y0 + 36 * K, x0:x0 + 36 * K]; z[ring] = hx('#1c3c6c'); z[n] = k.a[n]; return kern(v.klein(140, 40, '#0c2448'))
    B = '#44649c'; m = v.m([(48, 28), (92, 28), (93, 60), (95, 112), (74, 113), (70.4, 58), (69.6, 58), (66, 113), (45, 112), (47, 60)], False); stof(v, m, B, .34, 4, 11); [v.leg(m & el(v, x, 74, 6 - q * .45, 21 - q * 1.6), c, v.bolling(m, 4) * .6 + korrel(v, 30, 30, 5) * .35) for x in (56.6, 83.4) for q, c in enumerate(('#4a6ba4', '#5071ac', '#5677b2', '#5c7eb8', '#6486be', '#6c8ec4'))]; v.leg(m & (np.sin((X + Y) * 5) > .82), '#34508a', -.05) # keperstof en verwassen knieen
    v.leg(m & (Y < 35), '#38548c', .1); v.leg(m & (np.abs(Y - 35) < .5), '#1c2c58'); G = '#f0b04c'; dr = ((X + Y) % 2.6) < 1.7
    for x in (50, 59, 70, 81, 90): q = blok(v, x - 1.3, 27, 2.6, 9.4, .6) & m; v.leg(q, '#5474b0', v.bolling(q, .8))
    for s in (-1, 1): r = np.hypot((X - 70 - s * 23) / 13, (Y - 33) / 14); v.leg(m & (np.abs(r - 1) < .05) & (Y > 35.6), '#1c2c58'); v.leg(m & (np.abs(r - 1.13) < .035) & dr & (Y > 35.6), G); v.leg(m & (r < .95) & (r > .5) & (Y > 35.6) & ((X - 70) * s > 14), '#38548c', -.1); v.leg(m & (np.abs(np.abs(X - 70 - s * 14.4)) < .001), G); xb = 70 + s * (23.2 + (Y - 30) * .02); v.leg(m & (np.abs(X - xb + s * 2.4) < .32) & dr & (Y > 48), G)
    v.leg(m & (np.abs(X - 70) < .45) & (Y > 35) & (Y < 58), '#1c2c58'); r = np.hypot((X - 70) / 5, (Y - 48) / 8); v.leg(m & ((np.abs(X - 75) < .32) & (Y < 48) & (Y > 35.6) | (np.abs(r - 1) < .06) & (Y >= 48) & (X > 70)) & dr, G); v.leg(el(v, 70, 31.6, 1.7, 1.7), '#e0a030'); v.leg(el(v, 69.6, 31.1, .7, .7), '#fff0b0'); v.leg(m & (np.abs(Y - 109) < .34) & dr, G); v.leg(m & (Y > 110.4), '#34508a', .1); return kern(v.klein(140, 40, '#101c3c'))
def stapel(i): # opgevouwen
    v = Verf(52, 13); X, Y = v.xx, v.yy; m = blok(v, 0, 0, 52, 13, 4.4); kl = [ruit(X, Y * 2.2 + 3), '#3c94dc', '#44649c'][i]; stof(v, m, kl, .2, 2., 3 + i); [v.leg(m & (np.abs(Y - y - np.sin(X / 9 + y) * .5) < .5) & (X > 4), ['#182450', '#184878', '#1c2c58'][i]) for y in (5, 9)]; i == 2 and v.leg(m & (np.abs(Y - 2.6) < .35) & ((X % 2.6) < 1.7), '#f0b04c'); i == 1 and v.leg(m & (Y > 1.4) & (Y < 3.4) & (np.abs(X - 26) < 7), '#ffd048'); return v.klein(50, 22, '#141428')
def prop(i): # verfrommeld in de mand
    v = Verf(42, 22); X, Y = v.xx, v.yy; m = v.m([(1, 21), (2, 12), (8, 6), (14, 7), (19, 2), (27, 3), (32, 7), (38, 8), (41, 14), (41, 21)]); kl = [ruit(X * .9 + Y * .5, Y * .9 - X * .5 + 40), '#3c94dc', '#44649c'][i]; stof(v, m, kl, .75, 3, 6 + i * 3); [v.leg(m & (np.abs(Y - 7 - a - np.sin(X / 6 + a) * 3 - np.abs(X - 21) * .2) < .5) & (np.abs(X - 21 - b) < 9), ['#182450', '#184878', '#1c2c58'][i]) for a, b in ((0, -6), (6, 7), (9, -9))]; return v.klein(40, 24, '#141428')
def pijl(ax, r): # gele pijl; r = richting
    v = Verf(44, 34); P = [(1, 11), (22, 11), (22, 1.6), (42, 17), (22, 32.4), (22, 23), (1, 23)]; m = v.m(P, False); L = v.bolling(m, 2.2); v.leg(m, '#8c3c10'); i = v.m([(3.6, 13.4), (24.4, 13.4), (24.4, 7), (38, 17), (24.4, 27), (24.4, 20.6), (3.6, 20.6)], False); v.leg(i, '#fcc030', .5 - v.yy / 34 * .9); v.leg(i & (np.abs(v.yy - 14.6) < .7) & (v.xx < 24), '#fff8c8'); q = v.klein(40, 12, '#30100c')
    if r < 0: q.a, q.al = q.a[:, ::-1], q.al[:, ::-1]
    if ax == 'y': u = Doek(q.h, q.w); u.a, u.al = np.rot90(q.a, 1)[:, ::-1] if r > 0 else np.rot90(q.a, -1), np.rot90(q.al, 1)[:, ::-1] if r > 0 else np.rot90(q.al, -1); q = u; q.a, q.al = (q.a[::-1], q.al[::-1]) if False else (q.a, q.al)
    return q
def strijkijzer():
    v = Verf(66, 48); X, Y = v.xx, v.yy; m = v.m([(1, 43), (6, 30), (20, 21), (40, 19), (58, 20), (62, 43)], False); v.leg(m, '#3c9ca4', v.bolling(m, 4)); q = v.m([(9, 30), (22, 23.6), (34, 22.4), (30, 31), (12, 35)]); v.leg(q, '#b4f0e8', .1); m = v.m([(0, 41), (63, 41), (63, 46), (0, 46)], False); v.leg(m, '#b8c4d0', .5 - (Y - 41) / 5); m = v.m([(18, 22), (20, 10), (28, 4), (52, 3), (62, 8), (62, 22), (54, 22), (53, 13), (30, 13), (27, 22)]); v.leg(m, '#30344c', v.bolling(m, 2)); q = el(v, 45, 31, 6, 6); v.leg(q, '#f4ecdc', v.bolling(q, 1.6)); v.leg(el(v, 45, 31, 2, 2), '#e05040'); v.leg((np.abs(X - 45) < .6) & (Y < 31) & (Y > 26), '#30344c'); v.leg(el(v, 24, 9, 2.2, 2), '#e05040'); return v.klein(54, 26)
def vouw():
    d = Doek(W, H, '#000000'); X, Y = d.xx, d.yy; d.planken(0, H, 18, ['#3c1c10', '#6c3418', '#9c5828', '#c88444', '#e8b06c', '#ffdca0'], 11, 100, .05); g = np.random.default_rng(1)
    d.poly([(46, 14), (194, 12), (196, 166), (48, 166)], '#24100c', .5); m = d.vlak([(45, 6), (191, 6), (192, 161), (44, 161)]); d.zet(m, '#6c3c54'); i = d.vlak([(47, 6), (189, 6), (190, 159), (46, 159)]); k = ((np.floor((X - 47) / 11) + np.floor((Y - 5) / 11)) % 2); n = d.ruis(26, 26, 3, 3) - .5; d.zet(i, d.trap(.6 + k * .16 + n * .7 + ((X + Y) % 2) * .05, ['#a87884', '#c89c9c', '#e0bcb4', '#f0d8cc', '#fff0e4'], .7))
    r = np.minimum(np.minimum(X - 47, 189 - X), 158 - Y); d.zet(i & (r >= 3) & (r < 4) & ((X + Y) % 5 < 3), '#b85470'); d.zet(i & (r < 1), '#fff4ec'); 
    for x in range(48, 190, 3): d.rect(x, 160, 1, 4, '#fff0e4' if x % 2 else '#e0bcb4') # franje
    d.rect(195, 142, 66, 26, '#24100c', .5); d.rect(194, 138, 64, 25, RAND); m = (X >= 195) & (X < 257) & (Y >= 139) & (Y < 162); d.zet(m, d.trap(.6 + (d.ruis(20, 1.4, 8, 2) - .5) * .5 - (Y - 139) / 70, HOUT)); d.rect(195, 139, 62, 2, HOUT[5]); d.rect(195, 157, 62, 1, HOUT[1]); [d.bol(x, 151, 1.6, 1.6, MESSING, None, 1.1) for x in (200, 252)]
    q = strijkijzer(); d.poly([(199, 84), (254, 84), (259, 89), (204, 89)], '#24100c', .5); leg(d, q, 199, 46)
    p = [(252, 54), (259, 44), (256, 34), (262, 28), (270, 30)]; [d.lijn(*p[a], *p[a + 1], '#1c1424', 2) for a in range(4)]
    v = Verf(48, 56); x_, y_ = v.xx - 24, v.yy; m = v.m([(2, 5), (46, 5), (41, 53), (7, 53)], False); w = 22 - (y_ - 5) * .1; u = np.arcsin(np.clip(x_ / w, -1, 1)) * 22; rij = np.floor(y_ / 4.2); f = (y_ / 4.2) % 1; a = (u / 6 + (rij % 2) * .5) % 1; v.leg(m, '#d09850', np.sin(f * math.pi) * .75 - .48 + np.sin(a * math.pi) * .3 - x_ / 22 * .3); v.leg(m & ((a < .11) | (f < .08)), '#5c3014'); m = blok(v, 0, 1, 48, 7, 3); v.leg(m, '#e8b468', v.bolling(m, 1.6) + np.sin(v.xx * 1.2 + y_) * .22); m = el(v, 24, 18, 7, 3.4); v.leg(m, '#3c1c10'); v.leg(m & (y_ > 18.6), '#8c5828'); d.poly([(4, 172), (44, 172), (50, 166), (46, 130)], '#24100c', .45); leg(d, v.klein(42, 20, '#30180c'), 1, 118)
    d.bewaar('vouw'); s = {'hemd': kleed('hemd'), 'shirt': kleed('shirt'), 'broek': kleed('broek')}
    for i in range(3): s[f's{i}'] = stapel(i)
    for i in range(3): s[f'p{i}'] = prop(i)
    s.update(xr=pijl('x', 1), xl=pijl('x', -1), yo=pijl('y', -1)); vel('vouw-los', s, 420)
if __name__ == '__main__': [f() for n, f in (('peren', peren), ('mail', mail), ('vouw', vouw)) if len(sys.argv) < 2 or n in sys.argv]
