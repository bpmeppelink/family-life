# Alles rond de reuzengroente (reus.js): de dieren die 's nachts komen knagen, hun sporen, de vallen, de beker en de vlag van Henk.
# Gebruik: python3 scripts/knagers.py  (zet src/images/knagers.webp neer; verandert de indeling, neem dan PLEK over in reus.js)
from dieren import *
HAAS = ['#4c3420', '#7c5834', '#a87c4c', '#cca470', '#ecd0a0']; GRIJS = ['#2c2830', '#4c4650', '#746c74', '#9c949c', '#c8c0c4']; SLIJM = ['#3c2c18', '#6c5028', '#a07c40', '#ccac68', '#f0dca0']; GOUD2 = ['#7c4408', '#c07c10', '#f0b020', '#ffdc58', '#fffbd0']
def haas(m, f):
    d = Maat(24, 19, m)
    if f == 'ren': # lang uitgestrekt
        d.poly([(6, 11), (1, 15), (2.6, 16), (8.6, 13.4)], HAAS[1]); d.poly([(16, 11), (21.6, 14.6), (20.8, 16), (14.6, 13.6)], HAAS[2]); d.bol(4.6, 8.6, 1.7, 1.5, WIT, None); lijf(d, 10.6, 9.8, 6.4, 3.4, HAAS, 2.2)
        d.poly([(16.4, 5.4), (10.4, 2), (11, 3.8), (16, 7)], HAAS[2]); d.poly([(16.6, 5), (11.8, .8), (12, 2.4), (15.8, 6)], HAAS[3]); lijf(d, 18, 7.4, 3.2, 2.6, HAAS, 2.2, .06); d.bol(20, 8.4, 1.4, 1.1, WIT, None); oog(d, 18.6, 6.8, .75); return d
    d.bol(4, 14, 1.8, 1.7, WIT, None); lijf(d, 9, 12.4, 5.4, 4.8, HAAS, 2.2); d.bol(7.4, 14.2, 3.2, 2.8, HAAS, None, 1.0); d.poly([(5, 16.4), (11.6, 16.4), (11.6, 18), (5, 18)], HAAS[3]); d.poly([(13, 12), (15, 12), (15.4, 17.8), (13.2, 17.8)], HAAS[2])
    for x, c in ((13, 1), (14.8, 3)): d.poly([(x, 7), (x - 1.6, .6), (x + .2, .4), (x + 1.8, 6.6)], HAAS[c])
    d.lijn(15.2, 5.6, 14.2, 2, ROZE[2], .5); lijf(d, 15.4, 8.2 + (1 if f == 'eet' else 0), 3.2, 2.8, HAAS, 2.2, .06); y = 1 if f == 'eet' else 0; d.bol(17.6, 9.2 + y, 1.5, 1.2, WIT, None); d.ovaal(18.6, 8.6 + y, .5, .4, ROZE[1]); oog(d, 16, 7.6 + y, .75); return d
def muis(m, f):
    d = Maat(16, 10, m); z = .5 if f == 'eet' else 0; d.lijn(4, 7.4, 1.4, 6.4 + z, ROZE[1], .7); d.lijn(1.4, 6.4 + z, .4, 7.6, ROZE[1], .7); lijf(d, 7.6, 5.8, 4.4, 3.2, GRIJS, 2.1); d.bol(9.4, 3 + z, 1.7, 1.7, GRIJS, None); d.ovaal(9.5, 3.2 + z, .9, 1, ROZE[2])
    d.poly([(9.6, 3.6 + z), (14.4, 6.2 + z), (14, 7.2 + z), (9.6, 8.4)], GRIJS[3]); d.ovaal(14.2, 6.6 + z, .7, .6, ROZE[1]); oog(d, 11.6, 5.3 + z, .6); [d.rect(x, 8.6, 1.6, .9, ROZE[2]) for x in ((5, 10) if f != 'ren' else (3.6, 11.4))]; return d
def slak(m, f): # naaktslak; de voelsprieten bewegen
    d = Maat(16, 9, m); b = {'loop0': 0, 'loop1': .8, 'eet': .4}.get(f, 0); d.poly([(.6, 8), (5 + b, 4), (11, 4), (14.4, 6), (13.4, 8)], SLIJM[2]); lijf(d, 7.6 + b * .4, 6, 5.4, 2.4, SLIJM, 2.1); d.bol(12.4, 5.4, 2, 1.9, SLIJM, None, 1.0)
    for x in (5, 7, 9): d.lijn(x, 4.8, x - .8, 6.6, SLIJM[1], .5)
    d.rect(1, 7.6, 12.6, .7, SLIJM[4]); [(d.lijn(x, 4.4, x + 1 + b * .5, 1.6, SLIJM[3], .6), d.ovaal(x + 1.1 + b * .5, 1.3, .6, .6, RAND)) for x in (11.6, 13)]; return d
