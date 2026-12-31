# Frans, Patricia en de feestgasten van top tot teen, voor het dansen (dance.js) en het sluipen (dramagames.js).
# De hoofden zijn getekend (hoofden.py), in dezelfde streek als de rest. Gebruik: python3 scripts/spel_figuren.py
from multiprocessing import Pool
import hoofden
from startdelen import *
B, HG = 74, 96 # maat van een vakje in pixels en in tekenmaat; voeten op y = 92
RUIT = lambda X, Y: np.select([(X % 7 < .9) & (Y % 7 < .9), (X % 7 < .9) | (Y % 7 < .9), ((X + 3) % 7 < 1.6) & ((Y + 3) % 7 < 1.6), ((X + 3) % 7 < 1.6) | ((Y + 3) % 7 < 1.6)], [0, 1, 2, 3], 4)
def ruit(v): k = np.array([hx(c) for c in ('#f8d8d0', '#c8505c', '#141c3c', '#22346c', '#34539a')]); return k[RUIT(v.xx, v.yy).astype(int)]
def lid(v, p, br, kleur, dik=1.6, l=0.): # arm of been door de punten, van dik naar dun
    m = np.zeros(v.al.shape, bool)
    for i in range(len(p) - 1):
        (a, b), (c, d) = p[i], p[i + 1]; r0, r1 = br[i] / 2, br[i + 1] / 2; L = max(.01, math.hypot(c - a, d - b)); t = np.clip(((v.xx - a) * (c - a) + (v.yy - b) * (d - b)) / L / L, 0, 1); m |= np.hypot(v.xx - a - t * (c - a), v.yy - b - t * (d - b)) < r0 + (r1 - r0) * t
    v.leg(m, kleur, v.bolling(m, dik) + l); return m
HUID = '#eca880'
def schoen(v, x, y, s, kleur, laars=False):
    if laars: m = v.m([(x - 3.2, y - 13), (x + 3.2, y - 13), (x + 3.4, y - 3), (x + 3.4, y), (x - 3.4, y), (x - 3.4, y - 3)], False); v.leg(m, kleur, v.bolling(m, 1.5))
    m = v.m([(x - 3 * s, y - 4.4), (x + 1.5 * s, y - 4.6), (x + 6.4 * s, y - 2), (x + 6.8 * s, y), (x - 3.2 * s, y)]); v.leg(m, kleur, v.bolling(m, 1.2)); v.leg(m & (v.yy > y - .9), '#241814')
def jas(v, Q, m, s, h, L): # open jas met iets eronder, en een kraag
    if Q['hemd']: k = m & (np.abs(v.xx - (s[0] + (h[0] - s[0]) * np.clip((v.yy - s[1]) / (h[1] - s[1]), 0, 1))) < 3.2); v.leg(k, Q['hemd'], L * .6); r = k & ~(np.roll(k, 4, 1) & np.roll(k, -4, 1)); v.leg(r, '#2c2824')
    for q in (-1, 1): v.leg(v.m([(s[0] + q * 2.6, s[1] - 4), (s[0] + q * 7.4, s[1] - 2), (s[0] + q * 3, s[1] + 4)], False), Q['kraag'], .1 if q < 0 else -.1)
