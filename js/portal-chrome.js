/* ===================================================================
   THE PORTAL CHROME
   -------------------------------------------------------------------
   The signed-in pages of the Digital Campus are hand-authored, so the
   masthead and the foot are given to them here.

   The masthead is one row: the crest and the name, the room and today's
   Hijri and Gregorian dates in the centre, and the account controls on
   the right. Links into other offices sit in a quiet band under it. The
   foot is one plate: the school, the offices' hours today, the doors
   out, and the colophon. Styled in css/portal-sx.css.

   It only ever adds. A page that already has a real header or footer is
   left exactly as it is.
   =================================================================== */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'en').toLowerCase().slice(0, 2);
  var T = {
    en: { standing: 'Digital Campus', gateway: 'The Gateway', site: 'Main site',
          contact: 'Contact', policies: 'Policies', governed: 'Governed by the Board of Governors',
          sig: 'Established July 2016 · Ikorodu, Lagos State',
          note: 'This is a working system of Sultan Hanafi Royal Schools. Records shown here are the school’s own; if anything looks wrong, tell the office rather than acting on it.',
          clock: 'The time in Ikorodu', zone: 'Ikorodu · West Africa Time',
          verifyHead: 'Verification', campusHead: 'The Campus' },
    ar: { standing: 'الحرم الرقمي', gateway: 'البوابة', site: 'الموقع الرئيسي',
          contact: 'اتصل بنا', policies: 'السياسات', governed: 'يحكمها مجلس أمناء',
          sig: 'تأسست في يوليو ٢٠١٦ · إيكورودو، ولاية لاغوس',
          note: 'هذا نظام عامل من أنظمة مدارس السلطان حنفي الملكية. والسجلات المعروضة هنا سجلات المدرسة نفسها؛ فإن بدا شيء منها خطأً فأبلغ المكتب ولا تتصرّف بناءً عليه.',
          clock: 'التوقيت في إيكورودو', zone: 'إيكورودو · توقيت غرب أفريقيا',
          verifyHead: 'التحقّق', campusHead: 'الحرم' },
    yo: { standing: 'Ọgbà Oní-nọ́mbà', gateway: 'Ẹnu-ọ̀nà', site: 'Ojúlé àkọ́kọ́',
          contact: 'Bá wa sọ̀rọ̀', policies: 'Àwọn Ìlànà', governed: 'Ìgbìmọ̀ Alábòójútó ló ń darí rẹ̀',
          sig: 'Tí a dá sílẹ̀ ní July 2016 · Ikorodu, Ìpínlẹ̀ Èkó',
          note: 'Ètò tí ń ṣiṣẹ́ ti Ilé-ẹ̀kọ́ Ọba Sultan Hanafi ni èyí. Ti ilé-ẹ̀kọ́ ni àwọn àkọsílẹ̀ tí a fi hàn níbí; bí ohunkóhun bá dà bí èyí tí kò tọ́, sọ fún ọ́fíìsì dípò kí o gbé ìgbésẹ̀ lórí rẹ̀.',
          clock: 'Àkókò ní Ikorodu', zone: 'Ikorodu · Àkókò Ìwọ̀-Oòrùn Áfíríkà',
          verifyHead: 'Ìjẹ́rìísí', campusHead: 'Ọgbà náà' },
    fr: { standing: 'Campus numérique', gateway: 'Le portail', site: 'Site principal',
          contact: 'Contact', policies: 'Politiques', governed: 'Régie par un conseil de gouverneurs',
          sig: 'Fondée en juillet 2016 · Ikorodu, État de Lagos',
          note: 'Ceci est un système en service des Écoles royales Sultan Hanafi. Les données affichées sont celles de l’école ; si quelque chose paraît erroné, signalez-le au bureau plutôt que d’agir dessus.',
          clock: 'L’heure à Ikorodu', zone: 'Ikorodu · Heure d’Afrique de l’Ouest',
          verifyHead: 'Vérification', campusHead: 'Le campus' }
  }[LANG] || null;
  if (!T) return;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------------
     THE LOCKUP
     The bar carried the crest beside one line of Cinzel — "SULTAN
     HANAFI" and nothing else. The masthead every other page of the
     school wears carries a lockup: the crest inside a shimmer wrap, the
     name over "Royal Schools" in gold small caps. That treatment is in
     css/brand.css, which the portal already loads, so the portal was
     one span away from wearing it and simply had not been given the
     markup. This gives it the markup.

     It rewrites rather than replaces, so whatever the page's own crest
     link points at and whatever the name says in that page's language
     both survive.
     ------------------------------------------------------------------ */
  function dressBrand(brand) {
    if (!brand || brand.querySelector('.brand-text')) return;
    var img = brand.querySelector('img');
    var nameEl = brand.querySelector('span');
    var name = nameEl ? nameEl.textContent.trim() : 'Sultan Hanafi';
    /* The sixty-eight pages spell the name in the markup and none of them
       marks it for translation, so the crest said "Sultan Hanafi" in Latin
       letters on a page a reader had put into Arabic. brand.name is the key
       the marketing masthead uses; taking it here is what makes the two
       mastheads say the same thing in the same language. The page's own
       spelling stays as the fallback until the dictionary arrives. */
    var i18nKey = (nameEl && nameEl.getAttribute('data-i18n')) || 'brand.name';
    if (!img) return;
    brand.classList.add('brand');
    img.classList.add('brand-mark');
    var wrap = document.createElement('span');
    wrap.className = 'crest-shimmer-wrap';
    brand.insertBefore(wrap, img);
    wrap.appendChild(img);
    var text = document.createElement('span');
    text.className = 'brand-text';
    text.innerHTML =
      '<span class="line1" data-i18n="' + esc(i18nKey) + '">'
      + esc(name) + '</span><br />'
      + '<span class="line2" data-i18n="brand.sub">Royal Schools</span>';
    if (nameEl && nameEl.parentNode) nameEl.parentNode.removeChild(nameEl);
    brand.appendChild(text);
  }

  /* ------------------------------------------------------------------
     THE CALENDAR BAND
     Every public page of the school opens on a thin band carrying both
     calendars — the Hijri date that governs the prayer times and the
     fasts, and the Gregorian one that governs the timetable — and the
     time in Ikorodu beside them. It is the single most recognisable
     thing about the school's chrome, and the Digital Campus did not
     have it, which is most of why the portal read as a different
     institution's software.

     It is the same band, not an imitation of one: the same arithmetic
     (js/hijri.js, shared with the marketing pages) and the same two
     dates in the same order. What it does NOT carry is the prayer
     countdown, because that one is fetched from a calculation service
     and a sign-in page should not be waiting on a network call to
     finish drawing its own header. The countdown stays one click away,
     on the Adhkār link at the end of the band.
     ------------------------------------------------------------------ */
  function mountDate(dateEl) {
    var H = window.SHRSHijri;
    if (!dateEl) return;
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', hour12: false
      });
    } catch (e) { fmt = null; }   // no time at all rather than a wrong one
    function render() {
      var lang = (document.documentElement.lang || 'en').toLowerCase().slice(0, 2) === 'ar' ? 'ar' : 'en';
      var parts = [];
      if (H) parts.push(H.label(lang));
      parts.push(new Date().toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }));
      if (fmt) parts.push(fmt.format(new Date()) + ' WAT');
      dateEl.textContent = parts.join('  ·  ');
    }
    render();
    document.addEventListener('shrs:locale-changed', render);
    if ('MutationObserver' in window) {
      new MutationObserver(render).observe(document.documentElement,
        { attributes: true, attributeFilter: ['lang'] });
    }
    var timer = window.setInterval(render, 15000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { window.clearInterval(timer); timer = null; }
      else if (!timer) { render(); timer = window.setInterval(render, 15000); }
    });
  }

  /* ------------------------------------------------------------------
     THE SCHOOL, RIGHT NOW
     The same live panel the public footer carries, driven by the same
     js/footer-live.js — the time in Ikorodu, whether the offices are
     open at this moment, and today's hours. It is arguably worth more
     here than on the marketing pages: a parent who has just read a fee
     notice on their dashboard wants to know whether there is anybody at
     the desk to ring about it.

     THE FIVE STATE STRINGS BELOW ARE THE ONE DUPLICATION IN THIS FILE.
     footer-live.js reads them from the panel's own attributes, and on
     the built pages scripts/build.js renders them there from
     i18n/<lang>.json. Portal pages are not built from partials, so they
     are stated here instead. Everything a reader can see is marked with
     data-i18n and comes from the dictionary as usual; only these five,
     which are read out of attributes before the dictionary has been
     fetched, are written twice. If now.open / now.closed / now.closesIn
     / now.opensIn / now.opensOn are ever reworded in i18n/*.json, they
     have to be reworded here too.
     ------------------------------------------------------------------ */
  var NOW = {
    en: { open: 'Open', closed: 'Closed', closes: 'Closes in {t}',
          opens: 'Opens in {t}', openson: 'Opens {d} at {t}' },
    ar: { open: 'مفتوحة', closed: 'مغلقة', closes: 'تُغلق بعد {t}',
          opens: 'تفتح بعد {t}', openson: 'تفتح {d} الساعة {t}' },
    yo: { open: 'Ṣí sílẹ̀', closed: 'Tì', closes: 'Yóò tì ní {t}',
          opens: 'Yóò ṣí ní {t}', openson: 'Yóò ṣí {d} ní {t}' },
    fr: { open: 'Ouverts', closed: 'Fermés', closes: 'Ferment dans {t}',
          opens: 'Ouvrent dans {t}', openson: 'Ouvrent {d} à {t}' }
  }[LANG] || null;

  function nowHTML() {
    if (!NOW) return '';
    return '<div class="px-now" data-now-panel'
      + ' data-s-open="' + esc(NOW.open) + '" data-s-closed="' + esc(NOW.closed) + '"'
      + ' data-s-closes="' + esc(NOW.closes) + '" data-s-opens="' + esc(NOW.opens) + '"'
      + ' data-s-openson="' + esc(NOW.openson) + '">'
      +   '<span class="px-now-cell">'
      +     '<span class="px-now-k" data-i18n="now.offices">The offices</span>'
      +     '<span class="px-now-state" data-now-state>'
      +       '<span class="px-now-dot" aria-hidden="true"></span>'
      +       '<span data-now-state-text>&nbsp;</span></span>'
      +     '<span class="px-now-sub" data-now-next></span>'
      +   '</span>'
      +   '<span class="px-now-cell">'
      +     '<span class="px-now-k" data-i18n="now.today">Today&rsquo;s hours</span>'
      +     '<span class="px-now-v" data-now-hours>&nbsp;</span>'
      +   '</span>'
      +   '<span class="px-now-cell">'
      +     '<span class="px-now-k" data-i18n="now.time">Local time</span>'
      +     '<span class="px-now-v" data-now-clock role="timer" aria-live="off">&mdash;&mdash;:&mdash;&mdash;</span>'
      +     '<span class="px-now-sub" data-now-date></span>'
      +   '</span>'
      + '</div>';
  }

  function tuck(bar) {
    if (bar.classList.contains('cmd-header')) return;
    var u = bar.querySelector(':scope > .pch-utility');
    var loose = [];
    Array.prototype.forEach.call(bar.children, function (c) {
      if (c === u) return;
      if (c.classList.contains('pch-standing') || c.classList.contains('px-nav')) return;
      if (c.classList.contains('portal-brand') && !bar.classList.contains('px-acct')) return;
      loose.push(c);
    });
    if (!loose.length) return;
    if (!u) {
      u = document.createElement('div');
      u.className = 'pch-utility';
      bar.appendChild(u);
    }
    loose.forEach(function (c) { u.insertBefore(c, u.firstChild); });
  }

  function markStates() {
    var STATE = '[id$="-error"], [data-portal-error-card], [data-founder-error-card]';
    Array.prototype.forEach.call(document.querySelectorAll(STATE), function (el) {
      var card = el.classList && el.classList.contains('portal-card') ? el : el.closest('.portal-card');
      if (card) card.classList.add('pch-state');
    });
    Array.prototype.forEach.call(
      document.querySelectorAll('[data-error-message], [data-portal-error-message]'), function (el) {
        var card = el.closest('.portal-card');
        if (card) card.classList.add('pch-state');
      });

  }

  /* THE ACCOUNT BAR — the portal's controls under the school's masthead:
     where you are, the doors of this office, and your account. */
  function dressAccountBar(bar) {
    if (bar.classList.contains('px-acct') || bar.classList.contains('cmd-header')) return;
    bar.classList.add('px-acct');
    var cluster = null, kids = bar.children, ki;
    for (ki = 0; ki < kids.length; ki++) {
      if (kids[ki].tagName === 'DIV' && !kids[ki].className) { cluster = kids[ki]; break; }
    }
    if (cluster) cluster.classList.add('pch-utility');
    var room = document.createElement('span');
    room.className = 'pch-standing px-acct-room';
    room.innerHTML = '<span class="px-acct-seal" aria-hidden="true"></span>'
      + '<span class="px-acct-t">' + esc(T.standing) + '</span>';
    var badge = bar.querySelector('.portal-pilot-badge');
    if (badge) room.appendChild(badge);
    bar.insertBefore(room, bar.firstChild);
    var util = bar.querySelector('.pch-utility');
    var links = util ? util.querySelectorAll(':scope > a.portal-topbar-link') : [];
    if (!links.length) links = bar.querySelectorAll(':scope > a.portal-topbar-link');
    if (links.length) {
      var nav = document.createElement('nav');
      nav.className = 'px-nav px-acct-nav';
      nav.setAttribute('aria-label', T.standing);
      Array.prototype.forEach.call(links, function (a) { nav.appendChild(a); });
      room.parentNode.insertBefore(nav, room.nextSibling);
    }
    tuck(bar);
    if ('MutationObserver' in window) {
      new MutationObserver(function () { tuck(bar); }).observe(bar, { childList: true });
    }
    // Signed in, the masthead's "Login to Portal" is the wrong door: it
    // becomes the way back to the Digital Campus, in the reader's language.
    if (bar.querySelector('.portal-logout')) {
      Array.prototype.forEach.call(document.querySelectorAll(
        'header.nav a.mqr-cta[href="/portal/select/"], header.nav a.nav-cta[href="/portal/select/"]'), function (a) {
        var label = a.querySelector('[data-i18n="quick.login"]');
        if (!label) {
          label = document.createElement('span');
          Array.prototype.slice.call(a.childNodes).forEach(function (n) {
            if (n.nodeType === 3 && n.textContent.trim()) n.parentNode.replaceChild(label, n);
          });
        }
        label.setAttribute('data-i18n', 'nav.digitalCampus');
        label.textContent = T.standing;
      });
    }
  }

  function mount() {
    var bar = document.querySelector('.portal-topbar');
    var hasHeader = document.querySelector('header.nav');
    var hasFooter = document.querySelector('footer, .pch-foot, .px-foot');
    if (hasHeader) {
      // The school's own masthead is on the page (the build puts it on every
      // portal page). The portal's bar stays as what it really is: the
      // account bar of the room you are in, under that masthead.
      if (bar) dressAccountBar(bar);
      markStates();
      return;
    }
    document.documentElement.classList.add('has-portal-chrome');

    // The utility cluster is an unclassed <div> in sixty-eight hand-authored
    // pages, and the masthead's second tier is built out of it. Naming it here
    // is the difference between CSS that addresses the right element and CSS
    // that addresses "the div with no class", which is true until somebody
    // adds one. Same for the bar itself: the two-tier rules below are scoped
    // to .pch-mast so a page that brings its own masthead is left alone.
    if (bar) {
      bar.classList.add('pch-mast');
      var cluster = null, kids = bar.children, ki;
      for (ki = 0; ki < kids.length; ki++) {
        if (kids[ki].tagName === 'DIV' && !kids[ki].className) { cluster = kids[ki]; break; }
      }
      if (cluster) cluster.classList.add('pch-utility');
    }

    // Error and empty cards get .pch-state so the crest-and-rule treatment can
    // be addressed precisely. It cannot be inferred from the markup — the full
    // application form also carries a .portal-back-link — so the cards that are
    // genuinely a *state* rather than a page are named by the two things only
    // they have: an id ending -error, or an error-message slot.
    markStates();

    // --- the head ----------------------------------------------------
    /* One masthead, one row. The calendar band that used to sit above the
       bar as a second header is folded into the centre of this one, under
       the name of the room; the chronometer medallion it duplicated is not
       built. Links into other offices move to a quiet band of their own
       under the row, so the row itself carries only who, where and the
       account controls. */
    if (bar && !bar.querySelector('.pch-standing')) {
      var brand = bar.querySelector('.portal-brand');
      dressBrand(brand);
      bar.classList.add('px-mast');
      var standing = document.createElement('span');
      standing.className = 'pch-standing px-standing';
      standing.innerHTML =
        '<span class="px-standing-t">' + esc(T.standing) + '</span>'
        + '<span class="px-standing-d" data-pch-hijri></span>';
      if (brand && brand.nextSibling) bar.insertBefore(standing, brand.nextSibling);
      else bar.appendChild(standing);
      mountDate(standing.querySelector('[data-pch-hijri]'));

      var util = bar.querySelector('.pch-utility');
      var links = util ? util.querySelectorAll(':scope > a.portal-topbar-link') : [];
      if (links.length) {
        var nav = document.createElement('nav');
        nav.className = 'px-nav';
        nav.setAttribute('aria-label', T.standing);
        Array.prototype.forEach.call(links, function (a) { nav.appendChild(a); });
        bar.appendChild(nav);
      }
      tuck(bar);
      // portal-shell.js and edition-toggle.js add their controls after this
      // runs; anything that lands loose on the bar joins the controls.
      if ('MutationObserver' in window) {
        new MutationObserver(function () { tuck(bar); }).observe(bar, { childList: true });
      }
    }

    // --- the foot ----------------------------------------------------
    if (hasFooter) return;
    adoptLateFooter();
    // A colophon in three columns on an espresso plate, which is the language
    // the school's own footer speaks. What stood here was a row of underlined
    // links, a right-orphaned meta line, four flat lozenges and a dashed box,
    // separated by three stacked rules — a form's footer, not an
    // institution's. Columns, Cinzel headings under a gold hairline, and one
    // closing rule instead of three.
    var foot = document.createElement('footer');
    foot.className = 'px-foot';
    foot.innerHTML =
      '<div class="px-foot-in">'
      +   '<div class="px-foot-top">'
      +     '<div class="px-foot-brand">'
      +       '<img class="px-foot-crest" src="/assets/images/brand-mark.png" alt="" aria-hidden="true" />'
      +       '<span class="px-foot-id">'
      +         '<span class="px-foot-name" data-i18n="brand.full">Sultan Hanafi Royal Schools</span>'
      +         '<span class="px-foot-sig">' + esc(T.sig) + '</span>'
      +       '</span>'
      +     '</div>'
      +     nowHTML()
      +   '</div>'
      +   '<div class="px-foot-nav">'
      +     '<nav class="px-foot-links" data-pch-verify aria-label="' + esc(T.verifyHead) + '"></nav>'
      +     '<nav class="px-foot-links" aria-label="' + esc(T.campusHead) + '">'
      +       '<a href="/portal/select/">' + esc(T.gateway) + '</a>'
      +       '<a href="/">' + esc(T.site) + '</a>'
      +       '<a href="/contact/">' + esc(T.contact) + '</a>'
      +       '<a href="/policies/">' + esc(T.policies) + '</a>'
      +     '</nav>'
      +   '</div>'
      +   '<p class="px-foot-note">' + esc(T.note) + '</p>'
      +   '<div class="px-foot-colophon">'
      +     '<div class="px-foot-meta" data-pch-meta></div>'
      +     '<span class="px-foot-gov">' + esc(T.governed) + '</span>'
      +   '</div>'
      + '</div>';
    document.body.appendChild(foot);
  }

  // portal-shell.js writes its own thin utility strip — verification
  // links and a version number — and it writes it AFTER this file runs.
  // Left alone that gave those pages two footers stacked on one another.
  // When it appears it is taken into the colophon as its top row, so
  // the page ends on one foot carrying both.
  function adoptLateFooter() {
    if (!('MutationObserver' in window)) return;
    var obs = new MutationObserver(function () {
      var late = document.querySelector('footer:not(.px-foot)');
      if (!late) return;
      obs.disconnect();
      var mine = document.querySelector('.px-foot');
      if (!mine || mine.contains(late)) return;
      // It used to be inserted whole as a top stripe, which is what put a row
      // of bare underlined links and a right-orphaned meta line above the
      // colophon. Its two halves belong in the colophon proper: the
      // verification links are the Verification column, and its meta is the
      // colophon bar. Only what it actually carries is moved, so if that strip
      // ever changes the colophon follows it.
      var verifyInto = mine.querySelector('[data-pch-verify]');
      var metaInto = mine.querySelector('[data-pch-meta]');
      var srcLinks = late.querySelectorAll('.portal-shell-footer-links a');
      var srcMeta = late.querySelector('.portal-shell-footer-meta');
      if (verifyInto && srcLinks.length) {
        Array.prototype.forEach.call(srcLinks, function (a) {
          a.className = '';
          verifyInto.appendChild(a);
        });
      }
      if (metaInto && srcMeta) {
        while (srcMeta.firstChild) metaInto.appendChild(srcMeta.firstChild);
      }
      if (late.parentNode) late.parentNode.removeChild(late);
    });
    obs.observe(document.body, { childList: true, subtree: true });
    // It either arrives with the shell or it does not arrive at all.
    window.setTimeout(function () { obs.disconnect(); }, 8000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
