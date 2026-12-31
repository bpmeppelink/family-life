# De commando en de legers van de shooter: realistische uitrusting, klein hoofd, echte wapens. Leent de houdingen uit figuren.py en meer.py.
import figuren as F, meer as M
from meer import *
CAMO = Stof('#1c2414', '#323e20', '#4c5c2c', '#6c803c', '#98a858', '#c8d080', vlek=('#1c140c', '#38281a', '#5c4428', '#80623c', '#a88858', '#ccb080'), vs=(3.4, 3, 3.4), deel=.56)
HEMD = Stof('#141a10', '#263018', '#3c4a24', '#566a34', '#7c9048', '#a8b868', ruis=.06); BARET = Stof('#3c0814', '#6c1018', '#a01c20', '#cc342c', '#f06048', '#ffa080'); BAARD = Stof('#1c0e0c', '#341c14', '#54301c', '#7c4c28', '#a87040', '#d09c60'); HUIDB = Stof('#5c2418', '#8c4428', '#bc6c40', '#e09460', '#f8bc88', '#ffe0b8')
STOFG = Stof('#14161e', '#242832', '#3a404c', '#545c68', '#78828c', '#a8b0b4', ruis=.06); ZWAAR = Stof('#1c1014', '#3a1c20', '#5c2c2c', '#80443c', '#a86858', '#d49c84', ruis=.06); HELM = Stof('#101218', '#20242c', '#363c46', '#565e68', '#889098', '#ccd4d4', glans=.35); MASKER = Stof('#0c0a0e', '#1a171c', '#2c282c', '#444044', '#686468', '#949090', glans=.25); HAND = Stof('#140e10', '#281c1c', '#40302c', '#5c4840', '#80685c')
IJZER = Stof('#101216', '#22262c', '#3a4046', '#58606a', '#808a92', '#b0b8ba', '#dce0dc', ruis=.1, schaal=(5, 4, 5), glans=.16)
# ---------- stoffen ----------
VEST = Stof('#0e0e0a', '#1c1a12', '#302c1e', '#48422c', '#6a6242', '#968c64', ruis=.1); BROEK = Stof('#14150f', '#26281c', '#3e402c', '#5a5c40', '#80805c', '#aca880', vlek=('#0e0d0a', '#1c1a14', '#302c20', '#4a4430', '#6a6248', '#928a6c'), vs=(2.4, 2.4, 2.4), deel=.56); BARETD = Stof('#200810', '#3c1018', '#5e1a20', '#84282a', '#ac443c', '#d07860'); KEVLAR = Stof('#14160f', '#262a1c', '#40452e', '#5e6444', '#868c64', '#b4b690', ruis=.1); GEWEER = Stof('#050507', '#0d0e11', '#191a1f', '#292c32', '#444a52', '#7c848c', glans=.3); HUIDR = Stof('#30180f', '#5c3020', '#905436', '#bc7c54', '#dca07a', '#f0c8a8'); SCHOEN = Stof('#0a0808', '#181310', '#2a211a', '#423428', '#64503e', '#8c7660')
RUS = Stof('#0e0d08', '#1f1d12', '#36331f', '#504c2e', '#706a44', '#9c946a', ruis=.12); RUSV = Stof('#0e0a08', '#1e1610', '#34261a', '#4e3a28', '#6e543c', '#987a5c', ruis=.1); WITK = Stof('#24282e', '#3e444c', '#626a72', '#8a9298', '#b0b6b8', '#d6d8d6', vlek=('#1a1e1e', '#2e3432', '#48504c', '#666e68', '#8a9088', '#b0b4aa'), vs=(2.6, 2.4, 2.6), deel=.6); MUTS = Stof('#0a0a0c', '#17171a', '#26272b', '#3a3c40', '#585a5e', '#808284')
# ---------- de held ----------
KM = .70 # het hoofd is klein ten opzichte van het lijf
PET = Stof('#070b1c', '#0c1636', '#122456', '#1a3880', '#2c56b0', '#5a86d8', ruis=.06); ZWLEER = Stof('#060505', '#100e0d', '#1e1a18', '#322c28', '#504842', '#7c7268', glans=.25); ZOOL = Stof('#060505', '#0e0b0a', '#1a1512', '#2a221c', '#40342a')
# De gang: een voet staat vast op de grond terwijl het lichaam eroverheen gaat, rolt af over de tenen, zwaait gebogen naar voren en landt op de hak.
# lang = afstand van een hele cyclus (twee stappen), sta = deel van de cyclus dat de voet staat, voor = waar hij landt; zwaai = (deel, x, hoogte enkel, draaiing); heup = hoogte, veer = op en neer
GANG = {
    'ren': dict(lang=54, sta=.36, voor=8.2, op=44, zwaai=((.16, -12.6, 9.4, 66), (.34, -9.4, 12.2, 72), (.52, -1, 11, 44), (.7, 7.4, 9.2, 14), (.87, 11.4, 6.4, -8)), heup=-16.2, veer=1.1),
    'draf': dict(lang=42, sta=.42, voor=7.6, op=38, zwaai=((.18, -10.6, 8, 56), (.38, -6.6, 9.6, 54), (.58, 1.4, 8.4, 28), (.8, 8.6, 5.8, 0)), heup=-15.3, veer=.8),
    'stap': dict(lang=30, sta=.6, voor=7.4, op=30, zwaai=((.25, -7.6, 6.6, 38), (.5, 0, 5.6, 16), (.78, 7, 4.8, -8)), heup=-14.9, veer=.45),
    'sluip': dict(lang=28, sta=.6, voor=8.6, op=34, zwaai=((.25, -6.4, 6.4, 36), (.5, 1.4, 5.8, 14), (.78, 8.4, 4.8, -6)), heup=-11.4, veer=.4)}
def gang(f, soort='ren'): # voet (x, y, draaiing) op moment f van de cyclus
    g = GANG[soort]; f %= 1; R = math.radians
    def rol(d, x): # enkel als de voet op hak of tenen staat; x = enkel bij een platte voet
        c, q = math.cos(R(d)), math.sin(R(d)); return (x + 4.4 - (4.4 * c - 3.2 * q), 4.4 * q + 3.2 * c) if d > 0 else (x - 2.4 + (2.4 * c + 3.2 * q), -2.4 * q + 3.2 * c)
    def staan(u): d = -12 * (1 - u / .16) if u < .16 else 0 if u < .52 else g['op'] * ((u - .52) / .48) ** 1.5; return (*rol(d, g['voor'] - u * g['lang'] * g['sta']), d)
    if f < g['sta']: x, h, d = staan(f / g['sta'])
    else:
        u = (f - g['sta']) / (1 - g['sta']); K = [(0, *staan(1)), *g['zwaai'], (1, *staan(0))]; K = [np.array(q, float) for q in K]; T = [(K[min(i + 1, len(K) - 1)] - K[max(i - 1, 0)]) for i in range(len(K))]; T = [t[1:] / t[0] for t in T]
        i = max(j for j in range(len(K) - 1) if K[j][0] <= u); w = K[i + 1][0] - K[i][0]; t = (u - K[i][0]) / w; x, h, d = (2 * t**3 - 3 * t * t + 1) * K[i][1:] + (t**3 - 2 * t * t + t) * w * T[i] + (3 * t * t - 2 * t**3) * K[i + 1][1:] + (t**3 - t * t) * w * T[i + 1]
    return float(x) + .8, 3.2 - float(h), float(d)
