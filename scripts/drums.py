# Knipt uit de eigen opnames van het drumstel losse slagen voor src/sounds/ (drums-<letter>.m4a, en -2/-3 voor een tweede en derde slag).
# Gebruik: python3 scripts/drums.py <map met opnames>   (nodig: ffmpeg en numpy)
import subprocess, sys
from pathlib import Path
import numpy as np

SR, UIT = 48000, Path(__file__).resolve().parent.parent / 'src/sounds'
# letter: (opname, begin van de slagen in seconden, lengte, uitsterven in seconden, luidheid in dB)
SLAGEN = {
    'k': ('basdrum', [1.51, 5.00, 2.65], 0.6, 0.25, -28),
    's': ('snare', [1.26, 2.35, 6.72], 0.5, 0.2, -25.5),
    'h': ('hihat-dicht', [8.24, 7.49, 8.97], 0.3, 0.12, -32),
    'o': ('hihat-open', [4.96], 0.85, 0.35, -29),
    'x': ('crash', [0.73], 2.8, 1.4, -26),
    'p': ('splash', [0.80], 1.5, 0.7, -27),
    'r': ('ride', [5.96], 0.85, 0.5, -30),
    'b': ('ride-bel', [3.76], 0.84, 0.5, -28),
    't': ('tom', [2.83, 5.42], 0.65, 0.25, -26.5),
    'f': ('vloertom', [3.98, 5.21], 0.58, 0.25, -27),
}


def lees(pad):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(pad), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)


def luidheid(x):
    """Hoe hard het oor de hardste 100 ms hoort (A-gewogen), in dB."""
    beste = -99
    for i in range(0, max(1, len(x) - 4800), 1200):
        s = x[i:i + 4800].mean(1); f = np.fft.rfftfreq(len(s), 1 / SR) + 1e-9; q = f * f
        a = 1.2589 * 12194**2 * q * q / ((q + 20.6**2) * np.sqrt((q + 107.7**2) * (q + 737.9**2)) * (q + 12194**2))
        beste = max(beste, 10 * np.log10(2 * (abs(np.fft.rfft(s) * a) ** 2).sum() / len(s) ** 2 + 1e-12))
    return beste


def main(bron):
    for k, (naam, tijden, lengte, uit, dB) in SLAGEN.items():
        alles = lees(Path(bron) / f'{naam}.m4a')
        for n, t in enumerate(tijden):
            w = alles[int((t - 0.03) * SR):int((t + 0.06) * SR)]; piek = abs(w).max(1)
            begin = int((t - 0.03) * SR) + int(np.argmax(piek > max(piek.max() * 0.12, piek[:480].max() * 1.6))) - 72  # 1,5 ms voor de klap
            s = alles[begin:begin + int(lengte * SR)].copy(); s -= s.mean(0)
            s[:48] *= np.linspace(0, 1, 48)[:, None]; m = int(uit * SR); s[-m:] *= (np.cos(np.linspace(0, np.pi, m)) * 0.5 + 0.5)[:, None]
            s *= 10 ** ((dB - luidheid(s)) / 20)
            doel = UIT / f'drums-{k}{f"-{n + 1}" if n else ""}.m4a'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'aac', '-b:a', '128k', '-map_metadata', '-1', '-movflags', '+faststart', str(doel)], input=s.astype(np.float32).tobytes(), check=True)
            print(f'{doel.name:16} {len(s) / SR:.2f} s  begin {begin / SR:.3f}  piek {abs(s).max():.2f}  links/rechts {np.corrcoef(s.T)[0, 1]:.2f}  {doel.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main(sys.argv[1])
