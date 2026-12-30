# Decor van level 3: een luchtmachtbasis tussen rode tafelbergen bij zonsondergang. Zelfde lagen als front.py; lage zon van achteren, lange schaduwen, stof in de lucht.
from front import *
from front2 import licht, letters, neon, container, KIST, KL, straatlamp
from amerika import ZANDV, USV, NAVY, WITV, ROODV, AMBER, TREIN, STAALD, LICHTW, LICHTR, embleem, uster, vlagje, wiel, straaljager, achtwiel, jeep, RUBBER, RSTAAL, ZOOL
from PIL import ImageFont, ImageDraw
CHR = Stof('#1a2228', '#384a54', '#647c86', '#98b0b6', '#ccdcdc', '#ffffff', glans=.5, ruis=.06); TURK = Stof('#062020', '#0c3c3c', '#146060', '#24908a', '#54c0b4', '#a8ecdc', ruis=.14); ROEST = Stof('#180a06', '#38170c', '#602a14', '#8c4220', '#b46434', '#d89460', ruis=.3, schaal=(4, 6, 4)); GOLFP = Stof('#1a1410', '#382c22', '#5e4a38', '#887054', '#b0967a', '#dcc4a4', ruis=.16, schaal=(3, 9, 3), vlek=('#180a06', '#38170c', '#602a14', '#8c4220', '#b46434', '#d89460'), vs=(6, 14, 6), deel=.7); ROTS = Stof('#200a0a', '#481812', '#7a2e1c', '#ac4a28', '#d87440', '#f8b070', ruis=.3, schaal=(16, 2.4, 16)); CACT = Stof('#08120a', '#142414', '#244020', '#3a6030', '#5c8446', '#94b46c', ruis=.2, schaal=(1.2, 9, 1.2)); LG_ = Stof('#e07820', '#ffb040', '#ffe090', gloei=True); STUC = Stof('#2c1c18', '#543830', '#84604e', '#b08a70', '#d8b898', '#f8e0c0', ruis=.14, schaal=(5, 5, 5)); ZANDZ = Stof('#2c1c10', '#54381e', '#805a32', '#ac8050', '#d0a874', '#f0d4a0', ruis=.2)
LETR = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def schrijf(C, t, x, y, maat, kl, k=.85, breed=1.): # geverfde letters, met slijtage
    f = ImageFont.truetype(LETR, maat); b = Image.new('L', (int(f.getlength(t)) + 6, maat + 6)); ImageDraw.Draw(b).text((1, 0), t, 255, f); D = np.array(b) > 110; r = np.random.default_rng(len(t)); s = fb(D.shape[1], D.shape[0], 6, 5, len(t), 2, False); yy, xx = np.nonzero(D & (s > .2)); yy = (yy + y).astype(int); xx = (xx * breed + x).astype(int); q = (yy >= 0) & (yy < C.shape[0]) & (xx >= 0) & (xx < C.shape[1]); C[yy[q], xx[q], :3] = C[yy[q], xx[q], :3] * (1 - k) + hx(kl) * k
# ---------- stukken op het pad ----------
def cactus(k, z=1, s=1.):
    r = np.random.default_rng(z); h = r.uniform(58, 78) * s; k.samen(2).pil((0, 3, 0), (0, -h, 0), 6.4 * s, 5.4 * s, CACT)
    for q, y in ((-1, r.uniform(.4, .55)), (1, r.uniform(.5, .66))): k.pil((0, -h * y, 0), (q * 15 * s, -h * y - 3, 2), 4 * s, 4.4 * s, CACT).pil((q * 15 * s, -h * y - 3, 2), (q * 16 * s, -h * y - r.uniform(16, 26) * s, 2), 4.4 * s, 3.6 * s, CACT)
    k.apart(); [k.pil((a * 2.4 * s, 0, 5.6 * s), (a * 2.1 * s, -h + 3, 4.6 * s), .5, .5, Stof('#5c8446', '#94b46c', '#c8dc9c')) for a in (-1.6, 0, 1.6)]; k.bol(0, -h - 4, 1, 2.4, 1.8, 2.4, ROODV)
def joshua(k, z=1, s=1.):
    r = np.random.default_rng(z)
    def tak(x, y, a, l, d, n):
        x1, y1 = x + math.cos(a) * l, y + math.sin(a) * l; k.pil((x, y, 0), (x1, y1, 0), d, d * .8, STAM2)
        if n: [tak(x1, y1, a + q + r.uniform(-.2, .2), l * .66, d * .76, n - 1) for q in (-.62, .5)]
        else: [k.pil((x1, y1, 0), (x1 + math.cos(b) * 8 * s, y1 + math.sin(b) * 8 * s, r.uniform(-4, 6)), 1.2, .2, CACT) for b in np.linspace(a - 1.9, a + 1.9, 13)]
    tak(0, 3, -1.57, 30 * s, 5 * s, 3)
def paal(k): # telefoonpaal
    k.pil((0, 3, 0), (0, -104, 0), 2.3, 1.7, HOUT_); [(k.doos(0, y, 1, b, 1.4, 1.6, HOUT_), [k.buis((x, y - 5, 1), (x, y - 1, 1), 1.3, TURK) for x in (-b + 2, -b * .4, b * .4, b - 2)]) for y, b in ((-98, 20), (-88, 14))]; k.buis((6, -76, 3), (6, -66, 3), 4, STAALD); k.pil((0, -92, 1), (6, -76, 3), .5, .5, GEWEER)
