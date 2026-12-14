/* The choice between the full design and the phone layout, on phones.
   The head script has already laid the page out (data-view="full" or
   "phone"); this offers the choice once, as a small sheet, and keeps a
   lasting switch in the footer. A choice is remembered on this device.
   Changing it reloads the page in place, at the same scroll position. */
(function () {
  'use strict';
  var d = document.documentElement;
  if (!d.hasAttribute('data-view-able')) return;
  var ar = (d.getAttribute('lang') || '').slice(0, 2) === 'ar';
  var T = ar ? {
    title: 'التصميم الكامل',
    body: 'تتصفّح الموقع بتصميمه الكامل كما يظهر على الحاسوب. يمكنك التكبير بإصبعين، أو التحويل إلى عرض الهاتف لنصٍّ أكبر.',
    keep: 'الإبقاء على التصميم الكامل',
    phone: 'عرض الهاتف',
    toPhone: 'التحويل إلى عرض الهاتف',
    toFull: 'عرض التصميم الكامل',
    close: 'إغلاق'
  } : {
    title: 'The full design',
    body: 'You are viewing the website in its full design, as it appears on a computer. Pinch to zoom, or switch to the phone layout for larger text.',
    keep: 'Keep the full design',
    phone: 'Phone layout',
    toPhone: 'Switch to the phone layout',
    toFull: 'View the full design',
    close: 'Close'
  };
  var view = d.getAttribute('data-view');
  var store = window.localStorage;

  function choose(v) {
    try { store.setItem('shrsView', v); } catch (e) {}
    if ((v === 'phone') === (view === 'phone')) return;
    try { sessionStorage.setItem('shrsViewY', String(window.scrollY / Math.max(1, document.body.scrollHeight))); } catch (e) {}
    // Drop a ?view= left in the address, so it cannot undo this choice.
    var u = location.pathname + location.search.replace(/([?&])view=(phone|full)&?/, '$1').replace(/[?&]$/, '') + location.hash;
    location.replace(u);
  }

  // Back where the reader was, after a switch.
  try {
    var y = sessionStorage.getItem('shrsViewY');
    if (y) {
      sessionStorage.removeItem('shrsViewY');
      window.addEventListener('load', function () {
        setTimeout(function () { window.scrollTo(0, parseFloat(y) * document.body.scrollHeight); }, 120);
      }, { once: true });
    }
  } catch (e) {}

  // The lasting switch, at the foot of every page.
  var seal = document.querySelector('.foot-seal');
  if (seal) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'fs-view';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
      (view === 'phone'
        ? '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 17v3"/>'
        : '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>') +
      '</svg><span>' + (view === 'phone' ? T.toFull : T.toPhone) + '</span>';
    b.addEventListener('click', function () { choose(view === 'phone' ? 'full' : 'phone'); });
    seal.appendChild(b);
  }

  // The sheet: once, on a first visit in the full design.
  var asked = null;
  try { asked = store.getItem('shrsView'); } catch (e) {}
  if (view !== 'full' || asked) return;

  function sheet() {
    var s = document.createElement('div');
    s.className = 'view-sheet';
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-modal', 'false');
    s.setAttribute('aria-labelledby', 'view-sheet-t');
    s.innerHTML =
      '<div class="vs-card">' +
        '<button type="button" class="vs-x" aria-label="' + T.close + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>' +
        '<div class="vs-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="15" height="10.5" rx="1.4"/><path d="M7 18.5h6M10 15v3.5"/><rect x="16" y="9" width="5.5" height="11" rx="1.3"/></svg></div>' +
        '<p class="vs-t" id="view-sheet-t">' + T.title + '</p>' +
        '<p class="vs-b">' + T.body + '</p>' +
        '<div class="vs-a">' +
          '<button type="button" class="vs-keep">' + T.keep + '</button>' +
          '<button type="button" class="vs-phone">' + T.toPhone + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(s);
    function close(v) {
      try { store.setItem('shrsView', v); } catch (e) {}
      s.classList.remove('is-in');
      setTimeout(function () { s.remove(); }, 600);
    }
    s.querySelector('.vs-keep').addEventListener('click', function () { close('full'); });
    s.querySelector('.vs-x').addEventListener('click', function () { close('full'); });
    s.querySelector('.vs-phone').addEventListener('click', function () { choose('phone'); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add('is-in'); }); });
  }
  // After the opening has played and the reader has seen the design.
  var go = function () { setTimeout(sheet, 3200); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
})();
