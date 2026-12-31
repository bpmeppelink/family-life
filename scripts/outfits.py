# Tekent de kleren uit de winkel over het grote plaatje van Frans: hetzelfde hoofd, andere kleren (src/game/kleren.js heeft het kleine poppetje).
# Per pak in src/images/hans/pak: <pak>.webp = portret, <pak>-los.webp = zonder achtergrond, en van allebei een -kus na een bezoek aan Patricia.
# Gebruik: python3 scripts/outfits.py [pak,pak]
import os, sys
from PIL import ImageFilter
from kunst import *
UIT = 'src/images/hans/pak'; os.makedirs(UIT, exist_ok=True); W, H, K = 254, 300, 1.42
INKT = '#14101c'
hoofd = [(0, 0), (254, 0), (254, 116), (170, 116), (158, 126), (152, 127), (153, 138), (143, 150), (131, 161), (120, 163), (106, 160), (97, 150), (96, 133), (88, 130), (70, 116), (0, 116)]
tee = [(97, 152), (106, 161), (120, 164), (131, 161), (138, 156), (130, 172), (122, 184), (116, 200), (112, 186), (106, 172)]
class Pak(Doek):
    def __init__(s, bron):
        super().__init__(W, H); im = Image.open(bron).convert('RGBA'); q = np.array(im).astype(float); s.a = q[..., :3]; s.al = np.where(q[..., 3] > 127, 255., 0.); s.oud = s.a.copy()
        s.lijf = (s.al > 0) & ~s.vlak(hoofd) & (s.yy > 118); huid = (s.oud[..., 0] > 190) & (s.oud[..., 2] < 150) & (s.oud[..., 1] > 110) & (s.yy > 290); s.L = s.oud @ np.array([.3, .59, .11])
        s.hand = huid; s.tee = s.vlak(tee) & s.lijf; s.stof = s.lijf & ~s.tee & ~huid; s.inkt = s.stof & (s.L < 26)
    def verf(s, m, cols, v): s.zet(m, s.trap(v, cols, .6))
    def plooi(s): # licht van linksboven, mouwen los van het lijf, zachte plooien
        x, y = s.xx, s.yy; v = .74 - (x - 40) / 460 - (y - 140) / 620 + (s.ruis(26, 60, 4, 2) - .5) * .34
        for a, b in ((49, 1), (196, -1)): d = (x - a) * b - (y - 200) * .03; v -= np.where((y > 178) & (d > 0) & (d < 9), .3 * (1 - d / 9), 0); v += np.where((y > 178) & (d < 0) & (d > -10), .10, 0)
        v -= np.where(np.abs(x - 217) < 40, np.clip((x - 214) / 90, 0, .3), 0); return v
    def naad(s, pts, c=INKT, w=2):
        for (a, b), (e, f) in zip(pts, pts[1:]): Doek.lijn(s, a, b, e, f, c, w)
    def mouwen(s): s.naad([(47, 188), (50, 230), (53, 299)]); s.naad([(195, 188), (197, 230), (196, 299)])
    def omlijn(s): # donkere rand om alles wat nieuw is
        m = s.al > 0; n = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); n[-1] = False; n[:, 0] = n[:, -1] = False; s.a[n & (s.yy > 118)] = hx(INKT)
    def vorm(s, pts, cols, v=None, rand=INKT):
        m = s.vlak(pts); g = np.zeros_like(m); [g.__ior__(np.roll(m, k, ax)) for k in (1, -1) for ax in (0, 1)]; g[0] = m[0]; rand and s.zet(g & ~m, rand); s.verf(m, cols, s.plooi() if v is None else v); return m
def ruit(s, basis, baan, kruis): # de lichte banen van de blauwe ruit worden donker
    o, L = s.oud, s.L; rood = (o[..., 0] > o[..., 2] + 34); b = s.stof & ~s.inkt; v = np.clip((L - 34) / 60, 0, 1); s.verf(b, basis, .34 + v * .55); m = b & (rood | (L > 96)); s.verf(m, baan, .3 + np.clip((L - 70) / 150, 0, .6)); s.verf(b & (L > 172), kruis, .4 + (L - 172) / 200); s.zet(s.inkt, INKT)