HOUT_ = Stof('#140c08', '#2e1e14', '#503624', '#785638', '#a47c54', '#d0a87c', ruis=.3, schaal=(1.4, 7, 1.4))
def diner(k, b, top): # chromen wegrestaurant met groot raam en gestreepte luifel
    k.samen(3).doos(b / 2, -top * .43, -14, b / 2 - 4, top * .43, 18, CHR, rond=5).apart(); [k.doos(b / 2, -y, 4.4, b / 2 - 5, .8, .7, ROODV if i % 2 else TURK) for i, y in enumerate((4, 8, 12))]; k.doos(b / 2, -top + 4, -6, b / 2 + 2, 4, 20, ROODV, rond=1.4); k.doos(b / 2, -top + 1, -6, b / 2 + 3, 1.2, 21, CHR, rond=.5)
    n = int((b - 46) / 21); [(k.doos(14 + i * 21 + 6, -top * .52, 4.2, 9, 9, .8, LG_, rond=1), k.doos(14 + i * 21 + 6, -top * .52 + 5, 5, 9, .6, .6, CHR), k.bol(14 + i * 21 + 4, -top * .52 + 6, 5, 2.6, 4, .6, GEWEER) if i % 3 == 1 else None, k.doos(14 + i * 21 + 6, -top * .52 - 7, 5, 9, 1.7, .5, ROODV)) for i in range(n)]
    k.doos(b - 18, -15, 4.6, 9, 15, .8, CHR, rond=.4); k.doos(b - 18, -18, 5.4, 6.6, 10, .5, LG_, rond=.4); [k.doos(3 + (i + .5) * (b - 6) / int(b / 8), -top + 11, 15, (b - 6) / int(b / 8) / 2, 3, .8, ROODV if i % 2 else WITV, rx=-24) for i in range(int(b / 8))]; k.doos(b / 2, -1, 4, b / 2, 1.4, 5, BETON); [k.buis((x, -5, 11), (x, 0, 11), 3.4, STAALD) for x in (10, b - 40)]; k.doos(b * .3, -top - 5, -8, 11, 5, 7, STAAL, rond=1); k.buis((b * .3, -top - 5, -1), (b * .3, -top - 5, 0), 4, ZWART)
def pompen(k, b, top): # benzinestation: dak op palen met twee pompen
    [k.buis((x, -top, z), (x, 0, z), 2.6, CHR) for x in (16, b - 16) for z in (-20, 3)]; k.doos(b / 2, -top + 5, -8, b / 2, 5.4, 20, WITV, rond=1.4); k.doos(b / 2, -top + 5, 12.4, b / 2 - 2, 2.4, .6, ROODV); k.doos(b / 2, -top + 9, 12.6, b / 2 - 2, .7, .5, TURK); [k.doos(x, -top + 11, -4, 10, .7, 4, LICHTW) for x in np.linspace(26, b - 26, 3)]
    for x in (b * .36, b * .64): k.doos(x, -2, 3, 13, 2, 9, BETON, rond=.6); k.samen(1).doos(x, -17, 3, 7.4, 13, 5, ROODV, rond=1.6).apart(); k.doos(x, -23, 8.2, 5.4, 3.6, .7, LG_, rond=.5); k.buis((x, -35, 3), (x, -35, 5), 6, WITV); k.buis((x, -35, 5), (x, -35, 5.5), 4.6, NAVY); k.doos(x, -35, 6, 4.4, 1.3, .5, ROODV, rond=.2); k.pil((x + 7, -14, 8), (x + 11, -5, 9), .7, .7, RUBBER); k.pil((x + 11, -5, 9), (x + 8.4, -18, 9), .7, .7, RUBBER)
    k.doos(b - 30, -14, -26, 26, 14, 8, STUC, rond=.5); k.doos(b - 34, -16, -17.6, 12, 7, .6, LG_)
def kazerne(k, b, top, top2): # lemen kazerne met balkenkoppen, tweede verdieping als uitkijkpost
    k.samen(2).doos(b / 2, -top / 2, -16, b / 2 - 5, top / 2, 15, STUC, rond=3).doos(b / 2, -(top + top2) / 2, -18, (b - 80) / 2 - 4, (top2 - top) / 2 + 2, 12, STUC, rond=2).apart(); k.doos(b / 2, -top + 2, -14, b / 2 - 2, 2.4, 17, STUC, rond=1); k.doos(b / 2, -top2 + 1.6, -16, (b - 80) / 2, 2, 14, STUC, rond=.8); [k.buis((x, -top + 8, -1), (x, -top + 8, 5), 1.9, HOUT_) for x in np.arange(14, b - 8, 14)]; [k.buis((x, -top2 + 7, -7), (x, -top2 + 7, 0), 1.7, HOUT_) for x in np.arange(50, b - 44, 13)]
    [(k.doos(x, -top * .5 - 3, -.8, 9, 9, .7, HOUT_, rond=.4), k.doos(x, -top * .5 - 3, 0, 7.4, 7.6, .5, LG_ if i % 3 != 1 else ZWART), [k.doos(x + q, -top * .5 - 3, .7, .5, 8, .4, STAALD) for q in (-4, 0, 4)]) for i, x in enumerate((28, 62, b - 62, b - 28))]; k.samen(1).doos(b / 2, -15, -1, 14, 15, 1.2, HOUT_, rond=3).apart(); k.doos(b / 2, -14, 0, 11.4, 14, .7, NAVY); embleem(k, b / 2, -18, 1.4, 5); [k.doos(x, -(top + top2) / 2 - 3, -5.8, 8, 7, .6, LG_, rond=.6) for x in (b / 2 - 26, b / 2 + 26)]; [k.bol(12 + i * 12, -4 - (i % 2) * 5, 5, 7, 3.6, 5, ZAKJES, i * 3 % 9 - 4) for i in range(5)]; [k.bol(b - 14 - i * 12, -4 - (i % 2) * 5, 5, 7, 3.6, 5, ZAKJES, i * 3 % 9 - 4) for i in range(5)]
