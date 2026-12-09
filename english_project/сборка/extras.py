import sys, numpy as np
from PIL import Image, ImageFilter, ImageOps
A, CUT = sys.argv[1], sys.argv[2]
def hx(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)], np.float32)
NOIR, FLOAT, ADV, ART, ROYAL, OASIS = map(hx, ['1A050D','B1CACF','6EA2BC','938A7B','3E3743','296E92'])
# painted cyanotype block: the dark brushed rectangle from texture 11, with its own ragged edge as alpha
im = Image.open(f'{A}/11-texture-cyanotype-dark.jpg').convert('L')
im = im.resize((im.width*4, im.height*4), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.5))
L = np.asarray(im, np.float32)/255
a = np.clip((0.82 - L)/0.25, 0, 1)                        # paper is light, paint is dark
t = np.clip((L - L[a > 0.9].min())/(np.percentile(L[a > 0.9], 99.5) - L[a > 0.9].min() + 1e-6), 0, 1)
rgb = (NOIR*0.7 + OASIS*0.3)*(1-t[..., None]) + (NOIR*0.25 + OASIS*0.75)*t[..., None]
rgb += np.random.default_rng(3).normal(0, 5, L.shape)[..., None]
for rot, name in ((0, 'paint_block'), (90, 'paint_block_wide')):
    out = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a*255]).astype(np.uint8), 'RGBA')
    if rot: out = out.rotate(rot, expand=True)
    out.save(f'{CUT}/{name}.png'); print(name, out.size)
# chat bubbles recoloured: light bubble (Floating Blue) and a mirrored Blue Oasis bubble
b = np.asarray(Image.open(f'{CUT}/chat_single.png'), np.float32)
al = b[..., 3]
for col, name, mirror in ((FLOAT, 'bubble_light', False), (OASIS, 'bubble_oasis', True)):
    arr = np.dstack([np.ones(al.shape+(3,))*col, al]).astype(np.uint8)
    o = Image.fromarray(arr, 'RGBA')
    if mirror: o = ImageOps.mirror(o)
    o.save(f'{CUT}/{name}.png'); print(name, o.size)