def rood(s): ruit(s, ['#6c1018', '#9c1820', '#cc2830', '#ec4844'], ['#3c0c14', '#54121c', '#6c1a24'], ['#181018', '#241820'])
def geel(s): ruit(s, ['#a86c08', '#d49414', '#f4bc24', '#ffd848'], ['#5c3c08', '#7c540c', '#946814'], ['#181410', '#2c2014'])
def zwart(s):
    s.verf(s.stof, ['#0c0c12', '#181820', '#262630', '#363644', '#4c4c60'], s.plooi() * .9); s.zet(s.inkt, '#08080c'); s.verf(s.tee, ['#a8a4a0', '#d4d0c8', '#f4f0e8'], .9 - (s.yy - 150) / 90); s.naad([(97, 152), (106, 161), (120, 164), (131, 161), (138, 156)], '#8c8884', 1)
    for y in (207, 239, 274): s.bol(114, y, 2.4, 2.4, ['#50505c', '#a0a0b0', '#e8e8f0'], '#08080c')
def cowboy(s):
    LEER = ['#3c1c0c', '#5c2e14', '#84481f', '#a8652f', '#cc8c4c']; HEMD = ['#a08058', '#c8aa7c', '#e8d0a0', '#f8ecc8', '#fffbe8']; s.verf(s.lijf, HEMD, s.plooi()); s.mouwen(); [s.naad([(64 + i * 9, 160), (62 + i * 9, 299)], '#d8bc88', 1) for i in range(14)]
    for x, y in ((115, 226), (115, 256), (115, 286)): s.bol(x, y, 2.8, 2.8, ['#94a0b0', '#e0e8f0', '#ffffff'], INKT)
    s.vorm([(70, 148), (88, 158), (98, 220), (96, 299), (54, 299), (52, 214), (58, 170)], LEER); s.vorm([(172, 146), (150, 156), (134, 220), (136, 299), (192, 299), (196, 214), (194, 166)], LEER)
    for q in ([(86, 160), (95, 220), (93, 299)], [(152, 158), (138, 220), (140, 299)]): s.naad(q, '#e0a868', 1)
    st = [(166 + math.cos(i * math.pi / 5 - math.pi / 2) * (15 if i % 2 == 0 else 7), 214 + math.sin(i * math.pi / 5 - math.pi / 2) * (15 if i % 2 == 0 else 7)) for i in range(10)]; s.vorm(st, MESSING[2:], .95 - (s.xx - 152) / 60 - (s.yy - 200) / 90); s.bol(166, 214, 4, 4, MESSING[3:], '#8c5418')
    R = ['#6c0c14', '#a01820', '#d42c30', '#f05c50']; s.vorm([(88, 134), (97, 150), (118, 163), (142, 150), (156, 130), (164, 142), (150, 164), (124, 200), (112, 200), (90, 166), (80, 146)], R, .82 - (s.xx - 90) / 180 + (s.ruis(9, 14, 8) - .5) * .4); s.naad([(97, 151), (118, 164), (142, 151)], '#6c0c14', 1); r = np.random.default_rng(2)
    for i in range(16): x, y = 92 + i * 4.3, 152 + (i * 7 % 13) + (12 if 5 < i < 11 else 0); s.a[int(y) % H, int(x)] = 255; s.rect(x, y, 2, 2, '#ffe8d8')
    hoed(s, ['#5c3414', '#84501f', '#b07838', '#d4a058', '#f0c888'], 34, True)
