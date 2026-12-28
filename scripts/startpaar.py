# Hans en Sabine voor het startscherm, hele figuren op schaal met de deuren. deur() = arm in arm op het pad, bank() = op een bankje, van achteren, kijkend naar de zon.
import hoofden
from spel_figuren import lid, ruit, schoen, HUID
from hoofden import el
from startdelen import *
def gloed(q, k=1.): # avondzon van links: warme rand, rechts koeler
    X = np.arange(q.w)[None, :, None] / q.w; e = q.al > 0; q.a = q.a * np.array([1.06, .93, .84]) * (1.22 - .26 * X); r = e & ~np.roll(e, 1, 1); q.a[r] = q.a[r] * .4 + hx('#ffcc78') * .6; return q.rand('#241428')
def trui(v, m, l): # grof gebreid
    b = (np.abs((v.xx % 3.4) - 1.7) < .9) & ((v.yy + np.abs((v.xx % 3.4) - 1.7)) % 2.6 < 1.1); v.leg(m, '#2c8c88', l); v.leg(m & b, '#4cb4a8', l)
def deur():
    v = Verf(100, 98); hx_, sx = 36, 60; X, Y = v.xx, v.yy
    # Sabine
    hoofden.sabine(v, sx, 25)
    for a, b, l in ((sx + 4, sx + 5.5, -.2), (sx - 4, sx - 4.5, 0)): lid(v, [(a, 62), (a + .6, 76), (b, 90)], (9, 7, 5.4), '#34406c', 1.8, l); schoen(v, b, 94, 1 if a > sx else -1, '#8c5030')
    m = v.m([(sx - 10, 40), (sx - 4, 37), (sx + 4, 37), (sx + 10, 40), (sx + 9.4, 52), (sx + 10, 65), (sx - 10, 65), (sx - 9, 52)]); trui(v, m, v.bolling(m, 3)); v.leg(m & (Y > 62), '#1f6c6c', v.bolling(m, 2)); k = v.m([(sx - 4.4, 33.5), (sx + 4.4, 33.5), (sx + 5, 39), (sx - 5, 39)]); v.leg(k, '#3c9c94', v.bolling(k, 1.4))
    # Hans, met zijn arm om haar heen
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
PAAR = {'deur': lambda: gloed(deur().klein(100, 60, None)), 'bank': lambda: gloed(bank().klein(100, 50, None))}
if __name__ == '__main__':
    s = Doek(230, 106, '#d08868'); s.op(PAAR['deur'](), 2, 2); s.op(PAAR['bank'](), 118, 10); s.img().convert('RGB').resize((1610, 742), 0).save('/tmp/w/paar.png')
