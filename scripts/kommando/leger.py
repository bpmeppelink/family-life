# De commando, het verzonnen IJzeren Legioen (helm, gasmasker met rode ogen, geen echt leger) en hun oorlogsmachines. Leent de houdingen uit figuren.py en meer.py.
import figuren as F, meer as M
from meer import *
CAMO = Stof('#1c2414', '#323e20', '#4c5c2c', '#6c803c', '#98a858', '#c8d080', vlek=('#1c140c', '#38281a', '#5c4428', '#80623c', '#a88858', '#ccb080'), vs=(3.4, 3, 3.4), deel=.56)
HEMD = Stof('#141a10', '#263018', '#3c4a24', '#566a34', '#7c9048', '#a8b868', ruis=.06); BARET = Stof('#3c0814', '#6c1018', '#a01c20', '#cc342c', '#f06048', '#ffa080'); BAARD = Stof('#1c0e0c', '#341c14', '#54301c', '#7c4c28', '#a87040', '#d09c60'); HUIDB = Stof('#5c2418', '#8c4428', '#bc6c40', '#e09460', '#f8bc88', '#ffe0b8')
STOFG = Stof('#14161e', '#242832', '#3a404c', '#545c68', '#78828c', '#a8b0b4', ruis=.06); ZWAAR = Stof('#1c1014', '#3a1c20', '#5c2c2c', '#80443c', '#a86858', '#d49c84', ruis=.06); HELM = Stof('#101218', '#20242c', '#363c46', '#565e68', '#889098', '#ccd4d4', glans=.35); MASKER = Stof('#0c0a0e', '#1a171c', '#2c282c', '#444044', '#686468', '#949090', glans=.25); HAND = Stof('#140e10', '#281c1c', '#40302c', '#5c4840', '#80685c')
IJZER = Stof('#12141c', '#242834', '#3c4450', '#5c6670', '#848e94', '#b4bcbc', '#e4e8e0', ruis=.1, schaal=(5, 4, 5), glans=.16); PANTSER = Stof('#14161c', '#262a30', '#40454a', '#5c6260', '#82887e', '#b0b4a0', ruis=.1, schaal=(5, 4, 5), glans=.14, vlek=('#160f10', '#2c1c1c', '#4a302c', '#6a483e', '#90685a', '#bc9480'), vs=(13, 9, 13), deel=.62)
# ---------- de held ----------
def cbenen(k, soort, f=0):
    b = lambda heup, v, d, z: been(k, heup, v, d, z, 7.0, CAMO, DONKER, 2.9)
    if soort == 'sta': b((-1.4, -14), (-5, 0), 0, -3.2); b((1.4, -14), (4.6, 0), 0, 3.2)
    if soort == 'ren':
        for z, o in ((-3.2, .5), (3.2, 0)): x, y, d = loop(f + o, 10, 8); b((0 if z > 0 else -.6, -14 + abs(S(f)) * 1), (x, y), d, z)
    if soort == 'spring': b((-1.4, -14), (-8, -4), 40, -3.2); b((1.4, -14), (7, -8), -6, 3.2)
    if soort == 'val': b((-1.4, -14), (-6, -3), 16, -3.2); b((1.4, -14), (5, -2), 10, 3.2)
    if soort == 'buk': b((-2, -9), (-8, 0), 0, -3.2); b((1.4, -9), (6, 0), 0, 3.2)
def ckop(k, x, y, d, oog='open', lint=0):
    k.duw(x, y, 0, d); k.pil((-1, 3, 0), (-1.4, 7, 0), 3, 3.4, HUIDB); k.samen(1.6).bol(0, 0, 0, 5.2, 5.6, 4.8, HUIDB).bol(4.9, 1, 0, 1.7, 1.4, 1.3, HUIDB).apart()
    k.samen(1.4).bol(2, 4.2, 0, 3.9, 2.8, 4, BAARD).bol(-1.6, 2.4, 2, 2, 3.4, 3.2, BAARD).apart(); k.bol(-1.2, .8, 4.6, 1.2, 1.8, .9, HUIDB); k.samen(1).bol(-3, -1.4, 0, 3, 3.6, 4.6, BAARD).apart() # baard, oor, nekhaar
    k.samen(1.4).bol(-1.4, -5, 0, 6.8, 3, 5.9, BARET, -10).bol(-6, -3.6, 2, 3.4, 2.8, 4, BARET).apart(); k.buis((-.2, -4.2, 0), (0, -2.8, 0), 5.7, DONKER, 5.5); k.stip(2, -7, ['gg', 'gg'], {'g': '#ffd858'}, 6)
    [k.pil((-6, -3 + q, 0), (-9.5 - q, -.6 + q * 1.4 + lint, 0), .8, .5, DONKER) for q in (0, 1)]
    if oog == 'dicht': k.stip(1, 0, ['zzz'], OOG, 5)
    elif oog == 'kruis': k.stip(1, -1, ['z z', ' z ', 'z z'], OOG, 5)
    else: k.stip(1, -1, ['bbb', ' wz', ' wz'], {**OOG, 'b': '#341c14'}, 5)
    k.pop()
