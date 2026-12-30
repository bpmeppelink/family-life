# De figuren van Kommando Kip: kip Henny, de vossen van generaal Reinaert, ratten, kraaien en de dorpelingen. Alles kijkt naar rechts, de voeten staan op (0, 0).
from klei import *; from stoffen import *
import math
S = lambda a: math.sin(a * 2 * math.pi); C = lambda a: math.cos(a * 2 * math.pi)
OOG = {'w': '#ffffff', 'z': '#1a0e18', 'r': '#e03028', 'g': '#f8d040'}
def knie(a, b, l1, l2, kant=1): # waar zit de knie of elleboog tussen heup a en voet b?
    dx, dy = b[0] - a[0], b[1] - a[1]; d = max(.01, min(math.hypot(dx, dy), l1 + l2 - .05)); q = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0, l1 * l1 - q * q)); m = math.hypot(dx, dy) or 1; ux, uy = dx / m, dy / m
    e = (a[0] + ux * d, a[1] + uy * d); return (a[0] + ux * q + uy * h * kant, a[1] + uy * q - ux * h * kant), e
def loop(f, pas=9, hoog=7): # voet in een ren: vast op de grond naar achteren, dan met een boog naar voren
    f %= 1
    if f < .5: return pas * (1 - 4 * f), 0., 0
    u = (f - .5) * 2; return pas * (-1 + 2 * u), -hoog * math.sin(u * math.pi), (1 - u) * 50 - 8
# ---------- Henny ----------
def kippenpoot(k, heup, voet, draai, z, ver=False):
    v = (voet[0] - 1, voet[1] - 3.2); kn, e = knie(heup, v, 6.4, 6.4, 1); k.pil((*heup, z), (*kn, z), 3.0, 1.7, WIT); k.pil((*kn, z), (*e, z), 1.25, 1.15, ORANJE)
    k.duw(e[0], e[1], z, draai); k.samen(1); k.doos(.2, .8, 0, 2, 2.4, 1.9, LEER, rond=1.2); k.bol(2.6, 1.9, 0, 3.2, 1.6, 2, LEER); k.apart(); k.pop()
def benen(k, soort, f=0):
    if soort == 'sta': kippenpoot(k, (-2, -13), (-4, 0), 0, -3); kippenpoot(k, (1, -13), (3.4, 0), 0, 3)
    if soort == 'ren':
        for z, o in ((-3, .5), (3, 0)): x, y, d = loop(f + o, 9.5, 8); kippenpoot(k, (0 if z > 0 else -1, -13), (x, y), d, z)
    if soort == 'spring': kippenpoot(k, (-2, -13), (-7, -3), 35, -3); kippenpoot(k, (1, -13), (6, -7), -10, 3)
    if soort == 'val': kippenpoot(k, (-2, -13), (-6, -4), 10, -3); kippenpoot(k, (1, -13), (4, -2), 15, 3)
    if soort == 'buk': kippenpoot(k, (-2, -8), (-6, 0), 0, -3); kippenpoot(k, (1, -8), (5, 0), 0, 3)
def kop(k, x, y, d, oog='open', lint=0):
    k.duw(x, y, 0, d); k.samen(2.2).bol(0, 0, 0, 5.2, 5.4, 5, WIT).bol(-1, 5, 0, 4.4, 4.6, 4.6, WIT).apart()
    k.samen(.8); [k.bol(a, b, 0, r, r * 1.5, 1.5, ROOD) for a, b, r in ((-3.4, -7, 1.9), (0, -8.6, 2.3), (3.2, -7, 1.7))]; k.apart()
    k.samen(.6).pil((4.2, .6, 0), (9.2, 1.6, 0), 2.1, .5, GEEL).pil((4.2, 1.8, 0), (7.4, 2.8, 0), 1.3, .4, ORANJE).apart(); k.bol(4.2, 4.8, 1.2, 1.4, 2.4, 1.2, ROOD)
    k.buis((-.5, -1.7, 0), (-.1, -3.9, 0), 5.5, BAND, 5.3); k.pil((-5, -3, 1), (-10, -2.4 + lint, 1), 1.4, .9, BAND); k.pil((-5, -2.6, 0), (-8.6, .8 + lint * 1.6, 0), 1.3, .8, BAND)
    if oog == 'dicht': k.stip(1, 0, ['zzz'], OOG, 5)
    elif oog == 'kruis': k.stip(1, -1, ['z z', ' z ', 'z z'], OOG, 5)
    else: k.stip(1, -1, ['zzz', 'wzz', 'wzz'], OOG, 5)
    k.pop()
