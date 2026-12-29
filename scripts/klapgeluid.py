# Maakt de geluiden van het zwaard in de grotten: voor elke vijand en elk voorwerp een eigen klap, helemaal opgewekt (geen opnames van anderen).
# Uitkomst: src/sounds/klap-<naam>.m4a (met -2 en -3 als variatie) en einde-<naam>.m4a voor de laatste klap.
# Gebruik: python3 scripts/klapgeluid.py [map voor wav]   (heeft numpy en ffmpeg nodig)
import os, subprocess, sys, wave, zlib
import numpy as np
SR = 44100
UIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/sounds'); WAV = sys.argv[1] if len(sys.argv) > 1 else '/tmp/klap'; os.makedirs(WAV, exist_ok=True)
R = None                                                       # toeval, per geluid opnieuw gezet
T = lambda s: np.arange(int(s * SR)) / SR
def ruis(s): return R.standard_normal(int(s * SR))
def band(x, lo, hi):                                           # vast filter met zachte randen
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR); g = 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6) / np.sqrt(1 + (f / hi) ** 6); return np.fft.irfft(np.fft.rfft(x, len(x) * 2) * g)[:len(x)]
def zwenk(x, f, q):                                            # filter dat meebeweegt: f is een lijst met de toonhoogte per moment
    l = b = 0.; y = np.zeros(len(x)); k = 2 * np.sin(np.pi * np.minimum(f, SR / 7) / SR); d = 1 / q
    for i in range(len(x)): l += k[i] * b; h = x[i] - l - d * b; b += k[i] * h; y[i] = b
    return y * d ** .5
def env(n, op, af): u = np.arange(n) / SR; return (1 - np.exp(-u / op)) * np.exp(-u / af)
def toon(f, op=.001, af=.1): return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(f), op, af)
def dreun(f0, f1, af, s=.4, snel=.03): u = T(s); return toon(f1 + (f0 - f1) * np.exp(-u / snel), .0012, af)   # de lage stoot onder een klap
def modes(lijst, s, jit=.02):                                   # wat natrilt: metaal, hout, aardewerk
    u = T(s); return sum(v * np.sin(2 * np.pi * f * R.uniform(1 - jit, 1 + jit) * u + R.uniform(0, 6)) * np.exp(-u / a) for f, v, a in lijst) * (1 - np.exp(-u * 4000))
