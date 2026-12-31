# Getekende hoofden van Frans, Sabina en Patricia op figuurmaat: dezelfde streek als huizen en dieren, geen verkleinde portretten.
from startdelen import *
HUID = '#e8a47c'
def el(v, x, y, a, b, hoek=0.): c, s = math.cos(hoek), math.sin(hoek); X, Y = v.xx - x, v.yy - y; return ((X * c + Y * s) / a) ** 2 + ((-X * s + Y * c) / b) ** 2 < 1
def gezicht(v, x, y, a, b, huid): # wangen en kin; schaduw onder het haar en langs de neus
    m = el(v, x, y, a, b) | el(v, x, y + b * .38, a * .74, b * .68); v.leg(m, huid, v.bolling(m, 2.2)); v.leg(m & el(v, x, y - b * .72, a * 1.1, b * .5), huid, -.16); return m
def ogen(v, x, y, d, iris, wenk, br=1.5):
    for s in (-1, 1): v.leg(el(v, x + s * d, y, 1.75, 1.05), '#fff4e8'); v.leg(el(v, x + s * d, y, 1.0, 1.15), iris); v.leg(el(v, x + s * d, y, .55, .7), '#140c14'); v.leg((np.abs(v.xx - x - s * d) < 1.9) & (np.abs(v.yy - y + 1.15) < .42), '#3a1a18'); v.leg((np.abs(v.xx - x - s * d - s * .2) < 2.3) & (np.abs(v.yy - y + 3.1 - np.abs(v.xx - x - s * d + s * .8) * .14) < br / 2), wenk)
def neus(v, x, y, huid): v.leg(el(v, x + .9, y, .8, 2), huid, -.3); v.leg(el(v, x, y + 1.6, 1.5, .9), huid, .16); v.leg(el(v, x + .4, y + 2.6, 1.5, .45), huid, -.5)
def hans(v, x, y, lach=True): # y = midden van het gezicht
    HA = '#4c2c20'; gr = '#9c948c'; [v.leg(q, HUID, v.bolling(q, 1)) for q in (el(v, x - 8, y + .6, 1.6, 2.4), el(v, x + 8, y + .6, 1.6, 2.4))]
    m = gezicht(v, x, y, 7.6, 9.4, HUID)
    bd = (el(v, x, y + 5, 7.5, 6.4) & ~el(v, x, y + .3, 5.3, 4.6) & (v.yy > y + 1)) | el(v, x, y + 4.4, 3.6, 1.0); v.leg(bd, '#6c4a36', v.bolling(bd, 1.6)); v.leg(bd & el(v, x, y + 9, 4, 3.4), gr, v.bolling(bd, 1.6)); v.leg(bd & (np.abs(v.xx - x) > 5.4), '#8c7c70', -.1)
    v.leg(el(v, x, y + 5.9, 2.3, .75), '#b8604c'); lach and v.leg(el(v, x, y + 5.6, 1.7, .4), '#fff0e4'); neus(v, x, y + 1.2, HUID); ogen(v, x, y - .6, 3.3, '#5c3c24', '#40241c', 1.4)
    for a, b, r in ((-7.4, -4, 3.2), (-7.8, -8, 3.4), (-5, -11, 3.6), (-1, -12.4, 3.6), (3, -12, 3.6), (6.6, -9.6, 3.4), (8, -5, 3.1), (-3.4, -8.6, 2.8), (.6, -9, 2.7), (4, -8.2, 2.7), (-8.4, -.8, 2.2), (8.4, -1, 2.2)): m = el(v, x + a, y + b, r, r * .92); k = gr if b > -5 and abs(a) > 7 else HA; v.leg(m, k, v.bolling(m, 1.3) + .06); v.leg(m & el(v, x + a - r * .25, y + b - r * .35, r * .5, r * .22, -.4), '#c8bcb0' if k == gr else '#84543a')