def geweer(k, soort, x, y, z): # de loop wijst naar rechts, de greep zit op (x, y)
    k.duw(x, y, z)
    if soort == 'p': k.doos(4.2, -1.6, 0, 5, 1.5, 1.3, STAAL); k.doos(.4, 1, 0, 1.3, 2, 1, LEER, 12); k.buis((9, -1.8, 0), (11, -1.8, 0), .9, DONKER)
    else:
        k.doos(2, -1.4, 0, 6.5, 2.4, 1.9, STAAL); k.doos(-5.6, .2, 0, 2.6, 2, 1.3, LEER); k.buis((8, -2, 0), (16.5, -2, 0), 1.5, DONKER); k.buis((14.5, -2, 0), (17.5, -2, 0), 2.2, STAAL); k.bol(2.2, 2.8, .6, 3.2, 3.2, 1.8, GEEL); k.doos(3, -4.4, 0, 2.4, .8, 1, DONKER); k.stip(1, 2, ['o o', ' o '], {'o': '#a85010'}, 3)
    k.pop()
def romp(k, mik='v', wapen='p', terug=0, bob=0, arm=None, oog='open', lint=0, kopx=0):
    h = -13 + bob; hoek = {'v': 0, 's': -45, 'o': -90, 'n': 90, 'x': 0}[mik]; buik = {'v': 0, 's': -6, 'o': -8, 'n': 8, 'x': 0}[mik]
    k.duw(0, h, 0, buik); k.samen(2.6).bol(-1, -4.6, 0, 8.2, 7.6, 6.6, WIT).bol(1.6, -9, 0, 5.4, 5, 5, WIT)
    for a, b in ((-13.5, -15), (-15, -11.4), (-13.6, -8)): k.pil((-6, -6, 0), (a, b, 0), 3, 1.3, WIT)
    k.apart(); k.duw(-1, -4.6, 0, 62); k.ring(0, 0, 0, 7.4, 1.5, LEER, rx=78, d=0); k.pop()
    [k.bol(-4.6 + i * 2.9, -8.4 + i * 2.35, 6.4 - abs(i - 2) * .4, 1.1, 1.8, 1, GEEL, -52) for i in range(5)] # patroonriem met mais
    k.pop(); kh = {'v': 0, 's': -26, 'o': -46, 'n': 30, 'x': 0}[mik]; kop(k, 3 + kopx + (0 if mik != 'o' else -1), h - 18.5 + abs(kopx) * .5, kh, oog, lint)
    if arm: # losse vleugel: gooien of juichen
        a = (0, h - 8.4, 6); b = (a[0] + arm[0], a[1] + arm[1], 6.5); k.samen(1.5).pil(a, ((a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2, 6.4), 2.8, 2.4, WIT).pil(((a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2, 6.4), b, 2.4, 1.8, WIT).apart()
        if len(arm) > 2 and arm[2]: k.bol(b[0] + 1, b[1] - 2.4, 7, 2.4, 3.1, 2.4, CREME)
        if wapen == 'x': return
    r = math.radians(hoek); cx, cy = (1.5, h - 7.4) if mik != 'o' else (7, h - 5); l = 7.2 - terug; gx, gy = cx + math.cos(r) * l, cy + math.sin(r) * l + (1.6 if mik == 'v' else 0); z = 8.6 if not arm else 5
    k.duw(gx, gy, z, hoek); geweer(k, wapen, 0, 0, 0); k.pop()
    if not arm: k.samen(1.4).pil((-1.4, h - 8.6, 6.6), (cx - 1 + math.cos(r + 1) * 2.2, cy + math.sin(r + 1) * 3.4, 9), 3, 2.4, WIT).pil((cx - 1 + math.cos(r + 1) * 2.2, cy + math.sin(r + 1) * 3.4, 9), (gx, gy + .4, 10.4), 2.4, 1.9, WIT).apart()
MOND = {('v', 'p'): 11.6, ('v', 'm'): 18}
def henny():
    D = {}
    def maak(n, fn, w=84, h=84, ox=42, oy=66): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy), ox, oy)
    maak('b_sta', lambda k: benen(k, 'sta')); [maak(f'b_ren{i}', lambda k: benen(k, 'ren', i / 8)) for i in range(8)]; [maak(f'b_{s}', lambda k: benen(k, s)) for s in ('spring', 'val', 'buk')]
    for w in 'pm':
        for m in 'vson':
            maak(f'r_{w}{m}0', lambda k: romp(k, m, w)); maak(f'r_{w}{m}1', lambda k: romp(k, m, w, 2.6, .5, lint=-1)); maak(f'r_{w}{m}2', lambda k: romp(k, m, w, 1.2, lint=1.4))
    for i, a in enumerate(((-7, -7, 1), (-1, -12, 1), (9, -4, 0))): maak(f'r_gooi{i}', lambda k: romp(k, 'v', 'p', 3, arm=a, lint=i - 1))
    for i, q in enumerate((3, 9)): maak(f'r_pik{i}', lambda k: romp(k, 'v', 'p', 1, q * .12, kopx=q, lint=-i * 2))
    maak('juich0', lambda k: (benen(k, 'sta'), romp(k, 'v', 'x', arm=(4, -13)))); maak('juich1', lambda k: (benen(k, 'spring'), romp(k, 'v', 'x', bob=-1, arm=(8, -14), oog='dicht', lint=2)))
    for i, (d, y) in enumerate(((-25, -4), (-70, -9), (-130, -9), (-190, -5))):
        def val(k): k.duw(0, y - 14, 0, d).duw(0, 14, 0); benen(k, 'val'); romp(k, 'v', 'x', arm=(-8, -8), oog='kruis'); k.pop().pop()
        maak(f'dood{i}', val)
    def lig(k): k.duw(0, -7, 0, -92).duw(0, 14, 0); benen(k, 'spring'); romp(k, 'v', 'x', arm=(-3, -12), oog='kruis'); k.pop().pop()
    maak('dood4', lig); return D