def veer(f, soort='ren'): g = GANG[soort]; return g['veer'] * math.cos(4 * math.pi * (f - g['sta'] * .45)) # laagst als het standbeen inveert
NG = 12 # beeldjes per cyclus
def cbeen(k, heup, voet, d, z, st, sch, kap=True, pocket=True, l=7.6): # been met wijde broek, zak, kniestuk en veterschoen
    e0 = (voet[0] - .8, voet[1] - 3.2); kn, e = knie(heup, e0, l, l, 1); hk, ek = np.array(heup), np.array(e); kn = np.array(kn); u = (ek - kn) / max(.1, np.linalg.norm(ek - kn)); v = (kn - hk) / max(.1, np.linalg.norm(kn - hk)); vz = -np.array([u[1], -u[0]]); vz = vz if vz[0] > 0 else -vz
    k.samen(1.4).pil((*hk, z), (*kn, z), 3.5, 2.7, st).pil((*kn, z), (*(kn + u * 3.6), z), 2.7, 2.7, st).pil((*(kn + u * 3.6), z), (*(ek - u * 1.4), z), 2.7, 2.3, st).apart(); k.ring(*(ek - u * 1.8), z, 2.0, .7, st, math.degrees(math.atan2(u[1], u[0])) - 90, rx=80)
    if pocket: q = hk + v * 4.6; k.doos(q[0] - .6, q[1], z + 2.7, 1.9, 2.2, .9, st, math.degrees(math.atan2(v[1], v[0])) - 90, rond=.4); k.doos(q[0] - .6, q[1] - 1.7, z + 3.2, 2, .6, .7, st, math.degrees(math.atan2(v[1], v[0])) - 90, rond=.2)
    if kap: q = kn + vz * 1.5 + u * .4; k.samen(.8).bol(q[0], q[1], z + .4, 1.7, 2.3, 2.3, GEWEER, math.degrees(math.atan2(u[1], u[0])) - 90).apart(); k.pil((*(kn - vz * 2 + u * 1.2), z + 2), (*(kn + vz * 1.6 + u * 1.2), z + 2.4), .5, .5, ZOOL)
    k.duw(e[0], e[1], z, d); k.samen(1).buis((-.1, -3, 0), (.2, 1.2, 0), 2.35, sch, 2.3).bol(.4, 1, 0, 2.7, 1.9, 2.1, sch).bol(3.6, 1.7, 0, 2.7, 1.45, 2, sch).apart(); k.doos(1.9, 3, 0, 4.3, .5, 2.1, ZOOL, rond=.4); k.doos(-1.2, 2.9, 0, 1.4, .8, 2, ZOOL, rond=.3); [k.pil((1.6 + q * .5, -1.6 + q * 1.1, 1.2), (2.4 + q * .7, -1.3 + q * 1.1, .2), .3, .3, ZAKJES) for q in range(3)]; k.pop()
def cbenen(k, soort, f=0):
    b = lambda heup, v, d, z: cbeen(k, heup, v, d, z, BROEK, SCHOEN)
    if soort == 'sta': b((-1.2, -17.6), (-5, 0), 0, -3); b((1.2, -17.6), (4.8, 0), 0, 3)
    if soort == 'ren':
        for z, o in ((-3, .5), (3, 0)): x, y, d = gang(f + o, 'ren'); b((C(f + o) * 1.1, GANG['ren']['heup'] + veer(f, 'ren')), (x, y), d, z)
    if soort == 'sluip':
        for z, o in ((-3, .5), (3, 0)): x, y, d = gang(f + o, 'sluip'); b((C(f + o) * .8 - .4, GANG['sluip']['heup'] + veer(f, 'sluip')), (x, y), d, z)
    if soort == 'spring': b((-1.2, -17), (-8, -4), 40, -3); b((1.2, -17), (7, -8), -6, 3)
    if soort == 'val': b((-1.2, -17), (-6, -3), 16, -3); b((1.2, -17), (5, -2), 10, 3)
    if soort == 'buk': b((-2, -11.8), (-9, 0), 0, -3); b((1.2, -11.8), (6, 0), 0, 3)
def ckop(k, x, y, d, oog='open', lint=0):
    k.duw(x, y, 0, d, m=KM); k.samen(1).pil((-1, 3, 0), (-1.8, 9, 0), 3.3, 3.9, HUIDR).apart()
    k.samen(1.3).bol(-.4, -.4, 0, 5, 5.6, 4.6, HUIDR).bol(2.6, 3.9, 0, 2.9, 2.4, 3.3, HUIDR).bol(4, -1.4, 0, 1.4, .9, 3, HUIDR).apart(); k.samen(.8).pil((4.4, -.8, 0), (5.5, 1.3, 0), .7, .85, HUIDR).apart() # schedel, kaak, wenkbrauwboog, neus
    k.samen(1).bol(2.5, 4.8, 0, 3.4, 2.1, 3.6, BAARD).bol(-.6, 3, 2.2, 2, 2.6, 2.7, BAARD).bol(-3.4, 0, 0, 2.5, 4, 4.5, BAARD).bol(4.6, 3, 0, 1, .6, 2.2, BAARD).apart(); k.doos(5, 4, 1.4, .8, .35, 1.4, HUIDR, rond=.2); k.bol(-1.8, .8, 4.6, 1.3, 1.8, .8, HUIDR)
    k.samen(1).bol(-.8, -4.5, 0, 6.3, 2.5, 5.6, PET, -8).bol(-5.4, -2.4, 2, 3.1, 3.2, 3.8, PET, 20).apart(); k.samen(.3).buis((-.6, -3.4, 0), (-.4, -2.3, 0), 5.35, ZOOL).apart(); k.doos(3, -4.6, 4.2, .9, 1.2, .6, MESGEEL, rond=.3)
    k.bol(-1.6, 1, 5.2, 2, 2.5, 1, GEWEER); k.bol(-1.6, 1, 6.1, 1.2, 1.6, .5, STAALD); k.pil((-1.8, -1, 5.4), (-2.2, -6.2, 3.4), .6, .6, GEWEER); k.pil((-.8, 2.8, 5.6), (4.6, 4.8, 4.2), .4, .4, GEWEER); k.bol(5, 4.8, 4, .9, .7, .7, GEWEER)
    if oog == 'kruis': k.stip(2.4, -.6, ['zz'], {'z': '#120808'}, 5, 1)
    else: k.stip(2.3, -1.3, ['zzzz', 'wzzw', ' ss '], {'z': '#0c0606', 'w': '#cfc4b8', 's': '#5a3022'}, 5, 1)
    k.pop()
