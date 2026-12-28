# Henk zoeken in het donker (dramagames.js, zoek): drie stukken weiland, elk in lamplicht en bij nacht, en de dingen die je vindt.
# Gebruik: python3 scripts/spel_zoek.py
from kunst import *
W, H = 264, 176; GRAS = ['#1c3018', '#2c4c20', '#40682a', '#5c8834', '#80a844', '#a8c85c', '#d0e080']; WATER = ['#14283c', '#1c3c58', '#2c587c', '#4880a4', '#84b4cc', '#d8f0f4']
def dak_huis(d, x, y): # Groninger schuur met een groot rood dak
    d.rect(x + 3, y + 17, 46, 15, '#4c2424'); d.zet((d.xx >= x + 4) & (d.xx < x + 48) & (d.yy >= y + 18) & (d.yy < y + 32), d.trap(.4 + d.ruis(3, 2, 4) * .4, ['#6c3030', '#904440', '#b05c50', '#cc7864']))
    m = d.vlak([(x, y + 19), (x + 12, y), (x + 40, y), (x + 52, y + 19)]); d.zet(m, d.trap(.35 + (d.xx % 3 == 0) * .25 + (y + 14 - d.yy) / 40 - (d.yy % 4 == 3) * .3, ['#3c1814', '#6c2c1c', '#984424', '#c06434'])); d.lijn(x + 12, y, x + 40, y, '#e08850'); d.lijn(x, y + 20, x + 52, y + 20, '#2c1014')
    d.rect(x + 20, y + 21, 12, 11, '#1c1014'); d.rect(x + 21, y + 22, 10, 10, '#2c5440'); d.lijn(x + 21, y + 22, x + 30, y + 31, '#e8e0c8'); d.lijn(x + 30, y + 22, x + 21, y + 31, '#e8e0c8')
    for q in (8, 38): d.rect(x + q, y + 22, 7, 7, '#f0e8d0'); d.rect(x + q + 1, y + 23, 5, 5, '#f8c850'); d.rect(x + q + 3, y + 23, 1, 5, '#f0e8d0')
def molen(d, x, y):
    d.poly([(x + 9, y + 12), (x + 19, y + 12), (x + 24, y + 42), (x + 4, y + 42)], '#5c3828'); d.poly([(x + 9, y + 12), (x + 13, y + 12), (x + 11, y + 42), (x + 4, y + 42)], '#84543c'); d.poly([(x + 8, y + 12), (x + 14, y + 4), (x + 20, y + 12)], '#3c4c5c'); d.rect(x + 12, y + 20, 3, 4, '#f8c850'); d.rect(x + 1, y + 30, 26, 2, '#d8ccb0')
    for a in (.5, 2.07, 3.64, 5.21):
        c, q = math.cos(a), math.sin(a)
        for t in range(3, 19): d.lijn(x + 14 + c * t, y + 9 + q * t, x + 14 + c * t - q * (4 if t > 5 else 0), y + 9 + q * t + c * (4 if t > 5 else 0), '#d8ccb0' if t % 3 else '#8c7458')
        d.lijn(x + 14, y + 9, x + 14 + c * 19, y + 9 + q * 19, '#3c241c')
def pol(d, x, y, r, h=9, cols=('#2c4c20', '#5c8834', '#a8c85c')):
    for k in range(-3, 4): d.lijn(x + k, y, x + k * 2 + r.integers(-1, 2), y - h + abs(k) * 2 + r.integers(0, 3), cols[(k + 3) % 3])
def riet(d, x, y, r):
    for k in range(5):
        a = x + k * 3 - 6 + r.integers(-1, 2); h = 15 + r.integers(0, 9); d.lijn(a, y, a + (k - 2), y - h, '#7c8c3c' if k % 2 else '#a8b058')
        if k % 2 == 0: d.rect(a + k - 3, y - h - 1, 3, 7, '#4c2814'); d.rect(a + k - 3, y - h - 1, 1, 6, '#9c6038')
