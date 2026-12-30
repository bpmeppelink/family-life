# Muziek van de flipperkast, zelf geschreven: "Voorwaarts" (stoere mars met koper, gitaar en slagwerk) en "Alles of niets" (hetzelfde leger op volle snelheid, voor drie ballen tegelijk).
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
KOP, TRP, STR, GTR, BAS, PAU, DR = 0, 1, 2, 3, 4, 5, 9
AK = {'Dm': 'D F A', 'A#': 'A# D F', 'A': 'A C# E', 'C': 'C E G', 'F': 'F A C', 'Gm': 'G A# D', 'Em': 'E G B', 'D': 'D F# A', 'B': 'B D# F#', 'Am': 'A C E'}
def leger(s, form, vol, dicht): # gitaar en bas in galop, marstrom, pauken en koperstoten
    for a in ((KOP, 61, 100, 74, 55), (TRP, 56, 104, 50, 60), (STR, 48, 82, 88, 70), (GTR, 30, 74, 34, 25), (BAS, 36, 104, 64, 10), (PAU, 47, 104, 70, 60), (DR, 0, 112, 64, 35)): s.stem(*a)
    for m, a in enumerate(form):
        t = m * 4; T = AK[a].split(); r = n(T[0] + '2'); r -= 12 * (r > 45); k = n(T[2] + '2'); k -= 12 * (k > r + 9)
        for b in range(4):
            for q, v in ((0, 100), (.5, 84), (.75, 90)): p = k if b == 3 and q else r; s.noot(BAS, p - 12 * (p > 40), t + b + q, .22, v); [s.noot(GTR, p + 12 + i, t + b + q, .2 if q else .4, v - 14) for i in (0, 7)]
        for q in (0, .75, 1.5, 2, 2.75) if vol(m) else (0, 2): s.noot(DR, KICK, t + q, .2, 112)
        for q in (1, 3): s.noot(DR, SNARE, t + q, .2, 114)
        for q in (.5, .75, 1.5, 1.75, 2.25, 2.5, 3.5, 3.75): s.noot(DR, SNARE, t + q, .1, 52 + (m % 2) * 6)
        for i in range(8 if not dicht else 16): s.noot(DR, HH if vol(m) else RIDE, t + i * (.5 if not dicht else .25), .1, 78 if i % 2 == 0 else 58)
        if m % 4 == 0: s.noot(DR, CRASH, t, 1, 104)
        s.noot(PAU, r, t, .5, 104); s.noot(PAU, r, t + 1.5, .3, 82)
        if m % 4 == 3: [s.noot(DR, d, t + 2 + i / 4, .2, 90 + i * 4) for i, d in enumerate((SNARE, SNARE, TOM1, TOM1, TOM2, TOM2, SNARE, SNARE))]; [s.noot(PAU, r, t + 3 + i / 4, .2, 84 + i * 8) for i in range(4)]
        hoog = [n(x + '4') - 12 * (n(x + '4') > 70) for x in T]
        for q, d in ((0, .3), (1.5, .3), (2.5, .5)) if vol(m) else ((0, 1.5),): [s.noot(KOP, p, t + q, d, 88) for p in hoog]
        [s.noot(STR, p + 12, t, 3.9, 62) for p in hoog]
# ---- 1. voorwaarts, re klein, 160
s = Stuk(160, 32); form = 'Dm Dm A# A  Dm Dm C Dm A# C Dm A  F C Gm Dm A# F Gm A  Dm Dm C Dm A# C Dm A  Gm A A# A'.split(); leger(s, form, lambda m: not 12 <= m < 20, False)
s.wijs(TRP, 0, 'r:3 A4:.5 A4:.5 | D5:3 A4:.5 A4:.5 | D5:1 F5:1 A#5:2 | A5:.5 A5:.25 A5:.25 A5:.5 G5:.5 E5:1 C#5:1', 96)
A = 'D5:.75 D5:.25 D5:.5 F5:.5 A5:1.5 G5:.5 | F5:.5 E5:.5 D5:1 A4:1 D5:1 | E5:.75 E5:.25 E5:.5 G5:.5 C6:1.5 A#5:.5 | A5:3 r:1 | A#5:.75 A#5:.25 A#5:.5 A5:.5 G5:1 F5:1 | G5:.75 G5:.25 G5:.5 F5:.5 E5:1 G5:1 | F5:1 E5:.5 D5:.5 A5:2 | A5:1 G5:.5 E5:.5 C#5:1 E5:1'
s.wijs(TRP, 4, A, 106, leg=.85); s.wijs(KOP, 4, A, 92, -12, .85)
B = 'A5:2 F5:1 C5:1 | G5:2 E5:1 C5:1 | A#5:1.5 A5:.5 G5:1 D5:1 | F5:3 D5:1 | D5:1 F5:1 A#5:1 D6:1 | C6:2 A5:1 F5:1 | G5:1 A5:1 A#5:1 G5:1 | A5:2 C#6:1 E6:1'
s.wijs(STR, 12, B, 100); s.wijs(KOP, 12, B, 84, -12)
s.wijs(TRP, 20, A, 112, leg=.85); s.wijs(KOP, 20, A, 98, -12, .85); s.wijs(STR, 20, 'A5:4 | F5:4 | G5:4 | A5:2 D6:2 | A#5:4 | C6:4 | D6:4 | C#6:2 E6:2', 88)
C = 'A#5:.5 r:.5 A#5:.5 r:.5 A5:.5 G5:.5 D5:1 | C#5:.5 E5:.5 A5:.5 C#6:.5 E6:2 | D6:.5 r:.5 D6:.5 r:.5 C6:.5 A#5:.5 F5:1 | A5:.5 G5:.5 F5:.5 E5:.5 C#5:1 A4:1'
s.wijs(TRP, 28, C, 108); s.wijs(KOP, 28, C, 96, -12); s.bewaar('flipper-1', -17)
# ---- 2. alles of niets, mi klein, 184
s = Stuk(184, 16); form = 'Em Em C D Em Em C B  Am Em C D Am C B B'.split(); leger(s, form, lambda m: True, True)
M = 'E5:.5 E5:.5 G5:.5 E5:.5 B5:1 A5:1 | G5:.5 F#5:.5 E5:.5 F#5:.5 G5:1 B4:1 | C5:.5 E5:.5 G5:.5 C6:.5 B5:1 G5:1 | '
M1 = M + 'A5:1 F#5:1 D5:1 F#5:1 | ' + M + 'B5:1 A5:.5 G5:.5 F#5:1 D#5:1'; s.wijs(TRP, 0, M1, 110, leg=.8); s.wijs(KOP, 0, M1, 94, -12, .8)
M2 = 'C6:1.5 B5:.5 A5:1 E5:1 | B5:1.5 A5:.5 G5:1 E5:1 | C5:.5 D5:.5 E5:.5 G5:.5 C6:2 | D6:1 A5:1 F#5:1 D6:1 | E6:1.5 D6:.5 C6:1 A5:1 | G5:1 C6:1 E6:2 | D#6:.5 B5:.5 F#5:.5 B5:.5 D#6:.5 B5:.5 F#5:.5 B5:.5 | D#6:1 r:1 B5:.5 C6:.5 C#6:.5 D#6:.5'
s.wijs(STR, 8, M2, 104); s.wijs(TRP, 8, M2, 104, leg=.85); s.wijs(KOP, 8, M2, 90, -12); s.bewaar('flipper-2', -16.5)