# ---------- tweebeners: vossen, ratten en mensen ----------
def been(k, heup, voet, d, z, l, broek, laars, dik=2.6):
    e0 = (voet[0] - .6, voet[1] - 3); kn, e = knie(heup, e0, l, l, -1); k.samen(1.4).pil((*heup, z), (*kn, z), dik + .5, dik, broek).pil((*kn, z), (*e, z), dik, dik * .85, broek).apart()
    k.duw(e[0], e[1], z, d); k.samen(1).buis((0, -2.6, 0), (0, 1.6, 0), dik * .95 + .4, laars, dik * .9 + .3).doos(2, 1.7, 0, 3.6, 1.4, 2.1, laars, rond=1.2).apart(); k.pop()
def armpje(k, sch, hand, z, l, mouw, vel, kant=1, dik=2.1, z2=None):
    z2 = z if z2 is None else z2; el, e = knie(sch, hand, l, l, kant); zm = (z + z2) / 2 + .5; k.samen(1.2).pil((*sch, z), (*el, zm), dik + .5, dik, mouw).pil((*el, zm), (*e, z2), dik, dik * .85, mouw).apart(); k.bol(e[0], e[1], z2 + .2, 1.9, 1.9, 1.9, vel); return e
def vossenkop(k, x, y, d, helm='pan', bek=0, oog='boos', uniform=GROEN):
    k.duw(x, y, 0, d); k.samen(2.2).bol(0, 0, 0, 5.6, 5.4, 5.2, VOS).pil((2, 1.4, 0), (9.4, 2.6 - bek * .6, 0), 3.2, 1.2, VOS).apart(); k.samen(1).pil((2.4, 3.4, 0), (7.6, 4 + bek, 0), 2.2, .9, CREME).bol(-1, 3.2, 3, 3.4, 2.4, 2.6, CREME).apart(); k.bol(10.2, 1.9 - bek * .6, 0, 1.4, 1.3, 1.4, ZWART)
    for z in (-3, 3): k.samen(.4).pil((-2.2, -3.4, z), (-4.6, -10.2, z * 1.3), 2.6, .5, VOS).apart(); k.pil((-2.2, -5, z + 1), (-3.8, -8.8, z * 1.3 + 1), 1.2, .3, ZWART)
    if helm == 'pan': k.samen(1).bol(-.6, -2.4, 0, 6.9, 5, 6.6, uniform).buis((-.4, -1.9, 0), (-.4, -.9, 0), 7.6, uniform).apart()
    if helm == 'pet': k.samen(.6).buis((-1, -6.6, 0), (-.6, -3, 0), 7, uniform, 5.6).doos(5, -2.4, 0, 3, .7, 4, DONKER, 8).apart(); k.bol(4.6, -5, 3, 1.4, 1.4, 1, GEEL)
    if helm == 'baret': k.bol(-1.6, -4.4, 1, 6.8, 2.8, 6, ROOD, -14)
    if helm == 'bril': k.samen(1).bol(-.8, -1.8, 0, 6.4, 5.4, 6, LEER).apart(); k.bol(3.4, -1.6, 3.6, 2.2, 2.2, 1.4, BLAUW)
    if oog == 'boos': k.stip(2, -1, ['zz ', 'wzz'], OOG, 5)
    if oog == 'bang': k.stip(1, -2, ['www', 'wzw', 'www'], OOG, 5)
    if oog == 'dicht': k.stip(1, 0, ['z z', ' z '] if bek == 0 else ['zzz'], OOG, 5)
    if oog == 'kruis': k.stip(1, -1, ['z z', ' z ', 'z z'], OOG, 5)
    k.pop()
