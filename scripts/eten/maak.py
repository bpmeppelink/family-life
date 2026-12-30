# Maakt alle plaatjes van het eten. Gebruik: python3 scripts/eten/maak.py [eten|scenes] -> src/images/eten
# eten: per gerecht of ingredient een klein plaatje (k-) voor de rugzak en een groot (g-) voor kookboek en kookspel.
# scenes: per decor een basisbeeld, en van elke stap alleen de pixels die anders zijn.
import os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER); from pixel import pixel
UIT = os.path.join(HIER, '../../src/images/eten'); TMP = '/tmp/eten'; os.makedirs(UIT, exist_ok=True); wat = sys.argv[1] if len(sys.argv) > 1 else 'eten'
def render(maat, ss, namen, bron='gerechten', steil=0):
    d = [namen[i::2] for i in range(2)]; list(ThreadPoolExecutor(2).map(lambda n: n and subprocess.run(['node', f'{HIER}/render.mjs', TMP, maat, str(ss), ','.join(n), bron], check=True, env={**os.environ, 'STEIL': str(steil)}), d))
beeld = lambda n: Image.open(f"{TMP}/{re.sub('[:=+]', '-', n)}.png")
def bewaar(im, n): im.save(f'{UIT}/{n}.webp', lossless=True, quality=100, method=6)
if wat == 'eten':
    namen = re.findall(r'^//= (\w+)', open(f'{HIER}/gerechten.glsl').read(), re.M)
    if len(sys.argv) > 2: namen = sys.argv[2].split(',')
    render('114', 4, namen)
    for n in namen: g, _ = pixel(beeld(n), 4, 40); bewaar(g, 'g-' + n)
    render('38', 10, namen, steil=.32) # klein: steiler van boven, zodat het bord het vakje beter vult; daarna strak uitgesneden
    for n in namen:
        im = beeld(n); im = im.crop(im.getbbox()); z = max(im.size); v = Image.new('RGBA', (z, z)); v.paste(im, ((z - im.width) // 2, (z - im.height) // 2)); im = v.resize((380, 380), Image.LANCZOS); k, _ = pixel(im, 10, 26, raster=.3, sat=1.2); bewaar(k, 'k-' + n)
else:
    S = lambda n, *s: [f'{n}:{f}:SOORT={x}' for x in s for f in (0, 1)]
    SETS = {
        'pan': ['pan-boter0', 'pan-boter1'] + [f'pan-{r}:{f}' for r in ('gebakkenei', 'omelet', 'wietomelet', 'maiskolf') for f in (0, 1)],
        'pot': ['pot-water0', 'pot-water1'] + S('pot-soep', 0, 1, 2, 3, 4) + ['pot-stamppot:0', 'pot-stamppot:1'] + S('pot-soep', 5, 6),
        'beslag': ['kom-beslag:0', 'kom-beslag:1', 'kom-beslag:0:CHOCO=1', 'kom-beslag:1:CHOCO=1'], 'plank': S('plank-snij', 0, 1, 2) + ['plank-deeg:0', 'plank-deeg:1'] + S('plank-snij', 3, 4),
        'kom': [f'kom-sla:{f}:SOORT={x}' for x in (0, 1, 2, 3) for f in (0, 1, 2)], 'oven': S('oven-taart', *range(9)), 'ketel': S('ketel', 0, 1, 2), 'buiten': S('buiten-pizza', *range(13))}
    KLEUREN = {'buiten': 120, 'ketel': 88, 'pot': 84, 'plank': 84, 'oven': 92} # veel soorten in een decor hebben meer kleuren nodig
    kies = sys.argv[2].split(',') if len(sys.argv) > 2 else list(SETS); render('264x176', 2, [n for s in kies for n in SETS[s]], 'scenes')
    for s in kies:
        ims = [beeld(n) for n in SETS[s]]; mix = Image.new('RGBA', (ims[0].width, sum(i.height for i in ims))); [mix.paste(i, (0, j * i.height)) for j, i in enumerate(ims)]
        kl = KLEUREN.get(s, 72); _, pal = pixel(mix, 2, kl, False, .45); basis = None
        for j, i in enumerate(ims):
            q, _ = pixel(i, 2, kl, False, .45, pal); a = np.asarray(q).copy()
            if basis is None: basis = a
            else: a[(a[..., :3] == basis[..., :3]).all(-1)] = 0
            bewaar(Image.fromarray(a), f's-{s}-{j}')
print(sum(os.path.getsize(f'{UIT}/{f}') for f in os.listdir(UIT)) // 1024, 'kB')
