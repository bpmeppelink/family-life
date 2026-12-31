# Frans en Ingrid voor het startscherm, hele figuren op schaal met de deuren. deur() = arm in arm op het pad, bank() = op een bankje, van achteren, kijkend naar de zon.
import hoofden
from spel_figuren import lid, ruit, schoen, HUID
from hoofden import el
from startdelen import *
def gloed(q, k=1.): # avondzon van links: warme rand, rechts koeler
    X = np.arange(q.w)[None, :, None] / q.w; e = q.al > 0; q.a = q.a * np.array([1.06, .93, .84]) * (1.22 - .26 * X) * k; r = e & ~np.roll(e, 1, 1); q.a[r] = q.a[r] * .4 + hx('#ffcc78') * .6; return q.rand('#241428')
def trui(v, m, l): # grof gebreid
    b = (np.abs((v.xx % 3.4) - 1.7) < .9) & ((v.yy + np.abs((v.xx % 3.4) - 1.7)) % 2.6 < 1.1); v.leg(m, '#2c8c88', l); v.leg(m & b, '#4cb4a8', l)
def deur():
    v = Verf(100, 98); hx_, sx = 36, 60; X, Y = v.xx, v.yy
    # Ingrid
    hoofden.sabine(v, sx, 25)
    for a, b, l in ((sx + 4, sx + 5.5, -.2), (sx - 4, sx - 4.5, 0)): lid(v, [(a, 62), (a + .6, 76), (b, 90)], (9, 7, 5.4), '#34406c', 1.8, l); schoen(v, b, 94, 1 if a > sx else -1, '#8c5030')
    m = v.m([(sx - 10, 40), (sx - 4, 37), (sx + 4, 37), (sx + 10, 40), (sx + 9.4, 52), (sx + 10, 65), (sx - 10, 65), (sx - 9, 52)]); trui(v, m, v.bolling(m, 3)); v.leg(m & (Y > 62), '#1f6c6c', v.bolling(m, 2)); k = v.m([(sx - 4.4, 33.5), (sx + 4.4, 33.5), (sx + 5, 39), (sx - 5, 39)]); v.leg(k, '#3c9c94', v.bolling(k, 1.4))
    # Frans, met zijn arm om haar heen
    s, h = (hx_, 36), (hx_, 60)
    for a, b, l in ((h[0] + 4.6, h[0] + 6, -.2), (h[0] - 4.6, h[0] - 6, 0)): lid(v, [(a, 63), (a + .4, 77), (b, 90)], (10.4, 8.4, 6.8), '#4470a4', 2, l); schoen(v, b, 94, 1 if a > h[0] else -1, '#7c4c2c')
    m = v.m([(s[0] - 11.5, 38.5), (s[0] - 5, 34), (s[0] + 5, 34), (s[0] + 11.5, 38.5), (s[0] + 10.6, 50), (s[0] + 10, 65), (s[0] - 10, 65), (s[0] - 10.6, 50)]); L = v.bolling(m, 3.4); v.leg(m, ruit(v), L + .04); v.leg(v.m([(s[0] - 4, 33), (s[0] + 4, 33), (s[0] + 1.8, 65), (s[0] - 1.4, 65)], False) & m, '#201c26', L * .6); [v.leg(v.m([(s[0] + q * 3.4, 33.4), (s[0] + q * 7, 35), (s[0] + q * 3, 43)], False), '#4c6cb4', .1) for q in (-1, 1)]
    lid(v, [(s[0] - 9.6, 40), (s[0] - 13.4, 51)], (8, 7), ruit(v), 1.8, .06); lid(v, [(s[0] - 13.4, 51), (s[0] - 11, 61)], (5.2, 4.2), HUID, 1.2); lid(v, [(s[0] - 11, 62), (s[0] - 10, 64)], (5, 4), HUID, 1.2); v.leg(el(v, s[0] - 12, 57.4, 2.9, 1.1, .3), '#30282c')
    lid(v, [(s[0] + 9, 39), (s[0] + 20, 42), (s[0] + 32, 45)], (8, 7.4, 6.6), ruit(v), 1.8, .02); lid(v, [(s[0] + 32, 45), (s[0] + 34.4, 49)], (5, 4.8), HUID, 1.2)
    lid(v, [(sx + 9, 41), (sx + 12.4, 51), (sx + 6, 58)], (6.4, 5.8, 5), '#2c8480', 1.5); lid(v, [(sx + 5, 58.4), (sx + 1, 59)], (4.4, 4), '#f0b48c', 1)
    lid(v, [(hx_, 28), (hx_, 34)], (8, 8), HUID, 1.4, -.35); hoofden.hans(v, hx_, 22); lid(v, [(sx - .5, 31), (sx - .5, 35)], (6, 6), '#f0b48c', 1.4, -.35); hoofden.sabine(v, sx - .8, 25.4, False); return v
