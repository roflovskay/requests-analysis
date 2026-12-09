# Cut assets out of their JPEG backgrounds and tint them into the jellyfish palette.
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
A, OUT = sys.argv[1], sys.argv[2]
def hx(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)], np.float32)
NOIR, FLOAT, ADV, ART, ROYAL, OASIS = map(hx, ['1A050D','B1CACF','6EA2BC','938A7B','3E3743','296E92'])
def load(n): return np.asarray(Image.open(f'{A}/{n}.jpg').convert('RGB')).astype(np.float32)
def save(rgb, a, name, crop=True):
    a = np.clip(a, 0, 1)
    if crop:
        ys, xs = np.where(a > 0.05); y0, y1, x0, x1 = ys.min(), ys.max()+1, xs.min(), xs.max()+1
        rgb, a = rgb[y0:y1, x0:x1], a[y0:y1, x0:x1]
    im = np.dstack([np.clip(rgb, 0, 255), a*255]).astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(f'{OUT}/{name}.png'); print(name, im.shape[1], im.shape[0])
def lum(rgb): return (rgb @ np.array([0.299, 0.587, 0.114]))/255
def stroke(n, name, color, gamma=1.0, thr=0.08):
    # dark marks on light paper -> coloured ink with alpha = darkness
    L = lum(load(n)); a = np.clip((1 - L - thr)/(0.85 - thr), 0, 1)**gamma
    save(np.ones(L.shape+(3,), np.float32)*color, a, name)
def flood(n, name, tol=38, tint=None, keep_holes=False, erode=1):
    rgb = load(n); h, w, _ = rgb.shape
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    # up to two background colours (plain or checkerboard)
    c1 = np.median(border, 0); d = np.linalg.norm(border - c1, axis=1)
    cols = [c1] + ([np.median(border[d > tol], 0)] if (d > tol).mean() > 0.15 else [])
    near = np.zeros((h, w), bool)
    for c in cols: near |= np.linalg.norm(rgb - c, axis=2) < tol
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fg = ~bg
    fg = ndimage.binary_fill_holes(fg) if not keep_holes else fg
    if erode: fg = ndimage.binary_erosion(fg, iterations=erode)
    lab2, n2 = ndimage.label(fg)
    if n2 > 1:
        sizes = ndimage.sum(fg, lab2, range(1, n2+1)); keep = [i+1 for i, v in enumerate(sizes) if v > 0.03*sizes.max()]
        fg = np.isin(lab2, keep)
    a = np.asarray(Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0)), np.float32)/255
    if tint is not None: rgb = duotone(rgb, *tint)
    save(rgb, a, name)
def duotone(rgb, dark, light):
    L = lum(rgb)[..., None]; return dark*(1-L) + light*L
PAPER_LIGHT = hx('F3F6F6')
# marks (Blue Oasis ink)
stroke('01-oval-pencil', 'oval_pencil', OASIS, 0.9)
stroke('02-oval-marker', 'oval_marker', OASIS, 0.8)
stroke('07-arrow-pencil-down', 'arrow_down', OASIS, 0.9)
stroke('08-arrow-pencil-curved', 'arrow_curved', OASIS, 0.9)
stroke('35-calendar-clock-sketch', 'sketch_calendar_clock', ROYAL, 0.9)
stroke('37-calendar-grid-sketch', 'sketch_calendar', ROYAL, 0.9)
# paper bits (natural)
flood('12-paper-torn-strip', 'torn_strip', 45)
flood('13-paper-torn-sheet', 'torn_sheet', 45)
flood('28-tape-white', 'tape_white', 40)
flood('29-tape-beige', 'tape_beige', 40)
flood('30-paper-lined', 'paper_lined', 40)
flood('33-note-gray-tape', 'note_gray_tape', 40)
flood('31-paper-grid-clip', 'paper_grid_clip', 30)
flood('26-binder-page', 'binder_page', 30)
flood('34-paper-black-clip', 'paper_black_clip', 30)
flood('04-clip-binder-silver', 'clip_binder', 30)
flood('05-pin-halftone', 'pin_halftone', 30)
flood('03-pin-silver', 'pin_silver', 18)
# objects, toned blue (cyanotype-like duotone: Noir -> light blue paper)
TONE = (NOIR*0.35 + OASIS*0.65, PAPER_LIGHT)
flood('38-clock-alarm-halftone', 'clock_halftone', 30, TONE)
flood('39-clock-alarm-bw', 'clock_bw', 30, TONE)
flood('40-laptop-halftone', 'laptop_halftone', 30, TONE)
flood('41-phone-hand-halftone', 'phone_hand', 30, TONE)
flood('42-phone-arm-halftone', 'phone_arm', 30, TONE)
flood('48-people-meeting-table', 'people_table', 25, TONE)
flood('50-people-woman-coffee', 'people_coffee', 25, TONE)
flood('45-people-woman-typewriter', 'people_typewriter', 25, TONE)
flood('21-chat-bubbles-black', 'chat_black', 40)
flood('22-chat-bubbles-gray', 'chat_gray', 30)
flood('25-chat-bubble-single', 'chat_single', 40)
