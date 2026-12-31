# De vijf andere karakters op figuurmaat, voor het dansen en sluipen (held_figuren.py) en op het bankje van het startscherm (startpaar.py).
# stof(v) = kleur van de jas per pixel, hemd = kleur onder de open jas (None = dicht), voor/achter = tekent het hoofd rond (x, y)
from hoofden import el, gezicht, ogen, neus
from startdelen import *
from petten import PETTEN
def effen(c): return lambda v: np.broadcast_to(hx(c), v.a.shape)
def noors(v): # grijs vest met banen patroon
    y = v.yy % 9; k = np.full(v.a.shape[:2], 1); k[(y < 1.3) & (v.xx % 2 < 1)] = 2; r = np.abs((v.xx % 4.4) - 2.2) + np.abs(y - 4.8); k[(r > 1.1) & (r < 2.1)] = 2; k[(y > 7.6) & (v.xx % 3 < 1.5)] = 0; return np.array([hx(c) for c in ('#484c5e', '#666a7c', '#a0a4b4')])[k]
def bont(v): # golvende vlekken
    g = np.sin(v.xx * .36 + np.sin(v.yy * .5) * 1.8) + np.sin(v.yy * .62 + np.sin(v.xx * .23) * 2.2); h = np.sin(v.xx * .21 - v.yy * .33 + 2); k = np.select([g > 1.2, (g > .5) & (h > .1), g > .1, g > -.7, h > .55], [0, 4, 1, 2, 4], 3); return np.array([hx(c) for c in ('#f0e8d0', '#a89060', '#1c5c78', '#5c4840', '#f07840')])[k]
def bril(v, x, y, d=3.3, rond=False):
    v.leg((np.abs(v.yy - y + 1.2) < .55) & (np.abs(v.xx - x) < 7.4), '#18141c')
    for s in (-1, 1): m = el(v, x + s * d, y + (.3 if rond else 0), 2.9, 2.5) if rond else (np.abs(v.xx - x - s * d) < 2.8) & (np.abs(v.yy - y) < 1.9); v.leg(m, '#1c1a24'); v.leg(el(v, x + s * d - 1, y - .7, .9, .5), '#7c8498')
def oren(v, x, y, H, d=8): [v.leg(q, H, v.bolling(q, 1)) for q in (el(v, x - d, y + .6, 1.6, 2.4), el(v, x + d, y + .6, 1.6, 2.4))]
def mond(v, x, y): v.leg(el(v, x, y, 2.3, .7), '#b8604c')
def krullen(v, x, y, l, A, L):
    for a, b, r in l: m = el(v, x + a, y + b, r, r * .92); v.leg(m, A, v.bolling(m, 1.3) + .06); v.leg(m & el(v, x + a - r * .25, y + b - r * .35, r * .55, r * .24, -.4), L)
def kap(v, x, y, A, L, dun=False, strepen=False): # kort haar om de schedel, voorhoofd vrij
    m = el(v, x, y - 2, 8.6, 10.2) & ~el(v, x, y + (1.6 if not dun else -.4), 6.9, 9.4) & (v.yy < y + .6); v.leg(m, A, v.bolling(m, 1.5) + .06)
    if not dun: m = el(v, x, y - 8.4, 7.6, 4.6) & (v.yy < y - 5.4 + np.sin(v.xx * 1.1) * .5); v.leg(m, A, v.bolling(m, 1.6) + .08); v.leg(m & (np.abs(np.sin(v.xx * (1.6 if strepen else .9) + v.yy * .3)) < .3), L)
def bjorn(v, x, y):
    H = '#eca88c'; oren(v, x, y, H); gezicht(v, x, y, 7.6, 9.4, H); m = el(v, x, y - 6.6, 5.6, 3.8); v.leg(m, H, .1)
    krullen(v, x, y, ((-7.8, -3, 2.8), (-8.4, -6.4, 3), (-7, -9.8, 3), (-3.6, -12, 2.8), (0, -12.6, 2.6), (3.6, -12, 2.8), (7, -9.8, 3), (8.4, -6.4, 3), (7.8, -3, 2.8), (-8.4, 0, 2), (8.4, 0, 2)), '#c08c48', '#f0c880')
    b = el(v, x, y + 5.4, 7.2, 5.8) & ~el(v, x, y + .8, 5.6, 4.4) & (v.yy > y + 2); v.leg(b, '#cc9464', v.bolling(b, 1.6)); mond(v, x, y + 5.8); neus(v, x, y + 1.6, H); bril(v, x, y - .6)