def hoed(s, C, dak, cow): # rand over het voorhoofd, met een deuk in de bol en een band
    y = 52
    if cow: rand = [(22, 34), (30, 28), (44, 42), (74, 52), (117, 55), (160, 52), (190, 42), (206, 28), (214, 34), (204, 54), (176, 68), (117, 72), (58, 68), (32, 54)]; bol = [(66, 56), (70, 26), (78, 8), (92, 3), (108, 8), (117, 13), (128, 8), (144, 3), (158, 9), (165, 26), (169, 56)]
    else: rand = [(34, 56), (60, 50), (117, 52), (176, 50), (202, 57), (194, 66), (164, 69), (117, 71), (70, 69), (42, 66)]; bol = [(66, 56), (68, 28), (76, 10), (98, 4), (117, 11), (138, 4), (158, 11), (166, 28), (169, 56)]
    s.vorm(bol, C, .84 - (s.xx - 66) / 170 - (s.yy - 4) / 220 - np.exp(-((s.xx - 117) / 9) ** 2) * np.clip(1 - (s.yy - 8) / 34, 0, 1) * .5); m = s.vlak(bol) & (s.yy > 41) & (s.yy < 53); s.zet(m, s.trap(.6 - (s.xx - 66) / 200, ['#1c0c08', '#381c10', '#5c3018'])); s.zet(s.vlak(bol) & ((s.yy == 41) | (s.yy == 52)), INKT)
    s.vorm(rand, C, .90 - (s.yy - 40) / 60 - (s.xx - 30) / 700); 
    if cow: s.bol(117, 47, 4, 4, MESSING[2:])
    d = s.vlak([(66, 72), (170, 70), (168, 80), (117, 82), (68, 82)]) & (s.al > 0); s.a[d] *= .72 # schaduw van de rand op het voorhoofd
def avontuur(s):
    LEER = ['#28140c', '#462412', '#6c3c1e', '#8c5630', '#b07c4c']; KAKI = ['#94804c', '#bca670', '#dcc894', '#f4e6bc']; s.verf(s.lijf, LEER, s.plooi() + (s.ruis(5, 5, 9) - .5) * .16); s.mouwen()
    s.vorm([(96, 150), (106, 161), (131, 161), (142, 150), (136, 190), (132, 299), (100, 299), (98, 190)], KAKI, .78 - (s.xx - 96) / 130 - (s.yy - 150) / 700 + (s.ruis(12, 30, 5) - .5) * .3); s.vorm([(106, 159), (131, 159), (118, 186)], ['#a8603c', '#cc7c54', '#eca074', '#fcc098'], .6 - (s.yy - 158) / 80); s.naad([(117, 186), (116, 299)], '#94804c', 1); [s.bol(116, y, 2.2, 2.2, ['#5c4020', '#a07c48'], INKT) for y in (204, 236, 268)]
    for p in ([(97, 134), (86, 130), (72, 148), (84, 178), (106, 196), (100, 160)], [(152, 128), (163, 130), (176, 148), (160, 180), (133, 196), (142, 152)]): s.vorm(p, LEER, .92 - (s.xx - 70) / 260 - (s.yy - 130) / 260)
    s.vorm([(150, 214), (188, 214), (186, 250), (152, 250)], LEER, .62 - (s.yy - 214) / 200); s.vorm([(149, 212), (189, 212), (188, 224), (169, 229), (150, 224)], LEER, .80 - (s.yy - 212) / 90); s.bol(169, 225, 2.2, 2.2, MESSING[2:])
    b = [(72, 144), (84, 140), (190, 299), (174, 299)]; s.vorm(b, ['#1c0e08', '#3c2010', '#5c3418', '#84502a'], .7 - (s.xx - 70) / 300); s.naad([(80, 146), (181, 297)], '#a87844', 1); s.vorm([(108, 192), (124, 186), (130, 202), (114, 208)], MESSING[1:], .9 - (s.yy - 186) / 40); s.vorm([(113, 194), (122, 191), (125, 199), (117, 202)], ['#3c2010', '#5c3418'], .5)
    hoed(s, ['#28140c', '#462814', '#6c4224', '#8c5e38', '#b08458'], 30, False)
