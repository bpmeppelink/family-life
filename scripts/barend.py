# Portret van Barend, de baas van de mollen (eindbaas van het grottenstelsel): eigen tekening in de stijl van de andere portretten.
# Gebruik: python3 scripts/barend.py -> src/images/barend.webp
import os, numpy as np
from PIL import Image
from kunst import Doek, RAND, MESSING
VACHT = ['#15101e', '#282036', '#3e3450', '#5a4e70', '#7c6e94', '#a698ba']; ROZE = ['#5a1c30', '#8c3850', '#c06478', '#e890a0', '#ffbcc4', '#ffe4e4']; KLAUW = ['#5c4c44', '#948070', '#ccbca0', '#f0e6cc', '#fffdf0']; STEEN = ['#0c0812', '#1a1226', '#2c2040', '#44325c', '#5e4a78']
d = Doek(183, 238, '#0c0812'); g = np.random.default_rng(7)
for y in range(0, 250, 17):                                   # rotswand
    for x in range(-10, 200, 23): cx, cy = x + (y // 17 % 2) * 11 + g.uniform(-3, 3), y + g.uniform(-2, 2); d.bol(cx, cy, 11 + g.uniform(-1, 2), 8 + g.uniform(-1, 1), STEEN, '#080510', .62 + g.uniform(-.12, .1) - abs(cx - 91) / 420)
for x, y, s in ((22, 60, 1), (164, 88, .8)):                  # lichtgevende zwammen
    d.ovaal(x, y, 24 * s, 20 * s, '#2ca898', .18); d.ovaal(x, y, 16 * s, 13 * s, '#48d8c0', .2); d.rect(x - 2, y, 5, 16 * s, '#a898b8'); d.bol(x, y, 11 * s, 7 * s, ['#0c4c48', '#1c8478', '#40ccb8', '#98fff0', '#ffffff'])
def bont(cx, cy, rx, ry, l=.95):                              # vacht: bol met streepjes haar
    d.bol(cx, cy, rx, ry, VACHT, licht=l)
    for _ in range(int(rx * ry / 5)):
        a, q = g.uniform(0, 6.28), g.uniform(0, 1) ** .5; x, y = cx + np.cos(a) * q * rx * .96, cy + np.sin(a) * q * ry * .96; n = l - np.hypot((x - cx) / rx + .35, (y - cy) / ry + .42) * .72 + g.choice([-.13, .13]); c = VACHT[int(np.clip(n, 0, .99) * 6)]; k = np.sign(x - cx)
        for i in range(3): d.rect(x + k * i * .4, y + i, 1, 1, c)
bont(91, 214, 84, 74, .84); d.bol(91, 226, 44, 46, ['#4c4058', '#7a6c88', '#a294ae', '#c8bccf', '#e4dce8'], None, .86); bont(91, 128, 62, 60, 1.0)
for s in (-1, 1): d.bol(91 + s * 57, 100, 8, 10, VACHT); d.bol(91 + s * 57, 101, 4, 6, ROZE, None)
# kroon
top = 70; pts = [(42, top + 12), (36, 22), (60, 46), (91, 8), (122, 46), (146, 22), (140, top + 12)]; m = d.vlak([(x + (2 if x > 91 else -2), y - 2) for x, y in pts]); d.zet(m, RAND); m = d.vlak(pts); d.zet(m, d.trap(.96 - (d.xx - 40) / 190 - (d.yy - 20) / 210 + .1 * np.sin(d.xx * .25), MESSING))
d.rect(38, top, 106, 17, RAND); yy = (d.yy >= top + 1) & (d.yy < top + 16) & (d.xx >= 39) & (d.xx < 143); d.zet(yy, d.trap(.95 - np.abs(d.yy - top - 5) / 14 - (d.xx - 40) / 260, MESSING))
for x, c in ((57, ['#4c0814', '#a01c30', '#f04858', '#ffd0d0']), (91, ['#082c54', '#1c70b0', '#58c8f0', '#ffffff']), (125, ['#0c3c14', '#289040', '#70dc70', '#f0ffe0'])): d.bol(x, top + 8, 7, 5.5, c)
for x, y in ((36, 22), (91, 8), (146, 22)): d.bol(x, y, 5, 5, MESSING)
# wangen en snuit
for s in (-1, 1): d.bol(91 + s * 22, 156, 27, 21, VACHT, None, 1.12)
d.ovaal(91, 173, 20, 10, RAND); d.ovaal(91, 174, 17, 7, '#6c1c30'); d.ovaal(91, 179, 10, 3, '#d86878')
for x in (79, 92): d.rect(x, 166, 12, 13, RAND); d.rect(x + 1, 167, 10, 11, '#fff8e4'); d.rect(x + 1, 176, 10, 2, '#d8c8a8')
d.bol(91, 148, 23, 16, ROZE, RAND, 1.02); d.ovaal(82, 153, 4, 3, '#5a1c30'); d.ovaal(100, 153, 4, 3, '#5a1c30'); d.ovaal(82, 141, 7, 3, '#fff0f0', .8)
for s in (-1, 1):                                             # snorharen, dikke bril en wenkbrauwen
    for j in range(3):
        for i in range(34): d.rect(91 + s * (36 + i), 156 + j * 7 - i * (.22 - j * .2), 1, 1, '#d8cce0' if i < 24 else '#8c80a0')
    cx = 91 + s * 29; d.ovaal(cx, 116, 25, 23, RAND); d.bol(cx, 116, 24, 22, MESSING, None, 1.05); d.ovaal(cx, 116, 20, 18, RAND); l = 1.02 - np.hypot((d.xx - cx) / 19 + .3, (d.yy - 116) / 17 + .4) * .5; d.zet(d.el(cx, 116, 19, 17), d.trap(l, ['#5c94a8', '#8cc4d4', '#c0e8f0', '#f0ffff']))
    d.ovaal(cx - s * 4, 118, 8, 9, RAND); d.ovaal(cx - s * 4, 118, 6, 7, '#4c2c18'); d.ovaal(cx - s * 4, 118, 4, 5, '#140a10'); d.rect(cx - s * 4 - 4, 112, 4, 4, '#ffffff')
    d.poly([(cx - 19, 108 - s * 5), (cx + 19, 108 + s * -5 + s * 10), (cx + 19, 101 + s * 2), (cx - 19, 101 - s * 2)], VACHT[2]); d.poly([(cx - 17, 100 - s * 3), (cx + 17, 100 + s * 3), (cx + 17, 96 + s * 3), (cx - 17, 96 - s * 3)], RAND)
    for i in range(6): a = -.9 + i * .1; d.rect(cx - 13 + i, 122 - i * 2.4, 2, 2, '#ffffff', .8)
d.rect(83, 113, 16, 5, RAND); d.rect(83, 114, 16, 3, '#e0ac40'); d.rect(83, 114, 16, 1, '#fffbe0')
for s in (-1, 1):                                             # graafklauwen
    cx = 91 + s * 55; bont(cx + s * 8, 226, 26, 26, .8)
    for i in range(4): x = cx - 21 + i * 13; q = [(x, 206), (x + 11, 206), (x + 5 - s * 2, 176 + abs(i - 1.5) * 4)]; d.poly([(q[0][0] - 1, 207), (q[1][0] + 1, 207), (q[2][0], q[2][1] - 2)], RAND); m = d.vlak(q); d.zet(m, d.trap(1 - (d.xx - x) / 13, KLAUW))
    d.bol(cx, 216, 28, 16, ROZE, RAND, .96)
    for i in range(3): d.rect(cx - 13 + i * 13, 205, 1, 12, '#8c3850')
Image.fromarray(np.clip(d.a, 0, 255).astype('uint8')).resize((366, 476), 0).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/images/barend.webp'), quality=92, method=6)