def joey(v, x, y):
    H = '#cc8860'; oren(v, x, y, H); gezicht(v, x, y, 7.4, 9.4, H); kap(v, x, y, '#2c1e1c', '#604840'); v.leg((np.abs(v.yy - y - 4.3) < .6) & (np.abs(v.xx - x) < 3), '#74483a'); v.leg(el(v, x, y + 8, 1.6, 1.2), '#74483a'); mond(v, x, y + 5.9); neus(v, x, y + 1.2, H); bril(v, x, y - .6)
def jordy(v, x, y):
    H = '#eca88c'; oren(v, x, y, H); gezicht(v, x, y, 7.6, 9.4, H); m = el(v, x, y - 6.6, 6.4, 4.4); v.leg(m, H, .1); kap(v, x, y, '#94703c', '#c09c64', True); mond(v, x, y + 5.6); neus(v, x, y + 1.4, H); bril(v, x, y - .8, 3.4, True)
def metpet(k): # Jordy met een pet uit petten.py: van voren en van achteren
    C, (R, M) = PETTEN[k]['kleur'], PETTEN[k]['stip']
    def voor(v, x, y):
        jordy(v, x, y); m = el(v, x, y - 4.4, 8.3, 7.4) & (v.yy < y - 3.6); v.leg(m, C[2], v.bolling(m, 1.6) + .08); v.leg(el(v, x, y - 8, 2.8, 2.5), R); v.leg(el(v, x, y - 7.8, 1.4, 1.3), M if M != R else C[1]); p = el(v, x, y - 3.4, 8.7, 1.6); v.leg(p, C[1], .1); v.leg(p & (v.yy < y - 4.2), C[4])
    def achter(v, x, y):
        a_jordy(v, x, y); m = el(v, x, y - 2.2, 8.9, 8.9) & (v.yy < y + 1.6); v.leg(m, C[2], v.bolling(m, 2.4) * .9 + .06); v.leg(m & (np.abs(v.xx - x) < .4), C[0]); v.leg(m & (v.yy > y + .4), C[1]); v.leg(el(v, x, y + 1.4, 3.4, 2.2) & (v.yy < y + 1.8), '#8c6838'); v.leg(el(v, x, y - 10.8, 1.2, .7), C[4])
    return dict(voor=voor, achter=achter)
def maarten(v, x, y):
    H = '#e8a47c'; oren(v, x, y, H); gezicht(v, x, y, 7.6, 9, H); kap(v, x, y, '#a8a298', '#e4e0d8', strepen=True)
    b = (el(v, x, y + 6.4, 7.8, 8.2) & ~el(v, x, y - .6, 5.6, 5) & (v.yy > y + .6)); v.leg(b, '#64442e', v.bolling(b, 1.8)); v.leg(b & el(v, x, y + 11.4, 2.6, 3.6), '#9c8c7c', v.bolling(b, 1.8)); mond(v, x, y + 5.8); neus(v, x, y + 1.2, H); ogen(v, x, y - .6, 3.3, '#5c6c5c', '#64442e', 1.4)
def baspeter(v, x, y):
    H = '#e8a47c'; oren(v, x, y, H); gezicht(v, x, y, 7.4, 9.4, H); kap(v, x, y, '#6c4a2c', '#a07c50')
    b = (el(v, x, y + 5, 7.3, 6) & ~el(v, x, y + .4, 5.5, 4.6) & (v.yy > y + 1)); v.leg(b, '#84583a', v.bolling(b, 1.6)); v.leg(el(v, x, y + 5.6, 3.6, 1.7) & (v.yy > y + 4.8), '#a04838'); v.leg(el(v, x, y + 5.5, 3.1, 1.1) & (v.yy > y + 4.9), '#fffaf0'); neus(v, x, y + 1.2, H); ogen(v, x, y - .6, 3.3, '#5c3c24', '#4c3020', 1.2); v.leg(el(v, x + 8.2, y + 3.6, 1, 1.1), '#ffd040')
# van achteren, voor op het bankje
def nek(v, x, y, H, A):
    m = el(v, x, y + 3, 8, 7.4); v.leg(m, H, v.bolling(m, 1.6)); [v.leg(q, H, v.bolling(q, 1) + .1) for q in (el(v, x - 8.6, y + 2, 1.7, 2.6), el(v, x + 8.6, y + 2, 1.7, 2.6))]; m = el(v, x, y + 9.6, 4.4, 2.6); v.leg(m, H, -.16)
    m = el(v, x, y - 1.6, 8.6, 9.4) | el(v, x, y + 4, 7.2, 5.2); v.leg(m, A, v.bolling(m, 3) * .8 + .04); return m