def kerst(s):
    R = ['#5c0c14', '#8c141c', '#c02028', '#e43c3c', '#ff7868']; WOL = ['#98a0b8', '#c8d0dc', '#ecf0f4', '#ffffff']; s.verf(s.lijf, R, s.plooi()); s.mouwen()
    pluis = lambda x0, y0, x1, y1, r, n: [s.bol(x0 + (x1 - x0) * i / n + (i * 7 % 3 - 1), y0 + (y1 - y0) * i / n + (i * 5 % 3 - 1), r, r, WOL, None, 1.1) for i in range(n + 1)]
    s.vorm([(104, 170), (130, 170), (132, 299), (101, 299)], WOL, .9 - (s.xx - 100) / 110); pluis(103, 176, 101, 299, 5, 18); pluis(130, 176, 132, 299, 5, 18)
    s.vorm([(50, 262), (196, 262), (197, 286), (49, 286)], ['#0c0a10', '#1c1a24', '#34323e', '#5c5a68'], .8 - (s.yy - 262) / 34); s.vorm([(98, 256), (136, 256), (136, 292), (98, 292)], MESSING[2:], .95 - (s.xx - 98) / 70 - (s.yy - 256) / 90); s.vorm([(106, 264), (128, 264), (128, 284), (106, 284)], ['#0c0a10', '#24222c'], .6)
    # baard en snor: krullen in rijen, rond de mond
    rnd = [(70, 100), (68, 118), (72, 136), (80, 150), (84, 162), (92, 170), (96, 182), (105, 188), (110, 200), (118, 206), (126, 199), (132, 188), (141, 181), (144, 170), (153, 160), (158, 148), (166, 134), (168, 116), (165, 98), (156, 110), (146, 114), (117, 112), (90, 114), (80, 112)]
    x, y = s.xx - 118, s.yy; lok = x * (1 - np.clip((y - 110) / 260, 0, .4)) + np.sin(y / 7 + np.floor((x + 60) / 11) * 1.7) * 2.6; s.vorm(rnd, WOL, .80 + np.sin(lok / 11 * 6.28) * .22 - np.clip(x / 260, -.1, .2) - np.clip((y - 150) / 260, 0, .2) + (s.ruis(3, 12, 6) - .5) * .25, '#5c6480')
    s.vorm([(108, 126), (127, 126), (124, 131), (117, 133), (111, 131)], ['#8c3830', '#c46058', '#e08c80'], .6, None)
    for k in (-1, 1): m = s.vorm([(117, 108), (117 + k * 12, 106), (117 + k * 27, 113), (117 + k * 42, 111), (117 + k * 36, 122), (117 + k * 20, 126), (117 + k * 6, 122), (117, 117)], WOL, .92 + np.sin((s.yy - 108 - np.abs(s.xx - 117) * .22) / 4.2 * 3.14) * .2 - (s.yy - 106) / 90, '#8890a8')
    for k in (-1, 1): [s.bol(117 + k * (13 + i * 4.4), 80 - (2 if 0 < i < 4 else 0), 4, 3.2, WOL, None, 1.1) for i in range(5)]
    s.vorm([(68, 56), (74, 30), (92, 10), (124, 2), (158, 8), (184, 30), (196, 62), (190, 74), (178, 66), (172, 44), (166, 56)], R, .92 - (s.xx - 66) / 170 - (s.yy - 4) / 300 + np.sin((s.xx + s.yy) / 9) * .05); s.bol(188, 82, 12, 12, WOL, '#8890a8', 1.05)
    s.vorm([(60, 50), (174, 50), (176, 68), (58, 68)], WOL, .9); pluis(62, 52, 172, 52, 7.4, 17); pluis(61, 64, 173, 64, 7, 17)
