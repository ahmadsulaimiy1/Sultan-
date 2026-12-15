"""Builds css/midnight.css, the Midnight (dark) edition.

The site's stylesheets were written for a light page. Rather than keep a
second hand-written copy of every rule in step with the first, this script
reads them and writes, for every rule that paints a light surface or dark
text, the same rule scoped to html[data-night] with its colours
moved into the Midnight palette:

  page           #070B16   deep midnight navy-black
  surfaces       navy, lifted a little for cards and panels
  text           warm ivory
  gold, crimson  unchanged (they are the house colours)
  photographs    never touched: only colours are rewritten, never images

It also repaints the old brown tones of the dark livery (css/liveries.css)
in navy. Run: python3 scripts/midnight/gen.py   (then npm run build)
"""
import colorsys, os, re, sys
import tinycss2

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SOURCES = ['liveries.css', 'islamic-pattern.css', 'running-light.css', 'lively-icons.css',
           'lively-photos.css', 'personalisation.css', 'announcements.css', 'atelier.css',
           'menu.css', 'regalia.css', 'i.css', 'site.css', 'elevate.css', 'prestige.css',
           'motion.css', 'masthead.css', 'armorial.css', 'kinetic.css', 'homefx.css',
           'listen.css', 'clock.css', 'chrome.css', 'portal.css', 'portal-chrome.css',
           'portal-masthead.css', 'portal-sx.css']
DARK = 'html[data-night]'
HUE = 224 / 360.0  # midnight navy

BG_PROPS = ('background', 'background-color', 'background-image', 'border', 'border-color',
            'border-top', 'border-bottom', 'border-left', 'border-right', 'border-top-color',
            'border-bottom-color', 'border-left-color', 'border-right-color', 'outline-color',
            'border-block-start', 'border-block-end', 'border-inline-start', 'border-inline-end',
            'border-block-start-color', 'border-block-end-color', '--surface', '--bg')
TEXT_PROPS = ('color', '-webkit-text-fill-color', 'fill', 'stroke', 'caret-color',
              'text-decoration-color', 'column-rule-color')

HEX = re.compile(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b')
RGB = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+%?)\s*)?\)')


def parse_hex(h):
    if len(h) in (3, 4):
        h = ''.join(c * 2 for c in h)
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
    return r, g, b, a


def lum(r, g, b):
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255


def fmt(r, g, b, a):
    r, g, b = (max(0, min(255, int(round(x)))) for x in (r, g, b))
    if a >= 0.999:
        return '#%02X%02X%02X' % (r, g, b)
    return 'rgba(%d,%d,%d,%s)' % (r, g, b, ('%.3f' % a).rstrip('0').rstrip('.'))


def navy(l, sat=0.42):
    r, g, b = colorsys.hls_to_rgb(HUE, l, sat)
    return r * 255, g * 255, b * 255


def map_surface(r, g, b, a):
    """A light surface becomes a navy one. Pure white maps to the card navy;
    the creams and ivories map a step lighter so layered panels stay layered."""
    L = lum(r, g, b)
    if L < 0.80:
        return None
    if a < 0.35:  # faint white highlights and gloss: keep as a soft light
        return fmt(255, 255, 255, a * 0.35)
    # Depth comes from lightness, as in any well-made dark interface: the page
    # is darkest, section bands sit a step above it, and anything that floats
    # (a card, panel, menu: a rule that casts a shadow) a clear step above that.
    t = min(1.0, (1.0 - L) / 0.20)          # 0 for white, 1 for the deepest cream
    if RAISED[0]:
        l = 0.128 + t * 0.030               # cards: #141D33 .. #182340
        sat = 0.36
    else:
        l = 0.074 + t * 0.026               # bands: #0C1220 .. #101830
        sat = 0.40
    rr, gg, bb = navy(l, sat)
    return fmt(rr, gg, bb, a)


RAISED = [False]


def casts_shadow(decls):
    for n, v, i in decls:
        if n == 'box-shadow' and v.strip() != 'none':
            if 'var(--' in v and re.search(r'lift|shadow|elev', v):
                return True
            for part in split_top(v):
                if 'inset' in part:
                    continue
                nums = re.findall(r'(-?[\d.]+)px', part)
                if len(nums) >= 3 and float(nums[2]) >= 6:
                    return True
    return False


