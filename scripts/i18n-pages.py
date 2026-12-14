#!/usr/bin/env python3
"""French and Yoruba editions of the narrative pages.

The English page (pages/<stem>.html) is the source. Its readable text is cut
into segments: the inner HTML of the top-most elements that hold only text and
inline markup (so a sentence and its links and emphasis travel together), any
loose text beside block elements, and the readable attributes (alt, title,
aria-label, placeholder). Arabic passages (lang="ar") are left as they are.

Translations live in a translation memory, i18n/tm/<lang>.json, keyed by the
English segment, so a sentence that appears on several pages is translated
once and stays consistent.

  python3 scripts/i18n-pages.py todo <lang> [stem ...]   list untranslated segments
  python3 scripts/i18n-pages.py ingest <lang> <file>     add {"src": "tgt"} pairs
  python3 scripts/i18n-pages.py apply                    write pages/<stem>.<lang>.html
                                                         and the manifest entries
  python3 scripts/i18n-pages.py status                   coverage per page

A page gets its own edition only when every one of its segments is translated;
until then the build keeps deriving it from English with the notice.
"""
import json, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ('fr', 'yo')
INLINE = set('a abbr b bdi bdo br cite code data dfn em i kbd mark q s samp small span strong sub sup time u var wbr del ins'.split())
SKIP = set('script style svg noscript template math'.split())
VOID = set('area base br col embed hr img input link meta param source track wbr'.split())
ATTRS = ('alt', 'title', 'aria-label', 'placeholder', 'data-label', 'data-title', 'data-l', 'data-k',
         'data-success-text', 'data-sending-text', 'data-error-text', 'data-all-l', 'data-close',
         'data-prev', 'data-next', 'data-empty')
LETTER = re.compile(r'[A-Za-z]')


class Node:
    __slots__ = ('tag', 'attrs', 's0', 's1', 'e0', 'e1', 'kids', 'parent', 'texts')

    def __init__(self, tag, attrs, s0, s1, parent):
        self.tag, self.attrs, self.s0, self.s1, self.parent = tag, attrs, s0, s1, parent
        self.e0 = self.e1 = None
        self.kids, self.texts = [], []