def struik(m, f): # Henk met takken om zich heen: twee laarzen en een strohoed verraden hem
    d = Maat(28, 32, m); s = {'loop0': 1.4, 'loop1': -1.4}.get(f, 0); L = ['#0c2c18', '#1c5428', '#2c7834', '#4ca044', '#84cc5c']
    for x, q in ((10, s), (17, -s)): d.poly([(x - 1.8, 24), (x + 1.8, 24), (x + 1.8 + q, 29), (x + 3.4 + q, 31.4), (x - 2 + q, 31.4)], '#2c3c2c'); d.rect(x - 2 + q, 30.6, 5.4, 1, '#c8b878')
    r = np.random.default_rng(4); d.bol(14, 16, 11, 10, L, L[0], .7)
    for a, k in sorted(zip(r.random(60) * 6.28, r.random(60) ** .5), key=lambda q: math.sin(q[0]) * q[1]): d.bol(14 + math.cos(a) * k * 10.4, 16 + math.sin(a) * k * 9.4, 2.6, 2.1, L, None, 1.02 - (math.sin(a) * k + 1) * .2)
    d.ovaal(14, 5.6, 7, 1.8, '#a88040'); d.ovaal(14, 5, 7, 1.7, '#f8e4a8'); d.bol(14, 3.4, 4, 2.8, ['#a88040', '#e0c078', '#f8e4a8'], None); d.rect(10, 4.2, 8, 1, '#282c48')
    if f == 'betrapt': [(d.ovaal(x, 13.6, 2.3, 2.4, '#ffffff'), d.ovaal(x, 13.8, 1, 1.1, RAND)) for x in (11, 17)]
    else: [d.rect(x, 13, 2, 1.2, '#fff8d0') for x in (10, 16)]
    return d
def bakje(m): d = Maat(16, 10, m); d.ovaal(8, 6, 7, 3.4, '#8c8898'); d.ovaal(8, 5.2, 7, 3.2, '#ece8f0'); d.ovaal(8, 5.2, 5.4, 2.2, '#c07c10'); d.ovaal(7.4, 4.8, 4.4, 1.5, '#f8c848'); [d.ovaal(x, y, 1.3, .9, '#fffdf0') for x, y in ((5, 4.4), (7, 3.9), (10, 4.4), (11, 5.4))]; return d
def val(m): d = Maat(18, 9, m); d.ligt(1, 3, 16, 5, HOUT[1:], MAT, None); d.rect(1, 3, 16, .8, HOUT[4]); d.lijn(4, 2.6, 12, 1, CHROOM[3], .8); d.lijn(12, 1, 15, 4.6, CHROOM[2], .8); d.bol(6, 4.6, 1.8, 1.3, ['#7c4418', '#b87430', '#e0a858'], None); return d
def net(m): # vier stokken met een net erover, laag voor de groente langs
    d = Maat(52, 18, m); [d.lijn(x, 2, x + 7, 17, '#e8ecf0', .5) for x in range(0, 46, 4)]; [d.lijn(x + 7, 2, x, 17, '#c8d0d8', .5) for x in range(0, 46, 4)]; d.lijn(1, 2, 51, 2, '#ffffff', .8); [(d.rect(x, 0, 1.8, 18, HOUT[3]), d.rect(x, 0, .7, 18, HOUT[5])) for x in (0, 16.6, 33.4, 50)]; return d
