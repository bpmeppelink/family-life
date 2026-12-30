# Level 2 van Staalstorm: het Chinese leger. Blauwgroene digitale camouflage, felrood met goud, bullpup-geweren, oproerschilden, scherpschutter, motor, robothond en de gevechtshelikopter.
import leger as LG
from leger import *
CN = Stof('#0a1412', '#142620', '#224036', '#36604e', '#588470', '#8cb09a', vlek=('#0c100c', '#1e2418', '#3a4028', '#5e6244', '#888a66', '#b6b490'), vs=(1.9, 1.7, 1.9), deel=.55); CNV = Stof('#0a0c0a', '#161a14', '#262c20', '#3a4230', '#586248', '#848e6c', ruis=.1); OPR = Stof('#06080e', '#0e131e', '#1a2232', '#2a354a', '#445068', '#707c92', ruis=.08); CNH = Stof('#08100c', '#122018', '#1e3428', '#30503e', '#4c7058', '#80a088', glans=.25, ruis=.08); FROOD = Stof('#2c0408', '#64080e', '#a41014', '#dc2018', '#fc5030', '#ffa070', ruis=.06); FGOUD = Stof('#4c2c04', '#8c5c0c', '#d09418', '#f8c838', '#ffe878', '#fff8c8', glans=.3); HELD_ = Stof('#28404a', '#44646c', '#6c9094', '#a4c0c0', '#dcecea', glans=.4); GROENV = Stof('#0a100c', '#161f18', '#263428', '#3a4c3a', '#586c54', '#869a7c', ruis=.12, schaal=(6, 4, 6), glans=.2, vlek=('#080b10', '#121820', '#202a34', '#344250', '#526270', '#8494a0'), vs=(16, 7, 14), deel=.5); LICHTR = Stof('#ff3018', '#ff8050', gloei=True); LICHTW = Stof('#c8e0f0', '#ffffff', gloei=True)
def gster(k, x, y, z, m): # gouden ster op rood
    k.buis((x, y, z - .2), (x, y, z + .3), m * 1.25, FROOD); [k.pil((x, y, z + .5), (x + math.sin(a) * m, y - math.cos(a) * m, z + .4), m * .42, .1, FGOUD) for a in (i * math.tau / 5 for i in range(5))]
def cnkop(k, x, y, d, helm='pan', bek=0, oog='boos', uniform=None):
    k.duw(x - .6, y + 2.6, 0, d, m=KM); politie = helm == 'pan' and uniform is LG.WITK; k.pil((-.6, 3, 0), (-1.4, 8.6, 0), 3.4, 4.2, HUIDR if not politie else OPR)
    k.samen(1.3).bol(-.2, 0, 0, 5, 5.6, 4.7, HUIDR).bol(2.5, 4, 0, 3, 2.4, 3.3, HUIDR).bol(4, -1.2, 0, 1.4, 1, 3, HUIDR).apart(); k.samen(.8).pil((4.4, -.6, 0), (5.5, 1.5, 0), .8, 1, HUIDR).apart(); k.doos(5, 3.8 + bek * .4, 1.2, .8, .3 + bek * .5, 1.4, ZOOL, rond=.2); k.bol(-1.6, 1, 4.6, 1.2, 1.7, .7, HUIDR); k.bol(-3.2, .4, 0, 2.4, 4, 4.5, MUTS)
    if politie: # oproerhelm met vizier
        k.samen(1).bol(-.7, -2.6, 0, 7, 6.4, 6.6, OPR).bol(-2.8, 1, 0, 4.8, 5, 6, OPR).apart(); k.samen(.6).bol(3.6, 1, 0, 4.4, 5.4, 5.6, HELD_).apart(); k.doos(1, -5, 5.4, 4.4, .8, 1, LICHTW, rond=.2); gster(k, 3.4, -6.6, 4, 1.8)
    elif helm == 'pan':
        k.samen(1).bol(-.5, -3.2, 0, 6.8, 5, 6.4, CNH).bol(-2.8, .2, 0, 4.6, 3.6, 6.3, CNH).apart(); k.samen(.5).doos(2.4, -2.2, 0, 5, .7, 5.6, CNH, 6, rond=.6).apart(); k.pil((-2, 0, 5.4), (2.6, 5.6, 3), .45, .45, SCHOEN); k.samen(.4).bol(3.6, -5.8, 0, 2, 1.7, 2.4, GEWEER).apart(); gster(k, .6, -4.2, 6.3, 1.9)
    if helm == 'baret': # veldpet met klep en gouden ster
        k.samen(.8).buis((-1, -7.6, 0), (-.6, -2.6, 0), 5.7, CN, 6.1, rond=1).apart(); k.doos(6, -2.6, 0, 3, .6, 3.8, CNV, 10, rond=.4); k.buis((-.6, -3.6, 0), (-.6, -2.4, 0), 6.2, FROOD); gster(k, 4, -5.4, 4.2, 1.8)
    if helm == 'bril': k.samen(1).bol(-.6, -1.8, 0, 6.8, 6.4, 6.2, OPR).bol(2, 3, 0, 4, 3.4, 4.6, OPR).apart(); k.samen(.5).bol(3.4, -.4, 0, 3.6, 2.8, 5, RUIT).apart(); k.doos(-1, -7.6, 0, 4, .6, 1.4, FROOD, rond=.3)
    if helm != 'bril' and not politie: k.stip(2.2, -1.2, ['zz'] if oog == 'kruis' else ['wwz', 'wwz'] if oog == 'bang' else ['zzzz', 'wzzw'], {'z': '#0a0606', 'w': '#c8bcb0'}, 6, 1)
    k.pop()
