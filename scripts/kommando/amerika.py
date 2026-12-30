# Level 3 van Staalstorm: het Amerikaanse leger. Woestijncamouflage, hoge helmen met koptelefoon en zandbril, zwarte arrestatieploeg, vlammenwerper, terreinwagen, straaljager en de pantsertrein.
import leger as LG
from leger import *
from china import LICHTR, LICHTW, HELD_
from vuur import *
RSTAAL = LG.STAALD
US = Stof('#221a10', '#443622', '#6c5838', '#947c54', '#bca47c', '#e0cca8', vlek=('#181810', '#303022', '#4e4c34', '#6e6a4a', '#928c68', '#b8b08c'), vs=(2.2, 1.9, 2.2), deel=.5); USV = Stof('#1a140c', '#362a1a', '#58472e', '#7c6846', '#a08c66', '#c8b48e', ruis=.1); ZWP = Stof('#07080b', '#101218', '#1c2028', '#2c323c', '#464e5a', '#707a86', ruis=.08); USH = Stof('#241c10', '#483a24', '#725e3e', '#9a845c', '#c2ae86', '#e8d8b4', ruis=.1, vlek=('#1c1a10', '#383422', '#585238', '#7a7250', '#a0986e', '#c4bc94'), vs=(2, 1.7, 2), deel=.4)
NAVY = Stof('#060a18', '#0c1634', '#142654', '#20397a', '#3c5ca4', '#7090cc', ruis=.06); WITV = Stof('#50504e', '#84847e', '#b4b2a8', '#dcd8cc', '#f4f0e4', '#ffffff', ruis=.05); ROODV = Stof('#2c0608', '#5c0c10', '#981818', '#cc2c24', '#ec5844', '#ff9c80', ruis=.06); AMBER = Stof('#301404', '#6c3408', '#b06410', '#e89c28', '#ffd468', '#fff4c0', glans=.5); ZANDV = Stof('#241a0e', '#4a3820', '#745a36', '#9c7e50', '#c4a674', '#ecd4a4', ruis=.12, schaal=(6, 4, 6), glans=.16, vlek=('#1c1810', '#383022', '#585038', '#7a7052', '#a09470', '#c4b890'), vs=(14, 7, 14), deel=.4); TREIN = Stof('#06080c', '#0e141c', '#19232e', '#283642', '#3e505c', '#647884', '#a0b0b4', ruis=.2, schaal=(5, 9, 5), glans=.14, vlek=('#0c0806', '#1e120c', '#362016', '#523222', '#744a32', '#9c6c4c', '#c49c78'), vs=(5, 16, 9), deel=.66)
def uster(k, x, y, z, m, st=None): [k.pil((x, y, z), (x + math.sin(a) * m, y - math.cos(a) * m, z), m * .42, .1, st or WITV) for a in (i * math.tau / 5 for i in range(5))]
def embleem(k, x, y, z, m): k.buis((x, y, z - .3), (x, y, z + .2), m * 1.35, NAVY); k.ring(x, y, z + .3, m * 1.35, m * .13, WITV); uster(k, x, y, z + .5, m)
def vlagje(k, x, y, z, b, h, d=0): # rood-wit gestreept met blauw hoekje
    k.duw(x, y, z, d); [k.doos(0, -h + (i + .5) * h * 2 / 5, 0, b, h / 5, .3, ROODV if i % 2 == 0 else WITV, rond=.05) for i in range(5)]; k.doos(-b * .5, -h * .4, .3, b * .5, h * .6, .3, NAVY, rond=.05); k.pop()
