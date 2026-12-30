# De schaakstukken en het bord van Kees. Elk stuk is een echt 3D-vormpje (afstandsfuncties), schuin van boven belicht en daarna teruggebracht tot pixels.
# Wit is gesneden uit berkenhout, zwart is van drop. Schrijft src/images/schaak/. Gebruik: python3 scripts/schaak.py
import json, math, os, subprocess, sys
from kunst import *
UIT = 'src/images/schaak'; os.makedirs(UIT, exist_ok=True)
G = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import * as b from './src/game/schaakmaten.js'; console.log(JSON.stringify({...b}))"], capture_output=True, text=True, check=True).stdout)
VB, VH, RB, DIK, SB, SV, AX, AY, SW, F = (G[k] for k in ('VB', 'VH', 'RAND', 'DIK', 'SB', 'SV', 'AX', 'AY', 'SW', 'FIJN')); S = 3; Z = S * F # F = zo fijn is de tekening, S = proefpunten per beeldpunt
sinE = VH / VB; cosE = math.sqrt(1 - sinE ** 2); VOOR = np.array([0, cosE, -sinE]); OP = np.array([0, sinE, cosE]) # x = rechts, y = van je af, z = omhoog
norm = lambda v: v / np.linalg.norm(v); LICHT = norm(np.array([-.62, -.12, .78])); LAAG = norm(np.array([-.62, .3, 1.05])); VUL = norm(np.array([.35, -.8, .35]))
LIJF, MUTS, HUID, BAARD, GOUD, DONKER = range(6)
# ---------- vormen ----------
len2 = lambda a, b: np.sqrt(a * a + b * b)
def bal(P, c, r): return np.sqrt(((P - np.array(c)) ** 2).sum(-1)) - r
def ei(P, c, r): r = np.array(r, float); q = (P - np.array(c)) / r; k = np.sqrt((q * q).sum(-1)); return (k - 1) * r.min()
def draai(P, prof, x=0, y=0): # gedraaid op de draaibank: prof = [(straal, hoogte), ...] van onder naar boven
    a, b = len2(P[..., 0] - x, P[..., 1] - y), P[..., 2]; p = [(0, prof[0][1])] + list(prof) + [(0, prof[-1][1])]; d = np.full(a.shape, 1e9); s = np.ones(a.shape)
    for i in range(len(p)):
        (x0, y0), (x1, y1) = p[i], p[i - 1]; ex, ey = x1 - x0, y1 - y0; wx, wy = a - x0, b - y0; t = np.clip((wx * ex + wy * ey) / max(1e-9, ex * ex + ey * ey), 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        c1, c2, c3 = b >= y0, b < y1, ex * wy > ey * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)
def staaf(P, a, b, ra, rb): a, b = np.array(a, float), np.array(b, float); ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.sqrt(((P - a - t[..., None] * ab) ** 2).sum(-1)) - (ra + (rb - ra) * t)
def zacht(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def plaat(P, pts, dik, hoek, ronding=1.2): # een uitgezaagde vorm (x, z), een beetje gedraaid
    c, s = math.cos(hoek), math.sin(hoek); x, y, z = P[..., 0] * c + P[..., 1] * s, -P[..., 0] * s + P[..., 1] * c, P[..., 2]; d = np.full(x.shape, 1e9); t = np.ones(x.shape)
    for i in range(len(pts)):
        (x0, y0), (x1, y1) = pts[i], pts[i - 1]; ex, ey = x1 - x0, y1 - y0; wx, wy = x - x0, z - y0; q = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); d = np.minimum(d, (wx - ex * q) ** 2 + (wy - ey * q) ** 2); c1, c2, c3 = z >= y0, z < y1, ex * wy > ey * wx; t = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -t, t)
    a = t * np.sqrt(d) + ronding; b = np.abs(y) - dik + ronding; return np.minimum(np.maximum(a, b), 0) + len2(np.maximum(a, 0), np.maximum(b, 0)) - ronding
