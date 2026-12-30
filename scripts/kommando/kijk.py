import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from klei import *
def kijk(D, uit='/home/user/w/k.png', z=3, breed=1500, bg=(96, 120, 140)):
    x = y = r = 0; ims = []
    for n, (A, ax, ay) in D.items():
        ys, xs = np.nonzero(A[..., 3]); q = plaat(A[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); q = q.resize((q.width * z, q.height * z), 0)
        if x + q.width > breed: x = 0; y += r + 6; r = 0
        ims.append((q, x, y)); x += q.width + 6; r = max(r, q.height)
    c = Image.new('RGB', (breed, y + r), bg); [c.paste(q, (a, b), q) for q, a, b in ims]; c.save(uit); print(c.size)
if __name__ == '__main__':
    import importlib; F = importlib.import_module("meer" if sys.argv[1] in ("dorp", "voertuigen", "bazen", "effecten") else "figuren")
    D = getattr(F, sys.argv[1])(); f = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    kijk({n: d for n, d in D.items() if not f or any(q in n for q in f)}, z=int(sys.argv[3]) if len(sys.argv) > 3 else 3)