def ruimte(s):
    WP = ['#5c6884', '#8c98b4', '#bcc6d8', '#e4eaf2', '#ffffff']; GR = ['#2c3448', '#485470', '#68789c', '#94a4c4']; OR = ['#7c3408', '#b8500c', '#ec7c24', '#ffa850']; s.verf(s.lijf, WP, s.plooi() + .06); s.mouwen()
    for y in (232, 262): [s.naad([(a, y), ((a + b) / 2, y + 6), (b, y)], '#8c98b4', 2) for a, b in ((14, 50), (198, 238))]
    s.vorm([(20, 206), (47, 208), (48, 220), (17, 218)], OR, .8 - (s.xx - 17) / 90); s.vorm([(198, 208), (228, 206), (232, 218), (198, 220)], OR, .6)
    s.vorm([(76, 200), (170, 200), (174, 262), (72, 262)], GR, .9 - (s.yy - 200) / 130 - (s.xx - 72) / 400); s.vorm([(82, 206), (128, 206), (128, 232), (82, 232)], ['#04241c', '#0c4434', '#187058'], .7); s.naad([(84, 222), (92, 222), (96, 212), (101, 228), (105, 220), (126, 220)], '#7cffb0', 1)
    for i, C in enumerate((['#6c0c10', '#e83830', '#ff9880'], ['#6c5004', '#f0c020', '#fff098'], ['#0c501c', '#40d060', '#b0ffb8'])): s.bol(140 + i * 12, 212, 4, 4, C)
    for i in range(3): s.vorm([(136 + i * 12, 222), (144 + i * 12, 222), (144 + i * 12, 232), (136 + i * 12, 232)], CHROOM[2:], .8 - (s.yy - 222) / 24)
    s.vorm([(82, 240), (164, 240), (164, 255), (82, 255)], WP, .8); [s.rect(88 + i * 9, 246, 5, 3, ('#d42c30', '#1c60b4')[i % 2]) for i in range(8)]
    for x, C in ((92, OR), (150, ['#143c80', '#1c60b4', '#3890dc'])): [s.bol(x + math.sin(i / 5) * 5, 262 + i * 2, 4.4, 3, C, INKT if i % 3 == 0 else None) for i in range(20)]
    # ring om de hals en de glazen bol
    s.zet(s.el(118, 160, 74, 21), INKT); s.verf(s.el(118, 159, 72, 19), CHROOM[1:], np.interp((s.xx - 46) / 144, *METAAL) + .1); s.zet(s.el(118, 155, 62, 13), INKT); d = np.hypot((s.xx - 118) / 84, (s.yy - 86) / 84); bui = (s.al == 0) & (d < 1); boven = (d < 1) & (s.yy < 161); kop = s.kop
    bin = boven & s.el(118, 86, 84, 84); achter = bin & ~kop; s.verf(achter, ['#1c3054', '#2c4c7c', '#4c78ac', '#80b0d8'], .55 - (s.yy - 10) / 330 + (s.xx - 118) / 500); s.a[kop] = s.oud[kop]; s.al[kop] = 255
    s.zet(boven & (d > .955), INKT); s.zet(boven & (d > .90) & (d <= .955), s.trap(.95 - (s.xx - 34) / 260 - (s.yy) / 400, CHROOM[2:])); g = (d < .84) & (d > .70) & (s.xx < 84) & (s.yy < 78) & (s.yy > 26); s.zet(g, '#ffffff', .62); s.zet((d < .84) & (d > .74) & (s.xx > 178) & (s.yy > 104) & (s.yy < 128), '#ffffff', .4); s.zet((d < .9) & (s.yy < 160) & (np.abs(s.xx - s.yy * -.6 - 158) < 9), '#d8f0ff', .13)
def wapens(s): # zwaard rechtop in de gloeiende handschoen, en een schild met een lichtzwam
    x, y = s.xx, s.yy
    ST = ['#486088', '#7c98bc', '#b4cce4', '#e8f4ff', '#ffffff']; PA = ['#1c1040', '#342070', '#5038a4', '#7c60d4', '#b098f4']; hx0, hy0 = 26, 258
    s.vorm([(hx0 - 9, 226), (hx0 - 9, 40), (hx0, 16), (hx0 + 9, 40), (hx0 + 9, 226)], ST, np.where(x < hx0, .92, .45)); s.al[s.vlak([(hx0 - 10, 226), (hx0 - 10, 40), (hx0, 14), (hx0 + 10, 40), (hx0 + 10, 226)])] = 255; s.naad([(hx0, 44), (hx0, 214)], '#58b8f0', 2)
    s.vorm([(hx0 - 24, 218), (hx0 - 20, 226), (hx0, 230), (hx0 + 20, 226), (hx0 + 24, 218), (hx0 + 26, 230), (hx0 + 12, 240), (hx0 - 12, 240), (hx0 - 26, 230)], PA, .9 - (x - hx0 + 26) / 80); s.bol(hx0, 233, 5, 5, ['#8c5418', '#f0b030', '#fff4b8'], INKT)
    s.vorm([(hx0 - 5, 240), (hx0 + 5, 240), (hx0 + 5, 286), (hx0 - 5, 286)], PA, .7); s.bol(hx0, 288, 8, 7, PA[1:], INKT)
    GL = ['#0c5048', '#1c9880', '#40dcb4', '#a0ffe4', '#ffffff']; s.vorm([(hx0 + 8, 244), (hx0 + 24, 250), (hx0 + 34, 272), (hx0 + 34, 299), (hx0 + 14, 299), (hx0 + 8, 282)], GL, .7 - (x - hx0) / 90)
    for i in range(4): s.vorm([(hx0 - 11, 244 + i * 10), (hx0 + 10, 243 + i * 10), (hx0 + 12, 251 + i * 10), (hx0 - 9, 252 + i * 10)], GL, .95 - (x - hx0 + 11) / 40)
    s.bol(hx0 + 21, 272, 6, 6, ['#8c5418', '#f0b030', '#fff4b8'], INKT)
    # schild met een lichtzwam
    c, d = 206, 244; sch = lambda k: [(c + a * k, d + b * k) for a, b in ((-36, -40), (-18, -46), (0, -50), (18, -46), (36, -40), (38, -8), (30, 24), (14, 46), (0, 56), (-14, 46), (-30, 24), (-38, -8))]
    s.vorm(sch(1), CHROOM[1:], .95 - (x - c + 38) / 130 - (y - d + 50) / 260); s.vorm(sch(.8), ['#1c1448', '#2c2470', '#40389c', '#5c58c4'], .85 - (y - d + 40) / 130); [s.bol(c + a, d + b, 3, 3, CHROOM[3:], INKT) for a, b in ((-31, -34), (31, -34), (0, 50))]
    s.vorm([(c - 5, d - 2), (c + 5, d - 2), (c + 8, d + 22), (c - 8, d + 22)], ['#8cbcb0', '#e0fff4', '#ffffff'], .8 - (x - c) / 20); s.vorm([(c - 23, d), (c - 20, d - 14), (c - 10, d - 25), (c, d - 28), (c + 10, d - 25), (c + 20, d - 14), (c + 23, d), (c, d + 4)], GL, .9 - (x - c + 23) / 80 - (y - d + 28) / 70); [s.bol(c + a, d + b, r_, r_, ['#ffffff', '#ffffff'], None) for a, b, r_ in ((-10, -10, 3.4), (3, -17, 4), (12, -7, 2.8))]
    for a, b in ((-20, 16), (20, 16), (0, 34)): s.naad([(c + a - 4, d + b), (c + a + 4, d + b)], '#f0b030', 1); s.naad([(c + a, d + b - 4), (c + a, d + b + 4)], '#f0b030', 1)