def cgeweer(k, soort, x, y, z):
    k.duw(x, y, z)
    if soort == 'p': k.doos(4.2, -1.7, 0, 5.2, 1.6, 1.3, STAAL); k.doos(.4, 1, 0, 1.3, 2.1, 1, DONKER, 12); k.buis((9, -1.9, 0), (11.4, -1.9, 0), 1, DONKER)
    else:
        k.doos(1, -1.6, 0, 7.4, 2.5, 1.9, DONKER); k.doos(-7.4, -.6, 0, 2.8, 2.3, 1.3, STAAL); k.buis((8, -2, 0), (17, -2, 0), 1.4, STAAL); [k.buis((9 + q * 2.4, -2, 0), (10 + q * 2.4, -2, 0), 2.1, DONKER) for q in range(3)]; k.buis((15.6, -2, 0), (18, -2, 0), 2.1, STAAL); k.doos(2.4, 2.8, .4, 3, 2.7, 1.7, GROEN); k.doos(2, -5, 0, 3.4, .8, 1, STAAL); [k.bol(-1 - q * 1.5, 1.4 + q * 1.5, 2.2, 1, .8, .8, GEEL) for q in range(4)]
    k.pop()
def cromp(k, mik='v', wapen='p', terug=0, bob=0, arm=None, oog='open', lint=0, kopx=0):
    h = -13 + bob; hoek = {'v': 0, 's': -45, 'o': -90, 'n': 90, 'x': 0}[mik]; buik = {'v': 3, 's': -5, 'o': -8, 'n': 10, 'x': 0}[mik]
    k.duw(0, h, 0, buik); k.samen(2.4).pil((-.4, -1, 0), (-.2, -5, 0), 4.9, 5.2, HEMD).bol(.6, -9.4, 0, 6.6, 5, 6.4, HEMD).apart(); k.buis((-.4, -1.8, 0), (-.4, .8, 0), 5.7, LEER); k.doos(4, -.6, 3, 1.3, 1.4, .9, GEEL); k.doos(-2.6, .8, 5, 2, 2.3, 1.3, HEMD); k.doos(1.6, .9, 5.4, 1.7, 2.1, 1.1, HEMD)
    k.doos(-7, -7.4, 0, 2.8, 5, 4.4, LEER, rond=1.4); k.buis((-7, -13, -3.4), (-7, -13, 3.4), 2, CAMO) # rugzak met slaaprol
    [k.bol(-4.2 + i * 1.9, -11.6 + i * 1.95, 5.9 + (.6 - abs(i - 2.5) * .3), .95, 1.7, 1, GEEL, -45) for i in range(6)]
    k.pop(); kh = {'v': 0, 's': -22, 'o': -40, 'n': 28, 'x': 0}[mik]; ckop(k, 2.4 + kopx + math.sin(math.radians(buik)) * 14, h - 19.6 + abs(kopx) * .5, kh, oog, lint)
    A = lambda a, m, b, z: (k.samen(1.3).bol(a[0], a[1], z - .4, 3.3, 3.3, 3.1, HUIDB).pil((*a, z), (*m, z + .6), 2.9, 2.6, HUIDB).pil((*m, z + .6), (*b, z + 1.8), 2.5, 1.9, HUIDB).apart(), k.bol(b[0], b[1], z + 2, 2.3, 2.2, 2.2, LEER))
    if arm:
        a = (-.4, h - 10.4); b = (a[0] + arm[0], a[1] + arm[1]); A(a, ((a[0] + b[0]) / 2 - 1.4, (a[1] + b[1]) / 2 + .6), b, 6)
        if len(arm) > 2 and arm[2]: k.bol(b[0] + 1, b[1] - 3.2, 8, 2.4, 3, 2.4, GROEN); k.doos(b[0] + 1, b[1] - 6.4, 8, 1, .9, .9, STAAL)
        if wapen == 'x': return
    r = math.radians(hoek); cx, cy = (1.5, h - 7.4) if mik != 'o' else (7, h - 5); l = 7.2 - terug; gx, gy = cx + math.cos(r) * l, cy + math.sin(r) * l + (1.6 if mik == 'v' else 0); z = 8.4 if not arm else 5
    k.duw(gx, gy, z, hoek); cgeweer(k, wapen, 0, 0, 0); k.pop()
    if not arm: A((-1.2, h - 10.4), (cx - 2.4 + math.cos(r + 1.1) * 3, cy + math.sin(r + 1.1) * 4), (gx, gy + .6), 6.8)
def commando():
    D = {}
    def maak(n, fn, w=84, h=84, ox=42, oy=66): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy), ox, oy)
    maak('b_sta', lambda k: cbenen(k, 'sta')); [maak(f'b_ren{i}', lambda k: cbenen(k, 'ren', i / 8)) for i in range(8)]; [maak(f'b_{s}', lambda k: cbenen(k, s)) for s in ('spring', 'val', 'buk')]
    for w in 'pm':
        for m in 'vson': maak(f'r_{w}{m}0', lambda k: cromp(k, m, w)); maak(f'r_{w}{m}1', lambda k: cromp(k, m, w, 2.6, .5, lint=-1)); maak(f'r_{w}{m}2', lambda k: cromp(k, m, w, 1.2, lint=1.4))
    for i, a in enumerate(((-7, -6, 1), (-1, -11, 1), (9, -3, 0))): maak(f'r_gooi{i}', lambda k: cromp(k, 'v', 'p', 3, arm=a, lint=i - 1))
    for i, q in enumerate((2, 6)): # messteek
        def steek(k): cromp(k, 'v', 'p', 4, arm=(4 + q, 3), kopx=q * .4); b = (3.6 + q, -13 - 7.4); k.pil((b[0] + 2, b[1], 9), (b[0] + 11, b[1] - 1, 9), 1.4, .5, STAAL); k.doos(b[0] + 1.6, b[1], 9, .8, 2, 1, DONKER)
        maak(f'r_pik{i}', steek)
    maak('juich0', lambda k: (cbenen(k, 'sta'), cromp(k, 'v', 'x', arm=(4, -12)))); maak('juich1', lambda k: (cbenen(k, 'spring'), cromp(k, 'v', 'x', bob=-1, arm=(7, -13), lint=2)))
    for i, (d, y) in enumerate(((-25, -4), (-55, -8), (-75, -8), (-88, -5))):
        def val(k): k.duw(0, y - 14, 0, d).duw(0, 14, 0); cbenen(k, 'val'); cromp(k, 'v', 'x', arm=(-8, -8), oog='kruis'); k.pop().pop()
        maak(f'dood{i}', val)
    maak('dood4', lambda k: (k.duw(0, -7, 0, -90).duw(0, 14, 0), cbenen(k, 'val'), cromp(k, 'v', 'x', arm=(-3, -12), oog='kruis'), k.pop().pop())); return D
