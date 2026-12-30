# De decors van Kommando Kip: per missie een lucht, twee lagen verte die zijwaarts aansluiten, en de voorgrond met alle gebouwen.
import json, subprocess, sys
from meer import *
from leger import *
KAART = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import { MISSIES as M } from './src/game/kommandokaart.js'; console.log(JSON.stringify(M))"], capture_output=True, text=True, check=True).stdout)
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16; H, BOVEN = 264, 40 # y = 0 van het spel ligt op rij 40
def trap(v, cols, d=.6): h, w = v.shape; b = np.tile(B, (h // 4 + 1, w // 4 + 1))[:h, :w]; c = np.array([hx(q) for q in cols]); return c[np.clip(np.floor(np.clip(v, 0, 1) * (len(cols) - 1) + b * d + .5 - d / 2), 0, len(cols) - 1).astype(int)]
def ruis(w, h, sx, sy, z, lagen=3, rond=False):
    uit = np.zeros((h, w)); tot = 0
    for o in range(lagen):
        r = np.random.default_rng(z + o); fx, fy = sx / 2 ** o, sy / 2 ** o; n = max(1, round(w / fx)); fx = w / n if rond else fx; g = r.random((int(h / fy) + 3, int(w / fx) + 3)); x, y = np.arange(w) / fx, np.arange(h) / fy; i, j = x.astype(int), y.astype(int); f, e = x - i, (y - j)[:, None]; f = f * f * (3 - 2 * f); e = e * e * (3 - 2 * e); i2 = (i + 1) % n if rond else i + 1
        uit += .5 ** o * ((g[np.ix_(j, i)] * (1 - f) + g[np.ix_(j, i2)] * f) * (1 - e) + (g[np.ix_(j + 1, i)] * (1 - f) + g[np.ix_(j + 1, i2)] * f) * e); tot += .5 ** o
    return uit / tot
def op(C, A, x, y, haze=None, k=0., rond=False): # beeld A op doek C; haze = kleur van de verte
    h, w = A.shape[:2]; x, y = int(x), int(y)
    for dx in ((0, C.shape[1], -C.shape[1]) if rond else (0,)):
        a0, a1, b0, b1 = max(0, x + dx), min(C.shape[1], x + dx + w), max(0, y), min(C.shape[0], y + h)
        if a1 <= a0 or b1 <= b0: continue
        S_ = A[b0 - y:b1 - y, a0 - x - dx:a1 - x - dx]; m = S_[..., 3] > 0; c = S_[..., :3]; c = c * (1 - k) + hx(haze) * k if haze else c; C[b0:b1, a0:a1][m] = np.dstack([c, S_[..., 3]])[m]
# ---------- stoffen met een patroon ----------
baksteen = lambda a, b, c, y: (y - .26 * ((np.mod(b, 5) < 1) | (np.mod(a + c + np.floor(b / 5) * 4, 8) < 1)) + .1 * (hsv(a, b) - .5), None)
def hsv(a, b): return (np.sin(np.floor(a / 8) * 12.9898 + np.floor(b / 5) * 78.233) * 43758.5) % 1
planken = lambda n: (lambda a, b, c, y: (y - .34 * (np.mod(a + 500, n) < 1) + .22 * ((np.sin(np.floor((a + 500) / n) * 91.7) * 999) % 1 - .5) + .1 * np.sin(b * .9 + np.floor((a + 500) / n) * 4), None))
liggend = lambda n: (lambda a, b, c, y: (y - .34 * (np.mod(b + 500, n) < 1) + .22 * ((np.sin(np.floor((b + 500) / n) * 91.7) * 999) % 1 - .5) + .1 * np.sin(a * .5 + np.floor((b + 500) / n) * 4), None))
pannen = lambda a, b, c, y: (y - .3 * (np.mod(b, 5) < 1.2) + .16 * np.sin(a * 1.57 + np.floor(b / 5) * 0), None)
blokken = lambda a, b, c, y: (y - .34 * ((np.mod(b, 12) < 1.2) | (np.mod(a + c * .5 + np.floor(b / 12) * 9, 18) < 1.2)) + .12 * ((np.mod(b, 12) < 2.6) & (np.mod(b, 12) >= 1.2)) + .16 * (((np.sin(np.floor((a + np.floor(b / 12) * 9) / 18) * 12.98 + np.floor(b / 12) * 78.2) * 43758.5) % 1) - .5), None)
STEEN = Stof('#401410', '#64201a', '#8c3424', '#b04c34', '#d07450', '#eca880', patroon=baksteen); DAK = Stof('#38100c', '#641c10', '#983018', '#c84c20', '#ec7c38', '#ffb870', patroon=pannen); PLANK = Stof('#1c100c', '#38200f', '#5c3818', '#845424', '#ac7a3c', '#d4a860', '#f0d090', patroon=planken(6)); LIG = Stof('#1c100c', '#38200f', '#5c3818', '#845424', '#ac7a3c', '#d4a860', '#f0d090', patroon=liggend(5)); ZWPL = Stof('#08080c', '#14141c', '#22222e', '#343442', '#4c4c5c', '#6c6c7c', patroon=planken(6)); BLAD = Stof('#0c2014', '#143418', '#24541c', '#3c7c24', '#64a430', '#9ccc48', '#d8f07c', ruis=.42, schaal=(2.6, 2, 2.6)); BLOK = Stof('#1c1824', '#302a38', '#4c4450', '#6c626c', '#90868a', '#bcb2ac', patroon=blokken); BETON = Stof('#1c1a20', '#34323a', '#54525a', '#7a787c', '#a2a09c', '#cccabc', ruis=.2, schaal=(5, 4, 5)); RSTAAL = Stof('#1c1014', '#3c1e1c', '#643024', '#8c4830', '#b06c48', '#d49c70', ruis=.3, schaal=(3, 5, 3)); RAAM = Stof('#10203c', '#1c3c5c', '#3c6c90', '#7cb0c8', '#d0f0f4', glans=.4); WITH = Stof('#6c6470', '#a09a9c', '#d0ccc4', '#f4f0e4', '#ffffff')
def raam(k, x, y, z, b=7, h=9, licht=False): k.doos(x, y, z, b, h, 1, WITH, rond=.3); k.doos(x, y, z + .8, b - 1.6, h - 1.6, .8, LAMP if licht else RAAM, rond=.2); k.doos(x, y, z + 1.6, .7, h, .6, WITH); k.doos(x, y - 1, z + 1.6, b, .7, .6, WITH)
def deur(k, x, y, z, b=9, h=17, st=None): k.doos(x, y - h, z, b, h, 1, WITH, rond=.3); k.doos(x, y - h + 1, z + .8, b - 2, h - 1.4, .8, st or TREK, rond=.2); k.bol(x + b - 4, y - h, z + 2, 1, 1, 1, MESGEEL)
def boom(k, z=1, s=1., st=BLAD, zaad=1):
    r = np.random.default_rng(zaad); k.samen(3).pil((0, 0, 0), (1, -40 * s, 0), 7 * s, 4.6 * s, HOUT).pil((1, -34 * s, 0), (-14 * s, -58 * s, 2), 4 * s, 2 * s, HOUT).pil((1, -36 * s, 0), (15 * s, -60 * s, 2), 4 * s, 2 * s, HOUT).pil((-2, -1, 2), (-11 * s, 1, 4), 4 * s, 2, HOUT).pil((2, -1, 2), (12 * s, 1, 4), 4 * s, 2, HOUT).apart()
    for i in range(26): a = r.uniform(0, 6.283); d = r.uniform(0, 1) ** .6; q = r.uniform(9, 15) * s; k.bol(math.cos(a) * d * 34 * s, -76 * s + math.sin(a) * d * 24 * s, r.uniform(-14, 16) * s, q * 1.15, q * .86, q, st)
def dodeboom(k, zaad=1, s=1., st=None):
    st = st or Stof('#141414', '#282820', '#40402c', '#60603c', '#88865a', '#b0ac80', ruis=.35, schaal=(1.6, 8, 1.6)); r = np.random.default_rng(zaad)
    def tak(x, y, a, l, d, n):
        x1, y1 = x + math.cos(a) * l, y + math.sin(a) * l; k.pil((x, y, d), (x1, y1, d), d, d * .66, st)
        if n: [tak(x1, y1, a + q + r.uniform(-.2, .2), l * r.uniform(.6, .8), d * .62, n - 1) for q in (-.55, .5)]
    k.samen(4); tak(0, 2, -1.57 + r.uniform(-.1, .1), 62 * s, 10 * s, 4); [k.pil((q * 3, -4, 6), (q * 18 * s, 3, 8), 5 * s, 2, st) for q in (-1, .4, 1)]; k.apart()
    MOS = Stof('#1c2c14', '#30481c', '#4c6c28', '#749438', '#a8c058', ruis=.4); [k.pil((x, -r.uniform(70, 110) * s, 12), (x + r.uniform(-2, 2), -r.uniform(30, 62) * s, 12), 1.6, .6, MOS) for x in r.uniform(-32, 32, 9) * s]
def boerderij(k, b, top, soort=1): # het platform is de dakrand; b breed, top = hoogte boven de grond
    k.duw(b / 2, 0, -20); k.doos(0, -top / 2, 0, b / 2 - 6, top / 2, 18, STEEN, rond=.4); k.doos(0, -3, .8, b / 2 - 5, 3, 18, BETON); k.doos(0, -top - 20, -2, b / 2 - 4, 22, 3, DAK, rx=28, rond=.6); k.doos(0, -top + 1, 16, b / 2, 2, 5, HOUT, rond=.6); [k.doos(x, -top - 44, -6, 5, 12, 5, STEEN) for x in (-b / 3, b / 3.4)]
    n = int(b / 40)
    for i in range(n):
        x = -b / 2 + 26 + i * (b - 52) / max(1, n - 1)
        if i == n // 2: deur(k, x, 0, 18.4, st=TREK if soort == 1 else BLAUW)
        else: raam(k, x, -24, 18.4); k.doos(x - 11, -24, 18.6, 3, 9, .7, TREK if soort == 1 else BLAUW); k.doos(x + 11, -24, 18.6, 3, 9, .7, TREK if soort == 1 else BLAUW)
    if soort == 1: raam(k, 0, -top - 20, 8, 9, 8)
    k.pop()
def schuur(k, b, top): k.duw(b / 2, 0, -20); k.doos(0, -top / 2, 0, b / 2 - 5, top / 2, 18, ZWPL, rond=.4); k.doos(0, -top - 9, -3, b / 2, 14, 3, RSTAAL, rx=40, rond=.6); k.doos(0, -top + 1, 17, b / 2, 2, 5, STAAL, rond=.6); [k.doos(x, -21, 18.6, 17, 19, 1, HOUT, rond=.4) for x in (-19, 19)]; [k.doos(x, -21, 19.8, 1.6, 25, .6, LEER, d) for x, d in ((-19, 41), (19, -41))]; raam(k, b / 2 - 28, -28, 18.6, 9, 8, True); raam(k, -b / 2 + 28, -28, 18.6, 9, 8, True); k.pop()
def steiger(k, b, top, onder=0): # houten stellage met touw
    n = max(2, round(b / 46)); [k.pil((6 + i * (b - 12) / (n - 1), onder, z), (6 + i * (b - 12) / (n - 1) + (i % 2) * 1.5, -top - (12 if z < 0 and i in (0, n - 1) else 0), z), 3.4, 2.8, HOUT) for i in range(n) for z in (-12, 5)]
    for i in range(n - 1): x0, x1 = 6 + i * (b - 12) / (n - 1), 6 + (i + 1) * (b - 12) / (n - 1); k.pil((x0, -6, 1), (x1, -top + 8, 1), 2, 1.8, HOUT); k.pil((x1, -10, -2), (x0, -top + 10, -2), 1.8, 1.6, HOUT); [k.ring(x0, -top + 7 + q * 2.4, 5, 3.6, 1, GEEL, rx=78) for q in range(3)]
    m = int(b / 9); [k.doos(4.5 + i * b / m, -top + 2.6 + (i % 3 == 1) * .7, -3, b / m / 2 - .2, 2.6, 13, HOUT, rond=.8) for i in range(m)]; k.buis((-2, -top + 7, 8), (b + 2, -top + 7, 8), 2.2, HOUT)
def hutje(k, b, top, onder=0):
    steiger(k, b, top, onder); k.duw(b / 2, -top, -24); k.doos(0, -20, 0, b / 2 - 16, 20, 10, PLANK, rond=.6); RI = Stof('#2c1c10', '#543818', '#846028', '#b08c40', '#d8b868', '#f4e0a0', ruis=.5, schaal=(1.3, 8, 1.3)); [k.pil((x, -52, 4), (x + (x) * .32, -34, 14), 5, 3.4, RI) for x in np.arange(-b / 2 + 14, b / 2 - 10, 6)]; k.buis((-b / 2 + 12, -52, 4), (b / 2 - 12, -52, 4), 5, RI); deur(k, 0, 0, 10.4, 9, 14, ZWART); k.pop()
def stalen(k, b, top):
    n = max(2, round(b / 60)); [k.doos(6 + i * (b - 12) / (n - 1), -top / 2, z, 2.6, top / 2, 2.6, RSTAAL) for i in range(n) for z in (-12, 6)]
    for i in range(n - 1): x0, x1 = 6 + i * (b - 12) / (n - 1), 6 + (i + 1) * (b - 12) / (n - 1); k.pil((x0, 0, 0), (x1, -top + 6, 0), 1.5, 1.5, STAAL); k.pil((x1, 0, -3), (x0, -top + 6, -3), 1.5, 1.5, STAAL)
    k.doos(b / 2, -top + 3, -3, b / 2, 3, 14, STAAL, rond=.6); [k.doos(6 + i * 12, -top + 3, 11.4, 5, 1.8, .6, MESGEEL if i % 2 else DONKER, rond=.2) for i in range(int(b / 12))]; [k.buis((x, -top, -14), (x, -top - 14, -14), 1, STAAL) for x in np.linspace(4, b - 4, 6)]; k.buis((4, -top - 14, -14), (b - 4, -top - 14, -14), 1, STAAL); k.bol(b / 2, -top + 9, 4, 4, 2.4, 4, LAMP)
def bunker(k, b, top): k.samen(2).doos(b / 2, -top / 2 + 1, -16, b / 2 - 2, top / 2, 14, BETON, rond=3).doos(b / 2, -top + 3, -14, b / 2 + 2, 3.4, 18, BETON, rond=1.6).apart(); k.doos(b * .32, -top + 18, -1.6, 17, 4, 1.4, ZWART); k.doos(b * .74, -15, -1.6, 9, 15, 1.4, RSTAAL); k.doos(b * .74, -15, -.4, 9.6, 1, 1, STAAL); k.bol(b * .74, -34, 0, 3, 2, 2, GLOED); [k.bol(b * .12 + i * 10, -4, 2, 6.4, 4, 5, KHAKI, i * 7 % 11) for i in range(int(b * .5 / 10))]; [k.bol(b * .14 + i * 10, -10, 1, 6.4, 4, 5, KHAKI, i * 5 % 9) for i in range(int(b * .4 / 10))]
def wrak(k): wiel(k, 12, -10, -4, 13, 20, velg=RSTAAL); k.duw(-2, -12, 0, -16); k.samen(2).doos(0, -6, 0, 22, 7, 9, RSTAAL, rond=2).doos(-14, -18, 0, 9, 9, 8, RSTAAL, rond=2).apart(); k.doos(-14, -19, 8, 6, 5, 1, ZWART); k.pop(); wiel(k, -18, -7, 9, 8, 0, velg=RSTAAL, dik=2.4)
def hek(k): [k.pil((x, 2, 0), (x + x % 3 - 1, -24, 0), 2.6, 2.2, HOUT) for x in (-32, -11, 11, 32)]; [k.duw(0, y, 3, d).buis((-38, 0, 0), (38, 0, 0), 2, HOUT).pop() for y, d in ((-19, 1), (-10, -2))]
def hooi(k): S_ = Stof('#4c2c0c', '#845414', '#bc8424', '#e4b440', '#fce080', '#fff8c0', ruis=.5, schaal=(1.2, 3, 1.2)); k.samen(5).bol(0, -8, 0, 32, 16, 14, S_).bol(-4, -22, 0, 21, 15, 12, S_).bol(0, -33, 0, 10, 8, 8, S_).apart(); k.pil((20, 0, 14), (9, -46, 12), 1.2, 1, HOUT); [k.pil((9 + q, -45, 12), (6.6 + q, -55, 12), .8, .5, STAAL) for q in (-3, 0, 3)]
def bord(k): k.buis((0, 0, 0), (0, -30, 0), 2, HOUT); k.doos(0, -34, 2, 26, 9, 1.4, BLAUW, -2, rond=.8); k.doos(0, -34, 1.4, 27.4, 10.4, 1.2, WITH, -2, rond=.8)
def kar(k, b, top): wiel(k, 20, -13, 8, 15, 10, HOUT, HOUT, 2, 1); wiel(k, b - 18, -13, 8, 15, 40, HOUT, HOUT, 2, 1); k.doos(b / 2, -24, -4, b / 2 - 2, 4, 12, LIG); [k.doos(b / 2, y, 6, b / 2, 3, 1.4, HOUT) for y in (-31, -39)]; [k.pil((x, -22, 8), (x, -top, 8), 1.8, 1.6, HOUT) for x in np.linspace(4, b - 4, 5)]; S_ = Stof('#4c2c0c', '#845414', '#bc8424', '#e4b440', '#fce080', ruis=.5, schaal=(1.2, 3, 1.2)); k.doos(b / 2, -top + 6, -4, b / 2 - 3, 7, 10, S_, rond=4)
def kerk(k): # de losstaande toren en de kerk van Ezinge
    k.duw(0, 0, -26); k.doos(70, -34, 0, 62, 34, 18, STEEN, rond=.4); k.doos(70, -78, -4, 66, 24, 3, DAK, rx=30); [(k.doos(x, -34, 18.4, 7, 17, .8, WITH, rond=5), k.doos(x, -34, 19, 5.4, 15, .8, RAAM, rond=4)) for x in (28, 56, 84, 112)]
    k.doos(-24, -62, 4, 22, 62, 20, STEEN, rond=.4); [k.doos(-24, y, 5, 23.4, 1.6, 21, BETON) for y in (-40, -84, -122)]; k.duw(-24, -124, 4); [k.duw(0, -14, 0, 0).doos(0, 0, 0, 24, 17, 3, DAK, rx=38).pop()]; k.doos(0, -30, 0, 14, 3, 3, DAK); k.pil((0, -30, 0), (0, -46, 0), 1, .6, STAAL); k.bol(0, -46, 0, 5, 1.6, 1, MESGEEL); k.pop(); k.buis((-24, -104, 22), (-24, -104, 25), 10, WITH); k.buis((-24, -104, 24), (-24, -104, 26), 8, ZWART); k.doos(-24, -107, 27, .8, 4, .5, MESGEEL); k.doos(-21, -103, 27, 3.4, .8, .5, MESGEEL); [k.doos(-24 + x, -62, 24, 4, 8, 1, ZWART, rond=3) for x in (-8, 8)]; deur(k, -24, 0, 24.4, 10, 15, BLAUW); k.pop()
def windmolen(k): k.duw(0, 0, -30); k.buis((0, -26, 0), (0, 0, 0), 23, STEEN, 26); k.buis((0, -84, 0), (0, -26, 0), 13, RIET, 21); k.buis((0, -30, 0), (0, -27, 0), 29, HOUT); k.samen(2).bol(0, -88, 0, 16, 10, 14, TREK).apart(); k.duw(0, -86, 22, 24); [(k.duw(0, 0, 0, i * 90), k.buis((0, 0, 0), (0, -58, 0), 1.5, HOUT), k.doos(5, -34, 0, 4.4, 22, .6, ZEIL if i % 2 else HOUT, rond=.3), k.pop()) for i in range(4)]; k.bol(0, 0, 0, 4, 4, 4, ROOD); k.pop(); deur(k, 0, 0, 25, 8, 14); k.pop()
def toren(k): k.doos(0, -80, -20, 26, 80, 16, BLOK, rond=.5); [k.doos(x, -166, -20, 6, 8, 17, BLOK) for x in (-22, 0, 22)]; k.doos(0, -156, -18, 30, 5, 19, BLOK); k.doos(0, -120, -3.4, 5, 10, 1, LAMP, rond=2); k.doos(0, -76, -3.4, 5, 10, 1, LAMP, rond=2); k.doos(12, -128, 1, 9, 22, .6, ROOD); k.stip(6, -134, ['o  o', 'oooo', ' oo '], {'o': '#ffd858'}, 3)
def poort(k): k.doos(60, -90, -24, 78, 90, 14, BLOK, rond=.5); [k.doos(x, -186, -24, 9, 9, 15, BLOK) for x in range(-10, 140, 28)]; k.doos(60, -46, -9.6, 34, 46, 1, ZWART, rond=20); [k.buis((x, -88, -8), (x, 0, -8), 1.6, STAAL) for x in range(30, 96, 10)]; [k.buis((26, y, -7.4), (94, y, -7.4), 1.3, STAAL) for y in (-70, -46, -22)]; k.samen(1).pil((60, -122, -8), (60, -108, -4), 12, 4, VOS).apart(); [k.pil((60 + q * 7, -128, -8), (60 + q * 13, -146, -8), 5, 1, VOS) for q in (-1, 1)]; [k.bol(60 + q * 5, -121, 3, 2.4, 1.6, 1.6, GLOED, q * 20) for q in (-1, 1)]; [k.bol(x, -98, -6, 5, 5, 4, GLOED) for x in (4, 116)]
def boot(k): L = LIG; k.samen(3).doos(0, -6, 4, 34, 7, 9, L, rond=5).pil((30, -9, 4), (46, -17, 4), 7, 2, L).pil((-30, -9, 4), (-42, -15, 4), 7, 3, L).apart(); k.buis((-4, -8, 2), (0, -66, 2), 1.6, HOUT); k.doos(9, -44, 1, 10, 13, .8, ZEIL, 8)
# ---------- winterdecor van level 1 ----------
SNEEUW = Stof('#5c70a4', '#8098c4', '#a8c0e0', '#d0e4f4', '#f0f8fc', '#ffffff', ruis=.1, schaal=(5, 3, 5)); DEN = Stof('#081c1c', '#103028', '#1c4834', '#30643c', '#548848', '#88b060', ruis=.4, schaal=(2.4, 2, 2.4)); KREM = Stof('#380c14', '#5c141c', '#882024', '#b03830', '#d46048', '#f09c78', patroon=baksteen); BALK = Stof('#1c100c', '#38200f', '#5c3818', '#845424', '#ac7a3c', '#d4a860', patroon=liggend(6)); PLAAT = Stof('#24222c', '#403e48', '#5e5c64', '#807e80', '#a6a49c', '#ccc8b8', ruis=.12, schaal=(6, 5, 6), patroon=lambda a, b, c, y: (y - .24 * ((np.mod(a + 300, 30) < 1) | (np.mod(b + 300, 34) < 1)), None))
def kap(A, zaad=1, dik=3.4, st=('#a8c0e0', '#d0e4f4', '#f0f8fc', '#ffffff'), nis=10): # sneeuw op alles wat naar boven wijst en waar boven niets staat
    m = A[..., 3] > 0; h, w = m.shape; r = ruis(w, h, 9, 9, zaad, 2); uit = A.copy(); vrij = np.zeros(m.shape, int)
    for y in range(h): vrij[y] = np.where(m[y], 0, (vrij[y - 1] if y else 99) + 1)
    top = m.copy(); top[1:] &= vrij[:-1] >= nis; top[0] = False
    for y, x in zip(*np.nonzero(top)):
        n = int(round(dik * (.35 + 1.3 * r[y, x])))
        for q in range(-1, n):
            if 0 <= y + q < h and (q < 0 or m[y + q, x]): uit[y + q, x] = [*hx(st[3 if q < 1 else 2 if q < n - 1 else 0]), 255]
    return uit
def den(k, s=1., zaad=1):
    r = np.random.default_rng(zaad); k.buis((0, -22 * s, 0), (0, 2, 0), 4 * s, HOUT, 5.6 * s)
    for i in range(5):
        y, b = (-20 - i * 21) * s, (34 - i * 6.2) * s
        for j in range(9): a = j * .7 + i; k.samen(2).pil((0, y - 15 * s, 0), (math.cos(a) * b, y + r.uniform(-3, 3) * s, math.sin(a) * b * .6), 5 * s, 2.4 * s, DEN).apart(); k.samen(1).pil((math.cos(a) * b * .35, y - 13 * s, math.sin(a) * b * .3 + 2), (math.cos(a) * b * .86, y - 3.6 * s, math.sin(a) * b * .55 + 2), 3.6 * s, 2 * s, SNEEUW).apart() if j % 2 else None
    k.pil((0, -112 * s, 0), (0, -132 * s, 0), 6 * s, .6, DEN); k.pil((0, -120 * s, 3), (0, -132 * s, 2), 3 * s, .6, SNEEUW)
def izba(k, b, top): # houten boerenhuis met sneeuw op het dak
    k.duw(b / 2, 0, -20); k.doos(0, -top / 2, 0, b / 2 - 8, top / 2, 18, BALK, rond=.6); [k.buis((x, -4 - q * 6.6, 10), (x, -4 - q * 6.6, 21), 3, HOUT) for x in (-b / 2 + 7, b / 2 - 7) for q in range(int(top / 6.6))]
    k.doos(0, -top - 20, -2, b / 2 - 4, 22, 3, SNEEUW, rx=28, rond=1.6); k.doos(0, -top + 1, 16, b / 2, 2.4, 5, SNEEUW, rond=1.6); [k.pil((x, -top + 3, 19), (x, -top + 3 + 4 + (x * 7 % 5), 19), 1.3, .3, GLAS) for x in np.arange(-b / 2 + 6, b / 2 - 4, 7)]; k.doos(-b / 3, -top - 46, -6, 5, 12, 5, STEEN); k.doos(-b / 3, -top - 58, -6, 6, 1.6, 6, SNEEUW, rond=1)
    for x in (-62, -30, 34, 64): k.doos(x, -26, 18.4, 11, 13, .8, BLAUW, rond=.6); k.doos(x, -26, 19.2, 7, 9, .8, LAMP, rond=.3); k.doos(x, -26, 20, .8, 9, .5, WITH); k.doos(x, -26, 20, 7, .8, .5, WITH); k.pil((x - 9, -40, 19), (x, -45, 19), 1.6, 1.6, BLAUW); k.pil((x + 9, -40, 19), (x, -45, 19), 1.6, 1.6, BLAUW)
    deur(k, 2, 0, 18.4, 10, 18, KRLROOD); raam(k, 0, -top - 20, 8, 9, 8, True); k.pop()
def flat(k, b, top): # grauwe betonflat, bovenste verdiepingen eraf
    k.duw(b / 2, 0, -20); k.doos(0, -top / 2, 0, b / 2 - 3, top / 2, 18, PLAAT, rond=.4); k.doos(0, -top + 1.6, 1, b / 2, 2.6, 20, BETON, rond=.6)
    for i, x in enumerate(np.linspace(-b / 2 + 22, b / 2 - 22, 5)):
        if i == 2: deur(k, x, 0, 18.4, 10, 17, KRLROOD); k.doos(x, -38, 21, 14, 1.6, 6, BETON); continue
        raam(k, x, -33, 18.4, 9, 7, i in (0, 3)); raam(k, x, -13, 18.4, 9, 7, i == 4); k.doos(x, -23.4, 21, 12, 1.4, 4, BETON)
    k.doos(-b / 2 + 30, -top - 12, -8, 1.2, 14, 1.2, STAAL); k.duw(-b / 2 + 30, -top - 24, -7, -30); k.samen(1).bol(0, 0, 0, 9, 3, 8, WITH).apart(); k.pop(); k.pop()
def muur(k, b, top): # rode vestingmuur met kantelen
    k.duw(b / 2, 0, -18); k.doos(0, -top / 2, 0, b / 2 - 4, top / 2, 15, KREM, rond=.4); k.doos(0, -top + 2, 1, b / 2, 3, 18, WITH, rond=.6); k.doos(0, -5, 1.6, b / 2 - 2, 5, 16, BETON, rond=.8); [(k.doos(x, -top - 9, -12, 6, 9, 3, KREM, rond=.4), k.doos(x - 4, -top - 20, -12, 2.2, 4, 3, KREM), k.doos(x + 4, -top - 20, -12, 2.2, 4, 3, KREM)) for x in np.arange(-b / 2 + 10, b / 2 - 4, 18)]
    [(k.doos(x, -22, 15.4, 8, 14, .8, WITH, rond=6), k.doos(x, -22, 16.2, 6, 12, .8, ZWART, rond=5)) for x in np.linspace(-b / 2 + 26, b / 2 - 26, 3)]; ster_(k, 0, -top + 12, 17, 5, GOUD); k.pop()
def egel(k): [k.pil(a, c, 2.6, 2.6, RSTAAL) for a, c in (((-17, 0, 4), (15, -28, -6)), ((17, 0, 4), (-15, -28, -6)), ((0, -30, 12), (2, 1, -8)))]; [k.bol(-30 + i * 9, -3, 9, 6, 3.6, 5, ZAKJES, i * 7 % 9) for i in range(3)]
def paalbord(k): k.buis((0, 0, 0), (0, -40, 0), 2, HOUT); k.doos(1, -42, 2, 27, 8, 1.4, KRLROOD, -3, rond=.8); k.doos(1, -42, 1.4, 28.6, 9.6, 1.2, WITH, -3, rond=.8); k.doos(-2, -26, 2, 18, 5, 1.2, HOUT, 4, rond=.8)
def standbeeld(k): # de beer als standbeeld, met medailles
    k.duw(0, 0, -22); k.doos(0, -14, 0, 28, 14, 14, BLOK, rond=.6); k.doos(0, -29, 0, 31, 2.4, 16, BETON); k.doos(0, -15, 14.6, 16, 7, .8, GOUD, rond=.8); BR = Stof('#142420', '#244038', '#3c6454', '#5c8c74', '#90bc9c', '#c8e4c4', glans=.25, ruis=.1); k.duw(-4, -31, 0, m=1.15)
    k.samen(4).bol(0, -26, 0, 15, 20, 13, BR).pil((-7, -14, 5), (-9, -3, 6), 7, 7, BR).pil((8, -14, 5), (10, -3, 6), 7, 7, BR).pil((8, -36, 6), (24, -54, 6), 6, 5, BR).pil((-8, -36, 4), (-15, -22, 8), 6, 5, BR).bol(3, -52, 0, 11, 10, 10, BR).pil((8, -50, 0), (17, -48, 0), 6, 4, BR).apart(); [k.bol(-2, -62, z, 4, 4, 3, BR) for z in (-7, 7)]; ster_(k, 27, -62, 7, 9, GOUD); [k.bol(-3 + i * 4, -34 + i, 13, 1.8, 1.8, 1, GOUD) for i in range(4)]; k.stip(9, -56, ['zz'], OOG, 14); k.pop().pop()
def raketwagen(k): # paradewagen met een raket die te groot is
    [wiel(k, x, -9, z, 9, 20, velg=LEGER, nop=10, dik=3) for z in (-10,) for x in (-48, -28, 14, 36)]; k.doos(-6, -19, 0, 58, 4, 11, LEGERD, rond=1); k.samen(1).doos(46, -30, 0, 13, 12, 11, LEGER, rond=2).apart(); k.doos(52, -34, 11, 5.6, 5, .8, GLAS); k.doos(38, -28, 11.4, .6, 9, .4, LEGERD); k.bol(59, -22, 7, 1.6, 2, 2, LAMP)
    k.duw(-16, -34, 0, -7); k.buis((-52, 0, 0), (54, 0, 0), 11, WITH, rond=2); k.samen(1).pil((54, 0, 0), (82, 0, 0), 11, 1.4, KRLROOD).apart(); [k.buis((q, 0, 0), (q + 6, 0, 0), 11.6, KRLROOD) for q in (-40, 30)]; [k.doos(-50, q, 0, 10, 9, 1.4, KRLROOD, d, rond=1) for q, d in ((-14, 24), (14, -24))]; ster_(k, 4, 0, 11, 7, KRLROOD); k.pop(); [wiel(k, x, -9, 10, 9, 20, velg=LEGER, nop=10, dik=3) for x in (-48, -28, 14, 36)]
def poortoren(k): # hoge toren met klok en ster
    k.duw(0, 0, -26); k.doos(0, -50, 0, 34, 50, 20, KREM, rond=.4); k.doos(0, -102, 0, 37, 3, 23, WITH); k.doos(0, -122, 0, 23, 20, 15, KREM); k.doos(0, -143, 0, 26, 2.6, 18, WITH); k.samen(1).pil((0, -140, 0), (0, -196, 0), 22, 1.6, TREK).apart(); ster_(k, 0, -198, 2, 8, KRLROOD); k.buis((0, -122, 15), (0, -122, 18), 13, GOUD); k.buis((0, -122, 17), (0, -122, 19), 10.6, ZWART); k.doos(0, -127, 20, .9, 5, .5, GOUD); k.doos(3, -122, 20, 4, .9, .5, GOUD); [(k.doos(x, -36, 20.6, w, h, .8, WITH, rond=w), k.doos(x, -36 + 1, 21.4, w - 2, h - 2, .8, ZWART, rond=w - 2)) for x, w, h in ((0, 16, 36),)]; [k.doos(x, -78, 20.6, 4, 9, .8, LAMP, rond=3) for x in (-22, 0, 22)]
    k.doos(92, -34, 0, 58, 34, 14, KREM, rond=.4); k.doos(92, -69, 1, 60, 2.6, 17, WITH); [(k.doos(x, -78, -6, 6, 8, 3, KREM), k.doos(x - 4, -88, -6, 2.2, 4, 3, KREM), k.doos(x + 4, -88, -6, 2.2, 4, 3, KREM)) for x in range(44, 150, 18)]; k.pop()
ZET = {'boom': lambda k, q, M, z: boom(k, s=1.15, zaad=z), 'dood': lambda k, q, M, z: dodeboom(k, z, 1.25), 'hek': lambda k, *a: hek(k), 'hooi': lambda k, *a: hooi(k), 'bord': lambda k, *a: bord(k), 'kerk': lambda k, *a: kerk(k), 'molen': lambda k, *a: windmolen(k), 'wrak': lambda k, *a: wrak(k), 'toren': lambda k, *a: toren(k), 'poort': lambda k, *a: poort(k), 'boot': lambda k, *a: boot(k), 'den': lambda k, q, M, z: den(k, 1.2, z), 'egel': lambda k, *a: egel(k), 'paalbord': lambda k, *a: paalbord(k), 'beeld': lambda k, *a: standbeeld(k), 'raketwagen': lambda k, *a: raketwagen(k), 'poortoren': lambda k, *a: poortoren(k)}
BREED = {'boerderij': (lambda k, b, t: boerderij(k, b, t), 190), 'boerderij2': (lambda k, b, t: boerderij(k, b, t, 2), 160), 'schuur': (schuur, 180), 'steiger': (steiger, 0), 'paal': (lambda k, b, t: steiger(k, b, t, 14), 0), 'hut': (hutje, 150), 'hutp': (lambda k, b, t: hutje(k, b, t, 14), 150), 'stalen': (stalen, 0), 'bunker': (bunker, 0), 'kar': (kar, 100), 'izba': (izba, 190), 'flat': (flat, 180), 'muur': (muur, 0)}
GROND = {'sneeuw': dict(gras=['#5c70a4', '#8098c4', '#a8c0e0', '#d0e4f4', '#f0f8fc', '#ffffff'], aarde=['#14121c', '#242030', '#3a3444', '#544c5c', '#746c78', '#9c94a0'], steen=['#20243c', '#38405c', '#58648c', '#7c8cb0', '#a8b8d4', '#d8e8f4']), 'dag': dict(gras=['#143418', '#24541c', '#3c7c24', '#64a430', '#9ccc48', '#d8f07c'], aarde=['#1c0f0c', '#301a10', '#4c2c18', '#6c4424', '#8c6034', '#b08450'], steen=['#28242c', '#443c44', '#686064', '#908888', '#bcb4ac', '#e4dccc']), 'moeras': dict(gras=['#141c10', '#243018', '#3c4c20', '#5c6c2c', '#848c40', '#b4b464'], aarde=['#100e0c', '#201a14', '#34291c', '#4c3c28', '#685438', '#8c744c'], steen=['#1c201c', '#303830', '#4c5648', '#6c7664', '#949c84', '#bcc0a4']), 'nacht': dict(gras=None, aarde=['#120c14', '#201822', '#342834', '#4c3c48', '#6c5860', '#94807c'], steen=['#1c1824', '#302a38', '#4c4450', '#6c626c', '#90868a', '#bcb2ac'])}
def grondlaag(M, x0, w, C): # aarde met keien, en gras dat over de rand hangt
    g = GROND[M['sfeer']]; X = np.arange(x0, x0 + w); G = np.interp(X, *zip(*M['grond'])) + BOVEN; Y = np.arange(H)[:, None]; d = Y - np.round(G)[None, :]; n = ruis(M['lang'], H, 26, 9, 4)[:, x0:x0 + w]; f = ruis(M['lang'], H, 5, 3, 9, 2)[:, x0:x0 + w]; m = d >= 0
    v = .5 - d / 150 + (n - .5) * 1.1 + (f - .5) * .5; kleur = trap(v, g['aarde'])
    if g['gras'] is None: # fort: tegels van steen
        r = np.floor(d / 13); u = np.mod(X[None, :] + r * 15, 30); k = (np.sin(np.floor((X[None, :] + r * 15) / 30) * 12.98 + r * 78.2) * 43758.5) % 1; vv = .62 - d / 130 + (k - .5) * .3 + (f - .5) * .35 - .3 * ((np.mod(d, 13) < 1) | (u < 1)) + .18 * ((np.mod(d, 13) >= 1) & (np.mod(d, 13) < 3)); kleur = np.where((d < 52)[..., None], trap(vv, g['steen'], .4), kleur)
    C[m] = np.dstack([kleur, np.full(d.shape, 255.)])[m]
    r = np.random.default_rng(7); K = [(r.uniform(0, M['lang']), r.uniform(16, 90), r.uniform(5, 15)) for _ in range(int(M['lang'] / 13))] if g['gras'] else [] # keien
    for cx, dy, s in K:
        if not x0 - 20 < cx < x0 + w + 20: continue
        cy = np.interp(cx, *zip(*M['grond'])) + BOVEN + dy; xs = slice(int(max(0, cx - x0 - s * 1.5)), int(max(0, cx - x0 + s * 1.5))); ys = slice(int(max(0, cy - s)), int(min(H, cy + s))); a, b = np.meshgrid(np.arange(xs.start, min(xs.stop, w)), np.arange(ys.start, ys.stop))
        if a.size == 0: continue
        p, q = (a + x0 - cx) / (s * 1.35), (b - cy) / (s * .82); e = p * p + q * q + (f[ys, xs][:, :a.shape[1]] - .5) * .5; l = .62 - np.hypot(p + .4, q + .5) * .5 + (f[ys, xs][:, :a.shape[1]] - .5) * .5 - dy / 300; mm = (e < 1) & (d[ys, xs][:, :a.shape[1]] > 11); st = C[ys, xs][:, :a.shape[1]]; st[mm] = np.dstack([trap(l, g['steen']), np.full(l.shape, 255.)])[mm]; rr = (e >= 1) & (e < 1.3) & (d[ys, xs][:, :a.shape[1]] > 11); st[rr] = [*hx(g['aarde'][0]), 255]
    if g['gras']:
        rnd = np.random.default_rng(3).random((M['lang'] + 9, 3)); on = 6 + 5 * rnd[X, 0] ** 2 + 3 * np.sin(X * .21) + 2 * np.sin(X * .083); bov = -2.6 * rnd[X, 1] ** 3 - 1; mm = (d >= bov) & (d < on); l = .78 - d / 15 + (rnd[X, 2] - .5) * .34 + (n - .5) * .5; C[mm] = np.dstack([trap(l, g['gras'], .3), np.full(d.shape, 255.)])[mm]; sch = (d >= on) & (d < on + 2.4); C[sch] = [*hx(g['aarde'][0]), 255]
        if M['sfeer'] == 'dag':
            for q in np.random.default_rng(5).integers(0, M['lang'], M['lang'] // 26):
                if x0 <= q < x0 + w - 2: y = int(np.interp(q, *zip(*M['grond']))) + BOVEN + 2 + q % 5; c = hx(('#ffffff', '#ffd848', '#f87898')[q % 3]); C[y, q - x0, :3] = c; C[y - 1, q - x0 + 1, :3] = c; C[y + 1, q - x0 + 1, :3] = c; C[y, q - x0 + 2, :3] = c; C[y, q - x0 + 1, :3] = hx('#c86818')
def voorgrond(nr, M):
    L = M['lang']; C = np.zeros((H, L, 4)); T = {'dag': None, 'sneeuw': None, 'moeras': ('#4c5c48', .16), 'nacht': ('#34182c', .2)}[M['sfeer']]
    for z, q in enumerate(M['bouw']):
        n, x = q[0], q[1]; gy = np.interp(x + (q[3] / 2 if len(q) > 3 else 0), *zip(*M['grond'])); k = Klei()
        if n in BREED: fn, b = BREED[n]; b = q[3] if len(q) > 3 else b; fn(k, b, gy - q[2]); w, ox = int(b + 80), 40
        else: ZET[n](k, q, M, z); w, ox = (330, 110)
        A = k.beeld(w, 250, ox, 236, diep=80); A = kap(A, z) if M['sfeer'] == 'sneeuw' else A; op(C, A, x - ox, gy + BOVEN - 236 + 1, *(T or (None, 0)))
        if n == 'paalbord': tekst(C, x - 14, int(gy + BOVEN - 44), 'BEREN')
        if n == 'bord': tekst(C, x - 22 + (nr > 0) * 0, int(gy + BOVEN - 38), ('EZINGE', 'MOERAS', 'FORT')[nr])
    grondlaag(M, 0, L, C); return C
FONT = {'B': '110101110101110', 'E': '111100110100111', 'Z': '111001010100111', 'I': '111010010010111', 'N': '101111111111101', 'G': '111100101101111', 'M': '101111111101101', 'O': '111101101101111', 'R': '110101110101101', 'A': '010101111101101', 'S': '111100111001111', 'F': '111100110100100', 'T': '111010010010010'}
def tekst(C, x, y, s):
    for i, l in enumerate(s):
        for p in range(15):
            if FONT[l][p] == '1': C[y + p // 3 + (i < 3) * 1:y + p // 3 + (i < 3) * 1 + 1, x + 6 + i * 6 + p % 3 + 1, :] = [255, 255, 255, 255]; C[y + p // 3 + (i < 3):y + p // 3 + (i < 3) + 1, x + 6 + i * 6 + p % 3, :] = [255, 255, 255, 255]
def wolken(C, cols, y0, y1, zaad, n, plat=.5, s=(8, 26)):
    r = np.random.default_rng(zaad)
    for i in range(n):
        k = Klei(); st = Stof(*cols, ruis=.12, schaal=(6, 4, 6)); k.samen(5); b = r.uniform(30, 90); [k.bol(r.uniform(-b, b), r.uniform(-8, 8) - (1 - abs(q / 6 - .5) * 2) * 10, r.uniform(-9, 9), r.uniform(*s) * 1.3, r.uniform(*s) * plat, 14, st) for q in range(12)]; A = k.beeld(320, 110, 160, 60, rand=False, naad=99); y = r.uniform(y0, y1); f = ruis(320, 110, 22, 5, i, 2); yy = np.arange(110)[:, None]; A[..., 3] *= (f + (60 - yy) / 60 > .32); op(C, A, r.uniform(0, C.shape[1]) - 160, y, rond=True)
def lucht(cols, w=640, d=1.): Y = np.arange(H)[:, None] / (H - 50); return np.dstack([trap(np.repeat(np.clip(Y, 0, 1) ** d, w, 1) + (ruis(w, H, 160, 30, 2, 2, True) - .5) * .12, cols, 1.), np.full((H, w), 255.)])
def kam(C, f, cols, y, amp, sx, zaad, tex=(6, 4), k=.5): # heuvelrug of bomenrij
    w = C.shape[1]; t = y + (ruis(w, 2, sx, 9, zaad, 4, True)[0] - .5) * amp; d = np.arange(H)[:, None] - t[None]; m = d >= 0; n = ruis(w, H, *tex, zaad + 5, 3, True); C[m] = np.dstack([trap(.75 - d / 60 + (n - .5) * k * 2, cols), np.full(d.shape, 255.)])[m]; return t
def verte(sf):
    r = np.random.default_rng(3)
    if sf == 'dag':
        L = lucht(['#2c6cc8', '#4088dc', '#5ca4ec', '#80c0f4', '#a8d8f8', '#d0ecf8', '#f4f4e0']); wolken(L, ['#88a8d0', '#b0c8e4', '#d8e4f0', '#f4f8fc', '#ffffff'], 10, 90, 5, 9)
        A = np.zeros((H, 900, 4)); kam(A, 0, ['#5c98a0', '#70aca8', '#88c0b0', '#a4d0b8'], 178, 26, 150, 2); hz = '#a4d0d8'
        for x, fn, s in ((90, windmolen, .5), (330, kerk, .52), (420, lambda k: boerderij(k, 120, 40), .5), (520, lambda k: boerderij(k, 150, 40, 2), .5), (720, windmolen, .4), (250, lambda k: boerderij(k, 110, 36), .46), (800, lambda k: boerderij(k, 140, 40), .44)): k = Klei(); k.duw(m=s); fn(k); op(A, k.beeld(150, 130, 40, 110, diep=60), x - 40, 186 - 110, hz, .42, True)
        for i in range(36): k = Klei(); k.duw(m=r.uniform(.3, .46)); boom(k, zaad=i); op(A, k.beeld(60, 70, 30, 60, rand=False), i * 25 + r.uniform(-9, 9) - 30, 192 - 60 + r.uniform(0, 5), hz, .4, True)
        kam(A, 0, ['#4c8c58', '#64a45c', '#80bc64', '#a4d078'], 188, 8, 120, 9, (30, 2)); Bm = np.zeros((H, 1200, 4)); kam(Bm, 0, ['#3c7834', '#549038', '#74ac44', '#a0c85c'], 206, 10, 200, 11, (40, 2))
        for i in range(15): k = Klei(); boom(k, s=r.uniform(.62, .86), zaad=40 + i); op(Bm, k.beeld(130, 140, 65, 124), i * 80 + r.uniform(-24, 24) - 65, 212 - 124 + r.uniform(-2, 8), '#74b0a8', .2, True)
        for i in range(60): k = Klei(); s = r.uniform(5, 9); [k.bol(q * s, r.uniform(-3, 0), 0, s, s * .8, 6, BLAD) for q in (-1, 0, 1)]; op(Bm, k.beeld(60, 30, 30, 20), i * 20 - 30, 214 - 20, '#5c9c78', .12, True)
    if sf == 'sneeuw': # koude avond: roze gloed, uienkoepels en rode sterren in de verte
        L = lucht(['#1c2c64', '#2c4484', '#4864a4', '#7488bc', '#a8a8c8', '#dcbcc4', '#fcd8b8']); wolken(L, ['#5468a0', '#7c88b8', '#a8a8c8', '#d8c4cc', '#fce4d4'], 14, 100, 5, 9, .42); A = np.zeros((H, 900, 4)); kam(A, 0, ['#8898c4', '#a0aed0', '#bcc4dc', '#dcdce8'], 172, 34, 150, 2); hz = '#a0a8cc'
        for x, h, b, q in ((60, 70, 13, 0), (96, 96, 16, 1), (134, 62, 11, 0), (330, 60, 30, 2), (420, 88, 15, 1), (452, 64, 11, 0), (600, 74, 34, 2), (700, 100, 14, 3), (770, 76, 13, 1), (806, 58, 10, 0)):
            k = Klei()
            if q < 2: k.buis((0, -h, 0), (0, 4, 0), b * .8, WITH if q else KREM); k.buis((0, -h, 0), (0, -h + 4, 0), b, KREM); ui(k, 0, -h, 0, b, (GOUD, BLAUW)[q], (TREK, ROOD)[q])
            if q == 2: k.doos(0, -h / 2, 0, b, h / 2, 10, PLAAT); [k.doos(a, c, 10.6, 2, 2.6, .6, LAMP if (int(a) * 3 + int(c)) % 5 < 2 else ZWART) for a in np.arange(-b + 5, b - 2, 8) for c in np.arange(-h + 8, -6, 10)]
            if q == 3: k.doos(0, -h / 2, 0, b, h / 2, 10, KREM); k.pil((0, -h, 0), (0, -h - 42, 0), b, 1, TREK); ster_(k, 0, -h - 44, 1, 6, KRLROOD); k.buis((0, -h + 14, 10), (0, -h + 14, 12), 8, GOUD)
            op(A, kap(k.beeld(90, 200, 45, 190, diep=60), 3, 1.6), x - 45, 196 - 190, hz, .38, True)
        for i in range(44): k = Klei(); den(k, r.uniform(.24, .38), i); op(A, k.beeld(44, 60, 22, 54, rand=False), i * 20.5 + r.uniform(-8, 8) - 22, 198 - 54 + r.uniform(0, 4), hz, .4, True)
        kam(A, 0, ['#8c9cc8', '#a8b8d8', '#c8d4e8', '#e8f0f8'], 192, 8, 120, 9, (30, 3)); Bm = np.zeros((H, 1200, 4)); kam(Bm, 0, ['#8094c4', '#a0b4d8', '#c4d4ec', '#e8f4fc'], 206, 12, 200, 11, (40, 2))
        for i, x in enumerate((110, 380, 640, 960)):
            k = Klei(); h = (92, 76, 104, 84)[i]; b = (46, 40, 36, 52)[i]; k.doos(0, -h / 2, -6, b, h / 2, 12, PLAAT, rond=.4); [(k.doos(a, c, 6.4, 5, 5, .7, WITH), k.doos(a, c, 7, 3.8, 3.8, .7, LAMP if (int(a) * 7 + int(c) * 3 + i) % 7 < 3 else RAAM)) for a in np.arange(-b + 9, b - 4, 15) for c in np.arange(-h + 12, -8, 18)]; [k.buis((q, -h, 0), (q, -h - 16, 0), .9, STAAL) for q in (-b + 10, b - 16)]
            if i % 2 == 0: k.doos(-b + 24, -h - 9, 0, 15, 8, 1, KRLROOD, rond=.6); ster_(k, -b + 24, -h - 9, 2, 5, GOUD)
            op(Bm, kap(k.beeld(130, 150, 65, 140, diep=60), 5, 2.4), x - 65, 212 - 140, '#8c98c4', .26, True)
        for i in range(17): k = Klei(); den(k, r.uniform(.6, .82), 60 + i); op(Bm, k.beeld(90, 130, 45, 120), i * 70 + r.uniform(-22, 22) - 45, 214 - 120 + r.uniform(-2, 6), '#8ca0c8', .2, True)
    if sf == 'moeras':
        L = lucht(['#7c9490', '#94a89c', '#acb8a4', '#c4c8ac', '#d8d4b4']); A = np.zeros((H, 900, 4)); GR = Stof('#5c7468', '#6c8474', '#7c9480', '#90a48c', '#a4b49a', ruis=.3, schaal=(2, 16, 2)); GD = Stof('#24342c', '#34483a', '#4a604a', '#647a5c', '#889870', '#acb48c', ruis=.35, schaal=(2, 14, 2))
        for C_, n, st, s, hz, kk in ((A, 26, GR, .8, '#a0b0a0', .3),):
            for i in range(n): k = Klei(); x = r.uniform(-10, 10); k.samen(4).pil((0, 6, 0), (x, -210, 0), r.uniform(5, 11), r.uniform(4, 7), st).pil((x * .5, -110, 0), (r.choice([-1, 1]) * r.uniform(24, 44), -170, 0), 4, 2, st).apart(); op(C_, k.beeld(130, 240, 65, 230, rand=False), i * 900 / n - 65, -12, hz, kk, True)
        kam(A, 0, ['#5c7464', '#6c8470', '#80967c', '#94a68a'], 186, 34, 60, 5, (7, 5)); Bm = np.zeros((H, 1200, 4))
        for i in range(14): k = Klei(); x = r.uniform(-14, 14); s = r.uniform(9, 17); k.samen(6).pil((0, 8, 0), (x, -220, 0), s, s * .7, GD); [k.pil((0, -4, 4), (q * s * 2.4, 8, 6), s * .5, 2, GD) for q in (-1, -.3, 1)]; k.pil((x * .5, -120, 0), (r.choice([-1, 1]) * 48, -190, 0), s * .5, 3, GD).apart(); [k.pil((q, -220, s), (q + r.uniform(-4, 4), -r.uniform(90, 170), s), 1.4, .7, GD) for q in r.uniform(-40, 40, 5)]; op(Bm, k.beeld(150, 240, 75, 230, rand=False), i * 86 - 75, -10, '#7c907c', .22, True)
        top = Klei(); t = ruis(1200, 2, 70, 9, 8, 4, True)[0]; n = ruis(1200, H, 6, 4, 9, 3, True); d = 40 + t * 46 - np.arange(H)[:, None]; m = d >= 0; Bm[m] = np.dstack([trap(.15 + (n - .5) * 1.3 + (1 - np.clip(d / 40, 0, 1)) * .4, ['#24342c', '#34483a', '#4a604a', '#647a5c', '#889870']), np.full(d.shape, 255.)])[m]; kam(Bm, 0, ['#2c3c30', '#3c5040', '#52684c', '#748660'], 204, 22, 50, 15, (5, 4))
    if sf == 'nacht':
        L = lucht(['#14081c', '#280c28', '#481430', '#741c30', '#a83028', '#dc5c24', '#f89c3c']); wolken(L, ['#14081c', '#2c1028', '#4c1830', '#782838', '#a84838'], 0, 100, 8, 12, .45); A = np.zeros((H, 900, 4)); RD = Stof('#1c0c20', '#301428', '#481c30', '#642838', '#843c40', ruis=.2, schaal=(3, 3, 3), patroon=blokken)
        for i in range(17):
            k = Klei(); h = r.uniform(40, 120); b = r.uniform(12, 26); k.doos(0, -h / 2, 0, b, h / 2, 10, RD, rond=.5); [k.doos(q, -h - 4, 0, 4, 5, 10, RD) for q in np.arange(-b + 4, b, 13)]
            if i % 3 == 0: k.pil((0, -h, 0), (0, -h - 44, 0), 6, .8, RD)
            [k.doos(r.uniform(-b + 5, b - 5), -r.uniform(14, h - 8), 10, 1.6, 2.6, 1, LAMP) for _ in range(4)]; op(A, k.beeld(80, 190, 40, 180, rand=False), i * 53 - 40, 194 - 180, '#a83028', .22, True)
        kam(A, 0, ['#28101c', '#3c1824', '#54242c', '#743434'], 188, 24, 60, 4, (8, 4)); Bm = np.zeros((H, 1200, 4)); IJ = Stof('#0c0814', '#181020', '#2a1a2c', '#442a38', '#684044', '#985c4c', ruis=.2, schaal=(4, 4, 4))
        for i in range(12):
            k = Klei(); q = i % 4
            if q == 0: k.buis((0, -110, 0), (0, 4, 0), 14, IJ, 20); k.buis((0, -112, 0), (0, -106, 0), 17, IJ)
            if q == 1: k.doos(0, -36, 0, 42, 38, 14, IJ); [k.doos(-28 + z * 19, -46, 14, 6, 8, 1, LAMP) for z in range(4)]; k.doos(0, -76, 0, 46, 3, 15, IJ)
            if q == 2: [k.pil((x, 4, 0), (x * .3, -130, 0), 3, 2, IJ) for x in (-24, 24)]; [k.pil((-24 + z * 2.6, -z * 20, 0), (24 - (z + 1) * 2.6, -(z + 1) * 20, 0), 1.6, 1.6, IJ) for z in range(6)]; k.bol(0, -136, 0, 6, 6, 6, GLOED)
            if q == 3: k.bol(0, -52, 0, 34, 34, 20, IJ); [k.pil((x, -40, 0), (x, 4, 0), 3, 3, IJ) for x in (-24, 0, 24)]; k.ring(0, -52, 0, 35, 2, IJ, rx=84)
            op(Bm, k.beeld(110, 170, 55, 156, rand=False), i * 100 + r.uniform(-14, 14) - 55, 212 - 156, '#7c2430', .16, True)
        kam(Bm, 0, ['#140c18', '#201420', '#34202c', '#4c3038'], 208, 14, 40, 6, (6, 4))
    return L, A, Bm
if __name__ == '__main__':
    import os; os.makedirs('src/images/kommando', exist_ok=True); wat = [int(q) for q in sys.argv[1:]] or [0, 1, 2]
    for nr in wat:
        M = KAART[nr]; C = voorgrond(nr, M); L, A, Bm = verte(M['sfeer']); n = nr + 1
        for i, x in enumerate(range(0, M['lang'], 1024)): plaat(C[:, x:x + 1024]).save(f'src/images/kommando/m{n}-voor{i}.webp', lossless=True, method=6)
        for q, D in (('lucht', L), ('ver', A), ('mid', Bm)): plaat(D).save(f'src/images/kommando/m{n}-{q}.webp', lossless=True, method=6)
        W = 480; uit = []
        for cx in (0, 420, 900, 1450, 1880, 2540, M['lang'] - W): f = plaat(L).crop((0, 0, W, H)).convert('RGBA'); [f.alpha_composite(plaat(np.tile(D, (1, 5, 1))[:, int(cx * p):int(cx * p) + W])) for D, p in ((A, .2), (Bm, .5), (C, 1))]; uit.append(f.crop((0, 40, W, H)))
        v = Image.new('RGB', (W * 2, 224 * 4)); [v.paste(f, ((i % 2) * W, i // 2 * 224)) for i, f in enumerate(uit)]; v.save(f'/home/user/w/d{n}.png')
