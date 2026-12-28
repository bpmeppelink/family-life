# De koppen van het bandje, uit hun eigen portretten geknipt, en hun kleren (bandgame.js). Gebruik: python3 scripts/spel_koppen.py
import cv2
from kunst import *
def kop(bron, hoofd, zeker, y1, breed, los=False): # hoofd = ruime ovaal om de kop, zeker = wat er zeker bij hoort (delen van breedte en hoogte)
    im = Image.open(bron); f = np.array(im.convert('RGB')); h, w = f.shape[:2]
    if los: al = np.array(im.convert('RGBA'))[..., 3]
    else:
        m = np.full((h, w), cv2.GC_BGD, 'uint8')
        for d, k in ((hoofd, cv2.GC_PR_FGD), (zeker, cv2.GC_FGD)):
            for a, b, c, e in d: cv2.ellipse(m, (int(w * a), int(h * b)), (int(w * c), int(h * e)), 0, 0, 360, int(k), -1)
        cv2.grabCut(cv2.cvtColor(f, cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); al = ((m == 1) | (m == 3)).astype('uint8') * 255; al = cv2.morphologyEx(al, cv2.MORPH_OPEN, np.ones((7, 7), 'uint8'))
    if los: # alleen het hoofd, met een ronde hals
        yy, xx = np.mgrid[0:h, 0:w]; al = np.where(((xx / w - hoofd[0][0]) / hoofd[0][2]) ** 2 + ((yy / h - hoofd[0][1]) / hoofd[0][3]) ** 2 <= 1, al, 0)
    al[int(h * y1):] = 0; ys, xs = np.nonzero(al > 128); x0, x1, y0, y2 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; n = Image.fromarray(np.dstack([f, al.astype('uint8')])[y0:y2, x0:x1]); hh = round(breed * n.height / n.width); q = np.array(n.resize((breed, hh), Image.LANCZOS)).astype(float)
    d = Doek(breed + 2, hh + 2); d.a[1:-1, 1:-1] = ((q[..., :3] - 128) * 1.15 + 134).clip(0, 255) // 10 * 10; d.al[1:-1, 1:-1] = (q[..., 3] > 130) * 255; d.a[d.al == 0] = 0; return d.rand()
def romp(soort, c): # schouders, bovenlijf en mouwen
    d = Doek(44, 38); xx, yy = d.xx, d.yy; m = d.vlak([(14, 2), (29, 2), (37, 6), (41, 14), (42, 28), (36, 30), (34, 18), (33, 37), (10, 37), (9, 18), (7, 30), (1, 28), (2, 14), (6, 6)]); l = .72 - np.abs(xx - 16) / 50 - yy / 90
    if soort == 'ruit': l = l + ((xx % 6 < 2).astype(float) + (yy % 6 < 2)) * .16 - .18
    if soort == 'trui': l = l + np.where((yy > 11) & (yy < 19), ((xx + yy) % 4 < 2) * .3 - .05, ((xx % 3 == 0) & (yy % 2 == 0)) * -.14)
    d.zet(m, d.trap(l, c)); [d.lijn(a, 17, a + b, 31, c[0]) for a, b in ((9, -1), (34, 1))]
    if soort == 'trui': [d.zet(m & (yy >= y) & (yy < y + 2), c2) for y, c2 in ((8, '#d84838'), (21, '#3c70b0'))]
    if soort == 'glitter': g = np.random.default_rng(3).random((38, 44)); d.zet(m & (g > .8), c[4]); d.zet(m & (g > .93), '#ffffff')
    if soort == 'jas': d.poly([(17, 2), (26, 2), (24, 37), (19, 37)], '#c8c4bc'); d.lijn(16, 2, 18, 37, c[0]); d.lijn(27, 2, 25, 37, c[0])
    if soort == 'bloem': g = np.random.default_rng(5).random((38, 44)); d.zet(m & (g > .86), '#e8c040'); d.zet(m & (g < .08), '#f0f0d8')
    return d.rand()
if __name__ == '__main__':
    s = {}
    s['manny'] = kop('src/images/manny.webp', [(.5, .4, .37, .4), (.3, .75, .16, .3), (.72, .75, .16, .3)], [(.52, .46, .19, .26), (.5, .2, .27, .11)], .77, 30)
    s['anita'] = kop('src/images/anita.webp', [(.52, .36, .33, .37)], [(.49, .4, .21, .25), (.48, .16, .22, .1)], .74, 28)
    s['hans'] = kop('src/images/hans/los.webp', [(.5, .28, .3, .3)], [], .6, 28, True)
    GR = ['#20242c', '#3c424c', '#5c6470', '#848c98', '#b0b8c0']; TL = ['#0c3c44', '#146068', '#208c88', '#48b8a8', '#a0e8d0']; BL = ['#141c3c', '#24346c', '#3c5898', '#7c8cc0', '#d8c8c8']; PA = ['#3c1448', '#702c84', '#a850b8', '#e090e0', '#fce0fc']; WOL = ['#6c3c08', '#a87420', '#e0ac38', '#f8d864', '#fff4b8']; ZL = ['#4c5870', '#7c8ca4', '#b0c0d4', '#dce8f4', '#ffffff']
    for wie, k in (('manny', (('gewoon', 'jas', GR), ('ruit', 'ruit', BL), ('trui', 'trui', WOL), ('glitter', 'glitter', PA))), ('anita', (('gewoon', 'bloem', TL), ('ruit', 'ruit', BL), ('trui', 'trui', WOL), ('glitter', 'glitter', PA))), ('hans', (('gewoon', 'ruit', BL), ('trui', 'trui', WOL), ('glitter', 'glitter', ZL)))):
        for wear, soort, c in k: s[f'{wie}_{wear}'] = romp(soort, c)
    vel('band-los', s, 264)
