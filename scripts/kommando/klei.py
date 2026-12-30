# Kleine beeldhouwer voor Kommando Kip: figuren worden uit bollen, pillen, dozen en buizen gebouwd, van opzij belicht en daarna
# teruggebracht tot pixels met een vast palet en donkere randen. Zo heeft elk beeldje van een beweging hetzelfde licht.
# Assen: x naar rechts, y naar beneden, z naar de kijker toe. Nodig: pip install numpy numba pillow
import math, numpy as np
from numba import njit, prange
from PIL import Image
RAND = np.array([26, 14, 24.])
hx = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) if isinstance(c, str) else np.array(c, float)
def rot(rz=0, ry=0, rx=0): # graden; rz draait met de klok mee in het beeld
    a, b, c = (math.radians(q) for q in (rz, ry, rx)); ca, sa, cb, sb, cc, sc = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c)
    return np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]]) @ np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]) @ np.array([[1, 0, 0], [0, cc, -sc], [0, sc, cc]])
@njit(fastmath=True, cache=True)
def een(P, i, x, y, z):
    dx, dy, dz = x - P[i, 1], y - P[i, 2], z - P[i, 3]
    a = P[i, 4] * dx + P[i, 5] * dy + P[i, 6] * dz; b = P[i, 7] * dx + P[i, 8] * dy + P[i, 9] * dz; c = P[i, 10] * dx + P[i, 11] * dy + P[i, 12] * dz
    t, p, q, r, s = P[i, 0], P[i, 13], P[i, 14], P[i, 15], P[i, 16]
    if t == 0:
        k0 = math.sqrt((a / p) ** 2 + (b / q) ** 2 + (c / r) ** 2); k1 = math.sqrt((a / p / p) ** 2 + (b / q / q) ** 2 + (c / r / r) ** 2)
        return k0 * (k0 - 1) / k1 if k1 > 1e-9 else -min(p, q, r)
    if t == 1: # pil langs lokale y, van 0 tot p, straal q naar r
        h = min(1., max(0., b / p)); return math.sqrt(a * a + (b - h * p) ** 2 + c * c) - (q + (r - q) * h)
    if t == 2:
        u, v, w = abs(a) - p + s, abs(b) - q + s, abs(c) - r + s; return math.sqrt(max(u, 0.) ** 2 + max(v, 0.) ** 2 + max(w, 0.) ** 2) + min(max(u, v, w), 0.) - s
    if t == 3: # buis langs lokale y, halve lengte p, straal q (boven) naar r (onder), s = afronding
        h = min(1., max(0., (b + p) / (2 * p))); d = math.sqrt(a * a + c * c) - (q + (r - q) * h) + s; e = abs(b) - p + s; return min(max(d, e), 0.) + math.sqrt(max(d, 0.) ** 2 + max(e, 0.) ** 2) - s
    u = math.sqrt(a * a + b * b) - p; return math.sqrt(u * u + c * c) - q # ring in het xy-vlak
@njit(fastmath=True, cache=True)
def veld(P, L, n, x, y, z):
    best, bi, g, gd = 1e9, -1, -1., 1e9; gi = -1; near = 1e9
    for j in range(n):
        i = L[j]; d = een(P, i, x, y, z)
        if P[i, 17] != g:
            if gd < best: best = gd; bi = gi
            g = P[i, 17]; gd = d; gi = i; near = d
        else:
            k = P[i, 19]
            if d < near: near = d; gi = i
            if k > 0: h = max(k - abs(d - gd), 0.) / k; gd = min(d, gd) - h * h * k * .25
            else: gd = min(d, gd)
    if gd < best: best = gd; bi = gi
    return best, bi
@njit(parallel=True, fastmath=True, cache=True)
def schiet(P, w, h, ox, oy, ss, diep, fijn):
    W, H, N = w * ss, h * ss, P.shape[0]; uit = np.zeros((H, W, 9), np.float32)
    for j in prange(H):
        L = np.zeros(N, np.int64)
        for i in range(W):
            x, y = (i + .5) / ss - ox, (j + .5) / ss - oy; n = 0
            for q in range(N):
                if (x - P[q, 20]) ** 2 + (y - P[q, 21]) ** 2 < (P[q, 22] + 2 + 2 * fijn) ** 2: L[n] = q; n += 1
            uit[j, i, 0] = -1
            if n == 0: continue
            z = diep
            for _ in range(140):
                d, b = veld(P, L, n, x, y, z)
                if d < .03: break
                z -= max(d * .92, .03)
                if z < -diep: break
            if z < -diep: continue
            e = .12; gx = veld(P, L, n, x + e, y, z)[0] - veld(P, L, n, x - e, y, z)[0]; gy = veld(P, L, n, x, y + e, z)[0] - veld(P, L, n, x, y - e, z)[0]; gz = veld(P, L, n, x, y, z + e)[0] - veld(P, L, n, x, y, z - e)[0]; m = math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; gx /= m; gy /= m; gz /= m
            ao = 0.
            for r in (1.5 * fijn, 3.5 * fijn): ao += max(0., r - veld(P, L, n, x + gx * r, y + gy * r, z + gz * r)[0]) / r * .5
            dx, dy, dz = x - P[b, 1], y - P[b, 2], z - P[b, 3]
            uit[j, i, 0] = b; uit[j, i, 1] = gx; uit[j, i, 2] = gy; uit[j, i, 3] = gz; uit[j, i, 4] = z; uit[j, i, 5] = ao
            uit[j, i, 6] = P[b, 4] * dx + P[b, 5] * dy + P[b, 6] * dz; uit[j, i, 7] = P[b, 7] * dx + P[b, 8] * dy + P[b, 9] * dz; uit[j, i, 8] = P[b, 10] * dx + P[b, 11] * dy + P[b, 12] * dz
    return uit