# ---------- het IJzeren Legioen ----------
def legioenkop(k, x, y, d, helm='pan', bek=0, oog='boos', uniform=None):
    k.duw(x, y, 0, d); k.pil((-.6, 3, 0), (-1, 7.4, 0), 3, 3.4, STOFG)
    if helm in ('pan', 'baret'): # gasmasker met bus en rode glazen
        k.samen(1.4).bol(0, .4, 0, 5.2, 5.6, 5, MASKER).bol(3.4, 2.4, 0, 3, 3, 3.2, MASKER).apart(); k.buis((4.6, 3.4, 0), (8.4, 5, 0), 2.3, STAAL, 2.7); k.buis((7.8, 4.8, 0), (9, 5.2, 0), 2, DONKER)
        k.bol(3, -.2, 3.8, 2.6, 2.4, 1.4, DONKER); k.bol(3.4, -.2, 4.8, 1.8, 1.7, 1, GLOED); k.stip(3, -1, ['w'], {'w': '#ffe8b0'}, 6)
        if helm == 'pan': k.samen(1).bol(-.6, -2.8, 0, 6.9, 5.2, 6.6, HELM).buis((-.4, -2, 0), (-.4, -.8, 0), 7.5, HELM, 7.9).apart(); k.buis((-.5, -4.4, 0), (-.5, -3.2, 0), 6.95, ROOD)
        else: k.samen(1).bol(-.8, -2.4, 0, 6.4, 5.6, 6.2, ZWAAR).bol(-4.6, 2.4, 0, 3, 5, 5, ZWAAR).apart(); k.doos(1, -6, 3, 3.6, 1.4, 2, STAAL, -6)
    else:
        k.samen(1.4).bol(0, 0, 0, 5.2, 5.7, 4.9, HUID).bol(4.9, 1.2, 0, 1.8, 1.4, 1.3, HUID).bol(2, 4.6, 0, 3, 2, 3, HUID).apart(); k.bol(-1.4, .6, 4.6, 1.2, 1.8, .9, HUID); k.samen(1).pil((3.6, 3, 1), (6.6, 3.4 + bek * .4, 1), 1.2, .5, GRIJS).apart()
        if helm == 'pet': k.samen(.6).buis((-1, -7.6, 0), (-.4, -3.6, 0), 7.6, STOFG, 5.6).apart(); k.buis((-.4, -4, 0), (-.4, -2.6, 0), 5.8, ROOD); k.samen(.6).doos(5.4, -2, 0, 3, .7, 4, DONKER, 10).apart(); k.bol(4.4, -5.4, 3, 1.5, 1.5, 1, MESGEEL); k.doos(2.4, -.4, 4.2, 1.9, 1.7, 1, ZWART)
        if helm == 'bril': k.samen(1).bol(-.8, -1.8, 0, 6.2, 5.4, 6, LEER).apart(); k.bol(3.4, -.6, 3.6, 2.4, 2.2, 1.6, GLOED)
        else: k.stip(1, -1, ['zzz'], OOG, 6)
    if oog == 'kruis': k.stip(2, -2, ['w w', ' w ', 'w w'], {'w': '#fff4d8'}, 6)
    k.pop()
UI_ = [i for i, q in enumerate(F.vos.__defaults__) if q is F.GROEN][0]
def pak_(st): d = list(F.vos.__defaults__); d[UI_] = st; F.vos.__defaults__ = tuple(d)
def ruil(): # de houdingen blijven, de figuren veranderen
    pak_(STOFG)
    for m in (F, M): m.vossenkop = legioenkop; m.VOS = HAND; m.KHAKI = ZWAAR
    F.staart = lambda *a, **q: None; M.TANK = PANTSER; M.TREK = CAMO
