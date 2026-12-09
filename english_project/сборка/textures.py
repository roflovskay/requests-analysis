import sys, numpy as np
from PIL import Image, ImageFilter
A, OUT = sys.argv[1], sys.argv[2]
def hx(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)], np.float32)
NOIR, FLOAT, ADV, ART, ROYAL, OASIS = map(hx, ['1A050D','B1CACF','6EA2BC','938A7B','3E3743','296E92'])
W, H = 3840, 2160
def fit(im, w, h):
    r = max(w/im.width, h/im.height); im = im.resize((int(im.width*r)+1, int(im.height*r)+1), Image.LANCZOS)
    x, y = (im.width-w)//2, (im.height-h)//2; return im.crop((x, y, x+w, y+h))
def grain(a, s, seed): return a + np.random.default_rng(seed).normal(0, s, a.shape[:2])[..., None]
def save(a, name, w=W, h=H):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f'{OUT}/{name}.jpg', quality=92); print(name)
def paper(src, name, rot, base, strength, seed):
    im = Image.open(f'{A}/{src}.jpg').convert('L')
    if rot: im = im.rotate(rot, expand=True)
    L = np.asarray(fit(im, W, H), np.float32)/255
    L = (L - L.mean())*strength                       # keep only the folds / crumples, softly
    a = base[None, None, :] + L[..., None]*255
    save(grain(a, 3, seed), name)
PAPER = hx('F1F4F3')                                    # cool white, a whisper of Floating Blue
paper('15-paper-folded-half', 'paper_a', 90, PAPER, 0.55, 1)
paper('16-paper-folded-cross', 'paper_b', 90, PAPER, 0.5, 2)
paper('14-paper-crumpled', 'paper_c', 90, PAPER, 0.45, 3)
def duo(src, name, dark, light, w, h, gamma=1.0, seed=4, rot=0):
    im = Image.open(f'{A}/{src}.jpg').convert('L')
    if rot: im = im.rotate(rot, expand=True)
    L = (np.asarray(fit(im, w, h).filter(ImageFilter.GaussianBlur(1.2)), np.float32)/255)**gamma
    a = dark*(1-L[..., None]) + light*L[..., None]
    save(grain(a, 6, seed), name)
duo('11-texture-cyanotype-dark', 'cyan_dark', NOIR, OASIS*0.9 + FLOAT*0.1, W, H, 1.0, 5, 90)
duo('10-texture-cyanotype-frame', 'cyan_panel', NOIR*0.3 + OASIS*0.7, FLOAT*0.7 + hx('FFFFFF')*0.3, 1800, 2160, 1.1, 6)
duo('09-texture-blue-blur', 'blue_blur', NOIR*0.4 + OASIS*0.6, FLOAT, 1800, 2160, 1.0, 7)
