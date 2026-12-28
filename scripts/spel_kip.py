# Kippensprong (studiogames.js, kip): lucht, drie rijen landschap die in elkaar overlopen, de kip en de obstakels.
# Gebruik: python3 scripts/spel_kip.py
from kunst import *
B = 528; GROEN = ['#143820', '#20542c', '#347838', '#54a044', '#88c858', '#c8ec84']
d = Doek(264, 176, '#000000'); d.zet(d.yy < 176, d.trap(d.yy / 140, ['#3078c8', '#4898e0', '#68b4f0', '#90d0f8', '#bce8fc', '#e8f8f0', '#fff4d0'], 1)); d.gloed(212, 48, 70, '#584820', 1.1, 6); d.bol(212, 48, 12, 12, ['#f8c840', '#ffe878', '#fffad0', '#ffffff'], None, 1.3); d.bewaar('kip-lucht')
v = Doek(B, 60 + 56 + 70 + 48)
def erop(q, y): v.a[y:y + q.h] = q.a.clip(0, 255); v.al[y:y + q.h] = q.al
w = Doek(B, 60); WIT = ['#88b4dc', '#b4d4ee', '#dcecf8', '#ffffff', '#ffffff']
for x, y, s in [(50, 22, 1), (150, 38, .7), (255, 18, 1.15), (350, 40, .75), (450, 26, 1)]:
    for a, b, r in [(-22, 3, 8), (-11, -3, 11), (3, -7, 13), (16, -1, 10), (26, 4, 7)]: w.bol(x + a * s, y + b * s, r * s, r * s * .85, WIT, None, 1.05)
    m = (w.yy > y + 6 * s) & (np.abs(w.xx - x) < 40); w.al[m] = 0; w.a[m] = 0
erop(w, 0)
w = Doek(B, 56); t = 26 + np.sin(w.xx / B * 4 * math.pi) * 5 + np.sin(w.xx / B * 10 * math.pi + 1) * 3; w.zet(w.yy >= t, w.trap(.62 - (w.yy - t) / 55 + w.ruis(24, 3, 4, 2, True) * .3, ['#3c7c78', '#549484', '#74b08c', '#9ccc98', '#c8e4a8']))
def kerkje(x, y): # stompe toren met zadeldak, net als de kerk van het dorp
    w.rect(x + 11, y + 12, 26, 12, '#a85c4c'); w.rect(x + 11, y + 12, 26, 1, '#d08870'); w.poly([(x + 9, y + 12), (x + 13, y + 3), (x + 35, y + 3), (x + 39, y + 12)], '#d87840'); w.rect(x + 13, y + 3, 22, 1, '#f8b070'); w.rect(x, y, 12, 24, '#b8685c'); w.rect(x, y, 3, 24, '#d88c78'); w.poly([(x - 1, y), (x + 5, y - 9), (x + 7, y - 9), (x + 12, y)], '#d87840'); w.rect(x + 4, y + 4, 4, 5, '#4c3448'); w.rect(x + 6, y - 14, 1, 5, '#4c3448'); w.rect(x + 5, y - 14, 4, 1, '#f8d050'); [w.rect(x + q, y + 15, 3, 6, '#4c4870') for q in (16, 23, 30)]
def molen(x, y):
    w.poly([(x - 4, y), (x + 5, y), (x + 9, y + 24), (x - 8, y + 24)], '#8c5c50'); w.poly([(x - 4, y), (x, y), (x - 2, y + 24), (x - 8, y + 24)], '#b88470'); w.bol(x, y, 5, 4, ['#4c5c70', '#6c8090', '#98acb8'], None); w.rect(x - 9, y + 14, 19, 1, '#f0e0c8')
    for a in (.45, 2.02, 3.59, 5.16): c, q = math.cos(a), math.sin(a); [w.lijn(x + c * r - q * k, y + q * r + c * k, x + c * (r + 1) - q * k, y + q * r + c * k, '#f8f0dc' if k else '#6c4838') for r in range(2, 17) for k in range(4 if r > 4 else 1)]