def lokken(v, x, y, m, D, L):
    for k in range(-6, 7): c = x + k * 1.35 * np.sqrt(np.clip(1.15 - ((v.yy - y + 1) / 12) ** 2, .1, 1)); q = m & (np.abs(v.xx - c - np.sin(v.yy * .7 + k * 2) * .35) < .36) & (np.sin(v.yy * .8 + k * 2.4) > -.2); v.leg(q, L if k % 2 else D)
def kruin(v, x, y, m, H): q = m & el(v, x + .4, y - 6.6, 4.6, 3.2); v.leg(q, H, .12); v.leg(m & el(v, x + .4, y - 4.2, 3.6, 1.4) & (v.xx % 1.6 < .7), H)
def a_bjorn(v, x, y):
    m = nek(v, x, y, '#eca88c', '#b07c3c'); krullen(v, x, y, ((-8.2, -3, 3), (8.2, -3.4, 3), (-6.8, -7.4, 3.2), (6.6, -7.8, 3.2), (-3, -10.2, 3), (3, -10.4, 3), (-7.6, 2, 2.6), (7.6, 2, 2.6), (-5, 6.4, 2.6), (5, 6.4, 2.6), (-1.6, 7.6, 2.4), (1.8, 7.4, 2.4), (-4.6, -3.6, 2.8), (4.6, -2.6, 2.8), (0, -1.6, 2.8), (-5, 1.6, 2.6), (2, 2.8, 2.8), (-2, 3.6, 2.4), (5.4, 2.6, 2.4)), '#b88444', '#ecc478'); q = el(v, x, y - 7.4, 4, 2.7); v.leg(q, '#eca88c', .1)
def a_joey(v, x, y): m = nek(v, x, y, '#cc8860', '#2c1e1c'); lokken(v, x, y, m, '#140c0c', '#5c443c')
def a_jordy(v, x, y): m = nek(v, x, y, '#eca88c', '#8c6838'); lokken(v, x, y, m, '#6c4c28', '#b8945c'); kruin(v, x, y, m, '#eca88c')
def a_maarten(v, x, y):
    m = nek(v, x, y, '#e8a47c', '#a09a90'); lokken(v, x, y, m, '#787068', '#d8d4cc'); b = el(v, x, y - 3, 4.6, 4.4); v.leg(el(v, x, y - 2.6, 5.4, 5.2), '#5c544c'); v.leg(b, '#b8b2a8', v.bolling(b, 1.6) + .06); [v.leg(b & (np.abs(np.hypot(v.xx - x + .8, v.yy - y + 3.2) - r) < .35), '#7c746c') for r in (1.5, 3)]
def a_baspeter(v, x, y): m = nek(v, x, y, '#e8a47c', '#64442a'); lokken(v, x, y, m, '#4c3220', '#94704a'); v.leg(el(v, x - 9, y + 5.2, 1, 1.1), '#ffd040')
HELD = {
    'bjorn': dict(stof=noors, kraag='#50546a', hemd='#e4dccc', huid='#eca88c', broek='#74a0c4', schoen='#343844', voor=bjorn, achter=a_bjorn),
    'joey': dict(stof=effen('#d0b080'), kraag='#dcc090', hemd=None, huid='#cc8860', broek='#74a0c4', schoen='#ecece8', voor=joey, achter=a_joey, kap=True),
    'jordy': dict(stof=effen('#c8ae84'), kraag='#d4bc94', hemd='#2c2a34', huid='#eca88c', broek='#5480a8', schoen='#dcdcd4', voor=jordy, achter=a_jordy, kap=True),
    'maarten': dict(stof=effen('#4c4e40'), kraag='#5c5e50', hemd='#4c7cb0', huid='#e8a47c', broek='#484854', schoen='#b84430', voor=maarten, achter=a_maarten, kap=True),
    'baspeter': dict(stof=bont, kraag='#c0ac80', hemd=None, huid='#e8a47c', broek='#788088', schoen='#c08030', voor=baspeter, achter=a_baspeter),
}
HELD.update({f'jordy-{k}': {**HELD['jordy'], **metpet(k)} for k in PETTEN})
def letters(v, m, s): # drie regels witte letters op de borst
    v.leg(m & (np.hypot((v.xx - s[0]) / 4.4, (v.yy - s[1] + 2.6) / 2.6) < 1), '#3c3c46')
    for r, b in ((5.4, 6), (8.4, 2.4), (11.4, 7.6)): v.leg(m & (np.abs(v.yy - s[1] - r) < .95) & (np.abs(v.xx - s[0]) < b) & ((v.xx - s[0]) % 2.6 > .7), '#ecebe6')
HELD['maarten-bandshirt'] = {**HELD['maarten'], 'stof': effen('#24242c'), 'kraag': '#34343e', 'hemd': None, 'kap': False, 'kort': True, 'print': letters}