def cngeweer(k, x, y, z, d, soort='geweer'): # bullpup: magazijn achter de greep
    if soort not in ('geweer', 'snp'): rifle(k, x, y, z, d, soort); return
    k.duw(x, y, z, d)
    if soort == 'snp': k.doos(-3, -.4, 0, 7, 1.5, 1, CNV, rond=.4); k.doos(-10, .6, 0, 2.4, 2.4, 1, CNV, rond=.6); k.buis((3, -.8, 0), (25, -.8, 0), .75, GEWEER); k.buis((23, -.8, 0), (26.4, -.8, 0), 1.3, GEWEER); k.buis((-5, -4, 0), (5, -4, 0), 1.3, GEWEER, 1.7); k.bol(5, -4, .3, .5, 1.2, 1.2, LICHTR); [k.pil((13, 0, q), (15, 7, q * 3), .5, .5, STAALD) for q in (-1, 1)]; k.doos(-2, 2.6, 0, 1, 2, .8, GEWEER, 8)
    else: k.samen(.5).doos(-3, -.4, 0, 7.4, 1.6, 1.1, GEWEER, rond=.5).doos(-9.6, .8, 0, 1.6, 2.7, 1.1, GEWEER, rond=.5).apart(); k.pil((-3.6, -3.6, 0), (3.4, -3.6, 0), .6, .6, GEWEER); [k.pil((q, -3.6, 0), (q, -1, 0), .6, .6, GEWEER) for q in (-3.6, 3.4)]; k.doos(5.2, 0, 0, 3.4, 1.3, 1.2, CNV, rond=.5); k.buis((8, -.6, 0), (15, -.6, 0), .7, GEWEER); k.buis((13.6, -.6, 0), (16, -.6, 0), 1.05, GEWEER); k.doos(-5.4, 3.4, 0, 1.2, 2.9, .8, CNV, -10, rond=.3); k.doos(-.4, 2.6, 0, .9, 1.8, .8, GEWEER, 12)
    k.pop()
def cnschild(k, h): # doorzichtig oproerschild met rood vak
    k.samen(.8).doos(h[0] + 4, h[1] + 1, 9, 1.2, 16, 9, HELD_, ry=-24, rond=1).apart(); k.doos(h[0] + 5.2, h[1] + 3, 12, .7, 4, 7, FROOD, ry=-24, rond=.3); [k.doos(h[0] + 5, h[1] + q, 12, .8, .7, 8.4, OPR, ry=-24, rond=.2) for q in (-13, 15)]; k.stip(h[0] + 3.6, h[1] + 1.6, ['g g', 'ggg', ' g '], {'g': '#ffd858'}, 22)
