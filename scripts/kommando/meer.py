# Ratten, kraaien, dorpelingen, voertuigen, eindbazen, kogels en ontploffingen.
from figuren import *
RAT = Stof('#28201c', '#48382e', '#6e5644', '#94785e', '#bc9e80', '#e0c8a8', ruis=.1, schaal=(1.4, 1.4, 1.4)); VEER = Stof('#0c0c18', '#1a1c30', '#2c3050', '#444c74', '#6c78a4', glans=.2)
MESGEEL = Stof('#5a2e10', '#8c5418', '#c88c28', '#f0c040', '#fff0a0', glans=.35); GRIJS = Stof('#3c3444', '#645c70', '#9490a0', '#c4c0c8', '#ece8e8', '#ffffff'); TREK = Stof('#0c2418', '#143c24', '#1c5c30', '#2c8440', '#54b058', '#98dc84', glans=.22)
ROEST = Stof('#2c100c', '#541c10', '#843418', '#b0542a', '#d08048', '#ecb07c', ruis=.14, schaal=(3, 3, 3), glans=.1); TANK = Stof('#1c1a14', '#34301f', '#56502f', '#7a7444', '#a49c60', '#d4cc90', ruis=.08, schaal=(4, 4, 4), glans=.12, vlek=('#20180f', '#3c2a18', '#5c4224', '#7c5c34', '#a08050', '#c8ac7c'), vs=(9, 7, 9), deel=.58)
PAARS = Stof('#1c0c34', '#341858', '#542c84', '#7c4cb4', '#ac80dc', '#dcc0f8', glans=.2); GLAS = Stof('#0c2438', '#1c4c6c', '#3c84a4', '#7cc4d8', '#d0f4f8', '#ffffff', glans=.5); LAMP = Stof('#e07818', '#f8b030', '#ffe068', '#fff8c0', gloei=True); GLOED = Stof('#c02010', '#f04818', '#ff9028', '#ffe068', gloei=True)
def rat(k, f, sprong=False):
    a = C(f) * 6; b = -C(f) * 6; y = -8 - abs(S(f)) * 2 - (3 if sprong else 0)
    for x, q, z in ((-6, a, -2.4), (5, b, -2.4), (-5, b, 2.4), (6, a, 2.4)): xx, yy, _ = loop(f + (0 if q == a else .5), 5, 4); k.samen(1).pil((x, y + 2, z), (x + xx * .5, y + 5, z), 2, 1.3, RAT).pil((x + xx * .5, y + 5, z), (x + xx, -1 + (yy if not sprong else -3), z), 1.3, 1, HUID).apart()
    k.samen(1).pil((-9, y, 0), (-15, y - 3 + S(f) * 2, 0), 1.3, 1, HUID).pil((-15, y - 3 + S(f) * 2, 0), (-22, y - 1 - S(f) * 3, 0), 1, .6, HUID).apart()
    k.samen(3).bol(-3, y - .5, 0, 8.4, 5.4, 5, RAT, -4).pil((4, y - 2, 0), (10, y - 3.6, 0), 4.4, 3.8, RAT).pil((10, y - 3.4, 0), (16, y - 1.6, 0), 3, 1.1, RAT).apart(); k.bol(17, y - 1.8, 0, 1.2, 1.1, 1.2, HUID); [k.bol(7.4, y - 8, z, 2.6, 3, 1.1, HUID) for z in (-2.6, 2.8)]
    k.ring(3.2, y - 1.6, 0, 4.4, 1, ROOD, ry=80); k.stip(11, y - 5, ['zz', 'wz'], OOG, 5); k.pil((14, y - .2, 1), (23, y - 1.6, 3), 1.2, .5, STAAL); k.doos(14.4, y, 1.4, 1.6, .8, .8, LEER)
def kraai(k, f):
    v = S(f) * 11; [k.samen(1.4).pil((-1, -1, z * 3), (-3, -1 - v * .7, z * 9), 3.4, 3, VEER).pil((-3, -1 - v * .7, z * 9), (-9, -1 - v * 1.25, z * 11), 3, 1, VEER).apart() for z in (-1, 1)]
    k.samen(2).bol(0, 0, 0, 8, 4.4, 4.4, VEER, 6).bol(8, -2.6, 0, 4, 3.8, 3.8, VEER).pil((-6, -1, 0), (-14, -2.4, 0), 2.6, 1.6, VEER).apart(); k.pil((11, -2, 0), (16, -1, 0), 1.8, .5, GEEL); k.samen(.6).bol(7.4, -4.4, 0, 3.8, 2.4, 3.8, LEER).apart(); k.stip(9, -4, ['wr'], OOG, 5)
    k.pil((1, 4, 2), (1, 7, 2), .7, .6, ORANJE)
def bomm(k): k.samen(.6).bol(0, 0, 0, 3.6, 4.8, 3.6, DONKER).buis((0, -4, 0), (0, -7, 0), 2, STAAL, 1).apart(); k.buis((-3, -7, 0), (3, -7, 0), 1, ROOD)
# ---------- dorpelingen: vastgebonden en bevrijd ----------
def kleed(*kl, **q): return Stof(*kl, **q)
JEANS = Stof('#101c3c', '#1c3464', '#30548c', '#4c7cb4', '#80acd8'); RUIT = Stof('#141c40', '#20386c', '#345c9c', '#5080c0', '#84acdc', vlek=('#4c1420', '#8c2830', '#c84840', '#e88070', '#ffc0b0'), patroon=ruit(3.2)); BRUIN = Stof('#1c100c', '#38201a', '#583428', '#7c5038', '#a87854'); BLOND = Stof('#6c4010', '#a87020', '#dca838', '#f8d870', '#fff4b8'); BLAUWT = Stof('#0c2c30', '#145054', '#1c7c78', '#3cac9c', '#88dcc4', vlek=('#5a4a10', '#947c20', '#ccb040', '#ecd878', '#fff4b8'), vs=(2.4, 2.4, 2.4), deel=.55); ZHUID = Stof('#1c0c08', '#38190f', '#5c2c18', '#844428', '#ac6840', '#d09870'); PIJ = Stof('#40081c', '#780c20', '#b41828', '#dc3838', '#f87860'); ROZE = Stof('#5c1840', '#983068', '#d85090', '#f888b8', '#ffc8dc')
MENS = { # broek, trui, vel, haar, soort
    'hans': (JEANS, RUIT, HUID, BRUIN, 'krul'), 'sabina': (JEANS, BLAUWT, HUID, BRUIN, 'lang'), 'manny': (JEANS, GRIJS, HUID, BRUIN, 'dread'), 'anita': (PAARS, BLAUWT, HUID, GRIJS, 'kort'), 'henk': (JEANS, PIJ, HUID, GRIJS, 'hoed'), 'pastoor': (PIJ, PIJ, HUID, GRIJS, 'baard'), 'kwame': (KHAKI, ORANJE, ZHUID, ZWART, 'helm'), 'wong': (ZWART, PIJ, HUID, ZWART, 'knot'), 'patricia': (ROZE, GEEL, HUID, BLOND, 'lang'), 'robin': (GROEN, PAARS, HUID, ROZE, 'kuif'), 'raadslid': (DONKER, GRIJS, HUID, ORANJE, 'kaal')}