def hans(p, pan=None, Q=None): # Q = een ander karakter (held_delen.py): lange mouwen en een eigen jas
    v = Verf(B, HG); s, h = p['s'], p['h']; J = Q['broek'] if Q else '#4470a4'; SCH = Q['schoen'] if Q else '#7c4c2c'; HD = Q['huid'] if Q else HUID; ruit = Q['stof'] if Q else globals()['ruit']; MO = ruit(v) if Q and not Q.get('kort') else HD
    if pan: ax, ay, hoek = pan; c, t = math.cos(hoek), math.sin(hoek); X, Y = (v.xx - ax) * c + (v.yy - ay) * t, -(v.xx - ax) * t + (v.yy - ay) * c; v.leg((X > 0) & (X < 9) & (np.abs(Y) < 1.3), '#5c3418', .1); m = ((X - 15) / 7.6) ** 2 + (Y / 4.4) ** 2 < 1; v.leg(m, '#30343c', v.bolling(m, 1.5)); v.leg(((X - 15) / 5.8) ** 2 + ((Y + .6) / 2.8) ** 2 < 1, '#4c525c'); v.leg(((X - 13) / 3) ** 2 + ((Y + 1.4) / .8) ** 2 < 1, '#98a4b4')
    if p.get('achter'): lid(v, p['aL'][:2], (8, 7), ruit(v), 1.8, -.28); lid(v, p['aL'][1:], (6.4, 5.6) if Q else (5.2, 4), MO, 1.2, -.25)
    for b, z, l in ((p['bR'], p['zR'], -.22), (p['bL'], p['zL'], 0)): lid(v, [b[0], b[1], (b[2][0], b[2][1] - 5)], (10.4, 8.2, 6.8), J, 2.2, l); schoen(v, b[2][0], b[2][1] + 1, z, SCH); k = b[1]; v.leg((np.hypot((v.xx - k[0]) / 3, v.yy - k[1]) < 1) , '#7ca4d0' if not Q else J, l + .12 if Q else l)
    romp = [(s[0] - 11, s[1] + 2), (s[0] - 5, s[1] - 2.4), (s[0] + 5, s[1] - 2.4), (s[0] + 11, s[1] + 2), (s[0] + 10.4, s[1] + 11), (h[0] + 9.4, h[1] + 4), (h[0] - 9.4, h[1] + 4), (s[0] - 10.4, s[1] + 11)]; m = v.m(romp); L = v.bolling(m, 3.4) + .04; v.leg(m, ruit(v), L); (Q['print'](v, m, s) if Q.get('kort') else jas(v, Q, m, s, h, L)) if Q else v.leg(v.m([(s[0] - 3.6, s[1] - 3), (s[0] + 3.6, s[1] - 3), (s[0] + .4, s[1] + 9)], False), '#1c1a22'); v.leg(m & (np.abs(v.xx - (s[0] + (h[0] - s[0]) * (v.yy - s[1]) / (h[1] - s[1]))) < .45) & (v.yy > s[1] + 8) & (not Q or not Q['hemd'] and not Q.get('kort')), '#3c3028' if Q else '#141c3c'); v.leg(m & (np.abs(v.yy - s[1] - 11) < .4) & (np.abs(v.xx - s[0] - 5.6) < 2.8) & (not Q), '#141c3c')
    for a, ach in ((p['aL'], p.get('achter')), (p['aR'], False)):
        if not ach: lid(v, a[1:], (7, 6) if Q else (5.4, 4.2), MO, 1.2); lid(v, [a[2], a[2]], (5.4, 5.4), HD, 1.2); lid(v, a[:2], (8.2, 7.4), ruit(v), 1.8); e, g = a[1], a[2]; lid(v, [e, (e[0] + (g[0] - e[0]) * .16, e[1] + (g[1] - e[1]) * .16)], (7.6, 7.2), ruit(v), 1.4, 0 if Q else .12)
        if not ach and not Q and a is p['aL']: lid(v, [(a[1][0] * .3 + a[2][0] * .7, a[1][1] * .3 + a[2][1] * .7)] * 2, (4.8, 4.8), '#38302c') # horloge
    return v
def patricia(p):
    v = Verf(B, HG); s, h = p['s'], p['h']; hoofden.patricia(v, s[0], s[1] - 13); HP = '#f0b084'; X, Y = v.xx, v.yy
    for b, z, l in ((p['bR'], p['zR'], -.18), (p['bL'], p['zL'], 0)): lid(v, b, (7.6, 5.8, 4.4), HP, 1.6, l); schoen(v, b[2][0], b[2][1] + 1, z, '#f0c030', True)
    ro = [(h[0] - 6.6, h[1] - 3), (h[0] + 6.6, h[1] - 3), (h[0] + 13 + p.get('zw', 0), h[1] + 17), (h[0] + 5, h[1] + 18.6), (h[0] - 4, h[1] + 17.6), (h[0] - 13 + p.get('zw', 0), h[1] + 18)]; g = np.random.default_rng(4); st = np.broadcast_to(hx('#fff0d0'), v.a.shape).copy(); [st.__setitem__(np.hypot(X - x, Y - y) < 1.25, hx('#e85888')) for x, y in ((a * 4.6 + (j % 2) * 2.3 + g.random(), j * 4.2 + g.random()) for a in range(17) for j in range(24))]
    m = v.m(ro); L = v.bolling(m, 3) + np.sin((X - h[0]) * 1.1) * .16 * np.clip((Y - h[1]) / 12, 0, 1); v.leg(m, st, L)
    m = v.m([(s[0] - 7, s[1] + 3), (s[0] - 2, s[1] + 5), (s[0] + 2, s[1] + 5), (s[0] + 7, s[1] + 3), (s[0] + 7.4, s[1] + 9), (h[0] + 6.4, h[1] - 1), (h[0] - 6.4, h[1] - 1), (s[0] - 7.4, s[1] + 9)]); hals = v.m([(s[0] - 9, s[1] + 1.4), (s[0] - 3, s[1] - 3), (s[0] + 3, s[1] - 3), (s[0] + 9, s[1] + 1.4), (s[0] + 6, s[1] + 8), (s[0] - 6, s[1] + 8)]); v.leg(hals, HP, v.bolling(hals, 2)); v.leg(m, st, v.bolling(m, 2.6)); v.leg(m & (np.abs(Y - h[1] + 2) < 1), '#e85888', v.bolling(m, 2.6)); [v.leg(v.m([(s[0] + q * 5.6, s[1] - .6), (s[0] + q * 6.8, s[1] - .6), (s[0] + q * 6, s[1] + 5), (s[0] + q * 4.8, s[1] + 5)], False), '#fff0d0') for q in (-1, 1)]
    for a in (p['aL'], p['aR']): lid(v, a, (5, 4.3, 3.4), HP, 1.2); lid(v, [a[2], a[2]], (4.2, 4.2), HP, 1)
    return v
