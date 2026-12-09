# Cyanotype "prints": a photo printed into the cyanotype paper texture (blue image, pale paper border, brushed edge).
import sys, numpy as np
from PIL import Image, ImageFilter, ImageOps
A, CUT = sys.argv[1], sys.argv[2]
def hx(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)], np.float32)
NOIR, FLOAT, ADV, OASIS = hx('1A050D'), hx('B1CACF'), hx('6EA2BC'), hx('296E92')
PAPER = hx('EEF2F2')
tex = Image.open(f'{A}/10-texture-cyanotype-frame.jpg').convert('L')
def fit(im, w, h):
    r = max(w/im.width, h/im.height); im = im.resize((int(im.width*r)+1, int(im.height*r)+1), Image.LANCZOS)
    x, y = (im.width-w)//2, (im.height-h)//2; return im.crop((x, y, x+w, y+h))
def make(src, name, w, h, crop=None, seed=1, gamma=1.0):
    ph = Image.open(f'{A}/{src}.jpg').convert('L')
    if crop: ph = ph.crop(crop)
    ph = ImageOps.autocontrast(ph, cutoff=1)
    border = int(min(w, h)*0.07)
    img = np.ones((h, w, 3), np.float32)*PAPER
    # paper texture under everything
    T = np.asarray(fit(tex, w, h).filter(ImageFilter.GaussianBlur(2)), np.float32)/255
    img *= (0.92 + 0.08*(T[..., None]/T.mean()))
    # the exposed area: photo luminance -> deep blue (shadows) .. light blue (highlights), with brush-ragged edge
    pw, ph_ = w-2*border, h-2*border
    P = np.asarray(fit(ph, pw, ph_), np.float32)/255
    P = P**gamma
    blue = (NOIR*0.75 + OASIS*0.25)*(1-P[..., None]) + (OASIS*0.55 + ADV*0.45)*P[..., None]
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:ph_, 0:pw]
    edge = np.minimum.reduce([xx, pw-1-xx, yy, ph_-1-yy]).astype(np.float32)
    jag = np.asarray(Image.fromarray((rng.random((ph_//6+1, pw//6+1))*255).astype(np.uint8)).resize((pw, ph_), Image.BICUBIC), np.float32)/255
    m = np.clip((edge - jag*border*0.35)/4, 0, 1)
    tex_in = np.asarray(fit(tex, pw, ph_), np.float32)/255
    blue = blue*(0.85 + 0.3*(tex_in[..., None] - tex_in.mean()))
    reg = img[border:border+ph_, border:border+pw]
    img[border:border+ph_, border:border+pw] = reg*(1-m[..., None]) + blue*m[..., None]
    img += rng.normal(0, 4, (h, w))[..., None]
    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
    out.save(f'{CUT}/{name}.png'); print(name, out.size)
make('48-people-meeting-table', 'print_meeting', 1500, 1150, seed=1)
make('45-people-woman-typewriter', 'print_typewriter', 1150, 1150, seed=2)
make('44-people-woman-chair', 'print_chair', 1300, 1000, seed=3)
make('49-people-photographer', 'print_photographer', 900, 1200, seed=4)