ZAKJES = Stof('#2c2014', '#4c3c20', '#74602f', '#9c8848', '#c4b06c', '#e8dca0', ruis=.12)
def soldaten(): ruil(); return F.vossen()
def heli(k, f=0, d=6): # gevechtsheli, neus naar rechts, midden op (0, 0)
    k.duw(0, 0, 0, d); k.samen(3).bol(8, 0, 0, 27, 12, 11, PANTSER).pil((-8, -3, 0), (-54, -7, 0), 9, 3, PANTSER).apart(); k.samen(1.4).bol(24, -3, 0, 12, 8, 9, GLAS).apart(); [k.doos(q, -4, 0, .9, 8.4, 9.4, IJZER, 14) for q in (18, 27)]
    k.doos(-54, -14, 0, 4, 10, 1.6, PANTSER, -18, rond=1); k.duw(-55, -10, 3, f * 130); [k.doos(0, 0, 0, 10, 1, .6, STAAL, a) for a in (0, 90)]; k.pop(); k.samen(1).doos(0, -13, 0, 12, 4, 7, IJZER, rond=2).apart(); k.buis((0, -20, 0), (0, -14, 0), 2, STAAL); b = abs(math.cos(f * math.pi)); k.doos(0, -21, 0, 14 + 48 * b, .9, 3, DONKER); k.doos(0, -21, 0, 14 + 48 * (1 - b), .8, 3, STAAL)
    k.doos(2, 9, 12, 12, 1.4, 4, IJZER); [k.buis((-7, 12 + q * 4, 13), (13, 12 + q * 4, 13), 2.4, HELM) for q in (0,)]; [k.bol(14, 12, 13, 2, 1.8, 2, ROOD)]; k.buis((26, 10, 0), (38, 13, 0), 1.6, DONKER); k.bol(25, 9, 0, 4, 4, 4, IJZER); [k.pil((q, 11, 6), (q + 2, 18, 9), 1, 1, STAAL) for q in (-8, 10)]; k.buis((-14, 18, 9), (20, 18, 9), 1.2, STAAL); k.doos(-20, -5, 8, 6, 1.6, .8, ROOD, -10); k.pop()
# ---------- eindbaas 1: de IJzeren Kolos, een rijdend fort ----------
def streep(k, x0, x1, y, z, h=2.6): [k.doos(x, y, z, 2.6, h, .7, MESGEEL if i % 2 else DONKER, 24, rond=.2) for i, x in enumerate(np.arange(x0, x1, 5.2))]
def kolos(k, f=0, wip=0, stuk=0, terug=0):
    y = wip; H1, H2 = (ROEST, ROEST) if stuk else (PANTSER, IJZER); nieten = lambda x0, x1, yy, z, n: [k.bol(x0 + (x1 - x0) * i / (n - 1), yy, z, 1, 1, .8, STAAL) for i in range(n)]
    for a, b in ((-94, -8), (6, 94)): rups(k, a, b, 0, -22, f, 13)
    k.samen(1.4).doos(-2, -38 + y, 0, 90, 13, 21, H1, rond=3).doos(86, -33 + y, 0, 13, 13, 20, H1, 28, rond=2).apart(); k.samen(1.2).doos(-12, -58 + y, 0, 68, 10, 18, H2, rond=2).doos(58, -53 + y, 0, 13, 7, 17, H2, 26, rond=2).apart()
    # schoorstenen, brug en radar
    for q, h in ((-78, 100), (-64, 112)): k.buis((q, -60 + y, -4), (q, -h + y, -4), 5, H2); k.buis((q, -h + 5 + y, -4), (q, -h - 2 + y, -4), 6.4, DONKER)
    k.samen(1).doos(-36, -86 + y, 0, 17, 20, 13, H1, rond=2).doos(-34, -108 + y, 0, 21, 5, 15, H2, rond=1.4).apart(); k.doos(-30, -99 + y, 13.4, 13, 3, 1, GLOED, rond=.4); [k.doos(-40 + i * 9, -99 + y, 14.4, 1, 4, .7, DONKER) for i in range(3)]; streep(k, -48, -20, -91 + y, 13.6); nieten(-49, -23, -72 + y, 13.6, 5)
    k.pil((-44, -112 + y, 0), (-44, -134 + y, 0), 1.2, .6, STAAL); k.buis((-28, -112 + y, 0), (-28, -118 + y, 0), 2, STAAL); k.duw(-28, -122 + y, 2, -28, f * 60); k.samen(1).bol(0, 0, 0, 11, 4, 9, IJZER).apart(); k.pil((0, -2, 0), (2, -10, 0), 1, .7, STAAL); k.bol(2, -10, 0, 1.8, 1.8, 1.8, GLOED); k.pop()
    # grote dubbele koepel
    k.buis((26, -70 + y, 0), (26, -64 + y, 0), 25, DONKER); k.samen(1.6).bol(22, -78 + y, 0, 31, 13, 18, H1).doos(20, -75 + y, 0, 28, 7, 17, H1, rond=3).doos(42, -78 + y, 0, 12, 9, 15, H2, 10, rond=2).apart(); k.buis((10, -93 + y, 0), (10, -87 + y, 0), 7, H2)
    for z in (-8, 9): t = terug if z > 0 else 0; k.buis((50 - t, -80 + y, z), (100 - t, -87 + y, z), 4.6, IJZER, 3.8); k.buis((60 - t, -81.4 + y, z), (72 - t, -83 + y, z), 5.8, H1); k.buis((97 - t, -86.6 + y, z), (109 - t, -88.2 + y, z), 6, DONKER); k.bol(110 - t, -88.3 + y, z, 1.4, 3.4, 3.4, ZWART)
    k.duw(22, -77 + y, 17.6); k.doos(0, 0, 0, 9, 7, 1, ROOD if not stuk else ROEST, rond=.6); k.stip(-5, -4, ['   w   ', '  www  ', '  w w  ', ' ww ww ', ' w   w ', 'ww   ww'], {'w': '#fff0d0'}, 6); k.pop(); nieten(-4, 46, -68 + y, 17, 8)
    # raketkast
    k.duw(-6, -74 + y, 8, -18); k.doos(-2, -6, 0, 13, 8, 8, H2, rond=1); [k.buis((10, -10 + a * 7, b * 7 - 3), (13, -10 + a * 7, b * 7 - 3), 2.6, ROOD, .8) for a in (0, 1) for b in (0, 1)]; k.pop()
    # zijkant: platen, luik, mitrailleurkoepel, strepen
    for i in range(6): x = -78 + i * 27; k.doos(x, -37 + y, 21.4, 12, 9.4, 1, H2 if (i + stuk) % 2 else H1, rond=.6); [k.bol(x + a, -37 + b + y, 22.6, 1, 1, .7, STAAL) for a in (-9.6, 9.6) for b in (-6.6, 6.6)]
    streep(k, -88, 82, -24.6 + y, 21.6, 2.2)
    for x in (-46, 58): k.samen(1).bol(x, -39 + y, 23, 10, 9, 7, H1).apart(); k.doos(x + 4, -40 + y, 29, 5, 1.6, 1, GLOED); [k.buis((x + 6, -39 + q * 3 + y, 27), (x + 25, -37 + q * 3 + y, 28), 1.4, DONKER) for q in (0, 1)]
    k.doos(-14, -57 + y, 18.4, 30, 6, .8, H1, rond=.6); [k.doos(-36 + i * 8, -57 + y, 19.4, 2.4, 4, .8, ZWART) for i in range(6)]; [k.buis((-86, -52 + y, z), (-100, -58 + y, z), 3.4, DONKER) for z in (4, 13)]
    if stuk: k.buis((8, -39 + y, 20), (8, -39 + y, 24), 14, DONKER); k.bol(8, -39 + y, 23, 11, 11, 5, GLOED); [k.pil((8 + math.cos(a) * 15, -39 + y + math.sin(a) * 15, 23), (8 + math.cos(a) * 9, -39 + y + math.sin(a) * 9, 27), 2, 1, STAAL) for a in np.linspace(0, 6.28, 8)[:-1]]; [k.pil((a, b + y, 19), (a + 9, b + 7 + y, 20), 2, .6, ZWART) for a, b in ((-60, -60), (30, -62), (-30, -84), (36, -84), (70, -40))]
    for a, b in ((-94, -8), (6, 94)): rups(k, a, b, 0, 22, f, 13)
    k.samen(1).doos(-44, -26 + y, 25, 44, 4.4, 3.4, H2, rond=1.4).doos(50, -26 + y, 25, 46, 4.4, 3.4, H2, rond=1.4).apart(); k.samen(1).doos(107, -16 + y, 0, 4, 15, 25, IJZER, -14, rond=1.4).apart(); [k.pil((108, -26 + q * 7 + y, 25), (122, -24 + q * 7.4 + y, 25), 3.2, .5, STAAL) for q in range(4)]; streep(k, 104, 112, -4 + y, 26)
