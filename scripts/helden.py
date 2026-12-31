# Maakt de grote plaatjes van de vijf andere karakters uit de aangeleverde plaatjes met vijf aanzichten (witte achtergrond).
# Per karakter in src/images/held/<id>: eigen.webp = portret, eigen-los.webp = zonder achtergrond, en van allebei een -kus;
# daarnaast hetzelfde voor de pakken die iedereen kan kopen: het lijf van Frans in dat pak met hun eigen hoofd erop.
# Gebruik: python3 scripts/helden.py <map met karakter-2..6-origineel.jpeg> [id,id]
import os, sys
from collections import deque
BRON = sys.argv[1]; WIE = sys.argv[2].split(',') if len(sys.argv) > 2 else None; ARG = sys.argv[:]; sys.argv = sys.argv[:1]
from outfits import *
from petten import PETTEN, embleem
W2, H2 = 366, 429
# n = nummer van het plaatje, d = verschuiving zodat de ogen op (117, 86) komen, kin = kaaklijn (in de maat van het uitgeknipte plaatje),
# haar = kleuren van losse krullen, huid = [schaduw, basis], top = bovenkant en breed = breedte van het hoofd, merk = kledingmerk dat we wegpoetsen
HELD = {
    'bjorn': dict(n=2, d=(1, -6), haar=('#4c3014', '#b88440', '#e0b468'), huid=['#d08c70', '#f0b498'], top=15, breed=102, merk=[(153, 191, 178, 204, 0, 24)], kin=[(0, 0), (254, 0), (254, 98), (161, 100), (155, 108), (149, 120), (140, 130), (128, 136), (108, 136), (97, 130), (89, 119), (83, 106), (74, 100), (0, 98)]),
    'joey': dict(n=3, d=(-7, -6), haar=('#140c0c', '#2c2020', '#4c3830'), huid=['#a86440', '#cc8860'], top=19, breed=80, merk=[(132, 176, 168, 199, 0, 25)], kin=[(0, 0), (254, 0), (254, 98), (148, 99), (142, 103), (138, 115), (126, 126), (112, 131), (94, 125), (84, 115), (80, 104), (72, 99), (0, 98)]),
    'jordy': dict(n=4, d=(8, 8), haar=('#3c2818', '#8c6c44', '#b89464'), huid=['#cc8c70', '#ecb090'], top=31, breed=80, merk=[], kin=[(0, 0), (254, 0), (254, 107), (165, 108), (157, 111), (152, 124), (143, 136), (126, 143), (107, 136), (99, 125), (94, 112), (85, 108), (0, 107)]),
    'maarten': dict(n=5, d=(-1, -19), haar=('#4c4844', '#a8a298', '#d8d4cc'), huid=['#c88060', '#eca884'], top=12, breed=84, merk=[], kin=[(0, 0), (254, 0), (254, 84), (158, 85), (152, 96), (150, 114), (142, 130), (129, 138), (117, 141), (102, 138), (90, 130), (81, 115), (79, 96), (73, 85), (0, 84)]),
    'baspeter': dict(n=6, d=(0, -15), haar=('#2c1c10', '#644428', '#8c6440'), huid=['#c47c58', '#ecac84'], top=11, breed=80, merk=[], kin=[(0, 0), (254, 0), (254, 99), (157, 100), (152, 103), (147, 104), (143, 114), (134, 126), (118, 131), (100, 125), (90, 115), (86, 104), (78, 98), (0, 97)]),
}
def uitknippen(h):
    im = Image.open(f'{BRON}/karakter-{h["n"]}-origineel.jpeg').convert('RGB'); dx, dy = h['d']; q = np.array(im.crop((30, 40, 284, 360))).astype(float)
    for a, b, c, e, u, v in h['merk']: # logo weg: vul met de stof (dx, dy) ernaast
        q[b:e, a:c] = q[b + v:e + v, a + u:c + u]
    licht = q.min(2) > 218; R, C = licht.shape; weg = np.zeros((R, C), bool); rij = deque([(0, x) for x in range(C)] + [(y, x) for y in range(120) for x in (0, C - 1)]) # wit van buitenaf wegspoelen; wit in de kleren blijft staan
    while rij:
        y, x = rij.popleft()
        if 0 <= y < R and 0 <= x < C and licht[y, x] and not weg[y, x]: weg[y, x] = True; rij += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    for _ in range(1): # lichte rand van de jpeg
        r = np.zeros_like(weg); r[1:] |= weg[:-1]; r[:-1] |= weg[1:]; r[:, 1:] |= weg[:, :-1]; r[:, :-1] |= weg[:, 1:]; weg |= r & (q.min(2) > 150)
    kin = Image.new('L', (C, R)); ImageDraw.Draw(kin).polygon(h['kin'], fill=1); al = np.where(weg, 0, 255)
    vol = np.dstack([q, al]).astype('uint8'); kop = vol.copy(); kop[..., 3] = np.where(np.array(kin) > 0, al, 0)
    def schuif(a): o = Image.new('RGBA', (W, H)); o.paste(Image.fromarray(a), (117 - 117 - dx, -dy)); return o
    return schuif(vol), schuif(kop)
