# Het app-icoon (startscherm van de telefoon) met de hele titel van het spel erin. Drie ontwerpen: avond, huis en hart.
# Gebruik: python3 scripts/icoon.py <Lilita One ttf> <ontwerp> (schrijft public/icoon-valley/) of met een map erbij voor een los voorbeeld.
# Android laat van een maskable icoon ongeveer 87% zien, in een afgeronde vorm. De titel blijft daar ruim binnen.
# Andere tekening? Geef de map én het manifest een nieuwe naam (ook in index.html), anders houdt Chrome het oude icoon in zijn geheugen.
import sys
from PIL import ImageFont, ImageFilter
from scipy.ndimage import distance_transform_edt as afstand, gaussian_filter as vaag
from kunst import *
import startpaar, logo
from startdelen import loof, kroon
N = 288; WARM = ['#e07c2c', '#f8a838', '#ffd05c', '#ffec94', '#fffbd8']; GRAS = ['#1f4c2c', '#2c6430', '#468034', '#6c9c3c', '#9cb444', '#ccc454', '#f8dc78']; LUCHT = ['#1c1f58', '#2c2c74', '#47388c', '#6c4698', '#98549a', '#c86490', '#e87a80', '#f89a70', '#fcbc70', '#fed88c', '#fff0b8']
GOUD = ['#c8480c', '#e87414', '#fc9c1c', '#ffc02c', '#ffdc4c', '#fff08c', '#fffbd8']; WIT = ['#e8a468', '#f8cc90', '#ffe8c0', '#fff8e4', '#ffffff', '#ffffff', '#ffffff']
def leg(d, q, x, y): # los doek erop, ook over de rand heen
    x, y = round(x), round(y); x0, y0, x1, y1 = max(0, x), max(0, y), min(d.w, x + q.w), min(d.h, y + q.h); s = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x)); k = (q.al[s] / 255)[..., None]; d.a[y0:y1, x0:x1] = d.a[y0:y1, x0:x1] * (1 - k) + q.a[s].clip(0, 255) * k
def tekst(d, t, cx, cy, b, h, cols=GOUD, boog=0., rand=4, diep=6, om='#5c1418', zij='#8c2414', buiten='#2c0c18', uit=.02):
    # tekst van precies b breed en h hoog om (cx, cy); boog > 0 = midden hoger. Bol geslepen letters met glans, dikke rand en zijkant.
    f = ImageFont.truetype(sys.argv[1], 400); br = [f.getlength(c) + 400 * uit for c in t]; g0 = Image.new('L', (int(sum(br)) + 40, 520)); x = 20.; g = ImageDraw.Draw(g0)
    for c, w in zip(t, br): g.text((x, 20), c, font=f, fill=255); x += w
    g0 = g0.crop(g0.getbbox()); k = np.asarray(g0.resize((b * 4, h * 4), Image.LANCZOS), float); X, Y = d.xx, d.yy
    yy, xx = np.mgrid[0:d.h * 4, 0:d.w * 4]; u = xx - (cx - b / 2) * 4; q = np.clip((xx / 4 - cx) / (b / 2), -1.2, 1.2); v = yy - (cy - h / 2 + boog * q ** 2 - boog / 2) * 4
    ok = (u >= 0) & (u < b * 4) & (v >= 0) & (v < h * 4); m = np.zeros(ok.shape); m[ok] = k[v[ok].astype(int), u[ok].astype(int)]; m = m.reshape(d.h, 4, d.w, 4).mean((1, 3)) > 120
    ver = afstand(~m); sch = vaag((ver < rand + 1).astype(float), 5); sch = np.roll(sch, diep + 3, 0); d.a *= 1 - np.clip(sch * .75, 0, .7)[..., None]
    o = ver <= rand; z = np.zeros_like(o)
    for i in range(1, diep + 1): z |= np.roll(o, i, 0)
    d.zet(afstand(~(z | o)) <= 1.5, buiten); d.zet(z, zij); d.zet(np.roll(o, diep, 0) & ~np.roll(o, diep - 1, 0), buiten); d.zet(o, om); d.zet(o & ~np.roll(o, 1, 0), '#c85c2c' if cols is GOUD else '#a85c38')
    V = (Y - (cy - h / 2 + boog * np.clip((X - cx) / (b / 2), -1.2, 1.2) ** 2 - boog / 2)) / h; e = np.minimum(afstand(m), h * .09); gy, gx = np.gradient(vaag(e, .8)); schuin = (gy * .8 + gx * .5)
    d.zet(m, d.trap(.86 - V * .5 + schuin * .42 + (V < .44) * .1, cols, .3)); d.zet(m & (e < 1.5) & (gy > .3), '#ffffff' if cols is GOUD else '#ffffff'); return m