def grot(s, wapen=False): # het blauwe grottenpak: tuniek, leren riemen en een donkere mantel met kap. Alles eigen ontwerp; wapen = met zwaard en schild, zoals in de grotten
    x, y = s.xx, s.yy; BL = ['#123058', '#1c5088', '#2c78bc', '#4ca0dc', '#90ccf4']; LEER = ['#28140c', '#4c2814', '#74421f', '#9c6232', '#c89050']; DO = ['#101018', '#1a1a26', '#262636', '#343448', '#4a4a62']; Z = '#d4dcec'; MAL = ['#343c48', '#68747f', '#a0acb8', '#dce4ec']
    s.verf(s.lijf, BL, s.plooi() + .04); s.verf(s.lijf & (np.abs(x - 118) > 66), DO, s.plooi() * .9); s.mouwen(); s.naad([(92, 186), (104, 200), (118, 206), (132, 200), (144, 186)], Z, 2)
    for q in (-1, 1): s.naad([(118 + q * a, b) for a, b in ((4, 214), (16, 222), (20, 236), (12, 244), (6, 236), (12, 230))], Z, 2) # krul
    s.naad([(118, 212), (118, 250)], Z, 2); s.vorm([(98, 164), (138, 164), (128, 178), (118, 184), (108, 178)], MAL, .5 + ((x.astype(int) + y.astype(int)) % 4 < 2) * .35)
    s.vorm([(60, 172), (74, 160), (184, 262), (174, 274)], LEER, .75 - (x - 60) / 300); s.naad([(68, 166), (179, 266)], '#d8a468', 1); s.vorm([(112, 210), (126, 202), (134, 216), (120, 224)], MESSING[1:], .9 - (y - 200) / 40); s.vorm([(118, 211), (124, 208), (128, 215), (122, 218)], LEER, .4)
    s.vorm([(46, 268), (192, 268), (193, 292), (45, 292)], LEER, .8 - (y - 266) / 50); s.naad([(48, 272), (190, 272)], '#d8a468', 1); s.vorm([(102, 262), (136, 262), (136, 297), (102, 297)], MESSING[2:], .95 - (x - 100) / 80 - (y - 262) / 100); s.vorm([(110, 270), (128, 270), (128, 289), (110, 289)], LEER, .35)
    # mantel over de schouders, open aan de voorkant, met een zilveren rand
    for q in (-1, 1):
        P = lambda p: [(118 + q * a, b) for a, b in p]; s.vorm(P([(14, 158), (48, 144), (80, 158), (104, 188), (114, 246), (116, 300), (78, 300), (74, 236), (52, 192), (12, 174)]), DO, s.plooi() * .9 + .08); s.naad(P([(17, 172), (50, 188), (70, 236), (74, 299)]), Z, 2)
        s.naad(P([(66, 170), (82, 182), (90, 204), (84, 214), (76, 206), (80, 196)]), '#8c98b4', 2); s.naad(P([(98, 222), (100, 250), (92, 262)]), '#d89428', 2)
    for q in (-1, 1): s.bol(118 + q * 15, 165, 6, 6, MESSING[2:], INKT)
    s.naad([(106, 167), (118, 170), (130, 167)], MESSING[4], 2)
    # kap om het hoofd: een brede rand met de binnenkant in de schaduw
    gat = s.el(118, 98, 46, 66); bui = [(56, 160), (44, 128), (46, 84), (58, 42), (80, 14), (104, 3), (124, 0), (146, 8), (168, 30), (184, 66), (192, 104), (190, 134), (180, 160), (150, 166), (118, 170), (84, 166)]
    s.zet(gat & ~s.kop, s.trap(.5 - np.hypot((x - 118) / 46, (y - 98) / 66) * .4, ['#08080e', '#12121c', '#1c1c2a'])); s.al[gat] = 255; m = s.vlak(bui) & ~gat; s.verf(m, DO, .86 - (x - 50) / 240 - (y - 10) / 420 + (s.ruis(30, 18, 4, 2) - .5) * .3); s.al[m] = 255
    r = np.hypot((x - 118) / 46, (y - 98) / 66); s.zet(m & (r < 1.05), INKT); s.zet(m & (r > 1.07) & (r < 1.115), Z); g = m & ~(np.roll(m, 2, 0) & np.roll(m, -2, 0) & np.roll(m, 2, 1) & np.roll(m, -2, 1)) & (r > 1.16); s.zet(g, INKT)
    for a in (-2.5, -2.05, -1.57, -1.09, -.64): u, v = 118 + math.cos(a) * 58, 98 + math.sin(a) * 83; s.naad([(u - 4, v), (u, v - 5), (u + 4, v), (u, v + 5), (u - 4, v)], '#8c98b4', 1)
    if wapen: wapens(s)
