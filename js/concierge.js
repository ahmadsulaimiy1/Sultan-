/* AL-MURSIL, THE SITE'S HELPER
   Now and then, and never while someone is filling in a form, a small card
   rises at the lower left: the school's digital assistant offers one useful
   thing for the page being read, typed out a letter at a time, with a link or
   two. It leaves on its own a few seconds after it finishes, at once on the
   close button, and stays while a finger or pointer rests on it.

   Rhythm: the first offer comes after about 14 seconds on a page; later ones
   at least 80 seconds apart, and some answer the section being read as the
   visitor scrolls; no more than nine in a visit. Closing two in a row
   rests it for the visit, and "Stop these tips" rests it for a week. Nothing
   is shown in the portal or on the application form. */
(function () {
  var path = location.pathname;
  if (/^\/((ar|fr|yo)\/)?(portal|api)\//.test(path) || /\/admission\/apply\//.test(path)) return;
  if (!document.querySelector('[data-assistant]')) return;
  var AR = (document.documentElement.lang || '').indexOf('ar') === 0;
  var LG = (document.documentElement.lang || 'en').slice(0, 2);
  var P = /^(ar|fr|yo)$/.test(LG) ? '/' + LG : '';
  var TR = window.__uiT || function (x) { return x; };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS = window.localStorage, SS = window.sessionStorage;
  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { s.setItem(k, v); } catch (e) {} }
  if (+get(LS, 'shrsTipsOff') > Date.now()) return;

  var FIRST = 12e3, GAP = 50e3, DWELL = 90e3, MAX = 12, LINGER = 9000;
  /* The visitor's own choice in the Personalisation Centre: Regular
     (as designed), Occasional (fewer and further apart) or Off. */
  var GUIDE = 'regular'; try { GUIDE = (JSON.parse(LS.getItem('shrsPersonalisation_v2') || '{}').guidePrompts) || 'regular'; } catch (e) {}
  if (GUIDE === 'off') return;
  if (GUIDE === 'occasional') { FIRST = 30e3; GAP = 200e3; DWELL = 240e3; MAX = 3; }

  var T = AR ? {
    who: 'مُرسِل · الوكيل الرقمي', close: 'إغلاق', off: 'إيقاف هذه التلميحات', ask: 'اسأل مُرسِل'
  } : {
    who: TR('Mursil · Digital agent'), close: TR('Close'), off: TR('Stop these tips'), ask: TR('Ask Mursil')
  };

  // [message, [[label, href | {ask:question}], ...]]
  function L(en, ar, href) { return [AR ? ar : TR(en), href]; }
  function ASK(en, ar, q) { return [AR ? ar : TR(en), { ask: AR ? q : TR(q) }]; }
  // Each line has several wordings; one is chosen at random each time, so
  // two visits, or two devices, seldom read the same thing. AR/EN pairs.
  function V(pairs) { return pairs.map(function (p) { return AR ? p[1] : TR(p[0]); }); }
  var CTX = [
    [/\/admission\/fees\//, V([
      ['Working out the fees for a particular class? Tell me the class and I will set out the total for you.', 'هل تريد معرفة رسوم صفٍّ معيّن؟ أخبرني بالصف وسأوضّح لك الإجمالي.'],
      ['Every class has its own first-term total. Ask me, and I will explain exactly what it covers.', 'لكل صفٍّ إجماليّ خاص للفصل الأول. اسألني وسأوضّح لك ما يشمله بالتحديد.'],
      ['Comparing day and boarding fees? I can put the two side by side for your child’s class.', 'تقارن بين رسوم الدراسة النهارية والسكن الداخلي؟ أستطيع أن أضعهما جنباً إلى جنب لصفّ طفلك.']]),
      [ASK('Ask about fees', 'اسأل عن الرسوم', AR ? 'ما رسوم الفصل الأول، وماذا تشمل؟' : 'What are the first-term fees, and what do they include?'), L('Start an application', 'ابدأ طلب الالتحاق', '/admission/apply/')]],
    [/\/admission\//, V([
      ['Thinking of applying? I can take you through the classes, the fees and the entrance assessment, step by step.', 'تفكّر في التقديم؟ أستطيع أن أشرح لك الصفوف والرسوم واختبار القبول خطوةً خطوة.'],
      ['Applying takes about 10 to 15 minutes online. If anything is unclear, I am right here.', 'التقديم عبر الإنترنت يستغرق نحو 10 إلى 15 دقيقة. وإن احتجت إلى توضيح فأنا هنا.'],
      ['Not sure which class to apply for? Tell me your child’s age and last class, and I will advise you.', 'لست متأكداً من الصف المناسب؟ أخبرني بعمر طفلك وآخر صفٍّ درس فيه، وسأنصحك.']]),
      [L('School fees', 'الرسوم الدراسية', P + '/admission/fees/'), L('Apply online', 'قدّم الآن', '/admission/apply/'), ASK('Ask a question', 'اطرح سؤالاً', AR ? 'كيف أقدّم لطفلي؟' : 'How do I apply for my child?')]],
    [/\/academics\/|\/curriculum/, V([
      ['Not sure which school suits your child? Tell me their age and I will suggest the right one.', 'لست متأكداً أيّ مدرسة تناسب طفلك؟ أخبرني بعمره وسأقترح لك الأنسب.'],
      ['Four schools, one standard. I can explain how they fit together, from the creche to the Ijazah.', 'أربع مدارس ومعيار واحد. أستطيع أن أشرح كيف تتكامل، من الحضانة إلى الإجازة.'],
      ['Curious how the national and international curriculum is blended? Ask me for an example.', 'تريد أن تعرف كيف يُمزج المنهج الوطني بالدولي؟ اسألني عن مثال.']]),
      [ASK('Help me choose', 'ساعدني في الاختيار', AR ? 'أيّ مدرسة تناسب طفلي؟' : 'Which school is right for my child?'), L('School fees', 'الرسوم الدراسية', P + '/admission/fees/')]],
    [/\/verify\//, V([
      ['Verifying a certificate or a result? Enter its serial number on this page, or ask me if you need help.', 'تريد التحقّق من شهادة أو نتيجة؟ أدخل الرقم التسلسلي في هذه الصفحة، أو اسألني إن احتجت مساعدة.'],
      ['Employers and universities can confirm our certificates here in seconds. I can guide you through it.', 'يمكن لأصحاب العمل والجامعات التأكّد من شهاداتنا هنا في ثوانٍ. وأستطيع أن أرشدك خطوةً خطوة.']]),
      [ASK('Ask about verification', 'اسأل عن التحقّق', AR ? 'كيف أتحقّق من شهادة صادرة عن المدرسة؟' : 'How do I verify a certificate issued by the school?')]],
    [/\/boarding\//, V([
      ['A question about boarding? I can tell you about ages, fees and what each boarder brings.', 'لديك سؤال عن السكن الداخلي؟ أستطيع إخبارك بالأعمار والرسوم وما يحضره الطالب.'],
      ['Boys and girls board in separate houses, each with Hostel Guardians of the same sex. Ask me anything about daily life there.', 'يسكن البنون والبنات في دورٍ منفصلة، يشرف على كلٍّ منها مشرفون من الجنس نفسه. اسألني عن الحياة اليومية فيها.']]),
      [L('Boarding fees', 'رسوم السكن', P + '/admission/fees/#boarding'), ASK('Ask about boarding', 'اسأل عن السكن', AR ? 'أخبرني عن السكن الداخلي.' : 'Tell me about boarding.')]],
    [/\/careers\//, V([
      ['Interested in joining the staff? Send your CV from this page and the office will be in touch.', 'تودّ العمل معنا؟ أرسل سيرتك الذاتية من هذه الصفحة، وسيتواصل معك المكتب.'],
      ['The school looks for educators who combine subject knowledge with good character. Ask me what roles it recruits for.', 'تبحث المدرسة عن معلّمين يجمعون بين التمكّن من المادة وحسن الخلق. اسألني عن الوظائف المطلوبة.']]),
      [ASK('Ask about vacancies', 'اسأل عن الوظائف', AR ? 'ما الوظائف التي تبحث عنها المدرسة؟' : 'What roles does the school recruit for?')]],
    [/\/(gallery|media|news|student-life)/, V([
      ['Like what you see? The school would be glad to welcome you on a campus visit.', 'أعجبك ما رأيت؟ يسعد المدرسة أن تستقبلك في زيارةٍ للحرم.'],
      ['Photographs tell part of the story; a visit tells the rest. Shall I help you arrange one?', 'الصور تروي جزءاً من القصة، والزيارة تروي الباقي. هل أساعدك في ترتيبها؟']]),
      [L('Arrange a visit', 'رتّب زيارة', P + '/contact/'), L('Apply online', 'قدّم الآن', '/admission/apply/')]],
    [/\/contact\//, V([
      ['Messages sent from this page travel over an encrypted connection and go straight to the school office.', 'تنتقل الرسائل المرسلة من هذه الصفحة عبر اتصالٍ مشفّر وتصل مباشرةً إلى مكتب المدرسة.'],
      ['Prefer a quicker answer? Ask me here, or message the office on WhatsApp.', 'تفضّل جوابًا أسرع؟ اسألني هنا، أو راسل المكتب على واتساب.']]),
      [ASK('Ask Mursil', 'اسأل مُرسِل', ''), L('WhatsApp the office', 'راسل المكتب على واتساب', 'https://wa.me/2348073747650')]],
    [/\/qur/, V([
      ['Asking about Qur’an memorisation or the Ijazah? I can explain the programme.', 'تسأل عن حفظ القرآن أو الإجازة؟ أستطيع أن أشرح لك البرنامج.'],
      ['From the first surahs to the full Ijazah: ask me how the Qur’an College guides each student.', 'من أوائل السور إلى الإجازة الكاملة: اسألني كيف ترافق كلية القرآن كل طالب.']]),
      [ASK('Ask about hifz', 'اسأل عن الحفظ', AR ? 'كيف يسير برنامج الحفظ في كلية القرآن؟' : 'How does the hifz programme at the Qur’an College work?')]]
  ];
  var GENERAL = [
    [V([
      ['I am Mursil, the smart digital agent of Sultan Hanafi Royal Schools. I know this school in detail, from the creche to the Ijazah, and I answer at any hour. Try me.', 'أنا مُرسِل، الوكيل الرقمي الذكي لمدارس السلطان حنفي الملكية. أعرف هذه المدرسة بالتفصيل، من الحضانة إلى الإجازة، وأجيب في أي ساعة. جرّبني.'],
      ['Fees, classes, boarding, the calendar or the next step to apply: ask me, and you will have a clear answer in seconds. I am Mursil.', 'الرسوم، الصفوف، السكن الداخلي، التقويم، أو خطوتك التالية للتقديم: اسألني، وستحصل على جواب واضح في ثوانٍ. أنا مُرسِل.'],
      ['I speak English, Arabic, French and Yoruba, and on most browsers I can listen as well as read. Press the microphone and simply tell me what you need.', 'أتحدث العربية والإنجليزية والفرنسية واليوروبا، وفي معظم المتصفحات أستطيع أن أستمع كما أقرأ. اضغط على الميكروفون وأخبرني بما تحتاج.']]),
      [ASK('Ask Mursil', 'اسأل مُرسِل', ''), L('Apply online', 'قدّم الآن', '/admission/apply/')]],
    [V([
      ['Do you lead a school? StromeX Technologies built me for Sultan Hanafi. The same platform runs admissions, portals, results and parent communication, and helps a school grow.', 'هل تقود مدرسة؟ طوّرتني StromeX Technologies لمدارس السلطان حنفي. والمنصة نفسها تدير القبول والبوابات والنتائج والتواصل مع أولياء الأمور، وتساعد المدرسة على النمو.']]),
      [ASK('Ask how', 'اسأل كيف', AR ? 'من طوّر مُرسِل، وكيف يمكن لمدرستي الاستفادة من المنصة نفسها؟' : TR('Who developed Mursil, and how can my school use the same platform?'))]],
    [V([
      ['Assalamu alaikum. I am Mursil, the digital agent of Sultan Hanafi Royal Schools. How may I help you?', 'السلام عليكم. أنا مُرسِل، الوكيل الرقمي لمدارس السلطان حنفي الملكية. كيف أستطيع مساعدتك؟'],
      ['Welcome. I am Mursil, and I answer for the school online. Ask me anything about admissions or school life.', 'أهلاً بك. أنا مُرسِل، وأجيب باسم المدرسة عبر الإنترنت. اسألني عن القبول أو الحياة المدرسية.'],
      ['Mursil here. If you have a question about the school, I can answer it now.', 'معك مُرسِل. إن كان لديك سؤال عن المدرسة فأستطيع أن أجيبك الآن.']]),
      [ASK('Ask Mursil', 'اسأل مُرسِل', ''), L('Admissions', 'القبول', P + '/admission/')]],
    [V([
      ['Still deciding? The admissions office can answer you directly.', 'لا تزال تقارن بين المدارس؟ يستطيع مكتب القبول أن يجيبك مباشرةً.'],
      ['Choosing a school is a big decision. I can help you compare, or put you in touch with the admissions office.', 'اختيار المدرسة قرارٌ مهم. أستطيع أن أساعدك في المقارنة، أو أن أصلك بمكتب القبول.']]),
      [L('WhatsApp the office', 'راسل المكتب على واتساب', 'https://wa.me/2348073747650'), L('Contact', 'اتصل بنا', P + '/contact/')]],
    [V([
      ['Need to verify a certificate or a result? It takes a few seconds.', 'تحتاج إلى التحقّق من شهادة أو نتيجة؟ يستغرق ذلك ثوانيَ معدودة.'],
      ['Holding one of our certificates? Anyone can confirm it online, at any hour.', 'تحمل إحدى شهاداتنا؟ يمكن لأيّ أحد أن يتحقّق منها عبر الإنترنت في أيّ وقت.']]),
      [L('Verify a credential', 'تحقّق من وثيقة', P + '/verify/')]],
    [V([
      ['Looking for something in particular? Type your question and I will take you to the right page.', 'تبحث عن أمرٍ محدّد؟ اكتب سؤالك وسأدلّك على الصفحة المناسبة.'],
      ['Short of time? Ask me in one line, and I will answer in one.', 'وقتك ضيّق؟ اسألني في سطر، وسأجيبك في سطر.']]),
      [ASK('Ask Mursil', 'اسأل مُرسِل', '')]],
    [V([
      ['A note on your privacy: this platform runs only over encrypted connections, and portal passwords are never stored in readable form.', 'ملاحظة عن خصوصيتكم: تعمل هذه المنصة عبر اتصالاتٍ مشفّرة فقط، ولا تُخزَّن كلمات مرور البوابة بصيغةٍ مقروءة أبدًا.'],
      ['Your information is safe with us. Forms are guarded against automated attacks, and personal data is handled under the school’s Data Protection Policy.', 'معلوماتكم في أمانٍ معنا. فالنماذج محميةٌ من الهجمات الآلية، وتُعالَج البيانات الشخصية وفق سياسة حماية البيانات في المدرسة.']]),
      [L('Data protection', 'حماية البيانات', P + '/policies/#policy-IT-02')]]
  ];
  var READ = [V([
      ['Is the text small on your screen? Switch to the phone layout with the switch at the top of the page.', 'هل النص صغيرٌ على شاشتك؟ يمكنك التبديل إلى تخطيط الهاتف من المفتاح أعلى الصفحة.'],
      ['Reading on a phone? The phone layout makes the text larger; the switch is at the top.', 'تقرأ على الهاتف؟ تخطيط الهاتف يكبّر النص، والمفتاح في أعلى الصفحة.']]),
    [[AR ? 'تخطيط الهاتف' : 'Phone layout', { view: 'phone' }]]];
  var DWELLMSG = [V([
      ['Have you found what you were looking for? I can help you choose, or put you in touch with the admissions office.', 'هل وجدت ما تبحث عنه؟ أستطيع مساعدتك في الاختيار، أو أن أصلك بمكتب القبول.'],
      ['You have been reading for a while. Is there a question I can answer for you?', 'تقرأ منذ مدّة. هل من سؤالٍ أستطيع أن أجيبك عنه؟'],
      ['Still with us? If something is unclear, ask me; that is what I am here for.', 'ما زلت معنا؟ إن كان شيءٌ غير واضح فاسألني، فهذا ما أنا هنا من أجله.']]),
    [ASK('Help me', 'ساعدني', ''), L('Contact the office', 'تواصل مع المكتب', P + '/contact/')]];
  var SEC = {
    'peace-of-mind': [V([
      ['Every commitment in this section is backed by a written school policy. Would you like to read them?', 'كل التزامٍ في هذا القسم تسنده سياسةٌ مكتوبة للمدرسة. هل تودّ الاطلاع عليها؟'],
      ['Is there a worry we have not answered here? Ask me, and I will answer it directly.', 'هل من أمرٍ يقلقك لم نُجب عنه هنا؟ اسألني وسأجيبك مباشرةً.']]),
      [L('The policies', 'السياسات', P + '/policies/'), ASK('Ask Mursil', 'اسأل مُرسِل', '')]],
    'figures': [V([
      ['The school is growing every term, and places for the new session are open now.', 'المدرسة تنمو كل فصل، والمقاعد للعام الجديد متاحةٌ الآن.']]),
      [L('Apply online', 'قدّم الآن', '/admission/apply/')]],
    'reel': [V([
      ['Photographs tell part of the story; a visit tells the rest. Shall I help you arrange one?', 'الصور تروي جزءاً من القصة، والزيارة تروي الباقي. هل أساعدك في ترتيب زيارة؟']]),
      [L('Arrange a visit', 'رتّب زيارة', P + '/contact/')]],
    'schools': [V([
      ['Not sure which of the four schools suits your child? Tell me their age and I will advise you.', 'لست متأكداً أيّ المدارس الأربع تناسب طفلك؟ أخبرني بعمره وسأنصحك.']]),
      [ASK('Help me choose', 'ساعدني في الاختيار', AR ? 'أيّ مدرسة تناسب طفلي؟' : 'Which school is right for my child?')]],
    'admission': [V([
      ['Applying takes about 10 to 15 minutes online, and your details travel over an encrypted connection.', 'التقديم عبر الإنترنت يستغرق نحو 10 إلى 15 دقيقة، وتنتقل بياناتكم عبر اتصالٍ مشفّر.']]),
      [L('Apply online', 'قدّم الآن', '/admission/apply/'), ASK('Ask a question', 'اطرح سؤالاً', '')]],
    'questions': [V([
      ['Is there a worry about boarding we have not answered? Ask me, and I will answer it now.', 'هل من أمرٍ يقلقك بشأن السكن الداخلي لم نُجب عنه؟ اسألني وسأجيبك الآن.']]),
      [ASK('Ask about boarding', 'اسأل عن السكن', AR ? 'أخبرني عن السكن الداخلي.' : 'Tell me about boarding.')]],
    'parents-ask': [V([
      ['Have a question that is not listed here? Ask me; I answer at once.', 'لديك سؤالٌ غير مذكور هنا؟ اسألني، فأنا أجيب فورًا.']]),
      [ASK('Ask Mursil', 'اسأل مُرسِل', '')]]
  };
  function one(list) { return list[Math.floor(Math.random() * list.length)]; }

  function ctxMsg() {
    for (var i = 0; i < CTX.length; i++) if (CTX[i][0].test(path)) return [one(CTX[i][1]), CTX[i][2]];
    return null;
  }

  var shown = +get(SS, 'shrsTipsN') || 0;
  var used = (get(SS, 'shrsTipsUsed') || '').split(',');
  var closes = +get(SS, 'shrsTipsX') || 0;
  function lastAt() { return +get(SS, 'shrsTipsAt') || 0; }

  function pick(kind) {
    if (kind === 'dwell') return [one(DWELLMSG[0]), DWELLMSG[1]];
    var c = ctxMsg();
    if (c && used.indexOf(path) < 0) { used.push(path); return c; }
    var html = document.documentElement;
    var pool = GENERAL.slice();
    if (html.getAttribute('data-view') === 'full' && used.indexOf('read') < 0) return (used.push('read'), [one(READ[0]), READ[1]]);
    var order = pool.map(function (_, k) { return k; }).sort(function () { return Math.random() - 0.5; });
    for (var n = 0; n < order.length; n++) { var k = order[n]; if (used.indexOf('g' + k) < 0) { used.push('g' + k); return [one(pool[k][0]), pool[k][1]]; } }
    return null;
  }

  function busy() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    var panel = document.querySelector('[data-assistant-panel]');
    if (panel && !panel.hidden) return true;
    var open = document.querySelectorAll('.view-sheet, .mw.is-in, .pc-panel.is-open, .navlinks.open, [role="dialog"][aria-modal="true"]');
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
    clearTimeout(hideT); if (typing && typing !== 1) clearInterval(typing); typing = null;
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
    msg.innerHTML = '<span class="cg-dots" aria-hidden="true"><i></i><i></i><i></i></span>'; var i = 0;
    clearInterval(typing); typing = 1;
    setTimeout(function () { if (typing !== 1) return; msg.textContent = ''; typing = setInterval(function () {
      i += 1 + (text.charAt(i) === ' ' ? 1 : 0);
      msg.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typing); typing = null; card.classList.add('is-done');
        if (!card.classList.contains('is-held')) armHide();
      }
    }, 22); }, 650);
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
  if ('IntersectionObserver' in window) {
    var secT = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var id = e.target.id;
        clearTimeout(secT[id]);
        if (!e.isIntersecting) return;
        secT[id] = setTimeout(function () {
          if (closes >= 2 || shown >= MAX || used.indexOf('s:' + id) >= 0) return;
          if ((card && card.classList.contains('is-up')) || busy()) return;
          if (Date.now() - lastAt() < 30e3 || Date.now() - enteredAt < 8e3) return;
          used.push('s:' + id); show([one(SEC[id][0]), SEC[id][1]]);
        }, 2200);
      });
    }, { threshold: 0.35 });
    Object.keys(SEC).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
})();