def reclame(k, b, top): # reclamebord; de loopbrug eronder is het platform
    [k.pil((x, 3, -6), (x, -top - 52, -6), 2.4, 2, STAALD) for x in (18, b / 2, b - 18)]; [k.pil((a, 0, -6), (c, -top, -6), 1, 1, STAALD) for a, c in ((18, b / 2), (b / 2, 18), (b / 2, b - 18), (b - 18, b / 2))]; k.doos(b / 2, -top + 1.6, 0, b / 2, 1.6, 9, STAALD, rond=.4); [k.pil((x, -top, 8), (x, -top - 9, 8), .5, .5, STAAL) for x in np.arange(3, b, 13)] if 0 else None; k.doos(b / 2, -top - 30, -4, b / 2 - 6, 23, 1.6, HOUT_, rond=.4); k.doos(b / 2, -top - 30, -2, b / 2 - 8, 21, .8, ZANDZ, rond=.3)
    k.doos(b / 2, -top - 17, -1, b / 2 - 8, 8, .5, ROTS); [k.doos(b * q, -top - 30, -1, w, h, .5, ROTS, rond=1) for q, w, h in ((.72, 13, 9), (.86, 7, 6))]; k.buis((b * .3, -top - 33, -1.4), (b * .3, -top - 33, -.6), 8, LG_); [(k.pil((x, -top - 52, -4), (x, -top - 58, 6), .7, .7, STAALD), k.doos(x, -top - 57, 7, 4, 1.4, 2.4, STAALD, rond=.5), k.doos(x, -top - 55.6, 7, 3, .5, 2, LICHTW)) for x in (b * .25, b * .5, b * .75)]
def watertoren(k):
    [(k.pil((x, 3, z), (x * .72, -108, z), 2.2, 2, STAALD)) for z in (-12, 6) for x in (-24, 24)]; [(k.pil((-24 + i * 1.7, -i * 27, 6), (24 - (i + 1) * 1.7, -(i + 1) * 27, 6), .8, .8, STAALD), k.pil((24 - i * 1.7, -i * 27, 6), (-24 + (i + 1) * 1.7, -(i + 1) * 27, 6), .8, .8, STAALD), k.doos(0, -(i + 1) * 27, 6, 23 - i * 1.7, 1, 1.4, STAALD)) for i in range(4)]; k.doos(0, -109, -2, 30, 1.6, 26, STAALD); k.buis((0, -154, -2), (0, -110, -2), 26, GOLFP); [k.buis((0, y, -2), (0, y + 1.6, -2), 26.7, STAALD) for y in (-150, -132, -114)]; k.pil((0, -154, -2), (0, -170, -2), 27, 2, ROEST); k.buis((0, -108, -2), (0, 0, -2), 2.4, STAALD); [k.pil((x, -110, 22 - abs(x) * .4), (x, -120, 23 - abs(x) * .4), .5, .5, STAAL) for x in range(-28, 29, 8)]
def hangar(k, b, top): # halfronde vliegtuighangar met een jager erin
    n = 13; k.doos(b / 2, -top * .5, -46, b / 2 - 8, top * .5, 3, ZWART)
    for i in range(n): a = math.pi * (i + .5) / n; k.doos(b / 2 - math.cos(a) * (b / 2 - 5), -math.sin(a) ** .7 * (top - 3), -20, b / n * .62, 2.4, 25, GOLFP, math.degrees(math.atan2(-math.cos(a) * top, math.sin(a) * b / 2)) * -.0 + (90 - math.degrees(a)) * -.75, rond=.6)
    k.doos(b / 2, -top + 1.4, -14, b / 2 - 22, 2, 20, STAALD, rond=.6); [k.doos(x, -top + 7, 7, 4, 5, 1, (AMBER, ZOOL)[i % 2], rond=.2) for i, x in enumerate(np.arange(26, b - 22, 8))]; k.duw(b / 2 - 4, -20, -26, 0, m=.92); straaljager(k); k.pop(); [k.buis((x, -5, -20), (x, -5, -16), 5, RUBBER) for x in (b / 2 - 30, b / 2 + 36)]; [k.doos(b * q, -top + 13, -4, 12, 1, 4, LICHTW) for q in (.3, .5, .7)]; [k.doos(x, -top * .4, 5, 5, top * .4, 6, BETON, rond=.8) for x in (6, b - 6)]
def barrier(k): [(k.samen(.6).doos(x, -4, 0, 17, 4, 8, BETON, rond=1).doos(x, -12, 0, 16, 7, 4, BETON, rond=1).apart(), [k.doos(x - 12 + i * 8, -15, 4.4, 4, 2, .5, ROODV if i % 2 else WITV) for i in range(4)]) for x in (-18, 18)]
def pickup(k): # doorgeroeste pick-up op lekke banden
    [wiel(k, x, -9, 7.4, .3, ROEST) for x in (-26, 25)]; k.duw(0, 2, 0, 2); k.samen(1).doos(0, -14, 0, 42, 6, 13, TURK, rond=2).doos(28, -20, 0, 14, 4, 12, TURK, 6, rond=2).doos(2, -26, 0, 13, 8, 12, TURK, rond=3).apart(); k.doos(3, -27, 12.2, 9, 5, .7, ZWART, rond=1); k.doos(-26, -20.4, 0, 14, 1.4, 11, ROEST); k.doos(-12, -13, 13.4, 9, 4, .6, ROEST, rond=2); k.doos(24, -14, 13.4, 7, 3, .6, ROEST, rond=2); k.bol(42, -18, 8, 1.6, 2.6, 2.6, CHR); k.doos(43, -10, 0, 1.6, 1.8, 13, CHR); k.pop(); [wiel(k, x, 9, 7.4, .1, ROEST) for x in (-26, 25)]