def bank():
    v = Verf(100, 80); X, Y = v.xx, v.yy; hx_, sx = 37, 60
    for x in (14, 82): m = v.m([(x - 2, 38), (x + 2, 38), (x + 2.6, 79), (x - 2.6, 79)], False); v.leg(m, '#6c4028', v.bolling(m, 1.4))
    # ruggen
    m = v.m([(sx - 10, 37), (sx - 4, 32), (sx + 4, 32), (sx + 10, 37), (sx + 11, 60), (sx - 11, 60)]); trui(v, m, v.bolling(m, 3.4)); lid(v, [(sx + 9, 38), (sx + 13, 50), (sx + 11, 58)], (6.4, 6, 5), '#2c8480', 1.6)
    m = v.m([(hx_ - 12, 35), (hx_ - 5, 29), (hx_ + 5, 29), (hx_ + 12, 35), (hx_ + 12, 60), (hx_ - 12, 60)]); v.leg(m, ruit(v), v.bolling(m, 3.6)); v.leg(m & (np.abs(Y - 36.4) < .4), '#141c3c'); lid(v, [(hx_ - 10, 36), (hx_ - 15, 48), (hx_ - 13, 58)], (8, 7.2, 6), ruit(v), 1.8)
    # latten van de bank ervoor
    for y in (42, 50, 58): m = v.m([(8, y), (88, y), (88, y + 5.6), (8, y + 5.6)], False); g = np.sin(Y * 3 + np.sin(X / 9 + y) * 1.4) * .12; v.leg(m, '#b87844', v.bolling(m, 1.4) + g); [v.leg(el(v, x, y + 2.8, .8, .8), '#3c2018') for x in (14, 82)]
    m = v.m([(6, 66), (90, 66), (90, 70), (6, 70)], False); v.leg(m, '#8c5430', v.bolling(m, 1.2))
    # zijn arm over de leuning om haar schouders
    lid(v, [(hx_ + 9, 34), (hx_ + 20, 38), (hx_ + 31, 39)], (8, 7.4, 6.4), ruit(v), 1.8, .04); lid(v, [(hx_ + 31, 39), (hx_ + 34, 42)], (5, 5), HUID, 1.2)
    # hoofden van achteren; zij leunt tegen hem aan
    lid(v, [(hx_, 24), (hx_, 30)], (8, 8.6), HUID, 1.4, -.2)
    x, y = hx_, 16
    for a, b, r in ((0, 0, 8.4), (-6.6, 3, 3.6), (6.6, 3, 3.6), (-7, -2, 3.6), (7, -2, 3.6), (-5, -6.4, 3.8), (5, -6.4, 3.8), (0, -8.2, 3.8), (-3, 5.6, 3.6), (3, 5.6, 3.6), (-2.6, -2, 3.4), (3, 0, 3.4), (0, 3, 3)): m = el(v, x + a, y + b, r, r * .92); k = '#8c8480' if abs(a) > 6 and b > 0 else '#4c2c20'; v.leg(m, k, v.bolling(m, 1.5)); v.leg(m & el(v, x + a - r * .25, y + b - r * .4, r * .5, r * .2, -.4), '#84543a' if k != '#8c8480' else '#c8bcb0')
    x, y = sx - 3.6, 21; m = v.m([(x - 4, y - 10), (x + 3, y - 9.4), (x + 8.4, y - 3), (x + 9.4, y + 6), (x + 12, y + 15), (x + 10, y + 23), (x + 5, y + 21), (x + 1, y + 24), (x - 3, y + 20), (x - 5.6, y + 22), (x - 7, y + 12), (x - 9.4, y + 3), (x - 8.6, y - 5)]); L = v.bolling(m, 3); v.leg(m, '#84482a', L + .04)
    for k in range(-4, 5): q = m & (np.abs(X - x - k * 2.1 - (Y - y) * .1 - np.sin((Y + k * 3) / 4) * 1.1) < .42) & (Y > y - 7 + abs(k)); v.leg(q, '#c47c40' if k % 2 else '#54281a', L * .5)
    return v