def map_hair(r, g, b, a):
    """Light hairlines become quiet neutral ones; gold is kept for the borders
    that were drawn in gold on purpose."""
    L = lum(r, g, b)
    if L < 0.80:
        return None
    return fmt(255, 255, 255, round(0.085 * a, 3))


def map_text(r, g, b, a):
    L = lum(r, g, b)
    if L > 0.42:
        return None
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    # crimson text on a dark page: lift it to a readable rose-crimson
    if s > 0.45 and (h < 0.04 or h > 0.93):
        return fmt(232, 104, 122, a)
    # gold-brown text: lift to bright gold
    if s > 0.30 and 0.07 < h < 0.15:
        return fmt(226, 195, 119, a)
    # inks: ivory, the darkest ink the brightest
    t = min(1.0, L / 0.42)
    v = 238 - t * 52
    return fmt(v, v - 6, v - 20, a)


def map_brown(r, g, b, a):
    """Inside rules already written for the dark edition: the old brown and
    sepia tones become navy of the same depth."""
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if l < 0.40 and s > 0.08 and 0.0 < h < 0.16:
        rr, gg, bb = navy(max(0.05, l * 0.9), 0.42)
        return fmt(rr, gg, bb, a)
    return None


def is_metal(value):
    """A gradient with gold stops is metalwork or foil: it stays as it is."""
    golds = deep = 0
    for m in HEX.finditer(value):
        r, g, b, a = parse_hex(m.group(1))
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if 0.08 < h < 0.16 and s > 0.35 and 0.3 < l < 0.85:
            golds += 1
            if l < 0.6:
                deep += 1
    for m in RGB.finditer(value):
        r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if 0.08 < h < 0.16 and s > 0.35 and 0.3 < l < 0.85:
            golds += 1
            if l < 0.6:
                deep += 1
    return golds >= 2 and deep >= 1


def is_sheen(value):
    """A gradient whose stops are all white, some transparent: a gloss sweep."""
    cols = [(int(m.group(1)), int(m.group(2)), int(m.group(3)), m.group(4)) for m in RGB.finditer(value)]
    if len(cols) < 2 or HEX.search(value):
        return False
    if not all(min(r, g, b) >= 245 for r, g, b, a in cols):
        return False
    return any(a is not None and not a.endswith('%') and float(a) < 0.05 for r, g, b, a in cols)


def split_top(value):
    """Split a CSS value on top-level commas (layers, shadow parts)."""
    parts, depth, cur = [], 0, ''
    for ch in value:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0:
            parts.append(cur)
            cur = ''
        else:
            cur += ch
    parts.append(cur)
    return parts


def nero(value):
    return value.replace('marble-calacatta-m.webp', 'marble-nero-m.webp').replace('marble-calacatta.webp', 'marble-nero.webp')


def recolour(value, fn):
    if fn is map_surface and 'marble-calacatta' in value:
        # white Calacatta becomes black-and-gold night marble; the veil over it
        # is thinned so the gold veins show through
        layers = split_top(value) if ',' in value else [value]
        out = []
        for L in layers:
            if 'url(' in L:
                out.append(nero(L))
                continue
            v, ch = recolour_one(L, fn)
            v = re.sub(r'rgba\((\d+),(\d+),(\d+),([\d.]+)\)',
                       lambda m: 'rgba(%s,%s,%s,%s)' % (m.group(1), m.group(2), m.group(3), round(min(0.42, float(m.group(4))), 3)), v)
            v = re.sub(r'#([0-9A-Fa-f]{6})\b', lambda m: 'rgba(%d,%d,%d,0.42)' % tuple(int(m.group(1)[i:i+2], 16) for i in (0, 2, 4)), v)
            out.append(v)
        return ','.join(out), True
    """Background values are recoloured layer by layer: metal and foil layers
    stay, plain light layers go to night. Over a texture (url) the overlay is
    made nearly opaque so a white marble does not read grey."""
    if fn is map_surface and ',' in value and '(' in value:
        layers = split_top(value)
        if len(layers) > 1:
            textured = 'url(' in value
            out, any_ch = [], False
            for L in layers:
                v, ch = recolour_one(L, fn)
                if ch and textured and 'url(' not in L and not is_sheen(L):
                    v = re.sub(r'rgba\((\d+),(\d+),(\d+),([\d.]+)\)',
                               lambda m: 'rgba(%s,%s,%s,%s)' % (m.group(1), m.group(2), m.group(3), m.group(4) if float(m.group(4)) < 0.05 else max(0.9, float(m.group(4)))), v)
                out.append(v)
                any_ch = any_ch or ch
            return ','.join(out), any_ch
    return recolour_one(value, fn)