def wegwijzer(k): k.buis((0, -52, 0), (0, 2, 0), 1.4, STAALD); k.doos(0, -46, 2, 24, 10, .8, WITV, rond=1); k.doos(0, -46, 2.6, 22.6, 8.6, .5, TURK, rond=.6); k.duw(0, -30, 2, 45); k.doos(0, 0, 0, 7, 7, .7, AMBER, rond=1); k.pop()
def rots(k, z=1, s=1.): r = np.random.default_rng(z); k.samen(3); [k.doos(r.normal(0, 14 * s), -r.uniform(2, 16) * s, r.uniform(-9, 9), r.uniform(9, 17) * s, r.uniform(6, 13) * s, 11 * s, ROTS, r.uniform(-14, 14), r.uniform(0, 60), rond=3) for _ in range(7)]; k.apart(); [k.pil((x, 0, 12), (x + r.uniform(-4, 4), -r.uniform(6, 13), 13), .5, .2, ZANDZ) for x in np.linspace(-26, 26, 14)]
def kisten3(k, b, top, hoger): n = max(1, round(b / 76)); [container(k, i * b / n, 0, b / n, top, (2, 3, 0)[i % 3]) for i in range(n)]; [container(k, x, -top, bb, yy, 1) for x, yy, bb in hoger]
def tankwagen(k): # brandende tankwagen
    [wiel(k, x, -9, 8, 0) for x in (-34, -16, 34)]; k.samen(1).buis((-42, -27, 0), (14, -27, 0), 13, CHR, rond=4).apart(); [k.buis((x, -27, 0), (x + 1.6, -27, 0), 13.6, STAALD) for x in (-34, -14, 6)]; k.doos(-14, -27, 13, 14, 3, .6, ROODV); k.samen(1).doos(34, -26, 0, 12, 14, 12, ROEST, rond=2.4).doos(47, -19, 0, 6, 6, 11, ROEST, rond=2).apart(); k.doos(38, -30, 12.4, 6, 5, .6, ZWART, rond=.8); k.doos(0, -12, 0, 48, 2.4, 9, STAALD); k.samen(1).bol(-22, -36, 9, 9, 6, 6, ZOOL).apart(); [wiel(k, x, 9, 8, .2) for x in (-34, -16, 34)]
def vlagus(k, h=92): # grote vlag in de avondwind
    k.buis((0, -h, 0), (0, 2, 0), 1.4, CHR, 1.8); k.bol(0, -h - 1, 0, 2.4, 2.4, 2.4, GOUDR); k.samen(.4)
    for i in range(12):
        for j in range(7): k.doos(3 + i * 4, -h + 7 + j * 4.6 + math.sin(i * .75) * 2.6, math.sin(i * .9) * 2.6, 2.5, 2.5, .6, NAVY if i < 5 and j < 4 else (ROODV if j % 2 == 0 else WITV), ry=math.cos(i * .9) * 26, rond=.2)
    k.apart(); [k.bol(4.6 + a * 5, -h + 8.4 + c * 4.6 + math.sin((a * 5 + 1) / 4 * .75) * 2.6, 4, 1.2, 1.2, .5, WITV) for a in range(4) for c in range(3)]; k.doos(0, -2, 0, 7, 3, 7, BETON, rond=.6)
def radar(k): [k.pil((x, 2, z), (x * .3, -62, 0), 1.7, 1.5, STAALD) for x, z in ((-18, 4), (18, 4), (0, -10))]; [k.pil((-18 + q * 12, -q * 40, 3), (18 - q * 12, -q * 40 - 16, 3), .7, .7, STAALD) for q in (0, .5)]; k.duw(2, -78, 0, -24); k.samen(1); [k.doos(5 - (y / 21) ** 2 * 7, y, 0, 1.5, 2.8, 24 * math.sqrt(max(.1, 1 - (y / 24) ** 2)), WITV, rond=.4) for y in np.arange(-21, 22, 4.6)]; k.apart(); k.pil((4, 0, 0), (22, 0, 0), 1, .8, STAALD); k.bol(22, 0, 0, 2.6, 2.6, 2.6, ROODV); k.pop(); k.doos(0, -66, 0, 7, 5, 7, STAALD, rond=1)
def sein(k): k.buis((0, -66, 0), (0, 2, 0), 1.7, STAALD); k.duw(0, -62, 3, 0); [k.doos(0, 0, 0, 15, 2.6, .7, WITV, a, rond=.3) for a in (32, -32)]; k.pop(); k.doos(0, -45, 2, 13, 1.4, 1.4, STAALD); [(k.buis((x, -45, 2), (x, -45, 4), 6, ZOOL), k.buis((x, -45, 4), (x, -45, 4.8), 3.8, LICHTR)) for x in (-10, 10)]; k.doos(0, -5, 0, 7, 5, 6, BETON, rond=1)
def rails(k, b, top): [k.doos(x, -3.8, 4, 3, 1.6, 14, HOUT_, rond=.4) for x in np.arange(4, b, 11)]; [k.doos(b / 2, -6.4, z, b / 2, 1.4, 1.1, CHR) for z in (-2, 12)]; r = np.random.default_rng(4); [k.bol(r.uniform(0, b), r.uniform(-2, 1), r.uniform(6, 18), r.uniform(1.4, 3), 1.6, 2, PUIN) for _ in range(int(b * .8))]
ENKEL = {'cactus': lambda k, z: cactus(k, z), 'paal': lambda k, z: paal(k), 'pickup': lambda k, z: pickup(k), 'wegwijzer': lambda k, z: wegwijzer(k), 'barrier': lambda k, z: barrier(k), 'rots': lambda k, z: rots(k, z), 'joshua': lambda k, z: joshua(k, z), 'watertoren': lambda k, z: watertoren(k), 'tankwagen': lambda k, z: tankwagen(k), 'vlagus': lambda k, z: vlagus(k), 'radar': lambda k, z: radar(k), 'sein': lambda k, z: sein(k)}
ZANDK = ('#5c3820', '#8c5c34', '#b88450', '#dcac74')
def stof_(A, z, dik=2.6): return sneeuwkap(A, z, dik, 18, ZANDK)
def zonrand(A, k=.6): # avondzon: warme rand op alles wat naar rechts en boven wijst
    m = A[..., 3] > 0; q = m & ~np.roll(m, -2, 1); q |= m & ~np.roll(m, 2, 0) & (B[np.arange(m.shape[0])[:, None] % 4, np.arange(m.shape[1])[None] % 4] < .7); A = A.copy(); A[..., :3] = np.minimum(255, A[..., :3] * np.array([1.06, .96, .86])); A[q, :3] = np.minimum(255, A[q, :3] * (1 - k * .6) + np.array([255, 158, 74.]) * k); return A
