# Muziek van de shooter, zelf geschreven: een eigen stuk per level, een eindbaasstuk, een menustuk en een overwinning. Stijl: marskoper, slapbas en rockgitaar door elkaar.
# Klinkt met FluidR3 GM (MIT-licentie). Nodig: pip install mido; fluidsynth, fluid-soundfont-gm, ffmpeg. Gebruik: python3 scripts/kommandomuziek.py [mars baas menu winst haven valk kloof trein]
import sys
bron = open('scripts/flippermuziek.py').read(); exec(bron[:bron.index('# ---- 1.')]) # zelfde gereedschap als bij de flipperkast
TRP, BRS, TUB, BAS, GTR, KOR, HIT, ACC, STR = 0, 1, 2, 3, 4, 5, 6, 7, 8; DR = 9
import numpy as np; from scipy.signal import butter, sosfilt; from scipy.io import wavfile
SR = 44100
def fil(x, soort, f, orde=2): return sosfilt(butter(orde, f, soort, fs=SR, output='sos'), x, axis=0)
class Stuk(Stuk): # opzwepende productie: elke groep apart gespeeld en bewerkt, zoals een band in de studio
    pomp, tempo = 1., 1.
    def opzwepen(s, form, van=4, gitaar=True, rust=()): # dubbele kick, klappen, stampende galop en opbouwende roffels bovenop het stuk
        for m, a in enumerate(form):
            if m < van or m in rust: continue
            t = m * 4; [s.noot(DR, KICK, t + q, .1, v) for q, v in ((0, 122), (.5, 92), (1, 116), (2, 122), (2.5, 100), (2.75, 92), (3, 116))]; [s.noot(DR, KLAP, t + q, .1, 112) for q in (1, 3)]; [s.noot(DR, SNARE, t + q, .1, 124) for q in (1, 3)]; [s.noot(DR, OH, t + q + .5, .1, 92) for q in range(4)]
            if m % 4 == 0: s.noot(DR, CRASH, t, 1, 116)
            if m % 8 == 7: rol(s, t + 2, 2, 70, 126)
            if gitaar: powerriff(s, m, a, GAL, 104)
    def bewaar(s, naam, lufs):
        L = s.maten * 4; sec = L * 60 / s.bpm; print(naam, 'lus', round(sec, 4)); kan = lambda e: getattr(e, 'channel', -1)
        def speel(groep):
            m = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm))); al = [(0, 0, e) for t, o, e in s.ev if t < 0 and kan(e) in groep] + [(round((t + k * L) * TPB), o, e) for k in range(3) for t, o, e in s.ev if t >= 0 and kan(e) in groep]; nu = 0
            if len(al) < 9: return np.zeros((N, 2))
            for t, o, e in sorted(al, key=lambda x: x[:2]): tr.append(e.copy(time=t - nu)); nu = t
            f = f'{TMP}/{naam}'; m.save(f + '.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', '44100', '-o', 'synth.reverb.room-size=0.5', '-o', 'synth.reverb.level=0.4', '-F', f + '.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', f + '.mid'], check=True)
            x = wavfile.read(f + '.wav')[1].astype(float) / 32768; return np.pad(x, ((0, max(0, N - len(x))), (0, 0)))[:N]
        N = int((3 * sec + 1) * SR); vol = lambda x, d: x * d / (np.sqrt((x ** 2).mean()) + 1e-9)
        tr, bas, gt = speel([DR]), speel([BAS, TUB]), speel([GTR]); rest = speel([c for c in range(16) if c not in (DR, BAS, TUB, GTR)])
        # trommels: eigen klap en knal eronder, dan samen in de verzadiging
        def leg(noot, klank, drempel):
            uit = np.zeros(N); al = sorted({(round(t, 3), e.velocity) for t, o, e in s.ev if t >= 0 and e.type == 'note_on' and kan(e) == DR and e.note == noot and e.velocity > drempel}); gezien = {}
            for t, v in al: gezien[t] = max(v, gezien.get(t, 0))
            for k in range(3):
                for t, v in gezien.items():
                    i = int((t + k * L) * 60 / s.bpm * SR); j = max(i, min(N, i + len(klank))); uit[i:j] += klank[:j - i] * (v / 120) ** 2
            return uit, gezien
        q = np.arange(int(.2 * SR)) / SR; rn = np.random.default_rng(3).standard_normal(len(q)); kick = np.sin(2 * np.pi * (52 * q + 95 * .028 * (1 - np.exp(-q / .028)))) * np.exp(-q / .085) + fil(rn, 'high', 2500) * np.exp(-q / .004) * .5; snr = np.sin(2 * np.pi * 196 * q) * np.exp(-q / .05) * .7 + fil(rn, 'band', [1100, 8500]) * np.exp(-q / .07) * .8
        k, kt = leg(KICK, kick, 95); sn, _ = leg(SNARE, snr, 108); tr = vol(tr, .16); tr = tr + (k * .5 + sn * .42)[:, None]; tr = np.tanh(tr * 1.7) / 1.25; tr += fil(tr, 'high', 5500) * .3
        gt = fil(gt, 'high', 110); mono = vol(gt.mean(1), .3); amp = lambda x, g: fil(fil(np.tanh(np.tanh(x * g) * 1.6 + .08), 'low', 5200), 'high', 95); h = int(.013 * SR); a1, a2 = amp(mono, 5), amp(fil(mono, 'low', 4200), 6.5); a2 = np.roll(a2, h); gt = np.stack([a1 + a2 * .18, a2 + a1 * .18], 1); gt += fil(gt, 'band', [1500, 3800]) * .5 # twee gitaristen, links en rechts
        b = vol(bas.mean(1), .25); b = fil(b, 'low', 260) + fil(np.tanh(b * 5), 'band', [180, 2600]) * .5
        pomp = np.ones(N); dip = 1 - .34 * np.exp(-np.arange(int(.22 * SR)) / SR / .06) * s.pomp
        for kk in range(3):
            for t in kt: i = int((t + kk * L) * 60 / s.bpm * SR); j = max(i, min(N, i + len(dip))); pomp[i:j] = np.minimum(pomp[i:j], dip[:j - i])
        rest = fil(vol(rest, .17), 'high', 85); rest = np.tanh(rest * 1.3) / 1.15; rest += fil(rest, 'band', [1800, 5000]) * .35; mix = vol(tr, .2) * 1. + (vol(np.stack([b, b], 1), .115) + vol(gt, .115) * bool(gt.any()) + vol(rest, .165)) * pomp[:, None]
        mix = fil(mix, 'high', 45); print('  piek', round(abs(mix).max(), 2), 'rms', round(mix.std(), 3), 'rms per groep', [round(float(g.std()), 3) for g in (tr, gt, rest)]); mix = np.tanh(mix * 1.5) / 1.5; e, z, w = int(sec * SR), int(2 * sec * SR), int(.04 * SR); u = np.linspace(0, 1, w)[:, None]; mix[z - w:z] = mix[z - w:z] * np.sqrt(1 - u) + mix[e - w:e] * np.sqrt(u); f = f'{TMP}/{naam}m.wav'; wavfile.write(f, SR, (np.clip(mix, -1, 1) * 32000).astype(np.int16))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-af', f'acompressor=threshold=-16dB:ratio=3:attack=12:release=90:makeup=1.6,alimiter=limit=0.84:attack=3:release=60:level=false,loudnorm=I={lufs + 4}:TP=-1.2:LRA=6:linear=true,aresample=44100,atrim=start={sec - .5}:end={2 * sec + .7},asetpts=PTS-STARTPTS', '-ar', '44100', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', f'src/music/{naam}.m4a'], check=True)
