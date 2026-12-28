# Tekent het decor voor het zeilspel (dramagames.js): het torendak van de kerk van Ezinge van dichtbij, in de storm.
# Vorm en kleuren volgen het aangeleverde plaatje van de kerk: zadeldak, stenen randen met een schoorsteentje, rechts de lichte gevel.
# Gebruik: python3 scripts/zeil.py   ->  src/images/spel/zeil.webp (264x176) en wolken.webp (528x70, loopt rond)
import math
import numpy as np
from PIL import Image
W, H = 264, 176; rng = np.random.default_rng(7); yy, xx = np.mgrid[0:H, 0:W].astype(float)
hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
def noise(w, h, sx, sy, seed, wrap=False, octaves=4):
    r = np.random.default_rng(seed); out = np.zeros((h, w)); amp = 1; tot = 0
    for o in range(octaves):
        nx, ny = max(2, round(w / sx * 2 ** o)), max(2, round(h / sy * 2 ** o)) + 2; g = r.random((ny, nx + 1)); g[:, -1] = g[:, 0] if wrap else g[:, -1]
        X = np.arange(w) / w * nx; Y = np.arange(h) / h * (ny - 1.01); xi, yi = X.astype(int), Y.astype(int); fx, fy = X - xi, Y - yi; fx = fx * fx * (3 - 2 * fx); fy = (fy * fy * (3 - 2 * fy))[:, None]
        out += amp * ((g[yi][:, xi] * (1 - fx) + g[yi][:, xi + 1] * fx) * (1 - fy) + (g[yi + 1][:, xi] * (1 - fx) + g[yi + 1][:, xi + 1] * fx) * fy); tot += amp; amp *= .5
    return out / tot
def ramp(v, cols): # getrapt met een raster, zoals in de aangeleverde plaatjes
    h, w = v.shape; d = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]; i = np.clip(np.floor(v * (len(cols) - 1) + d * .8 + .1), 0, len(cols) - 1).astype(int); return np.array([hx(c) for c in cols])[i]
def poly(pts):
    m = np.ones((H, W), bool); n = len(pts); s = np.zeros((H, W, n))
    for i, (a, b) in enumerate(pts): c, d = pts[(i + 1) % n]; s[..., i] = (c - a) * (yy - b) - (d - b) * (xx - a)
    return (s >= 0).all(2)