def sabine(v, x, y, achter=True): # achter = eerst het haar achter het hoofd
    H1, H2, H3 = '#7c4424', '#54281a', '#b87038'
    if achter:
        for s in (-1, 1): m = v.m([(x, y - 11), (x + s * 7, y - 9), (x + s * 9.4, y - 1), (x + s * 9, y + 6), (x + s * 11, y + 12), (x + s * 9, y + 17), (x + s * 5, y + 15), (x, y + 8)]); v.leg(m, H2, v.bolling(m, 2)); return
    gezicht(v, x, y, 6.7, 8.6, '#f0b48c'); [v.leg(el(v, x + s * 3.9, y + 3, 1.7, 1.1), '#f09c80') for s in (-1, 1)]; neus(v, x, y + 1, '#f0b48c'); ogen(v, x, y - .4, 3., '#2c7474', '#8c5030', .8)
    v.leg((v.yy > y + 4.6 - ((v.xx - x) / 3.4) ** 2 * 1.1) & (v.yy < y + 6.6 - ((v.xx - x) / 3.4) ** 2 * 2.6) & (np.abs(v.xx - x) < 3.4), '#c84850'); v.leg((v.yy > y + 4.6 - ((v.xx - x) / 3.4) ** 2 * 1.1) & (v.yy < y + 5.6 - ((v.xx - x) / 3.4) ** 2 * 1.9) & (np.abs(v.xx - x) < 2.6), '#fff4ec')
    for s in (-1, 1):
        m = v.m([(x + 1.4, y - 11.4), (x + s * 5, y - 11), (x + s * 8.6, y - 6), (x + s * 9.2, y + 1), (x + s * 8.4, y + 6), (x + s * 10.6, y + 11), (x + s * 8.8, y + 16), (x + s * 7.6, y + 12), (x + s * 6.6, y + 6), (x + s * 6.4, y - 1), (x + s * 4.6, y - 5.4), (x + 1.4, y - 8.6)]); v.leg(m, H1, v.bolling(m, 1.8) + .04)
        for k in (.35, .7): q = m & (np.abs(np.abs(v.xx - x) - np.interp(v.yy, [y - 10, y - 5, y + 1, y + 6, y + 11, y + 16], [2, 5.4, 7.2, 7, 8.4, 8.4]) - (k - .5) * 2.4) < .4); v.leg(q, H3 if k < .5 else H2, 0. if s < 0 else -.2)
def patricia(v, x, y, achter=True):
    H1, H2, H3 = '#e8b04c', '#a86c28', '#ffe08c'
    if achter:
        for s in (-1, 1): m = v.m([(x, y - 12), (x + s * 8, y - 10), (x + s * 10.4, y - 1), (x + s * 9.6, y + 6), (x + s * 12, y + 13), (x + s * 9, y + 21), (x + s * 5, y + 17), (x, y + 8)]); v.leg(m, H2, v.bolling(m, 2)); return
    gezicht(v, x, y, 6.8, 8.8, '#eca878'); neus(v, x, y + 1, '#eca878'); ogen(v, x, y - .4, 3.1, '#5c3820', '#8c5424', 1.1); v.leg(el(v, x, y + 5, 3, 1.5), '#d03850'); v.leg(el(v, x, y + 4.8, 2.3, .8), '#fffaf0')
    for s in (-1, 1):
        m = v.m([(x - 1.6, y - 12), (x + s * 5, y - 12), (x + s * 9.4, y - 6), (x + s * 10, y + 1), (x + s * 9, y + 7), (x + s * 11.6, y + 13), (x + s * 9.4, y + 20), (x + s * 7.4, y + 14), (x + s * 7, y + 6), (x + s * 6.6, y - 1), (x + s * 4.6, y - 6), (x - 1.6, y - 9)]); v.leg(m, H1, v.bolling(m, 1.8) + .04)
        for k in (.3, .7): q = m & (np.abs(np.abs(v.xx - x) - np.interp(v.yy, [y - 10, y - 5, y + 1, y + 7, y + 13, y + 20], [2, 5.6, 7.8, 7.6, 9, 9]) - (k - .5) * 2.6) < .42); v.leg(q, H3 if k < .5 else H2)
        v.leg(el(v, x + s * 7, y + 7, 1, 1), '#ffd040')