def af(wie, p, pan=None, Q=None): # lijf, hals en hoofd, en dan verkleinen
    v = hans(p, pan, Q) if wie == 'hans' else patricia(p); x, y = p['s']; dx = 2 if p.get('achter') else 0; lid(v, [(x + dx, y - 7), (x, y - 1)], (7.4, 7.6) if wie == 'hans' else (5.8, 5.8), Q['huid'] if Q else HUID, 1.4, -.3)
    Q['voor'](v, x + dx, y - 14) if Q else hoofden.hans(v, x + dx, y - 14) if wie == 'hans' else hoofden.patricia(v, x, y - 13, False); return v.klein(B, 48, '#1c0c14')
S0, H0 = (37, 36), (37, 58)
def pose(s=S0, h=H0, aL=((-10, 4), (-14, 15), (-12, 26)), aR=((10, 4), (14, 15), (12, 26)), vL=-6, vR=6, kL=0, kR=0, oL=0, oR=0, zL=-1, zR=1, **k):
    f = lambda a: [(s[0] + x, s[1] + y) for x, y in a]; b = lambda q, vx, kn, o: [(h[0] + q * 4.6, h[1] + 3), ((h[0] + q * 4.6 + 37 + vx) / 2 + kn, 75 - o * .5), (37 + vx, 91 - o)]; return dict(s=s, h=h, aL=f(aL), aR=f(aR), bL=b(-1, vL, kL, oL), bR=b(1, vR, kR, oR), zL=zL, zR=zR, **k)
DANS = [pose(aL=((-10, 4), (-17, 12), (-11, 20)), aR=((10, 4), (17, 12), (11, 20)), kL=-2, kR=2), pose(s=(35, 36), h=(39, 58), aL=((-10, 4), (-17, 13), (-12, 21)), aR=((10, 3), (18, -6), (22, -18)), vL=-8, vR=8, kR=2), pose(s=(39, 36), h=(35, 58), aL=((-10, 3), (-18, -6), (-22, -18)), aR=((10, 4), (17, 13), (12, 21)), vL=-8, vR=8, kL=-2),
    pose(s=(36, 37), h=(40, 59), aL=((-10, 4), (-19, 6), (-25, -3)), aR=((10, 4), (19, 6), (25, -3)), vL=-5, vR=11, kR=3), pose(s=(38, 37), h=(34, 59), aL=((-10, 4), (-19, 6), (-25, -3)), aR=((10, 4), (19, 6), (25, -3)), vL=-11, vR=5, kL=-3), pose(s=(38, 34), h=(37, 56), aL=((-10, 3), (-17, -7), (-14, -19)), aR=((10, 3), (17, -7), (14, -19)), vL=-9, vR=9, oL=3, oR=3)]
def loop(f): # sluipen naar rechts, door de knieen
    a = math.sin(f * 2 * math.pi); s, h = (33, 40 - abs(a)), (30, 61 - abs(a) * .8); return pose(s=s, h=h, aL=((-9, 4), (-10 + a * 5, 14), (-3 + a * 7, 22)), aR=((9, 4), (12, 14), (20, 16)), vL=a * 12 - 7, vR=-a * 12 - 7, kL=4, kR=4, oL=max(0, math.cos(f * 2 * math.pi)) * 5, oR=max(0, -math.cos(f * 2 * math.pi)) * 5, zL=1, zR=1, achter=True)
