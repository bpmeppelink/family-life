# Muziek van de flipperkast, zelf geschreven: "Nacht boven Ezinge" (spannende surf) en "Koeienregen" (boerenpolka op volle snelheid).
# Klinkt met FluidR3 GM (MIT-licentie). Nodig: pip install mido; fluidsynth, fluid-soundfont-gm, ffmpeg. Gebruik: python3 scripts/flippermuziek.py
import mido, random, subprocess, os, tempfile
TPB = 480; PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); TMP = tempfile.mkdtemp()
def n(s): p = PC[s[0]]; i = 1 + (s[1] in '#b'); return p + (0 if i == 1 else 1 if s[1] == '#' else -1) + 12 * (int(s[i:]) + 1)
class Stuk:
    def __init__(s, bpm, maten): s.bpm, s.maten, s.ev, s.r = bpm, maten, [], random.Random(5)
    def stem(s, c, prog, vol, pan, galm): s.ev += [(-1, 0, mido.Message('program_change', channel=c, program=prog))] + [(-1, 0, mido.Message('control_change', channel=c, control=a, value=v)) for a, v in ((7, vol), (10, pan), (91, galm))]
    def noot(s, c, p, t, d, v): s.ev += [(t, 2, mido.Message('note_on', channel=c, note=p, velocity=max(1, min(127, round(v + s.r.gauss(0, 3)))))), (t + d, 1, mido.Message('note_off', channel=c, note=p))]
    def wijs(s, c, maat, txt, v, tr=0, leg=.92, tril=False):
        t = maat * 4
        for w in txt.replace('|', ' ').split():
            p, d = w.split(':'); d = float(d)
            if p != 'r':
                if tril and d >= 1: [s.noot(c, n(p) + tr, t + i * .25, .24, v - (0 if i % 2 == 0 else 14)) for i in range(int(d * 4))] # surftremolo
                else: s.noot(c, n(p) + tr, t, d * leg, v)
            t += d
        assert t == (maat + txt.count('|') + 1) * 4, (txt, t)
    def bewaar(s, naam, lufs):
        L = s.maten * 4; m = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm))); al = [(0, 0, e) for t, o, e in s.ev if t < 0] + [(round((t + k * L) * TPB), o, e) for k in range(3) for t, o, e in s.ev if t >= 0]; nu = 0
        for t, o, e in sorted(al, key=lambda x: x[:2]): tr.append(e.copy(time=t - nu)); nu = t
        f = f'{TMP}/{naam}'; m.save(f + '.mid'); sec = L * 60 / s.bpm; print(naam, 'lus', round(sec, 4))
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', '44100', '-o', 'synth.reverb.room-size=0.55', '-o', 'synth.reverb.level=0.5', '-F', f + '.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', f + '.mid'], check=True) # de tweede keer eruit knippen: dan zit de nagalm van het eind al in het begin
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f + '.wav', '-af', f'atrim=start={sec - .5}:end={2 * sec + .7},asetpts=PTS-STARTPTS,highpass=f=40,volume=volume=0dB,acompressor=threshold=-18dB:ratio=3:attack=8:release=120,loudnorm=I={lufs}:TP=-1.5:LRA=6:linear=true', '-ar', '44100', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', f'src/music/{naam}.m4a'], check=True)
KICK, SNARE, HH, OH, CRASH, TOM1, TOM2, RIM, COW, RIDE, KLAP = 36, 38, 42, 46, 49, 48, 45, 37, 56, 51, 39
# ---- 1. nacht boven Ezinge, mi klein, 152
s = Stuk(152, 32); GTR, BAS, ORG, THE, RIF, GLO, DR = 0, 1, 2, 3, 4, 5, 9
for a in ((GTR, 26, 104, 52, 85), (BAS, 34, 100, 64, 20), (ORG, 17, 58, 92, 60), (THE, 78, 78, 74, 100), (RIF, 28, 84, 30, 40), (GLO, 14, 56, 100, 100), (DR, 0, 100, 64, 40)): s.stem(*a)
ak = {'Em': 'E G B', 'Am': 'A C E', 'C': 'C E G', 'B7': 'B D# A', 'D': 'D F# A', 'G': 'G B D', 'F#': 'F# A C'}
form = 'Em Em C B7 Em Em C B7  Em Em Am Am C B7 Em B7  G D Am Em C G F# B7  Em Em Am Am C B7 Em B7'.split()
for m, a in enumerate(form):
    t = m * 4; r = n(ak[a].split()[0] + '2'); r -= 12 * (r > 43); kw = {'B7': 10, 'F#': 6}.get(a, 7); vol = 8 <= m
    for i, q in enumerate((0, 0, 12, 0, kw, 0, 12, kw)): s.noot(BAS, r + q, t + i / 2, .42, 96 if i % 2 == 0 else 84)
    for i in range(8): s.noot(DR, HH if i != 7 else OH, t + i / 2, .2, 66 if i % 2 else 84)
    for q in (0, 1.5, 2) if vol else (0, 2): s.noot(DR, KICK, t + q, .2, 108)
    for q in (1, 2.5, 3): s.noot(DR, SNARE, t + q, .2, 104 if q != 2.5 else 70)
    if m % 8 == 0: s.noot(DR, CRASH, t, 1, 92)
    if m % 8 == 7: [s.noot(DR, d, t + 2 + i / 4, .2, 88 + i * 3) for i, d in enumerate((SNARE, SNARE, TOM1, TOM1, TOM2, TOM2, SNARE, SNARE))]
    tonen = [n(x + '4') - 12 * (n(x + '4') > 70) for x in ak[a].split()]
    for q in (.5, 1.5, 2.5, 3.5): [s.noot(ORG, p, t + q, .22, 74) for p in tonen]
    if m < 8 or 16 <= m < 24: [s.noot(GLO, p + 12, t + i * .5 + 2, .5, 50) for i, p in enumerate(tonen)]
