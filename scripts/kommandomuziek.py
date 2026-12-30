# Muziek van de shooter, zelf geschreven: een eigen stuk per level, een eindbaasstuk, een menustuk en een overwinning. Stijl: marskoper, slapbas en rockgitaar door elkaar.
# Klinkt met FluidR3 GM (MIT-licentie). Nodig: pip install mido; fluidsynth, fluid-soundfont-gm, ffmpeg. Gebruik: python3 scripts/kommandomuziek.py [mars baas menu winst]
import sys
bron = open('scripts/flippermuziek.py').read(); exec(bron[:bron.index('# ---- 1.')]) # zelfde gereedschap als bij de flipperkast
TRP, BRS, TUB, BAS, GTR, KOR, HIT, ACC, STR = 0, 1, 2, 3, 4, 5, 6, 7, 8; DR = 9
AK = {'Am': 'A C E', 'Dm': 'D F A', 'E': 'E G# B', 'F': 'F A C', 'G': 'G B D', 'C': 'C E G', 'Bb': 'A# D F', 'B7': 'B D# A', 'Em': 'E G B'}
def band(s, trp=100, gtr=84): [s.stem(*a) for a in ((TRP, 56, trp, 52, 55), (BRS, 61, 92, 76, 55), (TUB, 58, 104, 64, 25), (BAS, 36, 112, 64, 10), (GTR, 30, gtr, 34, 35), (KOR, 52, 96, 88, 85), (HIT, 55, 96, 64, 70), (ACC, 21, 88, 98, 40), (STR, 48, 74, 28, 75), (DR, 0, 114, 64, 35))]
def rol(s, t, l, v0=60, v1=112): k = int(l * 8); [s.noot(DR, SNARE, t + i / 8, .1, v0 + (v1 - v0) * i / k) for i in range(k)]
def marsdrum(s, m, vol=1, vul=False):
    t = m * 4
    for q in (0, 1, 2, 3): s.noot(DR, KICK, t + q, .2, 112 if q % 2 == 0 else 98); s.noot(DR, HH, t + q + .5, .1, 84)
    for q, v in ((.5, 74), (.75, 66), (1, 116), (1.5, 78), (1.75, 70), (2.5, 74), (2.75, 66), (3, 118), (3.5, 84), (3.75, 88)): s.noot(DR, SNARE, t + q, .1, v)
    if vol > 1: [s.noot(DR, OH if q == 3 else HH, t + q, .1, 92) for q in range(4)]
    if vul: [s.noot(DR, d, t + 2 + i / 4, .2, 98 + i * 3) for i, d in enumerate((SNARE, SNARE, TOM1, TOM1, TOM2, TOM2, 41, 41))]
def laag(a): r = n(AK[a].split()[0] + '2'); return r - 12 * (r > 43)
def slap(s, m, a, druk=True): # slapbas: grondtoon, octaaf en een loopje
    t, r = m * 4, laag(a); kw = 6 if a == 'B7' else 7; rij = ((0, 0, .4), (.75, 0, .2), (1, 12, .3), (1.5, 0, .2), (1.75, 0, .2), (2, kw, .3), (2.5, 12, .3), (3, 0, .3), (3.25, 10, .2), (3.5, 12, .3)) if druk else ((0, 0, .5), (1, 7, .5), (2, 0, .5), (3, 7, .5)); [s.noot(BAS, r + p, t + q, d, 112 if p != 0 or q == 0 else 100) for q, p, d in rij]