def gast(haar, huid, kleed, broek, rok, st, lang): # feestgast op de achtergrond
    v = Verf(B, HG); p = DANS[st]; s, h = p['s'], p['h']
    for b, z in ((p['bR'], 1), (p['bL'], -1)): lid(v, b, (8, 6.4, 5), huid if rok else broek, 2); schoen(v, b[2][0], b[2][1] + 1, z, '#30202c')
    m = v.m([(s[0] - 10, s[1] + 1), (s[0], s[1] - 3), (s[0] + 10, s[1] + 1), (h[0] + 8, h[1] + 3), (h[0] - 8, h[1] + 3)] if not rok else [(s[0] - 8, s[1] + 1), (s[0], s[1] - 3), (s[0] + 8, s[1] + 1), (h[0] + 6, h[1] - 3), (h[0] + 12, h[1] + 17), (h[0] - 12, h[1] + 17), (h[0] - 6, h[1] - 3)]); v.leg(m, kleed, v.bolling(m, 3))
    for a in (p['aL'], p['aR']): lid(v, a[1:], (4.6, 4.4), huid, 1.2); lid(v, a[:2], (6.6, 5.4), kleed, 1.5)
    x, y = s[0], s[1] - 13; X, Y = v.xx, v.yy
    m = np.hypot((X - x) / 10.4, (Y - y + 2) / 11.4) < 1; v.leg(m, haar, v.bolling(m, 2.4)); lang and v.leg((np.abs(X - x) < 10.2) & (Y > y - 1) & (Y < y + 13), haar, v.bolling(m, 2.4)); lid(v, [(x, y + 8), (x, y + 13)], (6, 6), huid, 1, -.3); m = np.hypot((X - x) / 7.8, (Y - y - 1) / 9.6) < 1; m &= Y > y - 5 + np.abs(X - x + 3) * .3; v.leg(m, huid, v.bolling(m, 2.4))
    for q in (-3.2, 3.2): v.leg(np.hypot((X - x - q) / 1.3, (Y - y - .5) / 1.6) < 1, '#241418'); v.leg((np.abs(X - x - q) < 2) & (np.abs(Y - y + 2.6) < .5), haar)
    v.leg((np.abs(X - x) < 3) & (np.abs(Y - y - 6.2 + ((X - x) / 3) ** 2 * 1.2) < .8), '#a83c40'); return v
def maak(t): return gast(*t[1][:5], t[2], t[1][5]).klein(46, 22, '#1c0c14') if t[0] == 'gast' else af(*t)
if __name__ == '__main__':
    s = {}
    for i, p in enumerate(DANS): s[f'h{i}'] = ('hans', p); s[f'p{i}'] = ('patricia', dict(p, zw=[0, -3, 3, -4, 4, 0][i]))
    for i in range(6): p = loop(i / 6); s[f'l{i}'] = ('hans', p, (p['aR'][2][0] - 1, p['aR'][2][1], -.25))
    H = dict(h=(30, 61), aL=((-9, 4), (-10, 14), (-3, 22)), zL=1, zR=1, achter=True)
    s['l6'] = ('hans', pose(s=(33, 40), aR=((9, 4), (12, 14), (20, 16)), vL=-15, vR=0, kL=3, kR=4, **H), (52, 56, -.25)); s['l7'] = ('hans', pose(s=(33, 37), aR=((9, 3), (17, -3), (22, -10)), vL=-19, vR=2, kL=1, kR=4, **H), (54, 28, -.5))
    G = [('#241c1c', '#8c5434', '#3c78b8', '#c8b080', False, False), ('#2c1c2c', '#c07c50', '#a048b0', '#000000', True, True), ('#a83c20', '#f0b890', '#c03848', '#30344c', False, True), ('#b8b8c4', '#ecb08c', '#d8a030', '#4c3c30', False, False), ('#d8a040', '#f0b890', '#3c9858', '#2c4888', False, False)]
    for j, g in enumerate(G):
        for i in range(3): s[f'g{j}{i}'] = ('gast', g, i)
    with Pool(3) as pool: s = dict(zip(s, pool.map(maak, s.values())))
    vel('figuren', s, 608)
