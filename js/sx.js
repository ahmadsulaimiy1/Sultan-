/* Narrative-page motion (editorial bible v3.0, §9): one entrance, once. */
(function () {
  var root = document.querySelector('.sx');
  if (!root || !('IntersectionObserver' in window)) return;
  var items = root.querySelectorAll('.sx-rv, .sx-wipe');
  root.classList.add('is-ready');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  items.forEach(function (el) { io.observe(el); });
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