# ---------- level 1: over-de-top satire op het Russische leger: bontmutsen, veel te grote petten, en een tank die een beer is ----------
OLIJF = Stof('#1a1c10', '#30341c', '#4c5028', '#6c6e38', '#949450', '#c4c080', ruis=.07); BONT = Stof('#201c20', '#3c363a', '#5e5658', '#867c7a', '#b0a6a0', '#d8d0c8', ruis=.4, schaal=(1.3, 1.3, 1.3)); MATROOS = Stof('#14204c', '#20347c', '#3050a8', '#4c74cc', '#88a8e8', vlek=('#707890', '#a0a8b8', '#ccd0d8', '#f0f0ec', '#ffffff'), patroon=lambda a, b, c, y: (y, np.mod(b + 40, 3.2) < 1.6)); LEGER = Stof('#14180e', '#262c18', '#404824', '#5e6834', '#868e4c', '#b4b878', '#e0dca8', ruis=.1, schaal=(5, 4, 5), glans=.14); LEGERD = Stof('#10130c', '#1e2416', '#323a22', '#4a5430', '#6c7644', '#989e64', ruis=.1, schaal=(5, 4, 5), glans=.12)
BEER = Stof('#1c0e0c', '#381c14', '#5c301c', '#844c28', '#b07440', '#d8a468', '#f4d49c', ruis=.1, schaal=(4, 4, 4), glans=.22); SNUIT = Stof('#4c3020', '#805838', '#b48858', '#dcb888', '#f8e4bc', glans=.2); GOUD = Stof('#5c2c08', '#9c5810', '#dc9820', '#fcd048', '#fff098', '#ffffff', glans=.5); KRLROOD = Stof('#3c0810', '#701018', '#a81c20', '#d83830', '#f87050', '#ffb098', glans=.2)
def ster_(k, x, y, z, r, st=ROOD, d=0): k.samen(.3); [k.pil((x, y, z), (x + math.sin(math.radians(a + d)) * r, y - math.cos(math.radians(a + d)) * r, z), r * .36, .25, st) for a in range(0, 360, 72)]; k.apart()
def ruskop(k, x, y, d, helm='pan', bek=0, oog='boos', uniform=None):
    k.duw(x, y, 0, d); k.pil((-.6, 3, 0), (-1, 7.4, 0), 3, 3.4, HUIDB); k.samen(1.5).bol(0, .4, 0, 5.2, 5.6, 4.9, HUIDB).bol(5, 1.2, 0, 1.8, 1.4, 1.4, HUIDB).bol(2, 4.6, 0, 3.2, 2.2, 3.2, HUIDB).apart()
    if helm == 'pan': # bontmuts met rode ster
        k.samen(1.2).buis((-.4, -8.4, 0), (-.2, -2.6, 0), 6.2, OLIJF, 6.6, rond=2).apart(); k.samen(1.4).bol(3.6, -4.6, 0, 3.4, 3.2, 5.4, BONT).bol(-3.8, -.6, 1.6, 2.8, 5, 4.4, BONT).bol(-1, -3.4, 0, 6.6, 2.2, 6.4, BONT).apart(); k.stip(3, -6, [' r ', 'rrr', 'r r'], {'r': '#f03828'}, 7)
    if helm == 'baret': k.samen(1).bol(-1.4, -4.6, 0, 6.6, 3, 5.8, BLAUW, -10).bol(-5.6, -3.4, 2, 3.2, 2.6, 3.8, BLAUW).apart(); k.stip(3, -6, ['rr', 'rr'], {'r': '#f03828'}, 7); k.bol(-1.4, .8, 4.6, 1.2, 1.8, .9, HUIDB)
    if helm == 'pet': k.samen(.6).buis((-2, -11.6, 0), (-1, -5.6, 0), 13, OLIJF, 6.4, rond=1.6).apart(); k.buis((-.8, -6, 0), (-.4, -3, 0), 6, ROOD); k.samen(.6).doos(6.4, -2.4, 0, 3.4, .8, 4.4, DONKER, 12).apart(); k.stip(4, -10, [' g ', 'ggg', 'g g'], {'g': '#ffd848'}, 9); k.bol(-1.4, .8, 4.6, 1.2, 1.8, .9, HUIDB)
    if helm == 'bril': k.samen(1).bol(-.8, -1.8, 0, 6.2, 5.4, 6, LEER).apart(); k.bol(3.4, -2.6, 3.6, 2.4, 2.2, 1.6, GLAS)
    if oog in ('boos', None): k.stip(2, -1, ['zzz', ' wz', ' wz'], OOG, 6)
    if oog == 'bang': k.stip(1, -2, ['www', 'wzw', 'www'], OOG, 6)
    if oog == 'dicht': k.stip(1, 0, [' z ', 'z z'], OOG, 6)
    if oog == 'kruis': k.stip(1, -1, ['z z', ' z ', 'z z'], OOG, 6)
    if bek: k.stip(3, 3, ['zzz', 'zrr'][:1 + (bek > 1.5)], {'z': '#381014', 'r': '#c83838'}, 6)
    elif helm in ('baret', 'pet'): k.stip(2, 3, ['ssss'], {'s': '#3c2018'}, 6)
    k.pop()