def hoofd(k, x, y, wie, d=0, blij=False, lint=0):
    _, _, vel_, haar, srt = MENS[wie]; k.duw(x, y, 0, d); k.samen(1.4).bol(0, 0, 0, 5, 5.6, 4.8, vel_).bol(4.6, .8, 0, 1.6, 1.5, 1.4, vel_).apart(); k.bol(-1, .6, 4.4, 1.2, 1.7, .9, vel_)
    if srt in ('krul', 'lang', 'dread', 'kort', 'knot'): k.samen(1.4).bol(-1.4, -2.8, 0, 5.8, 4.4, 5.6, haar).bol(-3.6, .4, 0, 3.2, 4.6, 5, haar).bol(2.4, -4.4, 0, 3, 2, 3.6, haar).apart()
    if srt == 'krul': [k.bol(a, b, 3, 2, 2, 2, haar) for a, b in ((-5, -3), (-3, -6), (1, -6.6), (-5.6, 1), (4, -5))]
    if srt == 'lang': k.samen(1.6).pil((-3.6, 1, 0), (-5.4, 9 + lint * .4, 0), 4, 2.2, haar).apart()
    if srt == 'dread': [k.pil((-3 - i * .9, 1, 4 - i * 2.2), (-4.4 - i * 1.4, 10 + (i % 2) * 2, 4 - i * 2.2), 1.3, .9, haar) for i in range(4)]; k.samen(1).bol(-1, -5, 0, 6.6, 3, 6.2, GRIJS, -8).pil((3, -4.4, 0), (7, -3.8, 0), 1.6, .8, GRIJS).apart()
    if srt == 'knot': k.bol(-5, -6, 0, 2.6, 2.6, 2.6, haar)
    if srt == 'hoed': k.buis((-.5, -4, 0), (-.7, -3, 0), 10, GEEL); k.samen(.6).buis((-.6, -8.6, 0), (-.6, -4, 0), 5, GEEL, 5.8).apart(); k.buis((-.6, -5.4, 0), (-.6, -4, 0), 6, BLAUW)
    if srt == 'baard': k.samen(1).bol(-3, -3, 0, 4, 3.4, 5, haar).bol(1.6, 5, 0, 4, 4.4, 3.8, haar).apart()
    if srt == 'helm': k.samen(1).bol(-.4, -3.4, 0, 6.2, 4.6, 6, GEEL).buis((.6, -2.4, 0), (.6, -1.8, 0), 7.4, GEEL).apart()
    if srt == 'kuif': [k.pil((a, -3, 0), (a - 1.6, -11 + abs(a), 0), 1.8, .7, haar) for a in (-4, -1.6, .8, 3)]; k.bol(-2, -2.4, 0, 4.4, 3.6, 4.8, ZWART)
    if srt == 'kaal': k.bol(2.4, 4, 0, 3.2, 2.2, 3.4, haar)
    k.stip(1, -1, ['z z'] if not blij else ['z z', ' z '][:1], {'z': '#1a0e18'}, 5)
    if srt in ('kort', 'baard', 'kaal'): k.stip(0, -2, ['ddddd'], {'d': '#4c2028'}, 5)
    if blij: k.stip(2, 2, ['wwz', 'zz '], {'w': '#ffffff', 'z': '#80202c'}, 5)
    k.pop()
def mens(k, wie, vA=(-3.4, 0, 0), vB=(3.4, 0, 0), heup=(0, -15), leun=0, h1=(6, -18), h2=(5, -18), blij=False, kd=0, touw=False, lint=0):
    br, tr, vel_, haar, srt = MENS[wie]; x, y = heup; r = math.radians(leun); sx, sy = x + math.sin(r) * 11, y - math.cos(r) * 11; kt = tr
    armpje(k, (sx - .4, sy + 1), h2, -4, 6.2, kt, vel_, dik=1.9); been(k, (x - .8, y), vA[:2], vA[2], -2.8, 7.2, br, LEER, 2.4); been(k, (x + .8, y), vB[:2], vB[2], 2.8, 7.2, br, LEER, 2.4)
    k.samen(2).pil((x, y - .4, 0), (sx, sy + 1, 0), 4.2 + (1.4 if wie in ('henk', 'raadslid', 'pastoor') else 0), 4.8, tr).apart()
    if wie == 'pastoor': k.samen(1).buis((x, y - 2, 0), ((vA[0] + vB[0]) / 2, -4, 0), 4.8, PIJ, 6.6).apart()
    if wie == 'henk': k.samen(1).bol(x + .4, y - 2, .8, 5.8, 4.8, 5.4, JEANS).doos(x + 3, y - 7, 2.6, 2, 3, 2.6, JEANS).apart()
    if touw: [k.ring(x + (sx - x) * q, y - 3 - q * 7, 0, 5.9, .9, GEEL, rx=80) for q in (0, .35, .7)]
    hoofd(k, sx + 1.4 + math.sin(r) * 5, sy - 6.6, wie, leun * .5 + kd, blij, lint); armpje(k, (sx - .6, sy + 2), h1, 4.6, 6.2, kt, vel_, dik=1.9)
def dorp():
    D = {}
    def maak(n, fn, w=64, h=72, ox=32, oy=60): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy), ox, oy)
    for q in MENS:
        for i in range(2): maak(f'{q}_vast{i}', lambda k: mens(k, q, (3, 0, 0), (9, 0, 0), (-1, -5), 4 + i * 5, (-5, -9), (-5, -9), kd=i * 12, touw=True))
        maak(f'{q}_vrij0', lambda k: mens(k, q, h1=(9, -32), h2=(-9, -32), blij=True, kd=-8)); maak(f'{q}_vrij1', lambda k: mens(k, q, h1=(6, -36), h2=(-6, -36), heup=(0, -16), blij=True, kd=-12)); maak(f'{q}_groet', lambda k: mens(k, q, h1=(6, -31), h2=(-4, -14), blij=True))
        for i in range(6): f = i / 6; maak(f'{q}_ren{i}', lambda k: mens(k, q, loop(f + .5, 8, 6), loop(f, 8, 6), (1, -15 + abs(S(f)) * 1.3), 14, (6 - S(f) * 8, -20), (6 + S(f) * 8, -20), True, lint=S(f * 2) * 3))
    return D