def grond(C, M, schim, lampen):
    L = M['lang'] * S2; X = np.arange(L); G = (np.interp(X / S2, *zip(*M['grond'])) + BOVEN) * S2; Y = np.arange(HH)[:, None]; a = fb(L, HH, 110, 9, 4, 4, False); b = fb(L, HH, 18, 5, 9, 3, False); c = fb(L, HH, 4, 3, 12, 2, False); bov = G - 5 + (fb(L, 2, 36, 9, 2, 3, False)[0] - .5) * 5; voor = G + RAND_ * S2 + (fb(L, 2, 50, 9, 3, 3, False)[0] - .5) * 7; d = Y - bov; u = d / (voor - bov); m = d >= 0; e = Y - voor
    # wand: rode zandsteen in banken, met spleten en losse blokken
    gl = fb(L, 2, 260, 9, 31, 3, False)[0] * 34; laag_ = e + gl[None] + (a - .5) * 16; bank = np.floor(laag_ / 21); h1 = (np.sin(bank * 12.9898) * 43758.5) % 1; v = .42 + h1 * .34 - np.mod(laag_, 21) / 21 * .22 - e / 330 + (b - .5) * .55 + (c - .5) * .28; v -= .34 * (np.mod(laag_, 21) < 2); sp = fb(L, 4, 15, 9, 44, 3, False)[0]; v -= .3 * (np.abs(sp - .5) < .014)[None] * (h1 > .3); K = trap(v, ['#140606', '#2a0c0a', '#481610', '#6e2616', '#983c1e', '#c05a2c', '#e08444', '#f8b474'])
    # weg: gebarsten asfalt onder stuifzand, gele middenstreep
    W_ = trap(.42 + (a - .5) * .22 + (b - .5) * .2 + (c - .5) * .3 - (u - .5) * .2, ['#1c1614', '#2e2420', '#44362e', '#5c4a3e', '#786252', '#988070']); barst = np.abs(fb(L, HH, 26, 9, 77, 3, False) - .5) < .012; W_[barst] *= .5; st = (np.abs(u - .52) < .055) & (np.mod(X, 92) < 54)[None] & (c > .3); W_[st] = W_[st] * .35 + np.array([214, 150, 40.]) * .65
    zd = a * .8 + b * .34 + .34 * np.clip(np.abs(u - .5) * 2 - .45, 0, 1) > .8; W_ = np.where(zd[..., None], trap(.5 + (b - .5) * .8 + (c - .5) * .5 + .14 * np.sin(X / 7 + u * 9 + a * 20), ['#6e4424', '#98643a', '#c08a52', '#dcb078', '#f4d4a0']), W_)
    sch = np.zeros((HH, L), bool)
    for (x0, voet, mas) in schim:
        h, w = mas.shape; xs = np.arange(max(0, x0 - 150), min(L, x0 + w)); yy = np.arange(int(max(0, voet - 6)), int(min(HH, voet + 34))); XX, YY = np.meshgrid(xs, yy); hh = np.clip((YY - voet) / .2, 0, 190); sx = (XX + hh * .8 - x0).astype(int); sy = (h - hh - 1).astype(int); ok = (sx >= 0) & (sx < w) & (sy >= 0) & (sy < h); sch[np.ix_(yy, xs)] |= ok & mas[np.clip(sy, 0, h - 1), np.clip(sx, 0, w - 1)]
    W_ = np.where((sch & (np.abs(Y - G) < 60))[..., None], W_ * [.44, .4, .56] + [6, 2, 14], np.minimum(255, W_ * [1.16, 1., .84]))
    for x, y, r, kl in lampen: vv = np.clip(1 - np.abs(X - x) / (r * 1.1), 0, 1)[None] ** 1.5 * (.4 + .6 * (b > .5)); vv = np.floor(vv * 6 + b) / 6 * .34; W_ = np.minimum(255, W_ + vv[..., None] * hx(kl))
    lip = (u > .9) & (u < 1.03 + (b - .5) * .4); W_[lip] = trap(.7 + (a - .5) - (u - .9) * 2, ['#8c5030', '#c07c48', '#ecac6c', '#ffdca0'])[lip]; K = np.where((e > 0)[..., None], K * (.5 + .5 * np.clip(e / 16, 0, 1))[..., None], K); C[m] = np.dstack([np.where((e < 0)[..., None] | lip[..., None], W_, K), np.full((HH, L), 255.)])[m]; ha = fb(L, 2, 7, 7, 30, 2, False)[0]
    for x in np.nonzero(ha > .7)[0][::4]: h = int(4 + ha[x] * 8); y = int(G[x] - 2 + (x * 7 % 9)); [C.__setitem__((y - q, min(L - 1, int(x + q * .4 * ((x % 3) - 1)))), [*hx(('#a87c40', '#d8a85c', '#6c4824')[x % 3]), 255]) for q in range(h) if 0 <= y - q < HH]
