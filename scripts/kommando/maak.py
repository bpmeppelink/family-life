# Tekent alles voor Kommando Kip: python3 scripts/kommando/maak.py (figuren) en python3 scripts/kommando/decor.py (decors).
import os, json; from meer import *
os.makedirs('src/images/kommando', exist_ok=True); uit = {}; VEL = [('h', 'henny', henny), ('v', 'vossen', vossen), ('d', 'dorp', dorp), ('w', 'wagens', voertuigen), ('b', 'bazen', bazen), ('e', 'effecten', effecten)]
for i, (p, naam, fn) in enumerate(VEL):
    for n, q in vel(naam, fn(), 2000 if naam == 'bazen' else 1024).items(): uit[f'{p}_{n}'] = [i, *q]
open('src/game/kommandodelen.js', 'w').write('// Gemaakt door scripts/kommando/maak.py: waar elk beeldje op welk vel staat. [vel, x, y, breedte, hoogte, ankerx, ankery]\nexport const VELLEN = ' + json.dumps([v[1] for v in VEL]) + ';\nexport default ' + json.dumps(uit, separators=(',', ':')) + ';\n')