# ---------- voertuigen ----------
def wiel(k, x, y, z, r, hoek, band=ZWART, velg=GEEL, dik=4, nop=14):
    k.duw(x, y, z, hoek); k.buis((0, 0, -dik), (0, 0, dik), r - 1.4, band, rond=2)
    for i in range(nop): a = i * 2 * math.pi / nop; k.doos(math.cos(a) * (r - 1), math.sin(a) * (r - 1), 0, 1.5, 1.2, dik + .3, band, math.degrees(a))
    k.buis((0, 0, dik - 1), (0, 0, dik + .7), r * .56, velg); k.buis((0, 0, dik), (0, 0, dik + 1.6), r * .2, STAAL); [k.bol(math.cos(i * 1.2566) * r * .38, math.sin(i * 1.2566) * r * .38, dik + .8, 1, 1, .8, DONKER) for i in range(5)]; k.pop()
def trekker(k, f=0, wip=0, leeg=True): # Henks trekker met een kanon erop
    y = wip; wiel(k, -15, -14, -9, 14, f * 25.7); wiel(k, 19, -9, -8, 9, f * 40, nop=10, dik=3)
    k.samen(1).doos(12, -21 + y, 0, 17, 6.4, 6.4, TREK, rond=2.4).doos(24, -19 + y, 0, 5.4, 7.6, 7, TREK, rond=2).apart(); k.doos(-9, -17 + y, 0, 13, 5, 7, TREK, rond=1.6); k.doos(29.4, -19 + y, 0, .9, 5.6, 5.4, DONKER); [k.doos(30, -23 + i * 2.6 + y, 0, .8, .6, 5, STAAL) for i in range(4)]; k.bol(29, -26 + y, 5.4, 2.4, 2.4, 2, LAMP)
    k.buis((16, -26 + y, 3), (16, -38 + y, 3), 1.6, DONKER); k.buis((16, -36 + y, 3), (16, -40 + y, 3), 2.2, STAAL); k.doos(12, -21 + y, 6.6, 9, 3.6, .8, MESGEEL, rond=.4); [k.doos(5 + i * 3.4, -21 + y, 7.4, 1, 2.8, .4, DONKER) for i in range(5)]
    k.samen(1.2).bol(-9, -26 + y, 0, 13, 7.6, 9.6, STAAL).doos(-9, -23.4 + y, 0, 13.4, 3, 9.4, STAAL, rond=2).apart(); [k.bol(-19 + i * 5, -23.4 + y, 9.6, .9, .9, .8, DONKER) for i in range(5)]; k.buis((-9, -34.4 + y, 0), (-9, -32 + y, 0), 6, DONKER); k.doos(-20, -30 + y, 3, 2, 5, 3, ROOD, -10)
    wiel(k, -15, -14, 9, 14, f * 25.7); wiel(k, 19, -9, 8, 9, f * 40, nop=10, dik=3); k.samen(1).bol(-15, -20 + y, 9, 15, 10.4, 5, TREK).apart() if False else None
def kanon(k, hoek=0, terug=0, s=1):
    k.duw(0, 0, 0, hoek); k.buis((2 - terug, 0, 0), (20 - terug, 0, 0), 2.6 * s, STAAL, 2.2 * s); k.buis((18 - terug, 0, 0), (23 - terug, 0, 0), 3.5 * s, DONKER); k.bol(0, 0, 0, 5 * s, 5 * s, 5 * s, STAAL); k.pop()
def rups(k, x0, x1, y, z, f, h=7): # rupsband met wielen
    n = int((x1 - x0) / 9); k.doos((x0 + x1) / 2, y - h, z, (x1 - x0) / 2, h, 4.6, ZWART, rond=h); om = 2 * (x1 - x0 - 2 * h) + 2 * math.pi * h; st = int(om / 5)
    for i in range(st):
        u = ((i + f) * om / st) % om; L = x1 - x0 - 2 * h
        if u < L: q = (x0 + h + u, y - 2 * h, 0)
        elif u < L + math.pi * h: a = (u - L) / h; q = (x1 - h + math.sin(a) * h, y - h - math.cos(a) * h, math.degrees(a))
        elif u < 2 * L + math.pi * h: q = (x1 - h - (u - L - math.pi * h), y, 0)
        else: a = (u - 2 * L - math.pi * h) / h; q = (x0 + h - math.sin(a) * h, y - h + math.cos(a) * h, math.degrees(a))
        k.doos(q[0], q[1], z, 1.7, .8, 5, STAAL, q[2])
    for i in range(n): x = x0 + h + (x1 - x0 - 2 * h) * i / max(1, n - 1); k.buis((x, y - h, z + 3), (x, y - h, z + 5.6), h * .66, TANK); k.buis((x, y - h, z + 5), (x, y - h, z + 6.4), h * .24, STAAL)
def tank(k, f=0, wip=0): # vossentank, kijkt naar rechts
    y = wip; rups(k, -30, 30, 0, -10, f); k.samen(1.4).doos(0, -17 + y, 0, 28, 5.4, 11, TANK, rond=2.4).doos(22, -14 + y, 0, 9, 4, 11, TANK, 30, rond=2).apart(); k.samen(1.4).bol(-4, -26 + y, 0, 15, 8, 11, TANK).doos(-6, -24 + y, 0, 14, 4.6, 10, TANK, rond=2).apart(); k.buis((-8, -36 + y, 0), (-8, -32 + y, 0), 5, TANK); k.doos(-20, -27 + y, 0, 4, 4, 7, LEER); k.buis((-24, -14 + y, 6), (-32, -18 + y, 6), 2, DONKER); [k.bol(-14 + i * 5.4, -22 + y, 10.4, 1, 1, .8, STAAL) for i in range(5)]
    k.samen(.5).pil((-8, -25 + y, 11), (-1, -28 + y, 11), 2.2, .8, VOS).pil((-7, -27 + y, 11), (-9, -31 + y, 11), 1.2, .4, VOS).apart(); rups(k, -30, 30, 0, 10, f)
