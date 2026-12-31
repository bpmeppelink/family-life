# Maakt de grote plaatjes van Frans uit het aangeleverde plaatje met zijn vijf aanzichten (doorzichtige achtergrond).
# src/images/frans.webp = portret met de tuin erachter; hans/portret-kus.webp = hetzelfde na een bezoek aan Patricia;
# hans/los.webp en hans/los-kus.webp = zonder achtergrond, voor in de spiegel. Het poppetje in sprites.js is met de hand nagetekend.
# Gebruik: python3 scripts/hans.py <plaatje van 1344x756>
import math, os, sys
from PIL import Image, ImageDraw
src = Image.open(sys.argv[1]).convert('RGBA'); assert src.size == (1344, 756)
W, H, K = 366, 429, 1.42
man = src.crop((30, 40, 284, 340)); man.putalpha(man.getchannel('A').point(lambda v: 0 if v < 90 else 255 if v > 200 else v)) # zonder de zachte gloed eromheen

def mess(im): # losse krullen die alle kanten op staan en een lippenstiftkus op de wang
    out = Image.new('RGBA', im.size); hair = ImageDraw.Draw(out)
    for x, y, mx, my, ex, ey, w in [(76, 40, 66, 30, 58, 33, 3), (80, 34, 68, 22, 62, 14, 2.6), (86, 28, 74, 20, 66, 24, 2.4), (92, 24, 84, 10, 76, 9, 3), (102, 20, 98, 6, 90, 3, 2.6), (110, 18, 110, 4, 104, 0, 2.4), (120, 17, 124, 2, 132, 1, 3), (132, 20, 140, 6, 146, 8, 2.6), (140, 24, 154, 12, 162, 15, 3), (146, 32, 160, 24, 166, 30, 2.4), (150, 44, 164, 40, 172, 47, 3), (70, 54, 58, 46, 52, 52, 2.6)]:
        for grow, c in [(1.2, '#1c1210'), (0, '#4c3224'), (-1.5, '#7c563c')]:
            for i in range(41):
                t = i / 40; r = w * (1 - t * .9) + grow
                if r > .4: px, py = (1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * ey + 6; hair.ellipse((px - r, py - r, px + r, py + r), fill=c)
    out.alpha_composite(im); kiss = Image.new('RGBA', (15, 10)); d = ImageDraw.Draw(kiss); c = (236, 32, 96, 225)
    for y, row in enumerate(['...####.####...', '..###########..', '.#############.', '####.......####', '..##.......##..', '.#####...#####.', '..###########..', '...#########...', '.....#####.....']):
        for x, ch in enumerate(row):
            if ch == '#': d.point((x, y), fill=c)
    out.alpha_composite(kiss.resize((21, 14), Image.NEAREST).rotate(18, expand=True, resample=Image.BICUBIC), (84, 96)); return out

def garden(): # tuin bij daglicht, in blokjes van 3
    g = Image.new('RGBA', (122, 143)); d = ImageDraw.Draw(g); R = lambda x, y, w, h, c: d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)
    for i, c in enumerate(['#58b0e8', '#78c4f0', '#a0d8f4', '#c8ecf8']): R(0, i * 20, 122, 20, c)
    for x, y, w in [(6, 14, 24), (12, 10, 12), (88, 24, 28), (94, 20, 12)]: R(x, y, w, 4, '#ffffff')
    for x in range(122): R(x, 62 - round(math.sin(x * .3) * 3 + math.sin(x * .11) * 5), 1, 81, '#3c8c4c')
    for i in range(70): R(i * 29 % 120, 66 + i * 11 % 17, 2, 1, '#5cb060' if i % 2 else '#2e7440')
    R(88, 44, 34, 42, '#2c2830'); R(84, 40, 38, 5, '#4a4450')
    for x in range(91, 122, 5): R(x, 45, 1, 41, '#1c1a22')
    R(0, 84, 122, 59, '#68b844')
    for i in range(60): R(i * 37 % 120, 86 + i * 23 % 56, 3, 1, '#90d85c' if i % 2 else '#4c9c38')
    return g.resize((W, H), Image.NEAREST)

os.makedirs('src/images/hans', exist_ok=True)
for im, card, loose in [(man, 'src/images/frans.webp', 'los'), (mess(man), 'src/images/hans/portret-kus.webp', 'los-kus')]:
    big = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS); c = garden()
    c.alpha_composite(big, ((W - big.width) // 2 + 4, H - big.height + 14), (0, 0)) if big.height <= H + 14 else None
    c.convert('RGB').save(card, quality=90); im.save(f'src/images/hans/{loose}.webp', quality=90)
