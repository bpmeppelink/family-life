# Tekent de lagen met het kapotte kerkdak over src/images/kerk/kerk.webp (dak0 t/m dak4 en zon).
# Gebruik: python3 scripts/kerk-dak.py <aangeleverd plaatje van 1280x800>
# Een beeldpunt van het plaatje is 4 bij 4, dus alles wordt op 320x200 getekend.
import sys, random
from PIL import Image, ImageDraw
SRC = Image.open(sys.argv[1]).convert('RGB'); OUT = 'src/images/kerk/'
SRC.resize((960, 600), Image.LANCZOS).save(OUT + 'kerk.webp', quality=86)
B = SRC.resize((320, 200), Image.BOX); W, H = 320, 200
q = lambda pts: [(x / 4, y / 4) for x, y in pts]
def mask(pts):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(q(pts), fill=255); return m.load()
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def tile(x, y): # hoort dit punt bij het oranje dak, en niet bij de boom ervoor?
    r, g, b = B.getpixel((x, y)); return r > g * 1.25 and x < 262
NAVE = [(600, 366), (1048, 284), (1048, 482), (520, 482)]; nave = mask(NAVE)
TOWER = [(488, 188), (590, 150), (522, 248), (414, 282)]; tower = mask(TOWER)
shade = lambda x, y: 0.5 if sum(B.getpixel((x, y))) < 235 else 1
class Lay:
    def __init__(s): s.im = Image.new('RGBA', (W, H)); s.p = s.im.load()
    def put(s, x, y, c, k=1):
        if 0 <= x < W and 0 <= y < H: s.p[x, y] = tuple(int(v * k) for v in hexc(c)) + (255,)
    def line(s, a, b, c, w=1):
        n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1]), 1))
        for i in range(n + 1):
            for d in range(w): s.put(round(a[0] + (b[0] - a[0]) * i / n) + d, round(a[1] + (b[1] - a[1]) * i / n), c)
    def save(s, n): s.im.resize((960, 600), Image.NEAREST).save(OUT + n + '.webp', lossless=True)
def slope(x): return 91.5 - (x - 150) * 0.183   # nok van het schip
def tarp(l, pts, edge=True): # blauw zeil met plooien en touwen
    m = mask(pts); r = random.Random(4)
    for y in range(H):
        for x in range(W):
            if not m[x, y]: continue
            rim = edge and not (m[x - 1, y] and m[x + 1, y] and m[x, y - 1] and m[x, y + 1]); f = (x * 2 + y) % 17
            l.put(x, y, '#183c74' if rim else '#7cb4ec' if f < 2 else '#2c68b0' if f > 13 else '#3c80cc' if (x + y) % 2 or f > 5 else '#4890dc', shade(x, y) if y > 85 else 1)