def bordje(d, cx, cy, b, h, t='HAPPY HOME', touw=0): # houten plank met de tweede regel
    X, Y = d.xx, d.yy; r = 6
    for x in (cx - b * .36, cx + b * .36): touw and [d.rect(x - 2, y, 4, 1, '#2c0c18') or d.rect(x - 1, y, 2, 1, '#f8d090' if y % 4 < 2 else '#b07840') for y in range(int(cy - h / 2 - touw), int(cy - h / 2) + 2)]
    q = np.hypot(np.maximum(0, np.abs(X - cx) - b / 2 + r), np.maximum(0, np.abs(Y - cy) - h / 2 + r)) - r
    sch = np.roll(vaag((q < 1).astype(float), 5), 8, 0); d.a *= 1 - np.clip(sch * .7, 0, .65)[..., None]
    d.zet((q < 3) | (np.roll(q, 5, 0) < 3), '#2c0c18'); d.zet(np.roll(q, 4, 0) < 1.5, '#5c2414'); d.zet(q < 1.5, '#ffc860'); d.zet(q < 0, '#6c2c18')
    m = q < -1.5; nerf = d.ruis(60, 2.4, 7, 3) + np.sin((Y + d.ruis(50, 9, 2) * 12) * 1.1) * .08; d.zet(m, d.trap(.5 + (nerf - .5) * .9 - (Y - cy) / h * .35, ['#4c1c14', '#6c2c18', '#8c4020', '#a85828', '#c47438'], .5))
    for s in (-1, 1): d.bol(cx + s * (b / 2 - 8), cy, 2.6, 2.6, ['#a85c18', '#f0b040', '#ffe890', '#ffffff'], '#2c0c18', 1.1)
    tekst(d, t, cx, cy, round(b - 32), round(h * .56), WIT, 0, 2, 2, '#3c1410', '#2c0c10', '#2c0c10', .035)
def scene(x0, y0, maat): # uitsnede van het startscherm, maat = zijde in beeldpunten van het origineel
    im = Image.open('src/images/start/avond.webp').convert('RGB').crop((x0, y0, x0 + maat, y0 + maat)).resize((N, N), Image.LANCZOS if maat > N else 0); d = Doek(N, N, '#000000'); d.a = np.array(im).astype(float); return d
def bloemen(d, lijst): 
    for x, y, w, h, z, bl in lijst: leg(d, loof(w, h, kroon(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 8, z, .46), z, bloei=bl, bl=.2, licht=.4), x - w / 2, y - h / 2)