AK = {'Am': 'A C E', 'Dm': 'D F A', 'E': 'E G# B', 'F': 'F A C', 'G': 'G B D', 'C': 'C E G', 'Bb': 'A# D F', 'B7': 'B D# A', 'Em': 'E G B', 'Gm': 'G A# D', 'A': 'A C# E', 'D': 'D F# A', 'Bm': 'B D F#'}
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
wat = sys.argv[1:] or ['mars', 'baas', 'menu', 'winst', 'haven', 'valk', 'kloof', 'trein']
if 'mars' in wat: # ---- level 1: Operatie IJzeren Vuist, la klein, 156. Winterse mars met accordeon en een brommend mannenkoor
    s = Stuk(164, 36); band(s); form = 'Am Am Am E  Am Am Dm Am F G Am E  Am Am Dm F G E Am Am  C G Am E F C Dm E  Am F G Am Am F E E'.split()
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
    s.opzwepen(form); s.wijs(BRS, 28, 'C5:1.5 E5:.5 E5:1 D5:.5 C5:.5 | C5:1.5 A4:.5 A4:1 C5:1 | B4:1.5 G4:.5 D5:1 C5:.5 B4:.5 | C5:3 r:1 | C5:1.5 E5:.5 E5:1 D5:.5 C5:.5 | C5:1 F5:1 A5:1 F5:1 | E5:1.5 B4:.5 G#4:2 | B4:.25 B4:.25 B4:.5 E5:.25 E5:.25 E5:.5 G#5:.25 G#5:.25 G#5:.5 B5:1', 92, leg=.88); s.bewaar('kommando-1', -16)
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
VIO, KOT, TAI, HAK = 10, 11, 12, 13 # knievedel, plankciter, grote trom, hakkebord
def oost(s, vio=104): [s.stem(*a) for a in ((VIO, 110, vio, 74, 70), (KOT, 107, 104, 26, 60), (TAI, 116, 116, 64, 55), (HAK, 15, 98, 96, 60))]
def trom(s, t, pat, p=45): [s.noot(TAI, p + h, t + q, .4, v) for q, h, v in pat]
VIJF = {'Dm': 'D F G A C', 'C': 'C D E G A', 'Bb': 'A# C D F G', 'F': 'F G A C D', 'Gm': 'G A# C D F', 'A': 'A C# E G A', 'Am': 'A C D E G'}
def tokkel(s, c, m, a, v, stap=.25, o=4): # loopje over de vijf tonen van het akkoord, op en neer
    r = [n(x + str(o)) for x in VIJF[a].split()]; r = [x + 12 if i and x < r[0] else x for i, x in enumerate(r)]; r += [x + 12 for x in r]; g = (0, 2, 4, 5, 7, 5, 4, 2, 3, 5, 7, 8, 7, 5, 3, 1); [s.noot(c, r[g[int(i * stap * 4) % 16 if stap >= .25 else i % 16]], m * 4 + i * stap, stap * 1.6, v + (10 if i % 4 == 0 else 0)) for i in range(int(4 / stap))]
