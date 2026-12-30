# Figuren met echt volume: elke vorm wordt opgebold, belicht (koud licht van linksboven, vuur van rechts), krijgt stof of staal en werpt schaduw. Zelfde opdrachten als Verf. pip install scipy
import math, functools, cairo
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
from flipperverf import Verf, INKT, rgb, boogp
glijd = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
@functools.lru_cache(64)
def korrel(h, w, s, zaad): g = gf(np.random.default_rng(zaad).standard_normal((h, w)), s, mode='wrap'); return (g / (g.std() + 1e-6)).astype(np.float32)
SLEUTEL = np.array([-.52, -.62, .58]); VUUR = np.array([.82, -.12, .32]); KLEUR = (np.array([1.16, 1.12, 1.06]), np.array([1.5, .66, .24]), np.array([.17, .2, .25])) # hoofdlicht, vuur, schaduw
MAT = dict(stof=(9, .10, 10, .55, .05), huid=(9, .22, 16, .2, .02), staal=(1.5, .7, 30, .05, .05), leer=(4, .45, 20, .1, .03)) # bolling, glans, scherpte, plooien, vuil
KORREL = dict(stof=.022, huid=.014, staal=.009, leer=.012)
class Vol(Verf):
    def __init__(s, w, h, S, F): super().__init__(w, h, S, F); q = (h * S, w * S); s.alb = np.zeros((*q, 3), np.float32); s.al = np.zeros(q, np.float32); s.li = np.zeros((*q, 3), np.float32); s.gl = np.zeros((*q, 3), np.float32); s.mat = 'stof'; s.n = 0
    def schaal(s): m = s.c.get_matrix(); return math.sqrt(abs(m.xx * m.yy - m.xy * m.yx))
    def pak(s, rand=0): # wat er net getekend is, en weer leeg
        s.sf.flush(); a = np.ndarray((s.h * s.S, s.w * s.S, 4), np.uint8, s.sf.get_data()); al = a[..., 3]; r = np.flatnonzero(al.any(1)); k = np.flatnonzero(al.any(0))
        if not len(r): return None
        v = (slice(max(0, r[0] - rand), r[-1] + 1 + rand), slice(max(0, k[0] - rand), k[-1] + 1 + rand)); q = a[v].astype(np.float32); s.c.save(); s.c.identity_matrix(); s.c.reset_clip() if 0 else None; s.c.set_operator(cairo.OPERATOR_CLEAR); s.c.paint(); s.c.restore(); m = q[..., 3] / 255; return v, q[..., 2::-1] / np.maximum(m, 1e-3)[..., None] / 255, m
    def sticker(s, q): # vlakke verf op wat er al is
        if q: v, k, m = q; s.alb[v] += (k - s.alb[v]) * m[..., None]; n = np.maximum(s.al[v], m); nieuw = np.clip(m - s.al[v], 0, 1)[..., None]; s.li[v] += nieuw * .8; s.al[v] = n
    def licht(s, h, z, m, mat, zaad): # hoogte in punten naar licht en glans
        bol, glans, scherp, plooi, vuil = MAT[mat]; H, W = h.shape; h = h + (korrel(H, W, max(1, 1.5 * z), zaad) * plooi * .55 + korrel(H, W, max(.6, .35 * z), zaad + 1) * KORREL[mat]) * m * min(1, 1); gy, gx = np.gradient(h * z); l = np.sqrt(gx * gx + gy * gy + 1.0); n = np.stack([-gx / l, -gy / l, 1 / l], -1)
        d = np.clip(n @ SLEUTEL, 0, 1); r = np.clip(n @ VUUR, 0, 1) ** 1.5 * np.clip(1.15 - n[..., 2], 0, 1); hv = SLEUTEL + [0, 0, 1]; hv = hv / np.linalg.norm(hv); sp = np.clip(n @ hv, 0, 1) ** scherp * glans
        return d[..., None] * KLEUR[0] + r[..., None] * KLEUR[1] * 1.7 + KLEUR[2] * (.6 + .4 * n[..., 2:]), sp[..., None] * KLEUR[0] * .8 + (r ** 3)[..., None] * KLEUR[1] * glans
    def leg(s, v, k, m, h, z, mat): # een vorm bovenop, met slagschaduw en donkere naad
        s.n += 1; H, W = m.shape; d = max(1, round(1.1 * z)); g = gf(np.pad(m, 0), max(.6, 1.1 * z)); q = np.zeros_like(g); q[d:, d:] = g[:-d, :-d]; s.li[v] *= (1 - .72 * np.maximum(q, g * .7))[..., None]; s.gl[v] *= (1 - .7 * g)[..., None]
        li, gl = s.licht(h, z, m, mat, s.n * 7 % 50); vuil = 1 + korrel(H, W, max(1, 2.2 * z), 91) * .07 + korrel(H, W, .8, 92) * MAT[mat][4]; M = m[..., None]; s.alb[v] += (k * vuil[..., None] - s.alb[v]) * M; s.li[v] += (li - s.li[v]) * M; s.gl[v] += (gl - s.gl[v]) * M; s.al[v] = np.maximum(s.al[v], m)
    def bol(s, q, z, mat=None, cap=None):
        if not q: return
        v, k, m = q; mat = mat or s.mat; d = edt(m > .5) / z; R = max(.3, min(cap or MAT[mat][0], d.max())); t = np.clip(d / R, 0, 1); h = gf(R * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)), max(.5, .22 * z)); g = k.mean(-1, keepdims=True); s.leg(v, (g + (k - g) * .85) * .9, m, h, z, mat)
    def kleur(s, k, dek=1): super().kleur('#0c0c0e' if k == INKT else k, dek)
    def vul(s, p, k, inkt=0, dek=1, mat=None, cap=None):
        s.pad(p); s.kleur(k, dek); s.c.fill(); q = s.pak(4)
        if inkt and dek == 1: s.bol(q, s.schaal(), mat, cap)
        else: s.sticker(q)
    def lijn(s, p, k, w=1, dicht=False, dek=1, mat=None):
        z = s.schaal(); dun = k == INKT
        if dun and w > 2.4: return
        s.pad(p, dicht); s.kleur(k, dek * (.62 if dun else .8)); s.c.set_line_width(w * (.7 if dun else 1)); s.c.stroke(); q = s.pak(3)
        if w > 1.9 and not dun: s.bol(q, z, mat or 'staal', 5)
        else: s.sticker(q)
    def beeld(s, im, x, y, w): super().beeld(im, x, y, w); q = s.pak(2); q and s.leg(q[0], q[1] * .8, q[2], q[2] * .5, s.schaal(), 'stof')
    def kop(s, baard='#2c1a12', snor=None, verf=True, lap=False, t=1.6): # een gezicht als hoogtekaart: schedel, wenkbrauwboog, kassen, neus, jukbeenderen, lippen
        m0 = s.c.get_matrix(); z = s.schaal(); cx, cy = m0.x0, m0.y0; H, W = s.al.shape; y0, y1, x0, x1 = (int(np.clip(q, 0, g)) for q, g in ((cy - 27 * z, H), (cy + 22 * z, H), (cx - 17 * z, W), (cx + 17 * z, W))); v = (slice(y0, y1), slice(x0, x1)); Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32); X, Y = (X + .5 - cx) / z, (Y + .5 - cy) / z
        B = np.interp(Y, [-25, -23, -19, -12, -4, 2, 8, 12.5, 16, 18.4, 19.4], [0, 6, 10.6, 13, 12.8, 12, 11, 9.2, 6.6, 3.4, 0]); B = gf(B, .8 * z); q = np.clip(np.abs(X) / np.maximum(B, .01), 0, 1); m = np.clip((B - np.abs(X)) * z, 0, 1); G = lambda x, y, a, b: np.exp(-((X - x) / a) ** 2 - ((Y - y) / b) ** 2); T = t; twee = lambda x, y, a, b: G(T - x, y, a, b) + G(T + x, y, a, b)
        h = 12 * (1 - q ** 2.6) ** .5 + 1.7 * twee(5, -5.2, 4.2, 1.7) + .8 * G(T, -5, 2, 1.6) - 2.7 * twee(5.1, -1.7, 2.9, 2) + 1.1 * twee(5.1, -1.2, 2, 1.1) - .5 * twee(5, 1.9, 2.6, .7)
        nb = np.interp(Y, [-5, -2, 2, 5.6, 7.4], [.5, 1.9, 3.3, 4.6, 0]); nw = np.interp(Y, [-5, 0, 5, 7], [1.2, 1.3, 1.9, 2.1]); h += gf(nb * np.exp(-((X - T) / nw) ** 2), .3 * z) + 1.3 * twee(2.2, 5.8, 1.1, 1.1) - 1.5 * G(T, 8, 1, .9) + 1.7 * twee(8.4, 3.4, 3, 2) - 1.7 * twee(7.6, 9.4, 2.4, 3) + 1.1 * G(T, 9.9, 3.2, .8) + 1.2 * G(T, 12.1, 2.8, .9) - 1.3 * G(T, 11, 3.6, .4) - .7 * G(T, 13.8, 3, .7) + 1.9 * G(T, 16, 3.4, 2) - .9 * (np.exp(-((np.abs(X - T) - 3.4 - (Y - 6) * .42) / .5) ** 2) * glijd(5, 7, Y) * glijd(12, 9.6, Y))
        k = np.broadcast_to(np.array(rgb('#a8745a'), np.float32), (*X.shape, 3)).copy(); mix = lambda c, a: k.__iadd__((np.array(rgb(c), np.float32) - k) * np.clip(a, 0, 1)[..., None]); nz = lambda s_, i: korrel(*X.shape, max(.5, s_ * z), i)
        mix('#8c4c3c', .45 * twee(8, 4, 3.4, 2.4) + .5 * G(T, 5.6, 2.4, 1.6)); mix('#5c3428', .55 * twee(5.1, -.6, 3, 2)); mix('#7c4438', .8 * G(T, 12, 2.9, .8) + .7 * G(T, 10.1, 3, .6))
        if verf: mix('#2c3420', .86 * glijd(-.1, .35, np.sin((X * .5 + Y * .86) * .52 + 1.1) + nz(1.3, 5) * .28) * (1 - .8 * G(T, 0, 1.4, 7))); mix('#141812', .5 * glijd(.55, .8, np.sin((X * .42 + Y * .9) * .5 - 1.6) + nz(1.2, 6) * .25))
        if baard:
            b = np.maximum(glijd(7.6, 10.4, Y - .06 * (X - T) ** 2 * -1 - 3.4), glijd(9.4, 11, np.abs(X - T * .4)) * glijd(-3, 2, Y)) ; b = np.maximum(b, .95 * glijd(3.9, 3, np.abs(X - T)) * glijd(7, 8, Y) * glijd(10.4, 9.6, Y)); b *= 1 - .95 * G(T, 11, 2.7, 1.0) ; b *= glijd(-.7, .4, nz(.22, 11) * .4 + (b - .32) * 2.4); st = gf(korrel(*X.shape, .5, 12), (.55 * z, .1 * z)); st /= st.std() + 1e-6; mix(baard, .95 * b); k *= (1 + b * st * .3)[..., None]; h += b * (.7 + st * .1)
        o = twee(5.1, -1.3, 1.9, .86); o = np.maximum(glijd(1, .72, np.hypot((X - T + 5.1) / 2.2, (Y + 1.25) / .92)), glijd(1, .72, np.hypot((X - T - 5.1) / 2.2, (Y + 1.25) / .92))); mix('#b0a498', o); iris = np.minimum(np.hypot(X - T + 4.7, Y + 1.5), np.hypot(X - T - 5.5, Y + 1.5)); mix('#4c6474', o * glijd(1.05, .8, iris)); mix('#080808', o * glijd(.55, .35, iris)); lid = np.exp(-((Y + 2.05 - .07 * (np.abs(X - T) - 5.1) ** 2) / .3) ** 2) * glijd(2.9, 2.3, np.abs(np.abs(X - T) - 5.1)); mix('#140c0a', lid)
        wb = np.exp(-((Y + 4.1 + .2 * (np.abs(X - T) - 3) - .03 * (np.abs(X - T) - 5) ** 2 * -1) / .62) ** 2) * glijd(1.6, 2.4, np.abs(X - T)) * glijd(9.2, 8, np.abs(X - T)); mix(snor or baard or '#241812', wb * .95)
        if lap: mix('#0c0a0c', glijd(1, .9, np.hypot((X - T - 5.2) / 3.5, (Y + 1) / 2.9))); mix('#0c0a0c', glijd(.6, .4, np.abs(Y + 3.6 + (X - T) * -.34 + 1.4)) * (np.abs(X - T - 5.2) > 2)); h += 1.4 * G(T + 5.2, -1, 2.6, 2.2)
        lt = np.abs(X - T + 6.6 + (Y - 2) * -.18); mix('#6c2c28', .85 * glijd(.42, .15, lt) * glijd(-6, -5, Y) * glijd(7, 6, Y)); h -= .5 * glijd(.5, 0, lt) * glijd(-6, -5, Y) * glijd(7, 6, Y)
        if snor: a = np.abs(X - T); sn = glijd(2.2, 1.3, np.abs(Y - 9 - .05 * a ** 1.5) * (1 + a * .07)) * glijd(9.6, 8.2, a); st = gf(korrel(*X.shape, .5, 13), (.12 * z, .5 * z)); st /= st.std() + 1e-6; mix(snor, sn); k *= (1 + sn * st * .22)[..., None]; h += sn * 1.8
        h = gf(h, .16 * z); s.leg(v, k.astype(np.float32), m, h, z, 'huid'); s.li[v] *= (1 - np.clip(.5 * twee(5.1, -2.6, 3, 1.4) + .35 * glijd(13, 19, Y) + .5 * glijd(-6, -10, Y), 0, .8) * m)[..., None]; s.gl[v] += (o * np.minimum(1, np.exp(-((iris - .5) / .3) ** 2)) * glijd(-1.4, -1.9, Y))[..., None] * .35
    def klaar(s, rand=.55): # alles samen, met een dunne donkere rand zodat hij loskomt van de achtergrond
        a = s.alb * s.li + s.gl * .55; a = 1 - np.exp(-np.clip(a, 0, 9) * 1.5); a = np.clip(a, 0, 1) ** .92; d = edt(s.al < .5) / s.S; r = glijd(rand + .25, rand - .1, d); al = np.maximum(s.al, r * .92); k = s.al[..., None]; a = a * k + np.array([.03, .03, .04]) * (1 - k); return Image.fromarray(np.dstack([a * 255, al * 255]).clip(0, 255).astype(np.uint8))