def tonen(a, o=4, top=71): return sorted(n(x + str(o)) - 12 * (n(x + str(o)) > top) for x in AK[a].split())
def koper(s, m, a, plek=(.5, 1.5, 2.5, 3.5), v=86, d=.25): [s.noot(BRS, p, m * 4 + q, d, v) for q in plek for p in tonen(a)]
def powerriff(s, m, a, pat, v=96): r = n(AK[a].split()[0] + '3'); r -= 12 * (r > 52); [(s.noot(GTR, r + p, m * 4 + q, d, v), s.noot(GTR, r + p + 7, m * 4 + q, d, v - 8)) for q, p, d in pat]
def hit(s, t, a, v=112): [s.noot(HIT, p, t, .6, v) for p in tonen(a, 3, 60)[:2]]; s.noot(DR, CRASH, t, 1, 112)
CHUG = [(i / 2, 0, .2) for i in range(8)]; GAL = [(q + d, 0, .16) for q in range(4) for d in (0, .5, .75)]
wat = sys.argv[1:] or ['mars', 'baas', 'menu', 'winst']
if 'mars' in wat: # ---- level 1: Operatie Berenval, la klein, 156. Winterse mars met accordeon en een brommend mannenkoor
    s = Stuk(156, 36); band(s); form = 'Am Am Am E  Am Am Dm Am F G Am E  Am Am Dm F G E Am Am  C G Am E F C Dm E  Am F G Am Am F E E'.split()
    for m, a in enumerate(form):
        t = m * 4; intro = m < 4
        if intro: rol(s, t, 1.5 if m < 3 else 4, 64, 100 if m < 3 else 122); hit(s, t, a, 118); s.noot(TUB, laag(a), t, 1, 112); [s.noot(KOR, p - 12, t, 1.4, 110) for p in tonen(a)]; [s.noot(DR, KICK, t + q, .2, 110) for q in (0, 2)]; [s.noot(47 and TUB, laag(a) + q2, t + q, .4, 100) for q, q2 in ((2, 0), (2.5, 0), (3, 0))]; continue
        marsdrum(s, m, 2 if m >= 28 else 1, m % 8 == 3); slap(s, m, a); koper(s, m, a) if not 20 <= m < 28 else koper(s, m, a, (0, 1.5, 3), 74, .5)
        for q in (0, 2): s.noot(TUB, laag(a) + (7 if q else 0) - (12 if q and laag(a) + 7 > 47 else 0), t + q, .7, 100)
        if m % 8 == 4: hit(s, t, a)
        if 12 <= m < 20: [s.noot(KOR, p - 12, t + q, .5, 104) for q in (0, 2) for p in tonen(a)] # koor stampt mee
        if m >= 28: powerriff(s, m, a, GAL, 92)
        elif m >= 12: powerriff(s, m, a, CHUG, 70)
        if 20 <= m < 28: [s.noot(STR, p + 12, t, 3.9, 70) for p in tonen(a)]
    A = 'A4:.75 A4:.25 E5:1 D5:.5 C5:.5 B4:.5 C5:.5 | A4:1 E4:1 A4:.5 B4:.5 C5:.5 E5:.5 | F5:1.5 E5:.5 D5:.5 E5:.5 F5:.5 A5:.5 | E5:2 r:.5 C5:.5 D5:.5 E5:.5 | '
    s.wijs(TRP, 4, A + 'F5:.75 F5:.25 C5:1 F5:.5 G5:.5 A5:1 | G5:.75 G5:.25 D5:1 G5:.5 A5:.5 B5:1 | C6:1 B5:.5 A5:.5 E5:1 C5:1 | B4:.5 C5:.5 D5:.5 E5:.5 G#5:1 E5:1', 108, leg=.86)
    s.wijs(TRP, 12, A + 'A5:.75 A5:.25 G5:.5 F5:.5 G5:1 C5:1 | B4:.5 D5:.5 G5:.5 F5:.5 E5:.5 D5:.5 B4:1 | A4:.5 C5:.5 E5:1 A5:2 | A5:.5 r:.5 A5:.5 r:.5 A5:1 r:1'.replace('| A5:.5 r:.5', '| A5:.5 r:.5').replace('A5:.75 A5:.25 G5:.5 F5:.5 G5:1 C5:1', 'A5:.75 A5:.25 G5:.5 F5:.5 G5:1 D5:1 | G#4:.5 B4:.5 E5:1 D5:.5 C5:.5 B4:1').replace('B4:.5 D5:.5 G5:.5 F5:.5 E5:.5 D5:.5 B4:1 | A4', 'A4'), 110, leg=.86)
    s.wijs(ACC, 20, 'G5:.5 E5:.5 G5:.5 C6:.5 B5:.5 A5:.5 G5:1 | D5:.5 G5:.5 B5:.5 G5:.5 D6:1 B5:1 | C6:.5 B5:.5 A5:.5 B5:.5 C6:.5 A5:.5 E5:1 | G#5:.5 A5:.5 B5:.5 G#5:.5 E5:2 | A5:.5 F5:.5 A5:.5 C6:.5 D6:.5 C6:.5 A5:1 | G5:.5 E5:.5 G5:.5 C6:.5 E6:1 C6:1 | D6:.5 C6:.5 A5:.5 F5:.5 A5:.5 D5:.5 F5:1 | E5:.5 F5:.5 E5:.5 D5:.5 B4:.5 D5:.5 E5:1', 104, leg=.8)
    s.wijs(TRP, 20, 'E5:4 | D5:4 | C5:4 | B4:4 | C5:4 | E5:4 | F5:4 | E5:2 G#5:2', 70)
    s.wijs(TRP, 28, 'E5:1.5 A5:.5 C6:1 B5:.5 A5:.5 | A5:1.5 F5:.5 C5:1 F5:1 | G5:1.5 D5:.5 B5:1 A5:.5 G5:.5 | E5:3 r:1 | E5:1.5 A5:.5 C6:1 B5:.5 A5:.5 | F5:1 A5:1 C6:1 A5:1 | B5:1.5 G#5:.5 E5:2 | E5:.25 E5:.25 E5:.5 G#5:.25 G#5:.25 G#5:.5 B5:.25 B5:.25 B5:.5 E6:1', 112, leg=.88)
    s.wijs(BRS, 28, 'C5:1.5 E5:.5 E5:1 D5:.5 C5:.5 | C5:1.5 A4:.5 A4:1 C5:1 | B4:1.5 G4:.5 D5:1 C5:.5 B4:.5 | C5:3 r:1 | C5:1.5 E5:.5 E5:1 D5:.5 C5:.5 | C5:1 F5:1 A5:1 F5:1 | E5:1.5 B4:.5 G#4:2 | B4:.25 B4:.25 B4:.5 E5:.25 E5:.25 E5:.5 G#5:.25 G#5:.25 G#5:.5 B5:1', 92, leg=.88); s.bewaar('kommando-1', -16)