def voorgrond(M):
    L = M['lang'] * S2; C = np.zeros((HH, L, 4)); schim = []; borden = []; verf = []; dr = [q[1] * S2 for q in M['bouw'] if q[0] == 'paal']
    for x0, x1 in zip(dr, dr[1:]): # draden tussen de telefoonpalen
        for x in range(x0, x1):
            u = (x - x0) / (x1 - x0); g = np.interp(x0 / S2, *zip(*M['grond'])) * (1 - u) + np.interp(x1 / S2, *zip(*M['grond'])) * u
            for q in (103, 93): yy = int((g + BOVEN - q + 26 * 4 * u * (1 - u) * min(1, (x1 - x0) / 1200)) * S2); C[yy, x] = [34, 22, 30, 255]
    for z, q in enumerate(M['bouw']):
        n, x = q[0], q[1]; b = q[3] if len(q) > 3 else 0; gy = np.interp(x + b / 2, *zip(*M['grond'])); k = Klei(); w, ox = (int(b + 80), 40) if b else (330, 110)
        if n == 'kazerne': kazerne(k, b, gy - q[2], gy - q[4])
        elif n == 'kisten': kisten3(k, b, gy - q[2], [(a, q[2] - y, bb) for a, y, bb in q[4]])
        elif b: {'diner': diner, 'pompen': pompen, 'reclame': reclame, 'hangar': hangar, 'rails': rails}[n](k, b, gy - q[2])
        else: ENKEL[n](k, z)
        A = k.beeld(w, 250, ox, 236, diep=80); A = vuil(A, z + 5, 5 if b and n != 'rails' else 0, 1 if n in ('kazerne', 'pickup', 'tankwagen') else 0, 0, .25); A = stof_(A, z, 2.4 if n != 'rails' else 1.2); A = zonrand(A, .5 if n != 'rails' else .2); x0, y0 = int((x - ox) * S2), int((gy + BOVEN - 236 + 1) * S2); op(C, A, x0, y0); Y0 = (gy + BOVEN) * S2; X0 = x * S2
        if n != 'rails': schim.append((x0, Y0, A[:236 * S2, :, 3] > 0))
        t = (gy - q[2]) * S2 if b else 0
        if n == 'diner': borden.append((X0 + b - 66, Y0 - t - 46, 'DINER' if x < 1000 else 'MOTEL', '#ff4030' if x < 1000 else '#30d0e8', 25))
        if n == 'pompen': schrijf(C, 'GAS 24H', X0 + b - 40, Y0 - t + 1, 13, '#f8f0e0', 1.)
        if n == 'reclame': schrijf(C, 'FIRE CANYON', X0 + 34, Y0 - t - 100, 24, '#fff4d8', .95); schrijf(C, 'AIR BASE 5 MI', X0 + 44, Y0 - t - 44, 17, '#ffe0a0', .9)
        if n == 'wegwijzer': schrijf(C, 'ROUTE 9', X0 - 36, Y0 - 106, 16, '#f0f4e8', .9); schrijf(C, 'NO ENTRY', X0 - 41, Y0 - 88, 13, '#f8d060', .9)
        if n == 'watertoren': schrijf(C, 'FIRE', X0 - 28, Y0 - 292, 24, '#7a2418', .8); schrijf(C, 'CANYON', X0 - 42, Y0 - 262, 19, '#7a2418', .8)
        if n == 'kazerne': schrijf(C, 'U.S. ARMY', X0 + b - 52, Y0 - t + 26, 17, '#3c2018', .8)
        if n == 'hangar': schrijf(C, 'HANGAR 3', X0 + b - 54, Y0 - t - 0, 15, '#f4e8c8', .0)
    for (x, y, t, kl, mt) in borden: neon(C, int(x), int(y), t, kl, mt, False, gloed=.5)
    lampen = [(x * S2, (np.interp(x, *zip(*M['grond'])) + dy + BOVEN) * S2, r * S2, KL[kl]) for x, dy, kl, r, *_ in M['licht']]; [licht(C, x, y, r, kl, .15) for x, y, r, kl in lampen]; grond(C, M, schim, lampen); return C
# ---------- lucht en verte ----------
def tafel(C, lijst, voet, kl, haze, kk, z, bank=17, zon=.6): # tafelbergen: steile wand met banken en ribbels, puinhelling eronder
    w = C.shape[1]; X = np.arange(w); Y = np.arange(HH)[:, None]; rim = (fb(w, 2, 34, 9, z, 4)[0] - .5); gr = fb(w, 2, 9, 9, z + 1, 3)[0]; top = np.full(w, 1e9); hel = np.full(w, 1e9)
    for cx, b, h, *t in lijst: d = np.abs((X - cx + w / 2) % w - w / 2); r = d + rim * 40; kop = voet - h + (rim * 9) + np.clip((r - b * .62) / (b * .38), 0, 1) ** 3 * h * .3 + (10 if t and t[0] else 0) * np.floor(d / b * 3); wand = np.where(r < b, kop, 1e9); top = np.minimum(top, wand); hel = np.minimum(hel, voet - h * .42 + np.clip(d - b * .92, 0, None) * .5 + rim * 12)
    t = np.minimum(top, hel); m = (Y >= t[None]) & (Y < voet + 130); a = fb(w, HH, 60, 20, z + 5, 4); b_ = fb(w, HH, 9, 12, z + 6, 3); rb = gr - np.roll(gr, 3); y1 = Y + rim[None] * 6 + (a - .5) * 8; bk = np.floor(y1 / bank); h1 = (np.sin(bk * 12.9898 + z) * 43758.5) % 1; v = .5 + (h1 - .5) * .52 - .26 * (np.mod(y1, bank) < 2) + .1 * (np.mod(y1, bank) > bank - 3) + rb[None] * 1.1 * zon + (b_ - .5) * .3 + (a - .5) * .5 - (Y - t[None]) / 700; los = Y > hel[None]; v = np.where(los, .46 + (a - .5) * .5 + (b_ - .5) * .3 - (Y - hel[None]) / 260, v); v = np.where((Y - t[None] < 3) & ~los, v + .3, v)
    c = trap(v, kl); c = c * (1 - kk) + hx(haze) * kk; C[m] = np.dstack([c, np.full(m.shape, 255.)])[m]
