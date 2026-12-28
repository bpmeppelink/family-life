# Zet de aangeleverde nachtboom om naar het formaat van het spelletje 'op de loer' (264x176, zie dramagames.js) en hangt er een paar peren in.
# Gebruik: python3 scripts/perenboom.py <plaatje van 1215x832>
import sys
from PIL import Image
o = Image.open(sys.argv[1]).convert('RGB').resize((264, 181), Image.BOX).crop((0, 5, 264, 181)); W = 264; p = o.load()
PEAR = ['..s..', '..s..', '.lm..', '.lmd.', 'lmmmd', 'lmmmd', 'mmmdd', '.mdd.']; C = {'s': (58, 40, 40), 'l': (244, 248, 170), 'm': (184, 208, 80), 'd': (96, 132, 60)}
for x, y in [(30, 66), (50, 92), (74, 104), (92, 80), (62, 58), (110, 64), (122, 28), (190, 58), (212, 58), (232, 60), (176, 84), (246, 44), (152, 24)]:
    for j, row in enumerate(PEAR):
        for i, c in enumerate(row):
            if c != '.':
                for q, w in ((-1, 0), (1, 0), (0, 1)):
                    if j > 1 and 0 <= x + i + q < W and (not 0 <= i + q < 5 or not 0 <= j + w < 8 or PEAR[j + w][i + q] == '.'): p[x + i + q, y + j + w] = (24, 26, 52)
    for j, row in enumerate(PEAR):
        for i, c in enumerate(row):
            if c != '.' and x + i < W: p[x + i, y + j] = C[c]
o.save('src/images/spel/perenboom.webp', lossless=True)
