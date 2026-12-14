/* The CLEVER showcase (css/site.css, "THE CLEVER SHOWCASE"). Turns the six
   value cards into a row of jewelled letters with a travelling bead and a
   panel that opens each value in turn. It turns on its own only while on
   screen, and stops for good once a reader chooses a letter. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEP = 6000;
  document.querySelectorAll('[data-clv]').forEach(function (root) {
    var items = [].slice.call(root.querySelectorAll('.sx-clv-i'));
    if (items.length !== 6) return;
    var list = root.querySelector('.sx-clv-list');
    var track = document.createElement('li');
    track.className = 'sx-clv-track';
    track.setAttribute('aria-hidden', 'true');
    track.innerHTML = '<span class="sx-clv-bead"></span>';
    list.appendChild(track);
    root.classList.add('is-live');
    root.style.setProperty('--clv-t', STEP + 'ms');
    var cur = -1, timer = null, visible = false, held = false, chosen = false;

    function show(i) {
      if (i === cur) return;
      cur = i;
      items.forEach(function (li, k) {
        var on = k === i;
        li.classList.toggle('is-on', on);
        li.querySelector('.sx-clv-l').setAttribute('aria-pressed', on ? 'true' : 'false');
        li.querySelector('.sx-clv-body').setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      root.style.setProperty('--i', i);
      restartTimer();
    }
    function restartTimer() {
      clearTimeout(timer);
      root.classList.remove('is-playing');
      if (reduce || chosen || held || !visible) return;
      void root.offsetWidth;
      root.classList.add('is-playing');
      timer = setTimeout(function () { show((cur + 1) % items.length); }, STEP);
    }
    items.forEach(function (li, k) {
      var b = li.querySelector('.sx-clv-l');
      b.addEventListener('click', function () { chosen = true; show(k); restartTimer(); });
      b.addEventListener('keydown', function (e) {
        var rtl = getComputedStyle(root).direction === 'rtl';
        var d = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        var n = (k + d + items.length) % items.length;
        chosen = true; show(n); items[n].querySelector('.sx-clv-l').focus();
      });
    });
    root.addEventListener('mouseenter', function () { held = true; restartTimer(); });
    root.addEventListener('mouseleave', function () { held = false; restartTimer(); });
    root.addEventListener('focusin', function () { held = true; restartTimer(); });
    root.addEventListener('focusout', function () { held = false; restartTimer(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          visible = e.isIntersecting;
          if (visible) root.classList.add('is-in');
          restartTimer();
        });
      }, { threshold: 0.35 }).observe(root);
    } else { visible = true; root.classList.add('is-in'); }
    show(0);
  });
})();