def uskop(k, x, y, d, helm='pan', bek=0, oog='boos', uniform=None):
    k.duw(x - .6, y + 2.6, 0, d, m=KM); ploeg = helm == 'pan' and uniform is LG.WITK; st = ZWP if ploeg or helm == 'bril' else HUIDR; k.pil((-.6, 3, 0), (-1.4, 8.6, 0), 3.4, 4.2, st)
    k.samen(1.3).bol(-.2, 0, 0, 5, 5.6, 4.7, st).bol(2.5, 4, 0, 3.1, 2.7, 3.4, st).bol(4, -1.2, 0, 1.4, 1, 3, HUIDR).apart(); k.samen(.8).pil((4.4, -.6, 0), (5.6, 1.4, 0), .8, 1, st).apart()
    if st is HUIDR: k.doos(5, 3.8 + bek * .4, 1.2, .8, .3 + bek * .5, 1.4, ZOOL, rond=.2); k.samen(.6).bol(2.6, 5, 0, 3, 1.3, 3.3, STOPPEL).apart()
    if helm == 'baret': # veldpet met klep
        k.samen(.8).buis((-1.2, -7.4, 0), (-.6, -2.8, 0), 5.2, US, 5.8, rond=.8).apart(); k.doos(6.2, -2.7, 0, 3.4, .6, 3.8, US, 8, rond=.4); k.bol(-3, 0, 0, 2.6, 3.4, 4.6, BAARD); vlagje(k, .4, -4.8, 5.9, 2, 1.3)
    elif helm == 'bril': # gasmasker van de vlammenwerper
        k.samen(1).bol(-.6, -2.2, 0, 6.8, 6.2, 6.3, ZWP).apart(); k.samen(.6).bol(4, 3, 0, 3, 3, 3.4, ZWP).apart(); k.buis((5, 4, 1.4), (8.4, 5.4, 2), 2.1, STAALD); k.bol(3.6, -.6, 2.6, 2.6, 2.3, 2, AMBER); k.pil((5, 6, 1), (-2, 11, 4), .9, .9, RUBBER)
    else:
        h = ZWP if ploeg else USH; k.samen(1).bol(-.6, -3.4, 0, 6.7, 5, 6.3, h).bol(-3, -.6, 0, 4.4, 3.6, 6.1, h).apart(); k.doos(-1, -2.4, 6.2, 4.4, .8, .7, GEWEER, rond=.2); k.doos(5.6, -5, 0, 1, 1.6, 1.4, GEWEER, rond=.3) # helm, zijrail, houder voor de nachtkijker
        k.samen(.5).doos(3.4, -5.4, 0, 2.2, 1.7, 5.2, GEWEER, 14, rond=.8).apart(); k.doos(4.6, -5.5, 2.4, 1.6, 1.1, 2.4, AMBER if not ploeg else HELD_, 14, rond=.6); k.bol(-1.7, 1, 5.3, 2, 2.6, 1.2, GEWEER); k.bol(-1.7, 1, 6.4, 1.2, 1.6, .5, STAALD); k.pil((-1, 3, 5.4), (4.8, 4.8, 4), .4, .4, GEWEER)
        if ploeg: k.samen(.4).bol(3.8, -.7, 1, 2, 1.5, 3.8, AMBER).apart()
        else: k.doos(4.2, -.8, 1.4, 1.2, 1.1, 3, GEWEER, rond=.5); k.pil((-1.4, 3.6, 5), (2.6, 6, 3), .4, .4, SCHOEN)
    if helm == 'baret' or oog == 'kruis': k.stip(2.2, -1.2, ['zz'] if oog == 'kruis' else ['wwz', 'wwz'] if oog == 'bang' else ['zzzz', 'wzzw'], {'z': '#0a0606', 'w': '#c8bcb0'}, 6, 1)
    k.pop()
def usgeweer(k, x, y, z, d, soort='geweer'):
    if soort == 'vlam': # vlammenwerper met waakvlam
        k.duw(x, y, z, d); k.doos(0, -1.4, 0, 5, 1.5, 1.3, GEWEER, rond=.5); k.buis((4, -1.6, 0), (17, -1.6, 0), 1.1, STAALD); k.buis((15, -1.6, 0), (19, -1.6, 0), 2.1, GEWEER, 2.6); k.buis((6, 1, 0), (15, .2, 0), .6, ROODV); k.bol(20, -.6, 1, 1.4, 1, 1, Stof('#58b0ff', '#c8ecff', gloei=True)); k.doos(-.4, 1.4, 0, .9, 1.8, .8, GEWEER, 14); k.pil((-4, -1, 0), (-10, 3, -4), 1.1, 1.1, RUBBER); k.pop(); return
    rifle(k, x, y, z, d, 'm4' if soort == 'geweer' else soort)