voet = lambda r: [(r, 0), (r, 2.4), (r - 1.4, 3.6), (r - 1.4, 4.6)]
def gezicht(P, z, r, breed=1): return [(ei(P, (0, 0, z), (r * breed, r * .95, r)), HUID), (bal(P, (0, -r * .98, z - r * .1), r * .3), HUID)]
# ---------- de zes stukken ----------
def pion(P): return [(draai(P, voet(11) + [(8.6, 6.4), (6.4, 11), (5, 14)]), LIJF), (draai(P, [(9.9, 4.4), (9.9, 6)]), GOUD)] + gezicht(P, 18, 6.6) + [(ei(P, (0, -3.2, 14), (5.2, 4, 5.4)), BAARD), (draai(P, [(8.2, 20.4), (7.9, 21.8), (5.4, 26), (2.7, 32), (.8, 37)]) - .3, MUTS)]
def toren(P):
    h = np.arctan2(P[..., 1], P[..., 0] + 1e-9); r = len2(P[..., 0], P[..., 1]); k = np.abs(((h / (2 * math.pi) * 6 + .0) % 1) - .5) * 2 * math.pi / 6 * r # zes kantelen
    muur = draai(P, voet(13) + [(10.6, 7), (9.2, 12), (8.8, 27), (11.4, 30.5), (11.4, 38)]); muur = np.maximum(muur, -draai(P, [(8.2, 31.6), (8.2, 44)])); muur = np.maximum(muur, -np.maximum(3.6 - k, 34 - P[..., 2])) ; deur = np.maximum(np.maximum(np.abs(P[..., 0]) - 2.7, np.abs(P[..., 2] - 11) - 4 + np.abs(P[..., 0]) * .5), P[..., 1] + 6) # deurtje
    raam = np.maximum(np.maximum(np.abs(P[..., 0]) - 1.4, np.abs(P[..., 2] - 22.5) - 2.6), P[..., 1] + 6)
    return [(np.maximum(muur, -np.minimum(deur, raam)), LIJF), (draai(P, [(8.2, 4), (8.2, 32)]), DONKER), (draai(P, [(12, 4.4), (12, 6)]), GOUD), (draai(P, [(11.9, 30), (11.9, 31.6)]), GOUD)]
PAARDVORM = [(-5.5, 7), (6.5, 7), (8.6, 14), (9, 22), (7.6, 29), (4.4, 34.6), (2.6, 40.4), (-.4, 36.4), (-4.6, 34), (-9.6, 27.4), (-11.6, 22.6), (-9.8, 19.4), (-6.4, 20.4), (-2.6, 22), (-2.4, 18.4), (-6.4, 12)]
def paard(P):
    h = -.42; m = [(5.8, 9), (9.6, 13), (11.6, 21), (10, 30), (6, 36.6), (2.6, 41.4), (2, 38), (5, 32.6), (6.6, 25), (6, 15)]; Q = P.copy(); c, s = math.cos(h), math.sin(h); X, Y = Q[..., 0] * c + Q[..., 1] * s, -Q[..., 0] * s + Q[..., 1] * c
    kop = plaat(P, PAARDVORM, 5.2, h, 2.2); hals = ei(P, (1, 0, 15), (7.6, 7, 10)); oren = np.minimum(staaf(np.stack([X, Y, P[..., 2]], -1), (2, -2.8, 35), (2.8, -3.4, 42.4), 1.9, .5), staaf(np.stack([X, Y, P[..., 2]], -1), (2, 2.8, 35), (2.8, 3.4, 42.4), 1.9, .5))
    neus = ei(np.stack([X, Y, P[..., 2]], -1), (-9, 0, 23), (3.6, 4.2, 3.6)); return [(zacht(zacht(kop, hals, 3), neus, 2), LIJF), (oren, LIJF), (plaat(P, m, 2.3, h, 1), MUTS), (draai(P, voet(13) + [(10.4, 8.4), (8.6, 10)]), LIJF), (draai(P, [(12, 4.4), (12, 6)]), GOUD), (plaat(P, [(-8.2, 18), (-6.8, 18), (-4.6, 33), (-6, 33)], 5.9, h, .5), GOUD)]
def loper(P):
    mijter = draai(P, [(6.6, 28.6), (7.8, 32), (7.2, 37), (4.8, 43), (1.6, 48.4)]); q = (P[..., 0] * .62 + P[..., 2] * .78) - 31.8; gleuf = np.maximum(np.abs(q) - 1.1, np.maximum(-P[..., 0] - .6, P[..., 1]))
    return [(draai(P, voet(12.4) + [(9.4, 7.4), (6.6, 14), (5.2, 21)]), LIJF), (draai(P, [(11.4, 4.4), (11.4, 6)]), GOUD)] + gezicht(P, 25, 6.4) + [(ei(P, (0, -3, 19.6), (4.6, 3.8, 7)), BAARD), (np.maximum(mijter, -gleuf), MUTS), (draai(P, [(5.4, 31), (4, 43)]), DONKER), (draai(P, [(7.9, 28), (8, 30)]), GOUD), (bal(P, (0, 0, 50.4), 2.5), GOUD)]