def hoeve(x, y): w.rect(x, y + 9, 34, 11, '#b0604c'); w.rect(x, y + 9, 34, 1, '#7c3c30'); w.poly([(x - 3, y + 10), (x + 5, y - 2), (x + 29, y - 2), (x + 37, y + 10)], '#c86038'); w.rect(x + 5, y - 2, 24, 1, '#f09c68'); [w.rect(x + q, y + 13, 4, 4, '#fff0b8') for q in (4, 26)]; w.rect(x + 14, y + 12, 6, 8, '#3c5c4c')
kerkje(70, 16); molen(232, 14); hoeve(330, 14); molen(455, 18)
for i in range(44): x = i * 12 + (i * 7) % 5; 58 < x < 116 or 326 < x < 372 or w.bol(x % B, 37 + (i * 5) % 4, 8, 6, ['#2c6458', '#3c7c60', '#58986c', '#80b478'], None)
w.zet(w.yy >= 40, w.trap(.45 + w.ruis(22, 4, 8, 2, True) * .5 - (w.yy - 40) / 60, ['#3c8050', '#58a058', '#80bc60', '#b0d878'])); erop(w, 60)
w = Doek(B, 70)
def boom(x, r, appels):
    w.buis(x - 3, 34, 7, 36, ['#38180c', '#6c3c1c', '#a06830', '#d09850'], MAT); w.lijn(x, 46, x - 8, 38, '#6c3c1c', 2); w.lijn(x + 1, 46, x + 9, 37, '#50280f', 2); tak = [(-.7, .1, .55), (.65, .15, .55), (0, -.35, .75), (-.35, .3, .5), (.35, .35, .5)]
    for a, b, k in tak: w.ovaal(x + a * r, 28 + b * r, k * r + 1, k * r * .92 + 1, '#0c2818')
    for a, b, k in tak: w.bol(x + a * r, 28 + b * r, k * r, k * r * .92, GROEN, None, .92)
    g = np.random.default_rng(x)
    for _ in range(80):
        a, q = g.random() * 6.28, math.sqrt(g.random()) * r * .95; px, py = int(x + math.cos(a) * q), int(26 + math.sin(a) * q * .85)
        if 0 <= py < 60 and w.al[py, px] and w.a[py, px, 1] > 60: l = -math.cos(a) * .5 - math.sin(a) * .6 + g.random() * .6; w.rect(px, py, 3, 1, GROEN[4 if l > .35 else 1]); w.rect(px + 1, py + 1, 1, 1, GROEN[5 if l > .7 else 2])
    for i in range(appels): a = i * 2.4 + x; px, py = x + math.cos(a) * r * .6, 29 + math.sin(a) * r * .5; w.rect(px, py, 3, 3, '#a01c20'); w.rect(px, py, 2, 2, '#f05848'); w.rect(px, py, 1, 1, '#ffd0b8')
for x, r, a in [(38, 21, 7), (112, 17, 0), (178, 22, 8), (258, 19, 0), (330, 21, 7), (398, 17, 0), (474, 22, 8)]: boom(x, r, a)
for x in range(4, B - 8, 11): x % 66 > 6 and w.bol(x, 67, 7, 6 + (x % 3), GROEN[:5], None)
erop(w, 116)
w = Doek(B, 48, '#000000'); rand = 9 + np.round(w.ruis(4, 400, 3, 1, True) * 4); w.zet(w.yy >= 0, w.trap(.72 - w.yy / 26 + (w.ruis(5.5, 2.5, 2, 2, True) - .5) * .8, GROEN)); aarde = w.yy >= rand; w.zet(aarde, w.trap(.5 - (w.yy - 10) / 90 + (w.ruis(11, 5, 6, 3, True) - .5) * .9, ['#2c140c', '#4c2814', '#6c3c1c', '#8c5428', '#b07840'])); w.zet(aarde & (w.yy < rand + 2), '#2c1c0c'); w.rect(0, 0, B, 1, GROEN[5]); g = np.random.default_rng(4)
for _ in range(40): x, y = int(g.integers(4, B - 10)), int(g.integers(17, 44)); r = 2 + g.random() * 2.5; w.bol(x, y, r + 1, r, ['#50402c', '#80705c', '#b0a084', '#e0d4b8'], '#24100a')
for _ in range(26): x = int(g.integers(4, B - 6)); w.lijn(x, 11, x + int(g.integers(-4, 5)), 11 + int(g.integers(5, 12)), '#a87848')
for i in range(34): x, y = int(g.integers(3, B - 5)), int(g.integers(2, 7)); c = ['#ffffff', '#ffe050', '#f890b8', '#ffffff'][i % 4]; w.rect(x - 1, y, 3, 1, c); w.rect(x, y - 1, 1, 3, c); w.rect(x, y, 1, 1, '#f0a020' if i % 4 != 1 else '#c87010')
erop(w, 186); v.bewaar('kip-rijen')
s = {}; WK = ['#8c7c84', '#b8acac', '#dcd4cc', '#f8f4ea', '#ffffff']
for n in range(4): # rennen (0-2) en springen (3): witte kip, kijkt naar rechts
    q = s[f'k{n}'] = Doek(34, 34); sp = n == 3; po = [((13, 9), (20, 5)), ((15, 5), (18, 8)), ((18, 9), (14, 6)), ((11, 7), (17, 7))][n]; y0 = [0, -1, 0, -1][n]
    for x0, (dx, dy) in ((14, po[0]), (18, po[1])): x1, y1 = dx + 1, 23 + dy - (3 if sp else 0); q.lijn(x0, 23, x1, y1, '#f0a020', 2); q.rect(x1, y1, 5, 1, '#d87810'); q.rect(x1 + 3, y1 + 1, 1, 1, '#d87810')
    q.poly([(9, 12 + y0), (0, 4 + y0), (1, 10 + y0), (0, 13 + y0), (3, 17 + y0), (9, 21 + y0)], WK[2]); q.lijn(1, 5 + y0, 8, 13 + y0, '#ffffff'); q.lijn(1, 11 + y0, 8, 16 + y0, WK[1]); q.bol(14, 17 + y0, 9.5, 7.6, WK, None, 1.05); q.poly([(16, 14 + y0), (19, 6 + y0), (26, 7 + y0), (24, 18 + y0), (18, 22 + y0)], WK[3]); q.bol(22, 8 + y0, 4.6, 4.6, WK, None, 1.1)
    if sp: q.poly([(8, 14), (3, 3), (10, 2), (18, 13), (13, 17)], WK[1]); q.poly([(9, 13), (5, 4), (10, 3), (17, 13)], '#ffffff'); [q.lijn(5 + k * 3, 4, 10 + k * 2, 13, WK[1]) for k in range(3)]
    else: q.ovaal(13, 17 + y0, 6, 4, WK[1]); q.ovaal(12.6, 16 + y0, 5.6, 3.4, '#ffffff'); [q.lijn(8 + k * 3, 18 + y0, 10 + k * 3, 19 + y0, WK[1]) for k in range(3)]
    q.rect(19, 1 + y0, 3, 4, '#e03030'); q.rect(22, 0 + y0, 2, 4, '#e03030'); q.rect(24, 2 + y0, 2, 2, '#b01c24'); q.rect(19, 1 + y0, 1, 2, '#ff8c78'); q.poly([(26, 7 + y0), (31, 9 + y0), (26, 11 + y0)], '#f8b030'); q.rect(26, 10 + y0, 3, 1, '#c87010'); q.rect(25, 11 + y0, 2, 4, '#e03030'); q.rect(23, 7 + y0, 2, 2, '#181018'); q.rect(23, 7 + y0, 1, 1, '#ffffff'); q.rect(20, 10 + y0, 2, 1, '#f8c8b8'); q.rand()
