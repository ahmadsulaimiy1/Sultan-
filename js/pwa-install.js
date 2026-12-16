// Sultan Hanafi Royal Schools — PWA install layer. Registers the
// service worker and surfaces a real "Install App" banner (Android/
// desktop Chrome/Edge) or install instructions (iOS Safari, which has
// no beforeinstallprompt event). This is the concrete, buildable half of
// the Founder's app-architecture directive: one backend, one site,
// installable straight from the browser on any platform, with content
// updates appearing instantly and no reinstall ever required.
(function () {
  'use strict';

  // The outbox sends anything (an admission application) that was made
  // while this device had no connection.
  if ('indexedDB' in window && !window.SHRSOutbox) {
    var ob = document.createElement('script'); ob.src = '/js/outbox.js'; ob.defer = true; document.head.appendChild(ob);
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
      // Keep the whole site on this device so it opens without a connection:
      // ask the worker to refresh its offline copy when the site has changed,
      // or at most twice a day, once the page has settled.
      setTimeout(function () {
        navigator.serviceWorker.ready.then(function (reg) {
          var meta = document.querySelector('meta[name="shrs-build"]');
          var build = meta ? meta.getAttribute('content') : '';
          var last = {}; try { last = JSON.parse(localStorage.getItem('shrsOffline') || '{}'); } catch (e) {}
          if (last.b === build && Date.now() - (last.t || 0) < 12 * 3600e3) return;
          var c = navigator.connection || {};
          var level = (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')) ? 'pages' : 'full';
          var lang = (document.documentElement.lang || 'en').slice(0, 2);
          var w = reg.active || navigator.serviceWorker.controller;
          if (!w) return;
          w.postMessage({ type: 'warm', lang: lang, level: level });
          try { localStorage.setItem('shrsOffline', JSON.stringify({ b: build, t: Date.now() })); } catch (e) {}
        });
      }, 4000);
    });
  }

  var deferredPrompt = null;
  var STORAGE_KEY = 'shrsPwaInstallDismissed', SEEN_KEY = 'shrsPwaInstallSeen';
  var DELAY = 25000, STAY = 16000, REST = 14 * 864e5;

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* Offered quietly: never on arrival, never in the portal or on a form,
     at most once a fortnight, and gone by itself if not wanted. */
  function resting() { return get(STORAGE_KEY) === '1' || (Date.now() - (+get(SEEN_KEY) || 0)) < REST; }
  function busy() {
    var a = document.activeElement;
    return /^\/(portal|admission\/apply|prospectus)\b/.test(location.pathname) || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || !!document.querySelector('.mw.is-in, .view-sheet, .np.is-in');
  }

  var SHARE = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a1 1 0 001 1h12a1 1 0 001-1v-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var STRS = {
    en: { title: 'The Sultan Hanafi app', ios: 'Keep the school one tap away: tap ' + SHARE + ' Share, then <b>Add to Home Screen</b>.', android: 'Keep the school one tap away, with notices and the parent portal to hand.', btn: 'Install', dismiss: 'Not now' },
    ar: { title: 'تطبيق مدارس السلطان حنفي', ios: 'اجعل المدرسة على بُعد لمسة: اضغط ' + SHARE + ' مشاركة، ثم <b>إضافة إلى الشاشة الرئيسية</b>.', android: 'اجعل المدرسة على بُعد لمسة، مع الإعلانات وبوابة أولياء الأمور.', btn: 'تثبيت', dismiss: 'ليس الآن' },
    fr: { title: 'L’application Sultan Hanafi', ios: 'Gardez l’école à portée de doigt : touchez ' + SHARE + ' Partager, puis <b>Sur l’écran d’accueil</b>.', android: 'Gardez l’école à portée de doigt, avec les avis et le portail des parents.', btn: 'Installer', dismiss: 'Plus tard' },
    yo: { title: 'Àpù Sultan Hanafi', ios: 'Ẹ jẹ́ kí ilé-ẹ̀kọ́ wà lárọ̀ọ́wọ́tó: ẹ tẹ ' + SHARE + ' Share, lẹ́yìn náà <b>Add to Home Screen</b>.', android: 'Ẹ jẹ́ kí ilé-ẹ̀kọ́ wà lárọ̀ọ́wọ́tó, pẹ̀lú ìkéde àti ẹnu-ọ̀nà òbí.', btn: 'Fi sórí ẹ̀rọ', dismiss: 'Kì í ṣe báyìí' }
  };

  function buildBanner(S, text, showButton) {
    var banner = document.createElement('div');
    banner.className = 'pwa-install-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', S.title);
    banner.innerHTML =
      '<span class="pwa-crest" aria-hidden="true"><img src="/assets/images/brand-mark-foil.webp" alt="" width="34" height="34"></span>'
      + '<span class="pwa-install-copy"><strong>' + S.title + '</strong><span class="pwa-install-text">' + text + '</span></span>'
      + (showButton ? '<button type="button" class="pwa-install-btn">' + S.btn + '</button>' : '')
      + '<button type="button" class="pwa-install-close" aria-label="' + S.dismiss + '">&times;</button>';
    return banner;
  }
  function present(banner) {
    document.body.appendChild(banner);
    put(SEEN_KEY, String(Date.now()));
    requestAnimationFrame(function () { requestAnimationFrame(function () { banner.classList.add('is-in'); }); });
    var t = setTimeout(function () { hide(banner); }, STAY);
    banner.addEventListener('pointerenter', function () { clearTimeout(t); });
    banner.querySelector('.pwa-install-close').addEventListener('click', function () { put(STORAGE_KEY, '1'); hide(banner); });
  }
  function hide(banner) { banner.classList.remove('is-in'); setTimeout(function () { banner.remove(); }, 500); }
  function later(fn) {
    setTimeout(function wait() { if (busy() || document.hidden) return setTimeout(wait, 8000); fn(); }, DELAY);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (isStandalone() || resting()) return;
    var L = (document.documentElement.lang || 'en').slice(0, 2), S = STRS[L] || STRS.en;

    if (isIOS()) { later(function () { present(buildBanner(S, S.ios, false)); }); return; }

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      later(function () {
        var banner = buildBanner(S, S.android, true);
        present(banner);
        banner.querySelector('.pwa-install-btn').addEventListener('click', function () {
          hide(banner);
          if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; }
        });
      });
    });

    window.addEventListener('appinstalled', function () {
      put(STORAGE_KEY, '1');
      var existing = document.querySelector('.pwa-install-banner');
      if (existing) hide(existing);
    });
  });
})();
