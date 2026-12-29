# Maakt src/music/grot.m4a: de ambience van het grottenstelsel, helemaal opgewekt (geen opnames van anderen).
# Een lage brom die ademt (rond 217 Hz met boventonen op 435 en 651), koude tocht, waterdruppels met lange galm
# en af en toe een steen of ketting in de verte. Alles loopt rond, dus de lus heeft geen naad.
# Gebruik: python3 scripts/grotgeluid.py   (heeft numpy en ffmpeg nodig)
import subprocess, wave, os, sys
import numpy as np
SR, LUS, KOP = 32000, 64, 1
N = SR * LUS; t = np.arange(N) / SR; r = np.random.default_rng(1891)
rond = lambda hz: round(hz * LUS) / LUS                       # hele aantal golven in de lus
lfo = lambda n, f=0: 0.5 + 0.5 * np.sin(2 * np.pi * n * t / LUS + f)
def ruis(lo, hi, z):                                         # gefilterde ruis die naadloos rondloopt
    q = np.random.default_rng(z); f = np.fft.rfftfreq(N, 1 / SR); m = np.exp(-0.5 * (np.log2(np.maximum(f, 1) / np.sqrt(lo * hi)) / (np.log2(hi / lo) / 2)) ** 2)
    x = np.fft.irfft(m * np.exp(2j * np.pi * q.random(len(f))), N); return x / x.std()
def galm(x, sec, z, dof=2600):                                # galm van een grote grot, rondgevouwen
    q = np.random.default_rng(z); n = int(SR * sec); h = np.zeros(N); u = np.arange(n) / SR; h[:n] = q.standard_normal(n) * np.exp(-u * 6.2 / sec); h[:int(.012 * SR)] *= .2
    F = np.fft.rfftfreq(N, 1 / SR); H = np.fft.rfft(h) / (1 + (F / dof) ** 2); y = np.fft.irfft(np.fft.rfft(x) * H, N); return y / np.sqrt((h ** 2).sum())
def leg(x, at, s): i = (int(at * SR) + np.arange(len(s))) % N; np.add.at(x, i, s)
kan = []
for k in (0, 1):
    brom = np.zeros(N)
    for hz, v in ((217, 1), (223, .42), (210, .34), (231, .26), (435, .3), (444, .22), (651, .2), (666, .16), (108.5, .22), (54.5, .15), (886, .05)):
        f = rond(hz + (.3 if k else -.3)); a = .45 + .55 * lfo(int(r.integers(2, 9)), r.random() * 6.28); brom += v * a * np.sin(2 * np.pi * f * t + r.random() * 6.28 + 1.6 * np.sin(2 * np.pi * int(r.integers(3, 14)) * t / LUS))
    brom *= .55 + .45 * lfo(4, .6)
    tocht = ruis(150, 420, 3 + k) * (.35 + .65 * lfo(5, 1 + k * .5)) * .55 + ruis(500, 1500, 13 + k) * (.3 + .7 * lfo(3, 2.4)) * .5 + ruis(2500, 7000, 23 + k) * .2
    kan.append([brom * .115, tocht * .075])
drup = [np.zeros(N), np.zeros(N)]; ver = [np.zeros(N), np.zeros(N)]
at = 1.5
while at < LUS - 1:                                          # druppels
    f0 = r.choice([1005, 1068, 1217, 2212, 2620, 3100]) * r.uniform(.96, 1.04); u = np.arange(int(.09 * SR)) / SR
    s = np.sin(2 * np.pi * (f0 * u + f0 * 2.2 * u * u)) * np.exp(-u * 55) * (1 - np.exp(-u * 1500)); p = r.uniform(.25, .75); v = r.uniform(.25, .8)
    for q, w in ((0, 1 - p), (1, p)): leg(drup[q], at, s * v * w)
    if r.random() < .35: leg(drup[0], at + .17, s * v * .4)
    at += r.uniform(1.1, 4.6)
for at, soort in ((9.5, 's'), (21.8, 'k'), (34.2, 's'), (47.5, 'k'), (56.6, 's')):   # steen of ketting, ver weg
    p = r.uniform(.2, .8)
    for j in range(5 if soort == 'k' else 3):
        u = np.arange(int(.5 * SR)) / SR; w = sum(np.sin(2 * np.pi * f * r.uniform(.97, 1.03) * u) * np.exp(-u * d) for f, d in (((1174, 14), (1467, 18), (1583, 22), (2390, 30)) if soort == 'k' else ((180, 26), (316, 34), (525, 50))))
        w = (w * .5 + r.standard_normal(len(u)) * np.exp(-u * 60) * .6) * (1 - np.exp(-u * 900)) * r.uniform(.3, .8)
        for q, g in ((0, 1 - p), (1, p)): leg(ver[q], at + j * r.uniform(.12, .3), w * g)
uit = []
for k in (0, 1): uit.append(kan[k][0] + kan[k][1] + drup[k] * .1 + galm(drup[k], 3.6, 40 + k, 5200) * 1.1 + galm(ver[k], 4.2, 50 + k, 3600) * 2.6 + galm(kan[k][0], 3, 60 + k) * .12)
x = np.stack(uit, 1); x -= x.mean(0); x = np.tanh(x / np.abs(x).max() * 1.5) * .72
x = np.concatenate([x[-KOP * SR:], x, x[:KOP * SR]])         # voorloop en uitloop, zodat m4a de naad niet kan verpesten
wav = sys.argv[1] if len(sys.argv) > 1 else '/tmp/grot.wav'
with wave.open(wav, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
uitm = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/music/grot.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-24:TP=-3:LRA=9', '-ar', str(SR), '-c:a', 'aac', '-b:a', '80k', uitm], check=True)