rif = 'E3:.5 E3:.5 G3:.5 E3:.5 A3:.5 E3:.5 A#3:.5 B3:.5'
for m in (0, 1, 4, 5): s.wijs(RIF, m, rif, 92, leg=.6)
for m in (2, 6): s.wijs(RIF, m, 'C3:.5 C3:.5 E3:.5 C3:.5 G3:.5 C3:.5 A3:.5 G3:.5 | B2:.5 B2:.5 D#3:.5 B2:.5 F#3:.5 A3:.5 B3:.5 D#4:.5', 92, leg=.6)
s.wijs(THE, 4, 'B4:2 E5:2 | G5:3 F#5:1 | E5:2 C5:2 | B4:3 D#5:1', 84)
A = 'B4:1.5 E5:.5 G5:1 F#5:.5 E5:.5 | B4:2 G4:.5 A4:.5 B4:1 | C5:1.5 E5:.5 A5:1 G5:.5 F#5:.5 | E5:3 C5:.5 D5:.5 | E5:1 G5:1 F#5:.5 E5:.5 C5:1 | D#5:1 F#5:1 B5:1 A5:1 | '
s.wijs(GTR, 8, A + 'G5:.5 F#5:.5 E5:3 | r:1 B4:.5 C5:.5 C#5:.5 D5:.5 D#5:1', 100, tril=True)
s.wijs(GTR, 16, 'D5:2 B4:1 D5:1 | F#5:2 A5:1 F#5:1 | E5:1.5 C5:.5 A4:2 | B4:3 E5:.5 F#5:.5 | G5:2 E5:1 G5:1 | B5:2 D5:2 | C5:1 E5:1 A5:1 G5:1 | F#5:2 D#5:1 B4:1', 98, tril=True)
s.wijs(THE, 16, 'G5:4 | A5:2 F#5:2 | E5:4 | G5:3 E5:1 | C5:2 E5:2 | D5:4 | A5:2 C5:2 | B5:4', 76)
s.wijs(GTR, 24, A + 'E5:1 B5:.5 A5:.5 G5:.5 F#5:.5 E5:1 | D#5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 G5:.5 F#5:1', 104, tril=True); s.wijs(THE, 24, 'E5:4 | G5:4 | A5:4 | E5:4 | G5:4 | F#5:4 | E5:4 | D#5:4', 66); s.bewaar('flipper-1', -17)
# ---- 2. koeienregen, sol groot, 172
s = Stuk(172, 16); ACC, BAN, TUB, FID, FLU = 0, 1, 2, 3, 4
for a in ((ACC, 21, 104, 58, 40), (BAN, 105, 88, 34, 30), (TUB, 58, 108, 64, 25), (FID, 110, 92, 92, 45), (FLU, 72, 72, 76, 60), (DR, 0, 104, 64, 35)): s.stem(*a)
ak2 = {'G': 'G B D', 'C': 'C E G', 'D': 'D F# A', 'E': 'E G# B', 'A': 'A C# E'}
form = 'G G C G  G E A D  G G C G  C G D G'.split()
for m, a in enumerate(form):
    t = m * 4; T = ak2[a].split(); r = n(T[0] + '2'); r -= 12 * (r > 43); k = n(T[2] + '2'); k -= 12 * (k > 43); tonen = [n(x + '4') - 12 * (n(x + '4') > 71) for x in T]
    for i, q in enumerate((r, k, r, k)): s.noot(TUB, q, t + i, .55, 104); [s.noot(ACC, p, t + i + .5, .25, 82) for p in tonen]; s.noot(DR, KICK, t + i, .2, 110); s.noot(DR, SNARE, t + i + .5, .2, 88); s.noot(DR, HH, t + i, .1, 70); s.noot(DR, HH, t + i + .5, .1, 84)
    for i in range(16): p = tonen[(0, 2, 1, 2)[i % 4]] + (12 if i % 8 in (3, 7) else 0); s.noot(BAN, p, t + i / 4, .22, 84 if i % 4 == 0 else 68)
    if m % 4 == 0: s.noot(DR, CRASH, t, 1, 90)
    for q in (0, 1, 2, 3) if m >= 8 else (): s.noot(DR, COW, t + q + .5, .1, 74)
    if m % 8 == 7: [s.noot(DR, SNARE, t + 2 + i / 4, .1, 80 + i * 4) for i in range(8)]
