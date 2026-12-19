/* The choice between the full design and the phone layout, on phones and
   small tablets. The head script (id="shrs-view-boot", on every page, the
   portal, admission and prospectus pages included) has already laid the page
   out as data-view="full" or "phone". This file:
     - puts a small two-way switch in the top bar, beside language and
       Personalise (or in a corner pill on pages without the top bar);
     - keeps a switch at the foot of the site's pages;
     - shows a short sheet once, on a first visit in the full design;
   and changes between the two layouts in place, without reloading the page,
   keeping the reader at the same point. The choice is remembered on this
   device and holds on every page. Styles: css/view-mode.css. */
(function () {
  'use strict';
  var d = document.documentElement;
  if (!d.hasAttribute('data-view-able')) return;
  if (window.__shrsViewMode) return;
  window.__shrsViewMode = true;

  var DESKTOP_W = 1100;
  var ar = (d.getAttribute('lang') || '').slice(0, 2) === 'ar' || d.getAttribute('dir') === 'rtl';
  var T = ar ? {
    label: 'طريقة العرض',
    full: 'التصميم الكامل',
    phone: 'عرض الهاتف',
    title: 'التصميم الكامل',
    body: 'تتصفّح الموقع بتصميمه الكامل كما يظهر على الحاسوب. يمكنك التكبير بإصبعين، أو التحويل إلى عرض الهاتف في أي وقت من المفتاح الصغير أعلى الصفحة.',
    keep: 'الإبقاء على التصميم الكامل',
    toPhone: 'التحويل إلى عرض الهاتف',
    toFull: 'عرض التصميم الكامل',
    pTitle: 'عرض الهاتف',
    pBody: 'تتصفّح الموقع بتخطيط الهاتف المبسّط. يمكنك الانتقال إلى التصميم الكامل كما يظهر على الحاسوب في أي وقت من المفتاح الصغير أعلى الصفحة.',
    keepPhone: 'الإبقاء على عرض الهاتف',
    close: 'إغلاق'
  } : {
    label: 'Display',
    full: 'Full design',
    phone: 'Phone layout',
    title: 'The full design',
    body: 'You are viewing the website in its full design, as it appears on a computer. Pinch to zoom, or switch to the phone layout at any time with the small switch at the top of the page.',
    keep: 'Keep the full design',
    toPhone: 'Switch to the phone layout',
    toFull: 'View the full design',
    pTitle: 'The phone layout',
    pBody: 'You are viewing the website in its phone layout. You can switch to the full design, as it appears on a computer, at any time with the small switch at the top of the page.',
    keepPhone: 'Keep the phone layout',
    close: 'Close'
  };
  var ICON_FULL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 17v3"/></svg>';
  var ICON_PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>';
  var store = window.localStorage;

  function current() { return d.getAttribute('data-view') === 'phone' ? 'phone' : 'full'; }

  function setZoom() {
    if (current() !== 'full') { d.style.removeProperty('--vz'); return; }
    var land = window.matchMedia && matchMedia('(orientation: landscape)').matches;
    var dev = land ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    d.style.setProperty('--vz', Math.max(1, DESKTOP_W / dev).toFixed(3));
  }
  window.addEventListener('orientationchange', function () { setTimeout(setZoom, 300); });

  // Change the layout in place: the viewport, the marker the styles read and
  // the scale of the controls; then return the reader to the same point.
  function apply(v, remember) {
    if (remember !== false) {
      try { store.setItem('shrsView', v); } catch (e) {}
      // A cookie as well: some in-app browsers (WhatsApp, Instagram) clear
      // local storage between visits, and the choice must still hold.
      try { document.cookie = 'shrsView=' + v + ';path=/;max-age=31536000;SameSite=Lax'; } catch (e) {}
    }
    if (v === current()) { sync(); return; }
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var ratio = window.scrollY / max;
    var m = document.querySelector('meta[name="viewport"]');
    if (m) m.setAttribute('content', v === 'phone' ? 'width=device-width, initial-scale=1.0' : 'width=' + DESKTOP_W);
    d.setAttribute('data-view', v);
    if (window.__shrsSizes) window.__shrsSizes();
    setZoom();
    sync();
    // Drop a ?view= left in the address, so a reload keeps this choice.
    if (/[?&]view=(phone|full)\b/.test(location.search) && window.history && history.replaceState) {
      var q = location.search.replace(/([?&])view=(phone|full)&?/, '$1').replace(/[?&]$/, '');
      try { history.replaceState(history.state, '', location.pathname + q + location.hash); } catch (e) {}
    }
    // Most browsers re-lay the page the moment the viewport changes. Some
    // phone browsers do not; there the page is reloaded once, under the gold
    // curtain, so the switch always takes effect.
    setTimeout(function () {
      var w = window.innerWidth, dev = Math.min(screen.width, screen.height);
      var land = window.matchMedia && matchMedia('(orientation: landscape)').matches;
      if (land) dev = Math.max(screen.width, screen.height);
      var ok = v === 'phone' ? w <= dev + 40 : w >= DESKTOP_W - 40;
      if (ok) { try { sessionStorage.removeItem('shrsVmTried'); } catch (e) {} return; }
      // Tried once already and the browser still refuses: it is set to
      // "Desktop site". Say so, rather than reloading in a loop.
      var tried = null;
      try { tried = sessionStorage.getItem('shrsVmTried'); } catch (e) {}
      if (v === 'phone' && tried === 'phone') { forcedDesktop(); return; }
      try { sessionStorage.setItem('shrsVmTried', v); } catch (e) {}
      try { sessionStorage.setItem('shrsSweep', String(Date.now())); } catch (e) {}
      var b = document.createElement('div'); b.className = 'at-sweep is-on'; b.setAttribute('aria-hidden', 'true');
      document.body.appendChild(b);
      setTimeout(function () { location.reload(); }, 240);
    }, 450);
    var settle = function () {
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      // A row of tiles scrolled sideways for the narrow layout returns to its
      // start once it fits the wider one.
      [].forEach.call(document.querySelectorAll('.mobile-nav-ribbon'), function (r) {
        if (r.scrollWidth - r.clientWidth < 24) r.scrollLeft = 0;
      });
      var mx = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, Math.round(ratio * mx));
    };
    requestAnimationFrame(function () { requestAnimationFrame(settle); });
    setTimeout(settle, 350);
  }

  // ---- the display switch, in the top bar beside language and Personalise
  var toggle;
  function mountToggle() {
    toggle = document.createElement('div');
    toggle.className = 'vm-toggle';
    toggle.setAttribute('role', 'group');
    toggle.setAttribute('aria-label', T.label);
    toggle.innerHTML =
      '<span class="vm-thumb" aria-hidden="true"></span>' +
      '<button type="button" data-v="full" aria-label="' + T.full + '" title="' + T.full + '">' + ICON_FULL + '</button>' +
      '<button type="button" data-v="phone" aria-label="' + T.phone + '" title="' + T.phone + '">' + ICON_PHONE + '</button>';
    toggle.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]');
      if (b) apply(b.getAttribute('data-v'));
    });
    // It sits at the right-hand end of the date and prayer strip, the second
    // band of the header, so the contact bar above keeps its own line.
    var host = document.querySelector('.pc-islamic-strip-inner');
    if (host) {
      toggle.classList.add('vm-in-strip');
      host.appendChild(toggle);
      document.documentElement.classList.add('vm-has-strip');
      // The strip can be switched off in Personalise; the switch must not
      // vanish with it, so it falls back to the small corner pill.
      setTimeout(function () {
        var strip = host.closest('.pc-islamic-strip');
        if (strip && strip.offsetHeight === 0) {
          toggle.classList.remove('vm-in-strip');
          var f2 = document.createElement('div');
          f2.className = 'vm-float';
          f2.appendChild(toggle);
          document.body.appendChild(f2);
        }
      }, 1500);
    } else {
      var f = document.createElement('div');
      f.className = 'vm-float';
      f.appendChild(toggle);
      document.body.appendChild(f);
    }
  }

  // ---- the switch at the foot of the site's pages
  var footBtn;
  function foot() {
    var seal = document.querySelector('.foot-seal');
    if (!seal) return;
    footBtn = document.createElement('button');
    footBtn.type = 'button';
    footBtn.className = 'fs-view';
    footBtn.addEventListener('click', function () { apply(current() === 'phone' ? 'full' : 'phone'); });
    seal.appendChild(footBtn);
  }

  function sync() {
    var v = current();
    if (toggle) {
      toggle.setAttribute('data-on', v);
      [].forEach.call(toggle.querySelectorAll('button[data-v]'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false');
      });
    }
    if (footBtn) footBtn.innerHTML = (v === 'phone' ? ICON_FULL : ICON_PHONE) + '<span>' + (v === 'phone' ? T.toFull : T.toPhone) + '</span>';
  }

  // ---- the sheet: at the start of each visit, in either layout
  function sheet() {
    if (document.querySelector('.vm-note, .view-sheet')) return;
    var ph = current() === 'phone';
    var s = document.createElement('div');
    s.className = 'view-sheet';
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-modal', 'false');
    s.setAttribute('aria-labelledby', 'view-sheet-t');
    s.innerHTML =
      '<div class="vs-card">' +
        '<button type="button" class="vs-x" aria-label="' + T.close + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>' +
        '<div class="vs-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="15" height="10.5" rx="1.4"/><path d="M7 18.5h6M10 15v3.5"/><rect x="16" y="9" width="5.5" height="11" rx="1.3"/></svg></div>' +
        '<p class="vs-t" id="view-sheet-t">' + (ph ? T.pTitle : T.title) + '</p>' +
        '<p class="vs-b">' + (ph ? T.pBody : T.body) + '</p>' +
        '<div class="vs-a">' +
          '<button type="button" class="vs-keep">' + (ph ? T.keepPhone : T.keep) + '</button>' +
          '<button type="button" class="vs-phone">' + (ph ? T.toFull : T.toPhone) + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(s);
    function close(v) {
      apply(v);
      s.classList.remove('is-in');
      setTimeout(function () { s.remove(); }, 600);
    }
    var keepV = ph ? 'phone' : 'full', otherV = ph ? 'full' : 'phone';
    s.querySelector('.vs-keep').addEventListener('click', function () { close(keepV); });
    s.querySelector('.vs-x').addEventListener('click', function () { close(keepV); });
    s.querySelector('.vs-phone').addEventListener('click', function () { close(otherV); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add('is-in'); }); });
  }

  // "Desktop site" (Chrome, Samsung Internet) makes the browser ignore the
  // page's viewport, so the phone layout cannot be applied from the page.
  // The page then keeps the full design and tells the reader how to change
  // the browser setting.
  var T_NOTE = /^ar/.test(d.lang || '') ? {
    h: 'المتصفح على وضع «موقع سطح المكتب»',
    p: 'هذا الوضع يُبقي كل المواقع في تخطيط الحاسوب، فلا يمكن للموقع أن يعرض تخطيط الهاتف. لإيقافه: افتح قائمة المتصفح (⋮) وأزِل العلامة عن «موقع سطح المكتب»، ثم اضغط زر الهاتف مرة أخرى.',
    ok: 'حسناً'
  } : {
    h: 'Your browser is set to \u201cDesktop site\u201d',
    p: 'That setting keeps every website in its computer layout, so this site cannot switch to the phone layout. To turn it off, open your browser menu (\u22ee) and untick \u201cDesktop site\u201d (Samsung Internet: \u201cDesktop version\u201d), then tap the phone icon again.',
    ok: 'Understood'
  };
  function forcedDesktop() {
    try { sessionStorage.removeItem('shrsVmTried'); } catch (e) {}
    try { store.setItem('shrsView', 'full'); document.cookie = 'shrsView=full;path=/;max-age=31536000;SameSite=Lax'; } catch (e) {}
    d.setAttribute('data-view', 'full');
    setZoom(); sync();
    if (document.querySelector('.vm-note')) return;
    var n = document.createElement('div');
    n.className = 'vm-note'; n.setAttribute('role', 'alertdialog'); n.setAttribute('aria-live', 'assertive');
    n.innerHTML = '<b>' + T_NOTE.h + '</b><p>' + T_NOTE.p + '</p><button type="button">' + T_NOTE.ok + '</button>';
    n.querySelector('button').addEventListener('click', function () { n.remove(); });
    document.body.appendChild(n);
  }

  function init() {
    mountToggle();
    foot();
    sync();
    // Arrived in the phone layout, but the browser has laid the page out at
    // desktop width all the same: "Desktop site" is on.
    if (current() === 'phone' && window.innerWidth > Math.max(screen.width, screen.height) + 40) {
      setTimeout(forcedDesktop, 400);
    }
    /* The choice is offered at the start of every visit (once per browsing
       session), whichever layout the reader last chose, and never over the
       portal, a form or the prospectus. */
    if (/^\/(?:[a-z]{2}\/)?(?:portal|admission\/apply|prospectus)\//.test(location.pathname)) return;
    try { if (sessionStorage.getItem('shrsVsShown')) return; sessionStorage.setItem('shrsVsShown', '1'); } catch (e) {}
    var go = function () { setTimeout(sheet, 3200); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init, { once: true });
})();

