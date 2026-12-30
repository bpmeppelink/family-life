# Het app-icoon (startscherm van de telefoon). Drie ontwerpen: huis, paar en hart.
# Gebruik: python3 scripts/icoon.py <ontwerp> (schrijft public/icoon/) of met een map erbij voor een los voorbeeld. Alles wat telt staat binnen de cirkel van 80%, want Android snijdt de hoeken zelf rond af.
import sys
from kunst import *
import startdelen as los, startpaar
from startdelen import loof, kroon
LUCHT = ['#1c1f58', '#2c2c74', '#47388c', '#6c4698', '#98549a', '#c86490', '#e87a80', '#f89a70', '#fcbc70', '#fed88c', '#fff0b8']
GRAS = ['#143428', '#1f4c2c', '#34692f', '#568838', '#86a43c', '#c4bc4c', '#f8dc78']
WARM = ['#e07c2c', '#f8a838', '#ffd05c', '#ffec94', '#fffbd8']
def leg(d, q, x, y): # los doek erop, ook over de rand heen
    x, y = round(x), round(y); x0, y0, x1, y1 = max(0, x), max(0, y), min(d.w, x + q.w), min(d.h, y + q.h); s = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x)); k = (q.al[s] / 255)[..., None]; d.a[y0:y1, x0:x1] = d.a[y0:y1, x0:x1] * (1 - k) + q.a[s].clip(0, 255) * k
def lucht(n, zon, r, hz, top=0): # avondlucht met grote zon en een paar wolkenbanken
    d = Doek(n, n, '#000000'); X, Y = d.xx, d.yy; q = np.hypot(X - zon[0], (Y - zon[1]) * 1.1) / n
    d.zet(Y < hz, d.trap(np.clip(1.02 - q * 1.25 + top, 0, 1), LUCHT, .8))
    for i, (cy, dik) in enumerate(((n * .17, 7), (n * .33, 5), (n * .47, 3.5))):
        v = d.ruis(n / 2.6, 6, 31 + i * 7, 3) - ((Y - cy) / dik) ** 2 * .16; m = (v > .56) & (Y < hz); onder = np.roll(v, -2, 0) < .56; d.zet(m, d.trap(.35 + onder * .5 - q * .3 + i * .12, ['#7c4c98', '#c86490', '#f48c80', '#ffbc84', '#ffe6ac'], .6))
    g = np.random.default_rng(3)
    for _ in range(16): x, y = int(g.integers(0, n)), int(g.integers(0, n * .22)); d.rect(x, y, 1, 1, '#ffffff', .8)
    d.bol(*zon, r, r, ['#ffd870', '#ffeca0', '#fffbe0', '#ffffff'], None, 1.35); return d
def raam(d, x, y, w, h, v=(2, 2)):
    d.rect(x - 3, y - 3, w + 6, h + 6, '#30101c'); d.rect(x - 2, y - 2, w + 4, h + 4, '#fff0d8'); d.rect(x - 2, y + h + 1, w + 4, 1, '#c89c90'); m = (d.xx >= x) & (d.xx < x + w) & (d.yy >= y) & (d.yy < y + h); d.zet(m, d.trap(1.05 - np.hypot(d.xx - x - w / 2, d.yy - y - h / 2) / w * .8, WARM))
    for i in range(1, v[0]): d.rect(x + w * i / v[0] - .5, y, 1, h, '#fff0d8')
    for i in range(1, v[1]): d.rect(x, y + h * i / v[1] - .5, w, 1, '#fff0d8')