WISSEL = {'RUS': CN, 'RUSV': CNV, 'WITK': OPR, 'ruskop': cnkop, 'rusgeweer': cngeweer, 'russchild': cnschild, 'DROOD': FROOD, 'HELM': CNH, 'PANTS': GROENV, 'sterretje': gster}
def verkleed(fn): # dezelfde houdingen, ander leger
    def doe():
        oud = {n: getattr(LG, n) for n in WISSEL}
        for n, w in WISSEL.items(): setattr(LG, n, w)
        try: return fn()
        finally: [setattr(LG, n, w) for n, w in oud.items()]
    return doe
@verkleed
def chinezen():
    D = LG.russen()
    def maak(n, fn, w=110, h=84, ox=48, oy=66): k = Klei(); k.duw(m=HM); fn(k); D[n] = (k.beeld(w, h, ox, oy, ss=3), ox, oy)
    for i, a in enumerate((-50, -25, 0, 25, 50)): r = math.radians(a); maak(f'snip{i}', lambda k: LG.soldaat(k, (-9, 0, 0), (6, 0, 0), (-2, -9.4), 6 + a * .12, (4 + math.sin(-r) * 2, -18 + math.sin(r) * 2.6), (4 + math.cos(r) * 8, -18 + math.sin(r) * 10), a, 'snp', helm='baret', kopd=a * .5))
    return D
def hond(k, f=0, sprong=False): # robothond, vier poten in galop
    k.duw(0, -2 if sprong else -abs(math.sin(f * math.tau)) * 1.6, 0, -14 if sprong else math.sin(f * math.tau) * 5)
    def poot(x, z, o):
        u = (f + o) % 1; a = f * 0 + math.tau * u; vx = (13 if x > 0 else -13) if sprong else x + math.cos(a) * 8; vy = -5 if sprong else -max(0, math.sin(a)) * 7 - 1; h = np.array([x, -13.]); kn, e = knie((x, -13), (vx, vy), 7.4, 7.4, -1); k.buis((x, -13, z - 1.6), (x, -13, z + 1.6), 2.6, STAALD); k.pil((*h, z), (*kn, z), 2, 1.3, OPR); k.pil((*kn, z), (*e, z), 1.2, .8, STAALD); k.bol(e[0], e[1], z, 1.3, 1.2, 1.3, RUBBER)
    [poot(x, -4.6, o) for x, o in ((9, .12), (-9, .62))]; k.samen(1).doos(0, -14.6, 0, 12, 3.4, 3.6, GEWEER, rond=1.4).apart(); k.doos(-1, -18.4, 0, 6, 1.6, 3, GROENV, rond=.6); k.doos(-1, -15, 3.9, 5, 1.6, .5, FROOD, rond=.3); k.samen(.8).doos(14, -15, 0, 3.4, 2.8, 3, OPR, rond=1).apart(); k.bol(17, -15.4, 1.4, 1, 1.2, 1.2, LICHTR); k.buis((-6, -19, 2), (-9, -27, 2), .4, STAALD); k.buis((0, -20.6, 0), (11, -21.4, 0), .9, GEWEER); [poot(x, 4.6, o) for x, o in ((9, 0), (-9, .5))]; k.pop()
