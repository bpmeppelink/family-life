# De andere karakters in het danspel, het sluipspel en het bandje. Per karakter in src/images/held/<id>:
# figuren.webp = zelfde houdingen als h0-h5 en l0-l7 in figuren.webp (vakjes van 76 x 98, acht op een rij); band.webp = kop (30 x 40) en lijf (44 x 38).
# Met een streepje, zoals jordy-pet: zijn eigen variant (figuren-pet.webp, band-pet.webp). Gebruik: python3 scripts/held_figuren.py [id,id] (eerst scripts/helden.py)
import ast, sys
from multiprocessing import Pool
from held_delen import HELD, noors, bont
from spel_figuren import *
RIJ = [('h%d' % i, p, None) for i, p in enumerate(DANS)] + [('l%d' % i, loop(i / 6), 'pan') for i in range(6)]
_H = dict(h=(30, 61), aL=((-9, 4), (-10, 14), (-3, 22)), zL=1, zR=1, achter=True)
RIJ += [('l6', pose(s=(33, 40), aR=((9, 4), (12, 14), (20, 16)), vL=-15, vR=0, kL=3, kR=4, **_H), (52, 56, -.25)), ('l7', pose(s=(33, 37), aR=((9, 3), (17, -3), (22, -10)), vL=-19, vR=2, kL=1, kR=4, **_H), (54, 28, -.5))]
ARG = sys.argv[1].split(',') if len(sys.argv) > 1 else list(HELD)
def uit(w, n): a, _, b = w.partition('-'); return f'src/images/held/{a}/{n}{"-" + b if b else ""}.webp'
def een(t):
    wie, i = t; n, p, pan = RIJ[i]; pan = (p['aR'][2][0] - 1, p['aR'][2][1], -.25) if pan == 'pan' else pan; return af('hans', p, pan, HELD[wie])
def band(wie): # kop uit het eigen portret, lijf in de eigen jas
    a, _, b = wie.partition('-'); im = Image.open(f'src/images/held/{a}/{b or "eigen"}-los.webp').convert('RGBA'); q = np.array(im); yy, xx = np.mgrid[0:q.shape[0], 0:q.shape[1]]
    q[..., 3] = np.where((((xx - 117) / 56) ** 2 + ((yy - 84) / 72) ** 2 <= 1) & (yy < 152) & (q[..., 3] > 128) & ((yy < 122) | (np.abs(xx - 117) < 26)), 255, 0); ys, xs = np.nonzero(q[..., 3]); a = Image.fromarray(q[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); w = min(28, round(38 * a.width / a.height)); a = np.array(a.convert('RGBa').resize((w, 38), Image.LANCZOS).convert('RGBA')).astype(float)
    k = Doek(w + 2, 40); k.a[1:-1, 1:-1] = ((a[..., :3] - 128) * 1.15 + 134).clip(0, 255) // 10 * 10; k.al[1:-1, 1:-1] = (a[..., 3] > 130) * 255; k.a[k.al == 0] = 0; k.rand()
    d = Doek(44, 38); X, Y = d.xx, d.yy; m = d.vlak([(14, 2), (29, 2), (37, 6), (41, 14), (42, 28), (36, 30), (34, 18), (33, 37), (10, 37), (9, 18), (7, 30), (1, 28), (2, 14), (6, 6)]); H = HELD[wie]; st = H['stof'](d); l = 1.12 - np.abs(X - 16) / 60 - Y / 110; d.zet(m, (st * l[..., None]).clip(0, 255) // 8 * 8)
    if H['hemd']: d.poly([(17, 2), (26, 2), (25, 37), (18, 37)], H['hemd']); d.lijn(16, 2, 17, 37, '#24202c'); d.lijn(27, 2, 26, 37, '#24202c')
    elif H.get('kort'): d.rect(16, 11, 12, 2, '#ecebe6'); d.rect(20, 15, 4, 2, '#ecebe6'); d.rect(14, 19, 16, 2, '#ecebe6')
    else: d.lijn(21, 4, 21, 37, '#4c3c30')
    [d.lijn(x, 17, x + b, 31, '#34302c') for x, b in ((9, -1), (34, 1))]; d.rand(); return k, d
if __name__ == '__main__':
    with Pool(3) as pool: alles = pool.map(een, [(w, i) for w in ARG for i in range(14)])
    for j, w in enumerate(ARG):
        v = Doek(608, 196)
        for i, q in enumerate(alles[j * 14:j * 14 + 14]): v.a[(i // 8) * 98:(i // 8) * 98 + q.h, (i % 8) * 76:(i % 8) * 76 + q.w] = q.a.clip(0, 255); v.al[(i // 8) * 98:(i // 8) * 98 + q.h, (i % 8) * 76:(i % 8) * 76 + q.w] = q.al
        v.img().save(uit(w, 'figuren'), lossless=True, method=6); k, d = band(w); b = Doek(74, 40); x = (30 - k.w) // 2; b.a[:40, x:x + k.w] = k.a; b.al[:40, x:x + k.w] = k.al; b.a[:38, 30:74] = d.a.clip(0, 255); b.al[:38, 30:74] = d.al; b.img().save(uit(w, 'band'), lossless=True, method=6)