def usschild(k, h): k.samen(.8).doos(h[0] + 4, h[1] + 1, 9, 1.4, 16.4, 9, ZWP, ry=-24, rond=1).apart(); k.doos(h[0] + 5.4, h[1] - 9, 12.6, .8, 2.4, 6, HELD_, ry=-24, rond=.4); [k.bol(h[0] + 6, h[1] + q, 13, .7, .7, .7, STAAL) for q in (-14, -5, 6, 15)]; k.stip(h[0] + 2.4, h[1], ['w w ww', 'w w w ', 'w w ww', 'w w  w', 'www ww'], {'w': '#e8e4d8'}, 22)
WISSEL = {'RUS': US, 'RUSV': USV, 'WITK': ZWP, 'ZWLEER': USV, 'ruskop': uskop, 'rusgeweer': usgeweer, 'russchild': usschild, 'DROOD': NAVY, 'HELM': USH, 'PANTS': ZANDV, 'sterretje': uster}
def verkleed(fn):
    def doe():
        oud = {n: getattr(LG, n) for n in WISSEL}
        for n, w in WISSEL.items(): setattr(LG, n, w)
        try: return fn()
        finally: [setattr(LG, n, w) for n, w in oud.items()]
    return doe
def tanks_(k, h): [(k.samen(.8).bol(-9.4 + q * 1.4, -28.6, z, 2.7, 2.6, 2.7, ROODV).buis((-9.4 + q * 1.4, -28.6, z), (-8.4 + q * 1.4, -17, z), 2.7, ROODV).apart(), k.buis((-9 + q * 1.4, -24.6, z), (-8.9 + q * 1.4, -23.6, z), 3, STAALD), k.buis((-9 + q * 1.4, -20, z), (-8.9 + q * 1.4, -19, z), 3, STAALD)) for q, z in ((0, -2.6), (0, 3.2))]
@verkleed
def amerikanen():
    D = LG.russen()
    def maak(n, fn, w=110, h=84, ox=48, oy=66): k = Klei(); k.duw(m=HM); fn(k); D[n] = (k.beeld(w, h, ox, oy, ss=3), ox, oy)
    for i in range(NG):
        f = i / NG; g = GANG['stap']; w = veer(f - .06, 'stap'); maak(f'vlamloop{i}', lambda k: LG.soldaat(k, gang(f + .5, 'stap'), gang(f, 'stap'), (C(f) * .4, g['heup'] + veer(f, 'stap')), 7, (5.6, -18 + w), (13, -19.4 + w), 0, 'vlam', helm='bril', uniform=ZWP, extra=tanks_))
    for i, (a, t) in enumerate(((6, 0), (0, 0), (-2, 1.4))): maak(f'vlam{i}', lambda k: LG.soldaat(k, (-7, 0, 0), (7, 0, 0), (-.6, -13.6), 9, (5 - t, -17), (12.4 - t, -18.4), a, 'vlam', helm='bril', uniform=ZWP, extra=tanks_))
    for i, a in enumerate((-50, -25, 0, 25, 50)): r = math.radians(a); maak(f'snip{i}', lambda k: LG.soldaat(k, (-9, 0, 0), (6, 0, 0), (-2, -9.4), 6 + a * .12, (4 + math.sin(-r) * 2, -18 + math.sin(r) * 2.6), (4 + math.cos(r) * 8, -18 + math.sin(r) * 10), a, 'snp', kopd=a * .5))
    return D