def huis():
    n = 128; hz = 88; d = lucht(n, (24, 62), 13, hz); X, Y = d.xx, d.yy
    d.zet(Y >= hz - 4 - d.ruis(12, 200, 5) * 5, '#744468'); d.zet(Y >= hz - 1, d.trap(.62 - np.hypot((X - 24) / 190, (Y - hz) / 60) * .9 + (d.ruis(4, 2, 9) - .5) * .5, GRAS, .7))
    cx, L, R, B, G = 66, 31, 101, 107, 62 # gevel
    d.zet(d.el(cx + 4, B, 47, 5), '#143428', .7)
    d.rect(85, 22, 13, 30, '#30101c'); m = (X >= 86) & (X < 97) & (Y >= 23) & (Y < 52); d.zet(m, d.trap(np.interp(X, [86, 88, 96], [1, .7, .2]) - ((Y % 4 == 3) | ((X + (Y // 4 % 2) * 3) % 6 < 1)) * .25, ['#501c2c', '#8c3434', '#c45840', '#f49458'])); d.rect(83, 20, 17, 4, '#30101c'); d.rect(84, 21, 15, 2, '#f8d8b0')
    for x, y, r in ((94, 14, 3.6), (99, 8, 4.4)): d.ovaal(x, y, r, r, '#e8b8d0', .8); d.ovaal(x - 1, y - 1, r * .6, r * .6, '#fff0f0', .9)
    d.rect(L - 1, G - 6, R - L + 2, B - G + 6, '#30101c'); m = (X >= L) & (X < R) & (Y >= G - 6) & (Y < B); j = (Y // 4).astype(int); x2 = X + (j % 2) * 4; r = np.random.default_rng(3).random((60, 60))[j % 60, (x2 // 8).astype(int) % 60]
    d.zet(m, d.trap(.78 - (X - L) / 170 + (r - .5) * .32 - ((Y % 4 == 3) | (x2 % 8 == 7)) * .2 - (Y < G + 4) * .3, ['#5c1c30', '#8c2c38', '#bc4838', '#e06c44', '#f89c5c', '#ffcc88'], .5))
    top = 20; d.poly([(cx, top - 5), (L - 14, G + 6), (R + 13, G + 6)], '#30101c'); k = d.vlak([(cx, top), (L - 9, G + 1), (R + 8, G + 1)]); f = ((X - cx + 300) % 6).astype(int); e = (Y - np.array([0, 1, 2, 2, 1, 0])[f] - top + 60) % 7
    d.zet(k, d.trap(.74 - (X - L) / 230 + np.array([-.22, .08, .24, .1, -.06, -.2])[f] - (e < 1) * .5 - (e == 1) * .15 + (e > 5) * .14, ['#702018', '#a83418', '#dc5c1c', '#f88c30', '#ffb850', '#ffe08c'], .35))
    for s in (-1, 1): d.lijn(cx, top - 2, cx + s * 45, G + 2, '#30101c', 6); d.lijn(cx + 1, top - 2, cx + 1 + s * 44, G + 1, '#fff4dc' if s < 0 else '#e0b898', 3)
    d.rect(L - 12, G + 1, R - L + 24, 5, '#30101c'); d.rect(L - 11, G + 2, R - L + 22, 3, '#fff4dc'); d.rect(L - 11, G + 4, R - L + 22, 1, '#c89c90')
    raam(d, cx - 6, 42, 13, 12); raam(d, 37, 74, 11, 15); raam(d, 85, 74, 11, 15)
    x, w, y = 54, 25, 70; d.gloed(cx, 92, 34, '#80441c', .55, 5); d.rect(x - 3, y - 3, w + 6, B - y + 3, '#30101c'); d.rect(x - 2, y - 2, w + 4, B - y + 2, '#fff0d8'); d.rect(x, y, w, B - y, '#123c3c'); d.zet((X >= x + 1) & (X < x + w - 1) & (Y >= y + 1) & (Y < y + 7), d.trap(.9 - (X - x) / w * .3, WARM))
    for a in (x + 1, x + 13): d.rect(a, y + 9, 11, B - y - 9, '#2c7864'); d.rect(a, y + 9, 1, B - y - 9, '#74bc9c'); d.rect(a, y + 9, 11, 1, '#74bc9c'); m = (X >= a + 2) & (X < a + 9) & (Y >= y + 12) & (Y < y + 24); d.zet(m, d.trap(1 - (Y - y - 12) / 22, WARM)); d.rect(a + 2, y + 27, 7, 7, '#174c44')
    d.rect(x + 10, y + 24, 1, 4, '#ffe080'); d.rect(x + 14, y + 24, 1, 4, '#ffe080')
    pad = (Y >= B) & (np.abs(X - cx - (Y - B) * -.2) < 15 + (Y - B) * .7); d.zet(pad, d.trap(.75 - (Y - B) / 60 - ((Y % 5 == 0) | ((X + (Y // 5 % 2) * 5) % 10 < 1)) * .25, ['#6c3c40', '#a87048', '#e0a860', '#fcdc94'])); d.rect(x - 4, B, w + 8, 2, '#fff0d0')
    for x, y, w, h, z, bl in ((16, 90, 34, 27, 3, ['#f8788c', '#ffc0b8']), (84, 90, 34, 27, 4, ['#ffffff', '#ffe080']), (-8, 100, 38, 34, 5, ['#c0a8f8', '#f0e0ff']), (100, 100, 38, 34, 6, ['#ffb040', '#ffe080'])): leg(d, loof(w, h, kroon(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 7, z, .46), z, bloei=bl, bl=.2, licht=.3), x, y)
    return d
def paar():
    n = 128; hz = 72; zon = (66, 52); d = lucht(n, zon, 33, hz, .1); X, Y = d.xx, d.yy
    d.zet((Y >= hz - 3 - d.ruis(10, 200, 8) * 5) & (Y < hz), '#6c3c68')
    d.zet(Y >= hz, d.trap(1.05 - np.abs(X - zon[0]) / 62 + (d.ruis(12, 1, 5) - .5) * .5, ['#50408c', '#94589c', '#e07c88', '#fcac78', '#ffdc90', '#fffbdc'], .8))
    m = Y >= 96 + np.sin(X / 13) * 1.5; d.zet(m, d.trap(.5 - np.abs(X - 64) / 150 + (d.ruis(3, 2, 9) - .5) * .7, GRAS, .7))
    q = startpaar.rug().klein(172, 80, None); q = startpaar.gloed(q, 1.1); s = q.w / 108; leg(d, q, 64 - 53.4 * s, 117 - 75 * s)
    for x, y, z, bl in ((-10, 100, 3, ['#f8788c', '#ffc0b8']), (22, 112, 7, ['#ffb040', '#ffe080']), (66, 112, 9, ['#ffffff', '#fff0b0']), (98, 100, 4, ['#c0a8f8', '#f0e0ff'])): leg(d, loof(42, 32, kroon(21, 16, 19, 13, 7, z, .46), z, bloei=bl, bl=.2, licht=.2), x, y)
    return d
def hart():
    n = 156; d = Doek(n, n, '#000000'); X, Y = d.xx, d.yy; c = (78, 80); h = np.arctan2(Y - c[1], X - c[0]); r = np.hypot(X - c[0], Y - c[1]) / n
    d.zet(Y >= 0, d.trap(1.12 - r * 1.25 + (np.sin(h * 14 + .5) > 0) * .1, LUCHT[2:], .7))
    im = np.array(Image.open('src/images/start/hart.webp').convert('RGBA')).astype(float); q = Doek(im.shape[1], im.shape[0]); q.a, q.al = im[..., :3], im[..., 3]; leg(d, q, 78 - 65.5, 82 - 66); return d
def vorm(im, maat, rond): # scherp vergroten; rond = zelf afgeronde hoeken, voor plekken die dat niet zelf doen
    g = im.resize((im.width * 12,) * 2, 0).resize((maat,) * 2, Image.BOX).convert('RGBA')
    if rond: m = Image.new('L', (maat * 4,) * 2); ImageDraw.Draw(m).rounded_rectangle([0, 0, maat * 4 - 1, maat * 4 - 1], maat * .9, fill=255); g.putalpha(m.resize((maat,) * 2, Image.LANCZOS))
    return g if rond else g.convert('RGB')
if __name__ == '__main__': # een ontwerp: alle bestanden voor het spel; met een map erbij: alleen een voorbeeld
    im = globals()[sys.argv[1]]().img().convert('RGB')
    if len(sys.argv) > 2: im.save(f'{sys.argv[2]}/{sys.argv[1]}.png')
    else:
        for naam, maat, rond in (('vol-512', 512, 0), ('vol-192', 192, 0), ('rond-512', 512, 1), ('rond-192', 192, 1), ('apple-180', 180, 0), ('tab-48', 48, 1)): vorm(im, maat, rond).save(f'public/icoon/{naam}.png', optimize=True)
