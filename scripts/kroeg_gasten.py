# De gasten van de kroeg, 24 x 32 per houding. Wordt ingelezen door kroeg.py (gebruikt het gereedschap daar).
HUID = ['#6c3020', '#a05838', '#d08860', '#f0b088', '#ffd4ac', '#ffecd0']; BRUIN = ['#28100c', '#4c2018', '#743824', '#985034', '#b87048', '#d89468']
VOLK = {
    'Toon': dict(hat='#2c9048', baard='#8c5428', jas='#80502c', blos=1, schort=1, hand='pul'),
    'Knor': dict(hat='#8058c0', baard='#c8c8c4', jas='#586078', loom=1, hand='joint'),
    'Sjaan': dict(hat='#e858a0', haar='#ecbc3c', jas='#2c8c98', vrouw=1, vlecht=1, bloem=1, rok='#1c6878', hand='accordeon'),
    'Kees': dict(hat='#e8a420', baard='#b04c24', jas='#a83430', hand='joint'),
    'Bertus': dict(hat='#d83028', jas='#3a68b8', dik=1, slaap='#e8e4e0', hand='pul'),
    'Jip': dict(hat='#3a68c0', baard='#94542c', jas='#a83830', hand='pul', zit=1), 'Job': dict(hat='#c03c34', baard='#94542c', jas='#3a68b0', hand='joint', zit=1),
    # drie kroegdames met een grote mond: verzonnen, eigen tekeningen
    'Fenna': dict(hat='#28a0a8', haar='#d0602c', jas='#2c5c78', vrouw=1, los=1, mooi='#d84c58', rok='#8c5430', sjaal='#d84c54', hand='pul', loopt=1),
    'Trui': dict(hat='#e87c28', haar='#d8ccd4', jas='#a03468', vrouw=1, los=1, kortlos=1, mooi='#c83058', rok='#8c2c5c', kant=1, hand='pul', loopt=1),
    'Noor': dict(hat='#a02c5c', haar='#3c2c40', jas='#f4e8dc', vrouw=1, los=1, pony=1, mooi='#c04458', huid=['#5c2c20', '#8c5034', '#b87850', '#d89c70', '#ecbc90', '#f8d8b4'], vest='#1c6448', rok='#54304c', hand='pul', loopt=1),
}
def gast(c, kijk='voor', oog='open', mond='', arm='rust', stap=0):
    d = Doek(26, 34); H = tint(c['hat']); J = tint(c['jas']); S = c.get('huid', HUID); dik = c.get('dik', 0); v = c.get('vrouw'); cx = 12; y = 1 if stap else 0; B = 6 + dik * 1.6 - (.6 if v and not dik else 0); zij = kijk == 'zij'; ach = kijk == 'achter'
    haar = tint(c.get('haar', c.get('baard') or c.get('slaap') or '#a86838'))
    if zij: B -= .8
    # laarzen en benen
    l, r = {0: (0, 0), 1: (2, 0), 2: (0, 2)}[stap]; K = ['#1c1014', '#3c2420', '#5c3828', '#84543c']; rok = c.get('rok')
    if not c.get('zit'):
        if zij: d.rect(cx - 2 - l, 29, 4, 4, K[1]); d.rect(cx - 1 + r, 29, 5, 4, K[2]); d.rect(cx - 1 + r, 29, 1, 3, K[3])
        else: [(d.rect(x, 28, 4, 5 - q, K[1]), d.rect(x, 28, 3, 4 - q, K[2]), d.rect(x, 29, 1, 2, K[3])) for x, q in ((cx - 4, l), (cx + 1, r))]
        if c.get('tuin'): d.rect(cx - 4, 26, 9, 4, tint(c['tuin'])[2]); (not zij) and d.rect(cx, 28, 1, 2, tint(c['tuin'])[0])
    # lijf
    if v and rok: R = tint(rok); m = d.vlak([(cx - B + 1, 23 + y), (cx + B, 23 + y), (cx + B + (3 if c.get('mooi') else 1.4), 30), (cx - B - (2.6 if c.get('mooi') else 1), 30)]); d.zet(m, d.trap(.62 + np.sin(d.xx * 1.7) * .16 - (d.xx - cx) / 26, R)); d.zet(m & (d.yy >= 29), R[1])
    if c.get('mooi'): d.bol(cx + .5, 22.6 + y, B - .8, 4.4, J[1:], None, 1.05); d.rect(cx - 4, 25 + y, 9, 1, GOUD[4])
    else: d.bol(cx + .5, 23.5 + y, B, 5.4 + dik * .3, J[:5], None, 1.0)
    if c.get('tuin'): T = tint(c['tuin']); d.zet(d.el(cx + .5, 25 + y, B, 4.6) & (d.yy > 23 + y), d.trap(.7 - (d.xx - cx) / 24, T)); (not ach) and (d.rect(cx - 2, 21 + y, 6, 4, T[3]), d.rect(cx - 2, 21 + y, 6, 1, T[5])); [d.rect(x, 19 + y, 1, 4, T[2]) for x in (cx - 3, cx + 4)]; d.rect(cx - 3, 22 + y, 1, 1, GOUD[5]); d.rect(cx + 4, 22 + y, 1, 1, GOUD[5])
    if c.get('vest'): V = tint(c['vest']); [d.zet(d.el(cx + .5, 23.5 + y, B, 5.4) & (np.abs(d.xx - cx - .5) > (9 if ach else 2)) | (d.el(cx + .5, 23.5 + y, B, 5.4) & ach), d.trap(.65 - (d.xx - cx) / 26, V))]; (not ach) and [d.rect(cx + 3, 21 + y + k * 2, 1, 1, GOUD[5]) for k in range(3)]
    if not v and not dik or c.get('schort'): d.rect(cx - B + 1, 25 + y, B * 2 - 1, 2, NOOT[1]); (not ach) and (d.rect(cx - 1, 25 + y, 3, 2, GOUD[4]), d.rect(cx, 25 + y, 1, 1, GOUD[1]))
    if dik == 1: [d.rect(cx, 22 + y + k * 2, 1, 1, GOUD[5]) for k in range(3)]
    # hoofd, met haar erachter
    if c.get('los'): d.bol(cx + .5, 17 + y, 7.2, 6.6, haar, None, .9); d.zet(d.vlak([(cx - 6, 16 + y), (cx + 7, 16 + y), (cx + 7, 23 + y - 2 * bool(c.get('kortlos'))), (cx + 5, 26 + y - 3 * bool(c.get('kortlos'))), (cx - 4, 26 + y - 3 * bool(c.get('kortlos'))), (cx - 6, 23 + y - 2 * bool(c.get('kortlos')))]) & (ach | (np.abs(d.xx - cx - .5) > 3.4)), d.trap(.55 + np.sin(d.xx * 1.9) * .2 - (d.xx - cx) / 30, haar))
    if c.get('kort'): d.bol(cx + .5, 16.4 + y, 7, 5.4, haar, None, .9)
    if c.get('knot'): d.bol(cx + (-6 if zij else .5), (17 if zij else 21) + y, 2.6, 2.2, haar, None) if zij or ach else None
    if ach: d.bol(cx + .5, 16 + y, 6.4, 5.4, haar, None); c.get('knot') and d.bol(cx + .5, 18 + y, 3, 2.6, haar, haar[1])
    else:
        if not zij: [d.bol(x, 16.4 + y, 1.6, 1.9, S[1:], None) for x in (cx - 6, cx + 7)]
        d.bol(cx + .5 + (1 if zij else 0), 16 + y, 6, 5, S, None, 1.06)
        if v or dik: d.zet(d.el(cx + .5, 16 + y, 6.2, 5.2) & (d.yy < 13.4 + y), haar[3])
        if v: [d.rect(x, 13 + y, 1, 5, haar[4 - k]) for k, x in enumerate((cx - 5, cx + 6)) if not (zij and k)]; d.rect(cx - 4, 13 + y, 3, 1, haar[4])
        if c.get('slaap'): [d.rect(x, 13 + y, 2, 4, '#ece8e4') for x in (cx - 6, cx + 6)]
        o = 2 if zij else 0
        for k, x in enumerate((cx - 3 + o, cx + 3 + (1 if zij else 0))):
            if oog == 'dicht': d.rect(x, 16 + y, 2, 1, S[0]); continue
            d.rect(x, 15 + y, 2, 2, '#ffffff'); d.rect(x + (1 if zij or k == 0 else 0), 15 + y, 1, 2, '#1c1428')
            if c.get('loom') or oog == 'loom': d.rect(x, 15 + y, 2, 1, S[2]); d.rect(x, 17 + y, 2, 1, '#d87078')
            if c.get('mooi'): d.rect(x, 14 + y, 2, 1, '#1c0c18'); d.rect(x + (-1 if k == 0 else 2), 13.6 + y + (0 if zij else 0), 1, 1, '#1c0c18'); d.rect(x, 13 + y, 2, 1, haar[1])
            elif v: d.rect(x - (k == 0), 14 + y, 3, 1, haar[0])
            elif not c.get('loom'): d.rect(x, 13.6 + y, 2, 1, haar[1])
        if v: [d.rect(x, 17 + y, 2, 1, '#f08878' if S is HUID else '#c05c48') for x in (cx - 4 + o, cx + 4)]; d.rect(cx + o // 2, 17 + y, 1, 1, S[2]); d.rect(cx - 1 + o, 19 + y, 3, 2 if mond else 1, '#a02838' if S is HUID else '#781c2c'); mond and d.rect(cx - 1 + o, 19 + y, 3, 1, '#ffffff'); c.get('mooi') and not mond and (d.rect(cx - 1 + o, 19 + y, 3, 1, c['mooi']), d.rect(cx + o, 20 + y, 1, 1, c['mooi']))
        else:
            if c.get('blos') or dik: [d.rect(x, 17 + y, 2, 2, '#f07c68') for x in (cx - 5, cx + 5)]
            if c.get('baard'):
                m = d.vlak([(cx - 6, 16 + y), (cx - 4, 18 + y), (cx + 5, 18 + y), (cx + 7, 16 + y), (cx + 6, 22 + y), (cx + 2, 27 + y), (cx - 1, 27 + y), (cx - 5, 22 + y)]); d.zet(m, d.trap(.68 + np.sin(d.xx * 2.1 + d.yy * .5) * .16 - (d.xx - cx) / 30 - (d.yy - 18) / 40, haar)); d.rect(cx - 4, 18 + y, 4, 2, haar[4]); d.rect(cx + 1, 18 + y, 4, 2, haar[4]); d.rect(cx - 4, 19 + y, 9, 1, haar[2]); d.rect(cx - 1, 20 + y, 3, 2 if mond else 1, '#6c1420')
            else: d.rect(cx - 1, 19 + y, 3, 2 if mond else 1, '#8c3028'); d.rect(cx - 2, 21 + y, 5, 1, S[2])
            d.bol(cx + .5, 17 + y, 1.6, 1.4, ['#c05848', '#f08870', '#ffc0a0'], None)
    if c.get('bril') and not ach: d.rect(cx - 4 + o, 14 + y, 4, 1, '#d8a038'); d.rect(cx - 4 + o, 17 + y, 4, 1, '#d8a038'); d.rect(cx + 2 + o // 2, 14 + y, 4, 1, '#d8a038'); d.rect(cx + 2 + o // 2, 17 + y, 4, 1, '#d8a038'); d.rect(cx + o, 15 + y, 2, 1, '#d8a038')
    if c.get('schort2') and not ach: d.rect(cx - 3, 23 + y, 7, 7, '#e8dcc8'); d.rect(cx - 3, 23 + y, 7, 1, '#ffffff'); d.rect(cx - 2, 26 + y, 2, 2, '#c84848')
    if c.get('vlecht'):
        for x in ((cx - 6, cx + 6) if not zij else (cx - 5,)):
            for k in range(5): d.rect(x + (k % 2) * (1 if x < cx else -1) * 0, 17 + y + k * 2, 2, 2, haar[4 if k % 2 else 3]); d.rect(x + 1, 18 + y + k * 2, 1, 1, haar[1])
            d.rect(x, 26 + y, 2, 1, c['hat'])
    if c.get('kant'): d.rect(cx - 3, 21 + y, 7, 1, '#ffffff'); d.rect(cx - 2, 22 + y, 5, 1, '#e8dce4'); (not ach) and d.rect(cx, 22 + y, 1, 1, '#28a078')
    if c.get('pony') and not ach: d.rect(cx - 5, 13 + y, 11, 1, haar[2]); d.rect(cx - 3, 21 + y, 7, 1, '#c84878')
    if c.get('sjaal'): Q = tint(c['sjaal']); d.rect(cx - 4, 21 + y, 9, 2, Q[3]); d.rect(cx - 4, 22 + y, 9, 1, Q[2]); (not ach) and (d.rect(cx + 2, 22 + y, 2, 5, Q[3]), d.rect(cx + 2, 25 + y, 2, 1, '#c84848'))
    # puntmuts met een knik, en een omgeslagen rand
    m = d.vlak([(cx - 6, 12 + y), (cx - 3, 6 + y), (cx + 1, 1 + y), (cx + 4, 0 + y), (cx + 4, 3 + y), (cx + 7, 12 + y)]); d.zet(m, d.trap(.86 - (d.xx - cx + 3 + (d.yy - 6) * .3) / 15 + d.ruis(3, 3, 5) * .12, H)); d.lijn(cx - 2, 9 + y, cx, 4 + y, H[5]); d.rect(cx + 1, 6 + y, 3, 1, H[2]); d.rect(cx, 9 + y, 4, 1, H[2])
    d.ligt(cx - 7, 11 + y, 15, 3, H, MAT, None)
    if c.get('bloem') and not ach: d.rect(cx - 7, 10 + y, 3, 3, '#ffb8e0'); d.rect(cx - 6, 11 + y, 1, 1, '#ffe060')
    # armen en wat erin zit
    A = J if not c.get('vest') else tint(c['jas']); h = c.get('hand'); X = cx + B - 1
    if ach: [d.buis(x, 21 + y, 2, 6, A[1:5], MAT, None) for x in (cx - B, X)]; return d.rand()
    if arm == 'op': [(d.lijn(cx + s * (B - 1), 22 + y, cx + s * (B + 3), 15 + y, A[3], 2), d.rect(cx + s * (B + 3) - (s < 0), 13 + y, 3, 2, S[4])) for s in (-1, 1)]; h == 'pul' and pul(d, 20, 8 + y); return d.rand()
    if h != 'accordeon': d.buis(cx - B, 21 + y, 2, 5, A[1:5], MAT, A[0]); d.rect(cx - B, 26 + y, 2, 2, S[3])
    if h == 'pul':
        if arm == 'drink': d.lijn(X, 23 + y, X + 1, 20 + y, A[3], 2); pul(d, cx + 4, 16 + y); d.rect(cx + 7, 20 + y, 3, 2, S[4])
        else: d.buis(X, 21 + y, 2, 3, A[1:5], MAT, A[0]); pul(d, X + 1, 21 + y); d.rect(X, 24 + y, 2, 2, S[4])
    elif h == 'joint':
        if arm == 'drink': d.lijn(X, 23 + y, X - 1, 20 + y, A[3], 2); d.rect(cx + 2, 19 + y, 5, 1, '#fff8e8'); d.rect(cx + 7, 19 + y, 2, 1, '#ff6020'); d.rect(cx + 8, 18 + y, 1, 1, '#ffd060'); d.rect(cx + 4, 20 + y, 3, 2, S[4])
        else: d.buis(X, 21 + y, 2, 3, A[1:5], MAT, A[0]); d.rect(X, 23 + y, 3, 2, S[4]); d.lijn(X + 2, 23 + y, X + 5, 21 + y, '#fff8e8'); d.rect(X + 5, 20 + y, 1, 1, '#ff6020')
    return d.rand()
def accordeon(f): # balg open en dicht
    w = [0, 2, 4, 2][f]; d = Doek(22, 13); a = 11 - 6 - w // 2; b = 11 + 3 + w // 2 - 1; d.rect(a, 1, b - a + 4, 10, RAND); [(d.rect(x, 2, 1, 8, '#f8e8c8'), d.rect(x + 1, 3, 1, 8, '#7c1830')) for x in range(a + 4, b, 2)]
    for x in (a, b): d.rect(x, 1, 4, 10, ROOD[2]); d.rect(x, 1, 1, 10, ROOD[4]); d.rect(x, 1, 4, 1, GOUD[5]); d.rect(x, 10, 4, 1, GOUD[3])
    [d.rect(b + 2, y, 2, 1, '#fffaf0') for y in (3, 5, 7)]; [d.rect(a + 1, y, 1, 1, '#ffffff') for y in (3, 5, 7)]; d.rect(a - 1, 5, 2, 3, HUID[4]); d.rect(b + 3, 5, 2, 3, HUID[4]); return d.rand()
def opkruk(q): d = Doek(26, 40); d.op(kruk(), 6, 24); d.op(q, 0, 0); d.rect(9, 30, 3, 2, '#5c3828'); d.rect(14, 30, 3, 2, '#5c3828'); return d
for n, c in VOLK.items():
    for k, o in dict(idle={}, blink=dict(oog='dicht'), talk=dict(mond=1), wave=dict(arm='op', mond=1), drink=dict(arm='drink', oog='dicht')).items(): q = gast(c, **o); D[f'{n}_{k}'] = opkruk(q) if c.get('zit') else q
    if c.get('loopt'):
        for w, a in (('voor', 'v'), ('zij', 'z'), ('achter', 'a')):
            for s in (0, 1, 2): D[f'{n}_{a}{s}'] = gast(c, kijk=w, stap=s)
for f in range(4): D[f'acc{f}'] = accordeon(f)