def tik(lo, hi, af, v=1): n = ruis(af * 7); return band(n, lo, hi) * env(len(n), .0003, af) * v
def mix(*d):                                                   # (geluid, begin, sterkte)
    n = max(int(at * SR) + len(x) for x, at, _ in d); y = np.zeros(n)
    for x, at, v in d: i = int(at * SR); k = min(500, len(x) // 4); y[i:i + len(x)] += x * v * np.minimum(1, np.arange(len(x), 0, -1) / k)   # netjes uit, zonder tik
    return y
def bel(f0, f1, s, af): u = T(s); return toon(f0 * (f1 / f0) ** (u / s), .002, af)          # luchtbel: toon die omhoog schiet
def kraak(n, van, tot, lo, hi, v=1): return [(tik(R.uniform(lo, hi) * .7, R.uniform(lo, hi) * 1.5, R.uniform(.0012, .005)), R.uniform(van, tot), v * R.uniform(.3, 1)) for _ in range(n)]
def stem(f, a, klank, ruw=.04):                                 # een grom of kreun: stembanden door twee klankholtes
    n = len(f); ph = np.cumsum(f * (1 + ruw * band(R.standard_normal(n), 10, 60) * 3)) / SR; z = (2 * (ph % 1) - 1) + R.standard_normal(n) * .12; return sum(band(z, k * .82, k * 1.2) * v for k, v in klank) * a

def slijm(i):                                                   # natte klets met een belletje
    n = ruis(.24); u = T(.24); f = 350 + 1500 * np.exp(-((u - .035 - .008 * i) / .03) ** 2) + 500 * np.exp(-u / .02); return mix((zwenk(n, f, 5) * env(len(n), .002, .06), 0, .55), (tik(900, 5000, .007), 0, .5), (dreun(190, 75, .07), 0, .9), (bel(300 + 60 * i, 900 + 120 * i, .09, .035), .055, .45), (bel(520, 1300, .05, .02), .12 + .01 * i, .2))
def slijm_dood(i):
    n = ruis(.5); u = T(.5); f = 300 + 1900 * np.exp(-u / .05) + 260 * np.sin(u * 95) * np.exp(-u / .2); return mix((zwenk(n, np.maximum(f, 120), 4) * env(len(n), .002, .11), 0, .8), (dreun(230, 55, .13), 0, 1.1), (tik(1200, 7000, .012), 0, .6), *[(bel(R.uniform(260, 700), R.uniform(900, 1900), .07, .026), .09 + j * .047 + R.uniform(0, .02), .42 - j * .045) for j in range(6)])
def piep(f0, f1, s): u = T(s); f = f0 * (f1 / f0) ** (u / s) * (1 + .05 * np.sin(2 * np.pi * 48 * u)); p = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(p) + .35 * np.sin(2 * p + .8 * np.sin(p))) * env(len(u), .004, s * .45)
def vleermuis(i): return mix((tik(500, 2600, .018), 0, 1), (tik(1500, 6000, .006), 0, .5), (dreun(260, 130, .035), 0, .6), (tik(300, 1100, .02), .062, .5), (piep(2500 + 260 * i, 1650 + 120 * i, .13), .022, .2))
def vleermuis_dood(i): return mix((tik(500, 2600, .022), 0, 1), (dreun(280, 90, .06), 0, .8), (piep(3300, 900, .38), .02, .25), *[(tik(260, 1300, .016), .1 + j * (.058 + j * .008), .55 - j * .08) for j in range(5)])
def schild(i): return mix((modes([(1130, .8, .07), (1890, .7, .06), (2710, .6, .09), (4120, .4, .05), (5650, .25, .03)], .45, .04), 0, .42), (tik(2500, 9000, .004), 0, .9), (tik(400, 1400, .012), 0, .6), (dreun(310, 170, .03), 0, .5))
def kever(i): return mix((tik(600, 3200, .012), 0, 1), (dreun(210, 80, .07), 0, 1), *kraak(9, .004, .085, 1300, 4800, .7), (zwenk(ruis(.12), 900 + 700 * np.exp(-T(.12) / .02), 4) * env(int(.12 * SR), .002, .03), .02, .35))
def kever_dood(i): return mix((tik(500, 3600, .02), 0, 1.1), (dreun(230, 52, .14), 0, 1.2), *kraak(24, .0, .19, 1100, 5200, .9), *[(modes([(1500 - j * 60, 1, .012), (2600, .6, .01)], .08), .22 + j * (.06 - j * .004), .4 - j * .06) for j in range(6)])
def zwam(i): u = T(.3); p = band(ruis(.3), 900, 5000) * env(len(u), .03, .06); return mix((toon((215 + 14 * i) * (1 + .5 * np.exp(-u / .012)) * (1 + .07 * np.sin(2 * np.pi * 17 * u) * np.exp(-u / .1)), .001, .075), 0, 1), (tik(300, 1500, .009), 0, .6), (p, .02, .22))
def zwam_dood(i): u = T(.6); return mix((bel(240, 760, .06, .04), 0, .9), (tik(700, 3000, .008), 0, .8), (dreun(200, 70, .1), .01, .8), (band(ruis(.6), 1200, 7000) * env(len(u), .035, .15), .03, .4), *[(bel(900 + 260 * j, 1200 + 300 * j, .04, .016), .16 + j * .06, .12) for j in range(4)])
def barend(i): u = T(.26); f = (128 - 9 * i) * (1 + .28 * np.exp(-((u - .05) / .05) ** 2)) * np.exp(-u * .9); return mix((dreun(150, 46, .12), 0, 1.4), (tik(150, 900, .022), 0, .9), (tik(1200, 4000, .006), 0, .3), (stem(f, env(len(u), .012, .085), ((420, 1), (800 + 60 * i, .6), (2300, .1))), .035, .8))
def barend_dood(i): u = T(1.0); f = 150 * np.exp(-u * .75) * (1 + .05 * np.sin(2 * np.pi * 6 * u)); return mix((dreun(170, 38, .22, .7), 0, 1.5), (tik(150, 1100, .03), 0, 1), (stem(f, (1 - np.exp(-u / .03)) * np.exp(-(u / .55) ** 3), ((400, 1), (760, .6), (2250, .1))), .06, .9), (dreun(120, 36, .2, .6), .72, 1.2), (tik(120, 700, .05), .72, .8))
def scherven(n, van, tot): return [(modes([(R.uniform(1700, 3400), 1, R.uniform(.012, .035)), (R.uniform(3600, 7200), .6, R.uniform(.008, .022))], .15), van + (tot - van) * R.random() ** 1.8, R.uniform(.12, .5)) for _ in range(n)]
def kruik(i): return mix((modes([(620, 1, .025), (1180, .8, .02), (2050, .6, .02)], .2, .05), 0, .7), (tik(900, 7000, .012), 0, 1), (dreun(240, 120, .04), 0, .6), *scherven(17, .012, .33))
def hout(i, laag=1): return modes([(196 * laag, 1, .05), (415 * laag, .8, .032), (760 * laag, .5, .02), (1280 * laag, .3, .012)], .3, .04)
def wortel(i): return mix((hout(i), 0, .9), (tik(700, 4200, .008), 0, 1), (dreun(170, 85, .05), 0, .7), *kraak(6, .012, .11, 900, 3600, .55))
def wortel_dood(i): u = T(.32); return mix((hout(i, .85), 0, 1), (tik(600, 4200, .014), 0, 1), *kraak(20, 0, .3, 700, 3800, .8), (zwenk(np.sign(np.sin(2 * np.pi * np.cumsum(95 - 130 * u) / SR)), 700 + 500 * u, 5) * env(len(u), .03, .13), .06, .16), (dreun(130, 48, .14), .33, 1.1), (tik(150, 1600, .04), .33, .7), *kraak(12, .34, .6, 1500, 6000, .3))
def licht(i): return mix((tik(2000, 6000, .003), 0, .3), *[(modes([(f, 1, .34), (f * 2.01, .35, .2), (f * 3.98, .14, .08)], 1.1, .001), j * .065, .5) for j, f in enumerate((659.3, 880, 1108.7, 1318.5))])
def spoor(i): u = T(.14); return mix((bel(420 + 70 * i, 980 + 90 * i, .055, .03), 0, 1), (band(ruis(.14), 1800, 8000) * env(len(u), .008, .03), .012, .3))
def kluit(i): return mix((tik(180, 1300, .02), 0, 1.1), (dreun(170, 80, .045), 0, .8), *kraak(14, .012, .17, 600, 2600, .5))
def poort(i): return mix((modes([(233, .6, .3), (541, 1, .34), (873, .8, .27), (1397, .6, .2), (2210, .45, .13), (3480, .25, .07)], 1.0, .012), 0, .5), (tik(1800, 8000, .005), 0, .8), (dreun(180, 90, .05), 0, .5), *[(modes([(1240, 1, .02), (2870, .6, .015)], .1), .07 + j * .05, .22 - .05 * j) for j in range(3)])
def muur(i): return mix((tik(1600, 8000, .004), 0, 1), (tik(300, 1500, .009), 0, .7), (modes([(3150, .6, .06), (4720, .5, .045), (6900, .3, .03)], .3, .04), 0, .17), (dreun(230, 140, .025), 0, .4), *kraak(5, .04, .2, 1500, 4500, .2))
def kist(i): return mix((hout(i, .72), 0, 1), (tik(350, 2200, .01), 0, .8), (dreun(130, 72, .08), 0, .8), *[(modes([(1950, 1, .03), (3120, .6, .02)], .15), .045 + j * .055, .2 - .06 * j) for j in range(3)])
def hendel(i): return mix((modes([(880, 1, .06), (1490, .8, .05), (2380, .5, .035)], .3, .03), 0, .5), (tik(1500, 6000, .004), 0, .8), (tik(700, 2500, .005), .06, .6), (tik(700, 2500, .005), .095, .35))
def deur(i): return mix((hout(i, .5), 0, 1.2), (dreun(105, 55, .14), 0, 1.1), (tik(250, 1500, .014), 0, .8), (hout(i, .5), .11, .22))
def bord(i): return mix((hout(i, 1.75), 0, 1), (tik(900, 4500, .005), 0, .9), *[(hout(i, 1.8), .035 + .03 * j, .3 - .08 * j) for j in range(3)])
def zwaai(i): u = T(.2); n = ruis(.2); a = np.exp(-((u - .07) / .032) ** 2); return mix((zwenk(n, 700 + 200 * i + 2300 * a, 2.2) * a, 0, .8), (band(ruis(.2), 5000, 11000) * a ** 2, 0, .22), (modes([(3900 + 150 * i, 1, .05), (5830, .6, .04)], .2) * a, 0, .06))
def rond(i): u = T(.36); a = np.exp(-((u - .13) / .062) ** 2); return mix((zwenk(ruis(.36), 420 + 2100 * a, 2) * a, 0, 1), (band(ruis(.36), 4500, 11000) * a ** 2, 0, .26), (band(ruis(.36), 90, 320) * a, 0, .5))