if 'haven' in wat: # ---- level 2: Operatie Rode Haven, re klein in vijf tonen, 148. Funkrock met grote trommen, hakkebord en knievedel
    s = Stuk(156, 36); band(s, 98, 98); oost(s); form = 'Dm Dm Dm A  Dm Dm C Dm Bb C Dm A  Dm Dm C Dm Bb C A Dm  Gm Dm Bb F Gm Dm Bb A  Dm C Bb F Gm Dm A A'.split()
    RIFF = ((0, 0, .3), (.5, 0, .15), (.75, 12, .2), (1.25, 10, .2), (1.5, 12, .2), (2, 0, .3), (2.5, 3, .2), (2.75, 5, .2), (3.25, 5, .15), (3.5, 7, .2), (3.75, 10, .2))
    for m, a in enumerate(form):
        t = m * 4; r = laag(a); stil = 20 <= m < 28
        if m < 4:
            trom(s, t, ((0, -5, 122), (.75, 0, 96), (1.5, 0, 104), (2, -5, 118), (2.5, 2, 96), (3, 2, 104), (3.5, 4, 110))); hit(s, t, a, 116) if m in (0, 2) else None
            if m > 0: [s.noot(BAS, r + p, t + q, d, 112) for q, p, d in RIFF]
            if m > 1: tokkel(s, HAK, m, a, 84); [s.noot(DR, HH, t + i / 2, .1, 84) for i in range(8)]
            if m == 3: rol(s, t + 2, 2, 74, 124)
            continue
        [s.noot(BAS, r + min(p, 12) if a != 'A' or p not in (3, 10) else r + 12, t + q, d, 114 if q in (0, 2) else 100) for q, p, d in (RIFF if not stil else ((0, 0, 1.4), (1.5, 0, .4), (2, 7, 1), (3, 12, .5), (3.5, 7, .4)))]
        for q, v in ((0, 118), (.75, 90), (2.25, 104), (2.5, 112)) if not stil else ((0, 108), (2.5, 92)): s.noot(DR, KICK, t + q, .2, v)
        for q in (1, 3): s.noot(DR, SNARE if not stil else RIM, t + q, .1, 120 if not stil else 96)
        if not stil: [s.noot(DR, SNARE, t + q, .1, v) for q, v in ((1.75, 56), (2.75, 60), (3.75, 74))]
        for i in range(16 if m >= 28 else 8): st = 4 / (16 if m >= 28 else 8); s.noot(DR, OH if i * st in (3.5,) else HH, t + i * st, .1, 92 if (i * st) % 1 == 0 else 70)
        trom(s, t, ((0, -5, 104), (1.5, 0, 84), (2.5, -5, 96), (3.5, 2, 84)) if m % 4 != 3 else ((0, -5, 112), (1, 0, 96), (1.5, 0, 100), (2, 2, 108), (2.25, 2, 90), (2.5, 2, 110), (3, 4, 116), (3.25, 4, 96), (3.5, 4, 120)))
        if m % 8 == 4: hit(s, t, a, 118)
        if stil: tokkel(s, KOT, m, a, 80); [s.noot(STR, p, t, 3.9, 74) for p in tonen(a)]
        elif m >= 28: powerriff(s, m, a, ((0, 0, .45), (.75, 0, .2), (1.5, 0, .3), (2, 0, .2), (2.5, 0, .4), (3.25, 0, .2), (3.5, 0, .4)), 104); tokkel(s, HAK, m, a, 80); [s.noot(KOR, p - 12, t + q, 1.8, 100) for q in (0, 2) for p in tonen(a)]
        else: koper(s, m, a, (.75, 2.75) if m % 2 == 0 else (.75, 1.5, 2.75, 3.5), 90, .2); powerriff(s, m, a, ((0, 0, .3), (.75, 0, .15), (1.5, 0, .15), (2, 0, .3), (2.75, 0, .15), (3.5, 0, .3)), 88 if m >= 12 else 66)
    A = 'D5:.75 F5:.25 G5:.5 A5:1.5 G5:.5 F5:.5 | G5:.5 F5:.5 D5:1 C5:.5 D5:.5 F5:1 | E5:.75 G5:.25 A5:.5 G5:1.5 E5:.5 C5:.5 | D5:3 r:1 | '
    s.wijs(TRP, 4, A + 'F5:.75 G5:.25 A#5:.5 A5:1.5 G5:.5 F5:.5 | G5:.5 A5:.5 C6:1 A5:.5 G5:.5 E5:1 | F5:.5 G5:.5 A5:1 D6:1 C6:.5 A5:.5 | A5:1 G5:.5 E5:.5 C#5:1 A4:1', 108, leg=.84)
    s.wijs(HAK, 7, 'r:1 D6:.25 C6:.25 A5:.25 G5:.25 F5:.25 G5:.25 A5:.25 C6:.25 D6:1', 104); s.wijs(HAK, 15, 'r:1 A5:.25 C6:.25 D6:.25 F6:.25 G6:.25 F6:.25 D6:.25 C6:.25 A5:1', 104)
    s.wijs(TRP, 12, A + 'D6:.75 C6:.25 A#5:.5 F5:1.5 G5:.5 A#5:.5 | C6:.75 A5:.25 G5:.5 E5:1.5 G5:.5 A5:.5 | C#6:1 A5:.5 G5:.5 E5:1 A5:1 | D6:.5 r:.5 D6:.5 r:.5 D6:1 r:1', 112, leg=.84); s.wijs(HAK, 12, A + 'D6:.75 C6:.25 A#5:.5 F5:1.5 G5:.5 A#5:.5 | C6:.75 A5:.25 G5:.5 E5:1.5 G5:.5 A5:.5 | C#6:1 A5:.5 G5:.5 E5:1 A5:1 | D6:.5 r:.5 D6:.5 r:.5 D6:1 r:1', 84)
    s.wijs(VIO, 20, 'D5:1.5 F5:.5 G5:2 | A5:1.5 G5:.5 F5:1 D5:1 | F5:1.5 G5:.5 A#5:1 A5:.5 G5:.5 | A5:3 C6:1 | D6:1.5 C6:.5 A#5:1 G5:1 | A5:1.5 F5:.5 D5:2 | D5:.5 F5:.5 G5:.5 A5:.5 A#5:1 D6:1 | C#6:2 E6:2', 108, leg=1.02)
    K = 'D6:1 A5:.5 C6:.5 D6:.5 F6:.5 D6:1 | C6:1 G5:.5 A5:.5 C6:.5 D6:.5 E6:1 | D6:1 A#5:.5 C6:.5 D6:1 F6:1 | C6:1.5 A5:.5 F5:1 C6:1 | A#5:.75 A5:.25 G5:.5 A#5:.5 D6:1 C6:.5 A#5:.5 | A5:1 F5:.5 G5:.5 A5:1 D6:1 | C#6:.5 C#6:.5 A5:1 E6:.5 E6:.5 C#6:1 | A5:.25 A5:.25 A5:.5 C#6:.25 C#6:.25 C#6:.5 E6:.25 E6:.25 E6:.5 A5:1'
    s.wijs(TRP, 28, K, 110, leg=.88); s.wijs(VIO, 28, K, 92); s.wijs(BRS, 28, K, 88, tr=-12, leg=.88); s.opzwepen(form, 12, rust=range(20, 24)); s.bewaar('kommando-2', -16)
