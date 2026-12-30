# De pooltafel van dichtbij: vloer van de mancave, tafel met zes kleuren laken. Gebruik: python3 scripts/pooltafel.py (vanuit de hoofdmap; node en fonttools nodig)
# De maten komen uit src/game/poolmaten.js. Drie keer zo groot getekend met hoogte, licht en schaduw, en daarna teruggebracht tot pixels, net als de flipperkast.
import json, math, os, subprocess
import numpy as np
from PIL import Image, ImageDraw
from flipperkast import ruis, verloop, meng, glad, vaag, licht, klein, tekst, nar, hx, toren, S
UIT = 'src/images/pool'; os.makedirs(UIT, exist_ok=True)
G = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import * as b from './src/game/poolmaten.js'; console.log(JSON.stringify({...b, kleurVan: 0, soort: 0}))"], capture_output=True, text=True, check=True).stdout)
TW, TH, L, HK, MD, GAT = G['TW'], G['TH'], G['LIJST'], G['HOEK'], G['MIDDEN'], G['GATEN']; W, H = TW + 2 * L, TH + 2 * L
ras = lambda w, h: [(q.astype(np.float32) + .5) / S for q in np.mgrid[0:h * S, 0:w * S][::-1]]
X, Y = ras(W, H); x, y = X - L, Y - L # x, y = maten van het speelvlak
def veel(p): i = Image.new('L', (W * S, H * S)); ImageDraw.Draw(i).polygon([((a + L) * S, (b + L) * S) for a, b in p], fill=255); return np.array(i) > 0
def rond(a, b, w, h, r): q = np.hypot(np.maximum(np.abs(X - a - w / 2) - w / 2 + r, 0), np.maximum(np.abs(Y - b - h / 2) - h / 2 + r, 0)) - r; return q # afstand tot een vak met ronde hoeken
LAKEN = dict(groen=['#03241a', '#07462e', '#0f7044', '#239a5c'], blauw=['#061c3a', '#0a386c', '#14589a', '#2f84c4'], rood=['#30060f', '#5e0f1e', '#8e1e30', '#bc3c46'], paars=['#1e0a36', '#3c1864', '#5e2c90', '#8850b8'], grijs=['#1c2028', '#383e4a', '#585f6c', '#808894'], nacht=['#060a20', '#101a40', '#1c2e62', '#345090'])
BW = 7.5 # breedte van de rubberen band
def banden(): # veelhoeken van de zes banden, met de schuine kanten bij de gaten
    u = []; M = TW / 2
    for a, b in ((HK, M - MD), (M + MD, TW - HK)):
        ka, kb = (-BW, 2.6) if a == HK else (-2.6, BW)
        u += [[(a, 0), (b, 0), (b + kb, -BW), (a + ka, -BW)], [(a, TH), (b, TH), (b + kb, TH + BW), (a + ka, TH + BW)]]
    return u + [[(0, HK), (0, TH - HK), (-BW, TH - HK + BW), (-BW, HK - BW)], [(TW, HK), (TW, TH - HK), (TW + BW, TH - HK + BW), (TW + BW, HK - BW)]]
def hout(X, Y, langs, zaad): # donker mahonie met nerf in de lengte
    a, b = (X, Y) if langs else (Y, X); n = ruis(a / 9, b, 2.2, zaad, 3); m = ruis(a / 40, b + ruis(a, b, 60, zaad + 9, 2) * 6, 5, zaad + 4, 3); v = .5 * n + .5 * m
    return verloop(v, [(.2, '#2c0c0c'), (.4, '#5c1f14'), (.52, '#863420'), (.64, '#ac4c28'), (.8, '#d47c40')])