def rifle(k, x, y, z, d=0, soort='ak'): # greep op (x, y), loop naar rechts
    k.duw(x, y, z, d)
    if soort == 'ak': k.doos(1.4, -1.4, 0, 4.6, 1.5, 1.1, GEWEER, rond=.4); k.doos(7.4, -1.2, 0, 2.8, 1.2, 1.2, HOUT, rond=.5); k.buis((9.6, -1.6, 0), (17, -1.6, 0), .75, GEWEER); k.doos(15.4, -2.9, 0, .5, 1.1, .4, GEWEER); k.doos(-5.4, -.6, 0, 3, 1.4, .9, HOUT, 6, rond=.4); k.pil((3.4, .2, 0), (5.4, 4.6, 0), 1.2, 1.1, GEWEER); k.doos(-.4, 1.2, 0, .8, 1.7, .8, GEWEER, 14)
    if soort == 'm4': k.doos(1.6, -1.5, 0, 4.8, 1.7, 1.2, GEWEER, rond=.4); k.doos(8.4, -1.6, 0, 3.4, 1.4, 1.3, GEWEER, rond=.4); k.buis((11.4, -1.7, 0), (17.4, -1.7, 0), .8, GEWEER); k.buis((15.8, -1.7, 0), (18.6, -1.7, 0), 1.25, STAALD); k.doos(-5.6, -.9, 0, 2.7, 1.9, 1.1, GEWEER, rond=.4); k.doos(2.8, 2, 0, 1.1, 2.4, .9, STAALD, -8); k.doos(-.4, 1.4, 0, .9, 1.7, .8, GEWEER, 14); k.doos(1.8, -4.2, 0, 2.2, 1, 1, GEWEER, rond=.4); k.doos(3.8, -4.2, 0, .3, .8, .8, GLAS); k.doos(9, .8, 0, .7, 1.8, .7, GEWEER)
    if soort == 'mg': k.doos(0, -1.7, 0, 7, 2.2, 1.7, GEWEER, rond=.6); k.doos(-9, -.9, 0, 3, 2, 1.2, GEWEER, rond=.4); k.buis((7, -2, 0), (21, -2, 0), 1, GEWEER); k.buis((8, -2, 0), (15, -2, 0), 1.7, STAALD); k.buis((19, -2, 0), (22.4, -2, 0), 1.5, STAALD); k.doos(1.6, 2.8, .4, 3, 2.5, 1.8, KEVLAR, rond=.5); k.doos(1, -4.6, 0, 3, .6, .7, GEWEER); [k.bol(-.6 - q * 1.2, .8 + q * 1.1, 1.9, .9, .6, .7, MESGEEL) for q in range(4)]; [k.pil((13, -1, q), (17, 2, q * 2), .5, .5, GEWEER) for q in (-1.4, 1.4)]
    if soort in ('buis', 'raket'):
        k.buis((-13, -2, 0), (11, -2, 0), 1.7, KEVLAR); k.buis((-3, -2, 0), (4, -2, 0), 2.2, HOUT); k.buis((-16, -2, 0), (-12.6, -2, 0), 3, KEVLAR, 1.8); k.doos(5, 1, 0, .8, 1.8, .8, GEWEER, 12); k.doos(1, -5, 1, 1.6, 1, .8, GEWEER)
        if soort == 'raket': k.buis((10, -2, 0), (13, -2, 0), 1.5, STAALD); k.buis((13, -2, 0), (17, -2, 0), 3, KEVLAR, 2.8); k.buis((17, -2, 0), (22, -2, 0), 2.9, KEVLAR, .5)
    k.pop()
def bovenlijf(k, h, buik, st, vest, z=1.): # tors met kogelvrij vest, banden, magazijnen en rugzak
    k.duw(0, h, 0, buik); k.samen(2).pil((-.3, 0, 0), (-.2, -5, 0), 4, 4.5, st).bol(.2, -10.6, 0, 5.2, 4, 5.8, st).apart()
    k.samen(1).doos(.5, -8.4, 0, 4.7, 4.6, 5, vest, rond=2).doos(-.2, -4.4, 0, 4.5, 2, 4.8, vest, rond=1.4).apart(); [k.pil((q, -12.6, 4.4), (q - .4, -8, 5.3), .9, .8, vest) for q in (-2.4, 3)]
    [k.doos(.6, -8.6 + q * 1.7, 5, 4.2, .35, .35, SCHOEN, rond=.15) for q in (0, 1)]; k.buis((-.3, -.7, 0), (-.3, .9, 0), 4.7, SCHOEN); k.doos(3.4, .1, 3, 1, .9, .8, STAALD, rond=.2)
    for q in (-1, 0, 1): k.doos(1 + q * 2.5, -4.3, 5.1 - abs(q) * .4, 1.05, 2, .9, vest, rond=.3); k.doos(1 + q * 2.5, -5.6, 5.7 - abs(q) * .4, 1.1, .7, .6, SCHOEN, rond=.2)
    k.doos(-3.6, 1.6, 4.2, 1.6, 2.1, 1.2, vest, rond=.5); k.doos(-3.6, .2, 4.8, 1.7, .6, 1, SCHOEN, rond=.2); k.bol(2.6, 1.8, 4.6, 1.1, 1.4, 1.1, KEVLAR); k.doos(2.6, .2, 4.6, .5, .5, .5, STAALD) # tas en handgranaat
    k.samen(.8).doos(-6.6, -8.2, 0, 2.4, 4.6, 4.2, vest, rond=1.2).doos(-8.4, -6.4, 0, 1.4, 2.4, 3.2, vest, rond=.8).apart(); k.buis((-6.6, -13.8, -4), (-6.6, -13.8, 4.2), 1.5, KEVLAR); [k.doos(-6.8, -10.4 + q * 4, 4.4, 2.4, .35, .3, SCHOEN, rond=.1) for q in (0, 1)]; k.doos(-4.6, -11.4, 4.4, .9, 1.9, .9, GEWEER, rond=.3); k.pil((-4.6, -13, 4.4), (-5.2, -20, 4), .3, .2, GEWEER); k.pop()
def cromp(k, mik='v', wapen='p', terug=0, bob=0, arm=None, oog='open', lint=0, kopx=0):
    h = -16.6 + bob; hoek = 0 if isinstance(mik, str) else mik; tus = lambda *w: float(np.interp(hoek, (-90, -45, 0, 90), w)); buik = 0 if mik == 'x' else tus(-8, -5, 4, 10); om = min(1, max(0, -hoek / 45 - 1)); # mik: graden, -90 is recht omhoog bovenlijf(k, h, buik, KEVLAR, VEST)
    kh = 0 if mik == 'x' else tus(-44, -24, 4, 28); ckop(k, 1.4 + kopx + math.sin(math.radians(buik)) * 14, h - 18.4 + abs(kopx) * .5, kh, oog, lint)
    A = lambda a, m, b, z: (k.samen(1.2).bol(a[0], a[1], z - .8, 2.8, 2.9, 2.5, KEVLAR).pil((*a, z - .4), (*m, z + .4), 2.4, 2.1, KEVLAR).apart(), k.samen(1).pil((*m, z + .5), (*b, z + 1.8), 2, 1.5, HUIDR).apart(), k.bol(b[0], b[1], z + 2, 1.8, 1.7, 1.7, SCHOEN))
    if arm:
        a = (-.4, h - 11); b = (a[0] + arm[0], a[1] + arm[1]); A(a, ((a[0] + b[0]) / 2 - 1.4, (a[1] + b[1]) / 2 + .6), b, 6)
        if len(arm) > 2 and arm[2]: k.bol(b[0] + 1, b[1] - 2.4, 8, 1.8, 2.3, 1.8, KEVLAR); k.doos(b[0] + 1, b[1] - 5, 8, .8, .8, .8, STAAL)
        if wapen == 'x': return
    r = math.radians(hoek); cx, cy = (1.5 + 4.9 * om, h - 7.4 + 2.4 * om); l = 5.6 - terug; gx, gy = cx + math.cos(r) * l, cy + math.sin(r) * l + (.2 if hoek == 0 else 0); z = 7.4 if not arm else 5
    if not arm: # ver arm ondersteunt de loop
        fx, fy = gx + math.cos(r) * 7, gy + math.sin(r) * 7; k.samen(1).pil((1.4, h - 10.6, -3), (fx - 3, fy + 2.4, 2), 2.2, 1.8, KEVLAR).pil((fx - 3, fy + 2.4, 2), (fx, fy + .8, 6), 1.7, 1.5, HUIDR).apart(); k.bol(fx, fy + .8, 7, 1.7, 1.6, 1.7, SCHOEN)
    rifle(k, gx, gy, z, hoek, 'm4' if wapen == 'p' else 'mg')
    if not arm: A((-1.2, h - 11), (cx - 2.8 + math.cos(r + 1.1) * 2.6, cy + math.sin(r + 1.1) * 3.6), (gx, gy + .8), 6.4)