def nest(k, f=0, hoek=0): # mitrailleurpost van zandzakken met een vos erachter
    vossenkop(k, -7, -24 + f, hoek * .3, 'pan', oog='boos'); k.samen(1).pil((-9, -18, 0), (-10, -8, 0), 5, 5, GROEN).apart(); k.duw(3, -20 + f, 3, hoek); k.doos(-2, 0, 0, 6, 2, 1.8, DONKER); k.buis((3, -.6, 0), (15, -.6, 0), 1.4, STAAL); k.doos(-7, 1, 0, 2, .8, 2.4, LEER); k.pop(); k.pil((3, -18, 3), (3, -8, 3), 1, 1, DONKER)
    for j, n in enumerate((4, 3, 3)):
        for i in range(n): k.bol(-14 + i * 9 + (j % 2) * 4.5 + (4.5 if j == 2 else 0) * 0, -4 - j * 5.6, 8, 5.6, 3.3, 5, KHAKI, (i * 37 + j * 11) % 9 - 4)
def voertuigen():
    D = {}
    def maak(n, fn, w=120, h=90, ox=60, oy=74): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy, diep=90), ox, oy)
    for i in range(4): maak(f'trek{i}', lambda k: trekker(k, i / 4, (i % 2) * -.8)); maak(f'tank{i}', lambda k: tank(k, i / 4, (i % 2) * -.8))
    for a in range(0, 181, 15): maak(f'kan{a}', lambda k: kanon(k, -a), 64, 64, 32, 32)
    for i in range(8): f = i / 8; maak(f'rat{i}', lambda k: rat(k, f)); maak(f'kraai{i}', lambda k: kraai(k, f))
    maak('ratsprong', lambda k: rat(k, .1, True)); maak('ratdood', lambda k: (k.duw(0, -4, 0, 180).duw(0, 8, 0), rat(k, .3), k.pop().pop())); maak('kraaidood', lambda k: (k.duw(0, 0, 0, 150), kraai(k, .3), k.pop()))
    for i, h in enumerate((0, -25, -50)): maak(f'nest{i}', lambda k: nest(k, 0, h)); maak(f'nests{i}', lambda k: nest(k, -1, h))
    return D
# ---------- eindbazen ----------
def dorser(k, f=0, wip=0, stuk=0): # 1: de Dorser, een gepantserde maaidorser
    y = wip; wiel(k, 34, -21, -14, 21, f * 25, dik=5); wiel(k, -46, -13, -12, 13, f * 40, nop=11)
    k.samen(1.6).doos(0, -52 + y, 0, 50, 20, 17, PIJ if not stuk else ROEST, rond=4).doos(-14, -30 + y, 0, 42, 8, 15, ROEST, rond=2).doos(42, -44 + y, 0, 14, 14, 15, ROEST, 14, rond=3).apart()
    k.samen(1).doos(28, -83 + y, 0, 16, 14, 13, GLAS, rond=2).apart(); k.doos(28, -98 + y, 0, 19, 2, 15, STAAL); [k.doos(x, -83 + y, 13, 1.2, 14, 1.4, DONKER) for x in (12, 28, 44)]; k.duw(26, -80 + y, 12, m=1.25); vossenkop(k, 0, 0, 0, 'pet'); k.pop()
    k.buis((-34, -72 + y, 0), (-34, -98 + y, 0), 4, DONKER); k.buis((-34, -96 + y, 0), (-34, -104 + y, 0), 5.4, STAAL); k.buis((-20, -72 + y, 6), (-20, -90 + y, 6), 3, DONKER); k.buis((-20, -88 + y, 6), (-20, -94 + y, 6), 4, STAAL)
    for i in range(6): k.doos(-40 + i * 15, -53 + y, 17.4, 6, 12, 1, STAAL if i % 2 else MESGEEL, rond=.6); [k.bol(-44 + i * 15 + a, -63 + y + b, 18.6, 1, 1, .7, DONKER) for a in (0, 8) for b in (0, 20)]
    k.buis((-2, -53 + y, 17), (-2, -53 + y, 19.4), 13, CREME); k.samen(.8).bol(-2, -53 + y, 19, 6.4, 5.4, 2.6, VOS).pil((-2, -50 + y, 20), (-2, -45 + y, 21), 3, 1.2, VOS).pil((-6, -56 + y, 20), (-9, -63 + y, 20), 2.6, .6, VOS).pil((2, -56 + y, 20), (5, -63 + y, 20), 2.6, .6, VOS).apart(); k.stip(-6, -54 + y, ['zz   zz', ' z   z '], OOG, 24); k.stip(-3, -46 + y, ['zz'], OOG, 24)
    k.doos(-64, -36 + y, 0, 10, 5, 8, STAAL, -14); k.doos(66, -22 + y, 0, 14, 4, 15, STAAL, 24, rond=1); [k.pil((74, -13 + y, z), (90, -6 + y, z), 1.8, .5, STAAL) for z in (-12, -4, 4, 12)]
    wiel(k, 34, -21, 15, 21, f * 25, dik=5); wiel(k, -46, -13, 13, 13, f * 40, nop=11)
    k.duw(84, -34 + y, 0, f * 60); [k.buis((math.cos(a) * 20, math.sin(a) * 20, -17), (math.cos(a) * 20, math.sin(a) * 20, 17), 1.8, MESGEEL) for a in (i * math.pi / 3 for i in range(6))]
    for i in range(6): a = i * math.pi / 3; k.buis((0, 0, 16), (math.cos(a) * 20, math.sin(a) * 20, 16), 1.2, ROOD); k.pil((math.cos(a) * 20, math.sin(a) * 20, 14), (math.cos(a) * 20 + math.cos(a + 1) * 7, math.sin(a) * 20 + math.sin(a + 1) * 7, 14), 1.4, .4, STAAL)
    k.buis((0, 0, -18), (0, 0, 18), 3.4, DONKER); k.pop(); k.doos(66, -42 + y, 17, 20, 2, 1.6, ROOD, 16)
