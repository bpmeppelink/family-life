# Muziek van het dartspel, zelf geschreven: "Drie in de roos", een stampend cafedeuntje met trekzak, gitaar en handgeklap.
# Gebruikt het gereedschap uit flippermuziek.py (zelfde eisen). Gebruik: python3 scripts/dartmuziek.py
exec(open('scripts/flippermuziek.py').read().split('# ---- 1.')[0])
s = Stuk(128, 24); ACC, GTR, BAS, PIA, FLU, DR = 0, 1, 2, 3, 4, 9
for a in ((ACC, 21, 100, 52, 45), (GTR, 25, 82, 88, 40), (BAS, 32, 104, 64, 20), (PIA, 3, 80, 40, 40), (FLU, 72, 66, 80, 65), (DR, 0, 100, 64, 40)): s.stem(*a)
ak = {'D': 'D F# A', 'G': 'G B D', 'A': 'A C# E', 'Bm': 'B D F#', 'Em': 'E G B', 'E': 'E G# B'}
form = 'D D G A D Bm Em A  D D G A Bm G A D  G D A Bm G D E A'.split()
for m, a in enumerate(form):
    t = m * 4; T = ak[a].split(); r = n(T[0] + '2'); r -= 12 * (r > 43); k = n(T[2] + '2'); k -= 12 * (k > 43); tonen = [n(x + '4') - 12 * (n(x + '4') > 70) for x in T]
    for i, q in enumerate((r, k, r, k)): s.noot(BAS, q, t + i, .6, 100 if i % 2 == 0 else 88)
    for i in range(4): [s.noot(GTR, p, t + i + .5, .28, 74) for p in tonen]; s.noot(DR, HH, t + i + .5, .1, 66)
    for q in (0, 2): s.noot(DR, KICK, t + q, .2, 108)
    for q in (1, 3): s.noot(DR, KLAP, t + q, .2, 92); s.noot(DR, SNARE, t + q, .2, 62)
    if m >= 8: [s.noot(PIA, p + 12, t + q, .3, 62) for q in (0, 1.5, 3) for p in tonen]
    if m % 8 == 0: s.noot(DR, CRASH, t, 1, 74)
    if m % 8 == 7: [s.noot(DR, d, t + 2 + i / 2, .2, 84 + i * 5) for i, d in enumerate((TOM1, TOM1, TOM2, SNARE))]
A = 'F#5:.75 F#5:.25 A5:1 F#5:.5 E5:.5 D5:1 | E5:.5 F#5:.5 E5:.5 D5:.5 B4:1 A4:1 | B4:.75 D5:.25 G5:1 F#5:.5 E5:.5 D5:1 | C#5:.5 D5:.5 E5:1 A4:1 r:1 | '
s.wijs(ACC, 0, A + 'F#5:.75 F#5:.25 A5:1 B5:.5 A5:.5 F#5:1 | D5:.5 F#5:.5 B5:1 A5:.5 F#5:.5 D5:1 | E5:.75 G5:.25 F#5:.5 E5:.5 D5:.5 C#5:.5 B4:1 | C#5:1 E5:1 A5:1 r:1', 98, leg=.82)
s.wijs(ACC, 8, A + 'D5:.5 F#5:.5 B5:1 A5:.5 F#5:.5 D5:1 | G5:.5 F#5:.5 G5:.5 B5:.5 A5:1 G5:1 | E5:.5 F#5:.5 G5:.5 E5:.5 C#5:1 A4:1 | D5:1 F#5:.5 A5:.5 D6:1 r:1', 102, leg=.82)
s.wijs(FLU, 16, 'B5:1.5 A5:.5 G5:1 B5:1 | A5:2 F#5:1 D5:1 | E5:1.5 F#5:.5 G5:1 E5:1 | F#5:3 r:1 | B5:1.5 A5:.5 G5:1 D6:1 | A5:1 F#5:1 D5:2 | E5:1 G#5:1 B5:1 G#5:1 | A5:2 E5:1 C#5:1', 88)
s.wijs(ACC, 16, 'G4:1 B4:1 D5:1 B4:1 | F#4:1 A4:1 D5:1 A4:1 | E4:1 A4:1 C#5:1 A4:1 | D5:1 B4:1 F#4:1 r:1 | G4:1 B4:1 D5:1 G5:1 | F#5:1 D5:1 A4:2 | G#4:1 B4:1 E5:1 B4:1 | A4:.5 B4:.5 C#5:.5 E5:.5 A5:1 r:1', 80, leg=.8)
s.bewaar('darts', -19)
