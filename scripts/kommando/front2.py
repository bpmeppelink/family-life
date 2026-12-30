# Decor van level 2: een Chinese havenstad bij nacht, in de regen. Zelfde lagen als front.py. Natte straten spiegelen wat erboven staat, neon geeft echt licht op zijn omgeving.
from front import *
from china import CNV, OPR, GROENV, FROOD, FGOUD, HELD_, gster, CN
from PIL import ImageFont, ImageDraw
LET = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
GEVEL = Stof('#0c0c14', '#191a26', '#2a2c3a', '#404250', '#5c5e6a', '#82848c', patroon=blokken); GEVEL2 = Stof('#120a10', '#26141c', '#40222a', '#5e363a', '#80504e', '#a87870', patroon=baksteen); LAKR = Stof('#24040a', '#4c0a10', '#801218', '#b42020', '#e04030', '#ff8860', ruis=.1); PANN = Stof('#06100e', '#0e2420', '#1a3c34', '#2c5a4c', '#4a806c', '#80b098', patroon=pannen); NEONL = Stof('#e06818', '#ffa838', '#ffd878', '#fff4c8', gloei=True); RL = Stof('#a00c0c', '#e02818', '#ff5838', '#ff9868', gloei=True); BLL = Stof('#0c6c90', '#28b0d0', '#80e8f0', '#d8ffff', gloei=True); BAMB = Stof('#1c1408', '#3c2c12', '#64501e', '#8c7434', '#b49c54', '#d8c888', ruis=.3, schaal=(1.4, 7, 1.4)); golf = lambda a, b, c, y: (y - .22 * (np.mod(a + 500, 7) < 2.4) + .12 * (np.mod(a + 500, 7) > 5), None)
KIST = [Stof(*q, patroon=golf, vlek=('#100806', '#28140c', '#482414', '#683820', '#885432', '#a87c58'), vs=(9, 5, 9), deel=.22, ruis=.16) for q in (('#1c0508', '#400c10', '#701618', '#a02420', '#c84434', '#e88468'), ('#04121a', '#0a2834', '#144454', '#246678', '#488c9c', '#88bcc4'), ('#1c1404', '#40300a', '#705414', '#a07c20', '#c8a43c', '#ecd080'), ('#0c1218', '#1c2830', '#34444c', '#526468', '#7c8c8c', '#b0bcb8'))]
def glansrand(A, kl, waar=0, k=.55): # randlicht van neon op alles wat naar die kant wijst
    m = A[..., 3] > 0; s = np.roll(m, 2, 1) if waar >= 0 else np.roll(m, -2, 1); q = m & ~s; q |= m & ~np.roll(m, 2, 0) & (B[np.arange(m.shape[0])[:, None] % 4, np.arange(m.shape[1])[None] % 4] < .5); A = A.copy(); A[q, :3] = A[q, :3] * (1 - k) + hx(kl) * k; return A
def licht(C, x, y, r, kl, k=.6, rond=False, plat=1.): # neonlicht valt op wat er al staat, in harde stappen
    h, w = C.shape[:2]
    for dx in (0, w, -w) if rond else (0,):
        x0, x1, y0, y1 = max(0, int(x + dx - r)), min(w, int(x + dx + r)), max(0, int(y - r * plat)), min(h, int(y + r * plat))
        if x1 <= x0 or y1 <= y0: continue
        Y, X = np.mgrid[y0:y1, x0:x1]; v = np.clip(1 - np.hypot(X - x - dx, (Y - y) / plat) / r, 0, 1) ** 1.6 * k; v = np.floor(v * 12 + B[Y % 4, X % 4]) / 12; d = C[y0:y1, x0:x1]; m = d[..., 3] > 0; g = d[..., :3]; d[..., :3] = np.where(m[..., None], np.minimum(255, g * (1 + v[..., None] * .7) + hx(kl) * v[..., None] * (.25 + g.mean(-1, keepdims=True) / 170)), g)
def letters(t, maat, staand=True):
    f = ImageFont.truetype(LET, maat); b = Image.new('L', ((maat + 2) * (1 if staand else len(t)), (maat + 2) * (len(t) if staand else 1))); d = ImageDraw.Draw(b)
    for i, c in enumerate(t): d.text((1, i * (maat + 2)) if staand else (i * (maat + 2) + 1, 0), c, 255, f)
    return np.array(b) > 110