def groen(s, wapen=False): # het groene grottenpak: tuniek met een veter, linnen kraag, gekruiste riemen en een lange muts met een belletje. Eigen ontwerp
    x, y = s.xx, s.yy; GR = ['#143818', '#205428', '#34783a', '#509a4c', '#88c474']; LEER = ['#28140c', '#4c2814', '#74421f', '#9c6232', '#c89050']; LIN = ['#94866c', '#c4b698', '#e8dec4', '#fffaea']; MAL = ['#343c48', '#68747f', '#a0acb8', '#dce4ec']
    s.verf(s.lijf, GR, s.plooi() + .04); s.mouwen(); mal = .45 + ((x.astype(int) + y.astype(int)) % 4 < 2) * .35
    for q in (-1, 1):
        P = lambda p: [(118 + q * a, b) for a, b in p]; s.verf(s.vlak(P([(66, 238), (130, 230), (130, 246), (66, 254)])) & s.lijf, MAL, mal); s.naad(P([(68, 238), (98, 234)]), INKT, 2); s.verf(s.vlak(P([(66, 254), (130, 246), (130, 300), (66, 300)])) & s.lijf, LEER, s.plooi()); s.naad(P([(68, 255), (100, 249)]), INKT, 2); s.naad(P([(70, 274), (100, 269)]), '#d8a468', 2)
    s.vorm([(92, 140), (106, 158), (118, 164), (131, 158), (146, 138), (156, 152), (144, 172), (124, 184), (118, 190), (112, 184), (94, 174), (82, 154)], LIN, .85 - (x - 80) / 200); s.vorm([(110, 180), (126, 180), (118, 214)], MAL, mal)
    for i in range(3): s.naad([(108 + i * 2, 186 + i * 9), (128 - i * 2, 194 + i * 9)], '#d8c890', 1); s.naad([(128 - i * 2, 186 + i * 9), (108 + i * 2, 194 + i * 9)], '#d8c890', 1)
    for P, l in (([(166, 152), (180, 164), (66, 262), (54, 250)], .62), ([(70, 158), (58, 170), (172, 264), (184, 250)], .8)): s.vorm(P, LEER, l - (y - 150) / 500)
    for P in ([(176, 163), (63, 259)], [(62, 169), (174, 260)]): s.naad(P, '#d8a468', 1)
    s.bol(119, 209, 7, 7, MESSING[2:], INKT); s.vorm([(46, 268), (192, 268), (193, 290), (45, 290)], LEER, .8 - (y - 266) / 50); s.naad([(48, 272), (190, 272)], '#d8a468', 1); s.vorm([(104, 263), (134, 263), (134, 295), (104, 295)], MESSING[2:], .95 - (x - 100) / 80 - (y - 262) / 100); s.vorm([(111, 270), (127, 270), (127, 288), (111, 288)], LEER, .35)
    # lange muts die naar achteren valt, met een belletje aan de punt
    k = getattr(s, 'smal', 1); T = lambda p: [(118 + (a - 118) * k, 62 - (62 - b) * k if b < 62 else b) for a, b in p] # smal = strak om een smaller hoofd dan dat van Frans
    pl = np.sin((x - y * .5) / 9) * .06; s.vorm(T([(148, 22), (172, 30), (192, 52), (204, 84), (208, 116), (214, 138), (203, 142), (192, 120), (182, 94), (166, 66)]), GR, .52 - (x - 150) / 190 + pl); s.bol(118 + 91 * k, 146, 7, 7, MESSING[2:], INKT); s.rect(117 + 91 * k, 148, 3, 4, INKT)
    s.vorm(T([(66, 58), (67, 38), (76, 20), (94, 8), (118, 4), (142, 7), (162, 18), (174, 36), (171, 60)]), GR, .9 - (x - 66) / 190 - (y - 4) / 200 + pl); s.naad(T([(120, 10), (146, 22), (164, 44)]), GR[0], 1)
    s.vorm(T([(62, 48), (88, 40), (118, 37), (148, 40), (174, 48), (173, 66), (148, 58), (118, 55), (88, 58), (63, 66)]), GR, .98 - (x - 62) / 260 - (y - 36) / 90); s.naad(T([(65, 61), (88, 53), (118, 50), (148, 53), (171, 61)]), GR[4], 1); d = s.vlak([(66, 64), (88, 58), (118, 55), (148, 58), (170, 64), (166, 74), (118, 64), (70, 74)]) & (s.al > 0); s.a[d] *= .74
    if wapen: wapens(s)
