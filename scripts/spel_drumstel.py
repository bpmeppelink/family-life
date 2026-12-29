# Drumstel van bovenaf voor het vingerdrummen (vingerdrum.js), uit het eigen plaatje van de gebruiker; merknamen eraf, studiovloer eronder.
# Gebruik: python3 scripts/spel_drumstel.py <plaatje>  ->  src/images/spel/drumstel.webp
import sys
from PIL import ImageFilter
from kunst import *
W, H, Z, X0, Y0 = 264, 176, .222, 4 - 28 * .222, 8 - 52 * .222
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
def merk(vel, vakken, kleur=None): # alleen binnen het vel of bekken, zodat de rand heel blijft
    cx, cy, rx, ry = vel; m0 = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
    for x0, y0, x1, y1 in vakken: m = m0 & (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1); a[m] = kleur or np.median(a[m], 0)
VEL = (218, 222, 225)
merk((466, 250, 72, 58), ((390, 190, 450, 252), (496, 250, 542, 300)), VEL); merk((402, 526, 97, 91), ((350, 424, 420, 460), (380, 594, 450, 630)), VEL); merk((792, 539, 102, 93), ((716, 586, 772, 632),), VEL)
merk((315, 150, 116, 86), ((236, 64, 314, 112),)); merk((857, 140, 93, 74), ((845, 64, 916, 102),))
wit = a.min(2) > 243; dek = Image.fromarray((~wit * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5))
b, h = round(a.shape[1] * Z), round(a.shape[0] * Z); k = np.array(dek, float)[..., None] / 255  # verkleinen zonder dat het wit in de randen trekt
klein = lambda q: np.dstack([np.array(Image.fromarray(q[..., i].astype('float32'), 'F').resize((b, h), Image.BOX)) for i in range(q.shape[2])])
al = klein(k); kl = klein(a * k) / np.maximum(al, .01); vol = al[..., 0] > .45
kl = np.clip((kl - 128) * 1.12 + 132, 0, 255)
d = Doek(W, H, '#000000'); d.planken(0, H, 11, ['#4c2618', '#703c24', '#945434', '#b87048', '#d8945c'], 4, 84)
q = np.hypot((d.xx - 130) / 126, (d.yy - 98) / 84); d.zet(q <= 1, d.trap(.42 + d.ruis(2, 2, 5) * .25 + ((q * 6).astype(int) % 2 == 0) * .22, ['#4c1828', '#7c2438', '#a83840', '#c85848'])); d.zet((q <= 1) & (q > .955), '#e8b868'); d.zet((q <= .8) & (q > .775), '#e8b868')
g = np.zeros((H, W), bool); ox, oy = round(X0), round(Y0); ys, xs = np.nonzero(vol); ys, xs, bron = ys + oy, xs + ox, (ys, xs); ok = (ys >= 0) & (ys < H) & (xs >= 0) & (xs < W); g[ys[ok], xs[ok]] = True
s = np.zeros_like(g); s[5:, 3:] = g[:-5, :-3]; d.a[s] *= .5; d.a[ys[ok], xs[ok]] = kl[bron[0][ok], bron[1][ok]]
r = np.zeros_like(g); r[1:] |= g[:-1]; r[:-1] |= g[1:]; r[:, 1:] |= g[:, :-1]; r[:, :-1] |= g[:, 1:]; d.zet(r & ~g, RAND)
d.bewaar('drumstel')