q = s['hek'] = Doek(22, 26)
for x in (3, 14): q.poly([(x - 1, 25), (x - 1, 4), (x + 2, 0), (x + 5, 4), (x + 5, 25)], RAND); q.buis(x, 4, 5, 21, HOUT, MAT, None); q.rect(x + 1, 2, 3, 2, '#ffd898')
for y in (7, 15): q.ligt(0, y, 22, 4, HOUT, MAT); [q.rect(x + 2, y + 1, 1, 1, '#24100c') for x in (3, 14)]; q.rect(0, y, 1, 4, RAND); q.rect(21, y, 1, 4, RAND)
q = s['sloot'] = Doek(28, 20); q.poly([(0, 0), (27, 0), (24, 14), (20, 19), (7, 19), (3, 14)], '#2c1c0c'); m = q.vlak([(3, 2), (24, 2), (22, 13), (18, 17), (9, 17), (5, 13)]); q.zet(m, q.trap(.85 - q.yy / 20 + (q.ruis(6, 2, 2) - .5) * .5, ['#10305c', '#1c5090', '#3080c4', '#60b4e8', '#c0ecff'])); q.rect(4, 2, 20, 1, '#f0fcff'); q.ovaal(10, 4, 3.5, 1.3, '#54a044'); q.rect(10, 4, 2, 1, '#143820'); [q.lijn(x, 3, x + k, -4, '#88c858') for x, k in ((2, -1), (25, 1))]; [q.rect(x, 0, 3, 2, '#54a044') for x in (0, 25)]
q = s['pompoen'] = Doek(24, 24); O = ['#6c2408', '#a84408', '#dc6c10', '#f89828', '#ffc868', '#fff0b8']; q.ovaal(12, 14, 11.5, 9.5, RAND)
for x, r in ((5.5, 5), (18.5, 5), (8.5, 5.6), (15.5, 5.6), (12, 5)): q.bol(x, 14, r, 8.6, O, '#8c3408', .95)
q.poly([(10, 7), (11, 1), (15, 0), (14, 7)], '#2c6c30'); q.lijn(12, 1, 12, 6, '#80c050'); q.ovaal(18, 5, 4, 2, '#347838'); q.rect(16, 4, 4, 1, '#88c858'); q.lijn(8, 6, 4, 3, '#347838'); q.rand()
vel('kip-los', s, 136)
