# Tekent alles voor de shooter: python3 scripts/kommando/maak.py [held rus dorp ruswagens rusbaas effecten china chinawagens chinabaas usa usawagens usabaas] (figuren) en python3 scripts/kommando/decor.py (decors). Zonder namen wordt alles gemaakt.
import os, sys, json; from leger import *; from vuur import *; from china import chinezen, chinawagens, chinabaas; from amerika import amerikanen, usawagens, usabaas
os.makedirs('src/images/kommando', exist_ok=True); uit = {}; DELEN = 'src/game/kommandodelen.js'
VEL = [('h', 'held', commando), ('v', 'rus', russen), ('d', 'dorp', kameraden), ('w', 'ruswagens', rusvoertuigen), ('b', 'rusbaas', rusbaas), ('e', 'effecten', effecten), ('c', 'china', chinezen), ('x', 'chinawagens', chinawagens), ('y', 'chinabaas', chinabaas), ('u', 'usa', amerikanen), ('j', 'usawagens', usawagens), ('z', 'usabaas', usabaas)]
wat = sys.argv[1:] or [v[1] for v in VEL]; oud = json.loads(open(DELEN).read().split('export default ')[1].rstrip().rstrip(';')) if os.path.exists(DELEN) else {}
from concurrent.futures import ProcessPoolExecutor
import klei
def doe(i): p, naam, fn = VEL[i]; klei.FEL[0] = {'held': 1.12, 'rus': 1.12, 'dorp': 1.15, 'ruswagens': 1.12, 'china': 1.06, 'chinawagens': 1.2, 'chinabaas': 1.2, 'usa': 1.0, 'usawagens': 1.08, 'usabaas': .9}.get(naam, 1.); return vel(naam, fn(), 2048)
if __name__ == '__main__':
  with ProcessPoolExecutor(3) as E: klaar = dict(zip([i for i, v in enumerate(VEL) if v[1] in wat], E.map(doe, [i for i, v in enumerate(VEL) if v[1] in wat])))
  for i, (p, naam, fn) in enumerate(VEL):
    if naam not in wat: uit.update({n: [i, *q[1:]] for n, q in oud.items() if n.startswith(p + '_')}); continue
    for n, q in klaar[i].items(): uit[f'{p}_{n}'] = [i, *q]
  open(DELEN, 'w').write('// Gemaakt door scripts/kommando/maak.py: waar elk beeldje op welk vel staat. [vel, x, y, breedte, hoogte, ankerx, ankery]\nexport const VELLEN = ' + json.dumps([v[1] for v in VEL]) + ';\nexport default ' + json.dumps(uit, separators=(',', ':')) + ';\n')