def map_shadow(value):
    """White in a shadow: a hairline ring (no blur) becomes a fine gold ring,
    a soft white highlight becomes a faint one."""
    out, changed = [], False
    for part in split_top(value):
        bare = RGB.sub(' ', HEX.sub(' ', part))
        nums = re.findall(r'(?<![\w.#(-])(-?[\d.]+)(?:px)?(?![\w.%])', bare)
        is_ring = len(nums) >= 4 and float(nums[0]) == 0 and float(nums[1]) == 0 and float(nums[2]) == 0
        is_ledge = (len(nums) >= 3 and 'inset' not in part and float(nums[2]) == 0
                    and float(nums[1]) > 0 and not is_ring)
        def f(r, g, b, a, ring=is_ring, ledge=is_ledge):
            if ledge and lum(r, g, b) >= 0.55:
                # a stacked silver ledge (3D base): night navy steps, darker as it falls
                rr, gg, bb = navy(0.05 + (lum(r, g, b) - 0.55) * 0.35, 0.45)
                return fmt(rr, gg, bb, a)
            if lum(r, g, b) < 0.80:
                return None
            return fmt(216, 178, 92, 0.42 * a) if ring else fmt(255, 255, 255, 0.07 * a)
        v, ch = recolour_one(part, f)
        out.append(v)
        changed = changed or ch
    return ','.join(out), changed


def recolour_one(value, fn):
    if 'conic-gradient' in value or 'url(' in value and 'gradient' not in value:
        return value, False
    if fn is map_surface and 'gradient' in value and is_metal(value):
        return value, False
    if fn is map_surface and 'gradient' in value and is_sheen(value):
        # a white glint sweeping over a card: at night a faint moonlit glint
        v = RGB.sub(lambda m: 'rgba(255,255,255,%s)' % round((float(m.group(4)) if m.group(4) and not m.group(4).endswith('%') else 1.0) * 0.12, 3), value)
        return v, v != value
    changed = [False]

    def hx(m):
        out = fn(*parse_hex(m.group(1)))
        if out is None:
            return m.group(0)
        changed[0] = True
        return out

    def rg(m):
        a = m.group(4)
        a = 1.0 if a is None else (float(a[:-1]) / 100 if a.endswith('%') else float(a))
        out = fn(int(m.group(1)), int(m.group(2)), int(m.group(3)), a)
        if out is None:
            return m.group(0)
        changed[0] = True
        return out

    v = HEX.sub(hx, value)
    v = RGB.sub(rg, v)
    if re.search(r'(?<![\w-])white\b', v):
        v2 = fn(255, 255, 255, 1.0)
        if v2:
            v = re.sub(r'(?<![\w-])white\b', v2, v)
            changed[0] = True
    return v, changed[0]


def needs_retired(s):
    """True when a selector applies only to the retired dark or Royal editions."""
    bare = re.sub(r':not\([^()]*(\([^()]*\)[^()]*)*\)', '', s)
    return bool(re.search(r'data-pc-theme=["\']?(dark|royal)', bare))


def scope(selector):
    out = []
    for s in selector.split(','):
        s = s.strip()
        if not s or needs_retired(s):
            continue
        if re.match(r'^(html|:root)', s):
            out.append(re.sub(r'^(html|:root)', DARK, s, count=1))
        else:
            out.append(DARK + ' ' + s)
    return ', '.join(out)


def decls_of(rule):
    for d in tinycss2.parse_declaration_list(rule.content, skip_whitespace=True, skip_comments=True):
        if d.type == 'declaration':
            yield d.lower_name, tinycss2.serialize(d.value).strip(), d.important


