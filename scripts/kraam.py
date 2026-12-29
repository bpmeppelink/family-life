# Het kraampje op de oprit, op ware grootte voor in de tuin. Gebruik: python3 scripts/kraam.py
from kunst import *
GROEN = ['#143820', '#20582c', '#348038', '#58b044', '#94d860', '#dcf8a0']; ROOD = ['#5c0c18', '#9c1c24', '#d03430', '#f0604c', '#ffa488']; CREME = ['#8c7868', '#c4b098', '#ecdcc0', '#fff6e0', '#ffffff']; ORANJE = ['#6c2408', '#b04c0c', '#e87818', '#fca038', '#ffd484']; GEEL = ['#7c4804', '#c08410', '#f0b828', '#ffe068', '#fffbc8']; PAARS = ['#341850', '#5c3090', '#8c58c8', '#c090f0', '#f0dcff']
W, H = 50, 56; d = Doek(W, H); X, Y = d.xx, d.yy
# achterwand in de schaduw, met een plank vol potten en zaadzakjes
d.rect(5, 14, 40, 22, '#2c1410'); d.zet((X >= 6) & (X < 44) & (Y >= 14) & (Y < 35), d.trap(.34 - ((X - 6) % 6 < 1) * .3 - np.clip(20 - Y, 0, 9) * .035, ['#2c1410', '#4c2818', '#6c3c22', '#8c5430']))
d.rect(6, 27, 38, 1, '#c88848'); d.rect(6, 28, 38, 1, '#3c1c10')
for i, c in enumerate((ORANJE, GROEN, ROOD, GEEL, PAARS, GROEN)): # zaadzakjes
    x = 8 + i * 6; d.rect(x, 20, 5, 7, '#f0dcb4'); d.rect(x, 20, 5, 2, c[2]); d.rect(x, 20, 1, 7, '#fff8e0'); d.rect(x + 4, 22, 1, 5, '#b89868'); d.rect(x + 1, 23, 3, 3, c[2]); d.rect(x + 1, 23, 2, 1, c[3])
# staanders
for x in (3, 44): d.buis(x, 10, 3, 45, ['#3c1c10', '#7c4824', '#b87440', '#e8b070'], ([0, .4, 1], [.95, .6, .1]))
# toonbank met kistjes groente, schuin naar voren
d.rect(1, 35, 48, 4, '#3c1c10'); d.zet((X >= 1) & (X < 49) & (Y >= 35) & (Y < 38), d.trap(.8 - (Y - 35) * .22 + (d.ruis(9, 1, 3) - .5) * .4, HOUT)); d.rect(1, 35, 48, 1, '#ffd898')
def kist(x, w, vul):
    vul(x, w); d.rect(x - 1, 33, w + 2, 6, '#3c1c10'); d.zet((X >= x) & (X < x + w) & (Y >= 34) & (Y < 38), d.trap(.72 - ((Y - 34) % 2) * .3 - (X - x) / w * .15, HOUT)); d.rect(x, 34, 1, 4, '#ffd898')
def rond(cols, r, n, blad=None):
    def f(x, w):
        for j in (1, 0): # achterste rij eerst
            for i in range(n - j): a = x + r + i * (w - 2 * r) / max(1, n - 1) + j * (w - 2 * r) / max(1, n - 1) / 2; b = 32 - j * r * 1.05; d.bol(a, b, r, r * .92, cols, cols[0], 1.05); blad and d.rect(round(a), round(b - r), 1, 2, blad)
    return f
def wortels(x, w):
    for i in range(4): a = x + 1 + i * 3; d.lijn(a + 1, 26, a - 1, 23, GROEN[3]); d.lijn(a + 1, 26, a + 2, 22, GROEN[4]); d.rect(a - 1, 27, 3, 7, ORANJE[1]); d.rect(a - 1, 27, 2, 7, ORANJE[2]); d.rect(a, 26, 1, 1, ORANJE[2]); d.rect(a - 1, 27, 1, 3, ORANJE[4]); d.rect(a, 29 + i % 2, 1, 1, ORANJE[1]); d.rect(a + 1, 32 - i % 2, 1, 1, ORANJE[0])
kist(3, 12, rond(ROOD, 2.4, 3, GROEN[4])); kist(18, 13, wortels); kist(34, 12, rond(GROEN, 3.2, 2))
# voorkant: planken en een bord
d.rect(2, 39, 46, 16, '#2c1410'); v = (X >= 3) & (X < 47) & (Y >= 39) & (Y < 54); d.zet(v, d.trap(.58 + (d.ruis(2, 14, 4) - .5) * .35 - ((X - 3) % 7 == 6) * .45 + ((X - 3) % 7 == 0) * .18 - np.clip(42 - Y, 0, 3) * .13 - (X - 3) / 200, HOUT)); d.rect(3, 52, 44, 2, '#5c3018'); d.rect(3, 52, 44, 1, '#c88040')
d.rect(9, 41, 32, 10, '#3c1c10'); d.rect(10, 42, 30, 8, '#24483c'); d.rect(10, 42, 30, 1, '#3c7060'); d.rect(9, 41, 32, 1, '#e8b070')
L = {'W': ['x x', 'x x', 'xxx', 'xxx', 'x x'], 'I': ['x', 'x', 'x', 'x', 'x'], 'N': ['xx ', 'x x', 'x x', 'x x', 'x x'], 'K': ['x x', 'x x', 'xx ', 'x x', 'x x'], 'E': ['xxx', 'x  ', 'xx ', 'x  ', 'xxx'], 'L': ['x  ', 'x  ', 'x  ', 'x  ', 'xxx']}; L['W'] = ['x   x', 'x   x', 'x x x', 'xx xx', 'x   x']
x = 25 - sum(len(L[c][0]) + 1 for c in 'WINKEL') // 2
for c in 'WINKEL': d.beeld(x, 44, L[c], {'x': '#fff4d0'}); x += len(L[c][0]) + 1
# luifel: banen met plooien, een golvende rand en een schaduw eronder
d.rect(5, 13, 40, 2, '#1c0c10'); vorm = d.vlak([(4, 0), (45, 0), (49, 10), (0, 10)]); u = (X - 24.5) / (20.5 + Y * .4) * 4.5 + 4.5; baan = np.floor(u).astype(int); f = u - baan; rand_ = 10 + np.round(np.sin(np.clip(f, 0, 1) * math.pi) * 3.4)
m = (vorm | ((Y >= 10) & (Y < rand_) & (X >= 0) & (X < 49))) & (u >= 0) & (u < 9); l = .86 - Y * .032 - np.abs(f - .4) * .3 - (Y >= 10) * .16 + (Y == 0) * .3 - (Y == 9) * .1
d.zet(m & (baan % 2 == 0), d.trap(l, ROOD, .5)); d.zet(m & (baan % 2 == 1), d.trap(l + .06, CREME, .5)); d.rect(4, 0, 41, 1, '#ffd0b8')
weg = [14, 15, 16, 17, 40, 53]; blijf = [y for y in range(H) if y not in weg]; q = Doek(W, len(blijf)); q.a, q.al = d.a[blijf], d.al[blijf]; d = q; H = d.h # iets lager, anders verdwijnt Hans erachter
d.rand(); d.img().save('src/images/winkel/kraam.webp', lossless=True)
d.img().resize((W * 12, H * 12), 0).save('/tmp/t/kraam.png')