PAKKEN = {'grot': grot, 'groen': groen, 'grot-wapen': lambda s: grot(s, True), 'groen-wapen': lambda s: groen(s, True), **dict(rood=rood, geel=geel, zwart=zwart, cowboy=cowboy, avontuur=avontuur, kerst=kerst, ruimte=ruimte)}
if __name__ == '__main__':
    for n in sys.argv[1].split(',') if len(sys.argv) > 1 else PAKKEN:
        for kus, bron, kaart in (('', 'src/images/hans/los.webp', 'src/images/frans.webp'), ('-kus', 'src/images/hans/los-kus.webp', 'src/images/hans/portret-kus.webp')):
            if kus and 'wapen' in n: continue # die plaatjes staan alleen bij de keuze voor de ladder
            s = Pak(bron); s.kop = (s.al > 0) & s.vlak(hoofd); PAKKEN[n](s); s.omlijn(); im = s.img(); 'wapen' in n or im.save(f'{UIT}/{n}{kus}-los.webp', quality=84, method=6)
            big = im.resize((round(W * K), round(H * K)), Image.LANCZOS); c = Image.open(kaart).convert('RGBA'); c.alpha_composite(big, ((c.width - big.width) // 2 + 4, c.height - big.height + 14), (0, 0)); c.convert('RGB').save(f'{UIT}/{n}{kus}.webp', quality=82, method=6)
    print(sum(os.path.getsize(f'{UIT}/{f}') for f in os.listdir(UIT)) // 1024, 'kB')
