# Maakt van het etiket en het flesje (scripts/etiket.mjs) de pixelplaatjes voor in het spel. Het glas bier ernaast is scripts/eten/glas.png.
import sys; sys.path.insert(0, 'scripts/eten')
from PIL import Image
from pixel import pixel
UIT = 'src/images/eten/'; f = Image.open('/tmp/fles.png').convert('RGBA'); f = f.crop(f.getbbox()); e = Image.open('/tmp/etiket.png').convert('RGBA'); e = e.crop(e.getbbox())
glas = Image.open('scripts/eten/glas.png').convert('RGBA') # 53 x 66
def doos(im, h, ss): return im.resize((round(im.width * h / im.height) * ss, h * ss), Image.LANCZOS)
def uit(im, n): im.save(UIT + n + '.webp', lossless=True, quality=100, method=6)
q, _ = pixel(doos(e, 270, 4), 4, 64, True, .35); uit(q, 'g-etiket')
q, _ = pixel(doos(f, 112, 6), 6, 40, True, .3); v = Image.new('RGBA', (q.width + glas.width + 3, q.height)); v.paste(q, (0, 0)); v.paste(glas, (q.width + 3, q.height - glas.height)); uit(v, 'g-schuurbier')
q, _ = pixel(doos(f, 36, 12), 12, 24, True, .2, sat=1.25); g = glas.resize((glas.width * 9, glas.height * 9), 0); g, _ = pixel(doos(g, 20, 10), 10, 16, True, .2); v = Image.new('RGBA', (max(38, q.width + g.width - 1), 38)); v.paste(q, (0, 0)); v.paste(g, (q.width - 1, 38 - g.height), g); uit(v, 'k-schuurbier'); print(v.size)