if 'valk' in wat: # ---- eindbaas level 2: de helikopter, la klein, 180. Trommen als rotorbladen, jagende gitaar en hakkebord
    s = Stuk(180, 32); band(s, 104, 108); oost(s, 108); form = 'Am Am Am Bb  Am Am F G Am Am Bb E  Am C G F Dm Am Bb E  Am Bb Am Bb F G Bb E  Am G F E'.split()
    for m, a in enumerate(form):
        t = m * 4; r = laag(a); los = 20 <= m < 24
        [s.noot(BAS, r + (12 if i in (3, 6) else 0), t + i / 2, .42, 114 if i % 4 == 0 else 102) for i in range(8)]
        [s.noot(TAI, 40 + (5 if i % 4 == 2 else 0), t + i / 4, .2, 112 if i % 4 == 0 else 70 + 8 * (i % 2 == 0)) for i in range(16)] # de rotor
        if not los: powerriff(s, m, a, GAL if m % 4 != 3 else [(0, 0, .4), (.5, 0, .2), (1, 3, .4), (1.5, 1, .2), (2, 0, .4), (2.5, -2, .2), (3, 0, .3), (3.5, 1, .3)], 106)
        for q in range(4): s.noot(DR, KICK, t + q, .2, 118); s.noot(DR, HH, t + q + .5, .1, 78); s.noot(DR, OH if m >= 4 else HH, t + q, .1, 86)
        if m >= 2: [s.noot(DR, SNARE, t + q, .1, 122) for q in (1, 3)]
        if m % 4 == 0: hit(s, t, a, 122)
        if m % 4 == 3: [s.noot(DR, d, t + 2 + i / 4, .2, 104 + i * 2) for i, d in enumerate((SNARE, SNARE, TOM1, TOM1, TOM2, TOM2, 41, 41))]
        if 12 <= m < 20 or m >= 28: [s.noot(KOR, p - 12, t, 3.8, 108) for p in tonen(a)]
        elif not los: koper(s, m, a, (0, 1.5) if m % 2 == 0 else (0, .75, 1.5, 2.5, 3), 100, .25)
    s.wijs(HAK, 0, ' | '.join(['A5:.25 E5:.25 C6:.25 A5:.25 E6:.25 C6:.25 A5:.25 E5:.25'.replace(':.25', ':.25') + ' G5:.25 A5:.25 C6:.25 D6:.25 E6:.25 D6:.25 C6:.25 A5:.25'] * 3) + ' | A#5:.25 F5:.25 D6:.25 A#5:.25 F6:.25 D6:.25 A#5:.25 F5:.25 F6:.5 D6:.5 A#5:1', 96)
    s.wijs(TRP, 4, 'A5:1.5 G5:.5 E5:1 A5:1 | C6:1 A5:.5 G5:.5 A5:2 | A5:1 C6:1 F6:1 E6:.5 C6:.5 | D6:1.5 B5:.5 G5:2 | A5:1.5 G5:.5 E5:1 A5:1 | C6:1 D6:.5 C6:.5 A5:2 | A#5:1 D6:1 F6:1 D6:1 | E6:.5 E6:.5 G#5:.5 B5:.5 E6:2', 112, leg=.88)
    H = 'E6:2 C6:1 A5:1 | G5:1 C6:1 E6:2 | D6:1.5 B5:.5 G5:1 B5:1 | C6:1 A5:1 F5:2 | A5:1 D6:1 F6:1 E6:.5 D6:.5 | E6:2 C6:1 A5:1 | A#5:1 D6:1 F6:2 | E6:1 D6:.5 B5:.5 G#5:2'; s.wijs(VIO, 12, H, 112); s.wijs(TRP, 12, H, 96, leg=.9)
    s.wijs(BRS, 20, 'A3:.5 A3:.5 C4:.5 D4:.5 E4:1 r:1 | A#3:.5 A#3:.5 D4:.5 F4:.5 A#4:1 r:1 | A3:.5 A3:.5 C4:.5 D4:.5 E4:1 G4:1 | A#4:.5 A#4:.5 F4:.5 D4:.5 F4:2 | F4:1 A4:1 C5:2 | G4:1 B4:1 D5:2 | A#4:1 D5:1 F5:2 | E5:1 B4:1 G#4:2', 118); s.wijs(HAK, 24, 'F5:.25 A5:.25 C6:.25 A5:.25 F6:.25 C6:.25 A5:.25 C6:.25 F5:.25 A5:.25 C6:.25 A5:.25 F6:1 | G5:.25 B5:.25 D6:.25 B5:.25 G6:.25 D6:.25 B5:.25 D6:.25 G5:.25 B5:.25 D6:.25 B5:.25 G6:1 | A#5:.25 D6:.25 F6:.25 D6:.25 A#6:.25 F6:.25 D6:.25 F6:.25 A#5:.25 D6:.25 F6:.25 D6:.25 A#6:1 | E6:.5 B5:.5 G#5:.5 B5:.5 E6:2', 98)
    s.wijs(TRP, 28, 'A5:1 C6:.5 E6:.5 A6:2 | G6:1 D6:.5 B5:.5 D6:2 | F6:1 C6:.5 A5:.5 C6:2 | E6:.25 E6:.25 E6:.5 G#5:.25 G#5:.25 G#5:.5 B5:.25 B5:.25 B5:.5 E6:1', 114, leg=.9); s.bewaar('kommando-valk', -15.5)
