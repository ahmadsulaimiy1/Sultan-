/* AL-MURSIL, THE SITE'S HELPER
   Now and then, and never while someone is filling in a form, a small card
   rises at the lower left: the school's digital assistant offers one useful
   thing for the page being read, typed out a letter at a time, with a link or
   two. It leaves on its own a few seconds after it finishes, at once on the
   close button, and stays while a finger or pointer rests on it.

   Rhythm: the first offer comes after about 40 seconds on a page; later ones
   at least 7 minutes apart; no more than five in a visit. Closing two in a row
   rests it for the visit, and "Stop these tips" rests it for a week. Nothing
   is shown in the portal or on the application form. */
(function () {
  var path = location.pathname;
  if (/^\/(ar\/)?(portal|api)\//.test(path) || /\/admission\/apply\//.test(path)) return;
  if (!document.querySelector('[data-assistant]')) return;
  var AR = (document.documentElement.lang || '').indexOf('ar') === 0;
  var P = AR ? '/ar' : '';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS = window.localStorage, SS = window.sessionStorage;
  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { s.setItem(k, v); } catch (e) {} }
  if (+get(LS, 'shrsTipsOff') > Date.now()) return;

  var FIRST = 40e3, GAP = 7 * 60e3, DWELL = 3 * 60e3, MAX = 5, LINGER = 6000;

  var T = AR ? {
    who: 'المرسل · الوكيل الرقمي', close: 'إغلاق', off: 'إيقاف هذه التلميحات', ask: 'اسأل المرسل'
  } : {
    who: 'Al-Mursil · Digital agent', close: 'Close', off: 'Stop these tips', ask: 'Ask Al-Mursil'
  };

  // [message, [[label, href | {ask:question}], ...]]
  function L(en, ar, href) { return [AR ? ar : en, href]; }
  function ASK(en, ar, q) { return [AR ? ar : en, { ask: q }]; }
  var CTX = [
    [/\/admission\/fees\//, AR
      ? 'هل تريد معرفة الرسوم الإجمالية لصفٍّ معيّن؟ أخبرني بالصف وسأوضّحها لك.'
      : 'Working out the fees for a particular class? Tell me the class and I will set out the total for you.',
      [ASK('Ask about fees', 'اسأل عن الرسوم', AR ? 'ما رسوم الفصل الأول للصف الذي أختاره؟' : 'What are the first-term fees, and what do they include?'), L('Start an application', 'ابدأ طلب الالتحاق', P + '/admission/apply/')]],
    [/\/admission\//, AR
      ? 'تفكّر في التقديم؟ أستطيع أن أشرح لك الصفوف والرسوم واختبار القبول خطوةً خطوة.'
      : 'Thinking of applying? I can take you through the classes, the fees and the entrance assessment, step by step.',
      [L('School fees', 'الرسوم الدراسية', P + '/admission/fees/'), L('Apply online', 'قدّم الآن', P + '/admission/apply/'), ASK('Ask a question', 'اطرح سؤالاً', AR ? 'كيف أقدّم لطفلي؟' : 'How do I apply for my child?')]],
    [/\/academics\/|\/curriculum/, AR
      ? 'لست متأكداً أيّ مدرسة تناسب طفلك؟ أخبرني بعمره وسأقترح لك الأنسب.'
      : 'Not sure which school suits your child? Tell me their age and I will suggest the right one.',
      [ASK('Help me choose', 'ساعدني في الاختيار', AR ? 'أيّ مدرسة تناسب طفلي؟' : 'Which school is right for my child?'), L('School fees', 'الرسوم الدراسية', P + '/admission/fees/')]],
    [/\/verify\//, AR
      ? 'تريد التحقّق من شهادة أو نتيجة؟ أدخل الرقم التسلسلي هنا، أو اسألني إن احتجت مساعدة.'
      : 'Verifying a certificate or a result? Enter its serial number on this page, or ask me if you need help.',
      [ASK('Ask about verification', 'اسأل عن التحقّق', AR ? 'كيف أتحقّق من شهادة صادرة عن المدرسة؟' : 'How do I verify a certificate issued by the school?')]],
    [/\/boarding\//, AR
      ? 'لديك سؤال عن السكن الداخلي؟ أستطيع إخبارك بالأعمار والرسوم وما يحضره الطالب.'
      : 'A question about boarding? I can tell you about ages, fees and what each boarder brings.',
      [L('Boarding fees', 'رسوم السكن', P + '/admission/fees/#boarding'), ASK('Ask about boarding', 'اسأل عن السكن', AR ? 'أخبرني عن السكن الداخلي.' : 'Tell me about boarding.')]],
    [/\/careers\//, AR
      ? 'تودّ العمل معنا؟ أرسل سيرتك الذاتية من هذه الصفحة، وسيتواصل معك المكتب.'
      : 'Interested in joining the staff? Send your CV from this page and the office will be in touch.',
      [ASK('Ask about vacancies', 'اسأل عن الوظائف', AR ? 'ما الوظائف التي تبحث عنها المدرسة؟' : 'What roles does the school recruit for?')]],
    [/\/(gallery|media|news|student-life)/, AR
      ? 'أعجبك ما رأيت؟ يسعدنا أن نستقبلك في زيارةٍ للحرم المدرسي.'
      : 'Like what you see? The school would be glad to welcome you on a campus visit.',
      [L('Arrange a visit', 'رتّب زيارة', P + '/contact/'), L('Apply online', 'قدّم الآن', P + '/admission/apply/')]],
    [/\/qur/, AR
      ? 'تسأل عن حفظ القرآن أو الإجازة؟ أستطيع أن أشرح لك البرنامج.'
      : 'Asking about Qur’an memorisation or the Ijazah? I can explain the programme.',
      [ASK('Ask about hifz', 'اسأل عن الحفظ', AR ? 'كيف يسير برنامج الحفظ في كلية القرآن؟' : 'How does the hifz programme at the Qur’an College work?')]]
  ];
  var GENERAL = [
    [AR ? 'السلام عليكم. أنا المرسل، الوكيل الرقمي لمدارس السلطان حنفي الملكية. كيف أستطيع مساعدتك؟'
        : 'Assalamu alaikum. I am Al-Mursil, the digital agent of Sultan Hanafi Royal Schools. How may I help you?',
      [ASK('Ask me anything', 'اسألني', ''), L('Admissions', 'القبول', P + '/admission/')]],
    [AR ? 'لا تزال تقارن بين المدارس؟ يستطيع مكتب القبول أن يجيبك مباشرةً.'
        : 'Still deciding? The admissions office can answer you directly.',
      [L('WhatsApp the office', 'راسل المكتب على واتساب', 'https://wa.me/2348073747650'), L('Contact', 'اتصل بنا', P + '/contact/')]],
    [AR ? 'تحتاج إلى التحقّق من شهادة أو نتيجة؟ يمكنك ذلك في ثوانٍ.'
        : 'Need to verify a certificate or a result? It takes a few seconds.',
      [L('Verify a credential', 'تحقّق من وثيقة', P + '/verify/')]],
    [AR ? 'تبحث عن أمرٍ محدّد؟ اكتب سؤالك وسأدلّك على الصفحة المناسبة.'
        : 'Looking for something in particular? Type your question and I will take you to the right page.',
      [ASK('Ask Al-Mursil', 'اسأل المرسل', '')]]
  ];
  var READ = [AR ? 'هل النص صغيرٌ على شاشتك؟ يمكنك التبديل إلى تخطيط الهاتف من المفتاح أعلى الصفحة.'
                 : 'Is the text small on your screen? Switch to the phone layout with the switch at the top of the page.',
    [[AR ? 'تخطيط الهاتف' : 'Phone layout', { view: 'phone' }]]];
  var DWELLMSG = [AR ? 'هل وجدت ما تبحث عنه؟ أستطيع مساعدتك في الاختيار، أو أن أصلك بمكتب القبول.'
                     : 'Have you found what you were looking for? I can help you choose, or put you in touch with the admissions office.',
    [ASK('Help me', 'ساعدني', ''), L('Contact the office', 'تواصل مع المكتب', P + '/contact/')]];

  function ctxMsg() {
    for (var i = 0; i < CTX.length; i++) if (CTX[i][0].test(path)) return [CTX[i][1], CTX[i][2]];
    return null;
  }

  var shown = +get(SS, 'shrsTipsN') || 0;
  var used = (get(SS, 'shrsTipsUsed') || '').split(',');
  var closes = +get(SS, 'shrsTipsX') || 0;
  function lastAt() { return +get(SS, 'shrsTipsAt') || 0; }

  function pick(kind) {
    if (kind === 'dwell') return DWELLMSG;
    var c = ctxMsg();
    if (c && used.indexOf(path) < 0) { used.push(path); return c; }
    var html = document.documentElement;
    var pool = GENERAL.slice();
    if (html.getAttribute('data-view') === 'full' && used.indexOf('read') < 0) return (used.push('read'), READ);
    for (var i = 0; i < pool.length; i++) if (used.indexOf('g' + i) < 0) { used.push('g' + i); return pool[i]; }
    return null;
  }

  function busy() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    var panel = document.querySelector('[data-assistant-panel]');
    if (panel && !panel.hidden) return true;
    var open = document.querySelectorAll('.view-sheet, .pc-panel.is-open, .navlinks.open, [role="dialog"][aria-modal="true"]');
    for (var i = 0; i < open.length; i++) {
      var r = open[i].getBoundingClientRect(), cs = getComputedStyle(open[i]);
      var onScreen = r.right > 4 && r.left < innerWidth - 4 && r.bottom > 4 && r.top < innerHeight - 4;
      if (r.width && r.height && onScreen && cs.visibility !== 'hidden' && +cs.opacity > 0.05) return true;
    }
    if (document.hidden) return true;
    return false;
  }

  var card, hideT, typing;
  function build() {
    card = document.createElement('aside');
    card.className = 'cg-card';
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');
    card.innerHTML =
      '<div class="cg-head"><span class="cg-av" aria-hidden="true"><img src="/assets/images/brand-mark-foil.webp" alt="" width="40" height="28"></span>' +
      '<span class="cg-who">' + T.who + '<i class="cg-dot" aria-hidden="true"></i></span>' +
      '<button type="button" class="cg-x" aria-label="' + T.close + '">&times;</button></div>' +
      '<p class="cg-msg"></p><div class="cg-acts"></div>' +
      '<button type="button" class="cg-off">' + T.off + '</button>';
    document.body.appendChild(card);
    card.querySelector('.cg-x').addEventListener('click', function () {
      closes++; set(SS, 'shrsTipsX', closes); hide();
    });
    card.querySelector('.cg-off').addEventListener('click', function () {
      set(LS, 'shrsTipsOff', Date.now() + 7 * 864e5); hide(); stopAll();
    });
    var hold = function () { clearTimeout(hideT); card.classList.add('is-held'); };
    var free = function () { card.classList.remove('is-held'); if (!typing) armHide(); };
    card.addEventListener('mouseenter', hold); card.addEventListener('mouseleave', free);
    card.addEventListener('focusin', hold); card.addEventListener('focusout', free);
    card.addEventListener('touchstart', hold, { passive: true });
  }
  function armHide() { clearTimeout(hideT); hideT = setTimeout(hide, LINGER); }
  function hide() {
    clearTimeout(hideT); clearInterval(typing); typing = null;
    if (card) card.classList.remove('is-up');
  }
  function act(label, target) {
    var el;
    if (typeof target === 'string') {
      el = document.createElement('a'); el.href = target;
      if (/^https?:/.test(target)) { el.target = '_blank'; el.rel = 'noopener'; }
      el.addEventListener('click', function () { set(SS, 'shrsTipsX', 0); });
    } else {
      el = document.createElement('button'); el.type = 'button';
      el.addEventListener('click', function () {
        hide();
        if (target.view && window.SHRSView) return window.SHRSView.set(target.view);
        if (target.view) { var b = document.querySelector('.vm-toggle button[data-v="' + target.view + '"]'); return b && b.click(); }
        document.dispatchEvent(new CustomEvent('sultan:ask', { detail: { text: target.ask } }));
      });
    }
    el.className = 'cg-act';
    el.textContent = label;
    return el;
  }
  function show(m) {
    if (!card) build();
    var msg = card.querySelector('.cg-msg'), acts = card.querySelector('.cg-acts');
    acts.innerHTML = '';
    m[1].forEach(function (a) { acts.appendChild(act(a[0], a[1])); });
    card.classList.remove('is-done');
    card.classList.add('is-up');
    shown++; set(SS, 'shrsTipsN', shown); set(SS, 'shrsTipsAt', Date.now()); set(SS, 'shrsTipsUsed', used.join(','));
    var text = m[0];
    if (reduce) { msg.textContent = text; card.classList.add('is-done'); armHide(); return; }
    msg.textContent = ''; var i = 0;
    clearInterval(typing);
    typing = setInterval(function () {
      i += 1 + (text.charAt(i) === ' ' ? 1 : 0);
      msg.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typing); typing = null; card.classList.add('is-done');
        if (!card.classList.contains('is-held')) armHide();
      }
    }, 26);
  }

  var ticker, enteredAt = Date.now(), dwellDone = false;
  function stopAll() { clearInterval(ticker); }
  function tick() {
    if (closes >= 2 || shown >= MAX) return stopAll();
    if (card && card.classList.contains('is-up')) return;
    if (busy()) return;
    var now = Date.now(), last = lastAt();
    var onPage = now - enteredAt;
    if (!dwellDone && onPage > DWELL && now - last > 90e3) { dwellDone = true; return show(pick('dwell')); }
    var due = last ? (now - last > GAP && onPage > 20e3) : onPage > FIRST;
    if (!due) return;
    var m = pick();
    if (m) show(m);
  }
  ticker = setInterval(tick, 5000);
})();