@njit(cache=True)
def hs(a, b, c, s):
    n = (a * 374761393 + b * 668265263 + c * 1274126177 + s * 974634777) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.
@njit(cache=True)
def ruis3(X, Y, Z, s): # gladde ruis 0..1
    u = np.empty(X.size, np.float64)
    for q in range(X.size):
        x, y, z = X.flat[q], Y.flat[q], Z.flat[q]; i, j, k = int(math.floor(x)), int(math.floor(y)), int(math.floor(z)); f, g, h = x - i, y - j, z - k; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); h = h * h * (3 - 2 * h); v = 0.
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): v += hs(i + a, j + b, k + c, s) * (f if a else 1 - f) * (g if b else 1 - g) * (h if c else 1 - h)
        u[q] = v
    return u.reshape(X.shape)
class Stof: # materiaal: verloop van donker naar licht, met ruis, glans of een tweede kleur
    def __init__(s, *kl, ruis=0., schaal=(2, 2, 2), glans=0., vlek=None, deel=.5, vs=(4, 4, 4), patroon=None, licht=0., gloei=False, scherp=14): s.kl = np.array([hx(k) for k in kl]); s.ruis, s.schaal, s.glans, s.vs, s.deel, s.patroon, s.licht, s.gloei, s.scherp = ruis, schaal, glans, vs, deel, patroon, licht, gloei, scherp; s.vlek = None if vlek is None else np.array([hx(k) for k in vlek])
LICHT = np.array([-.42, -.72, .56]); LICHT /= np.linalg.norm(LICHT); HALF = LICHT + [0, 0, 1]; HALF /= np.linalg.norm(HALF)
DICHT = 2 # beeldpunten per spelpunt: alles wordt dubbel zo fijn getekend als de spelregels rekenen
FEL = [1.] # figuren mogen iets lichter dan het decor, dan springen ze eruit
RAUW = [True] # rauwe stand: meer tinten, minder kleur, harder licht, vuil en slijtage
def rauwkl(c, sat=.72, stap=2): # palet met tussentinten en minder verzadiging
    n = len(c); x = np.linspace(0, n - 1, (n - 1) * stap + 1); i = np.minimum(x.astype(int), n - 2); f = (x - i)[:, None]; k = c[i] * (1 - f) + c[i + 1] * f; g = (k * [.3, .59, .11]).sum(-1, keepdims=True); return np.clip(g + (k - g) * sat, 0, 255) * [.97, .98, 1.]
