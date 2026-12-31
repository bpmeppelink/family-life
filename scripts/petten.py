# De petten van Jordy: kleuren en zelf getekende emblemen (geen merken of clublogo's: het spel is openbaar). Gebruikt door helden.py, held_delen.py.
# kleur = donker naar licht, stip = kleuren van het embleem op het kleine figuur [rand, midden]. Het kleine poppetje staat in src/game/kleren.js.
import math
from PIL import Image, ImageDraw
PETTEN = {
    'pet': dict(kleur=['#0c0c12', '#181a22', '#262a34', '#383d4a', '#525868'], stip=['#c4ccd8', '#ffffff']),
    'petrood': dict(kleur=['#28060e', '#480c18', '#6c1424', '#8c2234', '#b04050'], stip=['#f4ead4', '#2c9c98']),
    'petgroen': dict(kleur=['#06180f', '#0c2c1c', '#16442c', '#24603e', '#448460'], stip=['#e8d8a8', '#e8d8a8']),
    'petblauw': dict(kleur=['#080e24', '#101c40', '#1c2e60', '#2c4480', '#5070a8'], stip=['#f4f0e4', '#f09040']),
    'petgeel': dict(kleur=['#4c2c08', '#7c4c0c', '#b07818', '#d49c2c', '#f0c45c'], stip=['#ffffff', '#d02c28']),
}
B, N, Z = 44, 40, 12 # maat van het embleem in pixels, getekend op Z keer zo groot
def embleem(k, breed=B, hoog=N):
    im = Image.new('RGBA', (B * Z, N * Z)); d = ImageDraw.Draw(im); s = lambda p: [(x * Z, y * Z) for x, y in p]
    P = lambda p, c: d.polygon(s(p), fill=c); L = lambda p, c, w: (d.line(s(p), fill=c, width=int(w * Z), joint='curve'), [d.ellipse(((x - w / 2) * Z, (y - w / 2) * Z, (x + w / 2) * Z, (y + w / 2) * Z), fill=c) for x, y in p]); E = lambda x, y, a, b, c: d.ellipse(((x - a) * Z, (y - b) * Z, (x + a) * Z, (y + b) * Z), fill=c)
    if k == 'pet': # doodshoofd met hoofddoek en ooglapje, twee sabels erachter
        W, G, I = '#f4f6fa', '#a8b0c0', '#0c0c12'
        for q in (-1, 1): X = lambda x: 22 + q * x; L([(X(-15), 33), (X(-4), 25), (X(8), 13), (X(16), 3)], G, 2.6); L([(X(-10), 34), (X(-15), 28)], W, 2.2); L([(X(-16), 34), (X(-18), 37)], W, 2.4)
        E(22, 18, 11.6, 12, I); P([(14, 22), (30, 22), (28.5, 33), (15.5, 33)], I); E(22, 18, 10, 10.4, W); P([(16, 24), (28, 24), (27, 31.5), (17, 31.5)], W)
        P([(11.6, 15.5), (12.6, 9), (17, 5.6), (22, 4.8), (27, 5.6), (31.4, 9), (32.4, 15.5), (22, 12.6)], '#b8202c'); P([(31, 12), (38, 11), (36.5, 15), (39, 19), (32, 16)], '#b8202c'); [E(x, y, 1, 1, W) for x, y in ((17, 9.4), (22, 8.6), (27, 9.4))]
        E(17.6, 20, 2.9, 3.2, I); E(26.6, 20, 3.4, 3.4, I); L([(29, 18), (32, 14.6)], I, 1.2); P([(22, 22.6), (20.4, 26), (23.6, 26)], I); [L([(x, 28.4), (x, 32)], I, 1) for x in (19.4, 22, 24.6)]
    elif k == 'petrood': # verentooi met kralenband, zonder gezicht
        for i in range(-5, 6):
            a = i * .29; u, v = math.sin(a), -math.cos(a); r = 25 - abs(i) * .5; bx, by = 22 + u * 9, 31 + v * 7; tx, ty = 22 + u * r * .82, 31 + v * r * 1.12; mx, my = (bx + tx) / 2, (by + ty) / 2; n = (-v * 2.5, u * 2.5)
            P([(bx, by), (mx + n[0], my + n[1]), (tx + n[0] * .7, ty + n[1] * .7), (tx + u * 2, ty + v * 2), (tx - n[0] * .7, ty - n[1] * .7), (mx - n[0], my - n[1])], '#f8f0dc' if i % 2 == 0 else '#e4d4b0')
            qx, qy = bx + (tx - bx) * .72, by + (ty - by) * .72; P([(qx + n[0] * .9, qy + n[1] * .9), (tx + n[0] * .7, ty + n[1] * .7), (tx + u * 2, ty + v * 2), (tx - n[0] * .7, ty - n[1] * .7), (qx - n[0] * .9, qy - n[1] * .9)], '#2c1c18'); P([(tx + n[0] * .8 - u * 2.4, ty + n[1] * .8 - v * 2.4), (tx + n[0] * .6, ty + n[1] * .6), (tx + u * 2, ty + v * 2), (tx - n[0] * .6, ty - n[1] * .6), (tx - n[0] * .8 - u * 2.4, ty - n[1] * .8 - v * 2.4)], '#f8f0dc')
        P([(10, 33), (11, 26), (16, 22), (22, 20.6), (28, 22), (33, 26), (34, 33), (28, 29), (22, 27.6), (16, 29)], '#1c8c8c')
        for i in range(-3, 4): x, y = 22 + i * 3.3, 24.4 + i * i * .42; P([(x - 1.5, y), (x, y - 1.9), (x + 1.5, y), (x, y + 1.9)], '#f8c040' if i % 2 else '#fff4dc')
        for q in (-1, 1): E(22 + q * 12, 32, 2.4, 2.4, '#f8c040'); L([(22 + q * 12.4, 34), (22 + q * 13, 38)], '#f8f0dc', 2.4); P([(22 + q * 11.8, 37), (22 + q * 14.4, 37), (22 + q * 13.4, 40)], '#2c1c18')
    elif k == 'petgroen': # hertenkop met gewei
        G, D = '#ecdcb0', '#0c2c1c'
        for q in (-1, 1):
            X = lambda x: 22 + q * x; L([(X(3), 20), (X(8), 15), (X(13), 11), (X(14.5), 3)], G, 2.2); L([(X(8), 15), (X(7), 6)], G, 2); L([(X(12.4), 11.4), (X(18.5), 8)], G, 2); L([(X(5), 18), (X(12), 18)], G, 1.7); P([(X(4), 22), (X(13), 21), (X(10), 26), (X(5), 26)], G)
        P([(16, 21), (22, 18.6), (28, 21), (27.6, 28), (25, 36), (22, 38.6), (19, 36), (16.4, 28)], G); [E(22 + q * 3.4, 26.4, 1.2, 1.5, D) for q in (-1, 1)]; P([(19.8, 34), (24.2, 34), (22, 37)], D)
    elif k == 'petblauw': # molen met een ondergaande zon
        W, D = '#f8f4e8', '#101c40'; E(22, 25, 13.5, 13.5, '#f09040'); P([(0, 32), (44, 32), (44, 40), (0, 40)], (0, 0, 0, 0)); P([(17.6, 15), (26.4, 15), (29.4, 34), (14.6, 34)], D); P([(18.6, 16), (25.4, 16), (28, 34), (16, 34)], W); P([(17, 16.4), (18.6, 11.4), (25.4, 11.4), (27, 16.4)], W)
        for a in (.5, .5 + math.pi / 2, .5 + math.pi, .5 + math.pi * 1.5):
            u, v = math.cos(a), math.sin(a); T = lambda r, o: (22 + u * r - v * o, 15 + v * r + u * o); P([T(3, -.8), T(17.4, -.8), T(17.4, 4.6), T(4, 4.6)], D); P([T(4.6, .6), T(16.6, .6), T(16.6, 3.8), T(4.6, 3.8)], W); L([T(0, 0), T(17, 0)], W, 1.4)
        E(22, 15, 1.8, 1.8, '#f09040'); P([(20, 34), (20, 28), (24, 28), (24, 34)], D); L([(8, 35), (36, 35)], W, 1.6); L([(13, 38), (31, 38)], W, 1.4)
    else: # kip
        W, I, R = '#fffaf0', '#4c2c08', '#d02c28'
        def lijf(o, c): P([(7 - o, 12 - o), (13, 18 - o), (20, 20 - o), (25, 10 - o), (30, 7 - o), (35 + o, 11), (34 + o, 18), (34 + o, 25), (28 + o, 32 + o), (18, 33 + o), (10 - o, 27 + o), (6 - o, 19)], c)
        [E(x, y, 2.8, 2.8, I) for x, y in ((27, 6), (30.6, 4.6), (34, 6.6))]; [E(x, y, 1.9, 1.9, R) for x, y in ((27, 6), (30.6, 4.6), (34, 6.6))]; lijf(1.3, I); [L([(x, 31), (x, 37), (x + 4, 38)], I, 1.8) for x in (18, 25)]; lijf(0, W); P([(34, 12), (40.5, 14.6), (34, 16.8)], '#f08018'); E(34.4, 19, 1.7, 2.5, R); E(31, 12, 1.4, 1.5, I); L([(14, 21), (18, 27), (25, 25)], '#c89c5c', 1.6)
    return im.resize((breed, hoog), Image.BOX)