class Tree(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.lines = [0]
        for m in re.finditer('\n', src):
            self.lines.append(m.end())
        self.root = Node('#root', {}, 0, 0, None)
        self.cur = self.root
        self.feed(src)
        self.close()

    def off(self):
        l, c = self.getpos()
        return self.lines[l - 1] + c

    def handle_starttag(self, tag, attrs):
        s0 = self.off()
        raw = self.get_starttag_text()
        n = Node(tag, dict(attrs), s0, s0 + len(raw), self.cur)
        self.cur.kids.append(n)
        if tag in VOID or raw.endswith('/>'):
            n.e0 = n.e1 = n.s1
        else:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        s0 = self.off()
        raw = self.get_starttag_text()
        n = Node(tag, dict(attrs), s0, s0 + len(raw), self.cur)
        n.e0 = n.e1 = n.s1
        self.cur.kids.append(n)

    def handle_endtag(self, tag):
        s0 = self.off()
        k = self.cur
        while k is not self.root and k.tag != tag:
            k = k.parent
        if k is self.root:
            return
        e1 = self.src.index('>', s0) + 1
        x = self.cur
        while x is not k:            # close anything left open inside
            x.e0 = x.e1 = s0
            x = x.parent
        k.e0, k.e1 = s0, e1
        self.cur = k.parent

    def handle_data(self, data):
        s0 = self.off()
        self.cur.texts.append((s0, s0 + len(data), data))

    def handle_entityref(self, name):
        s0 = self.off()
        self.cur.texts.append((s0, s0 + len(name) + 2, '&%s;' % name))

    def handle_charref(self, name):
        s0 = self.off()
        self.cur.texts.append((s0, s0 + len(name) + 3, '&#%s;' % name))


def foreign(n):
    while n is not None:
        lang = n.attrs.get('lang') if n.attrs else None
        if lang:
            return not lang.lower().startswith('en')
        n = n.parent
    return False


def has_text(n):
    if any(LETTER.search(t[2]) for t in n.texts):
        return True
    return any(k.tag not in SKIP and has_text(k) for k in n.kids)


def inline_only(n):
    return all(k.tag in INLINE and inline_only(k) for k in n.kids)


def segments(src):
    """[(start, end, text, kind)] — ranges in src to translate."""
    tree = Tree(src)
    out = []

    def walk(n):
        if n.tag in SKIP:
            return
        for a in ATTRS:
            v = n.attrs.get(a) if n.attrs else None
            if v and LETTER.search(v) and not foreign(n) and n.tag != '#root':
                raw = src[n.s0:n.s1]
                m = re.search(r'\s%s\s*=\s*(["\'])(.*?)\1' % re.escape(a), raw, re.S)
                if m:
                    out.append((n.s0 + m.start(2), n.s0 + m.end(2), m.group(2), 'attr'))
        if n.tag != '#root' and n.e0 is not None and n.e0 > n.s1 and not foreign(n) \
                and inline_only(n) and has_text(n):
            out.append((n.s1, n.e0, src[n.s1:n.e0], 'html'))
            for k in n.kids:      # attributes inside the segment still need a pass
                walk_attrs(k)
            return
        if not foreign(n):
            # loose text beside block children, grouped with neighbouring inline runs
            run = []
            items = sorted([(t[0], t[1], 't') for t in n.texts] + [(k.s0, k.e1, k) for k in n.kids])
            def flush():
                if not run:
                    return
                a, b = run[0][0], run[-1][1]
                seg = src[a:b]
                if LETTER.search(re.sub(r'<[^>]+>', '', seg)):
                    out.append((a, b, seg, 'html'))
                run.clear()
            for a, b, k in items:
                if k == 't' or (k.tag in INLINE and inline_only(k)):
                    run.append((a, b))
                else:
                    flush()
            flush()
        for k in n.kids:
            if not (k.tag in INLINE and inline_only(k)) or n.tag == '#root':
                walk(k)
            else:
                walk_attrs(k)

    def walk_attrs(n):
        if n.tag in SKIP:
            return
        for a in ATTRS:
            v = n.attrs.get(a) if n.attrs else None
            if v and LETTER.search(v) and not foreign(n):
                raw = src[n.s0:n.s1]
                m = re.search(r'\s%s\s*=\s*(["\'])(.*?)\1' % re.escape(a), raw, re.S)
                if m:
                    out.append((n.s0 + m.start(2), n.s0 + m.end(2), m.group(2), 'attr'))
        for k in n.kids:
            walk_attrs(k)

    walk(tree.root)
    # drop html ranges that overlap an attr range nested inside them (handled separately)
    out.sort(key=lambda r: (r[0], -r[1]))
    return out


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


def load_manifest():
    with open(os.path.join(ROOT, 'pages/manifest.json'), encoding='utf-8') as f:
        return json.load(f)


def base_pages(man):
    L = man if isinstance(man, list) else man.get('pages', list(man.values()))
    return [p for p in L if (p.get('lang') or 'en') == 'en']


def stem_of(p):
    return os.path.basename(p['contentFile'])[:-5]


def tm_path(lang):
    return os.path.join(ROOT, 'i18n/tm/%s.json' % lang)


def load_tm(lang):
    try:
        with open(tm_path(lang), encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def save_tm(lang, tm):
    os.makedirs(os.path.dirname(tm_path(lang)), exist_ok=True)
    with open(tm_path(lang), 'w', encoding='utf-8') as f:
        json.dump(dict(sorted(tm.items())), f, ensure_ascii=False, indent=0)
        f.write('\n')


def page_units(p):
    with open(os.path.join(ROOT, p['contentFile']), encoding='utf-8') as f:
        src = f.read()
    segs = segments(src)
    units = [norm(p['title']), norm(p.get('description') or '')]
    units += [norm(s[2]) for s in segs]
    return src, segs, [u for u in units if u]


def cmd_todo(lang, stems, limit=None):
    tm = load_tm(lang)
    seen, todo = set(), []
    for p in base_pages(load_manifest()):
        if stems and stem_of(p) not in stems:
            continue
        for u in page_units(p)[2]:
            if u not in tm and u not in seen:
                seen.add(u)
                todo.append(u)
    if limit:
        todo = todo[:limit]
    json.dump(todo, sys.stdout, ensure_ascii=False, indent=0)
    print()
    print('# %d untranslated' % len(todo), file=sys.stderr)


def cmd_ingest(lang, path):
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    tm = load_tm(lang)
    n = 0
    for k, v in data.items():
        if isinstance(v, str) and v.strip():
            tm[norm(k)] = v.strip()
            n += 1
    save_tm(lang, tm)
    print('%s: +%d (tm %d)' % (lang, n, len(tm)))


def tags(s):
    return sorted(re.findall(r'<(/?[a-zA-Z0-9]+)', s))


def cmd_apply():
    man = load_manifest()
    L = man if isinstance(man, list) else man['pages']
    tms = {l: load_tm(l) for l in LANGS}
    authored = {p['output'] for p in L}
    report = []
    for p in base_pages(man):
        src, segs, units = page_units(p)
        stem = stem_of(p)
        for lang in LANGS:
            tm = tms[lang]
            missing = [u for u in units if u not in tm]
            bad = [s for s in segs if s[3] == 'html' and norm(s[2]) in tm and tags(norm(s[2])) != tags(tm[norm(s[2])])]
            if missing or bad:
                report.append('%-40s %s missing %d, markup mismatch %d' % (stem, lang, len(missing), len(bad)))
                for b in bad[:3]:
                    report.append('    mismatch: ' + norm(b[2])[:90])
                continue
            out, last = [], 0
            for a, b, text, kind in sorted(segs, key=lambda r: r[0]):
                if a < last:
                    continue          # nested inside an html segment already replaced
                lead = re.match(r'\s*', text).group(0)
                trail = re.search(r'\s*$', text).group(0)
                tgt = tm[norm(text)]
                if kind == 'attr':
                    tgt = tgt.replace('"', '&quot;')
                out.append(src[last:a] + lead + tgt + trail)
                last = b
            out.append(src[last:])
            html = ''.join(out)
            # '@raw:<english>' entries replace exact strings the segmenter
            # does not reach, e.g. JSON message attributes read by scripts.
            for k, v in tm.items():
                if k.startswith('@raw:') and k[5:] in html:
                    html = html.replace(k[5:], v)
            # Policy search reads data-text: add the translated title so a
            # search typed in this language finds the policy too.
            html = re.sub(r'(<a [^>]*?data-text=")([^"]*)"((?:[^>]*)>)((?:(?!</a>).)*)', lambda m: m.group(1) + m.group(2) + ' ' + re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', m.group(4))).strip().lower().replace('"', '&quot;') + '"' + m.group(3) + m.group(4), html, flags=re.S)
            cf = 'pages/%s.%s.html' % (stem, lang)
            with open(os.path.join(ROOT, cf), 'w', encoding='utf-8') as f:
                f.write(html)
            output = lang + '/' + p['output']
            entry = {k: v for k, v in p.items() if k not in ('slug', 'title', 'description', 'contentFile', 'lang', 'dir', 'output', 'altHref')}
            entry.update({'slug': p['slug'] + '-' + lang, 'output': output,
                          'title': tm[norm(p['title'])],
                          'description': tm.get(norm(p.get('description') or ''), p.get('description', '')),
                          'contentFile': cf, 'lang': lang, 'dir': 'ltr',
                          'altHref': '/' + p['output'][:-len('index.html')]})
            # keep entry key order close to the English one
            ordered = {}
            for k in ('slug', 'output', 'title', 'description', 'contentFile', 'lang', 'dir', 'altHref'):
                ordered[k] = entry.pop(k)
            ordered.update(entry)
            idx = next((i for i, q in enumerate(L) if q['output'] == output), None)
            if idx is None:
                L.append(ordered)
            else:
                L[idx] = ordered
            report.append('%-40s %s written' % (stem, lang))
    with open(os.path.join(ROOT, 'pages/manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(man, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('\n'.join(report))


def cmd_status():
    tms = {l: load_tm(l) for l in LANGS}
    tot = {l: [0, 0] for l in LANGS}
    for p in base_pages(load_manifest()):
        units = page_units(p)[2]
        row = []
        for l in LANGS:
            d = sum(1 for u in units if u in tms[l])
            tot[l][0] += d
            tot[l][1] += len(units)
            row.append('%s %d/%d' % (l, d, len(units)))
        print('%-40s %s' % (stem_of(p), '  '.join(row)))
    print('TOTAL', tot)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__)
    elif a[0] == 'todo':
        lim = None
        if '--limit' in a:
            i = a.index('--limit'); lim = int(a[i + 1]); del a[i:i + 2]
        cmd_todo(a[1], a[2:], lim)
    elif a[0] == 'pairs':
        # pairs <todo.json> <trans.json>: trans = {"fr": [...], "yo": [...]} aligned with todo
        src = json.load(open(a[1], encoding='utf-8'))
        tr = json.load(open(a[2], encoding='utf-8'))
        for lang, arr in tr.items():
            if len(arr) != len(src):
                sys.exit('%s: %d translations for %d segments' % (lang, len(arr), len(src)))
            tm = load_tm(lang)
            for k, v in zip(src, arr):
                if v == '=':          # unchanged in this language (names, codes)
                    v = k
                if v and v.strip():
                    tm[norm(k)] = v.strip()
            save_tm(lang, tm)
            print('%s: tm %d' % (lang, len(tm)))
    elif a[0] == 'ingest':
        cmd_ingest(a[1], a[2])
    elif a[0] == 'apply':
        cmd_apply()
    elif a[0] == 'status':
        cmd_status()