def rus(k, *a, **q): F.vos(k, *a, **q)
def rusruil():
    ruil(); pak_(OLIJF)
    for m in (F, M): m.vossenkop = ruskop
    F.KHAKI = MATROOS; M.KHAKI = ZAKJES; M.TANK = LEGER; M.VOS = LEGER
_tank = M.tank
def rustank(k, f=0, wip=0): _tank(k, f, wip); ster_(k, -4, -26 + wip, 12, 5.2, KRLROOD)
def russchild(k, h): k.samen(.8).doos(h[0] + 4, h[1] + 2, 9, 1.6, 15, 9, KRLROOD, ry=-24, rond=1.4).apart(); k.doos(h[0] + 6, h[1] - 7, 13, 1, 1.6, 5, DONKER, ry=-24); k.stip(round(h[0]) + 5, round(h[1]) + 1, ['  g  ', 'ggggg', ' ggg ', ' g g '], {'g': '#ffd848'}, 16)
def ui(k, x, y, z, r, st1, st2): # uienkoepel met strepen
    S_ = Stof(*['#%02x%02x%02x' % tuple(int(v) for v in c) for c in st1.kl], glans=.3, vlek=['#%02x%02x%02x' % tuple(int(v) for v in c) for c in st2.kl], patroon=lambda a, b, c, q: (q + .2 * np.abs(np.sin(np.arctan2(c, a) * 4 + b * .16)) - .1, np.sin(np.arctan2(c, a) * 4 + b * .16) > 0)); k.duw(x, y, z); k.samen(r * .3).bol(0, -r * .8, 0, r, r * .86, r, S_).pil((0, -r * 1.3, 0), (0, -r * 2.3, 0), r * .5, r * .08, S_).apart(); k.buis((0, -r * .2, 0), (0, r * .1, 0), r * .8, GOUD); k.buis((0, -r * 2.3, 0), (0, -r * 2.9, 0), r * .06 + .4, GOUD); ster_(k, 0, -r * 3.1, 1, r * .42, GOUD); k.pop()
