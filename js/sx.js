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
