# De brouwketel in de studio (brouwen.js): leeg, twee beeldjes waarin het bier gist, en klaar met flesjes ervoor.
# Gebruik: python3 scripts/brouwen.py  ->  src/images/spel/brouwketel.webp
from kunst import *
KOPER = ['#3c100c', '#742814', '#b04c24', '#e08040', '#ffb878', '#fff0d0']; STAAL = CHROOM
def ketel(f):
    d = Maat(30, 38)
    for x in (4, 20): d.lijn(x + 1, 28, x, 35, '#24242e', 2); d.rect(x, 34, 3, 1, '#484c60')
    d.rect(7, 31, 15, 3, '#1a1a24'); d.rect(8, 31, 13, 1, '#747c94') # brander
    if f == 0 or f == 3: pass
    d.bol(14, 20, 11.4, 10.6, KOPER, RAND, 1.02); d.zet((np.abs(d.Y - 17.5) < 1) & d.el(14, 20, 11.4, 10.6), d.trap(1.0 - np.abs(d.X - 9) / 18, MESSING)); [d.rect(5 + i * 3, 17, 1, 1, '#fffbe0') for i in range(7)]
    d.zet(d.el(8.6, 14.4, 1.7, 1.1), '#fff8e8'); d.zet(d.el(7.2, 23, .9, 2.4), KOPER[4])
    d.bol(14, 10.6, 5.6, 3.2, KOPER, RAND, 1.05); d.buis(12, 3, 4, 7, MESSING); d.rect(11, 3, 6, 1, '#f8d878') # deksel en schoorsteentje
    d.lijn(16, 4, 24, 4, RAND, 3); d.lijn(16, 4, 24, 4, MESSING[4], 1); d.lijn(25, 4, 26, 12, RAND, 3); d.lijn(25, 5, 26, 12, MESSING[4], 1) # pijp naar het waterslot
    kl = '#a8dcf4'; d.rect(23, 12, 6, 9, RAND); d.rect(24, 12, 4, 8, '#6c9cb8'); d.rect(24, 15, 4, 5, kl); d.rect(24, 12, 1, 8, '#ffffff')
    if f in (1, 2): [d.rect(x, y, 1, 1, '#ffffff') for x, y in (((25, 18), (27, 16), (26, 13)) if f == 1 else ((26, 17), (25, 15), (27, 13)))]
    d.bol(16.5, 22.5, 2.9, 2.9, WIJZER, RAND, 1.1); d.lijn(16, 22, 18 if f in (1, 2) else 15, 21, '#c82820'); d.rect(9, 27, 3, 2, MESSING[4]); d.rect(9, 29, 1, 2, MESSING[3]); d.rect(8, 26, 2, 1, '#d83030')
    if f == 3: # kratje met volle flesjes
        for i in range(4): x = 5 + i * 5; d.rect(x, 25, 3, 7, RAND); d.rect(x, 26, 2, 6, '#7c3410'); d.rect(x, 27, 1, 4, '#c87030'); d.rect(x, 24, 2, 2, '#f8d038')
        d.rect(2, 30, 22, 8, RAND); d.rect(3, 31, 20, 6, HOUT[3]); d.rect(3, 31, 20, 1, HOUT[4]); d.rect(3, 34, 20, 1, HOUT[1]); d.rect(3, 36, 20, 1, HOUT[2])
        for q, (x, y) in enumerate(((12, 32), (11, 33), (13, 33), (12, 34), (12, 35))): d.rect(x, y, 2, 1, '#8cc83c' if q % 2 else '#c0e868')
    return d.rand()
WIJZER = ['#b0a890', '#e8e0c8', '#fffdf0', '#ffffff']
vel('brouwketel', {f'k{i}': ketel(i) for i in range(4)}, 120)