def motor(k, f=0, wip=0): # zware zijspanloze legermotor met berijder; rijdt naar rechts
    y = wip
    for x in (-19, 20): k.buis((x, -8.4, -2.4), (x, -8.4, 2.4), 8.4, RUBBER, rond=1.6); k.buis((x, -8.4, -2.7), (x, -8.4, 2.7), 5, STAALD); [k.pil((x, -8.4, 3), (x + math.cos(a) * 5, -8.4 + math.sin(a) * 5, 3), .5, .5, STAAL) for a in (f * math.tau + i * math.tau / 3 for i in range(3))]
    k.duw(0, y); k.samen(1).doos(-1, -12, 0, 8, 5, 4, STAALD, rond=1.4).doos(3, -20, 0, 8, 3.6, 3.6, GROENV, -6, rond=2).doos(-12, -18.6, 0, 9, 1.9, 3.4, SCHOEN, 4, rond=1.4).apart(); k.pil((20, -8, 3.2), (12, -26, 3.2), 1, 1.1, STAALD); k.doos(15, -25, 0, 2, 3, 3.2, GROENV, 14, rond=1); k.bol(17.4, -24.6, 0, 1.6, 2.4, 2.6, LICHTW); k.pil((11, -27, 5), (7, -28.4, 6), .7, .7, STAALD); k.buis((-6, -7, 4), (-24, -9, 4.6), 1.4, STAAL, 1.8); k.doos(-20, -17, 4.4, 5, 4.4, 1.8, CNV, rond=1); gster(k, 3, -20, 3.8, 2.2); k.doos(-19, -17.4, 0, 9, 1, 3, GROENV, -4)
    LG.soldaat(k, (3, -8, 0), (4, -8, 0), (-8, -20), 26, (8, -28), (9, -28), None, None, helm='bril', kopd=-12, uniform=None); k.pop()
def cntank(k, f=0, wip=0): # rupsvoertuig met snelvuurkanon en raketbuizen
    y = wip; k.duw(m=.94); loopwerk(k, -38, 36, -9, f, 6.2, 6, 4); k.samen(1).doos(-4, -20 + y, 0, 33, 5.4, 11, GROENV, rond=1).doos(28, -18 + y, 0, 11, 4.6, 10, GROENV, 24, rond=1).apart(); k.doos(-2, -25 + y, 0, 33, .8, 12.4, GROENV); k.samen(1).doos(-6, -31 + y, 0, 15, 5.4, 9, GROENV, rond=2).doos(8, -30 + y, 0, 5, 4, 7, GROENV, 20, rond=1).apart(); k.buis((10, -31 + y, 0), (42, -33 + y, 0), 1.4, STAALD); k.buis((36, -32.6 + y, 0), (44, -33.1 + y, 0), 2, GEWEER); k.buis((10, -31 + y, 0), (20, -31.6 + y, 0), 2.6, GROENV)
    [k.buis((-12, -34 + y - q * 4.4, 9.6), (4, -34.8 + y - q * 4.4, 9.6), 2.1, CNV) for q in (0, 1)]; [k.bol(4.4, -34.8 + y - q * 4.4, 9.6, .6, 1.5, 1.5, FROOD) for q in (0, 1)]; k.doos(-10, -40 + y, -2, 3, 3, 3, STAALD, rond=.6); k.bol(-7, -40 + y, -1, 1, 1.4, 1.4, LICHTR); k.buis((-18, -35 + y, -4), (-22, -54 + y, -4), .4, STAALD); loopwerk(k, -38, 36, 9, f, 6.2, 6, 4); [k.doos(-30 + i * 11.6, -20 + y, 13.6, 5.4, 3.6, .8, GROENV, rond=.4) for i in range(5)]; gster(k, -8, -30 + y, 9.6, 3.6); k.stip(-24, -21 + y, ['ww w w', ' w www', ' w   w'], {'w': '#c8d0c0'}, 20); k.pop()
def cndrone(k, f=0): # zesarmige drone met rode lamp
    k.samen(1).bol(0, 0, 0, 7, 2.6, 5, OPR).apart(); k.doos(0, -2.6, 0, 3, .6, 2, FROOD); k.bol(6, 1.2, 2.4, 1.4, 1.3, 1.3, LICHTR); b = abs(math.cos(f * math.tau))
    for x, z in ((-14, 4), (14, 4), (0, 8), (-10, -6), (10, -6)): k.pil((x * .2, -.6, z * .3), (x, -2, z), .8, .6, STAALD); k.buis((x, -4.4, z), (x, -1, z), 1.1, GEWEER); k.doos(x, -4.8, z, 1.6 + 6 * b, .4, 1.1, STAAL); k.doos(x, -4.8, z, 1.6 + 6 * (1 - b), .4, 1.1, STAALD)
    k.buis((0, 2, 0), (0, 7.4, 0), 1.8, CNV, 1.1); k.buis((0, 3, 0), (0, 3.8, 0), 2, FROOD); [k.pil((q, 1, 3), (q * 1.4, 6.4, 4), .5, .5, STAALD) for q in (-5, 5)]