RIET = Stof('#2c1c10', '#543818', '#846028', '#b08c40', '#d8b868', '#f4e0a0', ruis=.3, schaal=(1.4, 9, 1.4)); BAKSTEEN = Stof('#38100c', '#5c1c14', '#842c1c', '#a84428', '#cc6c44', '#e8a078', patroon=lambda a, b, c, y: (y - .28 * ((np.mod(b, 4) < .9) | (np.mod(np.arctan2(c, a) * 13 + np.floor(b / 4) * 3, 6) < .8)), None))
ZEIL = Stof('#7c6c5c', '#b09c80', '#dcc8a4', '#f4e8cc', '#fffcf0')
def molen(k, f=0, zeil=0, stuk=0): # 2: de Vliegende Molen; middelpunt op (0, 0)
    k.samen(1).buis((0, -30, 0), (0, 22, 0), 17, RIET if not stuk else ROEST, 27, rond=2).apart(); k.buis((0, 20, 0), (0, 40, 0), 26, BAKSTEEN, 29, rond=1); k.buis((0, 17, 0), (0, 20, 0), 33, HOUT); [k.buis((math.cos(a) * 32, 6, math.sin(a) * 32), (math.cos(a) * 32, 18, math.sin(a) * 32), 1, HOUT) for a in np.linspace(.2, 6.3, 14)]; k.ring(0, 7, 0, 32, 1.1, HOUT, rx=90)
    k.samen(3).bol(0, -36, 0, 21, 13, 19, TREK).pil((0, -38, 0), (-22, -34, 0), 9, 4, TREK).apart(); k.bol(13, -34, 3, 11, 9, 13, GLAS); vossenkop(k, 13, -38, 0, 'bril')
    k.buis((-3, -48, 0), (-3, -60, 0), 3, STAAL); k.bol(-3, -61, 0, 5, 3.4, 5, DONKER); b = abs(math.cos(f * math.pi)); k.doos(-3, -63, 0, 12 + 52 * b, 1, 3, STAAL, 3); k.doos(-3, -63, 0, 12 + 52 * (1 - b), .9, 3, STAAL, -2)
    k.pil((-22, -34, 0), (-46, -30, 0), 3, 2, HOUT); k.duw(-47, -30, 3, f * 90); [k.doos(0, 0, 0, 10, 1.6, .8, ROOD, a) for a in (0, 90)]; k.pop()
    for x in (-15, 15): k.buis((x, 38, 8), (x, 46, 8), 7, STAAL, 5); k.bol(x, 47, 8, 4, 3, 4, GLOED)
    k.doos(0, 28, 26, 9, 8, 4, DONKER); k.buis((22, 26, 14), (40, 28, 14), 3.4, STAAL); k.buis((37, 28, 14), (42, 28, 14), 4.6, DONKER); [k.doos(x, -4, 23, 4, 5, 2, LAMP) for x in (-8, 8)]
    k.duw(2, -26, 27, zeil * 90) # de wieken
    for i in range(4):
        k.duw(0, 0, 0, i * 90); k.buis((0, 0, 0), (0, -52, 0), 1.7, HOUT, 1.2); k.doos(6, -31, 0, 5, 20, .7, ZEIL if (i + stuk) % 2 or not stuk else ROEST, rond=.4); [k.doos(5.6, -12 - q * 6.4, .8, 6, .6, .7, HOUT) for q in range(7)]; k.pop()
    k.bol(0, 0, 0, 4.6, 4.6, 5, ROOD); k.pop()
AAL = Stof('#0c1820', '#183038', '#28504c', '#407858', '#6ca45c', '#acd070', '#e4f0a0', glans=.35, vlek=('#14101c', '#28203c', '#443860', '#64588c', '#9484b8', '#c8bce0', '#f0e8ff'), vs=(7, 7, 7), deel=.6); BUIK = Stof('#6c5834', '#a08c54', '#d0c080', '#f0e8b4', '#fffce0'); BOT = Stof('#2c2018', '#584430', '#8c7450', '#bca47c', '#e4d4ac', '#fffae0', ruis=.12); SLIJM = Stof('#2c0c4c', '#58209c', '#8c44dc', '#c084ff', '#ecd0ff', '#ffffff', glans=.4)
def aalkop(k, bek, kaal): # 2: de Reuzenaal, kop naar rechts, nek op (0, 0)
    if not kaal:
        k.samen(4).pil((-8, 0, 0), (12, -3, 0), 17, 16, AAL).pil((12, -4, 0), (42, -1, 0), 14, 6, AAL).apart(); k.samen(2).pil((2, 9, 0), (36, 9 + bek * 11, 0), 9, 5, BUIK).apart(); k.samen(1.6).doos(6, -17, 0, 15, 3, 11, MESGEEL, 5, rond=2.6).pil((-4, -18, 0), (-18, -31, 0), 5, .8, MESGEEL).pil((8, -18, 0), (-3, -34, 0), 5, .8, MESGEEL).apart()
    else:
        k.samen(3).bol(4, -4, 0, 19, 13, 13, BOT).pil((14, -6, 0), (42, -2, 0), 9, 5, BOT).apart(); k.samen(2).pil((-2, 9, 0), (36, 9 + bek * 11, 0), 5, 3.4, BOT).apart(); k.buis((-14, 4, 6), (6, 8, 6), 2.4, STAAL); k.pil((-6, -14, 0), (-17, -27, 0), 4, .7, BOT); k.bol(-5, 1, 8, 5, 5, 4, DONKER)
    [k.pil((14 + i * 6, 3, z), (15 + i * 6, 10, z), 2, .3, CREME) for i in range(5) for z in (-6, 6)]; [k.pil((14 + i * 6, 8 + bek * (2 + i * 2), z), (15 + i * 6, 2 + bek * (2 + i * 2), z), 1.8, .3, CREME) for i in range(4) for z in (-4, 5)]
    if bek: k.bol(14, 6 + bek * 3, 0, 12, 3 + bek * 3, 8, PIJ if not kaal else SLIJM)
    k.bol(15, -9, 11, 6, 5, 4, DONKER); k.bol(16, -9, 13.4, 4.2, 3.6, 3, GLOED if kaal else LAMP)
def aallid(k, i, kaal, staart_=False):
    if staart_: k.samen(2).pil((10, 0, 0), (-22, 0, 0), 11, 2, BOT if kaal else AAL).pil((-8, 0, 0), (-34, -12, 0), 5, 1, BOT if kaal else MESGEEL).pil((-8, 0, 0), (-34, 12, 0), 5, 1, BOT if kaal else MESGEEL).apart(); return
    if kaal: k.buis((-9, 0, 0), (9, 0, 0), 5, BOT, 6.4, rond=2); k.pil((0, -4, 0), (-6, -19, 0), 4, .8, BOT); [k.samen(1).pil((0, 0, 3), (4, 11, 11), 2.4, 2, BOT).pil((4, 11, 11), (-2, 18, 6), 2, .7, BOT).apart() for _ in (0,)]; k.bol(3, 0, 6, 3, 3, 3, SLIJM)
    else: k.samen(3).bol(0, 0, 0, 14, 16, 16, AAL).apart(); k.bol(0, 9, 3, 12, 8, 13, BUIK); k.samen(1.4).pil((2, -13, 0), (-9, -25, 0), 6, .8, MESGEEL).doos(1, -13, 0, 8, 3, 9, MESGEEL, rond=2).apart()