SLD, HRM, FLU, TWA = 10, 11, 12, 13 # vervormde slide, mondharmonica, fluiter, twanggitaar
def west(s): [s.stem(*a) for a in ((SLD, 29, 88, 88, 45), (HRM, 22, 104, 40, 60), (FLU, 78, 100, 76, 95), (TWA, 26, 112, 34, 70))]
if 'kloof' in wat: # ---- level 3: Operatie Vuurkloof, mi klein, 150. Zuidelijke rock met twanggitaar, fluiter, mondharmonica en marstrom
    s = Stuk(168, 36); band(s, 100, 104); west(s); form = 'Em Em Em B7  Em Em G D C G B7 B7  Em Em G D C D Em Em  Em G D Am Em C B7 B7  Em G D Am C D Em B7'.split()
    BOOG = ((0, 0, .4), (.5, 0, .2), (.75, 3, .2), (1, 5, .4), (1.5, 0, .2), (2, 0, .3), (2.5, 7, .2), (2.75, 5, .2), (3, 3, .4), (3.5, 0, .3))
    for m, a in enumerate(form):
        t = m * 4; r = laag(a); stil = 20 <= m < 28; dur = a in ('G', 'D', 'C')
        if m < 4:
            [s.noot(TWA, n('E3') + p, t + q, .9, 112) for q, p in ((0, 0), (.75, 3), (1.5, 5), (2.5, 3), (3.25, 0))] if m < 3 else [s.noot(TWA, n('B2') + p, t + q, .9, 116) for q, p in ((0, 0), (1, 4), (2, 7), (3, 12))]; [s.noot(DR, KICK, t + q, .2, 112) for q in (0, 2)]; hit(s, t, a, 116) if m in (0, 3) else None
            if m > 0: [s.noot(DR, SNARE, t + q, .1, v) for q, v in ((1, 112), (1.5, 60), (1.75, 66), (3, 112), (3.5, 74), (3.75, 84))]; [s.noot(BAS, r, t + q / 2, .3, 106) for q in range(8)]
            if m == 3: rol(s, t + 2, 2, 74, 124)
            continue
        [s.noot(BAS, r + (4 if p == 3 and dur else p), t + q, d, 114 if q in (0, 2) else 102) for q, p, d in (BOOG if not stil else ((0, 0, 1), (1.5, 0, .4), (2, 7, .9), (3, 5, .4), (3.5, 3, .4)))]
        for q, v in ((0, 118), (1.5, 100), (2, 108), (3.5, 92)): s.noot(DR, KICK, t + q, .2, v)
        for q in (1, 3): s.noot(DR, SNARE, t + q, .1, 120 if not stil else 92)
        for q, v in ((.5, 52), (.75, 60), (1.75, 58), (2.5, 56), (2.75, 64), (3.75, 80)): s.noot(DR, SNARE, t + q, .1, v if not stil else v - 14)
        for i in range(8): s.noot(DR, (RIDE if stil else OH if m >= 28 and i % 2 == 0 else HH), t + i / 2, .1, 90 if i % 2 == 0 else 72)
        if m % 8 == 4: hit(s, t, a, 118)
        if m % 8 == 3: [s.noot(DR, d, t + 2 + i / 4, .2, 100 + i * 2) for i, d in enumerate((SNARE, SNARE, TOM1, TOM1, TOM2, TOM2, 41, 41))]
        if stil: [s.noot(TWA, p, t + q, .7, 84) for q, p in zip((0, .5, 1, 1.5, 2, 2.5, 3, 3.5), (lambda v: [v[0] - 12, v[0], v[1], v[2], v[0] + 12, v[2], v[1], v[0]])(tonen(a)))]; [s.noot(STR, p, t, 3.9, 72) for p in tonen(a)]; [s.noot(KOR, p - 12, t, 3.8, 82) for p in tonen(a)]
        else: powerriff(s, m, a, ((0, 0, .5), (.75, 0, .15), (1, 0, .3), (1.5, 0, .3), (2.25, 0, .15), (2.5, 0, .4), (3, 0, .2), (3.5, 0, .3)), 100 if m >= 12 else 84); koper(s, m, a, (1.5, 3.5) if m % 2 else (.5, 1.5, 2.5), 84, .25) if m >= 12 else None
        if m >= 28: [s.noot(KOR, p - 12, t + q, 1.8, 100) for q in (0, 2) for p in tonen(a)]
    A = 'B4:.5 E5:1 G5:.5 F#5:.5 E5:.5 D5:.5 B4:.5 | E5:1.5 D5:.5 B4:1 A4:.5 B4:.5 | D5:.5 G5:1 B5:.5 A5:.5 G5:.5 D5:1 | F#5:1.5 E5:.5 D5:1 A4:1 | '
    s.wijs(TWA, 4, A + 'G5:1 E5:.5 C5:.5 E5:1 G5:1 | D5:1 B4:.5 D5:.5 G5:1 B5:1 | A5:.5 F#5:.5 D#5:.5 B4:.5 D#5:1 F#5:1 | B5:3 r:1', 108, leg=.95)
    s.wijs(TRP, 12, A + 'E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 | F#5:.5 A5:.5 D6:1 C6:.5 B5:.5 A5:1 | B5:1.5 G5:.5 E5:1 G5:1 | E5:.5 r:.5 E5:.5 r:.5 E5:1 r:1', 112, leg=.86); s.wijs(SLD, 12, A + 'E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 | F#5:.5 A5:.5 D6:1 C6:.5 B5:.5 A5:1 | B5:1.5 G5:.5 E5:1 G5:1 | E5:.5 r:.5 E5:.5 r:.5 E5:1 r:1', 72, tr=-12)
    s.wijs(FLU, 20, 'B5:1.5 E6:.5 B5:1 G5:1 | A5:.5 B5:.5 D6:2 B5:1 | A5:1.5 F#5:.5 D5:1 F#5:1 | E5:1 A5:.5 C6:.5 B5:1 A5:1 | B5:1.5 E6:.5 G6:1 F#6:.5 E6:.5 | E6:1.5 D6:.5 C6:1 G5:1 | F#5:1 B5:1 D#6:2 | B5:3 r:1', 106, leg=1.)
    s.wijs(HRM, 21, 'r:3 G4:.5 A4:.5 | r:4 | r:3 E5:.5 D5:.5 | r:4 | r:3 E5:.5 G5:.5 | r:2 B4:.5 D#5:.5 F#5:1', 90)
    K = 'E6:1.5 B5:.5 G5:.5 A5:.5 B5:1 | D6:1.5 B5:.5 G5:1 B5:1 | A5:.5 D6:1 A5:.5 F#5:1 A5:1 | C6:1 B5:.5 A5:.5 E5:1 A5:1 | G5:.5 C6:1 E6:.5 D6:.5 C6:.5 G5:1 | A5:.5 D6:1 F#6:.5 E6:.5 D6:.5 A5:1 | B5:.5 E6:.5 G6:1 F#6:.5 E6:.5 B5:1 | B5:.25 B5:.25 B5:.5 D#6:.25 D#6:.25 D#6:.5 F#6:.25 F#6:.25 F#6:.5 B5:1'
    s.wijs(TRP, 28, K, 112, leg=.88); s.wijs(SLD, 28, K, 84, tr=-12); s.wijs(FLU, 28, K, 74); s.opzwepen(form, 4, rust=range(20, 24)); s.bewaar('kommando-3', -16)