class Klei:
    def __init__(s): s.P = []; s.S = []; s.g = 0; s.k = 0; s.los = True; s.M = np.eye(3) * DICHT; s.T = np.zeros(3); s.stapel = []; s.dots = []
    def duw(s, x=0, y=0, z=0, rz=0, ry=0, rx=0, m=1): s.stapel.append((s.M, s.T)); s.T = s.T + s.M @ np.array([x, y, z], float); s.M = s.M @ rot(rz, ry, rx) * m; return s
    def pop(s): s.M, s.T = s.stapel.pop(); return s
    def samen(s, k=2.): s.g += 1; s.los = False; s.k = k; return s
    def apart(s): s.los = True; s.g += 1; return s
    def _zet(s, t, c, R, p, stof, r):
        if s.los: s.g += 1
        m = np.cbrt(abs(np.linalg.det(s.M))); c = s.T + s.M @ np.array(c, float); Q = (s.M / m @ R).T; p = [q * m for q in p] + [0] * (4 - len(p)); r = r * m; b = c + (Q.T @ np.array([0, p[0] / 2, 0]) if t == 1 else 0)
        s.P.append([t, *c, *Q.flatten(), *p, s.g, 0, 0 if s.los else s.k * m, b[0], b[1], r + (0 if s.los else s.k * m * .3)]); s.S.append(stof); return s
    def bol(s, x, y, z, rx, ry, rz, stof, d=0, ry_=0, rx_=0): return s._zet(0, (x, y, z), rot(d, ry_, rx_), [rx, ry, rz], stof, max(rx, ry, rz))
    def pil(s, a, b, ra, rb, stof):
        a, b = np.array(a, float), np.array(b, float); v = b - a; l = max(np.linalg.norm(v), 1e-3); return s._zet(1, a, s.as_(v / l), [l, ra, rb], stof, l / 2 + max(ra, rb))
    @staticmethod
    def as_(v): # stand waarbij lokale y langs v ligt
        u = np.cross(v, [0, 0, 1.]); u = np.array([1., 0, 0]) if np.linalg.norm(u) < 1e-6 else u / np.linalg.norm(u); return np.column_stack([u, v, np.cross(u, v)])
    def doos(s, x, y, z, a, b, c, stof, d=0, ry=0, rx=0, rond=.6): return s._zet(2, (x, y, z), rot(d, ry, rx), [a, b, c, min(rond, a, b, c)], stof, math.sqrt(a * a + b * b + c * c))
    def buis(s, a, b, r, stof, r2=None, rond=.4):
        a, b = np.array(a, float), np.array(b, float); v = b - a; l = max(np.linalg.norm(v), 1e-3); r2 = r if r2 is None else r2; return s._zet(3, (a + b) / 2, s.as_(v / l), [l / 2, r, r2, min(rond, l / 2, min(r, r2))], stof, math.hypot(l / 2, max(r, r2)))
    def ring(s, x, y, z, R, r, stof, d=0, ry=0, rx=0): return s._zet(4, (x, y, z), rot(d, ry, rx), [R, r], stof, R + r)
    def stip(s, x, y, rijen, kl, z=0, d=DICHT): p = s.T + s.M @ np.array([x, y, z], float); s.dots.append((p[0], p[1], rijen, kl, d)); return s # losse pixels bovenop: ogen, knopen
    def beeld(s, w, h, ox, oy, ss=2, rand=True, naad=2.2, licht=1., diep=70, rauw=None):
        w, h, ox, oy, diep, naad = int(w * DICHT), int(h * DICHT), ox * DICHT, oy * DICHT, diep * DICHT, naad * DICHT * .7
        licht *= FEL[0]; rauw = RAUW[0] if rauw is None else rauw; P = np.array(s.P, float); n = len(P); P = P.copy(); U = schiet(P, w, h, float(ox), float(oy), ss, float(diep), float(DICHT)); B = U[..., 0].astype(int); hit = B >= 0
        l = U[..., 1] * LICHT[0] + U[..., 2] * LICHT[1] + U[..., 3] * LICHT[2]; sp = np.clip(U[..., 1] * HALF[0] + U[..., 2] * HALF[1] + U[..., 3] * HALF[2], 0, 1); v = np.clip(.40 + .52 * l + .10 * U[..., 3], 0, 1.1) * (1 - .55 * np.clip(U[..., 5], 0, 1)) * licht + .02
        if rauw: v = np.clip(.23 + .68 * l + .08 * U[..., 3], 0, 1.) * (1 - .85 * np.clip(U[..., 5], 0, 1)) * licht + .02
        kl = np.zeros(B.shape + (3,)); waarde = np.zeros(B.shape); stofid = np.full(B.shape, -1); stoffen = []
        for q, st in enumerate(s.S):
            if st not in stoffen: stoffen.append(st)
        idx = np.array([stoffen.index(st) for st in s.S]); stofid[hit] = idx[B[hit]]; vlek = np.zeros(B.shape, bool)
        for q, st in enumerate(stoffen):
            m = stofid == q
            if not m.any(): continue
            a, b, c = (U[..., 6 + i][m].astype(float) / DICHT for i in range(3)); y = v[m] + st.licht
            if rauw and not st.gloei: # vegen, spatten en krassen
                y = y + (ruis3(a / 2.1 + 70, b / 3.4 + 70, c / 2.1 + 70, 21) - .5) * .20 + (ruis3(a / 9 + 40, b / 14 + 40, c / 9 + 40, 22) - .5) * .30; sp_ = ruis3(a / .7 + 30, b / .7 + 30, c / .7 + 30, 23); y = y - .16 * (sp_ > .86) + (.14 * (sp_ < .10) if st.glans else 0)
            if st.gloei: y = np.full_like(y, .55) + .5 * U[..., 3][m] - .1
            if st.ruis: y = y + (ruis3(a / st.schaal[0] + 50, b / st.schaal[1] + 50, c / st.schaal[2] + 50, 3) - .5) * st.ruis * 2
            if st.glans: y = y + st.glans * (sp[m] ** st.scherp)
            if st.patroon: y, extra = st.patroon(a, b, c, y); vlek[m] = extra if extra is not None else False
            if st.vlek is not None and not st.patroon: vlek[m] = ruis3(a / st.vs[0] + 90, b / st.vs[1] + 90, c / st.vs[2] + 90, 8) > st.deel
            waarde[m] = y
        # van fijn naar pixels: meerderheid beslist over het deel, het gemiddelde over het licht
        g = np.where(hit, P[np.maximum(B, 0), 17].astype(int) * 4096 + (stofid * 2 + vlek), -1); blok = lambda A: A.reshape(h, ss, w, ss).transpose(0, 2, 1, 3).reshape(h, w, ss * ss); G, V, Z = blok(g), blok(waarde), blok(np.where(hit, U[..., 4], -1e3)); tel = (G[..., None] == G[..., None, :]).sum(-1); tel = np.where(G >= 0, tel, 0); k = tel.argmax(-1); win = np.take_along_axis(G, k[..., None], -1)[..., 0]; dek = (G >= 0).sum(-1) >= ss * ss * .45; m = G == win[..., None]; V = (V * m).sum(-1) / np.maximum(1, m.sum(-1)); Z = np.where(dek, (Z * m).sum(-1) / np.maximum(1, m.sum(-1)), -1e3)
        a = np.zeros((h, w, 3)); mat = win % 4096; grp = win // 4096
        # naden: waar een deel achter een ander verdwijnt wordt het donkerder
        dr = np.zeros((h, w))
        for dy, dx, k in ((0, 1, 1), (0, -1, 1), (1, 0, 1), (-1, 0, .7)):
            Z2 = np.roll(Z, (dy, dx), (0, 1)); g2 = np.roll(grp, (dy, dx), (0, 1)); d2 = np.roll(dek, (dy, dx), (0, 1)); dr = np.maximum(dr, k * (d2 & dek & (g2 != grp) & (Z2 - Z > naad)))
        for q in np.unique(mat[dek]):
            m = dek & (mat == q); st = stoffen[q // 2]; c = st.vlek if q % 2 and st.vlek is not None else st.kl; c = rauwkl(c) if rauw and not st.gloei else c; i = np.clip(np.round(np.clip(V[m], 0, 1) * (len(c) - 1)), 0, len(c) - 1).astype(int); i = np.where((dr[m] > 0) & (not st.gloei), np.maximum(0, i - (4 if rauw else 2)), i); r = c[i]; r = np.where((dr[m] > .8)[:, None] & (i == 0)[:, None], r * .6 + RAND * .4, r); a[m] = r
        al = np.where(dek, 255., 0.)
        for x, y, rijen, kl, dk in s.dots:
            for j, r in enumerate(rijen):
                for i, c in enumerate(r):
                    u, t = round(x + ox) + i * dk, round(y + oy) + j * dk
                    if c in kl and 0 <= t < h and 0 <= u < w: a[t:t + dk, u:u + dk] = hx(kl[c]); al[t:t + dk, u:u + dk] = 255
        if rand:
            m = al > 0; n = np.zeros_like(m); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= ~m; a[n] = RAND
            if rauw: # rand in een donkere tint van wat ernaast ligt
                b = np.zeros_like(a); t = np.zeros(m.shape)
                for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(m, (dy, dx), (0, 1)); b += np.roll(a, (dy, dx), (0, 1)) * q[..., None]; t += q
                a[n] = (b[n] / np.maximum(1, t[n])[:, None]) * .16 + np.array([10, 9, 12.]) * .9
            al[n] = 255
        return np.dstack([a, al])
def plaat(A): return Image.fromarray(np.clip(A, 0, 255).astype('uint8'), 'RGBA')
def vel(naam, delen, breed=1024): # alle beeldjes strak bijgesneden in een vel; geeft [x, y, b, h, ankerx, ankery]
    lijst = []
    for n, (A, ax, ay) in delen.items():
        ys, xs = np.nonzero(A[..., 3]); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; lijst.append((n, A[y0:y1, x0:x1], int(ax * DICHT - x0), int(ay * DICHT - y0)))
    lijst.sort(key=lambda q: -q[1].shape[0]); x = y = rij = 0; plek = {}
    for n, A, ax, ay in lijst:
        h, w = A.shape[:2]
        if x + w > breed: x = 0; y += rij + 1; rij = 0
        plek[n] = [x, y, w, h, ax, ay]; x += w + 1; rij = max(rij, h)
    V = np.zeros((y + rij, breed, 4))
    for n, A, ax, ay in lijst: a, b, w, h = plek[n][:4]; V[b:b + h, a:a + w] = A
    plaat(V).save(f'src/images/kommando/{naam}.webp', lossless=True, quality=100, method=6); print(naam, V.shape[1::-1], len(delen)); return plek