def krullenbol(v, x, y): # het hoofd van Frans
    m = el(v, x, y + 3, 8, 7.4); v.leg(m, '#8c7464', v.bolling(m, 1.6)); [v.leg(q, HUID, v.bolling(q, 1) + .1) for q in (el(v, x - 8.6, y + 2, 1.7, 2.6), el(v, x + 8.6, y + 2, 1.7, 2.6))]
    m = el(v, x, y + 9.6, 4.4, 2.6); v.leg(m, HUID, -.16)
    HA = el(v, x, y - 1.6, 9.2, 9.6) | el(v, x, y + 5, 7, 5); v.leg(HA, '#44261c', v.bolling(HA, 3) * .7); g = np.random.default_rng(7)
    for a, b, r in ((-8.4, -3, 3), (8.4, -3.4, 3), (-6.8, -7.4, 3.2), (6.6, -7.8, 3.3), (-2.6, -10.6, 3.4), (2.6, -10.8, 3.2), (-8, 2, 2.6), (8, 2, 2.6), (-5, 7.6, 2.4), (5, 7.6, 2.4), (-1.6, 8.6, 2.3), (1.8, 8.4, 2.3), (-4.4, -4.6, 3), (1, -6, 3.2), (4.6, -2.6, 2.8), (-1.6, -1, 3), (-5, 1.6, 2.6), (2, 2.8, 2.8), (-2, 4.6, 2.4), (5.4, 3.6, 2.4)):
        m = el(v, x + a, y + b, r, r * .9); q = np.hypot(v.xx - x - a, (v.yy - y - b) / .9); gr = abs(a) >= 7.9 and b > 0; v.leg(m, '#90857c' if gr else '#54301f', v.bolling(m, 1.2) * .55); h = g.random() * 6.3
        krul = m & (np.abs(q - r * .58) < r * .17) & (np.cos(np.arctan2(v.yy - y - b, v.xx - x - a) - 3.9 + (h - 3) * .25) > .1); v.leg(krul, '#cfc4b8' if gr else '#8c5636')
def haan(v, x, y): # kip op de rugleuning, op de rug gezien; ze kijkt opzij naar Ingrid
    W, S = '#f4ecdc', '#d8c8b4'
    for q in (-3, 3): lid(v, [(x + q, y - 5), (x + q, y + 1)], (1.8, 1.6), '#e8a030', .8); [v.leg(el(v, x + q + i * 1.7, y + 1.4, 1, 1.3), '#e8a030') for i in (-1, 0, 1)]
    lid(v, [(x + 1, y - 13), (x + 4.4, y - 22), (x + 6, y - 28)], (15, 9.6, 8), W, 2.4)
    for q, r in ((-1.6, 1.7), (.8, 2.1), (3.4, 1.7)): v.leg(el(v, x + 5.4 + q, y - 32.6 + abs(q - .8) * .4, r, 2.3), '#d83c34', .1 if q < 0 else -.05)
    m = v.m([(x + 9.4, y - 29.6), (x + 13.6, y - 27.6), (x + 9.4, y - 26)], False); v.leg(m, '#f0a830'); v.leg(el(v, x + 9.4, y - 24.4, 1.3, 2), '#d83c34'); v.leg(el(v, x + 7.6, y - 28.8, .95, 1.05), '#20141c'); v.leg(el(v, x + 7.3, y - 29.2, .35, .35), '#ffffff')
    m = el(v, x, y - 11, 11.6, 10); v.leg(m, W, v.bolling(m, 3)); [v.leg(q, S, v.bolling(q, 1.6) + .16) for q in (el(v, x - 8.6, y - 11, 4, 7.4, .2), el(v, x + 8.6, y - 11, 4, 7.4, -.2))]
    for q in (-2, 2, -1, 1, 0): m = el(v, x + q * 2.5, y - 14.6 + abs(q) * 1.4, 2.4, 8 - abs(q) * .8, q * .24); v.leg(m, W if q % 2 == 0 else S, v.bolling(m, 1.2) + .04)
