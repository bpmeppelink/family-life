# Maakt van een grote render een scherp pixelplaatje: verkleinen, eigen palet per plaatje, rasterpatroon en een donkere rand.
import numpy as np
from PIL import Image
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
def pixel(im, ss, kleuren=28, rand=True, raster=.55, pal=None, sat=1.12, drempel=.5):
    a = np.asarray(im.convert('RGBA')).astype(float); h, w = a.shape[0] // ss, a.shape[1] // ss
    al = a[..., 3:] / 255; som = lambda q: q[:h * ss, :w * ss].reshape(h, ss, w, ss, -1).mean((1, 3)); A = som(al); c = som(a[..., :3] * al) / np.maximum(A, 1e-3); A = A[..., 0]; m = A > drempel
    g = c.mean(-1, keepdims=True); c = np.clip(g + (c - g) * sat, 0, 255); c = np.clip((c - 128) * 1.07 + 130, 0, 255)
    if pal is None:
        P = Image.fromarray(np.uint8(c[m][None])).quantize(kleuren, Image.Quantize.MEDIANCUT, kmeans=3); pal = np.array(P.getpalette()[:kleuren * 3], float).reshape(-1, 3)
    # hoe ver liggen kleuren uit elkaar? het raster schuift een halve stap op
    stap = np.sort(np.linalg.norm(pal[:, None] - pal[None], axis=-1), 1)[:, 1].mean(); d = np.tile(B, (h // 4 + 1, w // 4 + 1))[:h, :w, None] * stap * 1.6 * raster
    q = c + d; gew = np.array([.55, .75, .4]); i = np.argmin((((q[:, :, None] - pal[None, None]) * gew) ** 2).sum(-1), -1); out = np.zeros((h, w, 4), np.uint8); out[..., :3] = np.uint8(pal[i]); out[..., 3] = 255 * m; out[~m] = 0
    if rand:
        out = np.pad(out, ((1, 1), (1, 1), (0, 0))); m = out[..., 3] > 0; o = out.copy()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            s = np.roll(m, (dy, dx), (0, 1)) & ~m & (o[..., 3] == 0); src = np.roll(out, (dy, dx), (0, 1)); o[s, :3] = np.uint8(src[s, :3] * [.26, .2, .26] + [12, 6, 14]); o[s, 3] = 255
        out = o
    return Image.fromarray(out), pal