B1 = 'D5:.5 G5:.5 B5:.5 G5:.5 D5:.5 G5:.5 B5:1 | A5:.5 B5:.5 A5:.5 G5:.5 E5:.5 D5:.5 B4:1 | C5:.5 E5:.5 G5:.5 E5:.5 C6:.5 B5:.5 A5:.5 G5:.5 | B5:1 G5:1 D5:1 r:1 | '
s.wijs(FID, 0, B1 + 'D5:.5 G5:.5 B5:.5 G5:.5 D5:.5 G5:.5 B5:1 | G#5:.5 B5:.5 E6:.5 B5:.5 G#5:.5 E5:.5 B4:1 | C#5:.5 E5:.5 A5:.5 C#6:.5 B5:.5 A5:.5 G5:.5 E5:.5 | F#5:.5 A5:.5 D6:1 D5:.5 E5:.5 F#5:1', 104, leg=.8); s.wijs(FID, 8, B1 + 'E5:.5 G5:.5 C6:.5 G5:.5 E5:.5 G5:.5 C6:1 | B5:.5 A5:.5 G5:.5 A5:.5 B5:.5 D6:.5 B5:1 | A5:.5 F#5:.5 D5:.5 F#5:.5 A5:.5 C6:.5 B5:.5 A5:.5 | G5:1 B5:.5 D6:.5 G6:1 r:1', 108, leg=.8)
s.wijs(FLU, 8, B1 + 'E5:.5 G5:.5 C6:.5 G5:.5 E5:.5 G5:.5 C6:1 | B5:.5 A5:.5 G5:.5 A5:.5 B5:.5 D6:.5 B5:1 | A5:.5 F#5:.5 D5:.5 F#5:.5 A5:.5 C6:.5 B5:.5 A5:.5 | G5:1 B5:.5 D6:.5 G6:1 r:1', 90, 12, .7); s.bewaar('flipper-2', -16.5)