def staart(k, x, y, z, w=0): k.samen(2).pil((x, y, z), (x - 7, y + 1 + w, z), 1.8, 3.6, VOS).pil((x - 7, y + 1 + w, z), (x - 13, y - 5 + w * 1.6, z), 3.7, 2.6, VOS).pil((x - 13.4, y - 5.6 + w * 1.6, z), (x - 15.6, y - 9.6 + w * 1.8, z), 2.4, .7, CREME).apart()
def vosgeweer(k, x, y, z, d, soort='geweer'):
    k.duw(x, y, z, d)
    if soort == 'geweer': k.doos(-3, .3, 0, 5, 1.5, 1.1, HOUT); k.doos(-8.4, 1.4, 0, 2.6, 2, 1.1, HOUT, 14); k.buis((1, -.4, 0), (13, -.4, 0), .9, STAAL); k.doos(-1, 2.4, 0, 1.2, 2.2, .9, DONKER, 10)
    if soort == 'buis': k.buis((-12, -2, 0), (12, -2, 0), 3, GROEN); k.buis((11, -2, 0), (14, -2, 0), 3.2, STAAL, 4); k.buis((-14, -2, 0), (-11, -2, 0), 4, STAAL, 3); k.doos(0, 2, 0, 1, 2, 1, LEER)
    if soort == 'raket': k.buis((-12, -2, 0), (12, -2, 0), 3, GROEN); k.buis((11, -2, 0), (13, -2, 0), 3.2, STAAL, 4); k.buis((-14, -2, 0), (-11, -2, 0), 4, STAAL, 3); k.buis((13, -2, 0), (19, -2, 0), 2.4, ROOD, .5); k.doos(0, 2, 0, 1, 2, 1, LEER)
    k.pop()
