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

/* Gold foil for the menu icons. One gradient, defined once, that every
   icon stroke can reference as url(#ch-foil). userSpaceOnUse in the
   icons' own 24x24 space, so straight horizontal strokes still get it
   (a bounding-box gradient collapses on a zero-height line). The
   container is sized to nothing, not display:none, so browsers still
   resolve the reference. Without script the icons fall back to solid gold. */
(function () {
  if (document.getElementById('ch-foil')) return;
  var ns = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  svg.innerHTML =
    '<defs>' +
      '<linearGradient id="ch-foil" gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="21" y2="22">' +
        '<stop offset="0" stop-color="#7A5A18"/>' +
        '<stop offset=".22" stop-color="#B8923A"/>' +
        '<stop offset=".38" stop-color="#F3DE9A"/>' +
        '<stop offset=".5" stop-color="#C9A24A"/>' +
        '<stop offset=".68" stop-color="#8C6B22"/>' +
        '<stop offset=".84" stop-color="#E2C46F"/>' +
        '<stop offset="1" stop-color="#8A6A1F"/>' +
      '</linearGradient>' +
      '<linearGradient id="ch-foil-hi" gradientUnits="userSpaceOnUse" x1="3" y1="2" x2="21" y2="22">' +
        '<stop offset="0" stop-color="#C9A24A"/>' +
        '<stop offset=".3" stop-color="#F6E3A4"/>' +
        '<stop offset=".5" stop-color="#E2C46F"/>' +
        '<stop offset=".72" stop-color="#C9A24A"/>' +
        '<stop offset="1" stop-color="#F3DE9A"/>' +
      '</linearGradient>' +
    '</defs>';
  document.body.insertBefore(svg, document.body.firstChild);
})();