def handle_rule(rule, out, _unused):
    sel = tinycss2.serialize(rule.prelude).strip()
    if not sel or sel.startswith('@'):
        return
    scoped = scope(sel)
    if not scoped:
        return
    lines = []
    decls = list(decls_of(rule))
    RAISED[0] = casts_shadow(decls)
    on_gold = any(n in ('background', 'background-image') and 'gradient' in v and is_metal(v) and 'url(' not in v
                  and 'padding-box' not in v and 'no-repeat' not in v for n, v, i in decls)
    for name, val, imp in decls:
        if on_gold and name in TEXT_PROPS:
            continue  # dark lettering on a gold plate stays dark
        if name in BG_PROPS:
            fn = map_hair if name.startswith('border') or name == 'outline-color' else map_surface
            if name.startswith('border') and 'gradient' in val:
                fn = map_surface
            v, ch = recolour(val, fn)
        elif name in TEXT_PROPS:
            v, ch = recolour(val, map_text)
            # jewel text (the dark end of a jewel set) takes the light end at night
            v2 = re.sub(r'var\(--([a-z]+)-(b|c)(?=[,)])', r'var(--\1-a', v)
            v2 = re.sub(r'var\(--(b|c)(?=[,)])', 'var(--a', v2)
            v2 = re.sub(r'var\(--(?:[a-z]+-)?crimson(?:-deep)?\)', '#EC7A8A', v2)
            if v2 != v:
                v, ch = v2, True
        elif name == 'box-shadow':
            v, ch = map_shadow(val)
        elif name.startswith('--') and re.search(r'(edge|shadow)', name) and not re.search(r'gold', name) and re.search(r'\dpx', val):
            v, ch = map_shadow(val)
        elif name.startswith('--') and re.search(r'(bg|surface|paper|card|white|ivory|cream|ink|text|hair|line|rim)', name):
            fn = map_text if re.search(r'(ink|text)', name) else (map_hair if re.search(r'(hair|line)', name) else map_surface)
            v, ch = recolour(val, fn)
        else:
            continue
        if ch:
            lines.append('%s:%s%s' % (name, v, '!important' if imp else ''))
    if not lines:
        return
    raw = tinycss2.serialize(rule.content)
    if re.search(r'background-clip\s*:\s*text', raw) and any(l.startswith('background') for l in lines):
        lines.append('-webkit-background-clip:text;background-clip:text')
    out.append('%s{%s}' % (scoped, ';'.join(lines)))


def walk(rules, out, dark_file):
    for r in rules:
        if r.type == 'qualified-rule':
            handle_rule(r, out, dark_file)
        elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports') and r.content:
            inner = []
            walk(tinycss2.parse_rule_list(r.content, skip_whitespace=True, skip_comments=True), inner, dark_file)
            if inner:
                out.append('@%s %s{%s}' % (r.lower_at_keyword, tinycss2.serialize(r.prelude).strip(), ''.join(inner)))


def livery_navy():
    """The dark livery's --lv-* triples (r,g,b) repainted navy."""
    src = open(os.path.join(ROOT, 'css', 'liveries.css'), encoding='utf-8').read()
    m = re.search(r':root\[data-pc-theme="dark"\][^{]*\{([^}]*)\}', src)
    out = []
    for name, r, g, b in re.findall(r'(--lv-[\w-]+):\s*(\d+),\s*(\d+),\s*(\d+)', m.group(1)):
        r, g, b = int(r), int(g), int(b)
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if l < 0.45 and s > 0.06 and h < 0.17:
            rr, gg, bb = navy(max(0.05, l * 0.85), 0.40)
            out.append('%s:%d,%d,%d' % (name, rr, gg, bb))
    return ':root[data-pc-theme="dark"],:root[data-pc-theme="dark"][data-pc-livery="royal"]{' + ';'.join(out) + '}'


