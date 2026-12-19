/* Narrative-page motion (editorial bible v3.0, §9): one entrance, once. */
(function () {
  var roots = document.querySelectorAll('.sx');
  if (!roots.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  roots.forEach(function (root) {
    root.classList.add('is-ready');
    root.querySelectorAll('.sx-rv, .sx-wipe').forEach(function (el) { io.observe(el); });
  });
})();

/* The homepage has its own visit section, so the footer's campus map
   would only repeat it here: take it out and send its tile to #visit. */
(function () {
  var visit = document.getElementById('visit');
  var map = document.getElementById('campus-map');
  if (!visit || !map) return;
  map.parentNode.removeChild(map);
  document.querySelectorAll('a[href="#campus-map"]').forEach(function (a) { a.setAttribute('href', '#visit'); });
})();

/* Homepage motion, second layer: the headline typed in with a gold caret,
   a line that types and erases the names of the four schools, headings
   that rise word by word, lists that arrive in turn, cards that tilt
   under the pointer with a glare, and a slow drift on the hero. All of it
   stands down for visitors who ask for less motion. */
(function () {
  var root = document.querySelector('.sx');
  if (!root) return;
  var reduced = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
    document.documentElement.getAttribute('data-pc-motion') === 'reduced';
  var chars = function (t) { return Array.from ? Array.from(t) : t.split(''); };

  function fillTyper(el) {
    var words = (el.getAttribute('data-words') || '').split('|');
    if (reduced) { el.textContent = words[0] || ''; return; }
    var txt = document.createElement('span'); var caret = document.createElement('span');
    caret.className = 'sx-caret'; el.appendChild(txt); el.appendChild(caret);
    var w = 0, n = 0, dir = 1;
    (function tick() {
      var cs = chars(words[w]);
      if (dir > 0) {
        n++; txt.textContent = cs.slice(0, n).join('');
        if (n >= cs.length) { dir = -1; el.classList.add('is-hold'); return setTimeout(function () { el.classList.remove('is-hold'); tick(); }, 2000); }
        return setTimeout(tick, 55 + Math.random() * 45);
      }
      n--; txt.textContent = cs.slice(0, n).join('');
      if (n <= 0) { dir = 1; w = (w + 1) % words.length; return setTimeout(tick, 380); }
      setTimeout(tick, 26);
    })();
  }

  /* type an element's text in place: every character holds its position
     from the start, hidden until typed, so lines break exactly as they
     will at the end */
  /* split an element for typing: the real text goes to a visually hidden
     copy for screen readers, the typed copy is hidden from them */
  function prepType(el) {
    if (el._tw) return el._tw;
    var full = el.textContent.replace(/\s+/g, ' ').trim();
    var segs = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      var host = node;
      if (node.nodeType === 3) { if (!node.textContent.trim().length) return; host = document.createElement('span'); el.replaceChild(host, node); host.textContent = node.textContent; }
      var text = host.textContent; host.textContent = '';
      var t = document.createElement('span'), r = document.createElement('span');
      r.className = 'sx-tw-rest'; r.textContent = text; host.appendChild(t); host.appendChild(r);
      host.setAttribute('aria-hidden', 'true');
      segs.push({ t: t, r: r, cs: chars(text) });
    });
    var sr = document.createElement('span'); sr.className = 'sx-visually-hidden'; sr.textContent = full; el.appendChild(sr);
    el._tw = segs; return segs;
  }

  function typeIn(el, o, done) {
    var segs = prepType(el); el.classList.remove('sx-tw-wait');
    var caret = document.createElement('span'); caret.className = 'sx-caret' + (o.big ? ' is-big' : '');
    el.classList.add('is-typing');
    var si = 0, ci = 0;
    function step() {
      var s = segs[si];
      if (!s) { el.classList.remove('is-typing'); el.classList.add('is-typed'); setTimeout(function () { caret.classList.add('is-gone'); }, 2400); if (done) done(); return; }
      if (ci === 0) s.r.parentNode.insertBefore(caret, s.r);
      ci++; s.t.textContent = s.cs.slice(0, ci).join(''); s.r.textContent = s.cs.slice(ci).join('');
      var ch = s.cs[ci - 1];
      if (ci >= s.cs.length) { si++; ci = 0; }
      setTimeout(step, /[.:؛]/.test(ch) ? o.stop : /[,،]/.test(ch) ? o.comma : o.min + Math.random() * o.spread);
    }
    setTimeout(step, o.delay || 0);
  }

  var h1 = root.querySelector('.sx-display');
  var typer = root.querySelector('.sx-typer-w');
  if (h1 && !reduced) {
    typeIn(h1, { big: true, delay: 650, min: 48, spread: 52, comma: 380, stop: 380 }, function () { if (typer) setTimeout(function () { fillTyper(typer); }, 400); });
  } else if (typer) fillTyper(typer);

  /* the Chairman's letter is typed out in full once it is in view, and
     his name is drawn beneath it when the last word is down */
  var letter = root.querySelector('.sx-letter .sx-lead');
  var sign = root.querySelector('.sx-sign');
  if (letter && !reduced && 'IntersectionObserver' in window) {
    prepType(letter);
    var lio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; lio.disconnect();
      letter.classList.remove('sx-tw-wait');
      typeIn(letter, { delay: 300, min: 16, spread: 26, comma: 220, stop: 480 }, function () {
        if (!sign) return; sign.classList.add('is-on');
        var who = sign.querySelector('.sx-sign-who'), role = sign.querySelector('.sx-sign-title');
        var typeRole = function () { if (role) { role.classList.remove('sx-tw-wait'); typeIn(role, { delay: 250, min: 28, spread: 30, comma: 260, stop: 260 }); } };
        if (who) { who.classList.remove('sx-tw-wait'); typeIn(who, { delay: 500, min: 55, spread: 45, comma: 300, stop: 160 }, typeRole); } else typeRole();
      });
    }, { threshold: 0.4 });
    lio.observe(letter);
    if (sign) { sign.classList.add('sx-sign-wait'); sign.querySelectorAll('.sx-sign-who, .sx-sign-title').forEach(prepType); }
  }

  if (reduced) return;
  root.classList.add('is-motion');

  /* headings rise word by word as they come into view */
  var heads = root.querySelectorAll('.sx-h2');
  heads.forEach(function (h) {
    var k = 0;
    Array.prototype.slice.call(h.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      /* in right-to-left pages a run of Latin words stays in one piece, so its order survives */
      var parts = node.textContent.split(/(\s+)/), rtl = (document.documentElement.dir || '') === 'rtl', lat = /^[A-Za-z0-9.,'&()\u2019-]+$/;
      if (rtl) {
        for (var q = 0; q + 2 < parts.length; ) {
          if (lat.test(parts[q]) && /^\s+$/.test(parts[q + 1]) && lat.test(parts[q + 2])) { parts.splice(q, 3, parts[q] + parts[q + 1] + parts[q + 2]); } else { q++; }
        }
      }
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var sp = document.createElement('span'); sp.className = 'sx-w'; sp.style.setProperty('--w', k++); sp.textContent = part; frag.appendChild(sp);
      });
      h.replaceChild(frag, node);
    });
    h.classList.add('sx-words');
  });

  /* lists whose members arrive one after another */
  ['.sx-facts', '.sx-virtues', '.sx-reach', '.sx-mosaic', '.sx-tiles', '.sx-people', '.sx-pair', '.sx-faq', '.sx-cards.is-four', '.sx-quick', '.sx-offices', '.sx-cards'].forEach(function (sel) {
    root.querySelectorAll(sel).forEach(function (list) {
      list.classList.add('sx-stagger');
      Array.prototype.slice.call(list.children).forEach(function (c, i) { c.style.setProperty('--k', i); });
    });
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.2 });
    root.querySelectorAll('.sx-words, .sx-stagger, .sx-sign:not(.sx-sign-wait)').forEach(function (el) { io.observe(el); });
  }

  /* cards tilt toward the pointer, with a glare that follows it */
  if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.querySelectorAll('a.sx-card, .sx-facts, .sx-virtues li, .sx-act, .sx-place, .sx-tile').forEach(function (card) {
      var glare = document.createElement('span'); glare.className = 'sx-glare'; glare.setAttribute('aria-hidden', 'true'); card.appendChild(glare);
      var big = card.classList.contains('sx-card') || card.classList.contains('sx-facts');
      var raf = 0;
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect(); var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          var m = big ? 7 : 9;
          card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * m).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * m).toFixed(2) + 'deg) translateY(-6px)';
          card.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
          card.classList.add('is-tilt');
        });
      });
      card.addEventListener('pointerleave', function () { cancelAnimationFrame(raf); card.style.transform = ''; card.classList.remove('is-tilt'); });
    });
  }

  /* the calligraphy and the hero photograph drift at their own pace */
  var callig = root.querySelector('.sx-callig'), arch = root.querySelector('.sx-arch');
  if (callig) {
    var ink = function () { callig.classList.add('is-inked'); };
    try {
      var face = getComputedStyle(callig).fontFamily;
      if (document.fonts && document.fonts.load) document.fonts.load('700 300px ' + face, callig.textContent).then(ink, ink);
      else ink();
    } catch (e) { ink(); }
    setTimeout(ink, 6000);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = Math.min(window.scrollY, 1200);
      if (callig) callig.style.translate = '0 ' + (y * 0.25).toFixed(1) + 'px';
      if (arch) arch.style.translate = '0 ' + (y * -0.06).toFixed(1) + 'px';
      ticking = false;
    });
  }, { passive: true });
})();