def slijm(k, i): k.bol(0, 0, 0, 5.4 + (i % 2) * .7, 5.4 - (i % 2) * .7, 5, SLIJM)
def mechbeen(k, heup, voet, z, dik=1.):
    kn, e = knie(heup, (voet[0] - 4, voet[1] - 12), 30, 30, -1); k.samen(1).pil((*heup, z), (*kn, z), 11 * dik, 8 * dik, STAAL).apart(); k.pil((heup[0], heup[1], z + 4), (kn[0], kn[1], z + 5), 6, 4, ROEST); k.buis((kn[0], kn[1], z - 8), (kn[0], kn[1], z + 9), 8 * dik, DONKER); k.buis((kn[0], kn[1], z + 7), (kn[0], kn[1], z + 11), 4, MESGEEL); k.samen(1).pil((*kn, z), (*e, z), 6.4 * dik, 5 * dik, STAAL).apart(); k.buis((kn[0] + 5, kn[1] + 3, z + 5), (e[0] + 5, e[1], z + 5), 2, MESGEEL)
    k.samen(1.6).doos(e[0] + 5, e[1] + 8, z, 14, 4, 9, STAAL, rond=3).bol(e[0], e[1] + 3, z, 8, 7, 8, STAAL).apart(); [k.pil((e[0] + 16, e[1] + 7, z + q), (e[0] + 25, e[1] + 11, z + q), 3, .8, MESGEEL) for q in (-6, 0, 6)]
def mech(k, f=0, sta=False, stuk=0): # 3: de IJzeren Vos; voeten op (0, 0)
    b = (0, 0) if sta else (S(f) * 3 * 0, -abs(S(f)) * 4); X, Y = 0, -66 + b[1]; L = lambda o: loop(f + o, 20, 16)[:2] if not sta else (8 if o else -8, 0)
    v = L(.5); mechbeen(k, (X - 26, Y + 8), (v[0] - 32, v[1]), -16); v = L(0); mechbeen(k, (X + 22, Y + 8), (v[0] + 30, v[1]), -16)
    p0 = (X - 40, Y - 6); [k.samen(2).pil((p0[0] - i * 11, p0[1] - i * i * 2.2 + S(f + i * .15) * i, 0), (p0[0] - 11 - i * 11, p0[1] - (i + 1) ** 2 * 2.2 + S(f + i * .15) * i, 0), 6 + i * 1.6, 7 + i * 1.6 if i < 3 else 2, (ROEST, STAAL, ROEST, CREME)[i]).apart() for i in range(4)]
    k.samen(2).bol(X - 20, Y - 2, 0, 27, 20, 20, ROEST).bol(X + 18, Y - 6, 0, 28, 23, 22, ROEST).apart(); [k.ring(X + q, Y - 4, 0, 22 + (q > 0) * 1.4, 2.2, STAAL, ry=90) for q in (-26, -8, 10, 28)]; k.doos(X - 4, Y - 24, 0, 20, 5, 12, DONKER, rond=2)
    [(k.buis((X - 16 + i * 10, Y - 26, 5), (X - 18 + i * 10, Y - 42, 5), 4.4, STAAL), k.bol(X - 18.4 + i * 10, Y - 43, 5, 3, 2, 3, DONKER)) for i in range(3)]; k.bol(X + 4, Y - 2, 21, 9, 9, 4, DONKER); k.bol(X + 4, Y - 2, 23, 6.4, 6.4, 4, GLOED)
    v = L(0); mechbeen(k, (X - 24, Y + 8), (v[0] - 30, v[1]), 16); v = L(.5); mechbeen(k, (X + 24, Y + 8), (v[0] + 32, v[1]), 16); k.pil((X + 30, Y - 12, 0), (X + 46, Y - 26, 0), 12, 11, STAAL)
def mechkop(k, bek=0, oog=LAMP, kaal=False):
    ROEST = STAAL if kaal else globals()['ROEST'] # draaipunt in de nek op (0, 0)
    k.samen(3).bol(8, -8, 0, 20, 17, 18, ROEST).pil((16, -3, 0), (44, 1, 0), 11, 5, ROEST).apart(); k.samen(1).pil((12, 7, 0), (38, 8 + bek * 5, 0), 6.4, 3.4, STAAL).apart(); k.bol(47, -1, 0, 4.6, 4.2, 4.6, DONKER); [k.pil((22 + i * 5, 4, z), (22.6 + i * 5, 9.4, z), 1.5, .3, CREME) for i in range(4) for z in (-4, 5)]
    if bek: k.bol(24, 5 + bek * 2, 0, 9, 2 + bek * 2, 7, GLOED)
    for z in (-11, 11): k.samen(.8).pil((0, -20, z), (-8, -45, z * 1.3), 9, 1, ROEST).apart(); k.pil((1, -23, z + 5), (-6, -39, z * 1.3 + 4), 4, .6, DONKER)
    k.doos(21, -13, 12, 8, 3.4, 5, DONKER, 16); k.bol(22, -11.6, 15, 5.4, 2.7, 3.6, oog, 14); [k.bol(-2 + i * 7, 2 - i * .4, 16.6 - i * .6, 1.3, 1.3, 1, STAAL) for i in range(4)]; k.doos(4, -24, 0, 12, 1.6, 9, STAAL, -8)