if 'trein' in wat: # ---- eindbaas level 3: de pantsertrein, mi klein, 172. De trom rijdt als wielen over de rails, slide en koper jagen erachteraan
    s = Stuk(172, 32); band(s, 106, 110); west(s); form = 'Em Em Em Em  Em Em G A C B7 Em Em  Am Am Em Em F F B7 B7  Em Em Em Em C D Em B7  Em G A C Em G F B7'.split()
    for m, a in enumerate(form):
        t = m * 4; r = laag(a); los = 20 <= m < 24
        [s.noot(BAS, r + (12 if i % 8 in (3, 6) else 0), t + i / 2, .4, 114 if i % 4 == 0 else 102) for i in range(8)]
        for i in range(16): s.noot(DR, SNARE, t + i / 4, .1, (104, 54, 62, 92)[i % 4] if m >= 2 or i % 4 in (0, 3) else 40) # tsjoeke-tsjoek
        for q in range(4): s.noot(DR, KICK, t + q, .2, 118); s.noot(DR, KICK, t + q + .75, .1, 88); s.noot(DR, OH if m >= 4 else HH, t + q + .5, .1, 86)
        if m >= 4: [s.noot(DR, SNARE, t + q, .1, 122) for q in (1, 3)]
        if m % 4 == 0: hit(s, t, a, 122)
        if m % 4 == 3: [s.noot(DR, d, t + 2 + i / 4, .2, 104 + i * 2) for i, d in enumerate((SNARE, SNARE, TOM1, TOM1, TOM2, TOM2, 41, 41))]
        if not los: powerriff(s, m, a, GAL if m % 2 == 0 else [(0, 0, .3), (.5, 0, .16), (.75, 0, .16), (1, 3 if a in ('Em', 'Am') else 4, .3), (1.5, 5, .3), (2, 0, .3), (2.5, 6, .3), (3, 5, .3), (3.5, 3 if a in ('Em', 'Am') else 4, .3)], 106)
        if 12 <= m < 20 or m >= 28: [s.noot(KOR, p - 12, t, 3.8, 108) for p in tonen(a)]
        if m % 4 == 2 and m < 28: [s.noot(HRM, p, t + q, d, 106) for q, d in ((0, .5), (1, 1.6)) for p in (n('E4'), n('G4'), n('A#4'), n('D5'))] # treinfluit
        elif not los: koper(s, m, a, (0, 1.5) if m % 2 == 0 else (0, .75, 1.5, 2.5, 3), 98, .25)
    s.wijs(TRP, 4, 'E5:1 G5:.5 A5:.5 A#5:.5 A5:.5 G5:1 | E5:1 B5:.5 A5:.5 G5:.5 E5:.5 D5:1 | G5:1 B5:1 D6:1 B5:1 | A5:.5 C#6:.5 E6:1 C#6:1 A5:1 | C6:1.5 G5:.5 E5:1 G5:1 | B5:1 A5:.5 F#5:.5 D#5:1 F#5:1 | E5:1 G5:.5 A5:.5 A#5:.5 A5:.5 G5:1 | E5:.5 E5:.5 E5:.5 G5:.5 E5:2', 112, leg=.88)
    H = 'A5:2 C6:1 E6:1 | D6:1.5 C6:.5 A5:2 | B5:2 G5:1 E5:1 | G5:1 A5:.5 B5:.5 E6:2 | F6:1.5 E6:.5 C6:1 A5:1 | C6:1 A5:1 F5:2 | F#5:1 A5:1 B5:1 D#6:1 | F#6:2 D#6:1 B5:1'; s.wijs(SLD, 12, H, 112, leg=1.); s.wijs(TRP, 12, H, 92, leg=.9)
    s.wijs(TWA, 20, 'E3:.5 E3:.5 G3:.5 A3:.5 A#3:.5 A3:.5 G3:.5 E3:.5 | E3:.5 E3:.5 G3:.5 A3:.5 D4:.5 B3:.5 G3:.5 E3:.5 | E3:.5 E3:.5 G3:.5 A3:.5 A#3:.5 A3:.5 G3:.5 E3:.5 | D4:.5 B3:.5 A3:.5 G3:.5 E3:2', 120); s.wijs(BRS, 24, 'E4:1 G4:1 C5:2 | F#4:1 A4:1 D5:2 | G4:1 B4:1 E5:2 | D#5:1 B4:1 F#4:1 B4:1', 114)
    s.wijs(TRP, 24, 'G5:1 C6:1 E6:2 | A5:1 D6:1 F#6:2 | B5:1 E6:1 G6:2 | F#6:1 D#6:1 B5:1 D#6:1', 110, leg=.9); s.wijs(TRP, 28, 'E6:1.5 D6:.5 B5:1 G5:1 | D6:1.5 B5:.5 G5:1 B5:1 | C#6:1.5 A5:.5 E5:1 A5:1 | C6:1 E6:1 G6:2 | E6:1.5 D6:.5 B5:1 G5:1 | D6:1 B5:1 G5:1 D6:1 | F6:1 C6:1 A5:1 C6:1 | B5:.25 B5:.25 B5:.5 D#6:.25 D#6:.25 D#6:.5 F#6:.25 F#6:.25 F#6:.5 B5:1', 114, leg=.9); s.bewaar('kommando-trein', -15.5)
