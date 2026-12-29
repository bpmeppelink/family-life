# Het openingsscherm ("Tik om te beginnen"): een glanzend hart in een gouden lijst met het huis erin, en een houten bordje.
# Gebruik: python3 scripts/hart.py
from kunst import *
import startdelen as los
W, H, T = 132, 124, 9; d = Doek(W, H + T); X, Y = d.xx, d.yy - T; # T = ruimte boven de bollen van het hart
cx, cy = 65.5, 52
def hart(s): # s = maat; binnen het hart is de waarde kleiner dan 0
    x, y = (X - cx) / (47 * s), -(Y - cy - 3) / (45 * s) + .12; return (x * x + y * y - 1) ** 3 - x * x * y ** 3 * 1.25
buiten, goud, groef, rood = hart(1.13) < 0, hart(1.09) < 0, hart(.985) < 0, hart(.95) < 0
d.zet(np.roll(buiten, 4, 0), '#1c0c20'); d.zet(buiten, '#2c1014')
hoek = np.arctan2(Y - cy, X - cx); licht = .55 - ((X - cx) * .5 + (Y - cy) * .8) / 78
d.zet(goud, d.trap(licht + .1 * np.sin(hoek * 9), MESSING, .5)); g2 = goud & ~(hart(1.05) < 0); d.zet(g2, d.trap(licht + .28, MESSING, .4)); d.zet(groef, '#5c1018')
R = ['#5c0c28', '#8c1434', '#bc2040', '#e03850', '#f86070', '#ff98a0', '#ffd8d4']
d.zet(rood, d.trap(.98 - np.hypot((X - cx + 20) / 72, (Y - cy + 24) / 70) * .78, R, .7))
for a, b, rx, ry, h in ((36, 27, 13, 6.5, -.6), (97, 19, 9, 3.6, .45)): # glans op beide bollen
    u, v = (X - a) * math.cos(h) + (Y - b) * math.sin(h), -(X - a) * math.sin(h) + (Y - b) * math.cos(h); q = (u / rx) ** 2 + (v / ry) ** 2; d.zet((q < 1) & rood, '#ffb8b8' if a < 50 else '#f88890'); d.zet((q < .45) & rood, '#fff4f0' if a < 50 else '#ffc0c0')
d.zet(rood & ~(np.roll(rood, -3, 0)) , '#ff98a0', .5) # weerkaatsing van de gouden rand onderin
# het huis
h0, d, rood = d, Doek(W, H), rood[T:]; X, Y = d.xx, d.yy
B, D0 = 84, 40; hx0, hx1 = 45, 86
d.zet(d.el(65.5, B + 1, 27, 4) & rood, '#6c1028', .7)
d.rect(74, 30, 7, 16, '#3c1418'); d.zet((X >= 75) & (X < 80) & (Y >= 31) & (Y < 46), d.trap(.8 - (X - 75) * .14 - (Y % 3 == 0) * .3, ['#6c241c', '#a8442c', '#d8744c', '#f8b080'])); d.rect(73, 28, 9, 3, '#3c1418'); d.rect(74, 28, 7, 2, '#f0d0a8')
for i, (x, y, r) in enumerate(((79, 23, 3.4), (83, 17, 4.2), (81, 10, 3.4))): d.zet(d.el(x, y, r, r) & rood, '#ffe8e0', .75); d.zet(d.el(x - .8, y - .8, r * .6, r * .6) & rood, '#ffffff', .85)
d.rect(hx0 - 1, 55, 43, B - 54, '#2c1014'); m = (X >= hx0) & (X < hx1) & (Y >= 55) & (Y < B); j = (Y // 3).astype(int); x2 = X + (j % 2) * 3; vg = (Y % 3 == 2) | (x2 % 6 == 5); r = np.random.default_rng(3).random((60, 60))[j % 60, (x2 // 6).astype(int) % 60]
d.zet(m, d.trap(.7 - (X - hx0) / 90 + (r - .5) * .3 - vg * .2 - (Y < 59) * .3, ['#7c2c28', '#a8442c', '#d06c40', '#f09c60', '#ffcc90'], .5))
kap = [(65.5, 31), (39, 57), (92, 57)]; d.poly([(65.5, 28), (35, 59), (96, 59)], '#2c1014'); k = d.vlak(kap); u = X - 65.5 + 100; v = Y - np.array([0, 1, 1, 0])[(u % 4).astype(int)]; f = u % 4; e = v % 5
d.zet(k, d.trap(.74 - (X - 40) / 150 + np.array([-.2, .22, .06, -.12])[f.astype(int)] - (e < 1) * .4 + (e > 3.9) * .12, ['#7c2414', '#b04018', '#e06c20', '#fc9c38', '#ffcc70', '#fff0b0'], .4))
for s in (-1, 1): d.lijn(65.5, 29, 65.5 + s * 28, 57, '#5c1c14', 4); d.lijn(65.5, 29, 65.5 + s * 28, 57, '#fff0d0' if s < 0 else '#d8b090', 2)
d.rect(37, 57, 57, 3, '#fff0d0'); d.rect(37, 59, 57, 1, '#c89c80'); d.rect(37, 60, 57, 1, '#5c1c14')
L = ['#e89038', '#fcc050', '#ffe480', '#fffbd0']
def raam(x, y, w, h): d.rect(x - 2, y - 2, w + 4, h + 4, '#2c1014'); d.rect(x - 1, y - 1, w + 2, h + 2, '#fff4dc'); n = (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h); d.zet(n, d.trap(1 - np.hypot(X - x - w / 2, Y - y - h / 2) / w * .9, L)); d.rect(x + w // 2, y, 1, h, '#fff4dc'); d.rect(x, y + h // 2, w, 1, '#fff4dc')
raam(48, 65, 9, 10); raam(75, 65, 9, 10); raam(62, 44, 8, 8)
d.rect(59, 64, 14, B - 64, '#2c1014'); d.rect(60, 65, 12, B - 65, '#fff4dc'); d.rect(61, 66, 10, B - 66, '#1c5c4c'); d.rect(61, 66, 10, 1, '#58a888'); d.rect(61, 66, 1, 18, '#3c8470'); n = (X >= 63) & (X < 69) & (Y >= 68) & (Y < 75); d.zet(n, d.trap(.9 - (Y - 68) / 16, L)); d.rect(63, 77, 6, 5, '#143c34'); d.rect(64, 78, 5, 4, '#2c7864'); d.rect(69, 76, 1, 2, '#ffe080')
for x, z in ((43, 1), (54, 2), (78, 3), (89, 4)): # struikjes met bloemen
    g = np.random.default_rng(z); d.bol(x, B - 2, 5, 4.4, ['#14402c', '#247038', '#48a044', '#90d060'], '#0c2418')
    for i in range(5): d.rect(int(x + g.integers(-4, 4)), int(B - 2 + g.integers(-4, 2)), 2, 2, ['#fff4f0', '#ffb0c0', '#ffe080'][i % 3])
for a, b, r in ((14, 22, 5), (118, 38, 4), (22, 84, 3), (104, 96, 4)): d.rect(a - r, b, r * 2 + 1, 1, '#fff0b0'); d.rect(a, b - r, 1, r * 2 + 1, '#fff0b0'); d.rect(a - 1, b - 1, 3, 3, '#ffffff')
h0.op(d, 0, T); d = h0; d.img().save('src/images/start/hart.webp', lossless=True); los.bord(212, 44, True).img().save('src/images/start/tik.webp', lossless=True)
d.img().resize((W * 6, (H + T) * 6), 0).save('/tmp/hart.png')
