"""Fusion Court textures. Keeps the ORIGINAL look (light wood floor, black lines, white text)
and only swaps (a) names/logos for Fusion Court ones and (b) the red areas for the brand teal.
Usage: python3 tools/make_textures.py <logo.webp|png> <out_dir>"""
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps
from scipy.ndimage import uniform_filter1d

logo_src, out = sys.argv[1], sys.argv[2]
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'
TEAL = (0, 122, 130); WHITE = (255, 255, 255); BLACK = (18, 18, 18); ORANGE = (236, 138, 28)
WOOD = (178, 122, 66)                       # royal / golden oak
random.seed(3); np.random.seed(3)

lg = Image.open(logo_src).convert('RGBA'); lg = lg.crop(lg.split()[3].getbbox())
side = max(lg.size); sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(lg, ((side - lg.width) // 2, (side - lg.height) // 2))
sq.resize((512, 512), Image.LANCZOS).save(f'{out}/logo.png'); sq.resize((512, 512), Image.LANCZOS).save(f'{out}/logo.webp', quality=90)
sq.resize((64, 64), Image.LANCZOS).save(f'{out}/favicon.png')
white_logo = Image.new('RGBA', sq.size, WHITE + (0,)); white_logo.putalpha(sq.split()[3])   # white silhouette for dark/teal backgrounds

def paste(img, logo, cx, cy, w, h=None):
    l = logo.resize((w, h or w), Image.LANCZOS); img.alpha_composite(l, (cx - l.width // 2, cy - l.height // 2))

# ---------------- court (drawn in VIEW space: top-down, +x right, -z up; mirrored at the end for the mesh UVs)
S = 4; W, H = 1024 * S, 512 * S
def P(x, y): return (x * S, y * S)
plank = 7 * S
base = np.zeros((H, W, 3), np.float32); base[:] = WOOD
rows = np.arange(H) // plank
tone = (np.random.rand(rows.max() + 1) - .5) * 12
grain = uniform_filter1d(np.random.randn(H, W // 2).astype(np.float32), 25, axis=1).repeat(2, axis=1) * 5
base += tone[rows][:, None, None] + grain[:, :, None]
for r in range(rows.max() + 1):
    base[r * plank:r * plank + 2] *= .86
    x = random.randint(0, W // 2)
    while x < W: base[r * plank:(r + 1) * plank, x:x + 2] *= .9; x += random.randint(W // 6, W // 3)
img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).convert('RGBA')
mask = Image.new('L', (W, H), 255); ImageDraw.Draw(mask).rectangle([*P(97, 48), *P(928, 462)], fill=0)
img.paste(Image.new('RGBA', (W, H), TEAL + (255,)), (0, 0), mask)          # out-of-bounds area (was red)
d = ImageDraw.Draw(img, 'RGBA'); LW = 3 * S // 2 + 6; LC = BLACK + (255,)
d.rectangle([*P(97, 48), *P(928, 462)], outline=LC, width=LW)
def half(mx):
    X = lambda x: mx(x); flip = mx(0) != 0
    a, b = sorted([X(97), X(267)]); d.rectangle([a * S, 187 * S, b * S, 323 * S], fill=TEAL + (255,), outline=LC, width=LW)   # paint (was red)
    def arc(cx, cy, r, a0, a1):
        bb = [(X(cx) - r) * S, (cy - r) * S, (X(cx) + r) * S, (cy + r) * S]
        if flip: a0, a1 = 180 - a1, 180 - a0
        d.arc(bb, a0, a1, fill=LC, width=LW)
    arc(143, 255, 40, -90, 90); arc(267, 255, 52, -90, 90)
    for k in range(0, 180, 24): arc(267, 255, 52, 90 + k, 90 + k + 12)
    a3 = math.degrees(math.atan2(70 - 255, 246 - 143)); arc(143, 255, 212, a3, -a3)
    for y in (70, 440): d.line([X(97) * S, y * S, X(246) * S, y * S], fill=LC, width=LW)
    for x in (160, 172, 195, 222):
        for y0, y1 in ((187, 178), (323, 332)): d.line([X(x) * S, y0 * S, X(x) * S, y1 * S], fill=LC, width=LW)
    cx, cy, r = X(143) * S, 255 * S, 7 * S; d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=ORANGE + (255,), width=LW)
    bx = X(112) * S; d.line([bx, 238 * S, bx, 272 * S], fill=LC, width=LW + 2)
half(lambda x: x); half(lambda x: 1025 - x)
d.line([*P(512.5, 48), *P(512.5, 462)], fill=LC, width=LW)
d.ellipse([512.5 * S - 58 * S, 255 * S - 58 * S, 512.5 * S + 58 * S, 255 * S + 58 * S], outline=LC, width=LW)
paste(img, sq, int(512.5 * S), 255 * S, 105 * S)                              # centre logo (replaces Rockets logo)
f = ImageFont.truetype(FONT, 44 * S)
def word(rot, cx):                                                            # replaces "HOUSTON ROCKETS" (white on teal)
    t = Image.new('RGBA', (int(f.getlength('FUSION COURT')) + 20, 60 * S), (0, 0, 0, 0))
    ImageDraw.Draw(t).text((10, 4 * S), 'FUSION COURT', font=f, fill=WHITE + (255,))
    t = t.rotate(rot, expand=True); img.alpha_composite(t, (int(cx * S - t.width / 2), int(255 * S - t.height / 2)))
word(90, 49); word(-90, 976)
court = img.resize((2048, 1024), Image.LANCZOS)
ImageOps.mirror(court).convert('RGB').save(f'{out}/court.png', optimize=True)
court.convert('RGB').save(f'{out}/court_viewspace_preview.png')

# ---------------- small textures (same layout as the originals: white NBA pad, red Adidas square, black LED strip)
t1 = Image.new('RGBA', (512, 512), (255, 255, 255, 255)); paste(t1, sq, 256, 256, 400); t1.convert('RGB').save(f'{out}/hoop_pad.png', optimize=True)
t2 = Image.new('RGBA', (512, 512), TEAL + (255,)); paste(t2, white_logo, 256, 256, 400); t2.convert('RGB').save(f'{out}/table_panel.png', optimize=True)
t3 = Image.new('RGBA', (4096, 256), (0, 0, 0, 255)); dd = ImageDraw.Draw(t3)
for x in (1300, 2792): dd.rectangle([x - 5, 0, x + 5, 256], fill=WHITE + (255,))
STRETCH = 1.5                                      # strip UVs are stretched vertically on the mesh -> pre-widen
fs = ImageFont.truetype(FONT, 120)
txt = Image.new('RGBA', (int(fs.getlength('FUSION COURT')) + 20, 170), (0, 0, 0, 0))
ImageDraw.Draw(txt).text((10, 6), 'FUSION COURT', font=fs, fill=WHITE + (255,))
txt = ImageOps.flip(txt); txt = txt.resize((int(txt.width * STRETCH), txt.height), Image.LANCZOS)   # mesh maps V upside-down
for cx in (650, 3444): paste(t3, white_logo, cx, 128, int(200 * STRETCH), 200)
t3.alpha_composite(txt, (2046 - txt.width // 2, 128 - txt.height // 2))
t3.convert('RGB').save(f'{out}/led_strip.png', optimize=True)
print('textures done')