BASE = r'''
/* ---- Midnight: the page itself ---- */
html[data-night]{color-scheme:dark;background:#070B16;
  --sx-ink:#EEE8DA;--sx-ink-2:#C9C2B2;--sx-ink-3:#9C9583;--sx-hair:rgba(216,178,92,.18);
  --sx-gold-text:#E2C377;--sx-white:#FFFFFF;
  --mn-page:#070B16;--mn-band:#0A1020;--mn-card:#0F172A;--mn-card-2:#142039;--mn-line:rgba(216,178,92,.20);
  --sx-lift:0 1px 2px rgba(0,0,0,.5),0 24px 48px -26px rgba(0,0,0,.85);
  --sx-lift-hi:0 2px 4px rgba(0,0,0,.55),0 36px 64px -28px rgba(0,0,0,.9);}
html[data-night] body{background:
  radial-gradient(1200px 600px at 85% -10%,rgba(60,86,160,.16),transparent 60%),
  radial-gradient(900px 500px at 0% 30%,rgba(155,27,46,.08),transparent 60%),
  #070B16;color:#EEE8DA;}
html[data-night] ::selection{background:rgba(216,178,92,.35);color:#fff;}
/* photographs and the crest stay exactly as they are */
html[data-night] img,html[data-night] picture,html[data-night] video{filter:none!important;}
/* gold foil text keeps its foil, a shade brighter on the night page */
html[data-night] :is(em,i).sx-foil,html[data-night] .sx-foil{
  background-image:linear-gradient(100deg,#B8923A 0%,#E2C377 30%,#F4DFA0 45%,#D8B25C 62%,#F0D894 80%,#B8923A 100%);}
/* the faint Arabic watermark behind the hero */
html[data-night] .sx-hero-wm,html[data-night] [class*="watermark"]{opacity:.35;}
'''


def livery_night():
    """The white edition's colour sets keep their tones as bare r,g,b triples
    (used as rgb(var(--lv-x))). At night: light tones become navy surfaces and
    dark inks become ivory; the coloured accents in between stay."""
    src = open(os.path.join(ROOT, 'css', 'liveries.css'), encoding='utf-8').read()
    out = []
    for m in re.finditer(r'(:root(?:\[[^\]]*\])*(?:\s*,\s*:root(?:\[[^\]]*\])*)*)\s*\{([^}]*)\}', src):
        sel, body = m.group(1), m.group(2)
        if 'dark' in sel or 'royal' in sel and 'data-pc-livery="royal"' not in sel:
            continue
        decl = []
        for name, r, g, b in re.findall(r'(--lv-[\w-]+)\s*:\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', body):
            r, g, b = int(r), int(g), int(b)
            L = lum(r, g, b)
            h, l, sat = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if L >= 0.80:
                rr, gg, bb = navy(0.100 + min(1.0, (1.0 - L) / 0.20) * 0.040, 0.38)
            elif L <= 0.42 and not (sat > 0.45 and (h < 0.04 or h > 0.93)) and not (sat > 0.3 and 0.07 < h < 0.15):
                t = min(1.0, L / 0.42); v = 238 - t * 52
                rr, gg, bb = v, v - 6, v - 20
            else:
                continue
            decl.append('%s:%d,%d,%d' % (name, rr, gg, bb))
        if decl:
            sels = ','.join(re.sub(r'^:root', 'html[data-night]', x.strip(), count=1) for x in sel.split(','))
            out.append('%s{%s}' % (sels, ';'.join(decl)))
    return out


def main():
    out = livery_night()
    import glob
    rest = sorted(os.path.basename(x) for x in glob.glob(os.path.join(ROOT, 'css', '*.css')))
    files = SOURCES + [f for f in rest if f not in SOURCES and f not in ('midnight.css', 'liveries.css', 'fonts.css')]
    for f in files:
        p = os.path.join(ROOT, 'css', f)
        if not os.path.exists(p):
            continue
        rules = tinycss2.parse_stylesheet(open(p, encoding='utf-8').read(), skip_whitespace=True, skip_comments=True)
        block = []
        walk(rules, block, False)
        if block:
            out.append('/* from %s */' % f)
            out.extend(block)
    extra = open(os.path.join(HERE, 'hand.css'), encoding='utf-8').read() if os.path.exists(os.path.join(HERE, 'hand.css')) else ''
    css = ('/* Midnight edition. GENERATED by scripts/midnight/gen.py from the site stylesheets;\n'
           '   hand-tuned rules live in scripts/midnight/hand.css. Do not edit this file. */\n'
           + BASE + '\n'.join(out) + '\n/* hand-tuned */\n' + extra)
    open(os.path.join(ROOT, 'css', 'midnight.css'), 'w', encoding='utf-8').write(css)
    print('midnight.css', len(css) // 1024, 'KB,', sum(1 for x in out if '{' in x), 'blocks')


if __name__ == '__main__':
    main()