HM = 1.04
def commando():
    D = {}
    def maak(n, fn, w=100, h=96, ox=50, oy=74): k = Klei(); k.duw(m=HM); fn(k); D[n] = (k.beeld(w, h, ox, oy, ss=3), ox, oy)
    maak('b_sta', lambda k: cbenen(k, 'sta')); [maak(f'b_{s}{i}', lambda k: cbenen(k, s, i / NG)) for s in ('ren', 'sluip') for i in range(NG)]; [maak(f'b_{s}', lambda k: cbenen(k, s)) for s in ('spring', 'val', 'buk')]
    for w in 'pm':
        for i in range(25): m = i * 7.5 - 90; maak(f'r_{w}{i}_0', lambda k: cromp(k, m, w)); maak(f'r_{w}{i}_1', lambda k: cromp(k, m, w, 2, .4)); maak(f'r_{w}{i}_2', lambda k: cromp(k, m, w, 1)) # elke 7,5 graad een tekening
    for i, a in enumerate(((-7, -5, 1), (-1, -10, 1), (9, -3, 0))): maak(f'r_gooi{i}', lambda k: cromp(k, 'v', 'p', 3, arm=a))
    for i, q in enumerate((2, 6)): # messteek
        def steek(k): cromp(k, 'v', 'p', 4, arm=(4 + q, 3), kopx=q * .4); b = (3.6 + q, -16.6 - 8); k.pil((b[0] + 2, b[1], 9), (b[0] + 9, b[1] - 1, 9), 1.1, .4, IJZER); k.doos(b[0] + 1.6, b[1], 9, .6, 1.6, .8, GEWEER)
        maak(f'r_pik{i}', steek)
    maak('juich0', lambda k: (cbenen(k, 'sta'), cromp(k, 'v', 'x', arm=(4, -11)))); maak('juich1', lambda k: (cbenen(k, 'sta'), cromp(k, 'v', 'x', bob=-.6, arm=(5, -12))))
    for i, (d, y) in enumerate(((-25, -4), (-55, -8), (-75, -8), (-88, -5))):
        def val(k): k.duw(0, y - 16, 0, d).duw(0, 16, 0); cbenen(k, 'val'); cromp(k, 'v', 'x', arm=(-8, -7), oog='kruis'); k.pop().pop()
        maak(f'dood{i}', val)
    maak('dood4', lambda k: (k.duw(0, -5, 0, -90).duw(0, 14, 0), cbenen(k, 'val'), cromp(k, 'v', 'x', arm=(-3, -11), oog='kruis'), k.pop().pop())); return D
# ---------- level 1: Russische soldaten ----------
def sterretje(k, x, y, z, m): # rode ster met gouden rand
    for q, st, dz in ((m, GOUDR, 0), (m * .74, DROOD, .3 + m * .1)): k.samen(.1); [k.pil((x, y, z + dz), (x + math.sin(math.radians(a)) * q, y - math.cos(math.radians(a)) * q, z + dz), q * .34, .1, st) for a in range(0, 360, 72)]; k.apart()
def ruskop(k, x, y, d, helm='pan', bek=0, oog='boos', uniform=None):
    k.duw(x - .6, y + 2.6, 0, d, m=KM); k.pil((-.6, 3, 0), (-1.4, 8.6, 0), 3.4, 4.2, HUIDR if helm != 'baret' else MUTS)
    masker = helm == 'pan' and uniform is WITK; st = MUTS if masker else HUIDR
    k.samen(1.3).bol(-.2, 0, 0, 5, 5.6, 4.7, st).bol(2.5, 4, 0, 3, 2.5, 3.4, st).bol(4, -1.2, 0, 1.4, 1, 3, HUIDR).apart(); k.samen(.8).pil((4.4, -.6, 0), (5.6, 1.4, 0), .8, 1, st).apart()
    if not masker: k.samen(.8).bol(2.4, 5, 0, 3.3, 1.7, 3.5, STOPPEL).bol(-1.8, 3, 1.8, 1.6, 2.2, 2.8, STOPPEL).apart(); k.doos(5, 3.8 + bek * .4, 1.2, .8, .3 + bek * .5, 1.4, ZOOL, rond=.2); k.bol(-1.6, 1, 4.6, 1.2, 1.7, .7, HUIDR)
    else: k.samen(.4).bol(3.2, -.8, 1.4, 2.4, 1.4, 3.3, HUIDR).apart()
    if helm == 'pan':
        k.samen(1).bol(-.5, -3, 0, 6.6, 5.2, 6.3, HELM).bol(-2.4, -.6, 0, 4.6, 3, 6.1, HELM).apart(); k.samen(.5).buis((-.5, -1.9, 0), (-.2, -1, 0), 6.9, HELM).apart(); k.pil((-2, 0, 5.4), (2.6, 5.6, 3), .45, .45, SCHOEN); sterretje(k, 2.6, -4, 5.6, 2.1)
    if helm == 'baret': # bontmuts met oorkleppen
        k.samen(1.2).buis((-.8, -8.6, 0), (-.6, -3, 0), 5.6, BONT, 6).apart(); k.samen(1.4).bol(.2, -3.4, 0, 6.5, 2.4, 6.2, BONT).apart(); k.samen(1).bol(-2, .6, 3.2, 2.2, 4, 2.4, BONT).bol(-4.4, 0, 0, 2.4, 3.6, 4.6, BONT).apart(); sterretje(k, 4.4, -4, 4.6, 2.2)
    if helm == 'pet': # officierspet met rode band
        k.samen(.6).buis((-1.8, -8.6, 0), (-1, -5, 0), 8, HELM, 5.6, rond=1.2).apart(); k.buis((-.8, -5.2, 0), (-.5, -2.8, 0), 5.7, DROOD); k.doos(5.4, -2.3, 0, 3, .6, 3.8, ZOOL, 14); sterretje(k, 4.2, -6, 4.4, 2.1)
    if helm == 'bril': k.samen(1).bol(-.8, -1.8, 0, 6, 5.4, 5.6, SCHOEN).apart(); k.bol(3.2, -2.4, 3, 2.4, 1.9, 1.9, RUIT); k.pil((-3, 0, 5), (1, 5, 4), 1, .8, SCHOEN)
    k.stip(2.2, -1.2, ['zz'] if oog == 'kruis' else ['wwz', 'wwz'] if oog == 'bang' else ['zzzz', 'wzzw'], {'z': '#0a0606', 'w': '#c8bcb0'}, 6, 1); k.pop()