def vos(k, vA=(-4, 0, 0), vB=(4, 0, 0), heup=(0, -15), leun=0, hand=(9, -20), hand2=(13, -21), gun=0, wapen='geweer', kopd=0, bek=0, oog='boos', helm='pan', uniform=GROEN, zw=0, extra=None):
    hx_, hy_ = heup; staart(k, hx_ - 4, hy_ + 1, -4, zw); been(k, (hx_ - .8, hy_), vA[:2], vA[2], -3, 7.4, uniform, DONKER); r = math.radians(leun); sx, sy = hx_ + math.sin(r) * 11, hy_ - math.cos(r) * 11
    if hand2: armpje(k, (sx + 1, sy + 1), hand2, -4, 6.4, uniform, VOS, z2=5 if gun is not None else -4)
    k.samen(2.4).pil((hx_, hy_ - .4, 0), (sx, sy + 1.4, 0), 4.6, 5.3, uniform).apart(); k.duw(hx_, hy_ - 2.4, 0, leun); k.buis((0, -1.2, 0), (0, 1.2, 0), 5.4, LEER); k.doos(3.4, 0, 4, 1.2, 1.3, .8, GEEL); k.doos(-2.4, 1.6, 4.6, 1.8, 2, 1.2, LEER); k.pop()
    been(k, (hx_ + .8, hy_), vB[:2], vB[2], 3, 7.4, uniform, DONKER); vossenkop(k, sx + 1 + math.sin(r) * 6, sy - 6.4, leun * .5 + kopd, helm, bek, oog, uniform)
    if wapen and gun is not None and hand: vosgeweer(k, hand[0] + 1.6, hand[1] + (0 if wapen == 'geweer' else -3), 6.2, gun, wapen)
    if hand: e = armpje(k, (sx - .4, sy + 2), hand, 5, 6.4, uniform, VOS, z2=8)
    if extra: extra(k, hand)
