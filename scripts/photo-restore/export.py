import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from grade import grade, finish
from PIL import Image, ImageOps

REPO = os.environ.get('REPO', '../..')
OUT = 'final'
os.makedirs(OUT, exist_ok=True)
src = json.load(open('sources.json'))
EXT = {'campus-aerial', 'campus-building', 'campus-gate', 'campus-hero'}
INT = {'basic-school-classroom', 'basic-school-classroom-2', 'basic-technology-workshop-1', 'basic-technology-workshop-2',
       'basic-technology-workshop-3', 'biology-laboratory', 'boarding-dining', 'chemistry-laboratory', 'home-economics',
       'ict-computer-laboratory', 'islamic-prayer-hall', 'lab-chemistry', 'lab-physics', 'lab-biology', 'sick-bay',
       'workshop-technology', 'sport-and-games', 'games-recreation', 'lattice-arch'}
GRAPHIC = {'qur-an-competition-award'}
LEAD = {'founder-ceo': (20, 60, 580), 'imam-ahmad-sulaimiy': (0, 170, 900), 'shaykh-abubakr-solah': (245, 600, 500)}


def look(s):
    return 'ext' if s in EXT else 'int' if s in INT else 'ppl'


def cap(im, long_side, min_w=None):
    """resize so the long side is at most long_side (and width at most long_side for landscapes)"""
    w, h = im.size
    f = min(1.0, long_side / max(w, h))
    return round(w * f)


only = sys.argv[1:]
widths = {}
for f in sorted(os.listdir('sr')):
    s = f[:-4]
    if only and s not in only:
        continue
    M = Image.open('sr/' + f).convert('RGB')
    S = ImageOps.exif_transpose(Image.open(src[s])).convert('RGB')
    if s in GRAPHIC:
        g = M
        kw = dict(sharpen=0.15, grain=0)
    else:
        g = grade(M, S, look(s))
        kw = {}
    sizes = {'xl': cap(g, 2400), 'lg': cap(g, 1600), '800': min(800, g.width)}
    for k, w in sizes.items():
        im = finish(g, w, **kw)
        im.save(f'{OUT}/{s}-{k}.webp', 'WEBP', quality=88 if k == 'xl' else 90, method=6)
    if s in LEAD:  # portrait thumbnail, same framing as before, sharper
        x, y, side = LEAD[s]
        fx = g.width / S.width
        t = g.crop((round(x * fx), round(y * fx), round((x + side) * fx), round((y + side) * fx)))
        finish(t, 360, sharpen=0.2).save(f'{OUT}/thumb-{s}.webp', 'WEBP', quality=90, method=6)
    widths[s] = {k: Image.open(f'{OUT}/{s}-{k}.webp').size for k in sizes}
    print(s, look(s), widths[s], flush=True)
old = json.load(open(f'{OUT}/widths.json')) if os.path.exists(f'{OUT}/widths.json') else {}
old.update(widths)
json.dump(old, open(f'{OUT}/widths.json', 'w'), indent=1)