# ---------- voertuigen ----------
def wiel(k, x, z, r, f, st=None): k.buis((x, -r, z - 3.4), (x, -r, z + 3.4), r, RUBBER, rond=1.6); k.buis((x, -r, z + 3), (x, -r, z + 3.9), r * .56, st or ZANDV); [k.bol(x + math.cos(a + f * math.tau) * r * .36, -r + math.sin(a + f * math.tau) * r * .36, z + 4, .9, .9, .6, STAALD) for a in np.linspace(0, math.tau, 6)[:-1]]; k.buis((x, -r, z + 3.6), (x, -r, z + 4.8), r * .16, STAALD)
def jeep(k, f=0, wip=0): # brede terreinwagen met schutter op het dak; rijdt naar rechts
    y = wip; H = ZANDV; [wiel(k, x, -11, 9.6, f) for x in (-29, 30)]
    k.samen(1).doos(0, -20 + y, 0, 47, 6, 14, H, rond=1.4).doos(-34, -28 + y, 0, 14, 5, 13.4, H, 3, rond=1.4).doos(33, -27.4 + y, 0, 14, 2.6, 13, H, 5, rond=1.2).apart(); k.samen(1).doos(-3, -35 + y, 0, 19, 8, 12.4, H, rond=2).apart(); k.doos(17.6, -34 + y, 0, 1, 7, 11.6, RUIT, -24, rond=.5); [k.doos(x, -36 + y, 12.4, 7, 4.6, .8, RUIT, rond=.8) for x in (-12, 5)]; [k.doos(x, -24 + y, 14, 8.4, 6, .7, H, rond=.6) for x in (-12, 5.6)]; [k.doos(x + 5.6, -25 + y, 14.8, 1.8, .6, .6, STAALD) for x in (-12, 5.6)]
    k.doos(-3, -43.6 + y, 0, 18, 1, 13, STAALD, rond=.4); k.doos(48, -20 + y, 0, 1.6, 5, 13, STAALD, rond=.6); [k.bol(48, -24 + y, z, 1.4, 2, 2, LICHTW) for z in (-9, 9)]; k.pil((49, -15 + y, -10), (54, -18 + y, 10), 1, 1, STAALD); k.buis((-46, -28 + y, 6), (-50, -28 + y, 6), 7.4, RUBBER); k.pil((-40, -30 + y, -8), (-52, -66 + y, -8), .5, .3, STAALD); k.pil((20, -30 + y, 13), (30, -48 + y, 13), .9, .9, RUBBER); k.buis((29, -46 + y, 11), (32, -50 + y, 14), 2, RUBBER)
    # schutter achter schilden
    LG.soldaat(k, (-8, -36 + y, 0), (-2, -36 + y, 0), (-6, -44 + y), 8, (4, -53 + y), None, None, None, helm='pan'); k.duw(9, -54 + y, 6, -2); k.buis((-6, 0, 0), (22, 0, 0), 1.1, GEWEER); k.buis((2, 0, 0), (14, 0, 0), 2, STAALD); k.doos(-4, .4, 0, 5, 2.2, 1.8, GEWEER, rond=.5); k.doos(-2, 5, 2, 3, 3, 2, USV, rond=.5); k.pop(); k.samen(.6).doos(7, -52 + y, 9, 1.2, 6.4, 5, H, ry=-20, rond=.6).apart(); k.pil((2, -50 + y, 4), (0, -43 + y, 2), 1.6, 2, STAALD)
    embleem(k, 33, -22 + y, 14.4, 3.2); vlagje(k, -36, -26 + y, 14.4, 4.4, 2.6); [wiel(k, x, 11, 9.6, f) for x in (-29, 30)]
def achtwiel(k, f=0, wip=0): # achtwielig pantservoertuig met kanon
    y = wip; H = ZANDV; k.duw(m=.96); [wiel(k, x, -9, 7.8, f + x) for x in (-29, -11, 10, 28)]; k.samen(1).doos(-3, -20 + y, 0, 38, 6.6, 12, H, rond=1).doos(33, -18 + y, 0, 9, 5.4, 11, H, 28, rond=1).apart(); k.doos(-4, -27 + y, 0, 36, .9, 13, H, rond=.4)
    k.samen(1).doos(-3, -33 + y, 0, 14, 5, 9, H, rond=1.6).doos(9, -32 + y, 0, 6, 4, 7, H, 18, rond=1).apart(); k.buis((11, -33 + y, 0), (47, -35 + y, 0), 1.7, STAALD); k.buis((40, -34.6 + y, 0), (49, -35.1 + y, 0), 2.6, GEWEER); k.buis((22, -33.6 + y, 0), (30, -34.1 + y, 0), 2.5, H); k.doos(-8, -40 + y, 2, 3.4, 3, 3.4, STAALD, rond=.8); k.bol(-4.6, -40 + y, 3, .8, 1.6, 1.6, AMBER); [k.pil((-26 + i * 9, -20 + y, 13), (-26 + i * 9, -32 + y, 13), .6, .6, STAALD) for i in range(3)]; [k.pil((-28, q + y, 13), (-6, q + y, 13), .6, .6, STAALD) for q in (-24, -30)]; k.pil((-24, -28 + y, -6), (-32, -56 + y, -6), .5, .3, STAALD)
    [k.doos(x, -31 + y, 9.8, 3.4, 2.6, .8, H, rond=.4) for x in (-12, 4)]; embleem(k, -3, -21 + y, 12.4, 4); k.stip(16, -21 + y, ['ww w w', ' w www', 'ww   w'], {'w': '#e8e0cc'}, 22); [wiel(k, x, 9, 7.8, f + x) for x in (-29, -11, 10, 28)]; k.pop()
