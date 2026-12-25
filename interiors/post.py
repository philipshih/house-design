"""Develop a linear render: exposure, white balance, filmic curve, slight bloom and vignette."""
import sys, json, numpy as np
from PIL import Image, ImageFilter
def blur(a, r):
    h, w, _ = a.shape; f = max(1, int(r // 3)); s = (max(8, w // f), max(8, h // f)); out = np.zeros_like(a)
    for k in range(3):
        im = Image.fromarray(a[..., k].astype(np.float32), 'F').resize(s, Image.BOX); q = np.asarray(im); t = np.arange(-9, 10); g = np.exp(-(t / 3.0) ** 2 / 2); g /= g.sum(); p = np.pad(q, 9, mode='edge')
        p = np.apply_along_axis(lambda m: np.convolve(m, g, 'valid'), 0, p); p = np.apply_along_axis(lambda m: np.convolve(m, g, 'valid'), 1, p); out[..., k] = np.asarray(Image.fromarray(p.astype(np.float32), 'F').resize((w, h), Image.BICUBIC))
    return out
IN = np.array([[.842479, .0784336, .0792237], [.0423283, .878469, .0791661], [.0423757, .0784336, .879142]]); OUT = np.linalg.inv(IN)
def curve(x):
    lo, hi = -10.2, 5.6; v = np.clip((np.log2(np.maximum(x, 1e-7) / .18) - lo) / (hi - lo), 0, 1); p = 10.2 / 15.8
    # contrast sigmoid through middle grey, tuned for a clean architectural print
    y0 = .5; k = 2.9; a = np.where(v > p, 1.75, 2.2); t = v - p; s = np.where(v > p, (1 - y0), y0); m = k * t / s; r = y0 + s * m / (1 + np.abs(m) ** a) ** (1 / a); e = np.where(v > p, (1 - p) , p); mm = k * e / s; n = mm / (1 + mm ** a) ** (1 / a); return np.clip(y0 + (r - y0) / n, 0, 1)
LW = np.array([.2126, .7152, .0722])
def lumi(a): return a[..., 0] * LW[0] + a[..., 1] * LW[1] + a[..., 2] * LW[2]
def mat(a, M): return np.stack([a[..., 0] * M[d, 0] + a[..., 1] * M[d, 1] + a[..., 2] * M[d, 2] for d in range(3)], -1)
def develop(pre, name, out, ev=None):
    w, h = map(int, open(pre + name + '.size').read().split()); a = np.fromfile(pre + name + '.rgb', np.float32).reshape(h, w, 3).astype(np.float64); m = json.load(open(sys.argv[1] + '/scene.json'))['cams'][name]['meta']
    lum = lumi(a); c = lum[h // 8: -h // 8, w // 10: -w // 10]; key = np.exp(np.mean(np.log(np.minimum(c, np.percentile(c, 92)) + 1e-5))); g = .245 / key * 2 ** m['ev']; q = np.minimum(c, np.percentile(c, 92)); mk = (c > np.percentile(c, 45)) & (c < np.percentile(c, 90)); av = a[h // 8: -h // 8, w // 10: -w // 10][mk].mean(0); auto = (av[1] / av) ** .64; wb = auto * np.array([1 + .03 - .11 * m['wb'], 1, .985 + .16 * m['wb']]); wb = wb / lumi(wb); a = a * g * wb
    b = np.minimum(a, 14); hl = np.maximum(b - 1.6, 0); a = a + blur(hl, w * .006) * .10 + blur(hl, w * .028) * .045
    y, x = np.mgrid[0:h, 0:w]; r = ((x / w - .5) ** 2 + ((y / h - .5) * h / w) ** 2) / .36; a *= (1 - .17 * r ** 1.5)[..., None]
    v = mat(curve(np.clip(mat(a, IN), 0, None)), OUT); v = np.clip(v, 0, 1); L = lumi(v)[..., None]; v = np.clip(L + (v - L) * 1.05, 0, 1); R_, G_, B_ = v[..., 0], v[..., 1], v[..., 2]; yw = np.clip(1.25 - (R_ - G_) / (.36 * (R_ - B_) + 1e-3), 0, 1) * (R_ >= G_) * (G_ > B_); v[..., 2] = B_ + .2 * yw * (G_ - B_); v[..., 1] = G_ - .05 * yw * (G_ - B_); im = Image.fromarray((v * 255 + .5 * np.random.default_rng(1).random(v.shape)).clip(0, 255).astype(np.uint8)); im = im.filter(ImageFilter.UnsharpMask(1.1, 45, 1)); im.save(out, quality=93, subsampling=0); print(name, im.size, 'gain %.2f' % g)
if __name__ == '__main__':
    for n in sys.argv[3].split(','): develop(sys.argv[2], n, sys.argv[2] + n + ('.png' if len(sys.argv) > 4 else '.jpg'))
