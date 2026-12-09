/* Narrative-page motion (editorial bible v2.1, §5.6): one entrance, once. */
(function () {
  var root = document.querySelector('.sx');
  if (!root) return;
  if (!('IntersectionObserver' in window)) return;
  var items = root.querySelectorAll('.sx-rv');
  root.classList.add('is-ready');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();