def berenkop(k, bek=0, kaal=0): # draaipunt in de nek op (0, 0)
    B_ = IJZER if kaal else BEER; k.samen(5).bol(6, -8, 0, 27, 24, 23, B_).bol(12, 2, 0, 22, 16, 20, B_).apart()
    for z in (-15, 16): k.samen(1).bol(-9, -30, z, 9, 9, 6, B_).apart(); k.bol(-7, -29, z + 4, 5.4, 5.4, 4, SNUIT)
    k.samen(3).bol(30, -1, 0, 15, 9.4, 13, SNUIT if not kaal else IJZER).apart(); k.samen(1).bol(43, -6, 0, 5.4, 4.2, 6, DONKER).apart()
    k.duw(8, 8, 0, bek * 16); k.samen(2).pil((0, 2, 0), (28, 2, 0), 9, 6.4, SNUIT if not kaal else IJZER).apart(); [k.pil((12 + i * 5, -2, z), (13 + i * 5, -9, z), 2.1, .4, CREME) for i in range(4) for z in (-7, 8)]; k.pop()
    if bek: k.bol(24, 9 + bek * 2, 0, 14, 5 + bek * 2, 10, ZWART); k.buis((16, 9 + bek * 2, 4), (44, 9 + bek * 2, 4), 4, STAAL, 4.6); k.bol(44, 9 + bek * 2, 4, 2, 3.4, 3.4, GLOED)
    [k.pil((22 + i * 5.4, 4, z), (22.4 + i * 5.4, 12, z), 2.2, .4, CREME) for i in range(4) for z in (-8, 10)]
    k.doos(17, -15, 18, 10, 3, 5, B_, 16, rond=1.4); k.bol(19, -10, 19, 5.4, 4.4, 4, DONKER); k.bol(20, -10, 21.4, 3.8, 3, 3, GLOED); [k.bol(-12 + math.cos(a) * 9, 2 + math.sin(a) * 9, 20, 1.4, 1.4, 1, STAAL) for a in np.linspace(0, 6.28, 8)[:-1]]
    k.buis((-12, 2, 18), (-12, 2, 22), 5, STAAL) # scharnier
    k.samen(2).buis((-1, -46, 0), (3, -24, 0), 20, LEGERD, 23, rond=5).apart(); k.samen(3).bol(15, -28, 0, 14, 9, 21, BONT, 12).bol(-10, -24, 8, 14, 11, 18, BONT, 8).pil((-13, -20, 17), (-15, 1, 18), 9, 6, BONT).apart(); ster_(k, 21, -30, 21, 8, KRLROOD); ster_(k, 21, -30, 22.6, 4.4, GOUD)
def berentank(k, f=0, wip=0, stuk=0, bek=0, terug=0): # eindbaas 1: de Berentank, een rijdend fort met een berenkop
    y = wip; H1, H2 = (ROEST, IJZER) if stuk else (LEGER, LEGERD); nieten = lambda x0, x1, yy, z, n: [k.bol(x0 + (x1 - x0) * i / (n - 1), yy, z, 1, 1, .8, STAAL) for i in range(n)]
    for a, b in ((-96, -10), (0, 86)): rups(k, a, b, 0, -22, f, 13)
    k.samen(1.4).doos(-6, -38 + y, 0, 90, 13, 21, H1, rond=3).apart(); k.samen(1.2).doos(-20, -58 + y, 0, 66, 10, 18, H2, rond=2).apart()
    for q, h in ((-84, 88), (-72, 100)): k.buis((q, -56 + y, -5), (q, -h + y, -5), 5, STAAL); k.buis((q, -h + 5 + y, -5), (q, -h - 2 + y, -5), 6.4, DONKER)
    # brug met uienkoepel
    k.samen(1).doos(-42, -84 + y, 0, 18, 19, 14, KRLROOD if not stuk else ROEST, rond=1.6).doos(-42, -104 + y, 0, 21, 3.4, 16, CREME, rond=1).apart(); [k.doos(-54 + i * 12, -90 + y, 14.4, 3.4, 6.4, 1, CREME, rond=2) for i in range(3)]; [k.doos(-54 + i * 12, -90 + y, 15.4, 2.2, 5.2, .8, GLOED, rond=1.6) for i in range(3)]; streep(k, -58, -24, -75 + y, 14.6); ui(k, -42, -108 + y, 0, 15, (GOUD, IJZER)[stuk], (TREK, ROEST)[stuk])
    # schouderkanonnen
    for z in (-13, 14): t = terug if z > 0 else 0; k.duw(-2, -76 + y, z, -52); k.samen(1).bol(0, 0, 0, 13, 12, 9, H1).apart(); k.buis((8 - t, 0, 0), (52 - t, 0, 0), 5.4, STAAL, 4.6); k.buis((14 - t, 0, 0), (25 - t, 0, 0), 6.8, H2); k.buis((48 - t, 0, 0), (59 - t, 0, 0), 7, DONKER); k.pop(); k.doos(-2, -68 + y, z, 15, 5, 8, H2, rond=1.4)
    k.buis((44, -58 + y, 0), (56, -62 + y, 0), 20, DONKER, 18); k.duw(60, -67 + y, 3, m=1.24); berenkop(k, bek, stuk); k.pop()
    for i in range(5): x = -80 + i * 27; k.doos(x, -37 + y, 21.4, 12, 9.4, 1, H2 if i % 2 else H1, rond=.6); [k.bol(x + a, -37 + b + y, 22.6, 1, 1, .7, STAAL) for a in (-9.6, 9.6) for b in (-6.6, 6.6)]
    ster_(k, -26, -38 + y, 23.4, 11, KRLROOD); k.samen(1).bol(-66, -39 + y, 23, 10, 9, 7, H1).apart(); k.doos(-62, -40 + y, 29, 5, 1.6, 1, GLOED); [k.buis((-60, -39 + q * 3 + y, 27), (-41, -37 + q * 3 + y, 28), 1.4, DONKER) for q in (0, 1)]
    [k.doos(-14 + i * 8, -58 + y, 18.4, 2.4, 4, .8, ZWART) for i in range(5)]; k.doos(-92, -66 + y, 8, 8, 7, 8, HOUT, rond=.6); [k.buis((-96, -50 + y, z), (-108, -56 + y, z), 3.4, DONKER) for z in (4, 13)]
    if stuk: k.buis((4, -38 + y, 20), (4, -38 + y, 24), 12, DONKER); k.bol(4, -38 + y, 23, 9.4, 9.4, 5, GLOED); [k.pil((4 + math.cos(a) * 13, -38 + y + math.sin(a) * 13, 23), (4 + math.cos(a) * 8, -38 + y + math.sin(a) * 8, 27), 2, 1, STAAL) for a in np.linspace(0, 6.28, 8)[:-1]]
    for a, b in ((-96, -10), (0, 86)): rups(k, a, b, 0, 22, f, 13)
    k.samen(1).doos(-52, -26 + y, 25, 46, 4.4, 3.4, H2, rond=1.4).doos(42, -26 + y, 25, 46, 4.4, 3.4, H2, rond=1.4).apart()
    # stalen klauwen voorop
    for z, d in ((-16, 0), (24, 4)):
        k.samen(2).pil((76, -38 + y, z), (96 + d, -30 + y, z), 11, 10, BEER if not stuk else IJZER).pil((96 + d, -30 + y, z), (104 + d, -12 + y, z), 10, 12, BEER if not stuk else IJZER).apart(); [k.pil((108 + d, -17 + q * 6 + y, z + 4), (119 + d, -9 + q * 5.4 + y, z + 5), 2.7, .5, STAAL) for q in range(3)]