@verkleed
def chinawagens():
    rusruil_(); D = {}
    def maak(n, fn, w=120, h=90, ox=60, oy=74): k = Klei(); fn(k); D[n] = (k.beeld(w, h, ox, oy, diep=90), ox, oy)
    for i in range(4): maak(f'tank{i}', lambda k: cntank(k, i / 4, (i % 2) * -.8)); maak(f'motor{i}', lambda k: motor(k, i / 12, (i % 2) * -.7))
    for i in range(8): maak(f'rat{i}', lambda k: hond(k, i / 8)); maak(f'kraai{i}', lambda k: cndrone(k, i / 8))
    maak('ratsprong', lambda k: hond(k, .1, True)); maak('ratdood', lambda k: (k.duw(0, -4, 0, 180).duw(0, 8, 0), hond(k, .3), k.pop().pop())); maak('kraaidood', lambda k: (k.duw(0, 0, 0, 150), cndrone(k, .3), k.pop()))
    for i, h in enumerate((0, -25, -50)): maak(f'nest{i}', lambda k: LG.rusnest(k, 0, h)); maak(f'nests{i}', lambda k: LG.rusnest(k, -1, h))
    return D
def rusruil_(): F.vos = LG.soldaat
# ---------- eindbaas 2: gevechtshelikopter ----------
def heli(k, f=0, stuk=0): # neus naar rechts, rotoras op (0, -30)
    G = GROENV; k.samen(4).pil((-30, -4, 0), (34, -4, 0), 17, 15, G).pil((34, -2, 0), (62, 5, 0), 14, 8, G).apart(); k.samen(3).pil((-34, -8, 0), (-122, -20, 0), 12, 4.4, G).apart()
    k.samen(2).pil((-116, -19, 0), (-136, -50, 0), 6, 3.6, G).apart(); k.doos(-128, -36, 0, 7, 15, 1.4, G, -24, rond=1); k.doos(-120, -19, 0, 9, 1.2, 17, G, rond=.6)
    k.duw(-135, -48, 4.6, f * 90); [k.doos(0, 0, 0, 16, 1.5, .5, GEWEER, a, rond=.4) for a in (20, 110)]; k.buis((0, 0, -3), (0, 0, 2), 2.4, STAALD); k.pop()
    # cockpits achter elkaar
    k.samen(1.4).pil((22, -14, 0), (40, -10, 0), 10, 8.4, RUIT).apart(); k.samen(1.4).pil((44, -5, 0), (56, 0, 0), 8.6, 6.6, RUIT).apart(); [k.doos(x, y, 0, .9, 9.6, 9.8 - i * .8, G, a, rond=.3) for i, (x, y, a) in enumerate(((18, -16, -10), (31, -14, -8), (42, -9, -20), (52, -5, -22)))]; k.doos(29, -22, 0, 12, 1, 3, G, 9, rond=.5)
    # motoren en uitlaten
    for z in (-10, 10): k.samen(1.4).pil((-26, -21, z), (8, -21, z), 7.4, 7, G).apart(); k.buis((8, -21, z), (13, -21, z), 6.4, STAALD, 5); k.buis((12.4, -21, z), (13.4, -21, z), 4.4, ZOOL); k.buis((-34, -21, z), (-27, -21, z), 5.4, STAALD, 6.2); k.buis((-35, -21, z), (-34, -21, z), 4.2, LICHTR if stuk else ZOOL)
    # rotor
    k.buis((-6, -42, 0), (-6, -26, 0), 3.4, STAALD, 5); k.buis((-6, -44, 0), (-6, -40, 0), 6, GEWEER); b = [abs(math.cos(math.pi * (f + q / 5))) for q in range(5)]; [k.doos(-6 + (1 if q % 2 else -1) * b[q] * 58, -43 - abs(b[q]) * 1.6, math.sin(math.pi * (f + q / 5)) * 6, 58 * b[q] + 2, .8, 3, GEWEER, (1 if q % 2 else -1) * 1.4, rond=.5) for q in range(5)]
    # vleugelstomp met wapens
    k.doos(-6, 0, 20, 12, 1.8, 12, G, rond=1)
    for z, d in ((21, 0), (31, 1)): k.buis((-22, 7, z), (12, 7, z), 6, CNV); k.buis((12, 7, z), (14, 7, z), 6.2, STAALD); [k.buis((13.6, 7 + math.sin(a) * 3.4, z + math.cos(a) * 3.4), (14.8, 7 + math.sin(a) * 3.4, z + math.cos(a) * 3.4), 1.3, FROOD) for a in (i * math.tau / 5 for i in range(5))]; k.doos(-5, 1.6, z, 6, 2, 1, STAALD)
    [(k.buis((-20, y, 38), (10, y, 38), 1.6, STAAL), k.pil((10, y, 38), (15, y, 38), 1.6, .2, FROOD)) for y in (3, 9)]
    # neuskanon, sensorbol, wielen
    k.samen(1).bol(66, 9, 0, 6, 5.6, 6, STAALD).apart(); k.bol(70, 8.6, 3, 2, 2.4, 2.4, LICHTR); k.buis((52, 14, 0), (52, 19, 0), 5, STAALD); k.buis((52, 18.6, 1), (76, 21, 1), 1.7, GEWEER); k.buis((72, 20.6, 1), (78, 21.2, 1), 2.4, GEWEER)
    [(k.pil((x, 10, z), (x - 4, 20, z * 1.3), 1.8, 1.5, STAALD), k.buis((x - 4, 22, z * 1.3 - 2), (x - 4, 22, z * 1.3 + 2), 5.4, RUBBER, rond=1)) for x, z in ((20, -9), (20, 9))]; k.pil((-104, -14, 0), (-108, -5, 0), 1.4, 1.2, STAALD); k.buis((-108, -4, -1.6), (-108, -4, 1.6), 3.6, RUBBER)
    # tekens
    gster(k, -46, -10, 11.4, 6.4); k.doos(-64, -11.6, 9.4, 9, 1.6, .8, FROOD, 8, rond=.2); k.doos(-86, -14.8, 7.6, 7, 1.4, .8, FGOUD, 8, rond=.2); [k.doos(x, -3, 17 - abs(x) * .03, 1, 12, .5, STAALD, rond=.2) for x in (-24, 14)]; k.doos(-5, -6, 17, 7, 6.4, .6, G, rond=.6); [k.bol(x, y, 17 - abs(x) * .06, .7, .7, .5, STAAL) for x in range(-28, 34, 6) for y in (-13, 6)]; k.stip(-24, 5, ['ww w w w', ' w w www', 'ww w   w'], {'w': '#c8d0c0'}, 40)
    if stuk: [(k.samen(1).bol(x, y, 14, r, r * .8, 5, ZOOL, i * 40).apart(), k.bol(x, y, 17, r * .5, r * .4, 3, LICHTR)) for i, (x, y, r) in enumerate(((-16, -20, 7), (6, -8, 5.4), (-58, -13, 5)))]; [k.pil((x, y, 14), (x + dx, y + dy, 16), .8, .4, STAAL) for x, y, dx, dy in ((-16, -22, -7, -9), (-10, -20, 8, -8), (6, -8, 9, 5), (-58, -14, -5, -8))]
@verkleed
def chinabaas():
    D = {}
    for s in (0, 1):
        for i in range(5): k = Klei(); k.duw(m=1.12); heli(k, i / 5 + .07, s); k.pop(); D[f'heli{"k" * s}{i}'] = (k.beeld(300, 130, 170, 70, diep=110), 170, 70)
    return D
