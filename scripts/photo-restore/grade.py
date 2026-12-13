"""Cinematic, natural grade applied to restored masters.

Three looks: 'ext' (buildings/grounds), 'int' (rooms), 'ppl' (ceremonies/people).
"""
import numpy as np, cv2
from PIL import Image

LOOK = {
    'ext': dict(warm=1.02, mid=0.57, depth=0.24, vig=0.00, vib=0.20, whites=0.0),
    'int': dict(warm=1.012, mid=0.65, depth=0.20, vig=0.03, vib=0.16, whites=0.30),
    'ppl': dict(warm=1.03, mid=0.58, depth=0.18, vig=0.04, vib=0.14, whites=0.20),
}
WREC = np.array([0.2126, 0.7152, 0.0722], np.float32)


def lum(a):
    return a @ WREC


def grade(master, source, look):
    P = LOOK[look]
    m = np.asarray(master.convert('RGB'), np.float32) / 255
    H, W = m.shape[:2]
    # keep a little genuine texture from the real photograph (no plastic look)
    s = np.asarray(source.convert('RGB').resize((W, H), Image.LANCZOS), np.float32) / 255
    a = 0.85 * m + 0.15 * s

    # white balance: partial, aiming slightly warm for people and exteriors
    lo = a.reshape(-1, 3)
    L = lum(lo)
    sel = (L > np.percentile(L, 20)) & (L < np.percentile(L, 97))
    mean = lo[sel].mean(0)
    gains = mean.mean() / np.maximum(mean, 1e-3)
    cast = np.abs(gains - 1).max()
    k = 0.0 if cast < 0.05 else min(0.45, (cast - 0.05) * 3)
    gains = 1 + (gains - 1) * k
    gains = gains * np.array([P['warm'], 1.0, 2 - P['warm']], np.float32)
    a = np.clip(a * gains, 0, None)

    # exposure: bring the midtones toward the look's target, gently and bounded
    L = lum(a)
    med = float(np.median(L))
    g = np.log(P['mid']) / np.log(max(med, 1e-3))
    g = np.clip(g, 0.80, 1.0) if med < P['mid'] else (np.clip(g, 1.0, 1.08) if med > 0.70 else 1.0)
    Lg = np.power(np.clip(L, 1e-5, None), g)
    a = a * (Lg / np.maximum(L, 1e-5))[..., None]

    # filmic tone: black point, soft shoulder so highlights roll off instead of clipping
    L = lum(a)
    bp = 0.5 * min(np.percentile(L, 0.4), 0.04)
    a = np.clip((a - bp) / (1 - bp), 0, None)
    L = lum(a)
    sh = 0.86
    Lt = np.where(L < sh, L, sh + (1 - sh) * np.tanh((L - sh) / (1 - sh)))
    # open the shadows, then a gentle S in the mids
    Lt = Lt + 0.07 * Lt * (1 - Lt) ** 2 * 2.2
    Lt = Lt + 0.05 * np.sin(np.pi * Lt) * (Lt - 0.5) * 2 * (Lt < 1)
    a = a * (np.clip(Lt, 0, 1) / np.maximum(L, 1e-5))[..., None]
    a = np.clip(a, 0, 1)

    # depth: broad local contrast (large radius, never gritty)
    L = lum(a)
    r = max(H, W) / 60
    base = cv2.GaussianBlur(L, (0, 0), r)
    detail = L - base
    Ld = np.clip(L + P['depth'] * detail, 0, 1)
    a = np.clip(a * ((Ld + 1e-4) / (L + 1e-4))[..., None], 0, 1)

    # clean whites: pull the yellow out of near-white, low-saturation surfaces (walls, garments)
    if P['whites']:
        mx, mn = a.max(2), a.min(2)
        sat = (mx - mn) / np.maximum(mx, 1e-4)
        w = np.clip((mx - 0.62) / 0.25, 0, 1) * np.clip((0.22 - sat) / 0.22, 0, 1) * P['whites']
        neutral = lum(a)[..., None].repeat(3, 2)
        a = a * (1 - w[..., None]) + (0.6 * neutral + 0.4 * a) * w[..., None]

    # luminous skin: lift dark-to-mid skin tones a little, so faces read clearly
    mx, mn = a.max(2), a.min(2)
    sat_ = (mx - mn) / np.maximum(mx, 1e-4)
    hh = cv2.cvtColor((a * 255 + 0.5).astype(np.uint8), cv2.COLOR_RGB2HSV_FULL)[..., 0].astype(np.float32) * 360 / 256
    skinw = np.clip(1 - np.abs(hh - 24) / 22, 0, 1) * np.clip((sat_ - 0.12) / 0.15, 0, 1) * np.clip((0.85 - sat_) / 0.2, 0, 1)
    skinw = cv2.GaussianBlur(skinw, (0, 0), max(H, W) / 400)
    L = lum(a)
    lift = 0.07 * skinw * np.clip(1 - L / 0.6, 0, 1) * np.clip(L / 0.06, 0, 1)
    a = np.clip(a * ((L + lift + 1e-4) / (L + 1e-4))[..., None], 0, 1)

    # vibrance, sparing skin
    u8 = (a * 255 + 0.5).astype(np.uint8)
    hsv = cv2.cvtColor(u8, cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    h, sat = hsv[..., 0] * 360 / 256, hsv[..., 1] / 255
    skin = np.clip(1 - np.abs(h - 22) / 18, 0, 1)
    boost = P['vib'] * (1 - sat) * (1 - 0.75 * skin)
    hsv[..., 1] = np.clip(sat * (1 + boost), 0, 1) * 255
    a = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB_FULL).astype(np.float32) / 255

    # subtle vignette for a lens-like frame
    if P['vig']:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / np.sqrt(2)
        a = a * (1 - P['vig'] * np.clip((d - 0.45) / 0.55, 0, 1) ** 2)[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def finish(im, width, sharpen=0.30, grain=0.8, seed=7):
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    a = np.asarray(im, np.float32)
    blur = cv2.GaussianBlur(a, (0, 0), 0.8)
    d = a - blur
    d[np.abs(d) < 2.0] = 0
    a = a + sharpen * d
    if grain:
        rng = np.random.default_rng(seed)
        n = cv2.GaussianBlur(rng.normal(0, grain, a.shape[:2]).astype(np.float32), (0, 0), 0.6)
        a = a + n[..., None]
    return Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8))