/* Photographs settle into their frames as they come into view: a slow
   pull back from a slightly closer crop. Only frames that already clip
   their picture take part, so nothing spills past a border; the hero keeps
   its own drift. Stands down for visitors who ask for less motion. */
(function () {
  var root = document.querySelector('.sx');
  if (!root || !('IntersectionObserver' in window)) return;
  if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      document.documentElement.getAttribute('data-pc-motion') === 'reduced') return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-settled'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
  root.querySelectorAll('.sx-img, .sx-card-img').forEach(function (fr) {
    if (fr.closest('.sx-hero-media') || !fr.querySelector('img')) return;
    var ov = getComputedStyle(fr).overflow;
    if (ov !== 'hidden' && ov !== 'clip') return;
    var r = fr.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return; // already on screen: leave it be
    fr.classList.add('sx-settle');
    io.observe(fr);
  });
})();

/* Depth: inside every clipping photo frame the picture moves a little
   slower than the page as it scrolls past, as if seen through a window, and
   on a computer it eases closer under the pointer. The picture is held at a
   6% enlargement so its edges never show. Portraits are left untouched so
   no face is ever cropped. Stands down for visitors who ask for less motion. */
(function () {
  var root = document.querySelector('.sx');
  if (!root || !('IntersectionObserver' in window)) return;
  if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      document.documentElement.getAttribute('data-pc-motion') === 'reduced') return;
  var live = new Set();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) live.add(e.target); else live.delete(e.target); });
    queue();
  }, { rootMargin: '10% 0px' });
  root.querySelectorAll('.sx-img, .sx-card-img, .sx-visit-photo').forEach(function (fr) {
    var img = fr.querySelector('img');
    if (!img || fr.closest('.sx-hero-media, .sx-reel, .sx-person, .sx-lb')) return;
    if (/\/(leadership|staff)\//.test(img.currentSrc || img.src)) return;
    var ov = getComputedStyle(fr).overflow;
    if (ov !== 'hidden' && ov !== 'clip') return;
    fr.classList.add('sx-plx');
    io.observe(fr);
  });
  var ticking = false;
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  function paint() {
    ticking = false;
    var vh = innerHeight;
    live.forEach(function (fr) {
      var r = fr.getBoundingClientRect();
      var p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      p = Math.max(-1, Math.min(1, p));
      fr.style.setProperty('--py', (-p * r.height * 0.025).toFixed(1) + 'px');
    });
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
})();