def haar(h): # losse plukken achter het hoofd, zoals bij Frans
    out = Image.new('RGBA', (W, H)); t = ImageDraw.Draw(out); f, top = h['breed'] / 100, h['top'] - h['d'][1]; g = (92 - top) / 74
    X = lambda x: 117 + (x - 112) * f; Y = lambda y: 92 + (y - 92 + 6) * g
    for x, y, mx, my, ex, ey, w in [(76, 40, 66, 30, 58, 33, 3), (80, 34, 68, 22, 62, 14, 2.6), (86, 28, 74, 20, 66, 24, 2.4), (92, 24, 84, 10, 76, 9, 3), (102, 20, 98, 6, 90, 3, 2.6), (110, 18, 110, 4, 104, 0, 2.4), (120, 17, 124, 2, 132, 1, 3), (132, 20, 140, 6, 146, 8, 2.6), (140, 24, 154, 12, 162, 15, 3), (146, 32, 160, 24, 166, 30, 2.4), (150, 44, 164, 40, 172, 47, 3), (70, 54, 58, 46, 52, 52, 2.6)]:
        for grow, c in zip((1.2, 0, -1.5), h['haar']):
            for i in range(41):
                k = i / 40; r = w * (1 - k * .9) + grow
                if r > .4: px, py = (1 - k) ** 2 * x + 2 * k * (1 - k) * mx + k * k * ex, (1 - k) ** 2 * y + 2 * k * (1 - k) * my + k * k * ey; px, py = X(x + (px - x) * .62), Y(y + (py - y) * .62) + 4; r *= .85; t.ellipse((px - r, py - r, px + r, py + r), fill=c)
    return out
def kus():
    k = Image.new('RGBA', (15, 10)); d = ImageDraw.Draw(k)
    for y, row in enumerate(['...####.####...', '..###########..', '.#############.', '####.......####', '..##.......##..', '.#####...#####.', '..###########..', '...#########...', '.....#####.....']): [d.point((x, y), fill=(236, 32, 96, 225)) for x, ch in enumerate(row) if ch == '#']
    return k.resize((21, 14), Image.NEAREST).rotate(18, expand=True, resample=Image.BICUBIC)