def rug(Q=None, kip=False): # op het bankje van achteren, kijkend naar de zon; het bankje is hetzelfde als in bank(). Q = ander karakter (held_delen.py), kip = een kip op de plek van Frans
    v = Verf(108, 90); X, Y = v.xx, v.yy; hx_, sx = 43, 64; F = 84; BR = Q['broek'] if Q else '#3c6494'; HD = Q['huid'] if Q else HUID; ruit = Q['stof'] if Q else globals()['ruit']
    # benen onder de zitting door
    for x, k, b, z in (() if kip else ((hx_ - 6, BR, 7.4, -1), (hx_ + 5, BR, 7.4, 1))) + ((sx - 3, '#303a64', 5.8, -1), (sx + 4, '#303a64', 5.8, 1)): schoen(v, x, F - 1.6, z, Q['schoen'] if Q and x < 52 else '#7c4c2c'); lid(v, [(x, 68), (x, 79)], (b, b * .8), k, 1.6, -.12)
    # ruggen
    m = v.m([(sx - 9, 43.6), (sx - 4, 39.6), (sx + 4, 39.6), (sx + 9.4, 43.6), (sx + 10, 53), (sx + 10.6, 71), (sx - 10, 71), (sx - 9.4, 53)]); L = v.bolling(m, 3.4) * .7 + .04; v.leg(m, '#24a096', L); b = (np.abs((X % 3.4) - 1.7) < .9) & ((Y + np.abs((X % 3.4) - 1.7)) % 2.6 < 1.1); v.leg(m & b, '#50ccb8', L); v.leg(m & (Y > 68), '#2c847e', L)
    lid(v, [(sx + 8.4, 44.6), (sx + 12.6, 54), (sx + 10, 61)], (6.6, 6, 5), '#349890', 1.6, .05)
    if not kip:
        m = v.m([(hx_ - 12.4, 41), (hx_ - 5, 36), (hx_ + 5, 36), (hx_ + 12.4, 41), (hx_ + 11.4, 52), (hx_ + 11.4, 71), (hx_ - 11.4, 71), (hx_ - 11.4, 52)]); L = v.bolling(m, 3.6) * .62 + .02; v.leg(m, ruit(v), L)
        if not Q: v.leg(m & (np.abs(Y - 43.4 - np.abs(X - hx_) * .06) < .45), '#141c3c'); v.leg(m & (np.abs(X - hx_) < .4) & (Y > 43.4), '#1c2850')
        k = v.m([(hx_ - 5.4, 34.6), (hx_ + 5.4, 34.6), (hx_ + 6, 38), (hx_, 39.4), (hx_ - 6, 38)]); v.leg(k, Q['kraag'] if Q else '#5474bc', v.bolling(k, 1) + .1) # kraag
        if Q and Q.get('kap'): k = v.m([(hx_ - 8, 37), (hx_ + 8, 37), (hx_ + 7, 44), (hx_, 47), (hx_ - 7, 44)]); v.leg(k, '#5c4c38' if Q['kraag'] != '#5c5e50' else '#1c1e18'); k = el(v, hx_, 39.4, 6.8, 5.4) & (Y > 36.4); v.leg(k, Q['kraag'], v.bolling(k, 1.4) * .8 + .1)
        lid(v, [(hx_ - 10.4, 42), (hx_ - 15.4, 53), (hx_ - 11, 60)], (8.2, 7.4, 6), ruit(v), 1.8, -.1)
        if Q and Q.get('kort'): lid(v, [(hx_ - 15.2, 52), (hx_ - 11, 60)], (6.4, 5.4), HD, 1.4, -.05)
    # zijn arm om haar heen
        lid(v, [(hx_ + 9, 40.6), (hx_ + 20, 41.6), (hx_ + 29.4, 42.6)], (8.2, 7.4, 6.4), ruit(v), 1.8, -.08); Q and Q.get('kort') and lid(v, [(hx_ + 19, 41.6), (hx_ + 29.4, 42.6)], (6.2, 5.6), HD, 1.4, .02); lid(v, [(hx_ + 29.4, 42.6), (hx_ + 32, 44)], (5.2, 5), HD, 1.2, .1); [v.leg(el(v, hx_ + 33.4 - i * .5, 42 + i * 1.5, 2.4, 1), HD, .12 - i * .1) for i in range(4)]
    # het bankje ervoor
    for x in (20, 88): m = v.m([(x - 2, 43), (x + 2, 43), (x + 2.6, F), (x - 2.6, F)], False); v.leg(m, '#6c4028', v.bolling(m, 1.4))
    for y in (47, 55, 63): m = v.m([(14, y), (94, y), (94, y + 5.6), (14, y + 5.6)], False); g = np.sin(Y * 3 + np.sin(X / 9 + y) * 1.4) * .12; v.leg(m, '#b87844', v.bolling(m, 1.4) + g); [v.leg(el(v, x, y + 2.8, .8, .8), '#3c2018') for x in (20, 88)]
    m = v.m([(12, 71), (96, 71), (96, 75), (12, 75)], False); v.leg(m, '#8c5430', v.bolling(m, 1.2))
    # hoofd van Frans: krullen, grijs bij de slapen, oren en een randje baard
    if kip: haan(v, hx_ - 5, 47)
    else: lid(v, [(hx_, 30), (hx_, 36)], (8.4, 9), HD, 1.4, -.12)
    if Q: Q['achter'](v, hx_, 22)
    elif not kip: krullenbol(v, hx_, 22)
    # Ingrid: losse haren tot op haar rug, haar hoofd tegen het zijne
    x, y = sx - 3.4, 27; m = v.m([(x - 2.6, y - 9.8), (x + 3.4, y - 9.4), (x + 8.2, y - 4), (x + 9.2, y + 4), (x + 8.8, y + 9), (x + 10.4, y + 14), (x + 8, y + 17), (x + 5, y + 15.6), (x + 2.2, y + 18), (x - 1.6, y + 15.8), (x - 4.8, y + 17), (x - 7, y + 12), (x - 8, y + 6), (x - 9, y - 1), (x - 7.4, y - 6.6)]); L = v.bolling(m, 3) * .8 + .04; v.leg(m, '#904c24', L)
    for k in range(-5, 6): c = x + k * 1.75 * (1 + np.clip(Y - y, 0, 20) * .012) + np.sin((Y + k * 4) / 4.4) * .9; q = m & (np.abs(X - c) < (.5 if k % 2 else .4)) & (Y > y - 8 + abs(k) * .9); v.leg(q, '#cc7c3c' if k % 2 else '#66301c', L * .5)
    v.leg(m & (np.abs(Y - y + 3.4 + ((X - x) / 7) ** 2 * -2.4) < 1.1) & (np.sin(X * 2.4) > -.3), '#f4b468'); return v # glans op haar kruin
from held_delen import HELD
PAAR = {**{n: (lambda n=n: gloed(rug(HELD.get(n), n == 'kip').klein(128, 72, None), 1.06)) for n in ['kip', *HELD]}, 'rug': lambda: gloed(rug().klein(128, 72, None), 1.06), 'deur': lambda: gloed(deur().klein(100, 60, None)), 'bank': lambda: gloed(bank().klein(100, 50, None))}
if __name__ == '__main__':
    s = Doek(360, 106, '#5c7840'); s.op(PAAR['deur'](), 2, 2); s.op(PAAR['bank'](), 100, 10); s.op(PAAR['rug'](), 222, 4); s.img().convert('RGB').resize((1800, 530), 0).save('/tmp/w/paar.png')
