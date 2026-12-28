# Knipt de vijf houdingen van de inbreker los uit het aangeleverde plaatje (doorzichtige achtergrond).
# <naam>.webp = groot, voor bij een tekst; klein.webp = alle vijf naast elkaar voor het sluipspel, met een lichte rand tegen het donker.
# Gebruik: python3 scripts/inbreker.py <plaatje van 1344x756>
import sys
import cv2, numpy as np
from PIL import Image
src = Image.open(sys.argv[1]).convert('RGBA'); a = np.array(src)
n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 90).astype('uint8'), connectivity=8)
big = sorted([i for i in range(1, n) if st[i][4] > 5000], key=lambda i: st[i][0]); assert len(big) == 5, [tuple(st[i]) for i in big]
NAMES = ['voor', 'uithaal', 'zij', 'schuin', 'achter']; CW, CH = 52, 82; sheet = Image.new('RGBA', (CW * 5, CH))
for k, (i, name) in enumerate(zip(big, NAMES)):
    x, y, w, h, _ = st[i]; m = (lab == i).astype('uint8')
    if name == 'achter': # het losse stuk koevoet hoort er ook bij
        for j in range(1, n):
            if j != i and st[j][4] > 60 and st[j][0] >= x - 5: m |= (lab == j).astype('uint8'); x = min(x, st[j][0]); w = max(w, st[j][0] + st[j][2] - x)
    b = a.copy(); b[..., 3] = np.where(m > 0, 255, 0); im = Image.fromarray(b).crop((x, y, x + w, y + h)); im.save(f'src/images/inbreker/{name}.webp', quality=88, exact=False)
    s = 78 / 557; small = im.resize((round(w * s), round(h * s)), Image.BOX); p = np.array(small).astype(float); al = p[..., 3] > 120
    rgb = np.clip((p[..., :3] - 60) * 1.22 + 78, 0, 255); q = np.zeros((small.height + 2, small.width + 2, 4), 'uint8')
    bar = (p[..., 2] - p[..., 0] > 38) & (np.arange(small.height)[:, None] < 38); rgb[bar] = rgb[bar] * 0.4 + np.array([64, 128, 255]) * 0.6 # de blauwe koevoet moet opvallen
    pad = np.pad(al, 1); rim = cv2.dilate(pad.astype('uint8'), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], 'uint8')) > 0; q[rim] = (84, 98, 150, 255)
    q[1:-1, 1:-1][al] = np.concatenate([rgb, np.full((*al.shape, 1), 255)], 2)[al].astype('uint8')
    t = Image.fromarray(q); sheet.paste(t, (k * CW + (CW - t.width) // 2, CH - t.height))
sheet.save('src/images/inbreker/klein.webp', lossless=True); print(sheet.size)