def helder(i, w): a = np.array(i, np.float32); a[..., :3] = 255 * (1 - (1 - a[..., :3] / 255) ** w); return Image.fromarray(a.clip(0, 255).astype(np.uint8)) # op het donkere speelveld iets meer licht
def in_vak(E): # E = halve maat van de figuur; op een gewone Verf wordt hij eerst apart belicht en dan geplakt
    def deco(fn):
        def f(v, x, y, z=1, *a, **k):
            if isinstance(v, Vol): v.c.save(); v.c.translate(x, y); v.c.scale(z, z); m = v.mat; fn(v, *a, **k); v.mat = m; v.c.restore(); return
            w = math.ceil(2 * E * z) + 2; V = Vol(w, w, v.S, v.F); V.c.translate(w / 2, w / 2); V.c.scale(z, z); fn(V, *a, **k); v.beeld(helder(V.klaar(), getattr(v, 'winst', 1)), x - w / 2, y - w / 2, w)
        return f
    return deco
@functools.lru_cache(64)
def vuurbal(zaad, soort, n=220): # ontploffing, rook of mondingsvuur uit ruis
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); x, y = (x - n / 2) / (n / 2), (y - n / 2) / (n / 2); r = np.hypot(x, y); f = sum(korrel(n, n, n * .16 / 2 ** i, zaad * 9 + i) * .5 ** i for i in range(5)) / 1.5; bolt = 1 - np.abs(sum(korrel(n, n, n * .11 / 2 ** i, zaad * 9 + 20 + i) * .55 ** i for i in range(4)) / 1.6)
    if soort == 'flits': h = np.arctan2(y, x); st = np.abs(np.sin(h * 3.5 + zaad)) ** 3 * .5 + .42; d = st - r + f * .1; al = glijd(0, .18, d); t = np.clip(d * 2.1, 0, 1)
    else: d = .80 - r + f * .13 + bolt * .05; al = glijd(0, .12 if soort == 'vuur' else .3, d); t = np.clip(d * 1.1 + bolt * .3 - .08 - y * .1, 0, 1)
    gy, gx = np.gradient(gf(bolt * .16 + np.sqrt(np.clip(1 - r * r, 0, 1)) * .6, 1.4) * n / 2); l = np.sqrt(gx * gx + gy * gy + 1); li = np.clip((gx * .5 + gy * .62 + .6) / l, 0.05, 1.2)
    P = dict(vuur=([0, .2, .36, .5, .66, .84, 1], ['#0c0a0a', '#241410', '#6c1c08', '#c44408', '#f08818', '#ffc850', '#fff4c0']), flits=([0, .3, .6, 1], ['#a83408', '#f08018', '#ffd868', '#fffbe8']), rook=([0, 1], ['#3c3c3a', '#4c4a46']))[soort]
    c = np.stack([np.interp(t, P[0], [rgb(q)[i] for q in P[1]]) for i in range(3)], -1); c = c * (li * 1.3 + .05)[..., None] if soort == 'rook' else c * (.62 + .42 * li)[..., None] if soort == 'vuur' else c
    return Image.fromarray((np.dstack([c, al * (.9 if soort == 'rook' else 1)]) * 255).clip(0, 255).astype(np.uint8))
