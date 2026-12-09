/* Marks the header box for the section the visitor is in (aria-current),
   so the menu grid doubles as wayfinding. Longest matching path wins. */
(function () {
  var path = location.pathname.replace(/^\/(ar|fr|yo)(?=\/)/, '');
  if (path === '/' || path === '') return;
  var best = null, bestLen = 0;
  document.querySelectorAll('.mnr-item[href]').forEach(function (a) {
    var href = a.getAttribute('href').replace(/^\/(ar|fr|yo)(?=\/)/, '');
    if (href.length > 1 && path.indexOf(href) === 0 && href.length > bestLen) { best = a; bestLen = href.length; }
  });
  if (best) best.setAttribute('aria-current', 'page');
})();
