import sys, numpy as np
from PIL import Image
A, OUT = sys.argv[1], sys.argv[2]
def hx(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)], np.float32)
W, H = 3840, 2160
def fit(im, w, h):
    r = max(w/im.width, h/im.height); im = im.resize((int(im.width*r)+1, int(im.height*r)+1), Image.LANCZOS)
    x, y = (im.width-w)//2, (im.height-h)//2; return im.crop((x, y, x+w, y+h))
for theme, base in (('warm', hx('E8E4DE')), ('blue', hx('D6E3E6'))):
    for src, name, st, seed in (('15-paper-folded-half', 'paper_a', 0.55, 1), ('16-paper-folded-cross', 'paper_b', 0.5, 2), ('14-paper-crumpled', 'paper_c', 0.45, 3)):
        L = np.asarray(fit(Image.open(f'{A}/{src}.jpg').convert('L').rotate(90, expand=True), W, H), np.float32)/255
        a = base[None, None, :] + ((L - L.mean())*st)[..., None]*255
        a += np.random.default_rng(seed).normal(0, 3, (H, W))[..., None]
        Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{OUT}/{name}_{theme}.jpg', quality=92); print(name, theme)