def rupsrobot(k, f=0, sprong=False): # springladingrobot op rupsen
    k.duw(0, -3 if sprong else 0, 0, -14 if sprong else math.sin(f * math.tau * 2) * 1.6); loopwerk(k, -15, 14, -6, f * 2, 3, 3, 2.6); k.samen(.8).doos(0, -9.6, 0, 10, 2.6, 5, ZANDV, rond=.8).apart(); k.doos(-3, -14, 0, 5.4, 2.6, 3.6, ROODV, rond=.8); [k.doos(-3 + q, -14, 3.8, .5, 2.6, .3, GEWEER) for q in (-3, 0, 3)]; k.bol(-3, -17.6, 0, 1.2, 1.2, 1.2, LICHTR); k.pil((5, -11, 0), (8, -21, 0), 1, .8, STAALD); k.doos(9.6, -22.4, 0, 3, 1.8, 2.6, GEWEER, rond=.6); k.bol(12.4, -22.4, 1, .8, 1.3, 1.3, AMBER); k.pil((-8, -11, -3), (-11, -25, -3), .4, .3, STAALD); loopwerk(k, -15, 14, 6, f * 2, 3, 3, 2.6); k.pop()
def usdrone(k, f=0): # klein onbemand vliegtuig met duwschroef; vliegt naar rechts
    k.samen(1.4).pil((-10, 0, 0), (12, .6, 0), 2.8, 3.4, ZWP).apart(); k.doos(0, -2.4, 0, 4, .7, 24, ZWP, 2, rx=-4, rond=.5); k.doos(2, -2.2, 20, 3.4, .5, 4, ROODV, rond=.3); k.bol(10, 4, 0, 2.4, 2.2, 2.4, STAALD); k.bol(11.8, 4.4, 1.2, 1.1, 1.2, 1.2, LICHTR); [k.pil((-9, -1, z * .3), (-16, -8, z), 1, .6, ZWP) for z in (-6, 6)]; b = abs(math.cos(f * math.tau * 1.5)); k.doos(-14, 0, 0, .5, 7 * b + 1, .8, STAAL); k.buis((-14, 0, 0), (-11, 0, 0), 1.2, STAALD); k.buis((-3, 5, 4), (7, 5, 4), 1.2, USV); k.pil((7, 5, 4), (9.4, 5, 4), 1.2, .2, ROODV)
def straaljager(k, vlam=0): # vliegt naar rechts
    G = Stof('#0c1016', '#1a222c', '#2e3a46', '#485864', '#6c7e88', '#a0b0b4', ruis=.1, glans=.3); k.samen(3).pil((-54, 0, 0), (30, 0, 0), 9, 8, G).pil((30, 0, 0), (76, 4, 0), 7, 1, G).apart(); k.samen(1.4).bol(34, -6.4, 0, 14, 5.4, 4.6, AMBER).apart(); [k.doos(18, 3, z, 18, 5, 3, G, rond=1.6) for z in (-9, 9)]; k.doos(34.6, 3, 9, 2, 4, 2.4, ZOOL, rond=.6)
    for s in (-1, 1): k.samen(.5).pil((14, 2, s * 8), (-30, 3, s * 44), 2.2, .8, G).pil((-24, 2, s * 8), (-36, 3, s * 44), 2.2, .8, G).apart(); k.doos(-14, 2.4, s * 24, 16, .8, 14, G, ry=s * 18, rond=.4); k.doos(-50, 1, s * 14, 10, .8, 8, G, rond=.4); k.samen(.6).pil((-34, -6, s * 6), (-54, -28, s * 11), 2, 1, G).pil((-46, -6, s * 6), (-60, -28, s * 11), 2, 1, G).pil((-38, -9, s * 6.6), (-56, -27, s * 10.8), 2.2, 1, G).pil((-42, -8, s * 6.4), (-58, -27.6, s * 11), 2.2, 1, G).apart(); k.buis((-60, 0, s * 4.6), (-52, 0, s * 4.6), 4.2, STAALD); k.pil((-61, 0, s * 4.6), (-78 - vlam * 12, 0, s * 4.6), 3.4, .4, Stof('#f06018', '#ffb040', '#fff0b0', gloei=True))
    [k.buis((-8, 7, z), (14, 7, z), 2, WITV) for z in (16, 26)]; embleem(k, -6, 1, 11, 4); k.pil((-51, -24, 12.4), (-57, -24, 12.6), 1, 1, ROODV)