# naam: (maker, aantal variaties, luidheid)
LIJST = {'zwaai': (zwaai, 3, .062), 'zwaai-rond': (rond, 1, .09), 'klap-slijm': (slijm, 3, .19), 'einde-slijm': (slijm_dood, 1, .22), 'klap-vleermuis': (vleermuis, 3, .17), 'einde-vleermuis': (vleermuis_dood, 1, .19),
    'klap-schild': (schild, 3, .16), 'klap-kever': (kever, 3, .2), 'einde-kever': (kever_dood, 1, .23), 'klap-zwam': (zwam, 3, .19), 'einde-zwam': (zwam_dood, 1, .21), 'klap-barend': (barend, 3, .23), 'einde-barend': (barend_dood, 1, .24),
    'klap-kruik': (kruik, 3, .19), 'klap-wortels': (wortel, 3, .2), 'einde-wortels': (wortel_dood, 1, .22), 'klap-licht': (licht, 1, .15), 'klap-spore': (spoor, 3, .14), 'klap-kluit': (kluit, 3, .17),
    'klap-poort': (poort, 2, .16), 'klap-muur': (muur, 3, .1), 'klap-kist': (kist, 2, .18), 'klap-hendel': (hendel, 2, .15), 'klap-deur': (deur, 2, .19), 'klap-bord': (bord, 2, .15)}
