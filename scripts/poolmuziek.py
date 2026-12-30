# Muziek bij het poolen, zelf geschreven: "Krijt op je keu" (trage bluesshuffle in sol) en "Zwarte bal" (spannend, voor als de 8 erom gaat).
# Klinkt met FluidR3 GM (MIT-licentie). Nodig: pip install mido; fluidsynth, fluid-soundfont-gm, ffmpeg. Gebruik: python3 scripts/poolmuziek.py
import sys, re
bron = open('scripts/flippermuziek.py').read(); exec(bron[:bron.index('# ---- 1.')]) # zelfde gereedschap als bij de flipperkast
BEZEM, TIK, RIDE2 = 40, 37, 53
sw = lambda t: int(t) + {0: 0, .5: .66, .25: .33, .75: .83}.get(round(t - int(t), 2), t - int(t)) # swing
class Swing(Stuk):
    def noot(s, c, p, t, d, v): super().noot(c, p, sw(t) if t >= 0 else t, d, v)
BAS, PNO, ORG, GTR, DR = 0, 1, 2, 3, 9
def ritme(s, m, vol=1):
    t = m * 4
    for q in range(4): s.noot(DR, RIDE, t + q, .3, 62 + 10 * (q % 2)); 
    for q in (1.5, 3.5): s.noot(DR, RIDE, t + q, .2, 50)
    for q in (1, 3): s.noot(DR, 44, t + q, .2, 70); s.noot(DR, BEZEM if vol else TIK, t + q, .2, 54)
    s.noot(DR, KICK, t, .2, 66)
    if m % 4 == 3: s.noot(DR, SNARE, t + 3.5, .2, 48)
AK = {'G7': ('G2', 'B2 D3 E3 F3', 'F3 B3 E4'), 'C7': ('C3', 'E3 G3 A3 A#3', 'E3 A#3 D4'), 'D7': ('D3', 'F#3 A3 B3 C4', 'F#3 C4 E4'), 'E7': ('E3', 'G#3 B3 C#4 D4', 'G#3 D4 F#4'), 'Am7': ('A2', 'C3 E3 G3 A3', 'G3 C4 E4')}
s = Swing(104, 24)
for a in ((BAS, 32, 112, 64, 20), (PNO, 0, 88, 44, 45), (ORG, 17, 56, 92, 60), (GTR, 26, 96, 78, 55), (DR, 0, 92, 64, 35)): s.stem(*a)
form = 'G7 C7 G7 G7 C7 C7 G7 E7 Am7 D7 G7 D7 '.split() * 2
for m, a in enumerate(form):
    r, loop, ak = AK[a]; t = m * 4; loop = loop.split(); volg = n(AK[form[(m + 1) % 24]][0]); r = n(r); lijn = [r, n(loop[0]), n(loop[1]), volg + (1 if m % 2 else -1)] if m % 2 == 0 else [r, n(loop[1]), n(loop[2]), volg - 1]
    for q, p in enumerate(lijn): s.noot(BAS, p - (12 if p > 52 else 0), t + q, .9, 96 - 6 * (q % 2))
    for q, d in ((.5, .3), (2.5, .3)) if m % 3 else ((0, .4), (1.5, .25), (3.5, .3)): [s.noot(PNO, n(p) + 12, t + q, d, 62) for p in ak.split()]
    if m >= 12: [s.noot(ORG, n(p) + 12, t, 3.8, 48) for p in ak.split()]
    ritme(s, m, m >= 4)
# zangerige gitaar, met ruimte; daarna antwoordt de piano
s.wijs(GTR, 0, 'r:1 D4:.5 F4:.5 G4:1 A#4:.5 B4:.5 | D5:1.5 C5:.5 A#4:.5 G4:1.5 | r:1 G4:.5 A#4:.5 C5:.5 C#5:.5 D5:1 | F5:.5 D5:.5 B4:1 G4:2 | r:.5 G4:.5 A#4:.5 C5:.5 E5:1 D#5:.5 C5:.5 | A#4:1.5 G4:.5 E4:2 | r:1 D5:.5 B4:.5 G4:1 F4:1 | E4:.5 G#4:.5 B4:.5 D5:.5 E5:2 | C5:1 E5:.5 D5:.5 C5:.5 A4:1.5 | F#4:.5 A4:.5 C5:1 A4:.5 F#4:.5 D4:1 | G4:.5 A#4:.5 B4:.5 D5:.5 G5:1 F5:.5 D5:.5 | C5:.5 B4:.5 A4:1 r:2', 82)
s.wijs(PNO, 12, 'G5:.5 A#5:.5 B5:1 r:.5 D6:.5 B5:1 | C6:.5 A#5:.5 G5:1 r:2 | D5:.5 F5:.5 G5:.5 A#5:.5 B5:.5 G5:.5 F5:.5 D5:.5 | G5:3 r:1 | E5:.5 G5:.5 A#5:.5 C6:.5 D6:.5 C6:.5 A#5:1 | G5:1.5 E5:.5 C5:2 | r:.5 B5:.5 D6:.5 B5:.5 G5:.5 F5:.5 D5:1 | G#5:.5 B5:.5 D6:1 E6:2 | C6:.5 A5:.5 G5:.5 E5:.5 C5:2 | D5:.5 F#5:.5 A5:.5 C6:.5 E6:1 D6:1 | B5:.5 G5:.5 F5:.5 D5:.5 G5:2 | F#5:.5 E5:.5 D5:1 r:2', 84)
s.wijs(GTR, 16, 'r:4 | r:2 C5:.5 D#5:.5 E5:1 | r:4 | r:4', 70); s.bewaar('pool-1', -20)
# ---- spannend: sluipende bas, tikkende klok, zachte orgelwolk
s = Swing(92, 8)
for a in ((BAS, 32, 116, 64, 25), (PNO, 4, 84, 50, 60), (ORG, 17, 50, 90, 80), (GTR, 11, 80, 80, 90), (DR, 0, 88, 64, 45)): s.stem(*a)
for m in range(8):
    t = m * 4; b = (['G2', 'A#2', 'C3', 'C#3'] if m % 4 < 2 else ['D3', 'C3', 'A#2', 'F#2'] if m % 4 == 3 else ['C3', 'D#3', 'F3', 'F#3'])
    [s.noot(BAS, n(p) - (12 if n(p) > 52 else 0), t + q, .6, 100) for q, p in enumerate(b)]; [s.noot(DR, TIK, t + q, .1, 76 if q % 2 else 58) for q in range(4)]; [s.noot(DR, HH, t + q + .5, .1, 44) for q in range(4)]
    ak = ['G4 A#4 D5', 'G4 A#4 E5', 'G4 C5 D#5', 'F#4 C5 D5'][m % 4].split(); [s.noot(ORG, n(p), t, 3.9, 46 + m * 2) for p in ak]; [s.noot(PNO, n(p), t + 1.5, .3, 60) for p in ak]
    if m % 2: s.noot(GTR, n(ak[2]) + 12, t + 2, 1.5, 66); s.noot(GTR, n(ak[1]) + 12, t + 3, 1, 58)
s.bewaar('pool-2', -20)