/* THE GOLD CURTAIN, ON DEPARTURE. A click on a link to another page of the
   site sweeps a band of gold across the screen at once. Nothing is held back:
   the browser starts loading the next page on the same click, and the page
   that opens draws the gold away (partials/head.html, "on arrival"). */
(function () {
  var d = document.documentElement;
  var band = null;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    if (a.closest('[data-personalisation],[data-livery-prompt],[data-adk-app],form,[data-assistant]')) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:|sms:|whatsapp:)/i.test(href)) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin || /^\/api\//.test(url.pathname) || /\.(pdf|docx?|zip|png|jpe?g|webp)$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    // This listener runs after the link's own handlers (bubbling, at the
    // document), so a click they cancelled has already returned above.
    (function () {
      try { sessionStorage.setItem('shrsSweep', String(Date.now())); } catch (err) {}
      if (!band) {
        band = document.createElement('div');
        band.className = 'at-sweep';
        band.setAttribute('aria-hidden', 'true');
        document.body.appendChild(band);
      }
      band.classList.remove('is-on'); void band.offsetWidth; band.classList.add('is-on');
      setTimeout(function () { band && band.classList.remove('is-on'); }, 2500);
    })();
  }, false);
  // Coming back with the Back button shows the page as it was left.
  window.addEventListener('pageshow', function (e) { if (e.persisted && band) band.classList.remove('is-on'); });
})();
