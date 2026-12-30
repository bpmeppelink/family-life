# Tekent de sterren die na een spelletje in beeld komen (ster.js): een draaiende gouden ster en het lege kuiltje, in drie maten.
# Gebruik: python3 scripts/spel_ster.py  ->  src/images/spel/ster.webp  (rij per maat: 8 standen van een halve draai, dan het kuiltje donker en in hout)
import math
import numpy as np
from PIL import Image
from kunst import hx, BAYER
GOUD = ['#4c1c08', '#8c4008', '#c46c0c', '#ec9c18', '#fcc830', '#ffe868', '#fff8b8', '#ffffff']
KUIL = ['#1c1018', '#30202a', '#46323c', '#5e4850', '#7c646a', '#a08a8c']
KUILHOUT = ['#8a4c22', '#a8642e', '#c07c3e', '#d49454', '#e8b070', '#fff0c8']  # kuiltje op licht hout of papier
RAND = '#2a0f0a'; N = 8; MATEN = [52, 34, 16]; Q = 4  # Q = zo vaak fijner rekenen, daarna middelen
def afstand(x, y): # afstand tot de rand van een ster met ronde punten; binnen is negatief, straal 1
    R, r, rond = .86, .47, .12; a = np.arctan2(x, -y) % (2 * np.pi / 5); a = np.minimum(a, 2 * np.pi / 5 - a); d = np.hypot(x, y); px, py = d * np.sin(a), d * np.cos(a)
    bx, by = r * math.sin(math.pi / 5), r * math.cos(math.pi / 5); ex, ey = bx, by - R; t = np.clip((px * ex + (py - R) * ey) / (ex * ex + ey * ey), 0, 1)
    s = np.where(ex * (py - R) - ey * px > 0, 1, -1); return s * np.hypot(px - ex * t, py - R - ey * t) - rond
def hoogte(x, y): # schuine rand, een richel en daarbinnen een bol geslepen vlak
    d = -afstand(x, y); a = np.arctan2(x, -y) % (2 * np.pi / 5); a = np.minimum(a, 2 * np.pi / 5 - a); r = np.hypot(x, y)
    return np.minimum(d, .13) * 1.15 - np.clip(d - .15, 0, .05) * .9 + np.clip(d - .2, 0, 1) * .8 + np.minimum(d, .1) * 0 - r * a * .05
def ster(maat, hoek, kuil=False):
    n = maat * Q; yy, xx = np.mgrid[0:n, 0:n]; s = maat / 2 - 1.5; x = ((xx + .5) / Q - maat / 2) / s; y = ((yy + .5) / Q - maat / 2) / s * 1.0 - .04
    c, z = math.cos(hoek), math.sin(hoek); c = math.copysign(max(abs(c), .05), c); dik = .13; e = 2e-3
    v = np.zeros((n, n)); m = np.zeros((n, n), bool)
    for k in np.linspace(-dik, dik, 13): # de zijkant
        q = afstand((x - k * z) / c, y) < 0; m |= q; v[q] = .2 + .22 * (np.sin(y * 9 + 1) * .5 + .5)[q]
    voor = dik * (1 if c > 0 else -1); X = (x - voor * z) / c; q = afstand(X, y) < 0; u = X * (1 if c > 0 else -1); kant = 1 if c > 0 else -1
    gx = (hoogte(X + e, y) - hoogte(X - e, y)) / 2 / e; gy = (hoogte(X, y + e) - hoogte(X, y - e)) / 2 / e
    nx, ny, nz = -gx, -gy, np.ones_like(gx); l = np.sqrt(nx ** 2 + ny ** 2 + 1); nx, ny, nz = nx / l, ny / l, nz / l
    nx, nz = nx * abs(c) + nz * z * kant, nz * abs(c) - nx * z * kant
    L = np.array([-.5, -.66, .56]); li = nx * L[0] + ny * L[1] + nz * L[2]
    if kuil: li = -nx * .5 - ny * -.7 * -1 + nz * .3; v[q] = np.clip(.3 - (nx * L[0] + ny * L[1])[q] * .55 - (afstand(X, y)[q] < -.16) * .08, 0, 1); m = q
    else: v[q] = np.clip((.53 if maat > 20 else .62) + (li[q] - .5) * .62 + np.clip(li[q] - .86, 0, 1) * 1.6 - y[q] * .1, 0, 1); m |= q
    f = lambda a: a.reshape(maat, Q, maat, Q).mean((1, 3)); dek = f(m.astype(float)); w = f(v * m) / np.maximum(dek, 1e-6); vol = dek >= .5
    cols = np.array([hx(k) for k in (KUILHOUT if kuil == 2 else KUIL if kuil else GOUD)]); b = np.tile(BAYER, (maat // 4 + 1,) * 2)[:maat, :maat]; d = .55 if maat > 20 else .25
    out = np.zeros((maat, maat, 4), np.uint8); out[..., :3] = cols[np.clip(np.floor(w * (len(cols) - 1) + b * d + .5 - d / 2), 0, len(cols) - 1).astype(int)]; out[..., 3] = vol * 255
    r = np.zeros_like(vol); r[1:] |= vol[:-1]; r[:-1] |= vol[1:]; r[:, 1:] |= vol[:, :-1]; r[:, :-1] |= vol[:, 1:]; r &= ~vol; out[r] = [*hx('#7c4420' if kuil == 2 else RAND).astype(int), 255]
    return out
vel = Image.new('RGBA', (MATEN[0] * (N + 2), sum(MATEN))); Y = 0
for maat in MATEN:
    for i in range(N + 2): vel.paste(Image.fromarray(ster(maat, 0 if i >= N else i * math.pi / N, max(0, i - N + 1))), (i * maat, Y))
    Y += maat
vel.save('src/images/spel/ster.webp', lossless=True, quality=100, method=6)
if __import__('sys').argv[1:]: g = Image.new('RGBA', vel.size, '#a05c2c'); g.alpha_composite(vel); g.resize((vel.width * 4, vel.height * 4), 0).save('/tmp/vel.png')