def granaat(k, h): k.bol(h[0], h[1] - 3, 8, 2.4, 2.8, 2.4, GROEN); k.doos(h[0], h[1] - 6, 8, .9, .9, .9, STAAL)
def schild(k, h): k.samen(.8).doos(h[0] + 4, h[1] + 2, 9, 1.6, 15, 9, STAAL, ry=-24, rond=1.4).apart(); k.doos(h[0] + 6, h[1] - 7, 13, 1, 1.6, 5, DONKER, ry=-24); k.bol(h[0] + 6.4, h[1] + 5, 13, 1.2, 4, 4, VOS, ry_=-24)
def vossen():
    D = {}
    def maak(n, fn, w=96, h=84, ox=48, oy=66): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy), ox, oy)
    ren = lambda f, **q: (lambda k: vos(k, loop(f + .5, 9, 7), loop(f, 9, 7), (1, -15 + abs(S(f)) * 1.4), 14, zw=S(f * 2) * 2, **q))
    for i in range(8): f = i / 8; maak(f'ren{i}', ren(f, hand=(8, -17 + S(f * 2)), hand2=(14, -20 + S(f * 2)), gun=-14)); maak(f'vlucht{i}', ren(f, hand=(8 + S(f) * 8, -28 + C(f) * 4), hand2=(4 - S(f) * 8, -30 - C(f) * 4), gun=None, wapen=None, oog='bang', bek=2.6))
    for i in range(4): f = i / 4; maak(f'sta{i}', lambda k: vos(k, heup=(0, -15 + S(f) * .5), hand=(4, -18 + S(f) * .6), hand2=(10, -21 + S(f) * .6), gun=-18, zw=S(f) * 1.5)); maak(f'lach{i}', lambda k: vos(k, heup=(0, -14.6 + (i % 2)), leun=-8, hand=(5, -17), hand2=(12, -15), gun=20, kopd=-16, bek=1 + (i % 2) * 2.4, oog='dicht'))
    maak('mik', lambda k: vos(k, (-6, 0, 0), (6, 0, 0), (0, -14), 4, (7, -22.5), (15, -23), 0)); maak('schiet', lambda k: vos(k, (-7, 0, 0), (6, 0, 0), (-1, -14), -4, (4.6, -22.5), (13, -23), -3, bek=1.5)); maak('mikomhoog', lambda k: vos(k, (-6, 0, 0), (6, 0, 0), (0, -14), -10, (4, -24), (10, -30), -45, kopd=-24))
    maak('buk', lambda k: vos(k, (-8, 0, 0), (6, 0, 0), (-1, -9), 6, (7, -16.5), (15, -17), 0)); maak('bukschiet', lambda k: vos(k, (-8, 0, 0), (6, 0, 0), (-2, -9), 0, (5, -16.5), (13, -17), -2, bek=1.5))
    for i, h in enumerate(((-9, -23), (-5, -34), (10, -27))): maak(f'gooi{i}', lambda k: vos(k, (-6, 0, 0), (6, 0, 0), (0, -14.4), (-12, -6, 16)[i], h, (9, -22), None, None, extra=granaat if i < 2 else None, bek=i))
    for i, (l, hx1, y) in enumerate(((-26, -3, -15), (-52, -6, -12), (-78, -8, -7))): maak(f'dood{i}', lambda k: vos(k, (2 - i * 2, -i * 1.5, -20), (8, -2 - i * 2, -40), (hx1 + 4, y), l, (hx1 - 8, y - 18 + i * 6), (hx1 + 8, y - 16 + i * 5), None, None, oog='kruis', bek=3, kopd=-10))
    maak('dood3', lambda k: (k.duw(0, -6, 0, -90).duw(0, 15, 0), vos(k, (-5, 0, 0), (5, -1, 0), (0, -15), 0, (12, -22), (8, -30), None, None, oog='kruis', bek=2, zw=-3), k.pop().pop()))
    for i in range(3): maak(f'draai{i}', lambda k: (k.duw(0, -18, 0, 0, 60 + i * 110).duw(0, 18, 0), vos(k, (-5, 0, 0), (5, -2, 0), (0, -15), 0, (11, -30), (-11, -30), None, None, oog='kruis', bek=3), k.pop().pop()))
    para = lambda k: (vos(k, (-3, 1, 20), (3, 0, 10), (0, -15), 0, (3, -36), (-3, -36), None, None, oog='boos')); maak('para', para)
    for i in range(8): f = i / 8; maak(f'schild{i}', lambda k: vos(k, loop(f + .5, 5, 4), loop(f, 5, 4), (0, -14.4 + abs(S(f)) * .8), 6, (8, -19), (-2, -18), None, None, uniform=KHAKI, extra=schild, zw=S(f)))
    maak('schildstoot', lambda k: vos(k, (-8, 0, 0), (7, 0, 0), (2, -13.6), 20, (13, -19), (-2, -18), None, None, uniform=KHAKI, extra=schild, bek=2))
    for i in range(4): f = i / 4; maak(f'buis{i}', lambda k: vos(k, (-7, 0, 0), (6, 0, 0), (0, -12 + S(f) * .4), 2, (3, -20 + S(f) * .4), (9, -20.5 + S(f) * .4), 0, 'raket', helm='baret', uniform=KHAKI))
    maak('buisleeg', lambda k: vos(k, (-8, 0, 0), (6, 0, 0), (-2, -12), -8, (1, -20), (7, -21), -5, 'buis', helm='baret', uniform=KHAKI, bek=2)); maak('buisop', lambda k: vos(k, (-7, 0, 0), (6, 0, 0), (0, -12), -8, (1, -23), (6, -25), -40, 'raket', helm='baret', uniform=KHAKI, kopd=-14))
    for i in range(2): maak(f'piloot{i}', lambda k: vos(k, (-3, 0, 0), (3, 0, 0), (0, -13), 0, (6, -17 + i), (8, -18 - i), None, None, helm='bril', uniform=LEER))
    return D