if 'baas' in wat: # ---- eindbaas: mi klein, 174, zware gitaren, pauken en koperstoten
    s = Stuk(174, 24); band(s, 104, 104); form = 'Em Em Em F  Em Em Em F  Em Em G F Am C B7 B7  Em F Em F Am G F B7'.split()
    for m, a in enumerate(form):
        t = m * 4; r = laag(a); L = m >= 4
        [s.noot(BAS, r + (12 if i % 4 == 3 else 0), t + i / 2, .4, 112) for i in range(8)]; powerriff(s, m, a, GAL if m % 4 != 3 else [(0, 0, .5), (.75, 0, .5), (1.5, 1, .5), (2, 0, .3), (2.5, 0, .3), (3, 3, .3), (3.5, 1, .3)], 104)
        for q in range(4): s.noot(DR, KICK, t + q, .2, 116); s.noot(DR, KICK, t + q + .5, .1, 96); s.noot(DR, SNARE, t + q + .5 if False else t + q, .1, 116 if q % 2 else 0) if q % 2 else None; s.noot(DR, OH if L else HH, t + q, .1, 88); s.noot(DR, HH, t + q + .5, .1, 74)
        [s.noot(TUB, r, t + q, .5, 108) for q in (0, 1.5, 3)]
        if m % 4 == 0: hit(s, t, a, 122)
        if m % 4 == 3: [s.noot(DR, d, t + 2 + i / 4, .2, 104 + i * 2) for i, d in enumerate((SNARE, SNARE, TOM1, TOM1, TOM2, TOM2, 41, 41))]
        if m >= 16: [s.noot(KOR, p - 12, t, 3.8, 104) for p in tonen(a)]; [s.noot(STR, p + 12, t + i / 2, .4, 84) for i in range(8) for p in (tonen(a)[i % 3],)]
        else: [s.noot(KOR, p - 12, t + q, .4, 110) for q in ((0,) if m % 2 == 0 else (0, 2, 2.5)) for p in tonen(a)]
    s.wijs(BRS, 4, 'E4:1.5 E4:.5 G4:1 F4:1 | E4:1.5 B4:.5 A#4:1 A4:1 | G4:1.5 E4:.5 G4:1 A#4:1 | A4:1 F4:1 C5:2', 112); s.wijs(TRP, 4, 'E5:1.5 E5:.5 G5:1 F5:1 | E5:1.5 B5:.5 A#5:1 A5:1 | G5:1.5 E5:.5 G5:1 A#5:1 | A5:1 F5:1 C6:2', 106)
    s.wijs(TRP, 8, 'B5:2 G5:1 E5:1 | F#5:1 G5:.5 F#5:.5 E5:2 | D5:1 G5:1 B5:1 D6:1 | C6:2 A5:2 | E5:1 A5:1 C6:1 B5:.5 A5:.5 | G5:2 E5:2 | D#5:1 F#5:1 A5:1 B5:1 | B5:.5 B5:.5 B5:.5 B5:.5 D#6:2', 112)
    s.wijs(BRS, 16, 'E4:.5 E4:.5 E4:1 B4:2 | F4:.5 F4:.5 F4:1 C5:2 | E4:.5 E4:.5 E4:1 B4:2 | F4:.5 F4:.5 F4:1 C5:2 | A4:1 C5:1 E5:2 | G4:1 B4:1 D5:2 | F4:1 A4:1 C5:2 | D#5:1 B4:1 F#4:1 B4:1', 112); s.bewaar('kommando-baas', -15.5)