def kaart(im, uit): # portret met de tuin erachter (dezelfde als bij Frans)
    c = tuin().resize((W2, H2), Image.NEAREST); big = im.resize((round(W * K), round(H * K)), Image.LANCZOS); c.alpha_composite(big, ((W2 - big.width) // 2 + 4, H2 - big.height + 14), (0, 0)); c.convert('RGB').save(uit, quality=84, method=6)
def bandshirt(s): # Maarten zonder jas: zwart shirt met versleten letters (een verzonnen band), blote onderarmen
    from PIL import ImageFont
    x, y = s.xx, s.yy; Z = ['#0c0c10', '#17171c', '#22222a', '#2e2e38', '#40404c']; HU = HELD['maarten']['huid']; HU = ['#a86444', HU[0], HU[1], '#f8c4a0']; sp = lambda p, q: [(117 + q * (a - 117), b) for a, b in p]
    s.al[y > 117] = 0
    s.vorm([(92, 118), (142, 118), (146, 152), (88, 152)], HU, .3)
    for q in (-1, 1): s.vorm(sp([(12, 220), (46, 220), (45, 262), (40, 300), (4, 300), (7, 256)], q), HU, .82 - np.abs(x - (117 - q * 90)) / 60 - (.12 if q < 0 else 0))
    lijf = [(92, 140), (66, 150), (42, 164), (45, 220), (43, 300), (191, 300), (189, 220), (192, 164), (168, 150), (142, 140)]; s.vorm(lijf, Z, .62 - (x - 44) / 420 - (y - 140) / 700 + (s.ruis(24, 60, 4, 2) - .5) * .5)
    for q in (-1, 1):
        s.vorm(sp([(66, 150), (34, 163), (18, 184), (6, 232), (26, 241), (48, 242), (52, 196)], q), Z, .66 - (x - 10) / 460 - (y - 150) / 420 + (s.ruis(14, 40, 6, 2) - .5) * .4); s.naad(sp([(8, 226), (27, 235), (48, 236)], q), Z[4], 1); s.naad(sp([(54, 246), (60, 270), (58, 299)], q), Z[0], 2)
    s.naad([(88, 143), (98, 158), (117, 164), (136, 158), (146, 143)], Z[4], 2); s.naad([(84, 146), (96, 163), (117, 170), (138, 163), (150, 146)], Z[0], 1)
    f, r = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', np.random.default_rng(5)
    for t, yy, b in (('NICK GROT', 182, 92), ('& DE', 201, 38), ('SLECHTE ZADEN', 220, 124)):
        g = Image.new('L', (2400, 300)); ImageDraw.Draw(g).text((20, 20), t, font=ImageFont.truetype(f, 200), fill=255); g = np.array(g.crop(g.getbbox()).resize((b, 15), Image.LANCZOS)); m = np.zeros((H, W), bool); m[yy:yy + 15, 117 - b // 2:117 - b // 2 + b] = g > 120
        s.a[m] = hx('#ecebe6'); s.a[m & (s.ruis(3, 3, 11) > .74)] = hx('#6c6c74'); s.a[m & (r.random((H, W)) > .985)] = hx(Z[1])
def pet(s, k): # pet recht van voren, strak om het hoofd, met het embleem uit petten.py op de voorkant geborduurd
    x, y = s.xx, s.yy; C = PETTEN[k]['kleur']; T = lambda p: [(117 + (a - 117) * .83, 20 + (b - 6) * .74) for a, b in p]; naad = lambda p, c: s.naad(T(p), c, 1)
    s.vorm(T([(70, 74), (69, 50), (74, 30), (86, 15), (102, 8), (117, 6), (132, 8), (148, 15), (160, 30), (165, 50), (164, 74)]), C, .86 - (x - 78) / 160 - (y - 20) / 135 + (s.ruis(7, 9, 8) - .5) * .14); s.bol(117, 20, 4, 2.4, C[1:], INKT)
    for q in (-1, 1): naad([(117 + q * 4, 8), (117 + q * 24, 20), (117 + q * 33, 58)], C[0]); naad([(117 + q * 6, 8), (117 + q * 27, 20), (117 + q * 36, 58)], C[4]); s.bol(117 + q * 32, 37, 1.5, 1.5, C[:2], C[4])
    e = np.array(embleem(k, 36, 33)).astype(float); m = np.zeros((H, W), bool); m[24:57, 99:135] = e[..., 3] > 110; v = np.zeros((H, W, 3)); v[24:57, 99:135] = e[..., :3]; s.a[m] = v[m]
    klep = T([(66, 67), (84, 62), (117, 59), (150, 62), (168, 67), (173, 75), (167, 82), (146, 77), (117, 75), (88, 77), (67, 82), (61, 75)]); s.vorm(klep, C, .92 - (y - 58) / 28 - (x - 68) / 350)
    for d in (5, 10): naad([(67, 67 + d), (88, 61 + d), (117, 59 + d), (146, 61 + d), (167, 67 + d)], C[4] if d == 5 else C[0])
    q = s.vlak([(80, 74), (117, 70), (154, 74), (152, 79), (82, 79)]) & (s.al > 0) & ~s.vlak(klep); s.a[q] *= .74
def tuin():
    import ast; src = open('scripts/hans.py').read(); f = src[src.index('def garden()'):src.index("os.makedirs")]; ns = dict(Image=Image, ImageDraw=ImageDraw, math=math, W=W2, H=H2); exec(f, ns); return ns['garden']()
def lijf(h, kop): # het lijf van Frans, een hals in de eigen huidkleur en het eigen hoofd: daar tekent outfits.py de pakken overheen
    s = Doek(W, H); q = np.array(Image.open('src/images/hans/los.webp').convert('RGBA')).astype(float); s.a = q[..., :3]; s.al = np.where(q[..., 3] > 127, 255., 0.); s.al[s.vlak(hoofd)] = 0; s.al[(s.yy < 128)] = 0
    hals = s.vlak([(94, 120), (142, 120), (143, 151), (131, 162), (120, 164), (106, 161), (95, 151)]); s.zet(hals, s.trap(.45 + (s.yy - 128) / 70 - (s.xx - 90) / 300, h['huid'])); s.al[hals] = 255
    im = s.img(); im.alpha_composite(kop); return im
if __name__ == '__main__':
    for wie, h in HELD.items():
        if WIE and wie not in WIE: continue
        d = f'src/images/held/{wie}'; os.makedirs(d, exist_ok=True); vol, kop = uitknippen(h); K0 = kus(); plek = (84, 97)
        for sfx in ('', '-kus'):
            def af(im, onder): # met wild haar erachter en een kus op de wang
                if not sfx: return im
                o = haar(h) if onder else Image.new('RGBA', (W, H)); o.alpha_composite(im); o.alpha_composite(K0, plek); return o
            los = af(vol, True); los.save(f'{d}/eigen{sfx}-los.webp', quality=86, method=6); kaart(los, f'{d}/eigen{sfx}.webp')
            if wie == 'jordy': # zijn eigen kleren, met een pet op (python3 scripts/helden.py <map> jordy --pet maakt alleen deze)
                vol.save(f'/tmp/eigen-{wie}.png')
                for n in PETTEN: s = Pak(f'/tmp/eigen-{wie}.png'); s.al[(s.yy < 52)] = 0; pet(s, n); im = af(s.img(), False); im.save(f'{d}/{n}{sfx}-los.webp', quality=86, method=6); kaart(im, f'{d}/{n}{sfx}.webp')
                if '--pet' in ARG: continue
            if wie == 'maarten': # zijn bandshirt (python3 scripts/helden.py <map> maarten --shirt maakt alleen dit)
                vol.save(f'/tmp/eigen-{wie}.png'); s = Pak(f'/tmp/eigen-{wie}.png'); bandshirt(s); im = s.img(); im.alpha_composite(kop); im = af(im, True); im.save(f'{d}/bandshirt{sfx}-los.webp', quality=88, method=6); kaart(im, f'{d}/bandshirt{sfx}.webp')
                if '--shirt' in ARG: continue
            lijf(h, kop).save(f'/tmp/basis-{wie}.png')
            for n in ((() if '--grot' in ARG else ('cowboy', 'avontuur', 'kerst', 'ruimte')) + (('groen', 'groen-wapen') if '--groen' in ARG else ('grot', 'groen', 'grot-wapen', 'groen-wapen'))):
                if sfx and 'wapen' in n: continue
                s = Pak(f'/tmp/basis-{wie}.png'); s.smal = .92 if wie == 'bjorn' else .84; s.kop = (s.al > 0) & s.vlak(hoofd); PAKKEN[n](s); s.omlijn(); im = s.img()
                if n in ('cowboy', 'avontuur') or n[0] == 'g': a = np.array(kop); a[:105, :, 3] = 0; a[..., 3][n.startswith('grot') & (np.hypot((s.xx - 118) / 44, (s.yy - 98) / 90) > 1)] = 0; im.alpha_composite(Image.fromarray(a)) # kin en baard vallen over de kraag
                im = af(im, False); 'wapen' in n or im.save(f'{d}/{n}{sfx}-los.webp', quality=84, method=6); kaart(im, f'{d}/{n}{sfx}.webp')
        print(wie, sum(os.path.getsize(f'{d}/{f}') for f in os.listdir(d)) // 1024, 'kB')