def beker(m):
    d = Maat(18, 24, m); d.lijn(3, 4, 1.4, 7, GOUD2[1], 1.3); d.lijn(1.4, 7, 5, 11, GOUD2[1], 1.3); d.lijn(15, 4, 16.6, 7, GOUD2[1], 1.3); d.lijn(16.6, 7, 13, 11, GOUD2[1], 1.3); q = d.vlak([(3, 2), (15, 2), (13.6, 10), (10.6, 13.6), (7.4, 13.6), (4.4, 10)]); d.zet(q, d.trap(np.interp((d.X - 3) / 12, [0, .2, .4, .75, 1], [.55, 1, .72, .42, .2]), GOUD2)); d.ovaal(9, 2.2, 6, 1.1, GOUD2[1])
    d.rect(8, 13, 2, 4, GOUD2[2]); d.ovaal(9, 17.4, 3.4, 1.2, GOUD2[3]); d.ligt(3.6, 18, 10.8, 5.4, HOUT, MAT, None); d.rect(6, 19.6, 6, 2, GOUD2[3]); d.bol(9, 6.6, 2.4, 2, ['#a84c08', '#e87c18', '#ffb050'], None); d.rect(8.7, 4, .8, 1.2, '#3c7c28'); return d
def vlag(m, f): # Eigen Erf Eerst: een vlag met een dichte slagboom
    d = Maat(30, 40, m); d.rect(2, 1, 2, 39, HOUT[2]); d.rect(2, 1, .8, 39, HOUT[5]); d.bol(3, 1.6, 1.8, 1.6, GOUD2, None); g = np.sin(d.X * .32 + f * 2.1) * 1.3 * np.clip((d.X - 4) / 12, 0, 1); y = d.Y - g
    q = (d.X > 4) & (d.X < 29) & (y > 4) & (y < 20); l = .7 + np.cos(d.X * .32 + f * 2.1) * .22; d.zet(q, d.trap(l, ['#541430', '#7c2444', '#a83c5c', '#cc6480'])); d.zet(q & (y > 10.4) & (y < 13.6) & (d.X > 7) & (d.X < 26), '#fff4e0'); d.zet(q & (y > 10.4) & (y < 13.6) & (d.X > 7) & (d.X < 26) & (((d.X + y) % 6) < 3), '#e03838'); d.zet(q & (y > 9.4) & (y < 17) & (d.X > 6) & (d.X < 9), '#f8d060'); return d
# sporen in de aarde rond de groente
def spoor(k):
    d = Maat(56, 26, K); A = '#200e06'; H = '#7c5230'
    if k == 'slak': pts = [(1, 20), (9, 15), (18, 20), (30, 22), (41, 17), (55, 22)]; [(d.lijn(*a, *b, '#8cb4c4', 2), d.lijn(a[0], a[1] - .5, b[0], b[1] - .5, '#f4ffff', .9)) for a, b in zip(pts, pts[1:])]
    if k == 'muis': [(d.bol(x, y, 4.4 * z, 3 * z, ['#4c2c14', '#74481f', '#9c6c38', '#c09058'], A), d.ovaal(x, y - .4, 1.8 * z, 1.1 * z, '#120808')) for x, y, z in ((6, 19, 1), (48, 21, 1.1), (40, 23, .6))]
    def afdruk(x, y, a, b): d.ovaal(x, y + .9, a + .3, b, '#b88858'); d.ovaal(x, y, a, b, A) # met een lichte rand eronder, dan zie je hem ook in natte aarde
    if k == 'haas': [(afdruk(x + 4, y - 2, 2.2, 1), afdruk(x + 4, y + 1.8, 2.2, 1), afdruk(x - .4, y - .6, 1, 1), afdruk(x - 3.4, y + .6, 1, 1)) for x, y in ((6, 20), (19, 22.6), (32, 21), (45, 22.4))]
    if k == 'henk': [(afdruk(x + 2, y, 3.6, 2.3), afdruk(x - 3.2, y, 1.9, 1.9), [d.rect(x + a, y - 1.6, .6, 3.2, H) for a in (.2, 2, 3.8)]) for x, y in ((6, 17), (18, 22.4), (32, 18.6), (46, 22.6))]
    return d
if __name__ == '__main__':
    W_ = {}
    for n, fn, F in (('haas', haas, ('zit', 'ren', 'eet')), ('muis', muis, ('loop', 'ren', 'eet')), ('slak', slak, ('loop0', 'loop1', 'eet')), ('struik', struik, ('sta', 'loop0', 'loop1', 'betrapt'))):
        for f in F: W_[f'{n}-{f}'] = klein(fn, f).rand()
    for n, fn in (('bier', bakje), ('val', val), ('net', net), ('beker', beker)): W_[n] = klein(fn).rand()
    for i in range(3): W_[f'vlag{i}'] = klein(vlag, i).rand()
    for k in ('slak', 'muis', 'haas', 'henk'): W_[f'spoor-{k}'] = klein(lambda m, k=k: spoor(k))
    vel('../knagers', W_, 220)
