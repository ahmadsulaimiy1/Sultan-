/* Mursil's welcome. Once per visit, a few seconds after the page settles,
   the school's digital agent introduces itself: by name to a returning
   visitor who has chosen to tell it their name (kept on this device only),
   with the visitor's approximate city and country (estimated from the
   connection by /api/where, never stored), and with an offer to talk, by
   typing or by voice. It never appears over the portal, a form or the
   prospectus, and stays out of the way of the display and Day/Night cards. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  if (/^\/(?:[a-z]{2}\/)?(?:portal|admission\/apply|prospectus)\//.test(location.pathname)) return;
  var SK = 'shrsWelcomed', NK = 'shrsVisitorName';
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  if (sget(SK)) return;
  try { if ((JSON.parse(lget('shrsPersonalisation_v2') || '{}').guidePrompts) === 'off') return; } catch (e) {}

  var L = (html.lang || 'en').slice(0, 2);
  var T = {
    en: {
      hi: 'Assalamu alaykum, and welcome', back: 'Welcome back, ',
      me: 'I am Mursil, the digital agent of Sultan Hanafi Royal Schools.',
      from: 'You appear to be visiting from ', abroad: ' Families abroad often ask me about boarding and online learning.',
      priv: 'Your location is estimated from your connection for this greeting only. It is not stored or shared with anyone.',
      ask: 'Tell me what you need, by typing or by voice, and I will guide you.',
      talk: 'Ask Mursil', voice: 'Speak to Mursil', name: 'Tell me your name', save: 'Save', ph: 'Your first name',
      saved: 'Thank you, {n}. I will remember your name on this device only.', forget: 'Forget my name', close: 'Close'
    },
    ar: {
      hi: 'السلام عليكم، وأهلًا بك', back: 'أهلًا بعودتك يا ',
      me: 'أنا مُرسِل، الوكيل الرقمي لمدارس السلطان حنفي الملكية.',
      from: 'يبدو أنك تتصفّح من ', abroad: ' كثيرًا ما تسألني الأسر المقيمة في الخارج عن السكن الداخلي والتعليم عن بُعد.',
      priv: 'يُقدَّر موقعك من اتصالك لأجل هذه التحية فقط، ولا يُحفظ ولا يُشارك مع أحد.',
      ask: 'أخبرني بما تحتاج، كتابةً أو صوتًا، وسأرشدك.',
      talk: 'اسأل مُرسِل', voice: 'تحدّث إلى مُرسِل', name: 'أخبرني باسمك', save: 'حفظ', ph: 'اسمك الأول',
      saved: 'شكرًا يا {n}. سأتذكّر اسمك على هذا الجهاز فقط.', forget: 'انسَ اسمي', close: 'إغلاق'
    },
    fr: {
      hi: 'Assalamu alaykum, et bienvenue', back: 'Bon retour, ',
      me: 'Je suis Mursil, l’agent numérique de Sultan Hanafi Royal Schools.',
      from: 'Vous semblez nous rendre visite depuis ', abroad: ' Les familles à l’étranger m’interrogent souvent sur l’internat et l’enseignement en ligne.',
      priv: 'Votre localisation est estimée à partir de votre connexion, pour ce message uniquement. Elle n’est ni conservée ni partagée.',
      ask: 'Dites-moi ce dont vous avez besoin, par écrit ou à voix haute, et je vous guiderai.',
      talk: 'Demander à Mursil', voice: 'Parler à Mursil', name: 'Votre prénom ?', save: 'Enregistrer', ph: 'Votre prénom',
      saved: 'Merci, {n}. Je retiendrai votre prénom sur cet appareil uniquement.', forget: 'Oublier mon prénom', close: 'Fermer'
    },
    yo: {
      hi: 'Assalamu alaykum, ẹ káàbọ̀', back: 'Ẹ káàbọ̀ padà, ',
      me: 'Èmi ni Mursil, aṣojú oní-nọ́ńbà ti Sultan Hanafi Royal Schools.',
      from: 'Ó dàbí pé ẹ ń wò wá láti ', abroad: ' Àwọn ìdílé tó wà lókè-òkun máa ń béèrè nípa ilé-ìgbé àti ẹ̀kọ́ orí ayélujára.',
      priv: 'A fojú díwọ̀n ibi tí ẹ wà láti ìsopọ̀ yín fún ìkíni yìí nìkan. A kò tọ́jú rẹ̀, a kò sì pín in fún ẹnikẹ́ni.',
      ask: 'Ẹ sọ ohun tí ẹ nílò fún mi, nípa kíkọ tàbí nípa ohùn, màá sì tọ́ yín sọ́nà.',
      talk: 'Béèrè lọ́wọ́ Mursil', voice: 'Bá Mursil sọ̀rọ̀', name: 'Sọ orúkọ yín fún mi', save: 'Fi pamọ́', ph: 'Orúkọ yín',
      saved: 'Ẹ ṣé, {n}. Màá rántí orúkọ yín lórí ẹ̀rọ yìí nìkan.', forget: 'Gbàgbé orúkọ mi', close: 'Pa á dé'
    }
  }[L] || null;
  if (!T) return;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cleanName(s) { return String(s || '').replace(/[^\p{L}\p{M}' -]/gu, '').trim().split(/\s+/)[0].slice(0, 24); }

  var where = null;
  function fetchWhere() {
    return fetch('/api/where', { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { where = j; }).catch(function () {});
  }
  function placeText() {
    if (!where || !where.country) return '';
    var country = where.country;
    try { country = new Intl.DisplayNames([L === 'yo' ? 'en' : L], { type: 'region' }).of(where.country) || country; } catch (e) {}
    var parts = [where.city, where.region !== where.city ? where.region : null, country].filter(Boolean);
    return parts.join(', ');
  }

  function busy() {
    var a = d.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    var p = d.querySelector('[data-assistant-panel]'); if (p && !p.hidden) return true;
    return !!d.querySelector('.view-sheet, .vm-note, .np.is-in, .pwa-install-banner.is-in, .pc-drawer.is-open, .navlinks.open');
  }

  var MARK = '<img src="/assets/images/brand-mark-foil.webp" alt="" width="38" height="38">';
  var MIC = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var CHAT = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 10.5V8a4 4 0 018 0v2.5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';

  function lines() {
    var n = cleanName(lget(NK)), place = placeText(), out = [];
    out.push(n ? T.back + n + '.' : T.hi + '.');
    out.push(T.me);
    if (place) out.push(T.from + place + '.' + (where.country !== 'NG' ? T.abroad : ''));
    out.push(T.ask);
    return { text: out, place: !!place, named: !!n };
  }

  function type(el, text, done) {
    var i = 0, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = text; done && done(); return; }
    (function step() {
      i = Math.min(text.length, i + 2); el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(step, 18); else if (done) done();
    })();
  }

  function show() {
    if (d.querySelector('.mw')) return;
    sset(SK, '1');
    var c = lines();
    var box = d.createElement('div');
    box.className = 'mw'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Mursil');
    box.innerHTML =
      '<div class="mw-card"><button type="button" class="mw-x" aria-label="' + T.close + '">&times;</button>' +
      '<div class="mw-head"><span class="mw-av">' + MARK + '<i></i></span><span class="mw-who"><b>Mursil</b><s>Sultan Hanafi Royal Schools</s></span></div>' +
      '<div class="mw-body"></div>' +
      (c.place ? '<p class="mw-priv">' + LOCK + '<span>' + T.priv + '</span></p>' : '') +
      '<div class="mw-acts"><button type="button" class="mw-b mw-talk">' + CHAT + '<span>' + T.talk + '</span></button>' +
      ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="mw-b mw-voice">' + MIC + '<span>' + T.voice + '</span></button>' : '') + '</div>' +
      '<div class="mw-name">' + (c.named ? '<button type="button" class="mw-link mw-forget">' + T.forget + '</button>'
        : '<button type="button" class="mw-link mw-ask">' + T.name + '</button><form class="mw-form" hidden><input type="text" maxlength="24" autocomplete="given-name" placeholder="' + T.ph + '" aria-label="' + T.ph + '"><button type="submit">' + T.save + '</button></form>') + '</div>' +
      '</div>';
    d.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('is-in'); }); });
    var body = box.querySelector('.mw-body'), k = 0, timer = null, held = false;
    (function next() {
      if (k >= c.text.length) { box.classList.add('is-done'); arm(); return; }
      var p = d.createElement('p'); body.appendChild(p);
      type(p, c.text[k++], function () { setTimeout(next, 260); });
    })();
    if (window.SHRSSound) window.SHRSSound.auto('chime');
    function arm() { clearTimeout(timer); if (!held) timer = setTimeout(function () { hide(); }, 22000); }
    box.addEventListener('pointerenter', function () { held = true; clearTimeout(timer); });
    box.addEventListener('focusin', function () { held = true; clearTimeout(timer); });
    function hide() { box.classList.remove('is-in'); setTimeout(function () { box.remove(); }, 600); }
    box.querySelector('.mw-x').addEventListener('click', hide);
    box.querySelector('.mw-talk').addEventListener('click', function () { hide(); window.SHRSAssistant && window.SHRSAssistant.open(); });
    var v = box.querySelector('.mw-voice');
    if (v) v.addEventListener('click', function () { hide(); window.SHRSAssistant && window.SHRSAssistant.listen(); });
    var ask = box.querySelector('.mw-ask'), form = box.querySelector('.mw-form'), fg = box.querySelector('.mw-forget');
    if (ask) ask.addEventListener('click', function () { ask.hidden = true; form.hidden = false; form.querySelector('input').focus(); });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = cleanName(form.querySelector('input').value); if (!n) return;
      lset(NK, n);
      var p = d.createElement('p'); p.className = 'mw-thanks'; body.appendChild(p);
      type(p, T.saved.replace('{n}', n));
      form.remove();
      held = false; arm();
    });
    if (fg) fg.addEventListener('click', function () { lset(NK, null); fg.remove(); });
  }

  function attempt(tries) {
    if (sget(SK)) return;
    if (busy()) { if (tries < 8) setTimeout(function () { attempt(tries + 1); }, 4000); return; }
    show();
  }
  function start() {
    fetchWhere().then(function () { setTimeout(function () { attempt(0); }, 6500); });
  }
  if (d.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