def tafel(kl):
    C = LAKEN[kl]; hoog = np.zeros(X.shape, np.float32); al = np.clip(-rond(1, 1, W - 2, H - 2, 15) * 1.4 + .5, 0, 1)
    # laken: fijn weefsel en drie warme lichtplekken van de lamp erboven
    lamp = sum(np.exp(-(((x - TW * q) / 92) ** 2 + ((y - TH / 2) / 88) ** 2)) for q in (.2, .5, .8)); lamp = lamp / lamp.max(); weef = ruis(x, y, 1.1, 3, 1) * .5 + ruis(x, y, 14, 8, 3) * .5
    v = .2 + .62 * lamp + (weef - .5) * .16; out = verloop(v, [(0, C[0]), (.35, C[1]), (.72, C[2]), (1, C[3])]) + (lamp ** 2)[..., None] * np.array([22, 16, 2], np.float32)
    # geborduurd embleem: de kerk van Ezinge, met naam
    i = Image.new('L', (W * S, H * S)); d = ImageDraw.Draw(i); cx, cy = (L + TW / 2) * S, (L + TH / 2) * S
    d.ellipse([cx - 46 * S, cy - 46 * S, cx + 46 * S, cy + 46 * S], outline=255, width=2 * S); d.ellipse([cx - 42 * S, cy - 42 * S, cx + 42 * S, cy + 42 * S], outline=150, width=S); toren(d, cx - 25 * S, cy + 14 * S, .88 * S, 255, 0); d.rectangle([cx - 32 * S, cy + 14 * S, cx + 32 * S, cy + 15.5 * S], fill=255); tekst(i, L + TW / 2, L + TH / 2 + 25, 'EZINGE', 17, 255)
    e = nar(i) / 255; draad = .75 + .25 * np.sin((x + y) * 2.4); out = meng(out, hx('#e0b040') if kl == 'nacht' else hx(C[0]) * .8, e * draad * .55)
    for q in (TW * .25,): out = meng(out, hx(C[3]), (np.abs(x - q) < .5) * .32 * ((y > 0) & (y < TH)))
    for a, b in ((TW * .72, TH / 2), (TW * .25, TH / 2)): out = meng(out, hx(C[0]), (np.hypot(x - a, y - b) < 2.2) * .8); out = meng(out, hx('#f8f0d8'), (np.hypot(x - a, y - b) < 1.1) * .75)
    # houten rand, dan de band van rubber met laken eroverheen
    buiten = (x < -BW) | (x > TW + BW) | (y < -BW) | (y > TH + BW); langs = (np.minimum(y + L, H - L - y) < np.minimum(x + L, W - L - x)); wd = np.where(langs[..., None], hout(X, Y, True, 21), hout(X, Y, False, 41)); out = np.where(buiten[..., None], wd, out)
    r = -rond(1, 1, W - 2, H - 2, 15); hoog = np.where(buiten, 5.5 + 2.2 * np.sqrt(np.clip(1 - np.clip(1 - r / 5, 0, 1) ** 2, 0, 1)), hoog); bd = np.zeros(X.shape, bool)
    for p in banden(): bd |= veel(p)
    diep = np.maximum.reduce([-x, x - TW, -y, y - TH]); bk = verloop(.42 + .4 * lamp + .35 * (1 - np.abs(diep / BW - .55) * 1.6) + (weef - .5) * .12, [(0, C[0]), (.35, C[1]), (.75, C[2]), (1.05, C[3])]); out = np.where(bd[..., None], bk, out); hoog = np.where(bd, 2.2 + 2.6 * np.clip(diep / BW, 0, 1) ** .5, hoog)
    lijst = np.abs(diep - BW) < .7; out = np.where((lijst & (r > 3))[..., None], hx('#24080a'), out)
    # parelmoeren ruitjes
    for q in [TW * k / 8 for k in (1, 2, 3, 5, 6, 7)]:
        for b in (-14.6, TH + 14.6): out, hoog = ruit(out, hoog, q, b)
    for q in (TH * .25, TH * .5, TH * .75):
        for a in (-14.6, TW + 14.6): out, hoog = ruit(out, hoog, a, q)
    # koperen beslag en leren gaten
    for k, (a, b, g, _) in enumerate(GAT):
        D = np.hypot(x - a, y - b); m = k % 3 == 1; plaat = (D < g + 5.4) & buiten if m else (np.hypot(x - a, y - b) < g + 8) & buiten & (r > 0)
        kop = verloop(.5 + .5 * np.sin((x - a) * .16 + (y - b) * .28 + 1) + (ruis(x, y, 3, 60 + k, 2) - .5) * .2, [(0, '#6c3c10'), (.35, '#b87820'), (.7, '#ecbc50'), (1, '#fff0b0')]); out = np.where(plaat[..., None], kop, out); hoog = np.where(plaat, 8.2, hoog)
        rnd = D < g + 2.6; leer = verloop(ruis(x, y, 2, 80 + k, 2), [(.2, '#180c0c'), (.8, '#4c2a20')]); out = np.where((rnd & (buiten | bd | (diep > -1)))[..., None], leer, out); hoog = np.where(rnd & (diep > -1), 6 - np.abs(D - g - 1) * .8, hoog)
        gat = D < g; dg = np.clip((g - D) / g, 0, 1); net = ((np.abs(((x + y) * .28) % 1 - .5) < .09) | (np.abs(((x - y) * .28) % 1 - .5) < .09)) * np.clip(1 - dg * 1.5, 0, 1) * (y - b > -2); z = verloop(dg, [(0, '#1c1010'), (.3, '#0c0608'), (1, '#040204')]); z = meng(z, hx('#8c6840'), net * .5); out = np.where(gat[..., None], z, out); hoog = np.where(gat, 0, hoog)
        if not m: # schroefje in de hoek
            sx, sy = (-L + 7 if a < 0 else TW + L - 7), (-L + 7 if b < 0 else TH + L - 7)
            if 0: out = meng(out, hx('#7c4810'), np.hypot(x - sx, y - sy) < 1.6)
    gaten = np.minimum.reduce([np.hypot(x - a, y - b) - g for a, b, g, _ in GAT]) < 0; out = np.where(gaten[..., None], out, licht(out, hoog, .55, .3)); return klein(out, al, stap=8)