def generaal(k, i): vos(k, heup=(0, -15 - i), h=None) if False else vos(k, (-4, 0, 0), (4, 0, 0), (0, -15), (0, -8)[i], (6, -17), (12, -30 - i * 3), None, None, helm='pet', uniform=PAARS, bek=i * 2, extra=lambda k, h: (k.samen(1).pil((-4, -26, -5), (-12, -8 - i * 4, -5), 4, 6, PIJ).apart(), [k.bol(3 + q * 1.6, -23, 5.4, .8, .8, .6, GEEL) for q in range(3)]))
def bazen():
    D = {}
    def maak(n, fn, w=220, h=150, ox=100, oy=130): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy, diep=110), ox, oy)
    G = lambda fn: (lambda k: (k.duw(m=1.25), fn(k), k.pop()))
    for i in range(6): maak(f'dorser{i}', G(lambda k: dorser(k, i / 6, (i % 2) * -.8)), 280, 190, 130, 160); maak(f'dorserk{i}', G(lambda k: dorser(k, i / 6, (i % 2) * -.8, 1)), 280, 190, 130, 160)
    for i in range(16):
        for q in (0, 1): D_ = lambda fn: (lambda k: (k.duw(0, 0, 0, i * 22.5), fn(k), k.pop())); [maak(f'aal{"k" * q}{b}_{i}', D_(lambda k: aalkop(k, b, q)), 130, 130, 65, 65) for b in (0, 1)]; maak(f'lid{"k" * q}_{i}', D_(lambda k: aallid(k, 0, q)), 90, 90, 45, 45); maak(f'staart{"k" * q}_{i}', D_(lambda k: aallid(k, 0, q, True)), 100, 100, 50, 50)
    for i in range(8): maak(f'molen{i}', lambda k: molen(k, i / 4, i / 8), 180, 200, 90, 90); maak(f'molenk{i}', lambda k: molen(k, i / 4, i / 8, 1), 180, 200, 90, 90)
    for i in range(8): maak(f'mech{i}', G(lambda k: mech(k, i / 8)), 300, 190, 150, 165)
    maak('mechsta', G(lambda k: mech(k, 0, True)), 300, 190, 150, 165); [maak(f'mkop{i}', G(lambda k: mechkop(k, i)), 170, 140, 65, 80) for i in range(3)]; [maak(f'mkopk{i}', G(lambda k: mechkop(k, i, GLOED, True)), 170, 140, 65, 80) for i in range(3)]; [maak(f'gen{i}', lambda k: generaal(k, i), 64, 72, 32, 60) for i in range(2)]; return D