@verkleed
def usawagens():
    LG.rusruil(); F.vos = LG.soldaat; D = {}
    def maak(n, fn, w=120, h=90, ox=60, oy=74): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy, diep=90), ox, oy)
    for i in range(4): maak(f'tank{i}', lambda k: achtwiel(k, i / 20, (i % 2) * -.8)); maak(f'jeep{i}', lambda k: (k.duw(m=.94), jeep(k, i / 20, (i % 2) * -.8), k.pop()), 124, 90, 58, 74)
    maak('munt', lambda k: ([k.doos(x, -10, 0, .9, 3, .8, st, rond=.1) for x, st in ((-1.7, NAVY), (0, WITV), (1.7, ROODV))], k.buis((0, -4.4, 0), (0, -4.4, 1), 4.4, STAAL), k.buis((0, -4.4, 1), (0, -4.4, 1.4), 3.6, NAVY), uster(k, 0, -4.4, 1.8, 3.1)), 24, 24, 12, 18) # zilveren medaille met witte ster
    for i in range(8): maak(f'rat{i}', lambda k: rupsrobot(k, i / 8)); maak(f'kraai{i}', lambda k: usdrone(k, i / 8))
    maak('ratsprong', lambda k: rupsrobot(k, .1, True)); maak('ratdood', lambda k: (k.duw(0, -4, 0, 170).duw(0, 10, 0), rupsrobot(k, .3), k.pop().pop())); maak('kraaidood', lambda k: (k.duw(0, 0, 0, 40), usdrone(k, .3), k.pop()))
    for i, h in enumerate((0, -25, -50)): maak(f'nest{i}', lambda k: LG.rusnest(k, 0, h)); maak(f'nests{i}', lambda k: LG.rusnest(k, -1, h))
    for i in (0, 1): maak(f'jet{i}', lambda k: straaljager(k, i), 200, 80, 106, 48)
    return D
# ---------- eindbaas 3: de pantsertrein ----------
def draaistel(k, x): # wielstel met assen en veren
    k.doos(x, -13, 8, 26, 4, 3, STAALD, rond=1); k.doos(x, -14, 12, 9, 5, 2, STAALD, rond=1); [(k.buis((x + q, -9, 4), (x + q, -9, 10), 9, STAALD, rond=1), k.buis((x + q, -9, 9), (x + q, -9, 11.6), 6.4, RSTAAL), k.buis((x + q, -9, 11), (x + q, -9, 13), 2.4, STAAL)) for q in (-16, 16)]; [k.buis((x + q, -19 + i * 1.8, 12), (x + q, -18.4 + i * 1.8, 12), 3, STAAL) for q in (-5, 5) for i in range(5)]