def ruit(out, hoog, a, b):
    d = np.abs(x - a) / 2.6 + np.abs(y - b) / 2.6 if abs(b) > 0 else 0; m = d < 1; p = verloop(.5 + .4 * np.sin((x - a) * 1.1 - (y - b) * .8), [(0, '#b8c8d8'), (.5, '#f4f0e8'), (1, '#ffe8f0')]); out = np.where((d < 1.45)[..., None], hx('#2c0c0c'), out); return np.where(m[..., None], p, out), hoog
def vloer():
    w, h = 900, 520; X, Y = ras(w, h); pl = np.floor(Y / 26); of = (pl * 97) % 140; vak = np.floor((X + of) / 150); toon = np.sin(pl * 12.9 + vak * 78.2) * .5 + .5
    v = .25 + .35 * ruis(X / 10, Y, 2.4, 5, 3) + .25 * ruis(X / 30, Y, 7, 9, 2) + .16 * toon; out = verloop(v, [(.2, '#1c0c0e'), (.45, '#3c1c18'), (.65, '#643020'), (.9, '#94502c')])
    naad = (Y % 26 < .9) | (((X + of) % 150) < .9); out = np.where(naad[..., None], hx('#10060a'), out); out = np.where(((Y % 26 > .9) & (Y % 26 < 1.8))[..., None], out * 1.25, out)
    # kleed onder de tafel
    kx, ky = np.abs(X - w / 2) - 268, np.abs(Y - h / 2) - 160; k = np.maximum(kx, ky); kl = (k < 0); rand = -k; p = (np.abs((X % 22) - 11) + np.abs((Y % 22) - 11)); kc = np.select([rand < 3, rand < 6, rand < 17, rand < 20], [0, 1, 2, 1], 3)
    K = np.array([hx(c) for c in ('#d8a850', '#5c1430', '#1c3050', '#7c1c34')]); r = K[kc]; r = np.where(((kc == 2) & (p < 7))[..., None], hx('#d8a850'), r); r = np.where(((kc == 3) & (p > 17))[..., None], hx('#9c3040'), r); r = np.where(((kc == 3) & (p < 4))[..., None], hx('#d8a850'), r); r = r * (.72 + .45 * ruis(X, Y, 1.6, 31, 2))[..., None]
    fr = (kx < 6) & (kx >= 0) & (ky < 0) & (Y % 3 < 1.8); out = np.where(kl[..., None], r, out); out = np.where(fr[..., None], hx('#c8a058') * .7, out)
    # lamplicht: warm in het midden, donker langs de kant; en de schaduw van de tafel
    lm = np.exp(-(((X - w / 2) / 330) ** 2 + ((Y - h / 2) / 200) ** 2)); sch = vaag(((np.abs(X - w / 2 - 5) < W / 2 - 2) & (np.abs(Y - h / 2 - 9) < H / 2 - 2)).astype(np.float32), 16); out = out * (.2 + .85 * lm)[..., None] * np.array([1.08, .96, .9]) * (1 - .8 * sch)[..., None] + (1 - lm)[..., None] * np.array([9, 3, 20]); return klein(out, stap=8)
if __name__ == '__main__':
    import sys
    vloer().save(f'{UIT}/vloer.webp', lossless=True)
    for k in LAKEN: tafel(k).save(f'{UIT}/tafel-{k}.webp', lossless=True)