def neon(C, x, y, t, kl, maat=22, staand=True, rond=False, haze=None, kk=0., bak='#100c16', gloed=1., kapot=False): # lichtbak met buisletters; x, y = linksboven in beeldpunten
    L = letters(t, maat, staand); h, w = L.shape; A = np.zeros((h + 12, w + 12, 4)); A[..., 3] = 255; A[..., :3] = hx(bak); A[:2] = A[-2:] = [*hx('#3a3440'), 255]; A[:, :2] = A[:, -2:] = [*hx('#3a3440'), 255]; q = np.zeros(A.shape[:2], bool); q[6:-6, 6:-6] = L; k0 = hx(kl)
    if kapot: q[6 + (h // len(t) if staand else 0):6 + (2 * h // len(t) if staand else h)] &= False
    rand = np.zeros_like(q); rand[3:-3, 3:-3] = True; rand[4:-4, 4:-4] = False; d = q.copy()
    for a in range(1, 5): e = q | np.roll(q, a, 0) | np.roll(q, -a, 0) | np.roll(q, a, 1) | np.roll(q, -a, 1); A[e & ~d, :3] = A[e & ~d, :3] * (.2 + a * .15) + k0 * (.8 - a * .15) * .7; d |= e
    A[rand, :3] = k0 * .8; A[q, :3] = np.minimum(255, k0 * .45 + 150); op(C, A, x, y, haze, kk, rond); licht(C, x + w / 2, y + h / 2, max(w, h) * 1.5, kl, .55 * gloed, rond)
def lampion(k, x, y, z=0, s=1.): k.pil((x, y - 9 * s, z), (x, y - 5 * s, z), .4, .4, FGOUD); k.bol(x, y, z, 6 * s, 5 * s, 6 * s, RL); k.buis((x, y - 5 * s, z), (x, y - 4 * s, z), 2.6 * s, FGOUD); k.buis((x, y + 4 * s, z), (x, y + 5 * s, z), 2.6 * s, FGOUD); k.pil((x, y + 5 * s, z), (x, y + 10 * s, z), .8 * s, .3 * s, FGOUD); [k.ring(x, y, z, 5.9 * s, .3 * s, LAKR, ry=a) for a in (-50, 0, 50)]
def lijn(k, x0, y0, x1, y1, n, z=6, door=14, s=.8): # slinger met lampionnen
    P = [(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + door * 4 * u * (1 - u)) for u in np.linspace(0, 1, 15)]; [k.pil((*a, z), (*b, z), .4, .4, GEWEER) for a, b in zip(P, P[1:])]
    for i in range(n): u = (i + .5) / n; lampion(k, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + door * 4 * u * (1 - u) + 9 * s, z, s)
def krul(k, x0, x1, y, h, d, st=None, punt=9): # dak met opgekrulde hoeken; y = dakrand
    st = st or PANN; m, b = (x0 + x1) / 2, (x1 - x0) / 2
    for i in range(7): u = i / 6; bb = b * (1 - u * .34); k.doos(m, y - 2 - h * u ** .8, -d * u * .7, bb, h / 9, d * (1 - u * .55), st, rx=30, rond=.6)
    for s in (-1, 1): k.samen(1.6).pil((m + s * b * .84, y - 1, d * .7), (m + s * (b + 4), y - 5, d * .8), 2.2, 1.7, LAKR).pil((m + s * (b + 4), y - 5, d * .8), (m + s * (b + 9), y - 5 - punt, d * .8), 1.7, .5, FGOUD).apart(); k.pil((m + s * b * .64, y - h - 2, 0), (m + s * (b + 2), y - 4, d * .7), 1.5, 1.7, LAKR)
    k.doos(m, y - h - 3, -d * .5, b * .66, 2, 2.4, LAKR, rond=.8); k.doos(m, y, d * .8, b, 1.7, 1.6, LAKR, rond=.5); [k.buis((x, y, d * .8 + 1), (x, y, d * .8 + 2.4), 1.2, FGOUD) for x in np.arange(x0 + 4, x1 - 2, 7)]
# ---------- stukken op het pad ----------
def straatlamp(k): k.buis((0, -80, 0), (0, 2, 0), 1.7, OPR, 2.8); k.pil((0, -78, 0), (14, -83, 3), 1.2, 1, OPR); k.pil((0, -78, 0), (-14, -83, 3), 1.2, 1, OPR); [(k.doos(q, -83, 3, 7, 1.5, 2.8, OPR, rond=.8), k.doos(q, -81.2, 3, 5.4, .7, 2.2, LICHTW2, rond=.3)) for q in (-17, 17)]; k.buis((0, -9, 0), (0, 0, 0), 3.8, OPR); [k.doos(q, -52, 1, 8, 13, .6, FROOD, rond=.3) for q in (-10, 10)]; [k.pil((q - 9, -66, 1), (q + 9, -66, 1), .7, .7, STAALD) for q in (-10, 10)]; [gster(k, q, -54, 2, 3.4) for q in (-10, 10)]; [k.doos(q, -45, 1.8, 4, .6, .5, FGOUD) for q in (-10, 10)]
LICHTW2 = Stof('#a8c0d0', '#d8ecf4', '#ffffff', gloei=True)
def vlag(k, h=88): # grote rode vlag die nat neerhangt en opwaait
    k.buis((0, -h, 0), (0, 2, 0), 1.4, STAAL, 1.8); k.bol(0, -h - 1, 0, 2.4, 2.4, 2.4, FGOUD); k.samen(1.4)
    for i in range(10): k.doos(3 + i * 4.6, -h + 18 + math.sin(i * .8) * 3 + i * .8, math.sin(i * 1.1) * 3, 2.9, 15 - i * .15, .7, FROOD, ry=math.cos(i * 1.1) * 32, rond=.4)
    k.apart(); gster(k, 13, -h + 13, 5, 5.4); [k.bol(23 + math.sin(a) * 3, -h + 14 + a * 3.2 - 5, 4.6, 1, 1, .6, FGOUD) for a in range(4)]; k.doos(0, -2, 0, 7, 3, 7, BETON, rond=.6)
def container(k, x, y, b, h, i): k.doos(x + b / 2, y - h / 2, -14, b / 2 - .4, h / 2 - .4, 16, KIST[i % 4], rond=.4); [k.doos(x + b / 2, y - q, 2.4, b / 2, 1.5, .8, STAALD, rond=.3) for q in (1.4, h - 1.4)]; [k.doos(x + q, y - h / 2, 2.4, 1.7, h / 2, .9, STAALD, rond=.3) for q in (1.7, b - 1.7)]; [k.pil((x + b - 6 - q * 5, y - 3, 3), (x + b - 6 - q * 5, y - h + 3, 3), .6, .6, STAAL) for q in (0, 1)] if b > 60 else None
def containers(k, b, top, hoger): h = top; n = max(1, round(b / 76)); [container(k, i * b / n, 0, b / n, h, i + int(b)) for i in range(n)]; [container(k, x, -top, bb, yy, 2 + int(x) % 2) for x, yy, bb in hoger]
def winkel(k, b, top, top2): # winkeltje met luifel, etalage en plat dak
    k.doos(b / 2 + 3, -top2 / 2, -18, b / 2 - 8, top2 / 2, 14, GEVEL2, rond=.4); k.doos(b / 2 + 3, -top2 + 1.4, -16, b / 2 - 5, 2, 17, BETON, rond=.5)
    [k.doos(x, y, -3.4, 8.6, 10, 1, HOUT, rond=.3) or 1 for x, y in ()]; hh = (top + top2) / 2
    for x in np.arange(24, b - 14, 25): raam(k, x, -hh, -3.6, 8, 9, True); k.doos(x, -hh + 11, -1, 10, 1, 3.4, STAALD); [k.pil((x - 9 + q * 4.5, -hh + 11, 2), (x - 9 + q * 4.5, -hh + 5, 2), .4, .4, STAALD) for q in range(5)]
    k.doos(b - 18, -hh + 3, 0, 6, 4.4, 4, STAAL, rond=.6); k.buis((b - 18, -hh + 3, 4), (b - 18, -hh + 3, 4.6), 3.2, OPR); k.doos(b / 2, -top + 2, -2, b / 2, 2, 15, STAALD, rond=.4); n = int(b / 9)
    for i in range(n): k.doos((i + .5) * b / n, -top + 7, 13, b / n / 2, 4.4, 1, LAKR if i % 2 else KREMW, rx=-24, rond=.5)
    k.doos(b * .36, -18, -3.4, b * .26, 14, 1, NEONL, rond=.4); [k.doos(b * .36 + q, -18, -2.4, .8, 14, 1, HOUT) for q in np.linspace(-b * .26, b * .26, 5)]; k.doos(b * .36, -19, -2, b * .26, .7, 1, HOUT); [k.bol(b * .16 + i * 9, -8 - (i % 3), -1, 3.4, 3.4, 2, (FROOD, BAMB, CNV)[i % 3]) for i in range(int(b * .046))]; deur(k, b * .8, 0, -3.4, 10, 19, LAKR); k.doos(b * .36, -3, 1, b * .27, 3, 4, HOUT, rond=.5); [lampion(k, x, -top + 20, 11, .9) for x in (b * .08, b * .66, b * .94)]
KREMW = Stof('#3c342c', '#6c6050', '#a09078', '#ccbc9c', '#ece0c4', '#fff8e4')
def poort(k): # erepoort met drie daken
    for x in (-52, -24, 24, 52): k.buis((x, -96 if abs(x) < 30 else -76, 0), (x, 0, 0), 4, LAKR, 4.4); k.doos(x, -5, 0, 7, 6, 7, BETON, rond=1); [k.buis((x, -q, 0), (x, -q - 2, 0), 4.9, FGOUD) for q in (14, 68)]
    for y, a, b in ((-84, -30, 30), (-66, -58, -20), (-66, 20, 58)): k.doos((a + b) / 2, y, 0, (b - a) / 2, 5, 3, LAKR, rond=.4); k.doos((a + b) / 2, y + 9, 0, (b - a) / 2, 2, 2.4, PANN, rond=.4); [k.doos(x, y, 3.2, 2, 2, .6, FGOUD, 45) for x in np.arange(a + 7, b - 4, 9)]
    krul(k, -36, 36, -98, 16, 11); krul(k, -66, -18, -76, 12, 9); krul(k, 18, 66, -76, 12, 9); k.doos(0, -94, 6, 20, 0, .1, FGOUD); [lampion(k, x, -50, 3, 1.15) for x in (-38, 38)]; [lampion(k, x, -62, 3, 1.) for x in (-12, 12)]
def theehuis(k, b, top, top2): # theehuis met twee gebogen daken; de dakranden zijn de platforms
    k.doos(b / 2, -top / 2, -18, b / 2 - 10, top / 2, 12, GEVEL2, rond=.4); [k.buis((x, -top, -2), (x, 0, -2), 3, LAKR, 3.4) for x in np.linspace(12, b - 12, 5)]
    for x in np.linspace(12, b - 12, 5)[:-1]: q = x + (b - 24) / 8; k.doos(q, -20, -5.4, (b - 24) / 8 - 4, 13, .8, NEONL, rond=.3); [k.doos(q + a, -20, -4.6, .7, 13, .8, HOUT) for a in np.linspace(-(b - 24) / 8 + 4, (b - 24) / 8 - 4, 5)]; [k.doos(q, -20 + a, -4.6, (b - 24) / 8 - 4, .7, .8, HOUT) for a in (-13, -6, 0, 6, 13)]
    k.doos(b / 2, -3, 0, b / 2 - 4, 3, 5, BETON, rond=.5); x0, x1 = 30, b - 30; k.doos(b / 2, -(top + top2) / 2 - 3, -20, b / 2 - 38, (top2 - top) / 2 + 3, 9, GEVEL2, rond=.4); [k.buis((x, -top2, -9), (x, -top - 6, -9), 2.2, LAKR) for x in np.linspace(42, b - 42, 4)]; [k.doos(x, -(top + top2) / 2 - 5, -10.6, 9, 8, .6, NEONL, rond=.3) or 0 for x in np.linspace(58, b - 58, 3)]; [k.doos(x + a, -(top + top2) / 2 - 5, -9.8, .7, 8, .7, HOUT) for x in np.linspace(58, b - 58, 3) for a in (-6, -2, 2, 6)]
    krul(k, 4, b - 4, -top + 2, 10, 13); krul(k, x0, x1, -top2 + 2, 17, 11, punt=12); [lampion(k, x, -top + 18, 11, 1.) for x in np.linspace(26, b - 26, 4)]
def leeuw(k): # stenen wachtleeuw
    k.doos(0, -7, 0, 13, 7, 9, BETON, rond=.8); k.doos(0, -14.6, 0, 15, 1.6, 10, BETON, rond=.6); S_ = PUIN; k.samen(2.6).bol(-4, -23, 0, 9, 8, 7, S_).bol(4, -29, 0, 6.4, 9, 6.4, S_).bol(6, -40, 0, 8, 8, 7.4, S_).pil((8, -28, 4), (10, -17, 4), 3, 2.6, S_).pil((8, -28, -4), (10, -17, -4), 3, 2.6, S_).bol(-9, -18, 5, 5, 3, 3, S_).bol(12, -38, 0, 4.4, 3.8, 5, S_).apart(); [k.bol(6 - 7 * math.cos(a), -40 - 8 * math.sin(a), 4 + 2 * math.cos(a * 2), 2.6, 2.6, 2.6, S_) for a in np.linspace(-.9, 1.8, 8)]; k.bol(12, -42, 4.4, 1.2, 1, 1, ZWART); k.doos(14, -35, 1, 2.4, .8, 4, ZWART); k.bol(11, -18.6, 7, 3, 3, 3, FGOUD)
def kraam(k): # noedelkraam met dampende pannen
    k.doos(0, -15, 0, 26, 9, 9, HOUT, rond=.6); k.doos(0, -24.6, 1, 28, 1.2, 11, STAAL, rond=.4); [k.buis((x, -7, 8), (x, -7, 10), 7, RUBBER, rond=1) for x in (-17, 17)]; [k.pil((x, -24, -6), (x, -54, -6), 1, 1, BAMB) for x in (-25, 25)]; [k.pil((x, -24, 9), (x, -50, 9), 1, 1, BAMB) for x in (-25, 25)]
    for i in range(8): k.doos(-24.5 + i * 7, -53, 2, 3.5, 1.4, 13, LAKR if i % 2 else KREMW, rx=-16, rond=.4)
    k.buis((-10, -31, 3), (-10, -25, 3), 6.4, STAALD); k.buis((-10, -32, 3), (-10, -31, 3), 6.8, STAAL); k.buis((7, -29, 3), (7, -25, 3), 5, STAALD); [k.samen(.5).bol(16 + i * 4, -27, 5, 2.6, 1.9, 2.6, KREMW).apart() for i in range(3)]; k.doos(0, -15, 9.6, 18, 6, .5, FROOD); [lampion(k, x, -41, 11, .8) for x in (-19, 19)]; k.bol(0, -46, 2, 2, 2.4, 2, NEONL)
def scooter(k): k.duw(0, 0, 0, 0); [k.buis((x, -7, -2), (x, -7, 2), 7, RUBBER, rond=1.4) or 0 for x in (-15, 15)]; [k.buis((x, -7, 2), (x, -7, 2.6), 3.6, STAAL) for x in (-15, 15)]; k.samen(1.4).doos(-10, -15, 0, 11, 5, 4, LAKR, rond=2).doos(2, -8, 0, 9, 1.6, 4, LAKR, rond=.8).pil((10, -9, 0), (7, -26, 0), 3.4, 2.4, LAKR).apart(); k.doos(-10, -21, 0, 9, 1.6, 3.6, SCHOEN, rond=1); k.pil((7, -26, -5), (6, -28, 6), .8, .8, STAALD); k.bol(10, -24, 0, 1.6, 2, 2, STAAL); k.doos(-20, -26, 0, 6.4, 6, 6, FGOUD, rond=1); k.pop()
def stop(k): k.buis((0, 0, 0), (0, -44, 0), 1.6, STAALD); k.buis((0, -48, 0), (0, -48, 1.6), 14, KREMW); k.buis((0, -48, 1.4), (0, -48, 2.4), 12.6, FROOD); [k.doos(-16 + i * 11, -7, 6, 5.4, 7, 3, FROOD if i % 2 else KREMW, 0, rond=.8) for i in range(4)]
def vaten(k): [(k.buis((x, y - 17, z), (x, y, z), 6.6, KIST[i]), [k.buis((x, y - q, z), (x, y - q - 1, z), 7.1, STAALD) for q in (1, 8, 15)]) for i, (x, y, z) in enumerate(((-16, 0, -4), (0, 0, 3), (15, 0, -5), (-8, -17.4, -3)))]
def bamboe(k, b, top, top2=None): # bamboesteiger met planken, gebonden met touw
    hh = max(top, top2 or 0) + 26; X = np.linspace(4, b - 4, 5)
    for z in (-14, 6): [k.pil((x, 3, z), (x + math.sin(x) * 1.6, -hh, z), 1.7, 1.3, BAMB) for x in X]
    for y in [q for q in (top, top2, hh - 5, top * .5) if q]: k.pil((-4, -y + 3, 8), (b + 4, -y + 3.6, 8), 1.5, 1.5, BAMB); [k.bol(x, -y + 3.4, 8, 2.1, 2.1, 1.6, TOUW2) for x in X]
    [k.pil((X[i], 0, 8), (X[i + 1], -top, 8), 1.2, 1.2, BAMB) for i in (0, 2)]; k.pil((X[2], 0, 8), (X[1], -top, 8), 1.2, 1.2, BAMB); k.pil((X[4], 0, 8), (X[3], -top, 8), 1.2, 1.2, BAMB); k.doos(b / 2, -top + 1.4, -3, b / 2, 1.5, 12, HOUT, rond=.4)
    if top2: k.doos(80, -top2 + 1.4, -3, 50, 1.5, 12, HOUT, rond=.4)
    k.samen(1); [k.doos(X[2] + 6 + i * 6.4, -hh + 18 + math.sin(i) * 1.4, -12 + math.sin(i * 1.7), 3.6, 17, .5, GROENZ, ry=math.sin(i * 1.7) * 20, rond=.3) for i in range(9)]; k.apart(); lampion(k, 8, -top + 16, 9, .9); lampion(k, b - 8, -top + 16, 9, .9)
TOUW2 = Stof('#2c2010', '#5c4828', '#8c7448', '#bca878'); GROENZ = Stof('#081410', '#10281e', '#1c4030', '#2e5c46', '#4c8064', '#7cac8c', ruis=.2)
def bus(k): # uitgebrande stadsbus
    k.samen(1).doos(0, -27, -4, 62, 20, 13, WRAKST, rond=3).apart(); k.doos(0, -47, -4, 60, 1.4, 12, WRAKST); [k.doos(-50 + i * 17, -34, 9, 6.8, 7.4, 1, ZWART, rond=.8) for i in range(6)]; k.doos(52, -25, 9, 5.4, 15, 1, ZWART, rond=.6); [k.pil((-54 + i * 34, -40, 10), (-48 + i * 34, -28, 10), .5, .4, HELD_) for i in range(3)]; k.doos(-4, -18, 9.2, 48, 2.2, .8, LAKR, rond=.3); [k.buis((x, -8, 5), (x, -8, 9.4), 9, RUBBER, rond=1.4) for x in (-38, 34)]; [k.buis((x, -8, 9), (x, -8, 10), 4.6, WRAKST) for x in (-38, 34)]; k.doos(61, -14, 0, 2, 4, 12, STAALD, 6); k.bol(60, -16, 8, 1.6, 2, 2, STAALD)
def kraan(k, h=214): # poot van een havenkraan, de top valt buiten beeld
    G_ = KIST[2]
    for x in (-34, 34): k.doos(x, -h / 2, 0, 4.4, h / 2, 5, G_, rond=.5); k.doos(x, -7, 0, 12, 5, 8, STAALD, rond=1); [k.buis((x + q, -4, 6), (x + q, -4, 9), 4, RUBBER) for q in (-7, 7)]
    for i in range(3): y0, y1 = -20 - i * 60, -80 - i * 60; k.doos(0, y1, 0, 34, 2.6, 3.4, G_, rond=.4); k.pil((-34, y0, 0), (34, y1, 0), 1.9, 1.9, G_); k.pil((34, y0, 0), (-34, y1, 0), 1.9, 1.9, G_)
    [k.pil((40, -10 - i * 7, 5), (46, -10 - i * 7, 5), .5, .5, STAAL) for i in range(28)]; [k.pil((q, -6, 5), (q, -h, 5), .6, .6, STAAL) for q in (40, 46)]; k.bol(-34, -84, 6, 2.6, 2.6, 2, RL); k.bol(34, -144, 6, 2.6, 2.6, 2, RL)
ZET2 = {'straatlamp': straatlamp, 'vlag': vlag, 'poort': poort, 'leeuw': leeuw, 'kraam': kraam, 'scooter': scooter, 'stop': stop, 'vaten': vaten, 'bus': bus, 'kraan': kraan}
def grond(C, M, schim, lampen):
    L = M['lang'] * S2; X = np.arange(L); G = (np.interp(X / S2, *zip(*M['grond'])) + BOVEN) * S2; Y = np.arange(HH)[:, None]; a = fb(L, HH, 110, 8, 4, 4, False); b = fb(L, HH, 18, 5, 9, 3, False); c = fb(L, HH, 4, 3, 12, 2, False); bov = G - 5; voor = G + RAND_ * S2; d = Y - bov; u = d / (voor - bov); m = d >= 0; e = Y - voor
    # kademuur: betonplaten, roestsporen, mos, leidingen en een geel-zwarte rand
    v = .5 - e / 260 + (a - .5) * .5 + (b - .5) * .5 + (c - .5) * .22; v -= .3 * (np.mod(X, 168) < 3)[None] + .3 * (np.abs(np.mod(e, 74) - 70) < 1.6); v += .12 * (np.mod(X, 168) == 4)[None]; K = trap(v, ['#050609', '#0b0d12', '#13161d', '#1d222a', '#2a3038', '#3a4148', '#4f565a']); st = fb(L, 2, 7, 7, 14, 2, False)[0]; q = (st > .66) & (e > 12) & (e < 40 + st * 90); K = np.where((q & (b > .34))[..., None], K * .5 + np.array([92, 40, 20.]) * .5, K); q = (a > .62) & (e > 50); K = np.where(q[..., None], K * .6 + np.array([18, 40, 30.]) * .4, K)
    for y, r, kl in ((44, 7, ('#0a0d12', '#1c242c', '#34424c', '#5a6c74')), (62, 4, ('#1c0608', '#48100e', '#7c201a', '#b04434'))): t = (e - y) / r + (st - .5) * .1; q = np.abs(t) < 1; K[q] = trap(np.clip(.75 - np.abs(t + .4) * .8 + (c - .5) * .3, 0, 1), kl)[q]; q &= (np.mod(X, 150) < 9)[None]; K[q] = K[q] * .5 + 20
    for x in range(260, L, 620): h_ = np.hypot(X - x, e - 30); q = (h_ < 25) & (h_ > 11); K[q] = trap(np.clip(.8 - np.abs(h_ - 18) / 12 - (e - 14) / 60 + (c - .5) * .3, 0, 1), ['#040405', '#0c0c0f', '#18181c', '#2a2a30', '#44444c'])[q]
    rnd = (e >= 0) & (e < 11); K[rnd] = np.where((np.mod(X + e, 30) < 15)[..., None], trap(.62 - e / 24 + (b - .5) * .8, ['#3c2804', '#785008', '#b88010', '#e8b020']), trap(.4 + (b - .5) * .6, ['#06060a', '#101016', '#1e1e26']))[rnd]
    # nat asfalt met tegels, plassen en spiegeling van alles wat erboven staat
    W_ = trap(.42 - (u - .3) * .2 + (a - .5) * .5 + (b - .5) * .3 + (c - .5) * .2, ['#0a0c14', '#121622', '#1c2230', '#2a3242', '#3c4656', '#566070']); W_ = np.where(((np.abs(np.mod(X[None] + (u - .5) * -30, 84)) < 2) | (np.abs(u - .5) < .035))[..., None], W_ * .6, W_); nat = np.clip((a * .8 + b * .4 - .42) * 2.6, .16, .92); op_ = np.clip(Y - G, 0, 40)
    ry = np.clip(G - op_ * 5.4 - 2, 0, HH - 1).astype(int); rx = np.clip(X[None] + ((b - .5) * 12).astype(int), 0, L - 1); sm = np.zeros((HH, L, 3)); n_ = np.zeros((HH, L, 1)); L_ = 9
    for j in range(L_): yy = np.clip(ry - j * 5, 0, HH - 1); s = C[yy, rx]; h = (s[..., 3:] > 0) * (1 + s[..., :3].max(-1, keepdims=True) / 60); sm += s[..., :3] * h; n_ += h
    sp = np.where(n_ > 0, sm / np.maximum(n_, 1), 0) * 1.1 + np.array([22, 14, 30.]); W_ = W_ * (1 - nat[..., None] * .8) + sp * nat[..., None] * .95; sch = np.zeros((HH, L), bool)
    for (x0, voet, mas) in schim:
        h, w = mas.shape; xs = np.arange(max(0, x0), min(L, x0 + w)); w0 = mas[max(0, h - 14):, :].any(0); yy = np.arange(int(voet - 5), int(min(HH, voet + 7))); sch[np.ix_(yy, xs)] |= w0[None, xs - x0]
    W_ = np.where(sch[..., None], W_ * .5, W_); gl = (nat > .6) & (c > .74) & (b > .5); W_[gl] = np.minimum(255, W_[gl] * 1.5 + 26)
    for x, y, r, kl in lampen: # vlek van een lamp op de natte straat
        v = np.clip(1 - np.abs(X - x) / (r * 1.1), 0, 1)[None] ** 1.5 * (.35 + .65 * (b > .46)) * nat; v = np.floor(v * 7 + b) / 7 * .62; W_ = np.minimum(255, W_ + v[..., None] * hx(kl))
    lip = (u > .93) & (u < 1.02); W_[lip] = np.minimum(255, W_[lip] * 1.4 + 18); C[m] = np.dstack([np.where((e < 0)[..., None] | lip[..., None], W_, K), np.full((HH, L), 255.)])[m]
KL = {'r': '#ff3c28', 'g': '#ffb040', 'w': '#b8d8f0', 'c': '#30d0e8'}
def nat_(A, zaad): # natte bovenkanten glimmen, onderkanten vies
    m = A[..., 3] > 0; r = fb(m.shape[1], m.shape[0], 9, 5, zaad, 2, False); A = A.copy(); top = m & ~np.roll(m, 2, 0) & (r > .36); A[top, :3] = np.minimum(255, A[top, :3] * .7 + np.array([84, 98, 128.])); return A
def voorgrond(M):
    L = M['lang'] * S2; C = np.zeros((HH, L, 4)); schim = []; borden = []
    for z, q in enumerate(M['bouw']):
        n, x = q[0], q[1]; b = q[3] if len(q) > 3 else 0; gy = np.interp(x + b / 2, *zip(*M['grond'])); k = Klei(); w, ox = (int(b + 80), 40) if b else (330, 110)
        if n == 'containers': containers(k, b, gy - q[2], [(a, q[2] - y, bb) for a, y, bb in q[4]])
        elif n in ('winkel', 'theehuis'): {'winkel': winkel, 'theehuis': theehuis}[n](k, b, gy - q[2], gy - q[4])
        elif n == 'bamboe': bamboe(k, b, gy - q[2], gy - q[4] if len(q) > 4 else None)
        else: ZET2[n](k)
        A = k.beeld(w, 250, ox, 236, diep=80); A = vuil(A, z + 5, 5 if b or n == 'bus' else 0, 1 if n in ('containers', 'winkel') else 0, 0, .3); A = nat_(A, z); x0, y0 = int((x - ox) * S2), int((gy + BOVEN - 236 + 1) * S2); schim.append((x0, (gy + BOVEN) * S2, A[:236 * S2, :, 3] > 0)); op(C, A, x0, y0); Y0 = (gy + BOVEN) * S2; X0 = x * S2
        if n == 'winkel': t2 = gy - q[4]; borden += [(X0 + int(b * S2) - 40, Y0 - t2 * S2 - 28, '酒店', ('#ff3c28', '#30d0e8')[x > 1500], 24, True), (X0 + 60, Y0 - t2 * S2 - 34, ('好味面馆', '海港茶楼')[x > 1500], ('#ffb040', '#ff4870')[x > 1500], 22, False)]
        if n == 'poort': borden.append((X0 - 46, Y0 - 84 * S2 - 16, '红港门', '#ff4830', 22, False))
        if n == 'theehuis': borden.append((X0 + b - 30, Y0 - (gy - q[4]) * S2 - 46 + 12, '茶楼', '#ff5030', 22, False))
        if n == 'kraam': borden.append((X0 - 16, Y0 - 66 * S2, '面', '#ff5038', 22, True))
        if n == 'stop': D = letters('停', 32); yy, xx = np.nonzero(D); C[(Y0 - 48 * S2 - 18 + yy).astype(int), (X0 - 17 + xx).astype(int), :3] = hx('#f8f0e0')
        if n == 'containers':
            for i, t in enumerate(('COSMAR 40', '海运')): D = letters(t, 14 if i == 0 else 18, False) if i else letters(t, 14, False)[:, :]; yy, xx = np.nonzero(D); xx = (xx * (.62 if i == 0 else 1)).astype(int); C[(Y0 - (gy - q[2]) * S2 + 26 + yy).astype(int), np.clip(X0 + 22 + i * 126 + xx, 0, L - 1).astype(int), :3] = C[(Y0 - (gy - q[2]) * S2 + 26 + yy).astype(int), np.clip(X0 + 22 + i * 126 + xx, 0, L - 1).astype(int), :3] * .35 + np.array([200, 196, 184.]) * .6
    for (x, y, t, kl, mt, st) in borden: neon(C, int(x), int(y), t, kl, mt, st, gloed=.62)
    lampen = [(x * S2, (np.interp(x, *zip(*M['grond'])) + dy + BOVEN) * S2, r * S2, KL[kl]) for x, dy, kl, r, *_ in M['licht']]
    for x, y, r, kl in lampen: licht(C, x, y, r, kl, .5)
    grond(C, M, schim, lampen); return C
# ---------- lucht en verte ----------
def verte(M):
    r = np.random.default_rng(21); w = 1500; Y = np.arange(HH)[:, None] / HH; X = np.arange(w)[None] / w; f = fb(w, HH, 420, 120, 3, 5); f2 = fb(w, HH, 150, 46, 8, 5); f3 = fb(w, HH, 36, 12, 5, 3); gl = np.exp(-((X - .34) / .22) ** 2) + .7 * np.exp(-((X - .84) / .16) ** 2)
    v = np.clip((Y - .06) / .66, 0, 1) ** 1.35; L = trap(v * (.55 + .45 * gl) + (f - .5) * .12, ['#070812', '#0c0d1e', '#14122c', '#201838', '#341c42', '#541f42', '#80263a', '#b03a30', '#d86030', '#f09048'], .9); wo = f * .66 + f2 * .5 + f3 * .14 - .6 + (.4 - np.abs(Y - .26)) * .3; ond = np.clip((np.roll(f2 + f * .7, -12, 0) - (f2 + f * .7)) * 8 + .3, 0, 1); lic = ond * (.25 + .75 * np.clip((Y - .04) * 2, 0, 1)) * (.5 + .7 * gl) + (1 - np.clip(wo * 7, 0, 1)) * .16; Cc = trap(np.clip(lic, 0, 1), ['#06070e', '#0b0c18', '#131326', '#1e1a34', '#301f40', '#4c2444', '#782c40', '#a83c38', '#d86438'], .8); L[wo > 0] = Cc[wo > 0]; L = np.dstack([L, np.full(L.shape[:2], 255.)])
    def toren(A, x, b, h, y0, kl, zaad, lampk=.3, kleuren=('#f8b850', '#e88830', '#9cc8d8', '#d84838'), top=0, neonr=None): # wolkenkrabber met verlichte ramen
        q = np.random.default_rng(zaad); W1 = A.shape[1]; x0, y1 = int(x - b), int(y0 - h); xs = np.arange(x0, x0 + 2 * b) % W1
        def vak(a0, a1, c0, c1, c): A[max(0, int(c0)):int(c1), np.arange(int(a0), int(a1)) % W1] = [*hx(c), 255]
        t = np.clip(np.linspace(1.25, .55, 2 * b), 0, 2); A[max(0, y1):HH, xs] = np.dstack([hx(kl)[None, None] * t[None, :, None] * np.ones((HH - max(0, y1), 1, 1)), np.full((HH - max(0, y1), 2 * b), 255.)]); stap = 6 if b < 30 else 8
        for yy in range(y1 + 8, HH, stap + 2):
            aan = q.random() < .16
            for xx in range(x0 + 4, x0 + 2 * b - 4, stap):
                if q.random() < (.85 if aan else lampk): vak(xx, xx + stap - 3, yy, yy + stap - 4, kleuren[int(q.random() ** 1.7 * len(kleuren))])
        if top == 1: [vak(x - b * (1 - i / 6), x + b * (1 - i / 6), y1 - 6 * (i + 1), y1 - 6 * i, kl) for i in range(6)]
        if top == 2: vak(x - 1, x + 2, y1 - 46, y1, kl); vak(x - 2, x + 3, y1 - 48, y1 - 45, '#ff3020')
        if top == 3: vak(x - b - 4, x + b + 4, y1 - 5, y1, kl); vak(x - b * .5, x + b * .5, y1 - 16, y1 - 5, kl)
        if neonr: vak(x0, x0 + 2, y1, y0, neonr); vak(x0 + 2 * b - 2, x0 + 2 * b, y1, y0, neonr); vak(x0, x0 + 2 * b, y1, y1 + 2, neonr)
    def nevel(A, y0, dik, kl, z, k=.7): W1 = A.shape[1]; d = np.clip((np.arange(HH)[:, None] - y0) / dik, 0, 1) * (k * .55 + k * .7 * fb(W1, HH, 160, 26, z)); d = np.floor(np.clip(d, 0, 1) * 10 + B[np.arange(HH)[:, None] % 4, np.arange(W1)[None] % 4]) / 10; m = A[..., 3] > 0; A[..., :3] = np.where(m[..., None], A[..., :3] * (1 - d[..., None]) + hx(kl) * d[..., None], 0)
    # laag 1: skyline met televisietoren
    S = np.zeros((HH, 1300, 4)); [toren(S, i * 32 + r.uniform(-9, 9), int(r.uniform(10, 24)), r.uniform(60, 190) * (1.25 if i % 7 == 3 else 1), 430, ('#1c1a34', '#241c38', '#191a30')[i % 3], i, .26, top=int(r.integers(4))) for i in range(41)]
    for x in (300, 960): # toren met bollen
        for yy in range(70, 430): b = 3 + (yy - 70) / 360 * 7; S[yy, int(x - b):int(x + b)] = [*hx('#2c2040'), 255]
        for cy, R in ((170, 17), (290, 25), (110, 8)): Yy, Xx = np.mgrid[-R:R + 1, -R:R + 1]; m = Yy ** 2 + Xx ** 2 <= R * R; c = trap(np.clip(.7 - (Yy - Xx * .4) / R * .4, 0, 1), ['#4c1430', '#84203c', '#c83c40', '#ff7850']); s = S[cy - R:cy + R + 1, x - R:x + R + 1]; s[m] = np.dstack([c, np.full(m.shape, 255.)])[m]; S[cy - 1:cy + 2, x - R:x + R] = [255, 208, 120, 255]
        S[24:70, x - 1:x + 2] = [*hx('#3c2c50'), 255]; S[22:26, x - 2:x + 3] = [255, 60, 40, 255]
    nevel(S, 250, 190, '#7c2c44', 4, .8)
    # laag 2: torens met neon, havenkranen, pagodedaken
    A = np.zeros((HH, 1800, 4)); hz = '#3a2444'
    for i in range(24): toren(A, i * 75 + r.uniform(-16, 16), int(r.uniform(20, 38)), r.uniform(80, 230), 440, ('#1a1a30', '#221c34', '#161a2c')[i % 3], 90 + i, .3, top=int(r.integers(4)), neonr=(None, '#c83028', None, '#d89838', None, '#2890a8')[i % 6])
    for i, (x, s) in enumerate(((180, 1.), (820, 1.25), (1380, .9))): # pagode
        k = Klei(); [(k.doos(0, -14 - j * 24 * s, 0, (24 - j * 4) * s, 12 * s, 9, GEVEL2), [k.doos(a * s, -13 - j * 24 * s, 9.4, 2.6 * s, 6 * s, .8, NEONL) for a in np.arange(-18 + j * 4, 20 - j * 4, 8)], krul(k, -(32 - j * 4) * s, (32 - j * 4) * s, -(22 + j * 24) * s, 9 * s, 10, punt=7 * s)) for j in range(5)]; k.pil((0, -126 * s, 0), (0, -150 * s, 0), 2, .5, FGOUD); plek(A, k, x, 420, 120, 230, 60, 215, hz, .36)
    for i, x in enumerate((520, 1130, 1640)): # havenkraan
        k = Klei(); [k.pil((a, 0, 0), (a * .8, -96, 0), 2.6, 2.2, KIST[i % 3]) for a in (-20, 20)]; k.doos(0, -98, 0, 24, 4, 5, KIST[i % 3]); k.pil((-46, -98, 0), (76, -98, 0), 2.6, 2.4, KIST[i % 3]); k.pil((0, -98, 0), (0, -134, 0), 2.2, 1.6, KIST[i % 3]); k.pil((0, -132, 0), (72, -100, 0), .7, .7, STAALD); k.pil((0, -132, 0), (-44, -100, 0), .7, .7, STAALD); k.doos(40, -92, 0, 4, 4, 4, STAALD); k.pil((40, -90, 0), (40, -58, 0), .5, .5, STAALD); k.doos(40, -52, 0, 14, 6, 6, KIST[(i + 1) % 4]); [k.bol(a, b, 5, 1.8, 1.8, 1.4, RL) for a, b in ((0, -135), (76, -100), (-46, -100))]; plek(A, k, x, 430, 170, 170, 70, 160, hz, .4)
    for x, t, kl, y in ((60, '龙光', '#ff4030', 230), (330, '海天酒店', '#ffb040', 190), (640, '东风', '#ff4030', 250), (960, '红星', '#ff5038', 200), (1240, '港城', '#30c8e0', 240), (1500, '金龙', '#ffb040', 214)): neon(A, x, y, t, kl, 20, True, True, hz, .16)
    nevel(A, 330, 130, '#4c2648', 14, .7)
    # laag 3: straat aan de overkant: winkels, balkons, was, neon en slingers
    B_ = np.zeros((HH, 2200, 4)); hz = '#241c34'; tek = ['面馆', '酒吧', '茶庄', '药店', '旅社', '大排档', '金店', '钟表', '海鲜', '网吧', '书店']; bord = []
    for i in range(16):
        if i % 4 == 3: continue
        x = i * 137 + 60; b = (96, 116, 104, 128)[i % 4]; h = (88, 66, 112, 74, 100)[i % 5]; k = Klei(); k.doos(0, -h / 2, -6, b / 2 * .8, h / 2, 12, (GEVEL, GEVEL2)[i % 2], rond=.4); bb = b * .4
        for c in np.arange(-h + 14, -34, 21):
            for a in np.arange(-bb + 9, bb - 4, 16): ln = r.random() < .5; k.doos(a, c, 6.4, 5, 6.4, .7, HOUT); k.doos(a, c, 7, 4, 5.4, .7, (NEONL if r.random() < .8 else BLL) if ln else ZWART); r.random() < .34 and k.doos(a, c + 8, 9, 5, 2, 3, STAAL, rond=.5)
            k.doos(0, c + 9.6, 8, bb, .9, 3, BETON)
        k.doos(0, -17, 6.6, bb - 4, 13, .8, NEONL if i % 3 else LAKR, rond=.3); [k.doos(a, -17, 7.6, 1, 14, .8, OPR) for a in np.linspace(-bb + 4, bb - 4, 6)]; [k.doos(-bb + 4 + j * 8, -32, 11, 4, 2.6, 5, LAKR if j % 2 else KREMW, rx=-20) for j in range(int(bb * 2 / 8))]
        if i % 5 == 2: krul(k, -bb - 6, bb + 6, -h + 2, 14, 12)
        else: k.doos(0, -h, -4, bb + 2, 2, 14, BETON); k.buis((bb * .4, -h - 16, 0), (bb * .4, -h - 2, 0), 7, STAALD); [k.pil((-bb * .5 + j * 5, -h, 0), (-bb * .5 + j * 5, -h - 14 - j * 4, 0), .5, .4, STAALD) for j in range(3)]
        plek(B_, k, x, 424, 150, 190, 75, 172, hz, .52, na=lambda P: nat_(vuil(P, i + 40, 2, 1, 0, .3), i)); bord.append((int(x + bb * S2 - 8), 424 - h * S2 + 26, tek[i % len(tek)], ('#ff3c28', '#ffb040', '#ff3868', '#30c8e0', '#ff5028')[i % 5], 20 + (i % 3) * 3))
    for i in range(5): k = Klei(); lijn(k, -68, -74 - i % 3 * 8, 68, -80 + i % 2 * 12, 6, 8, 12, .9); plek(B_, k, i * 440 + 130, 424, 160, 190, 80, 172, hz, .1)
    for i, (x, y, t, kl, mt) in enumerate(bord): neon(B_, x, y, t, kl, mt, True, True, hz, .14, kapot=i % 7 == 5)
    yy = np.arange(HH)[:, None]; m = yy >= 420; g = fb(2200, HH, 60, 5, 31, 3); spg = B_[np.clip(420 - (yy - 420) * 2, 0, HH - 1), (np.arange(2200)[None] + (g * 9).astype(int)) % 2200]; W_ = trap(.3 + (g - .5) * .8, ['#0a0a14', '#12121e', '#1c1a2a', '#2a2438']); W_ = W_ * .6 + spg[..., :3] * .5 * (g > .4)[..., None]; q = np.broadcast_to(m, (HH, 2200)); B_[q] = np.dstack([W_, np.full((HH, 2200), 255.)])[q]; nevel(B_, 330, 150, '#3c2040', 24, .5)
    # laag 4: spullen vlak achter de straat
    N = np.zeros((HH, 2600, 4)); hz = '#0e0b18'
    for i, (x, q) in enumerate(((90, 'hek'), (330, 'kisten'), (560, 'vaten'), (700, 'lantaarn'), (900, 'hek'), (1130, 'kisten'), (1330, 'boom'), (1500, 'scooter'), (1660, 'lantaarn'), (1840, 'hek'), (2060, 'kisten'), (2260, 'boom'), (2440, 'kraam'))):
        k = Klei()
        if q == 'hek': [k.pil((a, 2, 0), (a, -52, 0), 1.6, 1.4, STAALD) for a in (-54, -18, 18, 54)]; [k.pil((-54 + j * 6, -4, 0), (-54 + j * 6 + 46, -50, 0), .35, .35, STAALD) for j in range(-7, 18) if -54 <= -54 + j * 6 + 23 <= 54]; [k.pil((-54 + j * 6 + 46, -4, 0), (-54 + j * 6, -50, 0), .35, .35, STAALD) for j in range(-7, 18) if -54 <= -54 + j * 6 + 23 <= 54]; k.doos(6, -30, 2, 20, 9, .7, LAKR)
        if q == 'kisten': container(k, -48, 0, 96, 40, i); i % 2 and container(k, -30, -40, 70, 38, i + 1)
        if q == 'lantaarn': straatlamp(k)
        if q == 'boom': [k.pil((0, 0, 0), (2, -60, 0), 3.4, 2.4, STAM2)]; k.samen(3); [k.bol(r.normal(2, 16), -66 + r.normal(0, 9), r.normal(0, 6), r.uniform(8, 14), r.uniform(6, 9), 8, D_.DEN) for _ in range(12)]; k.apart(); [lampion(k, a, -44 - abs(a) * .3, 8, .8) for a in (-18, 0, 19)]
        if q in ('vaten', 'scooter', 'kraam'): ZET2[q](k)
        plek(N, k, x, 430, 160, 190, 80, 172, hz, .5, na=lambda P: glansrand(nat_(vuil(P, i + 80, 1, 0, 0, .3), i), ('#d84838', '#d89040', '#38a0b8')[i % 3], 1 if i % 2 else -1, .4))
    q = np.broadcast_to(yy >= 428, (HH, 2600)); g = fb(2600, HH, 70, 6, 41, 3); W_ = trap(.34 + (g - .5) * .9, ['#07080e', '#0d0f18', '#161824', '#232434', '#343248']); N[q] = np.dstack([W_, np.full((HH, 2600), 255.)])[q]
    # laag 6: schimmen voor de camera
    F_ = np.zeros((HH, 3600, 4)); don = Stof('#040408', '#08080e', '#0e0e16', '#161620', '#20202c', '#2e2c3a'); rdon = Stof('#200406', '#400a0c', '#6c1412', '#98241c', gloei=True)
    for i, x in enumerate(np.arange(140, 3600, 450)):
        k = Klei(); q = i % 4
        if q == 0: [k.pil((a, 20, 0), (a, -36, 0), 2.4, 2.2, don) for a in (-64, 0, 64)]; [k.pil((-66, y, 0), (66, y, 0), 1.4, 1.4, don) for y in (-34, -14, 6)]
        if q == 1: [k.doos(-30 + j * 32, 2 - (j % 2) * 5, 0, 15, 15, 12, don, j * 5 - 4, rond=1) for j in range(3)]
        if q == 2: [k.buis((a, -14 + b, 0), (a, 24, 0), 12, don) for a, b in ((-24, 0), (3, 7), (28, -3))]
        if q == 3: [k.samen(1).bol(a, -8 + b, 0, 11, 9.4, 11, rdon).apart() for a, b in ((-26, 0), (24, 6))]; [k.pil((a, -34, 0), (a, -16, 0), .8, .8, don) for a in (-26, 24)]; k.pil((-70, -40, 0), (70, -32, 0), 1, 1, don)
        op(F_, k.beeld(190, 100, 95, 60, rand=False, naad=99), x - 190, HH - 96, None, 0, True)
    return L, S, A, B_, N, F_
def mistlaag(w=1024, h=150): f = fb(w, h, 260, 46, 5, 5); y = np.arange(h)[:, None] / h; a = np.clip((f - .36) * 2.6, 0, 1) * np.sin(np.pi * y) ** 1.2; b = np.tile(B, (h // 4 + 1, w // 4))[:h, :w]; return np.dstack([np.full((h, w, 3), [104, 62, 92.]), np.floor(a * 7 + b) / 7 * 120])
