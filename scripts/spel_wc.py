# Wc ontstoppen en de spiegel (homegames.js, plopper en spiegel). Gebruik: python3 scripts/spel_wc.py
from kunst import *
W, H = 264, 176; WIT = ['#58687c', '#8494a4', '#b0bcc4', '#d4dcdc', '#f0f2ec', '#ffffff']; TG = ['#28485c', '#386478', '#508494', '#70a4ac', '#a0c8c8', '#e0f4ec']
d = Doek(W, H, '#000000'); yy, xx = d.yy, d.xx
d.tegels(0, 116, 16, TG, '#1c3444'); d.rect(0, 64, W, 6, '#1c3444'); m = (yy >= 65) & (yy < 69); d.zet(m, d.trap(.5 + ((xx // 8) % 2) * .35, ['#a03828', '#d86848', '#f0c070', '#fff0c0'])); d.rect(0, 114, W, 4, WIT[1]); d.rect(0, 114, W, 1, WIT[5])
d.tegels(118, H, 22, ['#7c4c38', '#a06c4c', '#c08c60', '#d8ac7c', '#f0d0a0'], '#5c3828', 5); d.gloed(132, 40, 120, '#3c2c10', .8)
# stortbak
d.rect(75, 0, 114, 60, RAND); m = (xx >= 76) & (xx < 188) & (yy < 57); d.zet(m, d.trap(np.interp((xx - 76) / 112, [0, .04, .2, .75, 1], [.55, 1, .92, .74, .42]) - (yy > 50) * .22 + (yy < 4) * .1, WIT)); d.rect(72, 0, 120, 5, WIT[4]); d.rect(72, 5, 120, 1, WIT[1]); d.ligt(114, 22, 36, 11, CHROOM); d.rect(131, 21, 2, 13, RAND)
# voet
m = d.vlak([(92, 118), (172, 118), (160, 176), (104, 176)]); d.zet(d.vlak([(90, 118), (174, 118), (162, 176), (102, 176)]), RAND); d.zet(m, d.trap(np.interp((xx - 92) / 80, [0, .12, .3, .7, 1], [.5, .9, 1, .6, .2]) - (yy - 118) / 180 - np.clip(150 - yy, 0, 30) / 90, WIT)); d.ovaal(132, 172, 52, 6, '#5c3828', .5)
# bril en pot
d.ovaal(132, 110, 82, 44, '#3c2418', .45); d.ovaal(132, 104, 78, 43.5, RAND); d.bol(132, 103, 76, 42, WIT, None, 1.12); ring = np.hypot((xx - 132) / 76, (yy - 102) / 41); h = np.arctan2(yy - 102, xx - 132)
d.zet((ring <= 1) & (ring > .8), d.trap(.78 - np.cos(h - .9) * .3 - np.abs(ring - .9) * 2.2, WIT)); d.zet((ring > .78) & (ring <= .8), WIT[0]); d.ovaal(132, 102, 60, 32, '#3c4c60'); m = d.el(132, 102, 59, 31); d.zet(m, d.trap(.2 + (yy - 72) / 78 + np.cos(h) * -.12, WIT))
for x, y in [(74, 84), (78, 80), (84, 76), (92, 72)]: d.rect(x, y, 7, 2, '#ffffff')
d.rect(96, 61, 14, 5, WIT[2]); d.rect(154, 61, 14, 5, WIT[2]); d.ligt(97, 61, 12, 4, CHROOM); d.ligt(155, 61, 12, 4, CHROOM)
# wc-rol aan de muur, borstel, plantje
d.buis(214, 118, 34, 28, ['#a08c78', '#d0c0a8', '#f0e4d0', '#ffffff'], MAT); d.bol(231, 118, 17, 6, ['#d0c0a8', '#f0e4d0', '#ffffff'], RAND); d.ovaal(231, 118, 6, 2.4, '#7c5838'); d.ovaal(231, 118.6, 4, 1.4, '#2c180c'); [d.rect(214, y, 34, 1, '#d0c0a8') for y in (131, 139)]; d.poly([(214, 146), (214, 156), (222, 160), (230, 156), (230, 146)], '#f0e4d0'); d.rect(214, 150, 15, 1, '#c0ac90')
d.buis(24, 78, 5, 48, HOUT, MAT); d.bol(26, 76, 4, 4, HOUT); d.buis(14, 124, 26, 28, ['#1c3c5c', '#2c6490', '#4c98c4', '#90d0ec', '#e0f8ff'], METAAL); d.bol(27, 124, 13, 4, ['#1c3c5c', '#2c6490', '#4c98c4'], RAND); d.ovaal(27, 124, 9, 2.4, '#0c1c2c')
d.buis(220, 38, 22, 16, ['#6c2c18', '#a04c28', '#d07844', '#f0b078'], MAT); d.rect(218, 35, 26, 5, RAND); d.rect(219, 36, 24, 3, '#e09060'); d.rect(212, 55, 40, 4, '#7c4020'); d.rect(212, 55, 40, 1, '#dc9850')
for i in range(11): a = -math.pi * (i + .5) / 11; q = 13 + (i * 5) % 7; [d.lijn(231, 35, 231 + math.cos(a) * q, 36 + math.sin(a) * q + abs(math.cos(a)) * 4 + k, ['#1c5028', '#48983c', '#a0dc68'][(i + k) % 3], 2) for k in (0, 1)]
d.bewaar('wc')
s = {}; VIES = ['#2c4030', '#446048', '#608060', '#88a078', '#c0cc9c']; SCH = ['#14487c', '#2478b0', '#48a8dc', '#90d8f4', '#f0ffff']
for n, c in (('vies', VIES), ('schoon', SCH)):
    q = s[n] = Doek(116, 60); m = q.el(58, 30, 57, 29); q.zet(m, q.trap(.42 + (q.yy - 30) / 90 + (q.ruis(16, 4, 3, 2) - .5) * .7 - np.clip(np.hypot((q.xx - 58) / 57, (q.yy - 30) / 29) - .8, 0, 1) * 1.6, c))
    for x, y, w in [(28, 18, 14), (66, 13, 18), (40, 40, 20), (78, 34, 13), (20, 30, 9)]: q.rect(x, y, w, 1, c[4]); q.rect(x + 3, y + 1, w - 7, 1, c[3])
    if n == 'vies': [q.bol(x, y, k, k * .7, VIES[2:], VIES[0]) for x, y, k in [(26, 26, 3), (34, 24, 2), (88, 24, 3), (82, 44, 2.4), (50, 48, 2)]]
RUB = ['#3c0c10', '#701418', '#a82420', '#dc4834', '#f88868', '#ffd8c0']
for n, sq in (('plop', 0), ('druk', 1)): # stok met rubberen kap, in rust en ingedrukt
    q = s[n] = Doek(66, 112); t = 78 + sq * 10; q.buis(29, 0, 8, t + 2, HOUT, METAAL); [q.rect(29, y, 8, 1, '#7c4020') for y in (18, 47, 60)]; q.buis(27, t - 2, 12, 5, RUB)
    q.zet(q.vlak([(27, t + 2), (38, t + 2), (52 + sq * 6, 106), (13 - sq * 6, 106)]), RAND); m = q.vlak([(28, t + 3), (37, t + 3), (50 + sq * 6, 105), (15 - sq * 6, 105)]); w = 5 + (q.yy - t) / (106 - t) * (14 + sq * 6); q.zet(m, q.trap(np.interp((q.xx - 33 + w) / (2 * w), *METAAL), RUB)); q.ovaal(33, 105, 20 + sq * 6, 5.5, RAND); q.bol(33, 104, 19 + sq * 6, 4.5, RUB, None); q.ovaal(33, 106, 15 + sq * 5, 2.2, '#3c0c10')
GEEL = ['#a05c08', '#d89010', '#f8c020', '#ffe050', '#fff8b0']; q = s['eend'] = Doek(56, 48)
q.bol(29, 32, 20, 12, GEEL, None); q.poly([(42, 27), (54, 17), (52, 32), (44, 38)], '#f8c020'); q.poly([(46, 25), (54, 17), (53, 25)], '#ffe050'); q.bol(19, 16, 12, 11, GEEL, None, 1.05); m = q.el(33, 32, 10, 6); q.zet(m, q.trap(.9 - np.hypot((q.xx - 30) / 10, (q.yy - 29) / 7) * .5, GEEL)); q.lijn(24, 36, 40, 37, '#a05c08'); q.lijn(40, 36, 43, 31, '#a05c08')
q.poly([(10, 14), (0, 17), (2, 20), (11, 21)], '#f07818'); q.rect(1, 17, 9, 1, '#ffb868'); q.lijn(2, 19, 10, 19, '#a03c08'); q.rect(14, 11, 4, 5, RAND); q.rect(14, 11, 2, 2, '#ffffff'); q.rect(20, 19, 4, 2, '#f8a048'); q.rand()
SP = ['#a06c10', '#d8a020', '#f8d040', '#fff088']; q = s['spons'] = Doek(38, 34); m = (q.xx >= 2) & (q.xx < 36) & (q.yy >= 14) & (q.yy < 32); q.zet(m, q.trap(.72 - (q.yy - 14) / 40 - (q.xx - 2) / 90, SP)); m = (q.xx >= 2) & (q.xx < 36) & (q.yy >= 8) & (q.yy < 14); q.zet(m, q.trap(.4 + q.ruis(2, 2, 3) * .5, ['#1c5c30', '#2c8c44', '#58b85c', '#a0e890'])); r = np.random.default_rng(2)
for _ in range(16): x, y = int(r.integers(4, 33)), int(r.integers(17, 29)); q.rect(x, y, 2, 2, '#b87c14'); q.rect(x, y + 1, 2, 1, '#fff088')
q.rand()
for x, y, k in [(9, 7, 5), (17, 5, 5), (25, 7, 5), (31, 10, 3), (4, 11, 3)]: q.bol(x, y, k, k, ['#90c0e0', '#c0e4f8', '#f0fcff', '#ffffff'], '#7098b8'); q.rect(x - k // 2, y - k // 2, 2, 1, '#ffffff')
vel('wc-los', s, 184)
# de spiegel boven de wastafel
d = Doek(W, H, '#000000'); d.tegels(0, H, 16, ['#8c7c70', '#b0a090', '#d0c4b0', '#e8e0cc', '#fbf6e4'], '#94806c', 9); d.zet((yy >= 144) & (yy < 148), '#94806c'); d.gloed(132, -10, 190, '#40300c', .9)
for x in (22, 242): # lampjes
    d.gloed(x, 60, 62, '#a86c20', .8); d.rect(x - 5, 72, 11, 12, RAND); d.buis(x - 4, 73, 9, 10, MESSING); d.bol(x, 60, 11, 13, ['#e8b050', '#ffd880', '#fff4c8', '#ffffff'], RAND, 1.2)
d.ovaal(135, 84, 74, 76, '#3c2818', .4); d.ovaal(132, 80, 74, 76, RAND); ring = np.hypot((xx - 132) / 73, (yy - 80) / 75); h = np.arctan2(yy - 80, xx - 132); m = (ring <= 1) & (ring > .85); d.zet(m, d.trap(.5 - np.cos(h - .85) * .26 + np.cos((ring - .92) * 40) * .3 + d.ruis(9, 2, 6) * .12, HOUT)); d.zet((ring <= .875) & (ring > .858), MESSING[5]); d.zet((ring <= .858) & (ring > .84), RAND)
for i in range(16): a = i / 16 * 2 * math.pi; d.bol(132 + math.cos(a) * 67.6, 80 + math.sin(a) * 69.6, 2, 2, MESSING, RAND)
# plankje met beker, tandenborstels en zeep
d.rect(0, 150, W, 5, '#fbfcf6'); d.rect(0, 155, W, 3, WIT[2]); d.rect(0, 158, W, 1, WIT[0]); d.zet(yy >= 159, d.trap(.8 - (yy - 159) / 40, WIT))
for x, a, c in [(23, 17, '#d83838'), (31, 34, '#2c78c0')]: d.lijn(27, 148, a, 116, RAND, 4); d.lijn(28, 148, a + 1, 116, c, 2); d.rect(a - 1, 110, 6, 8, RAND); d.rect(a, 111, 4, 6, '#ffffff')
d.buis(19, 130, 18, 20, ['#1c3c5c', '#2c6490', '#4c98c4', '#90d0ec', '#e0f8ff']); d.rect(18, 129, 20, 2, '#e0f8ff')
d.buis(228, 126, 16, 24, ['#5c1c48', '#9c3478', '#d868a8', '#f8b0d0', '#ffffff']); d.rect(230, 122, 12, 4, RAND); d.rect(234, 115, 4, 8, WIT[3]); d.rect(228, 114, 10, 4, RAND); d.rect(229, 115, 8, 2, WIT[4]); d.rect(231, 134, 10, 8, '#fff8f0'); d.rect(233, 136, 6, 1, '#9c3478'); d.rect(233, 138, 4, 1, '#9c3478')
d.bewaar('spiegel')