/* A band of light crosses each card once as it arrives, so the arrival
   reads on a phone as well as under a pointer. The light lives in its own
   clipped layer, so the card's layout and overflow are left alone. */
(function () {
  var root = document.querySelector('.sx');
  if (!root || !('IntersectionObserver' in window)) return;
  if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      document.documentElement.getAttribute('data-pc-motion') === 'reduced') return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var g = e.target.querySelector(':scope > .sx-gleam');
      if (g) g.classList.add('is-on');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.35 });
  root.querySelectorAll('a.sx-card, .sx-tile, .sx-office, .sx-quick a, .sx-facts li, .sx-act, .sx-place, .sx-enquire').forEach(function (card) {
    if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
    var g = document.createElement('i');
    g.className = 'sx-gleam';
    g.setAttribute('aria-hidden', 'true');
    card.appendChild(g);
    io.observe(card);
  });
})();

/* Photographs: ask the browser for a file that matches the size the photo is really
   drawn at. Many frames crop a landscape photo into a tall arch (object-fit: cover),
   so the static `sizes` hint underestimates and a too-small file gets stretched.
   Sizes only ever grow, so nothing is downloaded twice on a shrink. */
(function () {
  var imgs = [].slice.call(document.querySelectorAll('img[srcset*="/graded/"]'));
  if (!imgs.length) return;
  function fit(img) {
    var w = img.offsetWidth, h = img.offsetHeight;
    if (!w || !h) return;
    var aw = +img.getAttribute('width'), ah = +img.getAttribute('height');
    var ar = aw && ah ? aw / ah : (img.naturalWidth / img.naturalHeight) || w / h;
    var need = w;
    if (getComputedStyle(img).objectFit === 'cover') need = Math.max(w, h * ar);
    if (img.closest('.sx-hero-media')) need *= 1.08; /* the slow hero drift scales by 7% */
    /* A phone showing the full design draws the page at about a third of its
       layout width: ask for the file that its screen can really show. */
    if (window.__shrsK) need *= window.__shrsK();
    need = Math.ceil(need);
    if (!img._sxSz || need > img._sxSz) { img._sxSz = need; img.sizes = need + 'px'; }
  }
  function all() { imgs.forEach(fit); }
  all();
  window.addEventListener('load', all);
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(all, 200); });
})();
