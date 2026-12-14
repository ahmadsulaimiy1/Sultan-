/* Marks the header box for the section the visitor is in (aria-current),
   so the menu grid doubles as wayfinding. Longest matching path wins. */
(function () {
  var path = location.pathname.replace(/^\/(ar|fr|yo)(?=\/)/, '');
  if (path === '/' || path === '') {
    var home = document.querySelector('.mnr-item.mnr-home');
    if (home) home.setAttribute('aria-current', 'page');
    return;
  }
  var best = null, bestLen = 0;
  document.querySelectorAll('.mnr-item[href]').forEach(function (a) {
    var href = a.getAttribute('href').replace(/^\/(ar|fr|yo)(?=\/)/, '');
    // A box also stands for the pages listed in data-also (Media: the
    // gallery, the videos and the press pages).
    [href].concat((a.getAttribute('data-also') || '').split(/\s+/).filter(Boolean)).forEach(function (h) {
      if (h.length > 1 && path.indexOf(h) === 0 && h.length > bestLen) { best = a; bestLen = h.length; }
    });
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
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the light that runs across the foil: a slow drift of the gradient */
  var drift = still ? '' :
    '<animateTransform attributeName="gradientTransform" type="translate" values="-12 -12;12 12;-12 -12" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>';
  svg.innerHTML =
    '<defs>' +
      /* struck gold foil: deep shadow, several bright bands, near-white glints */
      '<linearGradient id="ch-foil" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22" spreadMethod="reflect">' +
        '<stop offset="0" stop-color="#5E4210"/>' +
        '<stop offset=".12" stop-color="#A57C25"/>' +
        '<stop offset=".2" stop-color="#F8E7A8"/>' +
        '<stop offset=".26" stop-color="#D4AF4F"/>' +
        '<stop offset=".38" stop-color="#8A6417"/>' +
        '<stop offset=".5" stop-color="#E9CC7A"/>' +
        '<stop offset=".56" stop-color="#FFF4CC"/>' +
        '<stop offset=".62" stop-color="#C79B3B"/>' +
        '<stop offset=".76" stop-color="#7A5512"/>' +
        '<stop offset=".88" stop-color="#D9B65E"/>' +
        '<stop offset="1" stop-color="#9C7A2A"/>' + drift +
      '</linearGradient>' +
      /* brighter foil for the crimson seal */
      '<linearGradient id="ch-foil-hi" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22" spreadMethod="reflect">' +
        '<stop offset="0" stop-color="#A57C25"/>' +
        '<stop offset=".18" stop-color="#FFF4CC"/>' +
        '<stop offset=".3" stop-color="#E2C46F"/>' +
        '<stop offset=".44" stop-color="#B8923A"/>' +
        '<stop offset=".56" stop-color="#FBE9B0"/>' +
        '<stop offset=".7" stop-color="#C9A24A"/>' +
        '<stop offset=".86" stop-color="#F3DE9A"/>' +
        '<stop offset="1" stop-color="#B8923A"/>' + drift +
      '</linearGradient>' +
      /* emboss: the foil is raised, catches light on its crown and casts a hairline shadow */
      '<filter id="ch-foil-fx" filterUnits="userSpaceOnUse" x="-6" y="-6" width="44" height="44" color-interpolation-filters="sRGB">' +
        '<feGaussianBlur in="SourceAlpha" stdDeviation=".3" result="b"/>' +
        '<feSpecularLighting in="b" surfaceScale="2.4" specularConstant="1.15" specularExponent="24" lighting-color="#FFF7DC" result="s">' +
          '<feDistantLight azimuth="235" elevation="48"/>' +
        '</feSpecularLighting>' +
        '<feComposite in="s" in2="SourceAlpha" operator="in" result="si"/>' +
        '<feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0" result="lit"/>' +
        '<feDropShadow in="lit" dx="0" dy=".55" stdDeviation=".3" flood-color="#3A2A08" flood-opacity=".5"/>' +
      '</filter>' +
    '</defs>';
  document.body.insertBefore(svg, document.body.firstChild);
})();

/* Full Menu: on wider screens the division cards are packed into balanced
   columns (a masonry grid), so the sheet scrolls down rather than spilling
   sideways. Phones keep the single stacked column. */
(function(){
  var nl = document.querySelector('.navlinks');
  if (!nl) return;
  var mq = window.matchMedia('(min-width:720px) and (max-width:2000px)');
  function lay(){
    var cards = nl.querySelectorAll(':scope > .nav-drop, :scope > .nav-drawer-actions');
    if (!nl.classList.contains('open') || !mq.matches){
      if (nl.classList.contains('ch-masonry')){
        nl.classList.remove('ch-masonry');
        cards.forEach(function(c){ c.style.gridRowEnd = ''; });
      }
      return;
    }
    if (!nl.classList.contains('ch-masonry')) nl.classList.add('ch-masonry');
    var gap = parseFloat(getComputedStyle(nl).getPropertyValue('--ch-mgap')) || 24;
    cards.forEach(function(c){
      var m = parseFloat(getComputedStyle(c).marginTop) || 0;
      c.style.gridRowEnd = 'span ' + Math.ceil((c.getBoundingClientRect().height + m + gap) / 2);
    });
  }
  var was = null;
  new MutationObserver(function(){
    var now = nl.classList.contains('open');
    if (now !== was){ was = now; lay(); }
  }).observe(nl, { attributes:true, attributeFilter:['class'] });
  window.addEventListener('resize', lay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
  /* A division opening or closing changes its card's height. The row spans
     above are measured, so they must be measured again, every frame of the
     fold; otherwise an opened card keeps its closed slot and the card below
     is drawn over its links. */
  if ('ResizeObserver' in window){
    var queued = false;
    var ro = new ResizeObserver(function(){
      if (queued || !nl.classList.contains('ch-masonry')) return;
      queued = true;
      requestAnimationFrame(function(){ queued = false; lay(); });
    });
    nl.querySelectorAll(':scope > .nav-drop, :scope > .nav-drawer-actions').forEach(function(c){ ro.observe(c); });
  }
})();
