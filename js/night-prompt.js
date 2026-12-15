/* The Day / Night invitation.

   The Day edition is the default on every device; Night is a choice. Now and then (never more than once in five days, and never in the
   middle of a form) a small card asks whether the edition suits the hour:

   - the phone is in dark mode, the site in Day       -> try Night?
   - Day edition, but it is evening or night locally  -> try Night?
   - Night edition in the middle of the day           -> back to Day?

   A choice is kept; closing the card is respected for the five days. */
(function () {
  'use strict';
  var KEY = 'shrsNightAsked';
  var GAP = 5 * 24 * 3600 * 1000;
  var html = document.documentElement;
  if (/^\/(?:[a-z]{2}\/)?(?:portal|admission\/apply|prospectus)\//.test(location.pathname)) return;

  var T = {
    en: {
      auto: ['Your phone is in dark mode', 'A Night edition of the site is available, designed to be easier on the eyes after sunset.', 'Switch to Night', 'Stay in Day'],
      eve: ['Reading after dark?', 'The Night edition is gentler on the eyes in the evening.', 'Switch to Night', 'Stay in Day'],
      day: ['It is daytime', 'The Day edition is brighter and clearer in daylight.', 'Switch to Day', 'Keep Night'],
      close: 'Close'
    },
    ar: {
      auto: ['هاتفك في الوضع الداكن', 'تتوفّر طبعة ليلية من الموقع، أريح للعين بعد الغروب.', 'التحويل إلى الليلية', 'البقاء على النهارية'],
      eve: ['تقرأ بعد المغرب؟', 'الطبعة الليلية ألطف على العين في المساء.', 'التحويل إلى الليلية', 'البقاء على النهارية'],
      day: ['إنه النهار', 'الطبعة النهارية أوضح وأسطع في ضوء النهار.', 'التحويل إلى النهارية', 'إبقاء الليلية'],
      close: 'إغلاق'
    },
    fr: {
      auto: ['Votre téléphone est en mode sombre', 'Une édition Nuit du site est disponible, plus douce pour les yeux après le coucher du soleil.', 'Passer en Nuit', 'Rester en Jour'],
      eve: ['Vous lisez le soir ?', 'L’édition Nuit est plus douce pour les yeux en soirée.', 'Passer en Nuit', 'Rester en Jour'],
      day: ['Il fait jour', 'L’édition Jour est plus claire à la lumière du jour.', 'Passer en Jour', 'Garder Nuit'],
      close: 'Fermer'
    },
    yo: {
      auto: ['Fóònù yín wà ní ipò dúdú', 'Ẹ̀dà Alẹ́ ojú-òpó yìí wà, ó sì rọ ojú lẹ́yìn tí oòrùn bá wọ̀.', 'Yí padà sí Alẹ́', 'Dúró ní Ọ̀sán'],
      eve: ['Ṣé ẹ ń kà lálẹ́?', 'Ẹ̀dà Alẹ́ rọ ojú jù ní ìrọ̀lẹ́.', 'Yí padà sí Alẹ́', 'Dúró ní Ọ̀sán'],
      day: ['Ọ̀sán ni', 'Ẹ̀dà Ọ̀sán mọ́lẹ̀ ó sì ṣe kedere ní ojúmọmọ.', 'Yí padà sí Ọ̀sán', 'Fi Alẹ́ sílẹ̀'],
      close: 'Pa á dé'
    }
  };
  var lang = (html.getAttribute('lang') || 'en').slice(0, 2);
  var S = T[lang] || T.en;

  function asked() { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } }
  function mark() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }

  function situation() {
    var E = window.SHRSEdition; if (!E) return null;
    var night = E.current() === 'dark', h = new Date().getHours();
    var evening = h >= 19 || h < 6, daytime = h >= 8 && h < 17;
    var dev = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    if (!night && !E.chosen() && dev) return { kind: 'auto', yes: 'dark', no: 'light' };
    if (!night && evening) return { kind: 'eve', yes: 'dark', no: 'light' };
    if (night && daytime) return { kind: 'day', yes: 'light', no: 'dark' };
    return null;
  }

  var MOON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z" fill="currentColor"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg>';

  function css() {
    if (document.getElementById('np-css')) return;
    var st = document.createElement('style'); st.id = 'np-css';
    st.textContent =
      '.np{position:fixed;left:50%;bottom:22px;z-index:2147482000;width:min(440px,calc(100vw - 28px));transform:translate(-50%,24px);opacity:0;' +
      'transition:transform .7s cubic-bezier(.2,.8,.2,1),opacity .5s ease;font-family:Inter,system-ui,sans-serif;}' +
      '.np.is-in{transform:translate(-50%,0);opacity:1;}' +
      '.np-card{position:relative;display:grid;grid-template-columns:46px 1fr;gap:4px 14px;padding:18px 20px 16px;border-radius:20px;' +
      'background:linear-gradient(#FFFDF8,#FBF6EA) padding-box,linear-gradient(120deg,#9C7A2A,#EBD38A 45%,#B8923A) border-box;border:1.5px solid transparent;' +
      'box-shadow:0 24px 60px -24px rgba(20,24,32,.55),0 2px 6px rgba(20,24,32,.08);color:#1F1D1A;}' +
      'html[data-night] .np-card{background:linear-gradient(160deg,#16203A,#0F172B) padding-box,linear-gradient(120deg,#7A5A16,#F3E1A0 45%,#B8923A) border-box;' +
      'box-shadow:0 30px 70px -26px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.03) inset;color:#EEE8DA;}' +
      '.np-ico{grid-row:span 2;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#F4DFA0;' +
      'background:radial-gradient(circle at 35% 30%,#2A3760,#0E1528);box-shadow:0 0 0 1.5px #C9A24A,0 0 18px rgba(226,195,119,.35);}' +
      '.np-ico.is-sun{color:#B8892A;background:radial-gradient(circle at 35% 30%,#FFF8E2,#F1DFAE);}' +
      '.np-t{margin:2px 0 0;font:600 17px/1.25 "Cormorant Garamond",Georgia,serif;letter-spacing:.01em;padding-inline-end:22px;}' +
      '.np-p{margin:0;font-size:13.5px;line-height:1.5;opacity:.82;}' +
      '.np-acts{grid-column:1/-1;display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;}' +
      '.np-b{flex:1 1 auto;min-height:42px;padding:0 16px;border-radius:999px;font:600 13px/1 Inter,system-ui,sans-serif;letter-spacing:.02em;cursor:pointer;border:1px solid transparent;}' +
      '.np-yes{color:#2A1A06;background:linear-gradient(180deg,#F4DFA6,#C6A15B);box-shadow:0 6px 16px -8px rgba(140,100,30,.8);}' +
      '.np-no{color:inherit;background:transparent;border-color:rgba(184,146,58,.55);}' +
      '.np-x{position:absolute;top:10px;inset-inline-end:10px;width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:inherit;opacity:.6;font-size:20px;line-height:1;cursor:pointer;}' +
      '.np-x:hover{opacity:1;}' +
      '[dir="rtl"] .np,[dir="rtl"] .np-b{font-family:Cairo,Inter,system-ui,sans-serif;}[dir="rtl"] .np-t{font-family:Cairo,serif;font-weight:700;}' +
      '@media (prefers-reduced-motion:reduce) and (scripting:none){.np{transition:opacity .3s;}}';
    document.head.appendChild(st);
  }

  function show(sit) {
    css();
    var s = S[sit.kind];
    var box = document.createElement('div');
    box.className = 'np'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite');
    box.innerHTML = '<div class="np-card"><span class="np-ico' + (sit.yes === 'light' ? ' is-sun' : '') + '">' + (sit.yes === 'light' ? SUN : MOON) + '</span>' +
      '<p class="np-t"></p><p class="np-p"></p><div class="np-acts"><button type="button" class="np-b np-yes"></button><button type="button" class="np-b np-no"></button></div>' +
      '<button type="button" class="np-x">&times;</button></div>';
    box.querySelector('.np-t').textContent = s[0];
    box.querySelector('.np-p').textContent = s[1];
    box.querySelector('.np-yes').textContent = s[2];
    box.querySelector('.np-no').textContent = s[3];
    box.querySelector('.np-x').setAttribute('aria-label', S.close);
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('is-in'); }); });
    function done(choice) {
      mark();
      if (choice && window.SHRSEdition) window.SHRSEdition.choose(choice);
      box.classList.remove('is-in');
      setTimeout(function () { box.remove(); }, 700);
    }
    box.querySelector('.np-yes').addEventListener('click', function () { done(sit.yes); });
    box.querySelector('.np-no').addEventListener('click', function () { done(sit.no); });
    box.querySelector('.np-x').addEventListener('click', function () { done(null); });
  }

  function busy() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    var els = document.querySelectorAll('.is-open[class*="menu"], .mw.is-in, .view-sheet, .assistant-panel.is-open, .pc-drawer.is-open, .vm-note, .cg-card.is-in, [aria-modal="true"]:not([hidden])');
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect(), cs = getComputedStyle(els[i]);
      if (r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && +cs.opacity > 0.05) return true;
    }
    return false;
  }

  function attempt(tries) {
    if (Date.now() - asked() < GAP) return;
    var sit = situation(); if (!sit) return;
    if (busy()) { if (tries < 6) setTimeout(function () { attempt(tries + 1); }, 8000); return; }
    show(sit);
  }

  window.addEventListener('load', function () { setTimeout(function () { attempt(0); }, 9000); });
})();