ROOS, GEEL, PAARS, WITB = ['#f8587c', '#ffb0c0'], ['#ffb030', '#ffe880'], ['#a080f8', '#e8d8ff'], ['#ffffff', '#fff0b0']
def ster(d, x, y, r): d.gloed(x, y, r * 2, '#a08040', .8, 5); [d.rect(x - r + i, y - w, 2 * (r - i) + 1, 2 * w + 1, '#fffbe0') or d.rect(x - w, y - r + i, 2 * w + 1, 2 * (r - i) + 1, '#fffbe0') for i, w in ((0, 0), (r * .6, 1))]
def stralen(d, cx, cy, n, cols, k=.12): X, Y = d.xx, d.yy; h = np.arctan2(Y - cy, X - cx); r = np.hypot(X - cx, Y - cy) / N; d.zet(Y >= 0, d.trap(1.05 - r * 1.3 + (np.sin(h * n + .4) > 0) * k, cols, .6))
def raam(d, x, y, w, h, v=(2, 2)):
    d.rect(x - 3, y - 3, w + 6, h + 6, '#30101c'); d.rect(x - 2, y - 2, w + 4, h + 4, '#fff0d8'); d.rect(x - 2, y + h + 1, w + 4, 1, '#c89c90'); m = (d.xx >= x) & (d.xx < x + w) & (d.yy >= y) & (d.yy < y + h); d.zet(m, d.trap(1.05 - np.hypot(d.xx - x - w / 2, d.yy - y - h / 2) / w * .8, WARM))
    for i in range(1, v[0]): d.rect(x + w * i / v[0] - .5, y, 1, h, '#fff0d8')
    for i in range(1, v[1]): d.rect(x, y + h * i / v[1] - .5, w, 1, '#fff0d8')