STOPPEL = Stof('#1c100c', '#382018', '#5c3c2c', '#805844', '#a47860'); HELM = Stof('#0c0e08', '#1a1e12', '#2c321e', '#444c2e', '#646e46', '#949c70', glans=.2, ruis=.1); BONT = Stof('#0c0a0a', '#1e1a18', '#38322e', '#585048', '#80766a', '#aca294', ruis=.5, schaal=(1, 1.4, 1))
def rusgeweer(k, x, y, z, d, soort='geweer'): rifle(k, x, y, z, d, 'ak' if soort == 'geweer' else soort)
def ruspak(k, a, uniform): pass
UI_ = [i for i, q in enumerate(F.vos.__defaults__) if q is F.GROEN][0]
_vos, _schild, _nest = F.vos, F.schild, M.nest
def soldaat(k, vA=(-4, 0, 0), vB=(4, 0, 0), heup=(0, -15), leun=0, hand=(9, -20), hand2=(13, -21), gun=0, wapen='geweer', kopd=0, bek=0, oog='boos', helm='pan', uniform=None, zw=0, extra=None):
    st = {None: RUS}.get(uniform, uniform); x, y = heup; r = math.radians(leun); sx, sy = x + math.sin(r) * 11.6, y - math.cos(r) * 11.6; cbeen(k, (x - .8, y), vA[:2], vA[2], -2.8, st, ZWLEER, False, False, 7)
    if hand2: armpje(k, (sx + 1, sy + 1), hand2, -3.6, 6.4, st, SCHOEN, z2=5 if gun is not None else -3.6, dik=1.9, kant=-1)
    k.duw(x, y, 0, leun); k.samen(1.6).pil((0, .6, 0), (0, -5, 0), 4.6, 4.5, st).bol(0, -10.4, 0, 5.3, 4, 5.7, st).apart(); k.samen(1).buis((-.4, 0, 0), (-.2, 2.6, 0), 4.6, st, 5.4, rond=.6).apart() # jas met pand
    if uniform is WITK: k.samen(1).doos(.4, -8.2, 0, 4.7, 4.6, 5, RUSV, rond=2).apart()
    k.buis((0, -.9, 0), (0, .7, 0), 4.9, SCHOEN); k.doos(4.4, 0, 2.4, .7, 1.1, 1.2, MESGEEL, rond=.2); k.pil((2.6, -13, 4), (-2.6, -.4, 4.9), .8, .8, SCHOEN) # koppel, gesp, schouderriem
    for q in (0, 1): k.doos(.9 + q * 2.6, .8, 4.8 - q * .6, 1.1, 1.8, 1, RUSV, rond=.3); k.doos(.9 + q * 2.6, -.4, 5.3 - q * .6, 1.2, .6, .7, SCHOEN, rond=.2)
    k.doos(2.4, -12.2, 4, 1.3, .8, .7, DROOD, 30, rond=.2); k.samen(1).doos(-6, -8, 0, 2.2, 4.2, 3.8, RUSV, rond=1).apart(); k.buis((-6, -13.4, -4), (-6, -13.4, 4), 1.7, st); [k.doos(-6, -10 + q * 3.8, 4, 2.3, .3, .3, SCHOEN, rond=.1) for q in (0, 1)]; k.bol(-3.4, 1.8, 4.6, 1.9, 2.3, 1, HELM); k.pop()
    cbeen(k, (x + .8, y), vB[:2], vB[2], 2.8, st, ZWLEER, False, uniform is WITK, 7); ruskop(k, sx + 1 + math.sin(r) * 5, sy - 6.4, leun * .5 + kopd, helm, bek, oog, uniform)
    if wapen and gun is not None and hand: rusgeweer(k, hand[0] + .8, hand[1] + (0 if wapen == 'geweer' else -2), 6.2, gun, wapen)
    if hand:
        e = armpje(k, (sx - .4, sy + 2), hand, 4.6, 6.4, st, ZWLEER, z2=7.4, dik=1.9, kant=-1); q = np.array(knie((sx - .4, sy + 2), hand, 6.4, 6.4, -1)[0]); a = np.array([sx - .4, sy + 2]); u = (q - a) / max(.1, np.linalg.norm(q - a)); k.buis((*(a + u * 2.2), 5), (*(a + u * 4), 5.3), 2.55, DROOD)
    if extra: extra(k, hand)
def granaat(k, h): k.bol(h[0], h[1] - 2, 8, 1.8, 2.3, 1.8, KEVLAR); k.doos(h[0], h[1] - 4.6, 8, .7, .8, .7, IJZER)
def russchild(k, h): k.samen(.8).doos(h[0] + 4, h[1] + 1, 9, 1.4, 16, 9, GEWEER, ry=-24, rond=1).apart(); k.doos(h[0] + 5.4, h[1] - 9, 12.6, .8, 2, 5.4, GLAS, ry=-24, rond=.4); [k.bol(h[0] + 6, h[1] + q, 13, .7, .7, .7, IJZER) for q in (-13, -4, 6, 14)]; k.doos(h[0] + 5.6, h[1] + 3, 12.6, .6, 2.2, 4.4, IJZER, ry=-24, rond=.3)
def rusruil():
    for m in (F, M): m.vossenkop = ruskop
    F.vos = soldaat; F.schild = russchild; F.granaat = granaat; F.vosgeweer = rusgeweer; F.GROEN = RUS; F.KHAKI = WITK; F.LEER = SCHOEN; M.KHAKI = ZAKJES
ZAKJES = Stof('#1c1a14', '#343024', '#524a38', '#746a50', '#9c9072', '#c4b898', ruis=.24, schaal=(2, 2, 2)); PANTS = Stof('#0e100c', '#1c2018', '#303628', '#48503a', '#687054', '#90987a', '#bcc0a4', ruis=.14, schaal=(6, 4, 6), glans=.14, vlek=('#0c0b0a', '#1a1816', '#2c2824', '#443e36', '#625a4e', '#887e6e', '#b0a694'), vs=(12, 8, 12), deel=.56); STAALD = Stof('#0a0b0d', '#17191d', '#282c32', '#3e444c', '#5c646c', '#868e94', '#b8bebe', ruis=.12, schaal=(4, 3, 4), glans=.2); RUBBER = Stof('#060607', '#101012', '#1c1c20', '#2c2c30', '#444448', '#68686c'); GOUDR = Stof('#2c1a04', '#5c3c08', '#946410', '#c8921c', '#ecbc3c', '#fce48c', glans=.2); DROOD = Stof('#1c0408', '#3c080c', '#680c10', '#981418', '#c02420', '#e05038', ruis=.08); STAM = Stof('#120c08', '#241810', '#3c2a1c', '#5a422c', '#7c6042', '#a08460', ruis=.3, schaal=(8, 1, 1)); RUIT = Stof('#0a1418', '#142830', '#24444e', '#3c6c74', '#6ca0a0', '#b4d8d0', glans=.4); MODDER = Stof('#0c0906', '#18120c', '#282016', '#3e3222', '#5a4a34', '#7c6a4e', ruis=.4, schaal=(2.4, 2.4, 2.4))
def schaal_(fn, m): return lambda k, *a, **q: (k.duw(m=m), fn(k, *a, **q), k.pop())
def russen():
    rusruil(); B = Klei.beeld
    class K(Klei):
        def __init__(s): super().__init__(); s.duw(m=HM)
        def beeld(s, w, h, ox, oy, **q): return super().beeld(w, h, ox, oy, **{**q, 'ss': 3})
    F.Klei = K; D = F.vossen(); F.Klei = Klei
    for n in [n for n in D if n[:-1] in ('ren', 'vlucht', 'schild')]: del D[n]
    def maak(n, fn, w=96, h=84, ox=48, oy=66): k = K(); fn(k); D[n] = (k.beeld(w, h, ox, oy), ox, oy)
    def gaat(f, soort, leun, **q): g = GANG[soort]; return lambda k: soldaat(k, gang(f + .5, soort), gang(f, soort), (C(f) * .4, g['heup'] + veer(f, soort)), leun, **q)
    for i in range(NG):
        f = i / NG; w = veer(f - .06, 'draf') * .9; maak(f'ren{i}', gaat(f, 'draf', 11, hand=(7.4 + S(f) * .7, -17.4 + w), hand2=(13.6 + S(f) * .7, -20 + w), gun=-10 + S(f * 2) * 2)); w = veer(f, 'ren')
        maak(f'vlucht{i}', gaat(f, 'ren', 16, hand=(4.4 - C(f) * 8, -21 - abs(C(f)) * 3 + w), hand2=(5.4 + C(f) * 8, -21 - abs(C(f)) * 3 + w), gun=None, wapen=None, oog='bang', bek=2.6)); w = veer(f - .06, 'stap')
        maak(f'schild{i}', gaat(f, 'stap', 7, hand=(8, -18.6 + w), hand2=(-2, -18), gun=None, wapen=None, uniform=WITK, extra=russchild)); w = veer(f - .06, 'draf')
        maak(f'buisloop{i}', gaat(f, 'draf', 8, hand=(4.6, -23 + w), hand2=(10.6, -23.4 + w), gun=-3, wapen='raket', helm='baret', uniform=WITK))
    return D