def kroon(P, z, r, n, h):
    a = np.arctan2(P[..., 1], P[..., 0]) + math.pi / 2; q = len2(P[..., 0], P[..., 1]); k = np.abs(((a / (2 * math.pi) * n + .5) % 1) - .5) * 2 * math.pi / n * r; m = math.pi / n * r
    ring = np.maximum(np.abs(q - r - (P[..., 2] - z) * .2) - 1.1, np.maximum(z - P[..., 2], P[..., 2] - z - 2.6 - h * np.clip(1 - k / m, 0, 1))) * .75; d = ring
    for i in range(n): b = i / n * 2 * math.pi - math.pi / 2; d = np.minimum(d, bal(P, (math.cos(b) * (r + 1.2), math.sin(b) * (r + 1.2), z + h + 3), 1.5))
    return d
def dame(P): return [(draai(P, voet(13) + [(10.6, 7), (7.6, 14), (5, 23), (5.6, 26)]), LIJF), (draai(P, [(12, 4.4), (12, 6)]), GOUD), (draai(P, [(6.2, 23), (6.2, 24.6)]), GOUD)] + gezicht(P, 32, 6.5) + [(ei(P, (0, 1.2, 33.4), (7.6, 6.6, 6.6)), BAARD), (staaf(P, (-6.6, -2, 31), (-6, -4.2, 21), 2.5, 1.6), BAARD), (staaf(P, (6.6, -2, 31), (6, -4.2, 21), 2.5, 1.6), BAARD), (kroon(P, 37.4, 6.6, 7, 4.6), GOUD), (ei(P, (0, 0, 40), (6, 6, 5)), MUTS), (bal(P, (0, 0, 46), 2), GOUD)]
def koning(P): return [(draai(P, voet(13.6) + [(11.6, 7.4), (9.4, 14), (7.4, 24), (6.4, 29)]), LIJF), (draai(P, [(12.6, 4.4), (12.6, 6)]), GOUD)] + gezicht(P, 35.4, 7) + [(ei(P, (0, -3, 28), (6.8, 4.8, 10)), BAARD), (kroon(P, 41, 7.2, 5, 3.4), GOUD), (ei(P, (0, 0, 44.6), (6.8, 6.8, 6.6)), MUTS), (np.minimum(staaf(P, (0, 0, 50), (0, 0, 60), 1.7, 1.7), staaf(P, (-3.8, 0, 56), (3.8, 0, 56), 1.7, 1.7)), GOUD)]
STUK = dict(pion=pion, paard=paard, loper=loper, toren=toren, dame=dame, koning=koning); OGEN = dict(pion=[(-2.4, 19.4, 6.2), (2.4, 19.4, 6.2)], loper=[(-2.3, 26, 6), (2.3, 26, 6)], dame=[(-2.4, 33, 6.1), (2.4, 33, 6.1)], koning=[(-2.6, 36.6, 6.6), (2.6, 36.6, 6.6)])
REK = 1.17 # iets langer dan breed, dan zie je beter wie het is
def veld(f, P):
    l = f(P / np.array([1, 1, REK])); d = np.stack([q[0] for q in l]); i = d.argmin(0); return np.take_along_axis(d, i[None], 0)[0], np.array([q[1] for q in l])[i]
def loop(f, P, D, n, ver, eps=.03): # langs elke lijn tot aan het oppervlak
    t = np.zeros(len(P)); raak = np.zeros(len(P), bool); dichtst = np.full(len(P), 9.); act = np.arange(len(P))
    for _ in range(n):
        if not len(act): break
        d = veld(f, P[act] + D * t[act][:, None])[0]; dichtst[act] = np.minimum(dichtst[act], d / np.maximum(t[act], 1) * 9); hit = d < eps; raak[act[hit]] = True; t[act] += np.maximum(d, .02) * .85; act = act[~hit & (t[act] < ver)]
    return t, raak, dichtst