def huisje(): # los huis van 94 breed, midden op x = 66
    n = 128; d = Doek(n, n); X, Y = d.xx, d.yy
    cx, L, R, B, G = 66, 31, 101, 107, 62 # gevel
    d.rect(85, 22, 13, 30, '#30101c'); m = (X >= 86) & (X < 97) & (Y >= 23) & (Y < 52); d.zet(m, d.trap(np.interp(X, [86, 88, 96], [1, .7, .2]) - ((Y % 4 == 3) | ((X + (Y // 4 % 2) * 3) % 6 < 1)) * .25, ['#501c2c', '#8c3434', '#c45840', '#f49458'])); d.rect(83, 20, 17, 4, '#30101c'); d.rect(84, 21, 15, 2, '#f8d8b0')
    d.rect(L - 1, G - 6, R - L + 2, B - G + 6, '#30101c'); m = (X >= L) & (X < R) & (Y >= G - 6) & (Y < B); j = (Y // 4).astype(int); x2 = X + (j % 2) * 4; r = np.random.default_rng(3).random((60, 60))[j % 60, (x2 // 8).astype(int) % 60]
    d.zet(m, d.trap(.78 - (X - L) / 170 + (r - .5) * .32 - ((Y % 4 == 3) | (x2 % 8 == 7)) * .2 - (Y < G + 4) * .3, ['#5c1c30', '#8c2c38', '#bc4838', '#e06c44', '#f89c5c', '#ffcc88'], .5))
    top = 20; d.poly([(cx, top - 5), (L - 14, G + 6), (R + 13, G + 6)], '#30101c'); k = d.vlak([(cx, top), (L - 9, G + 1), (R + 8, G + 1)]); f = ((X - cx + 300) % 6).astype(int); e = (Y - np.array([0, 1, 2, 2, 1, 0])[f] - top + 60) % 7
    d.zet(k, d.trap(.74 - (X - L) / 230 + np.array([-.22, .08, .24, .1, -.06, -.2])[f] - (e < 1) * .5 - (e == 1) * .15 + (e > 5) * .14, ['#702018', '#a83418', '#dc5c1c', '#f88c30', '#ffb850', '#ffe08c'], .35))
    for s in (-1, 1): d.lijn(cx, top - 2, cx + s * 45, G + 2, '#30101c', 6); d.lijn(cx + 1, top - 2, cx + 1 + s * 44, G + 1, '#fff4dc' if s < 0 else '#e0b898', 3)
    d.rect(L - 12, G + 1, R - L + 24, 5, '#30101c'); d.rect(L - 11, G + 2, R - L + 22, 3, '#fff4dc'); d.rect(L - 11, G + 4, R - L + 22, 1, '#c89c90')
    raam(d, cx - 6, 42, 13, 12); raam(d, 37, 74, 11, 15); raam(d, 85, 74, 11, 15)
    x, w, y = 54, 25, 70; d.rect(x - 3, y - 3, w + 6, B - y + 3, '#30101c'); d.rect(x - 2, y - 2, w + 4, B - y + 2, '#fff0d8'); d.rect(x, y, w, B - y, '#123c3c'); d.zet((X >= x + 1) & (X < x + w - 1) & (Y >= y + 1) & (Y < y + 7), d.trap(.9 - (X - x) / w * .3, WARM))
    for a in (x + 1, x + 13): d.rect(a, y + 9, 11, B - y - 9, '#2c7864'); d.rect(a, y + 9, 1, B - y - 9, '#74bc9c'); d.rect(a, y + 9, 11, 1, '#74bc9c'); m = (X >= a + 2) & (X < a + 9) & (Y >= y + 12) & (Y < y + 24); d.zet(m, d.trap(1 - (Y - y - 12) / 22, WARM)); d.rect(a + 2, y + 27, 7, 7, '#174c44')
    d.rect(x + 10, y + 24, 1, 4, '#ffe080'); d.rect(x + 14, y + 24, 1, 4, '#ffe080')
    return d
def avond(): # Frans en Sabina op het bankje voor de zon, de titel in de avondlucht
    d = Doek(N, N, '#000000'); X, Y = d.xx, d.yy; hz = 214; stralen(d, 144, 204, 15, ['#1c1f58', '#2c2c74', '#4c3890', '#7c4898', '#b85494', '#ec7484', '#fc9c70', '#fcc474', '#ffe49c'], .1)
    d.bol(144, 206, 46, 46, ['#ffd060', '#ffe890', '#fffbe0', '#ffffff'], None, 1.35); d.zet((Y > hz - 5 - d.ruis(14, 300, 8) * 8) & (Y < hz) & (np.abs(X - 144) > 46 - Y * 0), '#8c4870')
    d.zet(Y >= hz, d.trap(1.08 - np.abs(X - 144) / 135 + (d.ruis(22, 1.4, 5) - .5) * .5, ['#50408c', '#94589c', '#e07c88', '#fcac78', '#ffdc90', '#fffbdc'], .7)); d.zet(Y >= 244 + np.sin(X / 22) * 2, d.trap(.56 - np.abs(X - 144) / 330 + (d.ruis(3, 2, 9) - .5) * .7, GRAS, .7))
    q = startpaar.gloed(startpaar.rug().klein(126, 80, None), 1.12); s = q.w / 108; leg(d, q, 144 - 53.5 * s, 267 - 84 * s)
    bloemen(d, [(34, 262, 78, 56, 3, ROOS), (254, 262, 78, 56, 4, PAARS), (74, 284, 66, 34, 5, GEEL), (214, 284, 66, 34, 6, WITB)])
    for w, y, z, k, g in (('HAPPY', 33, 3, .76, 7), ('HOME', 82, 9, .85, 8), ('VALLEY', 131, 21, .68, 6)): # planken letters van het logo, met een donkere gloed erachter
        q = logo.woord(w, 41, z, k, 11.5, g); x0 = round(144 - q.w / 2); m = np.zeros((N, N)); m[y - 7:y - 7 + q.h, x0:x0 + q.w] = q.al > 0; d.a *= 1 - np.clip(vaag((afstand(m == 0) < 3).astype(float), 3) * .5, 0, .4)[..., None] * np.array([.8, 1, .6]); q.a = q.a * 1.1 + 6 * (q.a.sum(2) > 330)[..., None]; leg(d, q, x0, y - 7)
    return d
def huis(): # het huis in de avondzon met de titel ervoor, bloemen onderaan
    d = Doek(N, N, '#000000'); X, Y = d.xx, d.yy; stralen(d, 144, 96, 15, ['#241c60', '#3c2c80', '#6c4098', '#a85098', '#e86c88', '#fc9870', '#fcc474', '#ffeca8'], .1)
    d.zet(Y > 100 - 14 * np.cos((X - 144) / 70), d.trap(.8 - np.hypot((X - 144) / 260, (Y - 100) / 190) + (d.ruis(4, 2, 9) - .5) * .4, GRAS, .7)); leg(d, huisje(), 144 - 66, 16)
    bloemen(d, [(58, 104, 60, 44, 3, ROOS), (232, 104, 60, 44, 4, WITB), (26, 246, 84, 70, 5, PAARS), (262, 246, 84, 70, 6, ROOS), (90, 276, 80, 40, 7, GEEL), (198, 276, 80, 40, 8, WITB), (144, 284, 70, 34, 9, PAARS)])
    tekst(d, 'FAMILY', 144, 136, 210, 58, boog=10); tekst(d, 'LIFE', 144, 189, 148, 50); bordje(d, 144, 235, 180, 31); ster(d, 58, 48, 8); ster(d, 236, 60, 6); return d
def hart(): # groot rood hart in goud, het huisje erin, de titel eroverheen
    d = Doek(N, N, '#000000'); X, Y = d.xx, d.yy; stralen(d, 144, 140, 12, ['#141858', '#24246c', '#3c3084', '#64409c', '#9c4c9c', '#d86090'], .16)
    x, y = (X - 144) / 91, -(Y - 142) / 92 + .1; f = lambda s: ((x / s) ** 2 + (y / s) ** 2 - 1) ** 3 - (x / s) ** 2 * (y / s) ** 3 * 1.2 < 0
    d.a *= 1 - np.clip(np.roll(vaag(f(1.1).astype(float), 7), 9, 0) * .6, 0, .6)[..., None]; d.zet(np.roll(f(1.1), 6, 0), '#5c2010'); d.zet(f(1.11), '#2c0c18'); d.zet(f(1.085), d.trap(.6 - (X - 144) / 330 - (Y - 142) / 260 + np.sin(np.arctan2(Y - 140, X - 144) * 7) * .13, MESSING, .4)); d.zet(f(1.0), '#5c1018')
    d.zet(f(.98), d.trap(1.02 - np.hypot((X - 105) / 190, (Y - 80) / 180), ['#5c0828', '#8c1034', '#bc1c40', '#e03450', '#f85c6c', '#ff94a0'], .7))
    for a, b, rx, ry, h in ((76, 74, 21, 9, -.6), (214, 74, 14, 6, .6)): u, v = (X - a) * math.cos(h) + (Y - b) * math.sin(h), -(X - a) * math.sin(h) + (Y - b) * math.cos(h); q = (u / rx) ** 2 + (v / ry) ** 2; d.zet(q < 1, '#ffb0b8', .8); d.zet(q < .5, '#fff4f4')
    leg(d, huisje(), 144 - 66, 17); tekst(d, 'FAMILY', 144, 136, 210, 58, boog=10); tekst(d, 'LIFE', 144, 189, 148, 50); bordje(d, 144, 235, 180, 31); ster(d, 50, 56, 7); ster(d, 246, 112, 6); return d
def vorm(im, maat, rond): # scherp vergroten; rond = zelf afgeronde hoeken, voor plekken die dat niet zelf doen
    g = im.resize((im.width * 12,) * 2, 0).resize((maat,) * 2, Image.BOX).convert('RGBA')
    if rond: m = Image.new('L', (maat * 4,) * 2); ImageDraw.Draw(m).rounded_rectangle([0, 0, maat * 4 - 1, maat * 4 - 1], maat * .9, fill=255); g.putalpha(m.resize((maat,) * 2, Image.LANCZOS))
    return g if rond else g.convert('RGB')
if __name__ == '__main__': # een ontwerp: alle bestanden voor het spel; met een map erbij: alleen een voorbeeld
    im = globals()[sys.argv[2]]().img().convert('RGB')
    if len(sys.argv) > 3: im.save(f'{sys.argv[3]}/{sys.argv[2]}.png')
    else:
        for naam, maat, rond in (('vol-512', 512, 0), ('vol-192', 192, 0), ('rond-512', 512, 1), ('rond-192', 192, 1), ('apple-180', 180, 0), ('tab-48', 48, 1)): vorm(im, maat, rond).save(f'public/icoon-valley/{naam}.png', optimize=True)
