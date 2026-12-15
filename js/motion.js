/* ===================================================================
   SHRS Motion Layer — engine
   -------------------------------------------------------------------
   Companion to css/motion.css. Handles the parts CSS cannot do alone:
   measuring SVG path lengths, scroll-linked parallax, pointer-tracked
   spotlight and magnetism, and the scroll progress rail.

   Every listener is passive and rAF-throttled; every effect is skipped
   entirely under prefers-reduced-motion, and pointer effects are skipped
   on touch devices where there is no cursor to follow.
   =================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasHover = !(window.matchMedia && window.matchMedia('(hover: none)').matches);

  /* ---- measure SVG paths so CSS can draw them ---- */
  function measure(root) {
    (root || document).querySelectorAll('.mo-draw, .mo-org-line').forEach(function (el) {
      var shapes = el.matches && el.matches('.mo-org-line') ? [el] : el.querySelectorAll('path,circle,rect,line,polyline,polygon');
      Array.prototype.forEach.call(shapes, function (s) {
        if (s.dataset.moLen) return;
        var len = 0;
        try { len = s.getTotalLength ? s.getTotalLength() : 0; } catch (e) { len = 0; }
        if (!len) {
          // circles and rects in some engines report 0 before layout; fall back
          // to a generous constant rather than leaving the shape invisible.
          len = 400;
        }
        s.dataset.moLen = '1';
        s.style.setProperty('--len', Math.ceil(len + 2));
      });
    });
  }

  /* ---- split a heading into word spans so they can rise in sequence ---- */
  function splitWords(el) {
    if (el.dataset.moSplit) return;
    el.dataset.moSplit = '1';
    // A line break inside a heading is the author's own line-setting, and
    // must survive being split into words. Reading textContent alone threw
    // it away, so "Faith and Scholarship,<br>One Inheritance." came back as
    // "Faith and Scholarship,One Inheritance." — the break gone and the two
    // lines run together without even a space between them. The heading is
    // walked instead, and <br> is carried through as itself.
    var parts = [];
    Array.prototype.forEach.call(el.childNodes, function (node) {
      if (node.nodeType === 3) {
        node.nodeValue.replace(/\s+/g, ' ').split(' ').forEach(function (w) {
          if (w) parts.push(w);
        });
      } else if (node.nodeName === 'BR') {
        parts.push('\n');
      } else if (node.textContent) {
        node.textContent.replace(/\s+/g, ' ').split(' ').forEach(function (w) {
          if (w) parts.push(w);
        });
      }
    });
    if (!parts.length) return;

    var sr = document.createElement('span');
    sr.className = 'pr-sr';
    sr.textContent = parts.join(' ').replace(/ ?\n ?/g, ' ');
    el.textContent = '';
    el.appendChild(sr);

    var holder = document.createElement('span');
    holder.setAttribute('aria-hidden', 'true');
    var wordIndex = 0;
    parts.forEach(function (w, i) {
      if (w === '\n') { holder.appendChild(document.createElement('br')); return; }
      var s = document.createElement('span');
      s.textContent = w;
      s.style.setProperty('--w', wordIndex);
      wordIndex += 1;
      holder.appendChild(s);
      if (i < parts.length - 1 && parts[i + 1] !== '\n') {
        holder.appendChild(document.createTextNode(' '));
      }
    });
    el.appendChild(holder);
  }

  /* ---- reveal observer ---- */
  function initReveal() {
    var sel = '.mo-draw, .mo-mask-up, .mo-mask-left, .mo-rise, .mo-words, .mo-shine, .mo-org-line, .mo-org';
    var targets = document.querySelectorAll(sel);
    if (!targets.length) return;
    document.querySelectorAll('.mo-words').forEach(splitWords);
    measure(document);
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('mo-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('mo-in');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---- idle float: desynchronise a grid so it breathes, not pulses ---- */
  function initFloat() {
    if (reduce) return;
    document.querySelectorAll('.mo-float').forEach(function (el, i) {
      el.style.setProperty('--d', (i % 7) * 0.42 + 's');
    });
  }

  /* ---- scroll-linked parallax + progress rail ---- */
  function initScroll() {
    var pars = Array.prototype.slice.call(document.querySelectorAll('.mo-par, .mo-par-img'));
    var rail = document.querySelector('.mo-rail');
    if (reduce || (!pars.length && !rail)) return;
    var ticking = false;
    function frame() {
      ticking = false;
      var vh = window.innerHeight || 1;
      pars.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        // -1 when the element sits below the fold, +1 when it has passed above
        var centre = r.top + r.height / 2;
        var p = (centre - vh / 2) / (vh / 2 + r.height / 2);
        el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
      });
      if (rail) {
        var d = document.documentElement;
        var max = (d.scrollHeight - d.clientHeight) || 1;
        rail.style.setProperty('--sp', Math.max(0, Math.min(1, d.scrollTop / max)).toFixed(4));
      }
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(frame); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    frame();
  }

  /* ---- cursor spotlight over a section ---- */
  function initSpotlight() {
    if (reduce || !hasHover) return;
    document.querySelectorAll('.mo-spot').forEach(function (sec) {
      var raf = null, x = 50, y = 30;
      function apply() {
        raf = null;
        sec.style.setProperty('--sx', x.toFixed(1) + '%');
        sec.style.setProperty('--sy', y.toFixed(1) + '%');
      }
      sec.addEventListener('pointermove', function (e) {
        var r = sec.getBoundingClientRect();
        x = ((e.clientX - r.left) / r.width) * 100;
        y = ((e.clientY - r.top) / r.height) * 100;
        sec.classList.add('is-lit');
        if (raf === null) raf = requestAnimationFrame(apply);
      }, { passive: true });
      sec.addEventListener('pointerleave', function () { sec.classList.remove('is-lit'); });
    });
  }

  /* ---- magnetic buttons ---- */
  function initMagnetic() {
    if (reduce || !hasHover) return;
    document.querySelectorAll('.mo-mag').forEach(function (btn) {
      var raf = null, dx = 0, dy = 0;
      function apply() {
        raf = null;
        btn.style.transform = 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px)';
      }
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var strength = parseFloat(btn.getAttribute('data-mag') || '7');
        dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * strength;
        dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * strength;
        btn.classList.add('is-pulled');
        if (raf === null) raf = requestAnimationFrame(apply);
      }, { passive: true });
      btn.addEventListener('pointerleave', function () {
        btn.classList.remove('is-pulled');
        btn.style.transform = '';
      });
    });
  }


  /* ---- raking light ----
     Real gilt has no fixed highlight; the bright band moves with the viewer.
     We publish the pointer's position on the document element and let every
     gold surface read it, so the sheen travels as the reader does. One rAF
     per move, two custom properties, no per-element work. */
  function initRake() {
    if (reduce || !hasHover) return;
    var raf = null, gx = 50, gy = 50;
    function apply() {
      raf = null;
      var r = document.documentElement;
      r.style.setProperty('--gx', gx.toFixed(1));
      r.style.setProperty('--gy', gy.toFixed(1));
    }
    window.addEventListener('pointermove', function (e) {
      gx = (e.clientX / (window.innerWidth || 1)) * 100;
      gy = (e.clientY / (window.innerHeight || 1)) * 100;
      if (raf === null) raf = requestAnimationFrame(apply);
    }, { passive: true });
  }

  function init() {
    initReveal();
    initRake();
    initFloat();
    initScroll();
    initSpotlight();
    initMagnetic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();

/* ===================================================================
   SHRS Interaction Sound
   -------------------------------------------------------------------
   A short, soft confirmation tone on deliberate interactions — the
   banking-app "tick". Synthesised with WebAudio rather than shipping an
   audio file, so it costs nothing to download and can be tuned here.

   Rules it obeys: nothing is created until the visitor's first gesture
   (browsers require this, and it means a page never makes noise at a
   visitor unprompted); it fires only on genuine controls, never on
   scroll or hover; it is quiet by design; and a persistent toggle sits
   in the corner so it can be silenced for good on that device.
   =================================================================== */
(function () {
  'use strict';
  var KEY = 'shrsSound';
  var enabled = (function () {
    try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; }
  })();
  var ctx = null;

  function ensureCtx() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }

  /* A small palette rather than one sound. Each voice is a short additive
     figure — a couple of partials with a fast exponential decay — chosen so
     the ear can tell an action apart from a confirmation apart from a
     refusal, without any of them becoming a novelty. Frequencies sit in a
     just-intoned relationship so two firing close together never beat. */
  var VOICES = {
    // a light contact: cards, chips, tiles
    soft:    { partials: [[880, .026], [1320, .016]], type: 'triangle', spread: .012, decay: .15 },
    // a deliberate press: primary buttons and links
    firm:    { partials: [[1180, .032], [1760, .022]], type: 'triangle', spread: .014, decay: .18 },
    // something opening: an accordion, a stage, a detail panel
    open:    { partials: [[740, .026], [988, .022], [1318, .014]], type: 'sine', spread: .028, decay: .20 },
    // the same thing closing — the figure inverted
    close:   { partials: [[1318, .022], [988, .018], [740, .014]], type: 'sine', spread: .026, decay: .17 },
    // navigation away from the page
    nav:     { partials: [[660, .026], [990, .020], [1320, .013]], type: 'triangle', spread: .034, decay: .22 },
    // a verified result: a rising major triad, the only voice allowed to sing
    success: { partials: [[784, .030], [988, .026], [1175, .022], [1568, .016]], type: 'sine', spread: .075, decay: .38 },
    // a refusal: low, flat, brief. Never harsh.
    deny:    { partials: [[196, .030], [233, .022]], type: 'sine', spread: .055, decay: .30 },
    // the toggle acknowledging itself
    toggle:  { partials: [[1046, .028], [1568, .018]], type: 'triangle', spread: .016, decay: .16 }
  };

  function play(name) {
    if (!enabled) return;
    var v = VOICES[name] || VOICES.soft;
    var c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    var t = c.currentTime;
    v.partials.forEach(function (pair, i) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = v.type;
      o.frequency.setValueAtTime(pair[0], t);
      var at = t + i * v.spread;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, pair[1]), at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + v.decay);
      o.connect(g); g.connect(c.destination);
      o.start(at);
      o.stop(at + v.decay + 0.05);
    });
  }
  function tick(kind) { play(kind === 'firm' ? 'firm' : 'soft'); }

  /* Cinematic voices: built from shaped noise and a few partials. A camera
     shutter (two blades, a mirror and a soft thunk), a slow-motion swell, a
     glass chime for primary buttons, a short wooden tap for cards, and a
     whoosh for a turning deck. Auto-playing slides use them only after the
     visitor has touched the page, only while the slider is on screen, and
     always quieter than a deliberate click. */
  var noiseBuf = null, armed = false;
  function noise(c) {
    if (noiseBuf) return noiseBuf;
    var len = Math.floor(c.sampleRate * 1.2), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return (noiseBuf = b);
  }
  function burst(c, at, dur, f, q, gain, type, f2) {
    var src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise(c); flt.type = type || 'bandpass'; flt.frequency.setValueAtTime(f, at); flt.Q.value = q;
    if (f2) flt.frequency.exponentialRampToValueAtTime(f2, at + dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + Math.min(.012, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(flt); flt.connect(g); g.connect(c.destination); src.start(at, Math.random() * .5); src.stop(at + dur + .05);
  }
  function tone(c, at, f, gain, dur, type, f2) {
    var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + .008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(c.destination); o.start(at); o.stop(at + dur + .05);
  }
  var FX = {
    shutter: function (c, t, v) { burst(c, t, .045, 3800, 1.4, .09 * v); tone(c, t + .004, 150, .05 * v, .06, 'triangle', 70);
      burst(c, t + .085, .06, 2600, 1.1, .07 * v); burst(c, t + .09, .18, 900, .7, .025 * v, 'lowpass'); },
    cine: function (c, t, v) { burst(c, t, 1.1, 300, .6, .035 * v, 'bandpass', 1400); tone(c, t, 98, .03 * v, 1.4);
      tone(c, t + .05, 147, .02 * v, 1.3); tone(c, t + .75, 1568, .016 * v, 1.2); tone(c, t + .78, 2349, .008 * v, 1.0); },
    whoosh: function (c, t, v) { burst(c, t, .42, 500, .9, .045 * v, 'bandpass', 2600); tone(c, t + .3, 1318, .008 * v, .3); },
    chime: function (c, t, v) { tone(c, t, 1046, .03 * v, .7); tone(c, t + .004, 2093 * 1.004, .016 * v, .55);
      tone(c, t + .008, 3136 * 1.01, .007 * v, .4); tone(c, t, 523, .012 * v, .5); },
    tap: function (c, t, v) { tone(c, t, 520, .03 * v, .09, 'triangle', 380); burst(c, t, .03, 2400, 2, .02 * v); },
    /* a quick double release, as a camera firing two frames */
    burst2: function (c, t, v) { FX.shutter(c, t, v * .9); FX.shutter(c, t + .16, v * .7); }
  };
  function level() {
    var l = document.documentElement.getAttribute('data-pc-soundlvl');
    return l === 'soft' ? .5 : l === 'rich' ? 1.6 : 1;
  }
  function fx(name, vol) {
    if (!enabled || !FX[name]) return;
    var c = ensureCtx(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    FX[name](c, c.currentTime + .01, (vol || 1) * level());
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { if (armed) return; armed = true; var c = ensureCtx(); if (c && c.state === 'suspended') c.resume(); }, { passive: true, capture: true });
  });
  window.SHRSSound = {
    play: function (n) { if (FX[n]) fx(n, 1); else play(n); },
    auto: function (n) { if (armed && !document.hidden && document.documentElement.getAttribute('data-pc-photosound') !== 'off') fx(n, .85); }
  };

  var FIRM = '.pr-btn, .btn, .btn-gold, .ic-cta, .adm-enquiry-btn, .idc-flip';
  var SOFT = '.pr-chip, .pr-committee, .pr-card, .pr-person, .pr-org-node, .ic-dot, .el-voices-btn, .pr-outcome, .pr-doc';
  var TOGGLES = '.faq-question, .flow-stage, [aria-expanded], details > summary';

  document.addEventListener('click', function (e) {
    if (!enabled) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-sound-toggle]')) return;

    // a control that opens and closes gets two different voices, so the ear
    // learns the state as quickly as the eye
    var tog = t.closest(TOGGLES);
    if (tog) {
      var wasOpen = tog.getAttribute('aria-expanded') === 'true' || tog.classList.contains('is-open') || (tog.tagName === 'SUMMARY' && tog.parentNode.open);
      play(wasOpen ? 'close' : 'open');
      return;
    }
    // a link that leaves the page announces the departure
    var link = t.closest('a[href]');
    if (link) {
      var href = link.getAttribute('href') || '';
      var leaves = href && href.charAt(0) !== '#' && !link.hasAttribute('download');
      if (leaves && t.closest('.sx-btn, .sx-adm-btn')) { fx('chime', 1); return; }
      if (leaves && t.closest(FIRM)) { play('firm'); return; }
      if (leaves) { play('nav'); return; }
    }
    if (t.closest('.sx-btn')) fx('chime', 1);
    else if (t.closest(FIRM)) play('firm');
    else if (t.closest(SOFT)) play('soft');
    else if (t.closest('.sx-dk, .sx-peace li, .sx-card, .sx-tile, .sx-reel-t, .sx-deck-d')) fx('tap', 1);
  }, { passive: true });

  // A verification result announces itself: sung if the record is good,
  // low and brief if it is not. Read from what the verifier printed, never
  // decided here.
  document.querySelectorAll('[data-identity-verify-result],[data-certificate-verify-result],[data-receipt-verify-result],[data-graduation-document-verify-result]').forEach(function (box) {
    new MutationObserver(function () {
      var txt = (box.textContent || '').toLowerCase();
      if (!txt.trim()) return;
      if (box.dataset.soundDone === txt) return;
      box.dataset.soundDone = txt;
      if (/checking|verifying/.test(txt)) return;
      if (/\bactive\b|genuine|valid|verified/.test(txt)) play('success');
      else if (/not found|revok|invalid|error|expired|tamper/.test(txt)) play('deny');
    }).observe(box, { childList: true, subtree: true });
  });

  /* the toggle */

  // The floating toggle is retired: interface sound is a preference, and
  // preferences belong in the Personalisation Centre, where this one now
  // lives alongside typeface, leading, contrast and the rest. The module
  // still listens for the preference so a change takes effect at once,
  // without a reload.
  function mountNothing() {
    window.addEventListener('shrs:sound-off', function () { enabled = false; });
    window.addEventListener('shrs:sound-on', function () { enabled = true; });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountNothing);
  } else { mountNothing(); }
})();
