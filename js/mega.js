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
   THE RIBBON'S ENTRANCE, AND ITS GILT EDGE
   1. On a phone, where the section plates run off the edge, the row
      drifts slowly to its last plate as the page opens, rests, and
      drifts back to the plate of the page being read; each plate warms
      as it passes the centre. The crimson quick row drifts as the
      plates turn for home. Any touch, wheel or key stops it in place.
   2. Every plate is edged in a still gold hairline, and one gleam of
      light travels along the row, catching each edge in turn. It pauses
      while the ribbon is off screen.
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
    // the gleam reaches each plate 0.75s after the one before it
    rim.style.setProperty('--d', (i * 0.75).toFixed(2) + 's');
    rim.innerHTML = '<i class="mnr-glass"></i><i class="mnr-dia-rim"></i><i class="mnr-dia-glint"></i><i class="mnr-flash"></i>';
    t.appendChild(rim);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { ribbon.classList.toggle('is-dia-live', e.isIntersecting); });
    }).observe(ribbon);
  } else { ribbon.classList.add('is-dia-live'); }

  // --- 1. The tour ---------------------------------------------------
  // A showroom turntable, not a swipe: the plates drift at a walking
  // pace for the eye (about 30px a second), easing in and out over
  // several seconds, so one notices that the row is moving rather than
  // watches it move. The plates are carried by a sub-pixel transform
  // while they travel, and the row's own scroll position is set only
  // when they come to rest, so there is no pixel-stepping on the way.
  var rtl = (getComputedStyle(ribbon).direction === 'rtl');
  var SPEED = 30;      // px per second at cruising pace
  var RAMP = 3.2;      // seconds to come up to pace, and to come to rest
  var REST = 2600;     // ms held at the far end

  // Position along a run of distance d (0..1 of time) with a trapezoid of
  // speed whose ends are smooth: sine in, steady, sine out.
  function profile(total, ramp) {
    var r = Math.min(ramp, total / 2), cruise = total - 2 * r;
    var dr = r / 2; // distance covered while speed rises as (1-cos)/2 over r
    var D = 2 * dr + cruise;
    return function (t) { // t in seconds, returns 0..1
      var s;
      if (t <= 0) return 0;
      if (t >= total) return 1;
      if (t < r) s = (t / 2) - (r / (2 * Math.PI)) * Math.sin(Math.PI * t / r);
      else if (t < r + cruise) s = dr + (t - r);
      else { var u = t - r - cruise; s = dr + cruise + (u / 2) + (r / (2 * Math.PI)) * Math.sin(Math.PI * u / r); }
      return s / D;
    };
  }
  function duration(dist) {
    // cruise time plus two ramps that each cover half their length's worth
    return Math.max(2 * RAMP, dist / SPEED + RAMP);
  }

  function tour(row, light, onTurn, done) {
    var max = row.scrollWidth - row.clientWidth;
    if (max < 24) { if (done) done(); return; }
    var sign = rtl ? -1 : 1;
    var kids = Array.prototype.filter.call(row.children, function (k) { return k.nodeType === 1; });
    var stopped = false, raf = 0, timer = 0, x = Math.abs(row.scrollLeft);

    function place(v) {
      x = v;
      var tx = 'translate3d(' + (-sign * v).toFixed(2) + 'px,0,0)';
      for (var i = 0; i < kids.length; i++) kids[i].style.setProperty('transform', tx, 'important');
    }
    function settle(v) {
      for (var i = 0; i < kids.length; i++) kids[i].style.removeProperty('transform');
      row.scrollLeft = sign * v;
    }
    function stop() {
      if (stopped) return;
      stopped = true; cancelAnimationFrame(raf); clearTimeout(timer);
      settle(x);
      void row.offsetWidth; // apply the rest position before the plates' own transitions return
      row.classList.remove('is-touring');
      // Snapping would carry the row on to a neighbouring plate if it
      // returned now, so it stays off until the visitor next takes hold.
      row.classList.add('is-free');
      row.addEventListener('touchstart', function free() {
        row.classList.remove('is-free'); row.removeEventListener('touchstart', free);
      }, { passive: true });
      ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { row.removeEventListener(ev, stop); });
      if (done) done();
    }
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { row.addEventListener(ev, stop, { passive: true }); });

    function lightPass() {
      if (!light) return;
      var rb = row.getBoundingClientRect(), mid = rb.left + rb.width / 2;
      kids.forEach(function (it) {
        if (it.__lit || !it.classList.contains('mnr-item')) return;
        var r = it.getBoundingClientRect();
        if (r.left < mid && r.right > mid) {
          it.__lit = true;
          it.classList.remove('is-caught'); void it.offsetWidth; it.classList.add('is-caught');
        }
      });
    }
    function glide(from, to, next) {
      var dist = Math.abs(to - from), T = duration(dist), f = profile(T, RAMP), t0 = performance.now();
      (function step(now) {
        if (stopped) return;
        var t = (now - t0) / 1000;
        place(from + (to - from) * f(t));
        lightPass();
        if (t < T) raf = requestAnimationFrame(step); else next();
      })(t0);
    }

    // Where the row's own snapping would settle on the current page's
    // plate, so nothing moves when snapping returns at the end.
    var start = x, back = 0;
    var cur = row.querySelector('[aria-current="page"]');
    if (cur) {
      var off = rtl ? (row.getBoundingClientRect().right - cur.getBoundingClientRect().right)
                    : (cur.getBoundingClientRect().left - row.getBoundingClientRect().left);
      back = Math.max(0, Math.min(max, start + off - 16));
      row.scrollLeft = sign * back; back = Math.abs(row.scrollLeft);
    }
    row.classList.add('is-touring');
    row.scrollLeft = 0;
    place(start);
    glide(start, max, function () {
      timer = setTimeout(function () {
        if (onTurn) onTurn();
        glide(max, back, stop);
      }, REST);
    });
  }

  function begin() {
    if (reduced()) return;
    if (ribbon.scrollWidth - ribbon.clientWidth < 24) return; // desktop: the row fits
    tiles.forEach(function (t) { t.__lit = false; });
    var quick = document.querySelector('.mobile-quick-row');
    // One movement at a time: the crimson row begins its own drift only
    // as the plates turn for home.
    tour(ribbon, true, function () { if (quick) tour(quick, false, null, null); }, null);
  }

  function whenReady(fn) {
    // Let the gold curtain lift, and the page settle, first.
    var wait = 1600;
    if (document.readyState === 'complete') setTimeout(fn, wait);
    else window.addEventListener('load', function () { setTimeout(fn, wait); }, { once: true });
  }
  whenReady(begin);
})();
