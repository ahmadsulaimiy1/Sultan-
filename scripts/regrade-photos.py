"""Usage: python3 scripts/regrade-photos.py . assets/images/graded [stem ...]
   Needs: pip install pillow numpy opencv-python-headless
"""
"""Gentle, face-friendly regrade of the site's photographs.

Replaces the earlier grading (grey-world balance, auto-contrast, heavy clarity),
which left faces gritty, cold and aged. This pass:
  - starts from the largest available original;
  - removes WhatsApp/JPEG compression noise with a light edge-preserving denoise;
  - corrects a colour cast only when it is strong, and only partly, keeping warmth;
  - lifts shadows softly and adds a gentle midtone curve (no clipping);
  - adds a little vibrance that spares skin tones;
  - sharpens lightly after resizing; exports WEBP q90.
"""
import sys, os, glob
import numpy as np, cv2
from PIL import Image, ImageOps

REPO = sys.argv[1]  # repository root
OUT = sys.argv[2]
PHOTOS = os.environ.get('PHOTOS_DIR', '../shroyalschools')  # clone of the photo repository
UPGRADE = {  # site stem -> larger original in the photo repository
    'graduation-stole': '20241127_175541.jpg', 'qur-an-competition-award': '20260221_171114.jpg',
    'campus-building': 'IMG-20260418-WA0018.jpg', 'campus-frontage': 'IMG-20260418-WA0018.jpg',
    'boarding-dining': 'IMG-20260418-WA0020.jpg', 'home-economics': 'IMG-20260418-WA0020.jpg',
    'games-recreation': 'IMG-20260418-WA0022.jpg', 'sport-and-games': 'IMG-20260418-WA0022.jpg',
    'basic-technology-workshop-1': 'IMG-20260418-WA0026.jpg', 'workshop-technology': 'IMG-20260418-WA0026.jpg',
    'biology-laboratory': 'IMG-20260418-WA0042.jpg', 'lab-biology': 'IMG-20260418-WA0042.jpg',
    'campus-gate': 'IMG-20260418-WA0044.jpg', 'classroom-in-session': 'IMG-20260513-WA0015.jpg',
    'islamiyyah-pupils': 'IMG-20260520-WA0017.jpg', 'chemistry-laboratory': 'IMG-20260719-WA0001.jpg',
    'lab-chemistry': 'IMG-20260719-WA0001.jpg',
    'spelling-competition-2': 'IMG-20260719-WA0002.jpg', 'spelling-medallists': 'IMG-20260719-WA0002.jpg',
    'spelling-competition': 'IMG-20260719-WA0003.jpg', 'competition-medallists': 'IMG-20260719-WA0003.jpg',
    'lab-physics': 'IMG-20260719-WA0004.jpg',
}


def source(stem):
    cands = glob.glob(f'{REPO}/assets/images/campus/{stem}.jpg') + glob.glob(f'{REPO}/assets/images/gallery/{stem}.jpg')
    if stem in UPGRADE:
        cands.append(f'{PHOTOS}/{UPGRADE[stem]}')
    best = None
    for c in cands:
        im = ImageOps.exif_transpose(Image.open(c)).convert('RGB')
        if best is None or im.width * im.height > best[1].width * best[1].height:
            best = (c, im)
    return best


def regrade(im):
    a = np.asarray(im).astype(np.float32) / 255.0
    bgr = cv2.cvtColor((a * 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
    # 1. compression-noise clean-up: light non-local means, then blend back for texture
    den = cv2.fastNlMeansDenoisingColored(bgr, None, 3, 3, 5, 15)
    bgr = cv2.addWeighted(den, 0.75, bgr, 0.25, 0)
    a = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0

    # 2. partial cast correction, only for strong casts; keep a little warmth
    m = a.reshape(-1, 3).mean(0)
    g = m.mean()
    gains = g / np.maximum(m, 1e-3)
    gains = gains * np.array([1.015, 1.0, 0.985])  # aim slightly warm, never cold
    cast = np.abs(gains - 1).max()
    strength = 0.0 if cast < 0.06 else min(0.35, (cast - 0.06) * 2.5)
    a = a * (1 + (gains - 1) * strength)

    # 3. levels from robust percentiles, without clipping detail
    lo = np.percentile(a, 0.3); hi = np.percentile(a, 99.7)
    lo = min(lo, 0.04); hi = max(hi, 0.94)
    a = np.clip((a - lo) / (hi - lo), 0, 1)

    # 4. tone: soft shadow lift on luminance + gentle midtone S-curve
    L = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    Lt = L + 0.08 * L * (1 - L) ** 2 * 2.2          # lift shadows / lower mids
    Lt = Lt + 0.11 * np.sin(np.pi * (Lt - 0.5)) * (Lt * (1 - Lt)) * 2  # mild contrast
    ratio = (np.clip(Lt, 0, 1) + 1e-4) / (L + 1e-4)
    a = np.clip(a * ratio[..., None], 0, 1)

    # 5. vibrance that spares skin hues
    hsv = cv2.cvtColor((a * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    h, s = hsv[..., 0], hsv[..., 1] / 255.0
    skin = ((h >= 3) & (h <= 25)).astype(np.float32)
    boost = 0.18 * (1 - s) * (1 - 0.7 * skin)
    hsv[..., 1] = np.clip(s * (1 + boost), 0, 1) * 255
    rgb = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
    return Image.fromarray(rgb)


def sharpen(im, amount):
    a = np.asarray(im).astype(np.float32)
    blur = cv2.GaussianBlur(a, (0, 0), 0.9)
    d = a - blur
    d[np.abs(d) < 2.5] = 0  # threshold: leave smooth skin alone
    return Image.fromarray(np.clip(a + amount * d, 0, 255).astype(np.uint8))


def save(im, path, width):
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im = sharpen(im, 0.35)
    im.save(path, 'WEBP', quality=90, method=6)
    return im.size


stems = sorted({os.path.basename(f).rsplit('-', 1)[0] for f in glob.glob(f'{REPO}/assets/images/graded/*-lg.webp')})
only = sys.argv[3:]
for stem in stems:
    if only and stem not in only:
        continue
    s = source(stem)
    if not s:
        print('skip', stem); continue
    src, im = s
    g = regrade(im)
    old_lg = Image.open(f'{REPO}/assets/images/graded/{stem}-lg.webp').size
    lg_w = min(1600, g.width)
    a = save(g, f'{OUT}/{stem}-lg.webp', lg_w)
    b = save(g, f'{OUT}/{stem}-800.webp', 800)
    print(stem, os.path.basename(src), im.size, 'lg', old_lg, '->', a, '800', b)