def rafters(l, x, y, new): # wat je door een gat ziet: donker, met balken
    d = (x + (y - 90) // 2) % 11; h = (y - round(slope(x))) % 9
    a, b, c = ('#e8b468', '#b87c3c', '#d09850') if new else ('#7c5438', '#4c3024', '#5c3c2c')
    l.put(x, y, a if d == 0 else b if d == 1 else c if h == 0 and new else '#2c1a1c' if (x + y) % 2 else '#22141a', 0.72 if shade(x, y) < 1 else 1)
def ladder(l):
    for x in (152, 158): l.line((x + 4, 150), (x + 9, 117), '#5c3420'); l.line((x + 5, 150), (x + 10, 117), '#c89050')
    for i in range(8): l.line((158 + i * 0.6, 147 - i * 4), (163 + i * 0.6, 147 - i * 4), '#e0b070')
def novane(l): # de windvaan is eraf voor reparatie: lucht van ernaast eroverheen
    for x in range(130, 140):
        for y in range(15, int(46 - (x - 122) * 0.373)):
            if not tower[x, y]: l.p[x, y] = B.getpixel((126 + x % 2, y)) + (255,)
def towertarp(l):
    tarp(l, [(482, 190), (600, 146), (528, 262), (404, 296)]); novane(l)
    for a, b in [((103, 73), (106, 84)), ((117, 70), (118, 82)), ((131, 65), (134, 78))]: l.line(a, b, '#f0e4c0')
def nolead(l):
    for i in range(0, 27):
        x = 149 - i * 0.79; y = 91 + i
        for d in range(-1, 3): l.put(round(x) + d, round(y), '#2c1a1c' if d < 1 else '#c89050' if i % 5 else '#8c5c34')

r = random.Random(9)
# 0: gaten in het oude dak, mos en een zeil
l = Lay(); ragged = {(i, j): r.random() * 0.75 for i in range(100) for j in range(60)}; HOLES = [(182, 103, 14, 9), (212, 95, 11, 8), (165, 113, 8, 5)]
for y in range(70, 121):
    for x in range(128, 262):
        if not nave[x, y] or not tile(x, y): continue
        v = min(((x - a) / c) ** 2 + ((y - b) / d) ** 2 for a, b, c, d in HOLES) + ragged[(x + y // 3) // 4, y // 3] + r.random() * 0.1
        if v < 1: rafters(l, x, y, False)
        elif v < 1.3: l.put(x, y, '#5c2010')
        elif (x * 7 + y * 13 + (x // 5) * (y // 4)) % 23 < 4: l.put(x, y, '#7c7c34' if (x + y) % 2 else '#94441c', shade(x, y))
tarp(l, [(900, 312), (1000, 296), (985, 400), (930, 420), (880, 396)]); nolead(l); towertarp(l); ladder(l)
for x, y in [(170, 158), (176, 161), (181, 157), (188, 162), (165, 162)]: l.put(x, y, '#e06820'); l.put(x + 1, y, '#a83c14'); l.put(x, y + 1, '#5c2010')
l.save('dak0')
# 1: nieuwe balken, nog zonder pannen
l = Lay()
for y in range(70, 121):
    for x in range(128, 262):
        if nave[x, y] and tile(x, y): rafters(l, x, y, True)
tarp(l, [(860, 318), (1010, 292), (1000, 440), (850, 452)]); nolead(l); towertarp(l); ladder(l)
for k in range(4): # stapel nieuwe dakpannen in het gras
    for i in range(14 - k * 2): l.put(176 + k + i, 163 - k * 2, '#f08030' if i % 3 else '#a83c14'); l.put(176 + k + i, 164 - k * 2, '#a83c14')
l.save('dak1')
# 2: pannen erop, lood nog niet
l = Lay(); nolead(l); towertarp(l); ladder(l); l.save('dak2')
# 3: lood ligt, de klok hangt los: het galmgat is dicht met planken
l = Lay(); towertarp(l)
for y in range(72, 83):
    for x in range(112, 121): l.put(x, y, '#e0b070' if (y - 72) % 4 == 0 else '#5c3420' if (y - 72) % 4 == 3 else '#b88048')
l.line((112, 82), (120, 72), '#7c4c2c'); l.save('dak3')
# 4: klok hangt, alleen het torendak nog
l = Lay()
for y in range(H):
    for x in range(W):
        if tower[x, y]: rafters(l, x, y - 3, True)
tarp(l, [(545, 166), (600, 146), (528, 262), (480, 270)]); novane(l); l.save('dak4')
# zonnepanelen op het schip
l = Lay()
for c in range(6):
    for w in range(2):
        for i in range(15):
            for j in range(11):
                x = 164 + c * 16 - w * 4 + i - j // 3; y = round(slope(x)) + 5 + w * 13 + j
                if y > 119 or x > 258 or not tile(x, y): continue
                e = i in (0, 14) or j in (0, 10); l.put(x, y, '#a8b8cc' if e else '#34509c' if i % 5 == 0 or j == 5 else '#4870c0' if i + j in (8, 9) else '#1c2c60', shade(x, y) if not e else (1 + shade(x, y)) / 2)
l.save('zon')
