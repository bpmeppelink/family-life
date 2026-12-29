# Maakt de losse pianotonen voor de piano in de studio: src/sounds/vleugel-<midinoot>.m4a, elke drie halve tonen een.
# Klank: de vleugel uit FluidR3 GM (Frank Wen, MIT-licentie). Nodig: fluidsynth, fluid-soundfont-gm, ffmpeg, mido, numpy.
import subprocess, tempfile
from pathlib import Path
import mido, numpy as np

UIT, SR, LENGTE = Path(__file__).resolve().parent.parent / 'src/sounds', 44100, 2.6
for n in range(59, 90, 3):
    with tempfile.TemporaryDirectory() as d:
        m = mido.MidiFile(ticks_per_beat=1000); t = mido.MidiTrack(); m.tracks.append(t)
        t += [mido.MetaMessage('set_tempo', tempo=1000000), mido.Message('program_change', program=0), mido.Message('note_on', note=n, velocity=92), mido.Message('note_off', note=n, time=4000)]
        m.save(f'{d}/a.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-R0', '-C0', '-g', '1', '-r', str(SR), '-F', f'{d}/a.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', f'{d}/a.mid'], check=True)
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{d}/a.wav', '-f', 'f32le', '-ac', '1', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).astype(float); b = max(0, int(np.argmax(abs(x) > abs(x).max() * 0.02)) - 40); x = x[b:b + int(LENGTE * SR)].copy()
    x *= 0.1 / np.sqrt(np.mean(x[:SR // 2] ** 2))  # alle tonen even hard
    k = int(0.9 * SR); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; x[:20] *= np.linspace(0, 1, 20)
    print(n, 'piek %.2f' % abs(x).max())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', str(UIT / f'vleugel-{n}.m4a')], input=x.astype(np.float32).tobytes(), check=True)
