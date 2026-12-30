# Tekent alles voor de shooter: python3 scripts/kommando/maak.py [held rus dorp ruswagens rusbaas effecten] (figuren) en python3 scripts/kommando/decor.py (decors). Zonder namen wordt alles gemaakt.
import os, sys, json; from leger import *
os.makedirs('src/images/kommando', exist_ok=True); uit = {}; DELEN = 'src/game/kommandodelen.js'
def eff(): D = effecten(); [(lambda k: (sneeuwbal(k, i * 45), D.__setitem__(f'baal{i}', (k.beeld(40, 40, 20, 20), 20, 20))))(Klei()) for i in range(8)]; return D
VEL = [('h', 'held', commando), ('v', 'rus', russen), ('d', 'dorp', dorp), ('w', 'ruswagens', rusvoertuigen), ('b', 'rusbaas', rusbaas), ('e', 'effecten', eff)]
wat = sys.argv[1:] or [v[1] for v in VEL]; oud = json.loads(open(DELEN).read().split('export default ')[1].rstrip().rstrip(';')) if os.path.exists(DELEN) else {}
from concurrent.futures import ProcessPoolExecutor
def doe(i): p, naam, fn = VEL[i]; return vel(naam, fn(), 2000 if 'baas' in naam else 1024)
if __name__ == '__main__':
  with ProcessPoolExecutor(3) as E: klaar = dict(zip([i for i, v in enumerate(VEL) if v[1] in wat], E.map(doe, [i for i, v in enumerate(VEL) if v[1] in wat])))
  for i, (p, naam, fn) in enumerate(VEL):
    if naam not in wat: uit.update({n: [i, *q[1:]] for n, q in oud.items() if n.startswith(p + '_')}); continue
    for n, q in klaar[i].items(): uit[f'{p}_{n}'] = [i, *q]
  open(DELEN, 'w').write('// Gemaakt door scripts/kommando/maak.py: waar elk beeldje op welk vel staat. [vel, x, y, breedte, hoogte, ankerx, ankery]\nexport const VELLEN = ' + json.dumps([v[1] for v in VEL]) + ';\nexport default ' + json.dumps(uit, separators=(',', ':')) + ';\n')