def bak(k, b=150, dak=-76): # schuine pantserplaten met klinknagels
    k.doos(0, -22, 0, b - 4, 3, 13, STAALD, rond=.6); k.samen(1).doos(0, -36, 5, b, 13, 14, TREIN, rx=8, rond=1).doos(0, (dak - 49) / 2 + .5, 3, b - 3, (-49 - dak) / 2 + 1, 15, TREIN, rx=-8, rond=1).apart(); k.doos(0, dak, -2, b - 5, 1.6, 14, TREIN, rond=.6)
    for i, x in enumerate(np.linspace(-b + 14, b - 14, 11)): k.doos(x, -49, 20, 1.3, 27, 1, TREIN, rond=.4); [k.bol(x + q, y, 21 - abs(y + 49) * .06, .9, .9, .7, STAAL) for q in (-4, 4) for y in (-70, -58, -40, -28)]
    k.doos(0, -49, 20.6, b - 1, 1.8, 1, NAVY, rond=.3); [k.doos(x, -61, 19.4, 6.4, 1.6, .8, ZOOL, rond=.3) for x in np.linspace(-b + 28, b - 28, 6)]; [k.doos(x, -62.8, 20, 7.4, .9, 1.4, TREIN, rond=.3) for x in np.linspace(-b + 28, b - 28, 6)]
    k.doos(b + 2, -20, 0, 5, 3, 4, STAALD, rond=1); k.doos(-b - 2, -20, 0, 5, 3, 4, STAALD, rond=1); [draaistel(k, x) for x in (-b + 38, b - 38)]; [k.doos(x, -20, 14, 7, 7, 3, USV, rond=1) for x in (-30, 0, 30)]; [(k.pil((x, dak + 3, 21), (x, -26, 22), .7, .7, STAAL), k.pil((x + 7, dak + 3, 21), (x + 7, -26, 22), .7, .7, STAAL), [k.pil((x, y, 21.6), (x + 7, y, 21.6), .5, .5, STAAL) for y in np.arange(dak + 6, -26, 5)]) for x in (-b * .53, b * .46)]; k.buis((-b + 8, -30, 21), (b - 8, -30, 21), 1.7, STAALD); [k.buis((x, -30, 21), (x + 3, -30, 21), 2.4, RSTAAL) for x in np.linspace(-b + 20, b - 24, 7)]; [k.doos(x, -40, 20.4, 9, 4.4, .8, STAALD, rond=.5) for x in (-b * .28, b * .2)]; [k.doos(x, -43 + i * 2, 21.4, 8, .6, .6, ZOOL) for x in (-b * .28, b * .2) for i in range(4)]; [k.doos(x, dak - 3, 11, 12, 2, .8, STAALD) for x in (-b + 26, b - 26)]; [k.doos(sx * (b - 5), -46, 20, 3.4, 26, 1.4, ROODV if i % 2 else WITV, rond=.3) if 0 else k.doos(sx * (b - 5), -70 + i * 8, 21, 3.4, 4, 1, (AMBER, ZOOL)[i % 2], rond=.2) for sx in (-1, 1) for i in range(6)]
