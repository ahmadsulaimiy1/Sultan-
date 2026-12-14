/* Instant pages. Browsers that support speculation rules (Chrome, Edge,
   Samsung Internet, Opera) prerender the next page from the rules in the
   page head, so it opens at once. For other browsers (Safari, Firefox)
   this prefetches a page the moment the reader shows intent: a finger on
   a link, a pointer resting on it, or a link coming into view on a slow
   reading pace. A prefetched page is still the live page, fetched fresh;
   nothing is served stale. Portal, API and download links are left alone. */
(function () {
  'use strict';
  var supportsRules = window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules');
  if (supportsRules) return;
  var conn = navigator.connection;
  if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
  var done = Object.create(null);
  var MAX = 40;
  var count = 0;

  function eligible(a) {
    if (!a || !a.href || a.target && a.target !== '_self') return null;
    if (a.hasAttribute('download') || a.getAttribute('rel') === 'nofollow') return null;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    if (/^\/(api|portal)\//.test(u.pathname)) return null;
    if (/\.(pdf|zip|docx?|xlsx?|png|jpe?g|webp|mp4)$/i.test(u.pathname)) return null;
    if (u.pathname === location.pathname && u.search === location.search) return null;
    return u.origin + u.pathname + u.search;
  }

  function prefetch(url) {
    if (done[url] || count >= MAX) return;
    done[url] = true; count++;
    var l = document.createElement('link');
    l.rel = 'prefetch';
    l.href = url;
    l.as = 'document';
    document.head.appendChild(l);
  }

  var timer = 0;
  document.addEventListener('touchstart', function (e) {
    var url = eligible(e.target.closest && e.target.closest('a[href]'));
    if (url) prefetch(url);
  }, { passive: true, capture: true });
  document.addEventListener('mouseover', function (e) {
    var url = eligible(e.target.closest && e.target.closest('a[href]'));
    if (!url) return;
    clearTimeout(timer);
    timer = setTimeout(function () { prefetch(url); }, 65);
  }, { passive: true, capture: true });
  document.addEventListener('mouseout', function () { clearTimeout(timer); }, { passive: true, capture: true });

  // The main menu tiles and the red band are the likeliest next pages: fetch
  // them quietly once the page has settled.
  function idle(fn) { (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(fn); }
  window.addEventListener('load', function () {
    idle(function () {
      var links = document.querySelectorAll('.mobile-nav-ribbon a[href], .mobile-quick-row a[href]');
      for (var i = 0; i < links.length && i < 16; i++) {
        var url = eligible(links[i]);
        if (url) prefetch(url);
      }
    });
  }, { once: true });
})();