def maak(f):
    b, h = SB * Z, SV * Z; yy, xx = np.mgrid[0:h, 0:b]; sx = (xx.ravel() + .5) / Z - AX; sy = AY - (yy.ravel() + .5) / Z; O = sx[:, None] * np.array([1., 0, 0]) + sy[:, None] * OP - 70 * VOOR
    t, raak, _ = loop(f, O, VOOR, 110, 150); P = O + VOOR * t[:, None]; P = P[raak]; e = .12; N = np.stack([veld(f, P + np.eye(3)[k] * e)[0] - veld(f, P - np.eye(3)[k] * e)[0] for k in range(3)], -1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    m = veld(f, P)[1]; _, sch, zacht_ = loop(f, P + N * .5, LICHT, 40, 60); vol = np.where(sch, 0, np.clip(zacht_ / 1.4, 0, 1)); ao = np.ones(len(P))
    for k in (1.5, 3.5, 6): ao -= np.clip(k - veld(f, P + N * k)[0], 0, k) / k * .2
    ao *= .72 + .28 * np.clip(P[:, 2] / 14, 0, 1); H = norm(LICHT - VOOR); gl = np.clip(N @ H, 0, 1) ** 26 * vol; rand = (1 - np.clip(-(N @ VOOR), 0, 1)) ** 2.4
    L = (.2 + .62 * np.clip(N @ LICHT, 0, 1) * (.35 + .65 * vol) + .24 * np.clip(N @ VUL, 0, 1)) * (.45 + .55 * ao)
    R = VOOR - 2 * (N @ VOOR)[:, None] * N; ruit = np.exp(-((R @ norm(np.array([-.5, -.55, .67])) - 1) / .05) ** 2) * vol; nerf = np.sin(P[:, 2] * 1.1 + np.sin(P[:, 0] * .5 + P[:, 2] * .13) * 2.2 + P[:, 0] * .9) # weerspiegeling van het haardvuur, en de draad in het hout
    uit = {k: np.zeros(b * h) for k in ('L', 'gl', 'rand', 'ruit', 'nerf')}; uit['ruit'][raak] = ruit; uit['nerf'][raak] = nerf; mat = np.full(b * h, -1); uit['L'][raak] = L; uit['gl'][raak] = gl; uit['rand'][raak] = rand * np.clip(N[:, 0] * .8 + .5, 0, 1); mat[raak] = m
    # schaduw op het bord: van elk punt op de grond naar het licht kijken
    b2, h2 = SW * F * 2, SV * F * 2; gx = (np.mgrid[0:h2, 0:b2][1].ravel() + .5) / (2 * F) - AX; gy = np.repeat(AY - (np.arange(h2) + .5) / (2 * F), b2) / sinE; Q = np.stack([gx, gy, np.zeros(len(gx))], -1); _, s2, z2 = loop(f, Q + LAAG * .6, LAAG, 40, 90); schaduw = np.where(s2, 1, np.clip(1 - z2 / 1.3, 0, 1) * .8); schaduw = schaduw * np.clip((SW - AX - gx) / 12, 0, 1) * np.clip((gx + AX) / 5, 0, 1); voet = np.clip(1 - (np.hypot(gx, gy) - 11) / 5, 0, 1) * .75; schaduw = np.maximum(schaduw, voet)
    blok = lambda v: v.reshape(SV * F, S, SB * F, S).transpose(0, 2, 1, 3).reshape(SV * F, SB * F, S * S); M = blok(mat); tel = np.stack([(M == k).sum(-1) for k in range(6)], -1); beste = tel.argmax(-1); al = (M >= 0).mean(-1) > .45
    w = (M == beste[..., None]); gem = lambda v: (blok(v) * w).sum(-1) / np.maximum(1, w.sum(-1)); return dict(m=beste, al=al, L=gem(uit['L']), gl=gem(uit['gl']), rand=gem(uit['rand']), ruit=gem(uit['ruit']), nerf=gem(uit['nerf']), sch=schaduw.reshape(SV * F, 2, SW * F, 2).mean((1, 3)))
KL = {
    'wit': {LIJF: ['#5c3a28', '#94683f', '#c89a60', '#e8c88c', '#f8e8bc', '#fffbe8'], MUTS: ['#7c1c1c', '#a82c24', '#d04c30', '#ec7848', '#ffb078', '#ffe0b8'], HUID: ['#7c4c34', '#b87c54', '#e0ac7c', '#f8d0a0', '#ffe8c8', '#fff8e8'], BAARD: ['#8c7868', '#b8a690', '#dccdb4', '#f4ead4', '#fffaf0', '#ffffff'], GOUD: ['#6c3c10', '#a86c1c', '#dca030', '#f8cc50', '#fff098', '#fffce0'], DONKER: ['#2c1410', '#3c1c14', '#4c2818', '#5c3420', '#6c4028', '#7c4c30']},
    'zwart': {LIJF: ['#0c0814', '#181024', '#281c38', '#403054', '#6c5c84', '#c0b4d8'], MUTS: ['#101c38', '#1c3058', '#2c4c84', '#4474b4', '#78a8dc', '#d0e8ff'], HUID: ['#1c1428', '#30223c', '#4c3858', '#6c5478', '#9484a0', '#d0c4dc'], BAARD: ['#28202f', '#443a50', '#685c78', '#8c80a0', '#b8b0c8', '#f0ecf8'], GOUD: ['#30343c', '#545c68', '#848c9c', '#b4bccc', '#dce4f0', '#ffffff'], DONKER: ['#040208', '#08040c', '#0c0810', '#100c18', '#181020', '#201828']}}
for k in ('wit', 'zwart'): KL[k + 'goud'] = KL[k] | {MUTS: ['#6c3c08', '#a86c14', '#e0a020', '#fccc38', '#fff08c', '#fffce0']} # gouden mutsen voor de kampioen
def verloop(v, C, b): # vloeiende tinten tussen de trapkleuren, met een heel licht raster
    c = np.array([hx(k) for k in C]); n = (len(C) - 1) * 3; q = np.clip(np.floor(np.clip(v, 0, 1) * n + b * .5 + .25), 0, n) / 3; i = np.clip(q.astype(int), 0, len(C) - 2); f = (q - i)[..., None]; return c[i] * (1 - f) + c[i + 1] * f
def kleurop(q, naam, kl):
    d = Doek(SB * F, SV * F); C = KL[kl]; wit = kl[0] == 'w'; v = q['L'] * (1.1 if wit else .98) + q['gl'] * (.34 if wit else .5) + q['ruit'] * (.12 if wit else .85) + (0 if wit else q['rand'] * .5)
    for k in range(6):
        m = q['al'] & (q['m'] == k); w = v * .6 if k == DONKER else v + (q['nerf'] * .022 if wit and k == LIJF else 0); w = w + (q['ruit'] * .25 + q['gl'] * .2 if k == GOUD else 0) - (np.abs(np.sin(d.xx * 1.15)) < .3) * .1 * (k == BAARD); d.zet(m, verloop(w, C[k], d.b))
    d.rand('#2c140c' if wit else '#0a0610'); punt = lambda x, z, r: (AX + x, AY - (-r * sinE * .92 + z * REK * cosE)); inkt = '#2c1410' if wit else '#f4f0ff'
    def px(x, y, b, h, c, k=1.): d.rect(round(x * F), round(y * F), b, h, c, k)
    if naam in OGEN:
        (x0, ez, r), _ = OGEN[naam]; e = abs(x0)
        for t in (-1, 1): x, y = punt(t * e, ez, r); px(x - .5, y - 1, 2, 3, inkt); px(x - .5, y - 1, 1, 1, '#ffffff' if wit else '#8c78b8'); px(x - 1 + t * .5, y - 2, 3, 1, C[BAARD][2 if wit else 4]); px(x + t * 1.4 - .5, y + 1.2, 2, 1, '#f09878' if wit else '#a880b0', .75)
        x, y = punt(0, ez - 1.9, r + 1.4); c = C[HUID]; px(x - 1, y - 1, 4, 3, c[3]); px(x - 1, y - 1, 2, 1, c[5]); px(x - .5, y + .5, 3, 1, c[2])
        if naam != 'dame': px(x - 2.5, y + 1.2, 4, 1, C[BAARD][5]); px(x + 1, y + 1.2, 4, 1, C[BAARD][4]); px(x - 1, y + 2.2, 4, 1, C[BAARD][1])
        else: px(x - .5, y + 1.6, 3, 1, '#c84848' if wit else '#d088c0')
    if naam == 'paard':
        def plek(a, z): h = -.42; x3, y3 = a * math.cos(h) + 5 * math.sin(h), a * math.sin(h) - 5 * math.cos(h); return AX + x3, AY - (y3 * sinE + z * REK * cosE)
        x, y = plek(-2.8, 29); px(x - 1, y - 1, 3, 3, inkt); px(x - 1, y - 1, 1, 1, '#ffffff' if wit else '#8c78b8'); px(x - 1.5, y - 1.5, 4, 1, C[LIJF][1 if wit else 5]); x, y = plek(-10.6, 23.6); px(x, y, 2, 1, C[LIJF][0]); x, y = plek(-9.4, 20.8); px(x, y, 5, 1, C[LIJF][1 if wit else 0])
    return d
# ---------- bord en tafel ----------
EIK = ['#24100c', '#442014', '#6c3820', '#985830', '#c48448', '#ecb870', '#ffe0a0']; RV = 10
NOOT = ['#24100a', '#3a1c10', '#542c18', '#6e3e22', '#8a5430', '#a46c40']; AHORN = ['#a8743c', '#c8965a', '#dcb27a', '#ecca98', '#f8e0b8', '#fff2d8']; BIES = ['#5c3410', '#9c6820', '#d8a040', '#f8d070', '#fff0b0']
def hout(d, zaad, ligt, sch=1.): # echte houtnerf: jaarringen in lange vlammen, met fijne poriën erin. 0..1, om 0.5 heen
    x, y = (d.xx, d.yy) if ligt else (d.yy, d.xx); r = np.random.default_rng(zaad); o = r.random(4) * 200; e = Doek(d.w + 8, d.h + 8); n = lambda a, b, z, l=2: (e.ruis(a, b, z, l) if ligt else e.ruis(b, a, z, l))[:d.h, :d.w]
    hart = (y - d.h * (r.random() * 1.6 - .3)) / sch; ring = np.hypot(hart, (x - o[0] * 3) * .05 / sch) * .34 + n(120, 22, zaad + 5) * 5; vlam = .5 + .5 * np.sin(ring * 2 * math.pi * .35); return np.clip(.5 + (vlam ** 2 - .4) * .34 + (n(60, 1.6, zaad + 9) - .5) * .5 + (n(9, 1.1, zaad + 13, 1) - .5) * .2, 0, 1)
def bord():
    v, vh, rb, rv, dk = VB * F, VH * F, RB * F, RV * F, DIK * F; b, h = 8 * v + 2 * rb, 8 * vh + 2 * rv + dk; d = Doek(b, h); x, y = d.xx, d.yy; top = y < h - dk; H = h - dk; dx, dy = np.minimum(x, b - 1 - x), np.minimum(y, H - 1 - y); schuin = dx / rb < dy / rv; diep = np.minimum(dx / rb, dy / rv) # 0 = buitenrand, 1 = tegen de vakken
    glans = np.exp(-((x * .55 + y - b * .3) / (b * .26)) ** 2) * .16; l = np.where(schuin, hout(d, 41, False, 2.4), hout(d, 42, True, 2.4)) * .62 + .16 + glans; d.zet(top, verloop(l, NOOT, d.b)); d.zet(top & (np.abs(dx / rb - dy / rv) < .035) & (diep < .8), NOOT[0], .6)
    lijn = lambda p, c, k=1.: d.zet(top & (np.minimum(dx - round(p * rb), dy - round(p * rv)) == 0), c, k) # een lijn rondom, p = hoe ver naar binnen
    lijn(0, '#c08850'); lijn(1 / rv, '#a46c40', .8); lijn(2 / rv, NOOT[1], .5); m = top & (diep >= .78) & (diep < .9); blok = ((np.where(schuin, y, x) // 4) % 2) < 1; d.zet(m, np.where(blok[..., None], verloop(l + .25, AHORN, d.b), verloop(l - .1, NOOT[:4], d.b))); lijn(.72, BIES[2]); lijn(.77, NOOT[0]); lijn(.9, NOOT[0]); lijn(.95, BIES[3]) # ingelegde bies
    d.zet(top & (x > b - 3), NOOT[1], .7); r = np.random.default_rng(12)
    for j in range(8):
        for i in range(8):
            X, Y = rb + i * v, rv + j * vh; q = Doek(v, vh); k = (i + j) % 2; n = hout(q, 100 + j * 8 + i, bool(k), 1.5); C = NOOT if k else AHORN; g = glans[Y:Y + vh, X:X + v]; w = n * (.5 if k else .46) + (.34 if k else .3) + float(r.random() - .5) * .12 + g; c = verloop(w, C, q.b)
            for m, kl, a in ((q.yy < 1, '#ffffff', .16), (q.xx < 1, '#ffffff', .1), (q.yy >= vh - 1, '#1c0806', .5), (q.xx >= v - 1, '#1c0806', .5)): c = np.where(m[..., None], c * (1 - a) + hx(kl) * a, c)
            d.a[Y:Y + vh, X:X + v] = c
    m = (x >= rb) & (x < b - rb) & (y >= rv) & (y < H - rv); d.zet(m & (y < rv + 3), '#140604', .35); d.zet(m & (x < rb + 2), '#140604', .25) # de vakken liggen iets dieper dan de rand
    d.zet(~top, verloop(hout(d, 77, True, 2) * .5 + .3 - (y - H) / dk * .32, NOOT, d.b)); d.zet(y == H, '#c08850', .8); d.zet((y == H + 1), NOOT[4], .6); d.zet(y >= h - 2, '#120604')
    for i in range(19): # uitgesneden puntmutsen en paddenstoelen, ingelegd met messing
        cx = round(32 + i * (b - 64) / 18); Y = H + 5
        if i % 2: d.ovaal(cx, Y + 3.5, 6.4, 4.2, BIES[1]); d.zet(d.el(cx, Y + 3, 5.6, 3.6) & (y < Y + 5), BIES[3]); d.rect(cx - 7, Y + 5, 15, 4, NOOT[2]); d.rect(cx - 2, Y + 5, 4, 5, BIES[2]); d.rect(cx - 2, Y + 5, 1, 5, BIES[4]); d.rect(cx - 3, Y + 1, 2, 1, BIES[4])
        else: d.poly([(cx, Y - 1), (cx + 7, Y + 9), (cx - 7, Y + 9)], BIES[2]); d.poly([(cx, Y - 1), (cx, Y + 9), (cx - 7, Y + 9)], BIES[3]); d.lijn(cx, Y - 1, cx - 6, Y + 8, BIES[4]); d.rect(cx - 7, Y + 9, 15, 1, NOOT[0])
    for sx in (0, 1): # koperen hoeken met een schroefje
        for sy in (0, 1):
            u, w = (b - 1 - x if sx else x), (H - 1 - y if sy else y); m = top & (u + w < 19) & (u >= 1) & (w >= 1); d.zet(m, verloop(.62 - (x * .5 + y - (b * .5 * sx + H * sy)) / 60, BIES, d.b)); d.zet(m & (u + w == 18), BIES[0]); d.zet(m & ((u == 1) | (w == 1)), BIES[4]); d.zet(np.hypot(u - 6, w - 6) < 2.4, BIES[1]); d.zet(np.hypot(u - 5.6, w - 5.6) < 1.2, BIES[4])
    return d
def blad(): # de kroegtafel: donkere, rustige planken met wat kringen en gekerfde mutsen
    w, h = 1040 * F, 440 * F; d = Doek(w, h); N = ['#0e0606', '#1a0b08', '#2a130c', '#3c1e12', '#52301c', '#6c4428']; dik = 58 * F; j = (d.yy // dik).astype(int); u = d.yy % dik
    l = np.zeros((h, w))
    for k in range(j.max() + 1): m = j == k; e = Doek(w, dik); q = hout(e, 300 + k * 7, True, 5); q = np.vstack([q, q])[:dik]; a = k * dik; n = min(dik, h - a); l[a:a + n] = q[:n] * .42 + .3 + ((k * 37) % 10 - 5) * .011
    d.zet(l > -1, verloop(l, N, d.b)); d.zet(u < 2, N[0]); d.zet((u >= 2) & (u < 3), N[4], .5); d.zet(u >= dik - 2, N[0], .6)
    for k in range(j.max() + 1): X = int((k * 733 + 260) % w); m = (j == k) & (np.abs(d.xx - X) < 1); d.zet(m, N[0]); [d.zet(np.hypot(d.xx - X - s_, u - y_) * (j == k) + (j != k) * 99 < 4, N[0], .8) for s_ in (-14, 14) for y_ in (20, dik - 20)]
    X, Y = d.xx / F, d.yy / F
    for x, y in ((180, 150), (860, 128), (212, 330), (905, 300), (90, 250)): e = np.hypot(X - x, (Y - y) * 1.35); d.zet((np.abs(e - 19) < .9) & (d.ruis(9, 9, int(x)) > .42), N[0], .45)
    e = np.hypot((X - 1040 * .42) / 470, (Y - 440 * .4) / 260); d.a *= np.clip(1.5 - e * .9, .3, 1.45)[..., None] * np.array([1.12, .98, .88]); return d
def spul(): # wat er naast het bord staat: bierpul, kaars in een fles, schaaltje drop en een sok van Kees
    p = Maat(38, 44, F); GL = ['#7c3c08', '#b86410', '#e89420', '#fcc040', '#ffe488']; p.buis(5, 12, 22, 27, GL, ([0, .12, .3, .5, .75, 1], [.4, .95, .7, .55, .35, .1])); p.zet(p.el(16, 39, 11, 4), GL[1]); [p.buis(x, 14, 2, 24, GL[2:], MAT, None, -.1) for x in (9, 15, 21)]; p.ovaal(16, 12, 12, 5, RAND); p.bol(16, 11, 11, 4.4, ['#d8c4a0', '#f0e4cc', '#fffaf0', '#ffffff'], None, 1.1); [p.bol(x, y, r, r * .8, ['#d8c4a0', '#f0e4cc', '#fffaf0', '#ffffff'], None, 1.1) for x, y, r in ((9, 9, 4), (15, 7, 5), (22, 9, 4), (7, 15, 2.4), (24, 14, 2))]
    p.zet((np.abs(np.hypot((p.X - 27) / 8, (p.Y - 24) / 9) - .82) < .19) & (p.X > 26), '#fcd070'); [p.rect(8 + k * 5, 24 + k * 4, 1, 1, '#ffffff') for k in range(3)]; p.rand()
    k = Maat(30, 62, F); FL = ['#0c2014', '#184028', '#2c6840', '#509860', '#98d898']; k.bol(14, 50, 12, 8, FL, RAND, .95); k.buis(4, 30, 21, 20, FL, METAAL); k.bol(14, 31, 10.4, 7, FL, None, 1); k.buis(10, 16, 9, 14, FL, METAAL); k.buis(11, 5, 7, 13, ['#b8a07c', '#e0cca4', '#f8ecd0', '#ffffff'], MAT); [k.rect(x, y, 2, l, c) for x, y, l, c in ((9, 15, 12, '#f8ecd0'), (13, 15, 18, '#fff8e8'), (18, 14, 9, '#e0cca4'), (16, 16, 6, '#f8ecd0'))]; k.rect(9, 40, 11, 8, '#e8d8b0'); k.rect(9, 40, 11, 1, '#fff8e0'); k.poly([(14, 41), (17, 46), (11, 46)], '#c03828'); k.rect(14, 3, 1, 3, '#241410'); k.rand()
    c = Maat(50, 30, F); BL = ['#1c2c50', '#345088', '#5c80b8', '#94b8dc', '#dcf0ff']; c.bol(24, 17, 22, 10.5, BL, RAND, .95); c.ovaal(24, 13, 21, 8, BL[4]); c.ovaal(24, 13.6, 19, 6.8, '#14101c'); r = np.random.default_rng(3)
    for i in range(30): a, q = r.random() * 6.28, r.random() ** .5; x, y = 24 + math.cos(a) * q * 15, 11 + math.sin(a) * q * 4.6 - (1 - q) * 3; c.bol(x, y, 2.6, 2, ['#0c0814', '#281c38', '#54446c', '#c0b4d8'] if i % 7 else ['#5c1420', '#a02c38', '#e06060', '#ffc0b0'], '#08040c', 1.02)
    [c.rect(6 + 5 * i, 22 + (0, 1, 2, 3, 3, 2, 1, 0)[i], 2, 1, BL[4]) for i in range(8)]; c.rand()
    s = Maat(44, 34, F); RO = ['#5c1420', '#8c2430', '#c04440', '#e87864']; WI = ['#a89888', '#d0c4b0', '#f0e8d8', '#ffffff']; m = s.vlak([(3, 3), (15, 2), (17, 15), (34, 18), (41, 23), (39, 30), (30, 32), (12, 29), (5, 22)]); u = np.where(s.Y < 18, s.Y, s.X * .8 + 4); st = (u // 5) % 2 < 1; L = .8 - (s.X - 3) / 70 - (s.Y) / 90 + s.ruis(3, 2, 6) * .2; s.zet(m, np.where(st[..., None], s.trap(L, RO), s.trap(L, WI))); s.zet(m & (s.X > 34), s.trap(L + .1, RO)); s.zet(m & (np.hypot(s.X - 8, s.Y - 25) < 6), s.trap(L, RO)); s.rect(2, 2, 14, 3, '#c04440'); s.rect(2, 2, 14, 1, '#e87864'); s.rand(); return dict(pul=p, kaars=k, drop=c, sok=s)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor() as ex: Q = dict(zip(STUK, ex.map(maak, STUK.values())))
    sb, sv, sw = SB * F, SV * F, SW * F; v = Doek(sb * 6, sv * 4); w = Doek(sw * 6, sv)
    for i, n in enumerate(STUK):
        for j, kl in enumerate(KL): d = kleurop(Q[n], n, kl); v.a[j * sv:(j + 1) * sv, i * sb:(i + 1) * sb] = d.a; v.al[j * sv:(j + 1) * sv, i * sb:(i + 1) * sb] = d.al
        w.a[:, i * sw:(i + 1) * sw] = hx('#0c0410'); w.al[:, i * sw:(i + 1) * sw] = np.floor(Q[n]['sch'] * 10 + w.b[:, :sw] * .6) / 10 * 128
    v.img().save(f'{UIT}/stukken.webp', lossless=True); w.img().save(f'{UIT}/schaduw.webp', lossless=True); bord().img().save(f'{UIT}/bord.webp', lossless=True); blad().img().convert('RGB').save(f'{UIT}/tafel.webp', quality=88, method=6)
    print(vel('../schaak/spul', spul(), 190 * F))