def galm(x):                                                    # een klein beetje grot erachter
    h = np.random.default_rng(5).standard_normal(int(.55 * SR)) * np.exp(-T(.55) / .13); h[:int(.018 * SR)] = 0; n = len(x) + len(h); y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(band(h, 180, 3800), n), n) / np.sqrt((h ** 2).sum()); y[:len(x)] += x * 6; return y / 6
def luid(x): w = band(x, 110, 7500); m = int(.05 * SR); return np.sqrt(np.convolve(w ** 2, np.ones(m) / m, 'full').max())          # hardste 50 ms, zoals het oor (en een telefoon) het hoort
for naam, (maak, aantal, hard) in LIJST.items():
    for i in range(aantal):
        R = np.random.default_rng(zlib.crc32(f'{naam}{i}'.encode())); x = galm(maak(i)); x = x * hard / luid(x); x = np.tanh(x / .8) * .8; n = len(x); eind = min(n, np.nonzero(np.abs(x) > .0015)[0][-1] + 400); x = x[:eind]; k = min(1200, eind); x[-k:] *= np.linspace(1, 0, k)
        b = naam + (f'-{i + 1}' if i else ''); p = f'{WAV}/{b}.wav'
        with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-c:a', 'aac', '-b:a', '72k', f'{UIT}/{b}.m4a'], check=True); print(f'{b:20s} {len(x) / SR:.2f}s piek {np.abs(x).max():.2f}')