if 'menu' in wat: # ---- menu: trom, tuba en een sluipend loopje
    s = Stuk(112, 8); band(s); form = 'Am Am F E Am Am F E'.split()
    for m, a in enumerate(form):
        t = m * 4; slap(s, m, a, m >= 4); [s.noot(DR, SNARE, t + q, .1, v) for q, v in ((0, 96), (.5, 60), (.75, 66), (1, 90), (1.5, 60), (1.75, 66), (2, 96), (2.25, 60), (2.5, 66), (2.75, 72), (3, 100), (3.5, 84))]; [s.noot(DR, KICK, t + q, .2, 96) for q in (0, 2)]; [s.noot(STR, p, t, 3.8, 70) for p in tonen(a)]; [s.noot(KOR, p - 12, t, 3.8, 74) for p in tonen(a)] if m >= 4 else None
    s.wijs(TRP, 0, 'r:4 | E4:.5 A4:.5 B4:.5 C5:.5 E5:2 | F5:1.5 E5:.5 C5:1 A4:1 | B4:3 r:1 | A4:1.5 C5:.5 E5:2 | A5:1.5 G5:.5 E5:2 | F5:1 E5:.5 D5:.5 C5:1 D5:1 | E5:3 r:1', 88); s.bewaar('kommando-menu', -18)
if 'winst' in wat: # ---- missie volbracht: fanfare en dan rustig doormarcheren
    s = Stuk(144, 8); band(s); form = 'C F G C  C F G G'.split()
    for m, a in enumerate(form): t = m * 4; marsdrum(s, m, 1, m == 7); slap(s, m, a, False); koper(s, m, a, (0, .75, 1.5, 2.5, 3) if m < 3 else (.5, 1.5, 2.5, 3.5), 98 if m < 4 else 66); hit(s, t, a) if m in (0, 3) else None
    s.wijs(TRP, 0, 'G4:.25 G4:.25 G4:.5 C5:1 E5:1 G5:1 | A5:1.5 G5:.5 F5:1 A5:1 | B5:1 A5:.5 B5:.5 D6:2 | C6:3 r:1 | E5:1 G5:.5 E5:.5 C5:1 G4:1 | A4:1 C5:.5 F5:.5 A5:2 | G5:1 F5:.5 D5:.5 B4:1 D5:1 | G4:.5 A4:.5 B4:.5 D5:.5 G5:1 r:1', 112, leg=.88); s.bewaar('kommando-winst', -16)
