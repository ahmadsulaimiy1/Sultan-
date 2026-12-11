/* ===================================================================
   THE RIBBON, OPENED
   -------------------------------------------------------------------
   The eight plates across the masthead were eight links. Everything
   under them — the sub-sections, their one-line descriptions, the
   featured callout for each — already existed, but only inside the
   full-menu drawer, two clicks away and behind a panel that covers the
   page.

   This puts that index under the ribbon itself. Addressing a plate
   opens a panel beneath it carrying that section's own children, and
   the plate keeps a lit edge while its panel is open, so the masthead
   reads as the institution's index rather than as a toolbar.

   Nothing is duplicated. The panels are cloned from the drawer's own
   markup at the moment they are first opened, so there is one source
   for the navigation in every language and it cannot drift.

   Four rules govern it.

   1. It never traps. Escape closes it and returns the focus to the
      plate; a press outside closes it; scrolling closes it.
   2. It never opens by accident. A pointer must rest on a plate for a
      moment before it opens, and leaving the whole region closes it
      after a grace period long enough to cross the gap between the
      plate and its panel.
   3. It never covers the page on a phone. Below the width at which the
      ribbon becomes a row, none of this is built and the drawer
      remains the way through — which is right on a small screen.
   4. It never takes the link away. Every plate is still a link to its
      own section; opening the panel is what hovering does, not what
      clicking does.
   =================================================================== */
(function () {
  'use strict';

  var MIN_WIDTH = 861;      // the width at which the ribbon becomes a row
  var OPEN_DELAY = 130;     // rest this long on a plate before it opens
  var CLOSE_DELAY = 220;    // grace to cross from the plate to the panel

  var ribbon = document.querySelector('.mobile-nav-ribbon');
  var drawer = document.querySelector('.navlinks');
  if (!ribbon || !drawer) return;

  var mq = window.matchMedia('(min-width:' + MIN_WIDTH + 'px)');
  var mega, current = null, openTimer = null, closeTimer = null;
  var built = false;
  // Escape closes the panel and gives the focus back to the plate it came
  // from. Focusing the plate is itself one of the ways the panel opens, so
  // without this the panel would close and reopen in the same tick and
  // Escape would appear to do nothing at all.
  var returningFocus = false;

  // Each plate is matched to the drawer entry with the same destination,
  // so the mapping is the markup's own and survives a nav rewrite.
  function panelFor(tile) {
    var href = tile.getAttribute('href');
    if (!href) return null;
    var trigger = drawer.querySelector('.nav-drop-trigger[href="' + href + '"]');
    if (!trigger) return null;
    var drop = trigger.closest('.nav-drop');
    return drop ? drop.querySelector('.nav-drop-panel') : null;
  }

  function build() {
    if (built) return;
    built = true;
    mega = document.createElement('div');
    mega.className = 'mh-mega';
    mega.setAttribute('role', 'region');
    mega.hidden = true;
    mega.innerHTML = '<div class="mh-mega-inner"></div>';
    ribbon.insertAdjacentElement('afterend', mega);

    mega.addEventListener('pointerenter', function () { clearTimeout(closeTimer); });
    mega.addEventListener('pointerleave', scheduleClose);
    mega.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { var t = current; close(); giveBack(t); }
    });
  }

  function open(tile) {
    var source = panelFor(tile);
    if (!source) { close(); return; }
    build();
    clearTimeout(closeTimer);
    if (current === tile && !mega.hidden) return;

    var inner = mega.querySelector('.mh-mega-inner');
    inner.innerHTML = '';
    // A clone, so the drawer keeps its own copy intact and nothing in
    // here can be left in a state the drawer then inherits.
    var clone = source.cloneNode(true);
    clone.removeAttribute('class');
    clone.className = 'mh-mega-body';
    clone.removeAttribute('hidden');
    inner.appendChild(clone);

    Array.prototype.forEach.call(ribbon.children, function (el) {
      el.classList.toggle('is-open', el === tile);
    });
    current = tile;
    mega.hidden = false;
    mega.setAttribute('aria-label', (tile.textContent || '').trim());
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { mega.classList.add('is-open'); });
    });
  }

  function close() {
    if (!mega || mega.hidden) { current = null; return; }
    mega.classList.remove('is-open');
    Array.prototype.forEach.call(ribbon.children, function (el) { el.classList.remove('is-open'); });
    current = null;
    window.setTimeout(function () {
      if (!mega.classList.contains('is-open')) {
        mega.hidden = true;
        var inner = mega.querySelector('.mh-mega-inner');
        if (inner) inner.innerHTML = '';
      }
    }, 320);
  }

  function giveBack(tile) {
    if (!tile) return;
    returningFocus = true;
    try { tile.focus({ preventScroll: true }); } catch (e) { tile.focus(); }
    window.setTimeout(function () { returningFocus = false; }, 0);
  }

  function scheduleClose() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    closeTimer = window.setTimeout(close, CLOSE_DELAY);
  }

  function attach() {
    Array.prototype.forEach.call(ribbon.children, function (tile) {
      if (tile.hasAttribute('data-mega-bound')) return;
      tile.setAttribute('data-mega-bound', '');
      if (!panelFor(tile)) return;

      tile.addEventListener('pointerenter', function () {
        if (!mq.matches) return;
        clearTimeout(closeTimer);
        clearTimeout(openTimer);
        openTimer = window.setTimeout(function () { open(tile); }, OPEN_DELAY);
      });
      tile.addEventListener('pointerleave', function () {
        clearTimeout(openTimer);
        scheduleClose();
      });
      tile.addEventListener('focus', function () {
        if (!mq.matches || returningFocus) return;
        clearTimeout(closeTimer);
        open(tile);
      });
      tile.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); return; }
        if (e.key === 'ArrowDown' && current === tile && mega && !mega.hidden) {
          var first = mega.querySelector('a,button');
          if (first) { e.preventDefault(); first.focus(); }
        }
      });
    });
  }

  attach();

  document.addEventListener('pointerdown', function (e) {
    if (!mega || mega.hidden) return;
    if (mega.contains(e.target) || ribbon.contains(e.target)) return;
    close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mega && !mega.hidden) {
      var t = current; close(); giveBack(t);
    }
  });
  // Reading is not browsing: the first scroll puts it away.
  window.addEventListener('scroll', function () {
    if (mega && !mega.hidden) close();
  }, { passive: true });
  // Below the row width the drawer is the way through, and anything
  // already open belongs to a layout that no longer exists.
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () {
    if (!mq.matches) close();
  });
})();