def nevel(A, y0, dik, kl, z, k=.7): W1 = A.shape[1]; d = np.clip((np.arange(HH)[:, None] - y0) / dik, 0, 1) * (k * .55 + k * .7 * fb(W1, HH, 200, 22, z)); d = np.floor(np.clip(d, 0, 1) * 12 + B[np.arange(HH)[:, None] % 4, np.arange(W1)[None] % 4]) / 12; m = A[..., 3] > 0; A[..., :3] = np.where(m[..., None], A[..., :3] * (1 - d[..., None]) + hx(kl) * d[..., None], 0)
def verte(M):
    r = np.random.default_rng(31); w = 1500; Y = np.arange(HH)[:, None]; X = np.arange(w)[None]; zx, zy = 640, 318; f = fb(w, HH, 420, 40, 3, 5); f2 = fb(w, HH, 150, 15, 8, 4); f3 = fb(w, HH, 40, 6, 5, 3); dz = np.hypot(X - zx, (Y - zy) * 1.5); gl = np.exp(-(dz / 330) ** 2)
    L = trap(np.clip((Y / HH - .04) / .7, 0, 1) ** 1.05 * .86 + gl * .3 + (f - .5) * .07, ['#160f30', '#2a1440', '#481a4c', '#721f4c', '#a22c40', '#d04a30', '#ee7828', '#fca838', '#ffd468', '#fff0a8'], .95)
    L[dz < 1e9] = L[dz < 1e9]; zon = np.hypot(X - zx, Y - zy) < 62; streep = (np.mod(Y - zy, 13) < np.clip((Y - zy + 14) / 13, 0, 5)) & (Y > zy - 6); q = zon & ~streep; L[q] = trap(np.broadcast_to(1 - (Y - zy + 62) / 150, (HH, w)), ['#ff7c28', '#ffa83c', '#ffd868', '#fff8c8'])[q]
    wo = f * .62 + f2 * .5 + f3 * .16 - .66 + .14 * np.sin(Y / 31) - np.clip((Y - 330) / 200, 0, 1); lic = np.clip((np.roll(f2 + f * .7, -8, 0) - (f2 + f * .7)) * 9 + .3, 0, 1) * (.4 + .8 * gl) + np.clip(.25 - wo * 2, 0, .25) + gl * .3; Cc = trap(np.clip(lic, 0, 1), ['#1e1236', '#38184a', '#5e2050', '#902c4a', '#c44838', '#f07c30', '#ffb850', '#ffe898'], .9); L[wo > 0] = Cc[wo > 0]; L = np.dstack([L, np.full(L.shape[:2], 255.)])
    # laag 1: verre tafelbergen in paarse nevel
    S = np.zeros((HH, 1300, 4)); tafel(S, ((90, 90, 96), (330, 44, 140), (420, 26, 110), (640, 120, 70), (900, 60, 150, 1), (1040, 30, 118), (1200, 50, 84)), 420, ['#4c2048', '#6e2c50', '#94404e', '#b85a4c', '#d87c50'], '#d8604a', .5, 3, 13); nevel(S, 300, 150, '#f08a48', 4, .75)
    # laag 2: rode rotsen dichterbij, met de basis ertussen: verkeerstoren, antennes, vliegtuigen
    A = np.zeros((HH, 1800, 4)); hz = '#a8485a'; tafel(A, ((120, 110, 190, 1), (380, 34, 120), (700, 60, 210), (800, 44, 150), (1240, 130, 170, 1), (1480, 26, 200), (1560, 34, 130)), 424, ['#2c0e1c', '#541820', '#8a2c22', '#bc4c28', '#e47c3c', '#ffb468'], hz, .3, 21, 19); nevel(A, 330, 120, '#e07848', 14, .6)
    for i, (x, q) in enumerate(((250, 'toren'), (480, 'loods'), (590, 'mast'), (980, 'loods'), (1090, 'bol'), (1020, 'bol'), (1400, 'mast'), (1660, 'toren'), (1740, 'loods'))):
        k = Klei()
        if q == 'toren': k.pil((0, 0, 0), (0, -78, 0), 9, 6, STUC); k.samen(1).buis((0, -96, 0), (0, -80, 0), 17, STAALD, 11).apart(); k.buis((0, -95, 0), (0, -86, 0), 16.4, LG_); k.buis((0, -99, 0), (0, -95, 0), 18, STAALD); k.pil((0, -98, 0), (0, -124, 0), .8, .4, STAALD); k.bol(0, -124, 0, 1.6, 1.6, 1.6, LICHTR)
        if q == 'loods': [k.doos(-40 + j * 27, -14, 0, 13, 14, 12, GOLFP, rond=4) for j in range(4)]; [k.doos(-40 + j * 27, -9, 12, 8, 9, .8, LG_ if j % 2 else ZWART) for j in range(4)]
        if q == 'mast': mast(k, 120); k.bol(0, -122, 0, 1.6, 1.6, 1.6, LICHTR)
        if q == 'bol': k.bol(0, -22, 0, 20, 20, 20, WITV); k.buis((0, -8, 0), (0, 0, 0), 15, BETON)
        plek(A, k, x, 424, 120, 170, 60, 150, hz, .4, na=lambda P: zonrand(P, .5))
    # laag 3: startbaan met geparkeerde jagers, hangars en olietanks, daarachter rots
    B_ = np.zeros((HH, 2200, 4)); hz = '#6c2c40'; tafel(B_, ((300, 70, 150), (420, 40, 96), (1150, 90, 170, 1), (1300, 34, 120), (1900, 60, 140), (2010, 30, 190)), 430, ['#1c0a12', '#3c1016', '#68201a', '#983a20', '#c8602e', '#f49a54'], hz, .16, 41, 23)
    for i, (x, q) in enumerate(((90, 'tanks'), (560, 'hangar'), (760, 'jager'), (900, 'jager'), (1010, 'lamp'), (1480, 'tanks'), (1620, 'jager'), (1740, 'hangar'), (2120, 'jager'))):
        k = Klei()
        if q == 'tanks': [(k.buis((a, -46 - (j % 2) * 10, 0), (a, 0, 0), 21, WITV), k.pil((a, -46 - (j % 2) * 10, 0), (a, -52 - (j % 2) * 10, 0), 21, 3, STAALD), k.buis((a, -30, 0), (a, -24, 0), 21.4, ROODV), [k.buis((a, -46 - (j % 2) * 10 + e, 0), (a, -45 - (j % 2) * 10 + e, 0), 21.5, STAALD) for e in (0, 14)]) for j, a in enumerate((-44, 0, 44))]
        if q == 'hangar': k.samen(1); [k.doos(-math.cos(t) * 56, -math.sin(t) ** .8 * 54, 0, 9, 3, 18, GOLFP, (90 - math.degrees(t)) * -.8, rond=1) for t in np.linspace(.1, 3.04, 13)]; k.apart(); k.doos(0, -24, 4, 50, 24, 2, ZWART); k.doos(0, -20, 7, 40, 18, .6, LG_); k.duw(0, -14, 12, 0, m=.44); straaljager(k); k.pop()
        if q == 'jager': k.duw(0, -17, 0, 0, m=.72); straaljager(k); k.pop(); [k.pil((a, -14, 4), (a, -3, 5), 1, 1, STAALD) or 0 for a in (-14, 34)]; [k.buis((a, -3.6, 3), (a, -3.6, 6), 3.6, RUBBER) for a in (-14, 34)]
        if q == 'lamp': straatlamp_(k)
        plek(B_, k, x, 428, 160, 150, 80, 132, hz, .3, na=lambda P: zonrand(P, .6))
    yy = np.arange(HH)[:, None]; g = fb(2200, HH, 90, 5, 51, 3); q = np.broadcast_to(yy >= 426, (HH, 2200)); B_[q] = np.dstack([trap(.5 + (g - .5) * .9 - (yy - 426) / 200, ['#38141a', '#642620', '#984028', '#c86434', '#f0984e']), np.full((HH, 2200), 255.)])[q]; nevel(B_, 340, 110, '#c85c3c', 24, .5)
    # laag 4: hek van de basis, cactussen, kratten, jeeps
    N = np.zeros((HH, 2600, 4)); hz = '#3c1424'
    for i, (x, q) in enumerate(((100, 'hek'), (320, 'cactus'), (450, 'rots'), (640, 'hek'), (840, 'vaten'), (1010, 'cactus'), (1120, 'joshua'), (1300, 'hek'), (1500, 'vaten'), (1640, 'cactus'), (1760, 'rots'), (1950, 'hek'), (2150, 'joshua'), (2330, 'joshua'), (2480, 'rots'))):
        k = Klei()
        if q == 'hek': [(k.pil((a, 2, 0), (a, -50, 0), 1.6, 1.4, STAALD), k.pil((a, -50, 0), (a + 7, -58, 4), 1.1, .9, STAALD)) for a in (-54, -18, 18, 54)]; [k.pil((-54 + a, y, b), (58 + a, y, b), .5, .5, STAALD) for a, y, b in ((0, -50, 0), (3, -54, 2), (7, -58, 4), (0, -3, 0))]; [k.pil((-54 + j * 6, -4, 0), (-54 + j * 6 + 46, -50, 0), .3, .3, STAALD) for j in range(-7, 18) if -54 <= -54 + j * 6 + 23 <= 54]; [k.pil((-54 + j * 6 + 46, -4, 0), (-54 + j * 6, -50, 0), .3, .3, STAALD) for j in range(-7, 18) if -54 <= -54 + j * 6 + 23 <= 54]; k.doos(0, -30, 2, 13, 8, .7, ROODV); k.doos(0, -30, 2.8, 11, 1.4, .4, WITV)
        if q == 'cactus': cactus(k, i, 1.15)
        if q == 'joshua': joshua(k, i, 1.2)
        if q == 'rots': rots(k, i, 1.5)
        if q == 'jeep': jeep(k)
        if q == 'tank': achtwiel(k)
        if q == 'vaten': [(k.buis((a, b - 18, c), (a, b, c), 7, (ROODV, ZANDV, TURK)[j % 3]), [k.buis((a, b - e, c), (a, b - e - 1, c), 7.4, STAALD) for e in (2, 9, 16)]) for j, (a, b, c) in enumerate(((-18, 0, 0), (-2, 0, 4), (14, 0, -3), (-9, -18, 0), (30, 0, 3)))]
        plek(N, k, x, 430, 160, 190, 80, 172, hz, .5, na=lambda P: zonrand(stof_(P, i, 2), .5))
    t = 424 + (fb(2600, 2, 200, 9, 33, 4)[0] - .5) * 14; q = yy >= t[None]; g = fb(2600, HH, 70, 6, 41, 3); N[q] = np.dstack([trap(.44 + (g - .5) * .9, ['#2a0e12', '#4c1a18', '#7c3020', '#ac502c', '#d88044']), np.full((HH, 2600), 255.)])[q]
    # laag 6: schimmen voor de camera
    F_ = np.zeros((HH, 3600, 4)); don = Stof('#0c0408', '#14070c', '#1e0c12', '#2a121a', '#3a1c24', '#50282e')
    for i, x in enumerate(np.arange(140, 3600, 450)):
        k = Klei(); q = i % 4
        if q == 0: k.samen(3); [k.doos(-40 + j * 20, 14 - (j % 3) * 7, 0, 16, 14, 10, don, j * 13 % 30 - 14, rond=3) for j in range(5)]; k.apart()
        if q == 1: [k.pil((0, 30, 0), (math.cos(b) * 46, 14 + math.sin(b) * 46, 0), 2.6, .3, don) for b in np.linspace(-2.9, -.25, 15)]
        if q == 2: [k.pil((a, 24, 0), (a, -34, 0), 2.4, 2.2, don) for a in (-64, 0, 64)]; [k.pil((-70, y, 0), (70, y + 3, 0), .8, .8, don) for y in (-28, -12, 4)]; [(k.pil((a, y + 2.5, 0), (a + 5, y - 2, 0), .6, .2, don), k.pil((a + 5, y + 2.5, 0), (a, y - 2, 0), .6, .2, don)) for a in range(-60, 62, 15) for y in (-28, -12, 4)]
        if q == 3: k.samen(3); [k.bol(a, 6 + b, 0, 15, 20, 5, don, c) for a, b, c in ((-20, 6, -20), (6, -4, 8), (28, 10, 26), (0, -26, -16))]; k.apart()
        op(F_, k.beeld(190, 100, 95, 60, rand=False, naad=99), x - 190, HH - 96, None, 0, True)
    return L, S, A, B_, N, F_
def straatlamp_(k): k.buis((0, -84, 0), (0, 2, 0), 1.6, STAALD, 2.4); [k.doos(x, -84, 2, 5, 3, 2, LICHTW, rond=.4) for x in (-13, 0, 13)]; k.doos(0, -88, 0, 20, 1.2, 1.4, STAALD)
def mistlaag(w=1024, h=150): f = fb(w, h, 260, 40, 5, 5); y = np.arange(h)[:, None] / h; a = np.clip((f - .36) * 2.6, 0, 1) * np.sin(np.pi * y) ** 1.2; b = np.tile(B, (h // 4 + 1, w // 4))[:h, :w]; return np.dstack([np.full((h, w, 3), [232, 140, 84.]), np.floor(a * 7 + b) / 7 * 110])