def loopwerk(k, x0, x1, z, f, r=11, n=7, dik=6): # rupsband met grote loopwielen, aandrijfwiel achter
    h = r + 3; L = x1 - x0 - 2 * h; om = 2 * L + 2 * math.pi * h; st = int(om / 5.6); k.doos((x0 + x1) / 2, -h, z, (x1 - x0) / 2 - 2, h - 2, dik - 2, RUBBER, rond=h - 3)
    for i in range(st):
        u = ((i + f) * om / st) % om
        if u < L: q = (x0 + h + u, -2 * h + 1.4 * math.sin(u / L * math.pi * 4), 0)
        elif u < L + math.pi * h: a = (u - L) / h; q = (x1 - h + math.sin(a) * h, -h - math.cos(a) * h, math.degrees(a))
        elif u < 2 * L + math.pi * h: q = (x1 - h - (u - L - math.pi * h), 0, 0)
        else: a = (u - 2 * L - math.pi * h) / h; q = (x0 + h - math.sin(a) * h, -h + math.cos(a) * h, math.degrees(a))
        k.doos(q[0], q[1], z, 2.1, 1.3, dik, STAALD if i % 3 else MODDER, q[2], rond=.4)
    if r > 8: [k.buis((x0 + h + (L * q), -2 * h + 4.4, z + dik - 1), (x0 + h + (L * q), -2 * h + 4.4, z + dik + .6), 2.6, STAALD) for q in (.18, .5, .82)]
    for i in range(n):
        x = x0 + h + 4 + (L - 8) * i / (n - 1); k.buis((x, -r - .6, z + dik - 3), (x, -r - .6, z + dik), r, RUBBER, rond=1); k.buis((x, -r - .6, z + dik - 1), (x, -r - .6, z + dik + .8), r * .74, PANTS); k.buis((x, -r - .6, z + dik), (x, -r - .6, z + dik + 1.8), r * .3, STAALD); [k.bol(x + math.cos(a + i + f * 1.2) * r * .5, -r - .6 + math.sin(a + i + f * 1.2) * r * .5, z + dik + .9, 1, 1, .6, STAALD) for a in np.linspace(0, 6.28, 7)[:-1]]
def blokjes(k, x0, x1, y, z, nx, ny, bx, by, d=0, weg=()): # reactieve pantserblokken
    for j in range(ny):
        for i in range(nx):
            if (i, j) in weg: continue
            x = x0 + (x1 - x0) * (i + .5) / nx; k.doos(x, y + j * (by * 2 + .8), z, bx, by, 2, PANTS, d, rond=.5); k.bol(x, y + j * (by * 2 + .8), z + 2, .8, .8, .5, STAALD)