/* ===================================================================
   THE RIBBON'S ENTRANCE, AND ITS DIAMOND LIGHT
   1. On a phone, where the section plates run off the edge, the row
      glides to its last plate as the page opens, rests, and comes back
      to the plate of the page being read; each plate catches the light
      as it passes the centre. The crimson quick row follows a beat
      later. Any touch, wheel or key stops the tour where it is.
   2. Every plate carries a cut-diamond light that runs round its rim,
      and two small stars that turn and catch at its corners. The light
      pauses while the ribbon is off screen.
   Reduced motion: no tour, no running light; the rim stays still.
   =================================================================== */
(function () {
  'use strict';
  var ribbon = document.querySelector('.mobile-nav-ribbon');
  if (!ribbon) return;
  var root = document.documentElement;
  function reduced() {
    return root.getAttribute('data-pc-motion') === 'reduced' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // --- 2. The light on every plate -----------------------------------
  var tiles = Array.prototype.slice.call(ribbon.querySelectorAll('.mnr-item'));
  tiles.forEach(function (t, i) {
    if (t.querySelector('.mnr-dia')) return;
    var rim = document.createElement('i');
    rim.className = 'mnr-dia';
    rim.setAttribute('aria-hidden', 'true');
    rim.style.setProperty('--d', (-i * 1.4).toFixed(2) + 's');
    rim.innerHTML = '<i class="mnr-dia-rim"></i><i class="mnr-star s1"></i><i class="mnr-star s2"></i><i class="mnr-flash"></i>';
    t.appendChild(rim);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { ribbon.classList.toggle('is-dia-live', e.isIntersecting); });
    }).observe(ribbon);
  } else { ribbon.classList.add('is-dia-live'); }

  // --- 1. The tour ---------------------------------------------------
  var rtl = (getComputedStyle(ribbon).direction === 'rtl');
  function ease(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

  function tour(row, items, done) {
    var max = row.scrollWidth - row.clientWidth;
    if (max < 24) { if (done) done(); return; }
    var sign = rtl ? -1 : 1;
    var stopped = false, raf = 0, timer = 0;
    function stop() {
      if (stopped) return;
      stopped = true; cancelAnimationFrame(raf); clearTimeout(timer);
      row.classList.remove('is-touring');
      ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { row.removeEventListener(ev, stop); });
      if (done) done();
    }
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { row.addEventListener(ev, stop, { passive: true }); });
    function lightPass() {
      if (!items) return;
      var rb = row.getBoundingClientRect(), mid = rb.left + rb.width / 2;
      items.forEach(function (it) {
        if (it.__lit) return;
        var r = it.getBoundingClientRect();
        if (r.left < mid && r.right > mid - 10) {
          it.__lit = true;
          it.classList.remove('is-caught'); void it.offsetWidth; it.classList.add('is-caught');
        }
      });
    }
    function glide(from, to, ms, next) {
      var t0 = performance.now();
      (function step(now) {
        if (stopped) return;
        var k = Math.min(1, (now - t0) / ms);
        row.scrollLeft = sign * (from + (to - from) * ease(k));
        lightPass();
        if (k < 1) raf = requestAnimationFrame(step); else next();
      })(t0);
    }
    var cur = row.querySelector('[aria-current="page"]');
    var back = 0;
    if (cur) {
      var off = rtl ? (row.getBoundingClientRect().right - cur.getBoundingClientRect().right)
                    : (cur.getBoundingClientRect().left - row.getBoundingClientRect().left);
      back = Math.max(0, Math.min(max, Math.abs(row.scrollLeft) + off - 16));
    }
    // Land where the row's own snapping would settle, so nothing jumps
    // when snapping returns at the end.
    var start = Math.abs(row.scrollLeft);
    row.scrollLeft = sign * back; back = Math.abs(row.scrollLeft);
    row.scrollLeft = sign * start;
    row.classList.add('is-touring');
    glide(start, max, Math.max(3000, Math.min(4600, max * 6.5)), function () {
      timer = setTimeout(function () {
        glide(max, back, 3000, stop);
      }, 1200);
    });
  }

  function begin() {
    if (reduced()) return;
    if (ribbon.scrollWidth - ribbon.clientWidth < 24) return; // desktop: the row fits
    tiles.forEach(function (t) { t.__lit = false; });
    tour(ribbon, tiles, null);
    var quick = document.querySelector('.mobile-quick-row');
    if (quick) setTimeout(function () { tour(quick, null, null); }, 1400);
  }

  function whenReady(fn) {
    // Let the gold curtain lift first.
    var wait = 1150;
    if (document.readyState === 'complete') setTimeout(fn, wait);
    else window.addEventListener('load', function () { setTimeout(fn, wait); }, { once: true });
  }
  // Coming back through the history cache replays nothing.
  whenReady(begin);
})();