def koepel(k, x, dak, r=20): k.buis((x, dak - 3, 0), (x, dak + 1, 0), r + 2, STAALD); k.samen(2).bol(x, dak - 8, 0, r, 12, r * .8, TREIN).apart(); [k.bol(x + math.cos(a) * (r - 3), dak - 4, 12, 1, 1, .8, STAAL) for a in np.linspace(.3, 2.8, 6)]
def schade(k, P): [(k.samen(1).bol(x, y, 20, r, r * .8, 5, ZOOL, i * 40).apart(), k.bol(x, y, 23, r * .5, r * .4, 2.6, LICHTR), [k.pil((x + math.cos(a) * r * .8, y + math.sin(a) * r * .7, 21), (x + math.cos(a) * r * 1.5, y + math.sin(a) * r * 1.3, 25), .9, .3, STAAL) for a in (i, i + 2.1, i + 4)]) for i, (x, y, r) in enumerate(P)]
def wagon(k, nr, stuk=0):
    if nr == 0: bak(k); [koepel(k, x, -76) for x in (-62, 62)]; [k.doos(x, -80, 4, 12, 4, 8, ZANDV, rond=2) for x in (-18, 12)]; k.pil((0, -78, -6), (0, -112, -6), 1, .6, STAALD); embleem(k, 0, -64, 19, 6)
    if nr == 1: # raketwagen: acht buizen schuin omhoog
        bak(k, 150, -66); k.duw(0, -82, 0, 0); k.doos(0, 8, 0, 60, 6, 13, STAALD, rond=1); [(k.duw(-44 + i * 29, -8, 4, 14), k.samen(.8).doos(0, 0, 0, 12, 19, 11, TREIN, rond=1.4).apart(), [k.buis((q, -20, z), (q, -17, z), 4.4, ZOOL) for q in (-6, 6) for z in (-5, 5)], [k.pil((q, -17, 5), (q, -23, 5), 3.4, .6, ROODV) for q in (-6, 6)], k.doos(0, 4, 11.4, 9, 2, .5, ROODV), k.pop()) for i in range(4)]; k.pop(); embleem(k, -110, -58, 18.4, 6); [k.doos(110, -58 + i * 3.4, 18.6, 12, .9, .5, ROODV if i % 2 else WITV) for i in range(5)]
    if nr == 2: # geschutswagen met pantsertoren; de loop is een los beeld
        bak(k); k.buis((0, -80, 0), (0, -74, 0), 46, STAALD); k.samen(2).doos(-8, -95, 0, 40, 15, 17, TREIN, rond=3).doos(30, -92, 0, 16, 11, 15, TREIN, 24, rond=2).apart(); k.samen(1).buis((-24, -116, 4), (-24, -108, 4), 10, TREIN).apart(); k.doos(-22, -114, 13, 6, 1.6, .8, AMBER, rond=.4); embleem(k, -14, -95, 17.6, 8); [k.pil((x, -110, -10), (x - 6, -142, -10), .6, .3, STAALD) for x in (-40, -34)]; [k.bol(x, y, 17.6, 1, 1, .8, STAAL) for x in range(-44, 30, 10) for y in (-107, -83)]
    if nr == 3: # locomotief met stootpunt naar links
        bak(k, 140, -80); k.samen(1).doos(-146, -50, 0, 16, 26, 17, TREIN, 22, rond=1.6).apart(); k.samen(1).pil((-134, -26, 0), (-178, -10, 0), 15, 2.4, STAALD).apart(); [k.doos(-152 + i * 7, -16 + i * -3.2, 15 - i, 1.6, 11, 1.4, ROODV if i % 2 else WITV, 26, rond=.4) for i in range(5)]
        k.samen(1).doos(-92, -90, 0, 34, 12, 16, TREIN, rond=2).apart(); [k.doos(x, -92, 16.4, 8, 3.4, .8, AMBER, rond=.6) for x in (-112, -90, -70)]; k.doos(-128, -92, 0, 1, 3.6, 12, AMBER, -10, rond=.5); koepel(k, 0, -80, 18); [(k.buis((x, -104, 0), (x, -80, 0), 7, STAALD, 8), k.buis((x, -106, 0), (x, -102, 0), 8.4, STAALD), k.buis((x, -107, 0), (x, -105.6, 0), 6, ZOOL)) for x in (56, 80, 104)]; [k.doos(x, -66, 18.6, 9, 6, .8, STAALD, rond=.4) for x in (52, 76, 100)]; [k.doos(x, -70 + i * 3, 19.6, 8, .8, .8, ZOOL) for x in (52, 76, 100) for i in range(4)]; k.bol(-160, -58, 6, 3, 5, 5, LICHTW); k.bol(-160, -58, -8, 3, 5, 5, LICHTW); embleem(k, -92, -64, 19, 8); vlagje(k, 18, -64, 19.6, 12, 6)
    if stuk: schade(k, ((-86, -60, 9), (34, -36, 8), (92, -64, 10), (-24, -32, 6)))
@verkleed
def usabaas():
    D = {}
    for nr in range(4):
        for s in (0, 1): k = Klei(); wagon(k, nr, s); D[f'wagon{nr}{"k" * s}'] = (k.beeld(370, 150, 190, 145, diep=110), 190, 145)
    k = Klei(); k.buis((0, 0, -2.6), (24, 0, -2.6), 1.6, STAALD); k.buis((0, 0, 2.6), (24, 0, 2.6), 1.6, STAALD); [k.buis((21, 0, z), (26, 0, z), 2.3, GEWEER) for z in (-2.6, 2.6)]; k.doos(0, 0, 0, 7, 4.4, 6, TREIN, rond=1.4); D['mitr'] = (k.beeld(56, 24, 14, 12), 14, 12)
    k = Klei(); k.samen(1).doos(0, 0, 0, 11, 9, 11, TREIN, rond=3).apart(); k.buis((6, 0, 0), (84, 0, 0), 5.4, TREIN, 4.6); k.buis((8, 0, 0), (34, 0, 0), 7.4, TREIN); [k.buis((x, 0, 0), (x + 2, 0, 0), 6.8, STAALD) for x in (38, 54, 68)]; k.buis((82, 0, 0), (96, 0, 0), 7.4, STAALD, rond=1); k.buis((95, 0, 0), (97, 0, 0), 5, ZOOL); [k.doos(88 + q, 0, 6.4, 1.2, 3.4, 1.6, ZOOL) for q in (-3, 3)]; D['kanon'] = (k.beeld(124, 32, 16, 16), 16, 16)
    return D