def zwaretank(k, f=0, wip=0, stuk=0, terug=0): # eindbaas 1: zware gevechtstank met reactief pantser; kijkt naar rechts
    y = wip; H = PANTS; loopwerk(k, -98, 96, -22, f)
    k.samen(1).doos(-4, -34 + y, 0, 92, 7.4, 26, H, rond=1.4).doos(88, -29 + y, 0, 12, 8, 25, H, 30, rond=1.2).doos(-94, -33 + y, 0, 6, 8, 24, H, -10, rond=1).apart(); k.doos(0, -41.6 + y, 0, 100, 1.4, 30, H, rond=.6) # romp en spatborden
    [k.doos(-84 + i * 6, -43 + y, 6, 2.2, 1.2, 14, STAALD) for i in range(7)]; k.buis((-104, -44 + y, -16), (-104, -44 + y, 16), 7, H, rond=1); [k.buis((-104, -44 + y, q), (-104, -44 + y, q + 1.6), 7.6, STAALD) for q in (-10, 8, 14)]; k.buis((-92, -47 + y, 12), (-40, -47 + y, 16), 3, STAM) # motorrooster, vat, boomstam
    blokjes(k, 70, 104, -38 + y, 25, 4, 2, 3.8, 4, 28)
    # toren
    k.buis((6, -47 + y, 0), (6, -42 + y, 0), 34, STAALD); k.samen(3).bol(4, -54 + y, 0, 43, 12, 27, H).doos(-22, -56 + y, 0, 22, 8.4, 24, H, rond=2).apart(); k.samen(1).doos(36, -54 + y, 12, 14, 7.4, 10, H, 0, ry=26, rond=1.4).apart()
    blokjes(k, 14, 52, -59 + y, 23, 5, 2, 3.6, 4.4, 0, ((3, 1),) if stuk else ()); blokjes(k, -40, -6, -60 + y, 25, 4, 2, 4, 4.6, 0, ((1, 0), (2, 1)) if stuk else ()); [k.doos(16 + i * 8.4, -66 + y, 14 - i, 3.8, 2, 7, H, 6, rond=.5) for i in range(5)]
    k.samen(.8).buis((-8, -72 + y, 4), (-8, -65 + y, 4), 10, H).apart(); k.doos(-10, -74 + y, 4, 8, 1.4, 8, STAALD, -6, rond=.6); [k.doos(-14 + i * 4.4, -69 + y, 13.6, 1.5, 1.6, 1, RUIT) for i in range(4)] # koepel
    k.duw(2, -79 + y, 8, -4); k.doos(0, 0, 0, 9, 2.4, 2, STAALD, rond=.6); k.buis((8, -.6, 0), (32, -.6, 0), 1.1, STAALD); k.buis((9, -.6, 0), (17, -.6, 0), 1.8, STAALD); k.buis((31, -.6, 0), (34, -.6, 0), 1.7, STAALD); k.doos(-1, 4, 4, 3.4, 2.8, 2, KEVLAR, rond=.5); k.pil((-2, 2, 0), (-4, 8, 0), 1.4, 1.6, STAALD); k.pop() # luchtafweermitrailleur
    k.doos(30, -70 + y, 8, 5, 4.4, 5, H, rond=1); k.doos(35, -70 + y, 8, .6, 3, 3.4, GLOED if not stuk else RUBBER, rond=.4); [k.buis((38 + q * 1.4, -60 + y, 20 - q * 4), (47 + q * 1.4, -66 + y, 22 - q * 4), 2.2, STAALD) for q in range(3)] # nachtkijker en rookpotten
    k.pil((-38, -62 + y, -8), (-48, -108 + y, -8), .7, .4, STAALD); k.pil((-30, -62 + y, 8), (-34, -92 + y, 8), .7, .4, STAALD); k.doos(-50, -56 + y, 0, 8, 7, 20, KEVLAR, rond=2.4); [k.buis((-54, -62 + y + q * 5, 20), (-44, -62 + y + q * 5, 20), 1.2, STAALD) for q in range(3)]
    t = terug # kanon
    k.samen(1).doos(50, -55 + y, 0, 7, 6, 8, STAALD, rond=2).apart(); k.buis((52 - t, -55.6 + y, 0), (142 - t, -62 + y, 0), 3.8, H, 3.2); [k.buis((q - t, -55.6 - (q - 52) * .071 + y, 0), (q + 1.6 - t, -55.7 - (q - 52) * .071 + y, 0), 4.5, STAALD) for q in (62, 76, 112, 126)]; k.buis((90 - t, -58.3 + y, 0), (106 - t, -59.4 + y, 0), 5.8, H, rond=1.6); k.buis((139 - t, -61.8 + y, 0), (148 - t, -62.4 + y, 0), 4.8, STAALD, rond=.8); k.bol(148.6 - t, -62.4 + y, 0, .8, 2.6, 2.6, RUBBER)
    # zijschort, modder, nummers
    loopwerk(k, -98, 96, 22, f)
    for i in range(9):
        x = -84 + i * 21
        if stuk and i in (2, 5, 6): continue
        k.doos(x, -33 + y, 30, 10, 7.4 + (i % 3) * .6, 1.4, H, (i * 7) % 3 - 1, rond=.6); [k.bol(x + a, -38 + y, 31.6, .8, .8, .5, STAALD) for a in (-7, 7)]; k.doos(x, -26.4 + y, 30.6, 9.6, 1.4 + (i * 5 % 3) * .5, 1.2, MODDER, rond=.6)
    blokjes(k, 32, 96, -38 + y, 32, 6, 2, 4.6, 3.6, 0, ((0, 1), (4, 0)) if stuk else ((5, 1),)); k.pil((-70, -40 + y, 33), (-20, -37 + y, 33), 1, 1, STAALD); k.pil((-20, -37 + y, 33), (20, -40 + y, 33), 1, 1, STAALD)
    k.stip(-64, -36 + y, [q[::-1] for q in ('www   w w w', '  w  ww w w', 'www   w www', 'w     w   w', 'www   w   w')], {'w': '#c8a030'}, 32) # nummer in spiegelbeeld: de tank rijdt altijd naar links
    for m_, st in ((8.2, GOUDR), (6.8, DROOD)): k.samen(.3); [k.pil((-1, -54 + y, 26.6 + (m_ < 8) * .9), (-1 + math.sin(math.radians(a)) * m_, -54 + y - math.cos(math.radians(a)) * m_, 26.6 + (m_ < 8) * .9), 2.6 * m_ / 8, .3, st) for a in range(0, 360, 72)]; k.apart()
    k.samen(.8); [k.doos(-49 - q * 4.4, -101 + y + math.sin(q * .9 + f * 6.28) * 1.2, -8 + math.cos(q * .9 + f * 6.28) * 1.5, 2.5, 6.6, .5, DROOD, 3 * math.cos(q * .9 + f * 6.28), rond=.3) for q in range(6)]; k.apart(); k.samen(.2); [k.pil((-66, -102 + y, -5.4), (-66 + math.sin(math.radians(a)) * 2.6, -102 + y - math.cos(math.radians(a)) * 2.6, -5.4), .8, .2, GOUDR) for a in range(0, 360, 72)]; k.apart() # rood vaandel met gouden ster
    k.doos(-23, -56.6 + y, 27.4, 12, 1.1, .6, DROOD, rond=.2)
    [k.bol(a, b + y, c, 1.3, 1.3, .9, RUBBER) for a, b, c in ((-20, -34, 31), (4, -31, 31), (28, -49, 27), (-46, -36, 31), (60, -32, 31))] # inslagen
    if stuk: [(k.bol(a, b + y, c, 6, 4.4, 2.6, RUBBER), k.bol(a + 1, b + y, c + 1.4, 3.6, 2.6, 2, GLOED)) for a, b, c in ((-41, -33, 27), (24, -56, 26), (-30, -52, 26))]; [k.pil((a, b + y, 30), (a + 8, b + 6 + y, 31), 1.6, .5, RUBBER) for a, b in ((-60, -40), (12, -62), (50, -38))]
def kleinetank(k, f=0, wip=0): # lichte tank voor onderweg
    y = wip; k.duw(m=.92); loopwerk(k, -36, 34, -9, f, 6.4, 5, 4); k.samen(1).doos(-2, -19 + y, 0, 33, 4.4, 11, PANTS, rond=1).doos(28, -16.4 + y, 0, 8, 4, 10, PANTS, 30, rond=1).apart(); k.doos(-2, -23 + y, 0, 36, .9, 13, PANTS); k.samen(2).bol(-2, -28 + y, 0, 16, 6.4, 11, PANTS).doos(-10, -28 + y, 0, 9, 4.6, 9, PANTS, rond=1.4).apart(); blokjes(k, 0, 14, -29 + y, 9.4, 3, 1, 2, 2.6); k.buis((-6, -36 + y, 0), (-6, -32 + y, 0), 5, PANTS); k.doos(2, -37 + y, 2, 4, 1, 1, STAALD); k.buis((5, -37.4 + y, 2), (13, -37.4 + y, 2), .7, STAALD)
    k.buis((12, -28 + y, 0), (43, -30 + y, 0), 2, PANTS, 1.7); k.buis((25, -28.8 + y, 0), (31, -29.2 + y, 0), 2.8, PANTS); k.buis((41, -29.9 + y, 0), (45, -30.2 + y, 0), 2.5, STAALD); k.buis((-37, -24 + y, -6), (-37, -24 + y, 8), 3.4, PANTS); loopwerk(k, -36, 34, 9, f, 6.4, 5, 4); [k.doos(-28 + i * 12, -19 + y, 13.6, 5.6, 3.6, .9, PANTS, rond=.4) for i in range(5)]; sterretje(k, -8, -28 + y, 9.6, 4.4); k.pop()
def robot(k, f=0, sprong=False): # springladingrobot op rupsbanden
    k.duw(0, -3 if sprong else 0, 0, -12 if sprong else 0); loopwerk(k, -15, 15, -6, f * 2, 3.6, 4, 3); k.samen(1).doos(0, -10, 0, 12, 4, 7, PANTS, rond=1).apart(); k.doos(-2, -15, 0, 6, 2.4, 4.4, KEVLAR, rond=.6); k.buis((-6, -14, 3), (-9, -23, 3), .4, STAALD); k.bol(9, -12, 5, 1.8, 1.6, 1.6, GLOED); [k.doos(q, -15, 4.6, .7, 2.6, .4, DROOD) for q in (-5, 1)]; loopwerk(k, -15, 15, 6, f * 2, 3.6, 4, 3); k.pop()