def bomkar(k, f=0, sprong=False): # opwindbom op rupsbandjes die op je afrijdt
    y = -3 if sprong else 0; k.duw(0, y, 0, -14 if sprong else 0); rups(k, -11, 11, 0, -4, f * 2, 4); k.samen(1).bol(0, -11, 0, 8.4, 7.4, 7, KRLROOD).apart(); k.buis((0, -19, 0), (0, -17, 0), 2.6, STAAL); k.pil((0, -19, 0), (-3, -23, 0), .8, .6, LEER); k.bol(-3.4, -24, 0, 2, 2, 2, GLOED); k.duw(-9, -11, 0, f * 180); k.pil((-1, 0, 0), (-6, 0, 0), 1, 1, GOUD); k.ring(-8, -2.4, 0, 2.2, .8, GOUD); k.ring(-8, 2.4, 0, 2.2, .8, GOUD); k.pop()
    k.stip(2, -14, ['z   z', ' z z ', 'ww ww', 'wz zw'], OOG, 8); k.stip(3, -8, ['wwww', 'wzwz'], OOG, 8); rups(k, -11, 11, 0, 5, f * 2, 4); k.pop()
def drone(k, f=0): # legerdrone met bommetjes
    k.samen(1.4).bol(0, 0, 0, 8.6, 4.6, 6, LEGER).pil((-6, -1, 0), (-15, -3, 0), 2.2, 1, LEGER).apart(); k.bol(6.4, 1, 3, 2.8, 2.6, 2, GLOED); ster_(k, -1, -.4, 6, 3, KRLROOD); b = abs(math.cos(f * math.pi * 2))
    for x in (-11, 11): k.pil((0, -2, 0), (x, -5, 0), 1, .9, STAAL); k.buis((x, -8, 0), (x, -4, 0), 1.4, DONKER); k.doos(x, -8.6, 0, 2 + 8 * b, .7, 1.6, GRIJS); k.doos(x, -8.6, 0, 2 + 8 * (1 - b), .6, 1.6, STAAL)
    k.buis((0, 4, 0), (0, 6, 0), 2, DONKER)
def russen():
    rusruil(); F.schild = russchild; D = F.vossen()
    def maak(n, fn, w=96, h=84, ox=48, oy=66): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy), ox, oy)
    for i in range(2): maak(f'gen{i}', lambda k: (F.vos(k, (-4, 0, 0), (4, 0, 0), (0, -15 - i * .5), (0, -6)[i], (6, -17), (12, -30 - i * 3), None, None, helm='pet', bek=i * 2), [k.bol(1 + q * 1.7, -23 + r * 2.4, 5.4, .9, .9, .6, GOUD) for q in range(3) for r in range(2)]))
    return D
def rusvoertuigen(): rusruil(); M.tank = rustank; M.rat = bomkar; M.kraai = drone; return M.voertuigen()
def rusbaas():
    D = {}
    for s in (0, 1):
        for b in (0, 1, 2):
            for i in range(4): k = Klei(); k.duw(m=1.25); berentank(k, i / 4, (i % 2) * -.8, s, b, 6 if False else 0); k.pop(); D[f'beer{"k" * s}{b}_{i}'] = (k.beeld(360, 230, 160, 200, diep=140), 160, 200)
    return D
def sneeuwbal(k, a): k.duw(0, 0, 0, a); S_ = Stof('#5c70a4', '#8098c4', '#b0c8e4', '#dcecf8', '#ffffff', '#ffffff', ruis=.24, schaal=(4, 4, 4)); k.bol(0, 0, 0, 13, 13, 12, S_); [k.pil((x, y, 9), (x * 1.5, y * 1.5, 9), 1.2, .8, HOUT) for x, y in ((6, 3), (-5, 5), (1, -8))]; k.bol(-4, -4, 10, 2.4, 2, 1.6, DONKER); k.pop()