# ---------- ontploffingen, kogels en spullen ----------
VUUR = [Stof('#f8a020', '#ffd850', '#fff4a0', '#ffffff', '#ffffff', ruis=.3, schaal=(4, 4, 4), licht=.2), Stof('#c43410', '#f07818', '#ffb030', '#ffe468', '#fffcd0', ruis=.4, schaal=(3.4, 3.4, 3.4), licht=.1), Stof('#701408', '#b83010', '#ec6818', '#ffa830', '#ffe068', ruis=.45, schaal=(3, 3, 3)), Stof('#380c0c', '#6c1c10', '#ac3814', '#e07020', '#ffb040', ruis=.5, schaal=(3, 3, 3)), Stof('#180c10', '#30181a', '#58281c', '#944020', '#d87830', ruis=.55, schaal=(3, 3, 3), licht=-.05)]
ROOK = [Stof('#141014', '#28222a', '#403840', '#5c5258', '#80747a', ruis=.4, schaal=(3, 3, 3)), Stof('#2c262c', '#443c42', '#60565c', '#80767a', '#a49a9c', ruis=.35, schaal=(3, 3, 3))]
def knal(D, naam, n, R, bollen, zaad, plat=1.):
    r = np.random.default_rng(zaad); B = [(r.uniform(0, 6.283), r.uniform(.15, 1) ** .7, r.uniform(-1, 1), r.uniform(.7, 1.25), r.uniform(0, .25)) for _ in range(bollen)]; w = int(R * 3.4)
    for i in range(n):
        t = i / (n - 1); k = Klei(); u = 1 - (1 - t) ** 2.4
        for a, d, z, m, w0 in B:
            q = max(0, min(1, (t - w0 * .5) / (1 - w0 * .5))); x, y = math.cos(a) * d * R * (.25 + .75 * u), math.sin(a) * d * R * (.25 + .75 * u) * plat - R * .5 * q * q; s = R * (.46 if bollen < 12 else .37) * m * (.5 + .9 * min(1, q * 3.4)) * (1 - max(0, q - .55) / .45 * .88)
            if s < 1.2 or t < w0 * .5: continue
            if q > .16: k.bol(x - 1, y - 1, z * R * .3 - R * .5, s * 1.16, s * 1.16, s, ROOK[0])
            if q < .72: k.bol(x, y, z * R * .3, s * (1 - q * .35), s * (1 - q * .35), s, VUUR[min(4, int(q * 6.4))])
            else: k.bol(x, y, z * R * .3, s, s, s, ROOK[1])
        if k.P: D[f'{naam}{i}'] = (k.beeld(w, w, w // 2, int(w * .6), rand=False, naad=1.5), w // 2, int(w * .6))
def kist(k, l): k.doos(0, -7, 0, 8, 7, 6, HOUT, ry=0, rond=1); [k.doos(x, -7, 6, 1.3, 7, .8, LEER) for x in (-7, 7)]; [k.doos(0, y, 6, 8, 1.2, .8, LEER) for y in (-13, -1)]; k.stip(-2, -10, {'M': ['w   w', 'ww ww', 'w w w', 'w   w', 'w   w'], 'H': ['w  w', 'w  w', 'wwww', 'w  w', 'w  w'], 'V': ['w   w', 'w   w', ' w w ', ' w w ', '  w  '], 'P': ['www ', 'w  w', 'www ', 'w   ', 'w   '], 'E': [' ww ', 'wwww', 'wwww', 'wwww', ' ww ']}[l], {'w': '#fff4c0'}, 8)
def effecten():
    D = {}
    def maak(n, fn, w=80, h=64, ox=40, oy=40, **q): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy, **q), ox, oy)
    knal(D, 'groot', 14, 30, 26, 4); knal(D, 'reus', 16, 48, 44, 9); knal(D, 'klein', 9, 14, 8, 2); knal(D, 'stof', 7, 9, 6, 5, .5)
    for i, (l, d) in enumerate(((13, 5), (19, 4), (9, 2.4))): maak(f'vlam{i}', lambda k: k.samen(2).pil((2, 0, 0), (l, 0, 0), d, .6, VUUR[0]).pil((2, 0, 0), (l * .5, -d * 1.3, 0), d * .6, .4, VUUR[1]).pil((2, 0, 0), (l * .5, d * 1.3, 0), d * .6, .4, VUUR[1]).apart(), rand=False)
    maak('kogel', lambda k: k.pil((-7, 0, 0), (3, 0, 0), .8, 1.7, VUUR[0]), rand=False); maak('korrel', lambda k: k.samen(1).pil((-9, 0, 0), (0, 0, 0), .8, 2, VUUR[1]).bol(1, 0, 0, 4, 2.4, 2.4, GEEL).apart(), rand=False)
    for i in range(4): maak(f'slijm{i}', lambda k: slijm(k, i)); maak(f'vkogel{i}', lambda k: k.bol(0, 0, 0, 3.4 + (i % 2) * .5, 3.4 + (i % 2) * .5, 3, VUUR[(2, 1, 2, 3)[i]], i * 40), rand=False); maak(f'ras{i}', lambda k: k.bol(0, 0, 0, 4.4 + (i % 2), 4.4 + (i % 2), 4, GLAS, i * 30))
    for i in range(6):
        def hagel(k, i=i):
            r = np.random.default_rng(i); L = (34, 60, 74, 78, 80, 80)[i]
            for q in range(26): a = r.uniform(-.24, .24); d = r.uniform(max(0, i - 1) * 13, L); s = (4.6, 5.4, 4.6, 3.6, 2.4, 1.5)[i] * r.uniform(.6, 1.2); k.bol(d, math.tan(a) * d, 0, s * 1.5, s, s, VUUR[min(4, i // 2 + (q % 2))])
        maak(f'hagel{i}', hagel, 100, 64, 8, 32, rand=False)
    for i in range(8): t = i / 8; maak(f'peper{i}', lambda k: [k.bol(math.cos(q * 2.4 + i) * (2 + 7 * t), math.sin(q * 2.4 + i) * (2 + 7 * t) - t * 5, q, (4 + 7 * t) * (1 if t < .7 else .7), (4 + 6 * t) * (1 if t < .7 else .7), 5, VUUR[min(4, int(t * 5.5))]) for q in range(5)], rand=False)
    for i in range(8): a = i * 45; maak(f'ei{i}', lambda k: k.duw(0, 0, 0, a).samen(.8).bol(0, 0, 0, 3.6, 4.8, 3.6, CREME).apart().buis((0, -4, 0), (0, -6.4, 0), 1.2, STAAL).pop()); maak(f'gran{i}', lambda k: (k.duw(0, 0, 0, a), k.bol(0, 0, 0, 3.2, 3.8, 3.2, GROEN), k.doos(0, -4.6, 0, 1.2, 1.4, 1.2, STAAL), k.pop())); maak(f'baal{i}', lambda k: (k.duw(0, 0, 0, a), k.buis((0, 0, -9), (0, 0, 9), 13, Stof('#4c2c0c', '#845414', '#bc8424', '#e4b440', '#fce080', ruis=.35, schaal=(1.4, 1.4, 5)), rond=2), k.ring(0, 0, 9, 9, .9, HOUT), k.ring(0, 0, 9, 4.4, .9, HOUT), [k.doos(math.cos(q) * 12.6, math.sin(q) * 12.6, 0, .9, 1, 9, ROOD, math.degrees(q)) for q in (0, 1.57, 3.14, 4.71)], k.pop()))
    for i in range(2): maak(f'pijl{i}', lambda k: (k.buis((-7, 0, 0), (4, 0, 0), 2.4, ROOD), k.buis((3.6, 0, 0), (9, 0, 0), 2.8, GEEL, .4), k.pil((-7, 1, 0), (-15, 1, 0), .8, .7, HOUT), k.bol(-10 - i * 2, -1, 1, 3 + i * 2, 1.8, 2, VUUR[1]))); maak(f'raket{i}', lambda k: (k.buis((-8, 0, 0), (5, 0, 0), 2.8, STAAL), k.buis((5, 0, 0), (10, 0, 0), 2.8, ROOD, .4), k.doos(-7, 0, 0, 2, 5, .8, ROOD), k.bol(-12 - i * 2, 0, 0, 4 + i * 2, 2.2, 2.2, VUUR[1])))
    maak('bom', bomm); maak('mijn', lambda k: k.samen(1).buis((0, -4, 0), (0, 0, 0), 5, DONKER, 7).apart().bol(0, -5, 0, 2, 1.6, 2, GLOED)); maak('val', lambda k: (k.samen(1.4), [k.bol(-14 + i * 7, -44 - (6 - abs(i - 2) ** 2 * 1.5), 0, 5.4, 9, 8, ROOD if i % 2 else CREME) for i in range(5)], k.apart(), [k.pil((x, -42, 0), (0, -6, 0), .5, .5, CREME) for x in (-17, -8, 8, 17)]), 80, 90, 40, 75)
    for l in 'MHVPE': maak(f'kist{l}', lambda k: kist(k, l))
    maak('mais', lambda k: (k.samen(1).bol(0, -8, 0, 4.4, 8, 4.4, GEEL).apart(), k.pil((-3, -2, 1), (-7, -10, 1), 2.4, .5, TREK), k.pil((3, -2, 1), (7, -9, 1), 2.4, .5, TREK), [k.stip(-3 + (j % 2), -13 + j * 2, ['o o o'], {'o': '#dc8418'}, 5) for j in range(5)])); maak('peer', lambda k: (k.samen(3).bol(0, -5, 0, 5.4, 5, 5, TREK).bol(0, -11, 0, 3, 4, 3, TREK).apart(), k.pil((0, -14, 0), (1.6, -18, 0), .8, .7, HOUT))); maak('munt', lambda k: (k.buis((0, -7, -1.4), (0, -7, 1.4), 6.6, MESGEEL), k.buis((0, -7, 1), (0, -7, 2), 4.4, GEEL))); maak('gouden', lambda k: (k.bol(0, -8, 0, 6, 8, 6, MESGEEL), k.bol(-2, -11, 4, 1.4, 2, 1, WIT)))
    maak('bier', lambda k: (k.buis((0, -13, 0), (0, 0, 0), 5, GEEL), k.ring(6, -7, 0, 3.4, 1, GLAS), k.samen(1), [k.bol(x, -14, 1, 2.8, 2.4, 3, WIT) for x in (-3.4, 0, 3.4)], k.apart()))
    maak('vat', lambda k: (k.samen(.8).buis((0, -24, 0), (0, -12, 0), 9, ROOD, 10).buis((0, -12, 0), (0, 0, 0), 10, ROOD, 9).apart(), [k.buis((0, y - .8, 0), (0, y + .8, 0), 10.4, STAAL) for y in (-22, -12, -2)], k.stip(-3, -10, ['  w  ', ' www ', 'wwwww', ' www '], {'w': '#ffe068'}, 12))); maak('hulsje', lambda k: k.pil((-2, 0, 0), (2, 0, 0), 1, 1, MESGEEL), rand=False)
    for i in range(8): t = i / 7; h = math.sin(t * 3.14) * 26; maak(f'plons{i}', lambda k: (k.samen(1.4), [k.pil((x * (1 + t), 0, 0), (x * (1.6 + t * 1.4), -h * (1 - abs(x) / 9), 0), 2.6 * (1 - t * .6), 1, GLAS) for x in (-6, -3, 0, 3, 6)], k.apart()), rand=False)
    return D