def quad(k, f=0): # drone met een granaat eronder
    k.samen(1).doos(0, 0, 0, 6, 2, 4, GEWEER, rond=1).apart(); k.doos(6, .8, 2, 1.4, 1.4, 1.4, RUBBER); k.bol(7.4, .8, 3, .9, .9, .9, GLOED); b = abs(math.cos(f * math.pi * 2))
    for x, z in ((-12, 5), (12, 5), (-9, -5), (9, -5)): k.pil((x * .2, -1, z * .3), (x, -2, z), .8, .7, GEWEER); k.buis((x, -4.6, z), (x, -1, z), 1.2, STAALD); k.doos(x, -5, z, 2 + 6 * b, .5, 1.2, STAAL); k.doos(x, -5, z, 2 + 6 * (1 - b), .4, 1.2, STAALD)
    k.buis((-1, 2, 0), (-1, 7, 0), 1.7, KEVLAR, 1.2); [k.pil((q, 1, 3), (q * 1.3, 6, 4), .5, .5, STAALD) for q in (-4, 4)]
def rusnest(k, f=0, hoek=0): # mitrailleurpost
    k.duw(-7, -20 + f, 0, m=HM); ruskop(k, 0, 0, hoek * .3, 'pan'); k.pop(); k.samen(1).pil((-9, -17, 0), (-10, -6, 0), 5.4, 5, RUSV).apart(); k.duw(2, -19 + f, 3, hoek); rifle(k, 0, 1, 0, 0, 'mg'); k.pop(); k.pil((5, -17, 3), (5, -8, 3), 1, 1, GEWEER)
    for j, n in enumerate((4, 3, 3)): [k.bol(-14 + i * 9 + (j % 2) * 4.5, -4 - j * 4.8, 8, 5.4, 2.9, 5, ZAKJES, (i * 37 + j * 11) % 9 - 4) for i in range(n)]
def rusvoertuigen(): rusruil(); M.tank = kleinetank; M.rat = robot; M.kraai = quad; M.nest = rusnest; M.TREK = PANTS; M.MESGEEL = STAALD; return M.voertuigen()
def rusbaas():
    D = {}
    for s in (0, 1):
        for t in (0, 1):
            for i in range(4): k = Klei(); k.duw(m=1.22); zwaretank(k, i / 4, (i % 2) * -.6, s, t * 9); k.pop(); D[f'tank{"k" * s}{t}_{i}'] = (k.beeld(350, 160, 145, 145, diep=140), 145, 145)
    return D
# ---------- gevangen kameraden ----------
GEV = {'g1': (KEVLAR, BAARD, 0), 'g2': (RUSV, MUTS, 1), 'g3': (STOFG, BARETD, 2), 'g4': (SCHOEN, GRIJS, 0), 'g5': (VEST, BAARD, 1)}
def kameraad(k, wie, vA=(-3.4, 0, 0), vB=(3.4, 0, 0), heup=(0, -15), leun=0, h1=(6, -18), h2=(5, -18), kd=0, touw=False):
    tr, haar, srt = GEV[wie]; x, y = heup; r = math.radians(leun); sx, sy = x + math.sin(r) * 11.4, y - math.cos(r) * 11.4; mouw = tr if srt != 1 else HUIDR
    armpje(k, (sx - .4, sy + 1), h2, -4, 6.3, mouw, HUIDR, dik=1.8); cbeen(k, (x - .8, y), vA[:2], vA[2], -2.8, BROEK, SCHOEN, False, False, 7); cbeen(k, (x + .8, y), vB[:2], vB[2], 2.8, BROEK, SCHOEN, False, True, 7); k.samen(2).pil((x, y - .4, 0), (sx, sy + 1, 0), 4, 4.8, tr).apart(); k.pil((x, y, 0), (x, y - 1, 0), 4.5, 4.5, SCHOEN)
    if touw: [k.ring(x + (sx - x) * q, y - 3 - q * 7, 0, 5.4, .8, ZAKJES, rx=80) for q in (.1, .5)]
    k.duw(sx + 1 + math.sin(r) * 4, sy - 5, 0, leun * .5 + kd, m=KM); k.pil((-.8, 3, 0), (-1, 8, 0), 3.2, 3.4, HUIDR); k.samen(1.4).bol(0, 0, 0, 5, 5.8, 4.7, HUIDR).bol(4.8, 1, 0, 1.6, 1.4, 1.3, HUIDR).apart(); k.samen(1.2).bol(-1.6, -3, 0, 5.2, 3.8, 5.2, haar).bol(-3.4, .6, 0, 2.6, 4, 4.6, haar).apart(); k.samen(1).bol(2, 4.6, 0, 3.4, 2.4, 3.6, haar).apart() if srt == 0 else None; k.buis((-.4, -2.4, 0), (-.2, -.8, 0), 5.3, ZEIL) if srt == 2 else None; k.stip(2.2, -1.2, ['zzz', 'wzw'], {'z': '#0c0808', 'w': '#c8bcb0'}, 5, 1); k.pop(); armpje(k, (sx - .6, sy + 2), h1, 4.4, 6.3, mouw, HUIDR, dik=1.8)
def kameraden():
    D = {}
    def maak(n, fn, w=76, h=84, ox=38, oy=70): k = Klei(); k.duw(m=HM); fn(k); D[n] = (k.beeld(w, h, ox, oy, ss=3), ox, oy)
    for q in GEV:
        for i in range(2): maak(f'{q}_vast{i}', lambda k: kameraad(k, q, (3, 0, 0), (9, 0, 0), (-1, -5), 4 + i * 5, (-5, -9), (-5, -9), kd=i * 12, touw=True))
        maak(f'{q}_vrij0', lambda k: kameraad(k, q, h1=(8, -31), h2=(-6, -14), kd=-6)); maak(f'{q}_vrij1', lambda k: kameraad(k, q, h1=(6, -34), h2=(-6, -14), kd=-8)); maak(f'{q}_groet', lambda k: kameraad(k, q, h1=(5, -30), h2=(-3, -14)))
        for i in range(NG): f = i / NG; w = veer(f); maak(f'{q}_ren{i}', lambda k: kameraad(k, q, gang(f + .5), gang(f), (C(f) * .4, GANG['ren']['heup'] + w), 13, (4 - C(f) * 7.6, -20.6 - abs(C(f)) * 2.4 + w), (4.6 + C(f) * 7.6, -20.6 - abs(C(f)) * 2.4 + w)))
    return D

# ---------- voor de decors ----------
LEGER = PANTS; LEGERD = KEVLAR; GOUD = GOUDR; KRLROOD = DROOD
def ster_(k, x, y, z, r, st=None, d=0): sterretje(k, x, y, z, r)
def ui(k, x, y, z, r, st1, st2): # uienkoepel met strepen
    S_ = Stof(*['#%02x%02x%02x' % tuple(int(v) for v in c) for c in st1.kl], glans=.3, vlek=['#%02x%02x%02x' % tuple(int(v) for v in c) for c in st2.kl], patroon=lambda a, b, c, q: (q + .2 * np.abs(np.sin(np.arctan2(c, a) * 4 + b * .16)) - .1, np.sin(np.arctan2(c, a) * 4 + b * .16) > 0)); k.duw(x, y, z); k.samen(r * .3).bol(0, -r * .8, 0, r, r * .86, r, S_).pil((0, -r * 1.3, 0), (0, -r * 2.3, 0), r * .5, r * .08, S_).apart(); k.buis((0, -r * .2, 0), (0, r * .1, 0), r * .8, GOUD); k.buis((0, -r * 2.3, 0), (0, -r * 2.9, 0), r * .06 + .4, GOUD); ster_(k, 0, -r * 3.1, 1, r * .42, GOUD); k.pop()