def scene(n):
    d = Doek(W, H, '#000000'); r = np.random.default_rng(n + 20); yy, xx = d.yy, d.xx
    d.zet(yy < 40, d.trap(yy / 44 * .8 + (d.ruis(60, 12, n + 3, 3) - .5) * .7, ['#101834', '#1c2850', '#2c4070', '#486090', '#7088ac']))
    d.zet(yy >= 38 - 9 * d.ruis(11, 400, n + 9, 2), d.trap(d.ruis(4, 4, n), ['#14241c', '#203824', '#30502c']))
    # weiland: banen van het maaien, plukken en bloemen
    baan = np.sin((yy - 38) ** .72 * 1.9 + xx * .012 * (1 + n)) * .1; g = .36 + baan + (d.ruis(26, 9, n + 5, 3) - .5) * .7 + (yy - 40) / 420; g += ((np.random.default_rng(n).random((H, W)) > .86) * .22); land = yy >= 40; d.zet(land, d.trap(g, GRAS))
    if n == 0: dak_huis(d, 198, 14)
    if n == 1: molen(d, 214, 6)
    if n == 2: dak_huis(d, 20, 14); [d.bol(q, 44, 8, 7, ['#6c4c1c', '#a07c2c', '#d0a840', '#f0d478']) for q in (196, 211, 226)]; d.bol(211, 34, 8, 6, ['#6c4c1c', '#a07c2c', '#d0a840', '#f0d478'])
    # hek
    y0 = 58 + n * 3
    for x in range(-6 + n * 9, W, 34): d.rect(x - 1, y0 - 13, 6, 17, RAND); d.buis(x, y0 - 12, 4, 15, HOUT, MAT, None); d.rect(x, y0 - 13, 4, 1, '#ffd898')
    for q in (9, 4): d.lijn(0, y0 - q, W, y0 - q, '#8c94a0')
    # sloot
    sy = 96 + n * 8; top = sy + np.round(np.sin(xx / 34 + n) * 9) + np.round(d.ruis(5, 400, n + 40) * 2); on = top + 30; diep = yy - top
    d.zet((diep >= -5) & (yy < on + 4), d.trap(.3 + d.ruis(6, 3, n + 2) * .4, ['#24180c', '#3c2814', '#5c401c', '#80602c'])); d.zet((diep >= 0) & (yy < on), d.trap(.26 + diep / 90 + (d.ruis(22, 1.7, n + 11, 2) - .5) * .95, WATER)); d.zet((diep >= 0) & (diep < 2), '#0c1420'); d.zet((yy >= on - 1) & (yy < on), '#d8f0f4', .5)
    for i in range(9): # kroos en lelies
        x = r.integers(6, W - 6); y = top[0, x] + r.integers(7, 25); d.ovaal(x, y, 5, 2, '#24481c'); d.ovaal(x, y - .6, 4.4, 1.6, '#68a03c'); d.rect(x, y - 1, 3, 1, '#24481c')
        if i % 4 == 0: d.rect(x - 3, y - 4, 4, 3, '#f8c8dc'); d.rect(x - 2, y - 5, 2, 1, '#ffffff'); d.rect(x - 2, y - 3, 1, 1, '#f8d050')
    for i in range(8): x = int(r.integers(4, W - 4)); riet(d, x, top[0, x] + (2 if i % 2 else 31), r)
    # plankje over de sloot
    x = [150, 54, 176][n]; t = int(top[0, x]); [d.rect(x + q, t - 4 + q // 6, 5, 38, '#2c180c') or d.rect(x + q, t - 4 + q // 6, 4, 37, ['#a87040', '#c48c54', '#946034'][q // 5]) or d.rect(x + q, t - 4 + q // 6, 1, 37, '#e8b478') for q in (0, 5, 10)]
    for i in range(30): x, y = int(r.integers(2, W - 2)), int(r.integers(50, H)); (y < top[0, x] - 4 or y > top[0, x] + 44) and pol(d, x, y, r, 6 + (y - 50) // 18)
    for i in range(46):
        x, y = int(r.integers(2, W - 3)), int(r.integers(48, H - 2))
        if y < top[0, x] - 6 or y > on[0, x] + 5: d.rect(x, y, 2, 2, ['#ffffff', '#f8d848', '#f090b8'][i % 3]); d.rect(x, y + 2, 1, 2, '#2c4c20')
    for q in (0, 1): x, y = int(r.integers(20, 240)), int(r.integers(148, 168)); d.bol(x, y, 9, 5, ['#2c1c10', '#4c3018', '#6c4824', '#947040'])
    licht = d.a.copy() * np.array([1.08, 1.0, .84]); L = (d.a * [.3, .55, .15]).sum(2) / 255
    nacht = d.trap(L * .82 - .04, ['#080c20', '#0e1630', '#162244', '#22345c', '#345078', '#5478a0', '#90b4d0'], .7) * .84 + d.a * .1; lamp = (d.a[..., 0] > 235) & (d.a[..., 1] > 190) & (d.a[..., 2] < 100) & (yy < 48); nacht[lamp] = hx('#e8a838'); return licht, nacht
v = Doek(W * 2, H * 3, '#000000')
for n in range(3): l, z = scene(n); v.a[n * H:(n + 1) * H, :W] = l; v.a[n * H:(n + 1) * H, W:] = z
v.bewaar('zoek')
s = {}
d = s['schaap'] = Doek(38, 28); WOL = ['#786c68', '#a89c90', '#d0c8b8', '#f0ece0', '#ffffff']
for x in (9, 14, 23, 27): d.rect(x, 20, 3, 7, '#2c2428')
for x, y, q in [(11, 13, 7), (18, 10, 8), (25, 12, 7), (14, 16, 7), (22, 17, 7)]: d.bol(x, y, q, q - 1, WOL, None)
for x, y in [(9, 12), (14, 8), (20, 9), (26, 12), (16, 15), (22, 17), (11, 18)]: d.rect(x, y, 3, 1, '#a89c90'); d.rect(x + 2, y - 1, 1, 1, '#ffffff')
d.bol(31, 13, 5, 6, ['#241c20', '#3c3034', '#5c4c4c', '#80706c'], None); d.rect(25, 9, 5, 3, '#3c3034'); d.rect(29, 6, 5, 3, '#f0ece0'); d.rect(32, 11, 2, 2, '#f8e868'); d.rect(33, 11, 1, 2, '#1c0c14'); d.rect(33, 16, 3, 1, '#1c0c14'); d.rand()
d = s['pop'] = Doek(40, 48) # vogelverschrikker
d.buis(18, 16, 4, 31, HOUT, MAT, None); d.ligt(3, 20, 34, 3, HOUT, MAT, None); m = d.vlak([(9, 18), (31, 18), (33, 23), (27, 24), (28, 39), (12, 39), (13, 24), (7, 23)]); d.zet(m, d.trap(.45 + ((d.xx // 4 + d.yy // 4) % 2) * .3 - d.xx / 90, ['#481818', '#7c2c28', '#b04c3c', '#d87858'])); d.rect(20, 18, 1, 21, '#481818'); d.rect(14, 30, 5, 5, '#4870a0'); d.rect(14, 30, 5, 1, '#88b0d8')
for x, y in [(4, 21), (6, 24), (34, 21), (33, 24), (13, 40), (18, 41), (24, 40)]: [d.lijn(x, y, x + q, y + 5, '#e0b850') for q in (-2, 0, 2)]
d.bol(20, 12, 7, 7, ['#8c6c38', '#c09c58', '#e8cc88', '#fff0c0'], None); d.rect(16, 11, 2, 2, RAND); d.rect(22, 11, 2, 2, RAND); d.lijn(16, 15, 23, 15, '#8c3820'); [d.rect(q, 14, 1, 3, '#8c3820') for q in (17, 20, 23)]; d.rect(19, 13, 2, 2, '#e07828')
d.ovaal(20, 6, 12, 3, '#3c2818'); d.poly([(12, 5), (15, -1), (25, -1), (28, 5)], '#5c4028'); d.rect(13, 3, 15, 2, '#c83830'); d.rect(15, 0, 4, 3, '#80603c'); d.rand()
d = s['kikker'] = Doek(18, 14); K = ['#1c4818', '#347028', '#58a038', '#90d058', '#d0f8a0']; d.bol(9, 9, 6, 4, K, None); d.bol(5, 5, 2.4, 2.4, K, None); d.bol(12, 5, 2.4, 2.4, K, None); d.rect(5, 5, 1, 1, RAND); d.rect(12, 5, 1, 1, RAND); d.ovaal(3, 11, 2.5, 1.5, '#347028'); d.ovaal(14, 11, 2.5, 1.5, '#347028'); d.lijn(6, 9, 11, 9, '#1c4818'); d.rand()
d = s['hoed'] = Doek(34, 20); V = ['#2c180c', '#4c3018', '#745028', '#a07840', '#d0a868']; d.bol(17, 13, 15, 4, V, None); d.poly([(9, 13), (11, 4), (15, 2), (17, 4), (20, 2), (23, 4), (25, 13)], '#745028'); d.poly([(10, 12), (12, 4), (15, 3), (15, 12)], '#a07840'); d.rect(9, 10, 17, 3, '#a02828'); d.rect(9, 10, 17, 1, '#e06050'); d.rect(22, 3, 2, 8, '#f0f0f0'); d.rect(23, 2, 2, 5, '#88b8d8'); d.lijn(3, 14, 30, 15, '#d0a868'); d.rand()
d = s['laars'] = Doek(26, 26); G = ['#143020', '#205038', '#347850', '#58a478', '#a0dcb4']; d.buis(6, 2, 9, 17, G, METAAL, None); d.bol(15, 19, 8, 5, G, None); d.rect(6, 17, 6, 6, '#347850'); d.rect(5, 23, 19, 2, '#101c14'); d.rect(5, 2, 11, 3, '#c8a050'); d.rect(5, 2, 11, 1, '#f0d890'); d.ovaal(10, 2, 4, 1, '#101c14'); d.rect(8, 6, 1, 11, '#d0f8dc'); d.rand()
for q in s.values(): q.a *= np.array([1.05, 1.0, .88])
vel('zoek-los', s, 128)
# Henk komt uit zijn eigen portret (src/images/henk.webp), tot aan zijn schouders in het water
import cv2
bron = np.array(Image.open('src/images/henk.webp').convert('RGB')); h, w = bron.shape[:2]; f = bron.astype(int); lucht = ((f[..., 2] > f[..., 0] - 4) & (f.sum(2) > 400)).astype('uint8'); lucht[int(h * .64):] = 0
n, lab = cv2.connectedComponents(cv2.erode(lucht, np.ones((3, 3), 'uint8'))); weg = np.isin(lab, [k for k in set(lab[0]) | set(lab[:int(h * .6), 0]) | set(lab[:int(h * .6), -1]) if k]); weg = cv2.dilate(weg.astype('uint8'), np.ones((5, 5), 'uint8')) > 0
al = (~weg).astype('uint8') * 255; y1 = int(h * .76); im = Image.fromarray(np.dstack([bron, al])[:y1]); n = im.resize((46, round(46 * y1 / w)), Image.LANCZOS); q = np.array(n).astype(float); q[..., 3] = (q[..., 3] > 130) * 255
d = Doek(48, n.height + 1); d.a[1:, 1:47] = np.round((q[..., :3] - 128) * 1.12 + 136).clip(0, 255) // 12 * 12; d.al[1:, 1:47] = q[..., 3]; d.a[d.al == 0] = 0; d.rand(); d.bewaar('henk-sloot'); print('henk-sloot', d.w, d.h)