# lucht
n = noise(W, H, 90, 34, 3); a = ramp(np.clip(yy / 150 * .55 + (n - .42) * 1.25, 0, 1), ['#0c1024', '#121a36', '#1c2848', '#2a3a5c', '#3c5070', '#566c86', '#7488a0'])
# het dorp ver beneden
hor = 118; land = yy >= hor; a[land] = ramp(np.clip((yy - hor) / 60 * .5 + noise(W, H, 40, 6, 9) * .45, 0, 1), ['#0e1c24', '#142a2c', '#1c3a34', '#284a3c'])[land]
tree = yy >= hor - 3 - 5 * noise(W, H, 9, 200, 12)[0][None, :]; a[tree & ~land] = hx('#0c1620')
def rect(x, y, w, h, c): a[max(0, y):y + h, max(0, x):x + w] = hx(c)
for x, w, y in [(2, 9, 112), (15, 11, 114), (30, 8, 113), (44, 10, 115), (6, 12, 126), (24, 10, 128), (236, 10, 112), (250, 12, 114)]:
    for k in range(5): rect(x + k // 1, y - k, w - 2 * k, 1, '#3c2430' if k else '#2c1a26') if w - 2 * k > 0 else None
    rect(x + 1, y + 1, w - 2, 6, '#1c1826'); rect(x + 3, y + 3, 2, 2, '#f8c850'); rect(x + w - 4, y + 3, 1, 2, '#e09838')
rect(20, 100, 5, 14, '#1a1826'); [rect(22 + d, 101 + d // 2, 1, 1, '#58607c') for d in range(-9, 10)]; [rect(22 + d // 2, 101 - d, 1, 1, '#58607c') for d in range(-9, 10)]

# muren
def brick(m, light, seed):
    row = np.floor(yy / 4); off = (row % 2) * 4; bx = np.floor((xx + off) / 8); k = np.random.default_rng(seed).random((60, 60))[row.astype(int), bx.astype(int)]
    v = np.clip(.18 + k * .5 + light, 0, 1); c = ramp(v, ['#4c2030', '#642838', '#803440', '#9c4448', '#b85a54', '#cc7468'] if light >= 0 else ['#30162a', '#40202e', '#542a38', '#6c3640', '#80444a'])
    c[(yy % 4 == 3) | ((xx + off) % 8 == 7)] = hx('#5c2834' if light >= 0 else '#341a28'); a[m] = c[m]
TL, TR, BR, BL = (84, 52), (206, 30), (178, 138), (26, 146)
gevel = poly([(204, 28), (216, 28), (254, 176), (178, 176), (178, 138)]); brick(gevel, .18, 1)
muur = poly([(20, 146), (178, 138), (178, 176), (20, 176)]); brick(muur, -.05, 2)
for x, y in [(204, 100), (220, 84), (211, 60), (236, 132), (222, 124)]: rect(x, y, 2, 13, '#4c2030'); rect(x + 2, y, 1, 13, '#d88878')
rect(178, 140, 1, 36, '#2c1424'); rect(179, 140, 1, 36, '#d88878')
# galmgat waar de klok achter hangt
rect(50, 151, 20, 25, '#2c1424'); rect(52, 149, 16, 27, '#2c1424'); rect(53, 151, 14, 25, '#0c0a16'); [rect(53, y, 14, 2, '#40465c') for y in range(154, 176, 5)]
# dak: v loopt van nok naar goot, u van links naar rechts
def uv():
    e = np.array(TR) - TL; f = np.array(BL) - TL; g = np.array(TL, float) - TR + BR - BL; hxx, hy = xx - TL[0], yy - TL[1]; cr = lambda p, q: p[0] * q[1] - p[1] * q[0]
    k2 = cr(g, f); k1 = cr(e, f) + (hxx * g[1] - hy * g[0]); k0 = hxx * e[1] - hy * e[0]; dis = np.sqrt(np.maximum(0, k1 * k1 - 4 * k0 * k2)); v = (-k1 + dis) / (2 * k2) if k2 else -k0 / k1
    v2 = (-k1 - dis) / (2 * k2); v = np.where((v >= -.02) & (v <= 1.02), v, v2); den = e[0] + g[0] * v; return (hxx - f[0] * v) / den, v
u, v = uv(); dak = (u >= 0) & (u < 1) & (v >= 0) & (v < 1); NU, NV = 23, 15; fu, fv = (u * NU) % 1, (v * NV) % 1; ku = np.random.default_rng(5).random((40, 40))[np.clip((v * NV).astype(int), 0, 39), np.clip((u * NU).astype(int), 0, 39)]
wave = .5 + .5 * np.cos((fu - .3) * 2 * math.pi); val = np.clip(.12 + wave * .42 + ku * .24 - (fv < .14) * .3 + (fv > .72) * .1 + u * .1, 0, 1)
c = ramp(val, ['#24101c', '#48201e', '#702e1e', '#983f20', '#bc5826', '#d87c3c']); c[(fv > .9)] = hx('#24101c'); a[dak] = c[dak]
# in het midden liggen nog geen pannen: balken en donker
ru, rv = np.floor(u * NU), np.floor(v * NV); open_ = dak & (ru > 3 + rv % 2) & (ru < 19 - rv % 3 // 2) & (rv > 1) & (rv < 13)
a[open_] = hx('#120c18'); bal = open_ & ((u * 11) % 1 < .24); a[bal] = hx('#a87444'); a[open_ & ((u * 11) % 1 < .07)] = hx('#d8a468'); a[open_ & ((u * 11) % 1 > .2) & ((u * 11) % 1 < .26)] = hx('#5c3828'); lat = open_ & ((v * NV) % 1 < .22) & ~bal; a[lat] = hx('#7c5434')
# stenen randen, nok en goot
def strip(p, q, w, cols):
    for i in range(400):
        t = i / 399; x = p[0] + (q[0] - p[0]) * t; y = p[1] + (q[1] - p[1]) * t
        for k in range(w): X, Y = int(round(x)) + k, int(round(y)); a[Y, X] = hx(cols[min(k, len(cols) - 1)]) if 0 <= X < W and 0 <= Y < H and (Y % 5 or k == 0) else a[Y, X] if not (0 <= X < W and 0 <= Y < H) else hx('#642c38')
strip((74, 52), (18, 146), 9, ['#2c1424', '#e09484', '#cc7468', '#c06458', '#b85a54', '#9c4448', '#803440', '#5c2834', '#2c1424'])
strip((205, 30), (177, 138), 7, ['#2c1424', '#803440', '#b85a54', '#d88878', '#e8a494', '#cc7468', '#b85a54'])
strip((215, 28), (253, 175), 3, ['#803440', '#e8a494', '#2c1424'])
for x, y, w, h in [(72, 36, 13, 18), (203, 10, 14, 20)]:
    rect(x, y, w, h, '#2c1424'); rect(x + 1, y + 1, w - 2, h - 1, '#b85a54'); rect(x + 1, y + 1, 3, h - 1, '#d88878'); rect(x + w - 4, y + 1, 3, h - 1, '#803440'); [rect(x + 1, j, w - 2, 1, '#803440') for j in range(y + 4, y + h, 4)]; rect(x - 1, y - 1, w + 2, 3, '#2c1424'); rect(x, y - 1, w, 1, '#e8a494')
for i in range(400):
    t = i / 399; x = 85 + (203 - 85) * t; y = 51 + (30 - 51) * t; X, Y = round(x), round(y); a[Y - 1:Y + 3, X] = [hx('#2c1424'), hx('#d87c3c' if X % 9 > 1 else '#48201e'), hx('#983f20'), hx('#24101c')]
    x = 27 + (178 - 27) * t; y = 146 + (138 - 146) * t; X, Y = round(x), round(y); a[Y:Y + 5, X] = [hx('#24101c'), hx('#a8b4c0'), hx('#78869a'), hx('#4c586e'), hx('#1c1424')]
# steigers links en rechts, met een lantaarn
for x, w, y in [(0, 24, 171), (214, 50, 171)]: rect(x, y, w, 5, '#2a1810'); rect(x, y, w, 3, '#a87040'); rect(x, y, w, 1, '#e0a868'); [rect(q, y, 1, 3, '#5c3820') for q in range(x + 9, x + w, 17)]
for x in (1, 214, 260): rect(x, 128, 2, 43, '#8c98ac'); rect(x + 1, 128, 1, 43, '#4c586e')
rect(214, 146, 48, 2, '#8c98ac'); rect(214, 147, 48, 1, '#4c586e')
for x, y in [(9, 134), (226, 149)]:
    if x < 100: rect(1, 132, 12, 1, '#8c98ac')
    rect(x, y, 6, 8, '#2a1810'); rect(x + 1, y + 1, 4, 6, '#ffd860'); rect(x + 2, y + 2, 2, 4, '#fffbe0'); rect(x - 1, y - 1, 8, 1, '#8c98ac')
    g = np.clip(1 - np.hypot(xx - x - 3, (yy - y - 4) * 1.1) / 46, 0, 1); g = np.floor(g * 5 + np.tile(BAYER, (44, 66)) * .8) / 5; a += (np.array([92, 52, 14]) * g[..., None]) * (a.sum(2, keepdims=True) / 420 + .2)
Image.fromarray(a.clip(0, 255).astype('uint8')).save('src/images/spel/zeil.webp', lossless=True)
# losse, snelle wolkenflarden
q = noise(528, 70, 70, 26, 21, True); y = np.arange(70)[:, None]; q = q - .5 - np.maximum(0, y - 30) / 110; col = ramp(np.clip(q * 3.2 + (30 - y) / 90, 0, 1), ['#0c1024', '#141a34', '#202a48', '#34425f']); al = (q + np.tile(BAYER, (18, 132))[:70] * .07 > .04) * 235
Image.fromarray(np.dstack([col, al]).astype('uint8')).save('src/images/spel/wolken.webp', lossless=True)
