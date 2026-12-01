"""Prepare banner assets from sprites exported out of the SecureBala game.
Usage: python3 -I prep_assets.py <dumped_assets_dir> <shots_dir> <out_assets_dir>
"""
import sys, shutil
from PIL import Image

src, shots, out = sys.argv[1:4]

def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

# Park background (game bg #2) recoloured into four cobalt shades; sky becomes transparent
# so the park rises straight out of the flat #3047A8 banner background.
SHADES = [hexrgb(c) for c in ('#1C2A74', '#25378D', '#4560C2', '#5D79D8')]
im = Image.open(f'{src}/bg2.png').convert('RGBA')
px = im.load()
PAVE_Y = 108                                              # paving starts here in the 360x160 source
sign = [(x, y) for y in range(PAVE_Y, im.height) for x in range(im.width) if px[x, y][:3] == (46, 139, 62)]
sx0, sx1 = min(x for x, _ in sign), max(x for x, _ in sign)
sy0, sy1 = min(y for _, y in sign), max(y for _, y in sign)
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = px[x, y]
        if y >= PAVE_Y:                                   # flat paving; festival sign as a plain dark plate
            i = 1 if (sx0 <= x <= sx1 and sy0 <= y <= sy1) else 2
            px[x, y] = SHADES[i] + (255,); continue
        if b - r >= 20 and r > 150 and g > 195:          # sky gradient, incl. gaps in the colonnade
            px[x, y] = (0, 0, 0, 0); continue
        if max(r, g, b) - min(r, g, b) > 70 and not (g > r and g > b):   # flags on columns -> column tone
            px[x, y] = SHADES[3] + (255,); continue
        L = 0.299 * r + 0.587 * g + 0.114 * b
        i = 0 if L < 85 else 1 if L < 150 else 2 if L < 215 else 3
        px[x, y] = SHADES[i] + (255,)
im.save(f'{out}/park_cobalt.png')
# Same park with the arch moved off-centre (source x 180 -> 90) so it does not sit behind the
# centred hero. Columns repeat every 22 px (at 18 + 22k); past the last regular column the
# colonnade is continued by repeating the bay 106..128. Paving rows stay flat.
shift = Image.new('RGBA', im.size)
sp, dp = im.load(), shift.load()
for x in range(im.width):
    s0 = 90 + x
    for y in range(im.height):
        if y >= PAVE_Y:
            dp[x, y] = sp[5, y]                           # plain paving, no sign plate
        elif s0 < 326:
            dp[x, y] = sp[s0, y]
        else:
            dp[x, y] = sp[106 + (s0 - 106) % 22, y]
shift.save(f'{out}/park_cobalt_shift.png')

# Characters, untouched (native 28x40 game sprites).
for n in ('hero0', 'mom', 'stranger'):
    shutil.copy(f'{src}/{n}.png', f'{out}/{n}.png')
shutil.copy(f'{src}/logo_glyph.png', f'{out}/logo_glyph.png')

# Faceless silhouette of the game's stranger sprite: same outline, one flat colour.
st = Image.open(f'{src}/stranger.png').convert('RGBA')
sil = Image.new('RGBA', st.size, (0, 0, 0, 0))
c = hexrgb('#141B52')
sp, dp = st.load(), sil.load()
for y in range(st.height):
    for x in range(st.width):
        if sp[x, y][3]:
            dp[x, y] = c + (255,)
sil.save(f'{out}/stranger_silhouette.png')

# Real game screens (rendered at 3x): crop off title bar and hint bar (game y 26..296, x 24..546).
for lang in ('ru', 'kk'):
    s = Image.open(f'{shots}/quiz_{lang}.png')
    s.crop((24 * 3, 26 * 3, 546 * 3, 296 * 3)).save(f'{out}/quiz_{lang}.png')
    t = Image.open(f'{shots}/stars_{lang}.png')       # "level complete" toast: x W/2-110..+110, y 222..266
    t.crop(((280 - 110) * 3, 222 * 3, (280 + 110) * 3, 266 * 3)).save(f'{out}/stars_{lang}.png')
print('ok')
