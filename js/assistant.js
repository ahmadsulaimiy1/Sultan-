(function(){
  var root = document.querySelector('[data-assistant]');
  if(!root || !window.ASSISTANT_CONFIG) return;
  var config = window.ASSISTANT_CONFIG;
  var strings = config.strings;
  var speechLang = config.speechLang || (config.lang === 'ar' ? 'ar-SA' : 'en-US');

  var panel = root.querySelector('[data-assistant-panel]');
  var headEl = root.querySelector('[data-assistant-head]');
  var messagesEl = root.querySelector('[data-assistant-messages]');
  var startersEl = root.querySelector('[data-assistant-starters]');
  var toggleBtn = root.querySelector('[data-assistant-toggle]');
  var closeBtn = root.querySelector('[data-assistant-close]');
  var minimizeBtn = root.querySelector('[data-assistant-minimize]');
  var fullscreenBtn = root.querySelector('[data-assistant-fullscreen]');
  var newChatBtn = root.querySelector('[data-assistant-new]');
  var form = root.querySelector('[data-assistant-form]');
  var input = root.querySelector('[data-assistant-input]');
  var sendBtn = root.querySelector('[data-assistant-send]');
  var stopBtn = root.querySelector('[data-assistant-stop]');
  var micBtn = root.querySelector('[data-assistant-mic]');
  var speakToggleBtn = root.querySelector('[data-assistant-speak-toggle]');
  var contactToggleBtn = root.querySelector('[data-assistant-contact-toggle]');
  var uploadBtn = root.querySelector('[data-assistant-upload-btn]');
  var uploadInput = root.querySelector('[data-assistant-upload]');
  var attachmentEl = root.querySelector('[data-assistant-attachment]');
  var attachmentLabelEl = root.querySelector('[data-assistant-attachment-label]');
  var attachmentRemoveBtn = root.querySelector('[data-assistant-attachment-remove]');

  var MAX_USER_TURNS = 40;
  var MAX_ATTACHMENT_CHARS = 6000;
  var MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;
  var WHATSAPP_NUMBER = '2348073747650';
  var PREFS_KEY = 'shrsPersonalisation_v2';
  var headSubEl = root.querySelector('.assistant-head-sub');
  var OFFICE_LABELS = {
    en: {
      admissions: 'Admissions Office', parent: 'Parent Services', student: 'Student Affairs',
      academic: 'Academic Office', quran: "Qur'an College Office",
    },
    ar: {
      admissions: 'مكتب القبول', parent: 'خدمات أولياء الأمور', student: 'شؤون الطلاب',
      academic: 'المكتب الأكاديمي', quran: 'مكتب كلية القرآن',
    },
    fr: {
      admissions: 'Bureau des admissions', parent: 'Services aux parents', student: 'Vie scolaire',
      academic: 'Bureau pédagogique', quran: "Bureau du Qur'an College",
    },
    yo: {
      admissions: 'Ọ́fíìsì Ìgbàwọlé', parent: 'Iṣẹ́ fún Òbí', student: 'Ọ̀rọ̀ Akẹ́kọ̀ọ́',
      academic: 'Ọ́fíìsì Ẹ̀kọ́', quran: "Ọ́fíìsì Qur'an College",
    },
  };

  function currentPrefs(){
    try{
      var raw = window.localStorage.getItem(PREFS_KEY);
      return raw ? JSON.parse(raw) : {};
    }catch(err){ return {}; }
  }
  function currentOffice(){ return currentPrefs().aiOffice || null; }
  function currentCommunicationStyle(){ return currentPrefs().aiCommunicationStyle || null; }

  function updateOfficeBadge(){
    if(!headSubEl) return;
    var office = currentOffice();
    var labels = OFFICE_LABELS[config.lang] || OFFICE_LABELS.en;
    headSubEl.textContent = (office && labels[office]) ? labels[office] : (strings.subtitle || 'Sultan Hanafi Royal Schools');
  }
  updateOfficeBadge();
  document.addEventListener('sultan:personalisation-changed', updateOfficeBadge);

  var history = [];
  var pendingAttachment = null;
  var activeController = null;
  var speakEnabled = false;
  var recognizing = false;
  var recognition = null;
  var scriptCache = {};

  function broadcastCovering(){
    var covering = !panel.hidden && !panel.classList.contains('is-minimized');
    document.dispatchEvent(new CustomEvent('sultan:chat-covering', { detail: { covering: covering } }));
  }

  function open(){
    ensureAudio();
    if(audioCtx && audioCtx.state === 'suspended'){ try{ audioCtx.resume(); }catch(e){} }
    panel.hidden = false;
    panel.classList.remove('is-minimized');
    toggleBtn.setAttribute('aria-expanded', 'true');
    if(!messagesEl.childElementCount) renderStarters();
    input.focus();
    broadcastCovering();
  }
  function close(){
    panel.hidden = true;
    panel.classList.remove('is-minimized', 'is-fullscreen');
    fullscreenBtn.classList.remove('is-active');
    fullscreenBtn.setAttribute('aria-pressed', 'false');
    document.body.classList.remove('assistant-fullscreen-lock');
    toggleBtn.setAttribute('aria-expanded', 'false');
    broadcastCovering();
  }
  toggleBtn.addEventListener('click', function(){ panel.hidden ? open() : close(); });
  /* For Mursil's welcome card: open the conversation, or open it listening. */
  window.SHRSAssistant = {
    open: function(){ open(); },
    listen: function(){ open(); if(micBtn && !micBtn.disabled && !recognizing) setTimeout(function(){ micBtn.click(); }, 250); },
    hasVoice: function(){ return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  };
  // Other parts of the site (the helper prompts in js/concierge.js) can open
  // the assistant with a question already asked.
  document.addEventListener('sultan:ask', function(e){
    open();
    var q = e && e.detail && e.detail.text;
    if(q) sendMessage(q);
  });
  closeBtn.addEventListener('click', close);

  minimizeBtn.addEventListener('click', function(){
    var minimizing = !panel.classList.contains('is-minimized');
    panel.classList.toggle('is-minimized', minimizing);
    minimizeBtn.setAttribute('aria-pressed', String(minimizing));
    if(minimizing){
      panel.classList.remove('is-fullscreen');
      fullscreenBtn.classList.remove('is-active');
      fullscreenBtn.setAttribute('aria-pressed', 'false');
      document.body.classList.remove('assistant-fullscreen-lock');
    }
    broadcastCovering();
  });
  headEl.addEventListener('click', function(e){
    if(e.target.closest('.assistant-head-actions')) return;
    if(panel.classList.contains('is-minimized')){
      panel.classList.remove('is-minimized');
      minimizeBtn.setAttribute('aria-pressed', 'false');
      broadcastCovering();
    }
  });
  fullscreenBtn.addEventListener('click', function(){
    var entering = !panel.classList.contains('is-fullscreen');
    panel.classList.toggle('is-fullscreen', entering);
    fullscreenBtn.classList.toggle('is-active', entering);
    fullscreenBtn.setAttribute('aria-pressed', String(entering));
    document.body.classList.toggle('assistant-fullscreen-lock', entering);
    if(entering){
      panel.classList.remove('is-minimized');
      minimizeBtn.setAttribute('aria-pressed', 'false');
    }
    broadcastCovering();
  });

  function scrollToBottom(){
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // --- Typing: Mursil writes its words out, with a soft key sound ---
  // Replies arrive from the server in bursts; the typist evens them out into
  // a steady hand, speeding up only when it falls far behind. Each key gets a
  // slightly different click, so it sounds like typing rather than a metronome.
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var soundOn = true;
  try{ soundOn = localStorage.getItem('shrsTypeSound') !== 'off'; }catch(e){}
  var audioCtx = null, noiseBuf = null, lastTick = 0;
  function ensureAudio(){
    if(audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    try{
      audioCtx = new AC();
      noiseBuf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.03), audioCtx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for(var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }catch(e){ audioCtx = null; }
    return audioCtx;
  }
  function keyTick(ch){
    if(!soundOn || !audioCtx || document.hidden) return;
    var now = audioCtx.currentTime;
    if(now - lastTick < 0.045) return;
    lastTick = now;
    try{
      var src = audioCtx.createBufferSource(); src.buffer = noiseBuf;
      var bp = audioCtx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.value = (ch === ' ' ? 900 : 1700) + Math.random() * 1500; bp.Q.value = 2.5 + Math.random() * 2;
      var g = audioCtx.createGain();
      var v = (ch === ' ' ? 0.07 : 0.05) * (0.7 + Math.random() * 0.6);
      g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
      src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
      src.start(now); src.stop(now + 0.032);
    }catch(e){}
  }
  var typists = [];
  function typist(el){
    var t = { el: el, target: '', shown: 0, timer: null, onDone: null };
    t.to = function(text){ t.target = text; if(reduceMotion){ t.shown = text.length; el.textContent = text; return; } if(!t.timer) t.step(); };
    t.step = function(){
      var back = t.target.length - t.shown;
      if(back <= 0){ t.timer = null; el.classList.remove('is-typing'); if(t.onDone){ var f = t.onDone; t.onDone = null; f(); } return; }
      el.classList.add('is-typing');
      var n = back > 160 ? 4 : back > 60 ? 2 : 1;
      t.shown += n;
      el.textContent = t.target.slice(0, t.shown);
      keyTick(t.target.charAt(t.shown - 1));
      scrollToBottom();
      var ch = t.target.charAt(t.shown - 1);
      var delay = /[.!?؟،,;:]/.test(ch) ? 70 : 16 + Math.random() * 18;
      t.timer = setTimeout(t.step, delay);
    };
    t.finish = function(){ clearTimeout(t.timer); t.timer = null; t.shown = t.target.length; el.textContent = t.target; el.classList.remove('is-typing'); };
    typists.push(t);
    return t;
  }
  function stopTypists(){ typists.forEach(function(t){ t.finish(); }); typists = []; }

  function addMessage(text, who){
    var div = document.createElement('div');
    div.className = 'assistant-msg assistant-msg-' + (who || 'bot');
    div.textContent = text;
    messagesEl.appendChild(div);
    scrollToBottom();
    return div;
  }

  function addNotice(text){
    var div = document.createElement('div');
    div.className = 'assistant-msg assistant-msg-notice';
    div.textContent = text;
    messagesEl.appendChild(div);
    scrollToBottom();
    return div;
  }

  function lastUserText(){
    for(var i = history.length - 1; i >= 0; i--){
      if(history[i].role === 'user' && typeof history[i].content === 'string' && history[i].content.trim()){
        return history[i].content.trim();
      }
    }
    return '';
  }

  function whatsappHref(){
    var q = lastUserText();
    var text = q ? (strings.whatsappPrefill + ' ' + q) : strings.whatsappPrefill;
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text.slice(0, 700));
  }


  /* When live answers are not available (not switched on, or the network
     fails), Mursil still answers the common questions itself from the
     school's published facts, and offers the office directly: WhatsApp,
     a call, or email. Nothing technical is ever shown to a visitor. */

  /* Islamic dates are worked out on the visitor's device from today's date,
     never written by hand, so a countdown cannot go stale. */
  function islamicLine(lang){
    var H = window.SHRSHijri; if(!H) return null;
    var jd = H.todayJD(), t = H.jdToHijri(jd);
    var EV = [[9,1,{en:'Ramadan',ar:'رمضان',fr:'le Ramadan',yo:'Ramadan'}],[10,1,{en:'Eid al-Fitr',ar:'عيد الفطر',fr:'l’Aïd al-Fitr',yo:'Ìtúnu Àwẹ̀ (Eid al-Fitr)'}],[12,10,{en:'Eid al-Adha',ar:'عيد الأضحى',fr:'l’Aïd al-Adha',yo:'Ọdún Iléyá (Eid al-Adha)'}]];
    var best = null;
    EV.forEach(function(e){ var y = t.year, d = H.hijriToJD(y, e[0], e[1]); if(d < jd){ y++; d = H.hijriToJD(y, e[0], e[1]); } if(!best || d - jd < best.n) best = { n: d - jd, name: e[2][lang] || e[2].en }; });
    var today = H.label(lang === 'ar' ? 'ar' : 'en', t);
    if(lang === 'ar') return 'اليوم ' + today + '. ' + (best.n === 0 ? 'اليوم ' + best.name + '.' : 'يحلّ ' + best.name + ' بعد نحو ' + best.n + ' يومًا، بإذن الله، والموعد النهائي يتبع رؤية الهلال.');
    if(lang === 'fr') return 'Nous sommes le ' + today + '. ' + (best.n === 0 ? 'C’est aujourd’hui ' + best.name + '.' : best.name.charAt(0).toUpperCase() + best.name.slice(1) + ' est dans environ ' + best.n + ' jours, in sha Allah ; la date exacte dépend de l’observation du croissant.');
    if(lang === 'yo') return 'Òní jẹ́ ' + today + '. ' + (best.n === 0 ? 'Òní ni ' + best.name + '.' : best.name + ' ku nǹkan bí ọjọ́ ' + best.n + ', in sha Allah; ọjọ́ gangan dá lórí rírí oṣù.');
    return 'Today is ' + today + '. ' + (best.n === 0 ? 'Today is ' + best.name + '.' : best.name + ' is about ' + best.n + ' days away, in sha Allah; the exact date follows the sighting of the moon.');
  }

  var LOCAL = {
    en: {
      base: '/',
      rules: [
        [/mursil|who (built|made|developed|created)|stromex|are you (a |an )?(bot|robot|human|ai)|your name|platform|my school/i, 'I am Mursil, the digital agent of Sultan Hanafi Royal Schools, developed by StromeX Technologies. I answer for the school at any hour, in English, Arabic, French and Yoruba, and on most browsers I can also listen. The same StromeX platform runs this school’s admissions, portals, results and parent communication; school leaders who would like it for their own school are welcome to contact the office, who will connect them with StromeX.', []],
        [/ramad|eid|hijri|islamic (date|calendar)|rajab|sha.?ban|muharram/i, function(){ return islamicLine('en'); }, [['Islamic calendar','academic-calendar/']]],
        [/bully|safe|safety|security|harass|protect/i, 'Your child’s safety comes first. Bullying is not permitted at Sultan Hanafi: our Anti-Bullying & Disciplinary Policy, close supervision and caring staff prevent it, and any attempt is dealt with firmly by the Disciplinary Committee. Boarders are supervised day and night by Hostel Guardians, and boys and girls live in separate sections.', [['Our policies','policies/']]],
        [/curricul|subject|teach|learn|science|english|arabic|computer|\bai\b/i, 'We teach a blended national and international curriculum: the sciences, mathematics, the arts and humanities, technology, financial intelligence and artificial intelligence, among others, alongside the Qur’an, Arabic and the Islamic sciences in the same school day.', [['Academics','academics/']]],
        [/fee|cost|tuition|price|pay|how much|bill/i, 'Our fees for the 2026/2027 session are published in full for every class, day and boarding. As an example, a new entrant to Creche & Nursery pays ₦180,000 for the first term, and JSS 1 is ₦340,000. Fees are paid each term.', [['School fees','admission/fees/']]],
        [/admi|apply|enrol|enroll|register|\bform\b|\bplace\b|entrance/i, 'Admission for the 2026/2027 session is open now. You can apply online in about 10 to 15 minutes; the Registrar’s office then contacts you to arrange the entrance assessment.', [['Apply now','/admission/apply/'],['School fees','admission/fees/']]],
        [/board|hostel|dorm|live in|stay/i, 'Boarding is available for the Royal College and the Qur’an College, for pupils from nine to sixteen, with resident Hostel Guardians and full or partial boarding.', [['Boarding','boarding/'],['Boarding fees','admission/fees/#boarding']]],
        [/where|address|locat|campus|direction|map|visit/i, 'Our two campuses are in Ikorodu, Lagos State. The Royal College is at 15 Imowonla Road, AP Bus Stop, off Gberigbe–Agura Road. You are welcome to arrange a visit.', [['Contact and directions','contact/']]],
        [/resum|term|calendar|holiday|vacation|when.*(start|begin)/i, 'The second term resumes on Monday, 11 January 2027, in line with the Lagos State school calendar.', [['Academic calendar','academic-calendar/']]],
        [/qur|hifz|memori|tahfiz|ijazah/i, 'The Qur’an College offers memorisation (hifz) with tajwid, through to the Ijazah, for day pupils and boarders.', [['The Qur’an College','academics/quran-college/']]]
      ],
      fallback: 'Thank you for your question. Our admissions office will answer you personally; the quickest way is WhatsApp, and we usually reply the same working day.',
      wa: 'WhatsApp the office', call: 'Call the office', mail: 'Email us'
    },
    ar: {
      base: '/ar/',
      rules: [
        [/مرسل|من (طوّر|صنع|برمج)|ستروم|StromeX|اسمك|منصة|مدرستي/i, 'أنا مُرسِل، الوكيل الرقمي لمدارس السلطان حنفي الملكية، من تطوير StromeX Technologies. أجيب باسم المدرسة في أي ساعة، بالعربية والإنجليزية والفرنسية واليوروبا، وفي معظم المتصفحات أستطيع أن أستمع أيضًا. والمنصة نفسها تدير القبول والبوابات والنتائج والتواصل مع أولياء الأمور في هذه المدرسة؛ ومن أراد مثلها لمدرسته فليتواصل مع المكتب ليصله بـ StromeX.', []],
        [/رمضان|عيد|هجري|رجب|شعبان|محرم/i, function(){ return islamicLine('ar'); }, [['التقويم','academic-calendar/']]],
        [/تنمّر|تنمر|أمان|سلامة|حماية|تحرش/i, 'سلامة طفلك أولًا. لا مكان للتنمّر في مدارس السلطان حنفي: فسياسة مكافحة التنمّر والانضباط، والإشراف الدقيق، والعاملون الحريصون يمنعونه، وأي محاولة تعالجها لجنة الانضباط بحزم. ويشرف مشرفو السكن على الطلاب الداخليين ليلًا ونهارًا، وللبنين والبنات أقسام منفصلة.', [['السياسات','policies/']]],
        [/رسوم|تكلف|سعر|مصاريف|كم/i, 'رسوم العام الدراسي 2026/2027 منشورة كاملةً لكل صف، للطلاب النهاريين والداخليين. فمثلًا يدفع الطالب الجديد في الحضانة 180,000 نيرة للفصل الأول، وفي الصف الأول المتوسط 340,000 نيرة. وتُدفع الرسوم كل فصل.', [['الرسوم الدراسية','admission/fees/']]],
        [/قبول|تسجيل|التحاق|استمارة|مقعد/i, 'القبول للعام الدراسي 2026/2027 مفتوح الآن. يمكنكم التقديم عبر الإنترنت في نحو 10 إلى 15 دقيقة، ثم يتواصل معكم مكتب المسجّل لترتيب اختبار القبول.', [['قدّم الآن','/admission/apply/'],['الرسوم الدراسية','admission/fees/']]],
        [/داخلي|سكن|إقامة|مبيت/i, 'السكن الداخلي متاح في الكلية الملكية وكلية القرآن الكريم للطلاب من سن التاسعة إلى السادسة عشرة، بإشراف مشرفي سكن مقيمين، بنظام كامل أو جزئي.', [['السكن الداخلي','boarding/']]],
        [/أين|عنوان|موقع|حرم|زيارة|خريطة/i, 'يقع حرما المدارس في إيكورودو بولاية لاغوس، والكلية الملكية في 15 طريق إيموونلا، موقف AP، قبالة طريق غبيريغبي–أغورا. ونرحّب بترتيب زيارة.', [['التواصل والعنوان','contact/']]],
        [/استئناف|الفصل|التقويم|إجازة|عطلة|متى/i, 'يُستأنف الفصل الدراسي الثاني يوم الاثنين 11 يناير 2027، وفق التقويم المدرسي لولاية لاغوس.', [['التقويم الأكاديمي','academic-calendar/']]],
        [/قرآن|حفظ|تحفيظ|إجازة/i, 'تقدّم كلية القرآن الكريم برنامج الحفظ مع التجويد حتى الإجازة، للطلاب النهاريين والداخليين.', [['كلية القرآن الكريم','academics/quran-college/']]]
      ],
      fallback: 'شكرًا على سؤالكم. سيجيبكم مكتب القبول شخصيًا، وأسرع وسيلة هي واتساب، وعادةً نردّ في يوم العمل نفسه.',
      wa: 'راسل المكتب على واتساب', call: 'اتصل بالمكتب', mail: 'راسلنا بالبريد'
    },
    fr: {
      base: '/fr/',
      rules: [
        [/mursil|qui (a|vous a) (cr[ée]{1,2}|d[ée]velopp)|stromex|votre nom|plateforme|mon [ée]cole/i, 'Je suis Mursil, l’agent numérique des Écoles royales Sultan Hanafi, développé par StromeX Technologies. Je réponds pour l’école à toute heure, en anglais, arabe, français et yoruba, et sur la plupart des navigateurs je peux aussi écouter. La même plateforme StromeX gère les admissions, les portails, les résultats et la communication avec les parents de l’école ; les responsables d’établissement intéressés peuvent contacter le secrétariat, qui les mettra en relation avec StromeX.', []],
        [/ramad|a[iï]d|eid|h[ée]gir|hijri|rajab/i, function(){ return islamicLine('fr'); }, [['Calendrier','academic-calendar/']]],
        [/harc[eè]l|s[ée]curit|prot[ée]g/i, 'La sécurité de votre enfant passe avant tout. Le harcèlement n’a pas sa place à Sultan Hanafi : notre politique anti-harcèlement et disciplinaire, une surveillance attentive et un personnel bienveillant le préviennent, et toute tentative est traitée fermement par le comité de discipline. Les internes sont encadrés jour et nuit, garçons et filles dans des sections séparées.', [['Nos politiques','policies/']]],
        [/frais|co[uû]t|scolarit|prix|payer|combien|facture|fee/i, 'Les frais de l’année 2026/2027 sont publiés en détail pour chaque classe, externat et internat. Par exemple, un nouvel élève en crèche et maternelle paie 180 000 ₦ pour le premier trimestre, et la JSS 1 coûte 340 000 ₦. Les frais se paient chaque trimestre.', [['Frais de scolarité','admission/fees/']]],
        [/admis|inscri|candidat|postuler|place|entr[ée]e|test/i, 'Les admissions pour l’année 2026/2027 sont ouvertes. Vous pouvez postuler en ligne en 10 à 15 minutes environ ; le bureau du registraire vous contacte ensuite pour organiser le test d’entrée.', [['Postuler','/admission/apply/'],['Frais de scolarité','admission/fees/']]],
        [/internat|pension|dortoir|loger|h[ée]berg/i, 'L’internat est proposé au Royal College et au Qur’an College, pour les élèves de neuf à seize ans, avec des surveillants d’internat résidents, en internat complet ou partiel.', [['L’internat','boarding/'],['Frais d’internat','admission/fees/#boarding']]],
        [/o[uù]|adresse|situ|campus|itin[ée]raire|carte|visite/i, 'Nos deux campus se trouvent à Ikorodu, dans l’État de Lagos. Le Royal College est au 15, Imowonla Road, AP Bus Stop, off Gberigbe–Agura Road. Vous êtes les bienvenus pour une visite.', [['Contact et itinéraire','contact/']]],
        [/rentr[ée]e|reprise|trimestre|calendrier|vacances|cong[ée]|quand/i, 'Le deuxième trimestre reprend le lundi 11 janvier 2027, conformément au calendrier scolaire de l’État de Lagos.', [['Calendrier scolaire','academic-calendar/']]],
        [/coran|qur|hifz|m[ée]moris|tahfiz|ijaza/i, 'Le Qur’an College propose la mémorisation (hifz) avec le tajwid, jusqu’à l’Ijazah, pour les externes et les internes.', [['Le Qur’an College','academics/quran-college/']]]
      ],
      fallback: 'Merci pour votre question. Notre bureau des admissions vous répondra personnellement ; le plus rapide est WhatsApp, et nous répondons généralement le jour ouvrable même.',
      wa: 'Écrire au bureau sur WhatsApp', call: 'Appeler le bureau', mail: 'Nous écrire'
    },
    yo: {
      base: '/yo/',
      rules: [
        [/mursil|ta ló ṣe|stromex|orúkọ rẹ|pèpéle|ilé-ẹ̀kọ́ mi/i, 'Èmi ni Mursil, aṣojú oní-nọ́ńbà Sultan Hanafi Royal Schools, tí StromeX Technologies ṣe. Mo ń dáhùn fún ilé-ẹ̀kọ́ nígbàkígbà, ní Gẹ̀ẹ́sì, Lárúbáwá, Faransé àti Yorùbá, lórí ọ̀pọ̀ ẹ̀rọ ìtàkùn mo sì lè gbọ́ ohùn. Pèpéle StromeX kan náà ló ń ṣàkóso ìgbaniwọlé, ẹnu-ọ̀nà ayélujára, èsì àti ìbánisọ̀rọ̀ pẹ̀lú òbí ní ilé-ẹ̀kọ́ yìí; olórí ilé-ẹ̀kọ́ tó bá fẹ́ irú rẹ̀ lè kàn sí ọ́fíìsì, wọn yóò sì so wọ́n pọ̀ mọ́ StromeX.', []],
        [/ramad|ìtúnu|iléyá|eid|hijri|rajab/i, function(){ return islamicLine('yo'); }, [['Kàlẹ́ńdà','academic-calendar/']]],
        [/ìfòòró|ifooro|bully|ààbò|aabo|safe/i, 'Ààbò ọmọ yín ló ṣáájú. Ìfòòró kò sí àyè ní Sultan Hanafi: ìlànà ìdènà ìfòòró àti ìbáwí wa, àbójútó tímọ́tímọ́ àti àwọn òṣìṣẹ́ olùtọ́jú ń dènà rẹ̀, Ìgbìmọ̀ Ìbáwí sì ń bójú tó ìgbìyànjú èyíkéyìí pẹ̀lú ìdúróṣinṣin. Àwọn Olùtọ́jú Ilé-ìgbé ń bójú tó akẹ́kọ̀ọ́ ilé-ìgbé lọ́sàn-án àti lóru, ọkùnrin àti obìnrin sì ní apá tiwọn lọ́tọ̀.', [['Àwọn ìlànà','policies/']]],
        [/owó|elo|iye|sanwó|ìsanwó|fee/i, 'Owó ilé-ẹ̀kọ́ fún sáà 2026/2027 wà ní kíkún fún gbogbo kíláàsì, fún akẹ́kọ̀ọ́ ọ̀sán àti ilé-ìgbé. Fún àpẹẹrẹ, akẹ́kọ̀ọ́ tuntun ní Creche & Nursery ń san ₦180,000 fún tẹ́ẹ̀mù àkọ́kọ́, JSS 1 sì jẹ́ ₦340,000. A máa ń san owó ní tẹ́ẹ̀mù kọ̀ọ̀kan.', [['Owó ilé-ẹ̀kọ́','admission/fees/']]],
        [/ìgbàwọlé|igbawole|forúkọ|bẹ̀wẹ̀|bewe|àyè|ìdánwò|admi/i, 'Ìgbàwọlé fún sáà 2026/2027 ti ṣí sílẹ̀ báyìí. O lè bẹ̀wẹ̀ lórí ayélujára láàrin ìṣẹ́jú mẹ́wàá sí mẹ́ẹ̀ẹ́dógún; ọ́fíìsì Akọ̀wé Àkọsílẹ̀ yóò sì kàn sí ọ láti ṣètò ìdánwò àbáwọlé.', [['Bẹ̀wẹ̀ báyìí','/admission/apply/'],['Owó ilé-ẹ̀kọ́','admission/fees/']]],
        [/ilé-ìgbé|ile-igbe|hostel|gbé|board/i, 'Ilé-ìgbé wà fún Royal College àti Qur’an College, fún akẹ́kọ̀ọ́ láti ọmọ ọdún mẹ́sàn-án sí mẹ́rìndínlógún, pẹ̀lú Olùtọ́jú Ilé-ìgbé tí ń gbé níbẹ̀, ní kíkún tàbí ní apá kan.', [['Ilé-ìgbé','boarding/'],['Owó ilé-ìgbé','admission/fees/#boarding']]],
        [/níbo|nibo|àdírẹ́sì|adiresi|ibo|ogba|máàpù|ìbẹ̀wò/i, 'Ogba wa méjèèjì wà ní Ìkọrọdú, Ìpínlẹ̀ Èkó. Royal College wà ní 15 Imowonla Road, AP Bus Stop, off Gberigbe–Agura Road. Ẹ kú àbọ̀ láti wá ṣe ìbẹ̀wò.', [['Ìkànsí àti ìtọ́sọ́nà','contact/']]],
        [/padà|wọlé|tẹ́ẹ̀mù|teemu|kàlẹ́ńdà|isinmi|ìsinmi|nígbà wo/i, 'Tẹ́ẹ̀mù kejì yóò bẹ̀rẹ̀ ní Ọjọ́ Ajé, 11 Oṣù Kínní 2027, gẹ́gẹ́ bí kàlẹ́ńdà ilé-ẹ̀kọ́ Ìpínlẹ̀ Èkó.', [['Kàlẹ́ńdà ẹ̀kọ́','academic-calendar/']]],
        [/kùránì|qur|hifz|àkọ́sórí|akosori|tahfiz|ijaza/i, 'Qur’an College ń kọ́ni ní àkọ́sórí Al-Qur’an (hifz) pẹ̀lú tajwid, títí dé Ijazah, fún akẹ́kọ̀ọ́ ọ̀sán àti ti ilé-ìgbé.', [['Qur’an College','academics/quran-college/']]]
      ],
      fallback: 'Ẹ ṣé fún ìbéèrè yín. Ọ́fíìsì ìgbàwọlé wa yóò dá yín lóhùn fúnra wọn; ọ̀nà tí ó yára jù ni WhatsApp, a sì máa ń dáhùn ní ọjọ́ iṣẹ́ kan náà.',
      wa: 'Kọ sí ọ́fíìsì lórí WhatsApp', call: 'Pe ọ́fíìsì', mail: 'Fi ímeèlì ránṣẹ́ sí wa'
    }
  };
  // More of what families ask, answered from the school's own published
  // information, so Mursil can still help when there is no connection.
  (function(){
    var X = {
      en: [
        [/phone|call|whatsapp|contact|email|reach|number/i, 'You can reach the school office on +234 807 374 7650 (calls and WhatsApp) or at info@shroyalschools.com. WhatsApp is the quickest, and the office usually replies the same working day.', [['Contact','contact/']]],
        [/which school|four schools|schools do you|campus(es)?\b|nursery|primary|creche|kindergarten/i, 'Sultan Hanafi has four schools on two campuses in Ikorodu: the Nursery & Primary School and the School of Islamic & Arabic Studies on the Imowonla campus, and the Royal College and the Qur’an College at the AP Bus Stop campus. The Nursery & Primary School takes children from the creche to Primary 5.', [['The four schools','academics/']]],
        [/royal college|secondary|jss|sss|waec|neco/i, 'Sultan Hanafi Royal College is the secondary school, JSS 1 to SSS 3, for day students and boarders. Its Principal is Dr. Adegoke Musa Olatunji.', [['Royal College','academics/royal-college/']]],
        [/islamic studies|arabic studies|islamiyy|madrasa|weekend/i, 'The School of Islamic & Arabic Studies teaches the Qur’an, Arabic and the Islamic sciences, on the Imowonla campus.', [['Islamic & Arabic Studies','academics/arabic-islamic-studies/']]],
        [/approv|licen|registered|accredit|government|ministry/i, 'On Thursday, 15 October 2026 the Lagos State Ministry of Basic and Secondary Education presented Sultan Hanafi Royal Schools with its provisional approval letter.', [['The approval','news/provisional-approval/']]],
        [/job|career|vacanc|cv|employ|teach here|work (here|with)/i, 'The school recruits educators for the Royal College, the Nursery & Primary School and the Qur’an and Islamic studies, as well as support staff. You can apply on the Careers page with your CV attached.', [['Careers','careers/']]],
        [/founder|chairman|proprietor|owner|head of school|principal|head teacher/i, 'The school was founded by Mr. Zakariya Olanrewaju Anofi, Chairman of the Board of Governors and Head of Schools. The Principal of the Royal College is Dr. Adegoke Musa Olatunji, and the Head Teacher of the Nursery & Primary School is Mrs. Mariam Tope AbdulKareem.', [['Governance and leadership','about/governance/']]],
        [/result|portal|login|report card|password/i, 'Parents and students sign in to the school portal for results, notices and fees. The portal needs an internet connection, because it shows each family’s private records.', [['Parent portal','/portal/login/']]]
      ],
      ar: [
        [/هاتف|اتصال|واتساب|تواصل|بريد|رقم/i, 'يمكنكم التواصل مع مكتب المدرسة على الرقم ‎+234 807 374 7650‎ (اتصال وواتساب) أو عبر info@shroyalschools.com. واتساب هو الأسرع، ويرد المكتب عادة في يوم العمل نفسه.', [['اتصل بنا','contact/']]],
        [/أي مدرسة|المدارس|الحرم|الروضة|الحضانة|الابتدائي/i, 'لمدارس السلطان حنفي أربع مدارس في حرمين في إيكورودو: مدرسة الحضانة والابتدائية ومدرسة الدراسات الإسلامية والعربية في حرم إيموونلا، والكلية الملكية وكلية القرآن في حرم موقف AP. وتقبل مدرسة الحضانة والابتدائية الأطفال من الحضانة حتى الصف الخامس الابتدائي.', [['المدارس الأربع','academics/']]],
        [/الكلية الملكية|الثانوي|المتوسط/i, 'كلية السلطان حنفي الملكية هي المدرسة الثانوية من JSS 1 إلى SSS 3، للطلاب النهاريين والداخليين، ومديرها الدكتور أديغوكي موسى أولاتونجي.', [['الكلية الملكية','academics/royal-college/']]],
        [/ترخيص|موافقة|اعتماد|الحكومة|الوزارة/i, 'في يوم الخميس 15 أكتوبر 2026 سلّمت وزارة التعليم الأساسي والثانوي بولاية لاغوس مدارسَ السلطان حنفي الملكية خطابَ الموافقة المؤقتة.', [['الموافقة','news/provisional-approval/']]],
        [/وظيف|توظيف|عمل|سيرة/i, 'توظف المدرسة معلمين للكلية الملكية ومدرسة الحضانة والابتدائية والدراسات القرآنية والإسلامية، إضافة إلى موظفي الدعم. يمكنكم التقديم في صفحة الوظائف مع إرفاق السيرة الذاتية.', [['الوظائف','careers/']]],
        [/المؤسس|رئيس مجلس|المالك|المدير/i, 'أسّس المدارسَ السيد زكريا أولانريواجو أنوفي، رئيس مجلس الأمناء ومدير المدارس. ومدير الكلية الملكية الدكتور أديغوكي موسى أولاتونجي.', [['الحوكمة والقيادة','about/governance/']]],
        [/نتيج|البوابة|دخول|كلمة المرور/i, 'يدخل أولياء الأمور والطلاب إلى بوابة المدرسة لمتابعة النتائج والإعلانات والرسوم. وتحتاج البوابة إلى اتصال بالإنترنت لأنها تعرض السجلات الخاصة بكل أسرة.', [['بوابة أولياء الأمور','/portal/login/']]]
      ],
      fr: [
        [/téléphone|telephone|appeler|whatsapp|contact|e-?mail|numéro/i, 'Vous pouvez joindre le secrétariat au +234 807 374 7650 (appels et WhatsApp) ou à info@shroyalschools.com. WhatsApp est le plus rapide ; le bureau répond en général le jour ouvrable même.', [['Contact','contact/']]],
        [/quelle école|quatre écoles|campus|maternelle|crèche|primaire/i, 'Sultan Hanafi compte quatre écoles sur deux campus à Ikorodu : l’école maternelle et primaire et l’école d’études islamiques et arabes sur le campus d’Imowonla, le Royal College et le Qur’an College sur le campus d’AP Bus Stop. L’école maternelle et primaire accueille les enfants de la crèche au Primary 5.', [['Les quatre écoles','academics/']]],
        [/royal college|secondaire|collège|lycée/i, 'Le Sultan Hanafi Royal College est l’établissement secondaire, de JSS 1 à SSS 3, pour externes et internes. Son principal est le Dr Adegoke Musa Olatunji.', [['Royal College','academics/royal-college/']]],
        [/agrément|agrement|autorisation|approuv|ministère|gouvernement/i, 'Le jeudi 15 octobre 2026, le ministère de l’Éducation de base et secondaire de l’État de Lagos a remis à Sultan Hanafi Royal Schools sa lettre d’agrément provisoire.', [['L’agrément','news/provisional-approval/']]],
        [/emploi|recrut|carrière|cv|travailler/i, 'L’école recrute des enseignants pour le Royal College, l’école maternelle et primaire et les études coraniques et islamiques, ainsi que du personnel d’appui. Postulez sur la page Carrières en joignant votre CV.', [['Carrières','careers/']]],
        [/fondateur|président|propriétaire|directeur|principal/i, 'L’école a été fondée par M. Zakariya Olanrewaju Anofi, président du conseil d’administration et chef des écoles. Le principal du Royal College est le Dr Adegoke Musa Olatunji.', [['Gouvernance','about/governance/']]],
        [/résultat|resultat|portail|connexion|mot de passe/i, 'Parents et élèves se connectent au portail de l’école pour les résultats, les annonces et les frais. Le portail nécessite une connexion internet, car il affiche les dossiers privés de chaque famille.', [['Portail des parents','/portal/login/']]]
      ],
      yo: [
        [/fóònù|foonu|pè|whatsapp|ìkànsí|ikansi|ímeèlì|imeeli|nọ́mbà/i, 'Ẹ lè kàn sí ọ́fíìsì ilé-ẹ̀kọ́ lórí +234 807 374 7650 (ìpè àti WhatsApp) tàbí ní info@shroyalschools.com. WhatsApp ló yára jù; ọ́fíìsì sábà máa ń fèsì ní ọjọ́ iṣẹ́ kan náà.', [['Ìkànsí','contact/']]],
        [/ilé-ẹ̀kọ́ mẹ́rin|ile-eko merin|ogba|nọ́sírì|nosiri|alakọbẹrẹ|alákọ̀ọ́bẹ̀rẹ̀/i, 'Sultan Hanafi ní ilé-ẹ̀kọ́ mẹ́rin ní ogba méjì ní Ìkọrọdú: Nursery & Primary àti School of Islamic & Arabic Studies wà ní ogba Imowonla; Royal College àti Qur’an College wà ní ogba AP Bus Stop. Nursery & Primary ń gba ọmọ láti creche títí dé Primary 5.', [['Ilé-ẹ̀kọ́ mẹ́rin','academics/']]],
        [/royal college|girama|sẹ́kọ́ńdírì|sekondiri/i, 'Sultan Hanafi Royal College ni ilé-ẹ̀kọ́ girama, láti JSS 1 dé SSS 3, fún akẹ́kọ̀ọ́ ọ̀sán àti ti ilé-ìgbé. Ọ̀gá àgbà rẹ̀ ni Dr. Adegoke Musa Olatunji.', [['Royal College','academics/royal-college/']]],
        [/ìfọwọ́sí|ifowosi|ìjọba|ijoba|ilé-iṣẹ́ ètò ẹ̀kọ́/i, 'Ní Ọjọ́bọ̀, 15 Oṣù Kẹwàá 2026, Ilé-iṣẹ́ Ètò Ẹ̀kọ́ Alákọ̀ọ́bẹ̀rẹ̀ àti Girama ti Ìpínlẹ̀ Èkó fún Sultan Hanafi Royal Schools ní lẹ́tà ìfọwọ́sí onígbà díẹ̀.', [['Ìfọwọ́sí','news/provisional-approval/']]],
        [/iṣẹ́|ise|cv|gbaniṣiṣẹ́/i, 'Ilé-ẹ̀kọ́ ń gba olùkọ́ fún Royal College, Nursery & Primary àti ẹ̀kọ́ Kùránì àti Islam, pẹ̀lú àwọn òṣìṣẹ́ ìrànlọ́wọ́. Ẹ lè béèrè lójú ewé Careers pẹ̀lú CV yín.', [['Careers','careers/']]],
        [/olùdásílẹ̀|oludasile|alága|alaga|ọ̀gá|oga/i, 'Ọ̀gbẹ́ni Zakariya Olanrewaju Anofi ló dá ilé-ẹ̀kọ́ sílẹ̀; òun ni Alága Ìgbìmọ̀ Alákòóso àti Olórí àwọn Ilé-ẹ̀kọ́. Ọ̀gá àgbà Royal College ni Dr. Adegoke Musa Olatunji.', [['Ìṣàkóso','about/governance/']]],
        [/èsì|esi|portal|wọlé|wole|ọ̀rọ̀ aṣínà/i, 'Òbí àti akẹ́kọ̀ọ́ ń wọlé sí portal ilé-ẹ̀kọ́ fún èsì, ìkéde àti owó ilé-ẹ̀kọ́. Portal nílò ìntánẹ́ẹ̀tì, nítorí ó ń fi àkọsílẹ̀ àṣírí ìdílé kọ̀ọ̀kan hàn.', [['Portal òbí','/portal/login/']]]
      ]
    };
    Object.keys(X).forEach(function(l){ if(LOCAL[l]) LOCAL[l].rules = LOCAL[l].rules.concat(X[l]); });
  })();
  var OFFLINE_NOTE = {
    en: 'There is no internet connection on this device at the moment, so I am answering from what is saved here.',
    ar: 'لا يوجد اتصال بالإنترنت على هذا الجهاز الآن، لذلك أجيب مما هو محفوظ عليه.',
    fr: 'Cet appareil n’a pas de connexion internet pour le moment ; je réponds donc à partir de ce qui y est enregistré.',
    yo: 'Kò sí ìntánẹ́ẹ̀tì lórí ẹ̀rọ yìí báyìí, nítorí náà mo ń dáhùn láti inú ohun tí a ti fi pamọ́ síbí.'
  };
  function localPack(){ return LOCAL[config.lang] || LOCAL.en; }
  function localAnswer(q){
    var pk = localPack(), r = pk.rules;
    for(var i=0;i<r.length;i++){ if(r[i][0].test(q || '')){ var tx = typeof r[i][1] === 'function' ? r[i][1]() : r[i][1]; if(tx) return { text: tx, links: r[i][2] }; } }
    return { text: pk.fallback, links: [] };
  }
  function addOfficeActions(links){
    var pk = localPack(), box = document.createElement('div');
    box.className = 'assistant-actions';
    (links || []).forEach(function(l){
      var a = document.createElement('a'); a.className = 'assistant-act is-page';
      a.href = l[1].charAt(0) === '/' ? l[1] : pk.base + l[1]; a.textContent = l[0]; box.appendChild(a);
    });
    var wa = document.createElement('a'); wa.className = 'assistant-act is-wa'; wa.href = whatsappHref(); wa.target = '_blank'; wa.rel = 'noopener'; wa.textContent = pk.wa; box.appendChild(wa);
    var tel = document.createElement('a'); tel.className = 'assistant-act'; tel.href = 'tel:+2348073747650'; tel.textContent = pk.call; box.appendChild(tel);
    var em = document.createElement('a'); em.className = 'assistant-act'; em.href = 'mailto:info@shroyalschools.com'; em.textContent = pk.mail; box.appendChild(em);
    messagesEl.appendChild(box); scrollToBottom();
  }

  function addEscalationLink(){
    var a = document.createElement('a');
    a.className = 'assistant-escalate';
    a.href = whatsappHref();
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = strings.continueOnWhatsapp;
    messagesEl.appendChild(a);
    scrollToBottom();
    return a;
  }

  // A different welcome each time: never the one this device saw last.
  function pickGreeting(){
    var list = (strings.greetings && strings.greetings.length) ? strings.greetings : [strings.greeting];
    var last = -1;
    try{ last = +localStorage.getItem('shrsGreet'); }catch(e){}
    var i = Math.floor(Math.random() * list.length);
    if(list.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    try{ localStorage.setItem('shrsGreet', String(i)); }catch(e){}
    return list[i];
  }

  function renderStarters(){
    startersEl.innerHTML = '';
    if(!config.starters || !config.starters.length) return;
    typist(addMessage('', 'bot')).to(pickGreeting());
    config.starters.forEach(function(s){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'assistant-chip';
      btn.textContent = s.label;
      btn.addEventListener('click', function(){
        startersEl.innerHTML = '';
        sendMessage(s.prompt);
      });
      startersEl.appendChild(btn);
    });
  }

  function setBusy(busy){
    input.disabled = busy;
    sendBtn.hidden = busy;
    stopBtn.hidden = !busy;
    uploadBtn.disabled = busy;
    micBtn.disabled = busy;
  }

  function userTurnCount(){
    var n = 0;
    for(var i = 0; i < history.length; i++){ if(history[i].role === 'user') n++; }
    return n;
  }

  function speak(text){
    if(!speakEnabled || !window.speechSynthesis) return;
    try{
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = speechLang;
      window.speechSynthesis.speak(utter);
    }catch(err){ /* speech synthesis unavailable — silently skip */ }
  }

  function buildOutgoingContent(text){
    if(!pendingAttachment) return text;
    var blocks = [{ type: 'text', text: text || (pendingAttachment.kind === 'image' ? '(see attached image)' : '(see attached document)') }];
    if(pendingAttachment.kind === 'text'){
      blocks.push({ type: 'text', text: 'Attached file "' + pendingAttachment.label + '":\n' + pendingAttachment.text });
    } else if(pendingAttachment.kind === 'image'){
      blocks.push({ type: 'image', source: { type: 'base64', media_type: pendingAttachment.mediaType, data: pendingAttachment.data } });
    }
    return blocks;
  }

  function sendMessage(text){
    text = (text || '').trim();
    if(!text && !pendingAttachment) return;
    if(userTurnCount() >= MAX_USER_TURNS){
      addNotice(strings.longConversation);
      addEscalationLink();
      return;
    }

    var displayText = text || (pendingAttachment ? '[' + pendingAttachment.label + ']' : '');
    addMessage(displayText, 'user');

    history.push({ role: 'user', content: buildOutgoingContent(text) });
    clearAttachment();
    input.value = '';
    autosize();
    streamReply();
  }

  async function streamReply(){
    activeController = new AbortController();
    setBusy(true);
    var botEl = addMessage(strings.thinking + '…', 'bot');
    botEl.classList.add('assistant-msg-pending');
    var full = '';
    var botTyper = null;

    try{
      if(navigator.onLine === false){ var off = new Error('offline'); off.offline = true; throw off; }
      var res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lang: config.lang, office: currentOffice(), style: currentCommunicationStyle(), messages: history }),
        signal: activeController.signal,
      });

      if(!res.ok || !res.body){
        var errPayload = null;
        try{ errPayload = await res.json(); }catch(e){}
        throw new Error((errPayload && errPayload.error) || strings.errorGeneric);
      }

      var reader = res.body.getReader();
      var decoder = new TextDecoder();
      var startedStreaming = false;

      while(true){
        var chunk = await reader.read();
        if(chunk.done) break;
        var piece = decoder.decode(chunk.value, { stream: true });
        if(!piece) continue;
        if(!startedStreaming){
          startedStreaming = true;
          botEl.classList.remove('assistant-msg-pending');
          botEl.textContent = '';
          botTyper = typist(botEl);
        }
        full += piece;
        botTyper.to(full);
      }

      if(full.trim()){
        history.push({ role: 'assistant', content: full });
        speak(full);
      } else {
        botEl.remove();
      }
    }catch(err){
      if(err && err.name === 'AbortError'){
        if(full.trim()){
          history.push({ role: 'assistant', content: full });
        } else {
          botEl.remove();
        }
      } else {
        if(botTyper) botTyper.finish();
        botEl.classList.remove('assistant-msg-pending');
        botEl.classList.add('assistant-msg-error');
        botEl.classList.remove('assistant-msg-error');
        var local = localAnswer(lastUserText());
        botEl.textContent = '';
        var noNet = navigator.onLine === false || (err && (err.offline || err.name === 'TypeError'));
        var said = noNet ? (OFFLINE_NOTE[config.lang] || OFFLINE_NOTE.en) + '\n\n' + local.text : local.text;
        var t = typist(botEl); t.to(said);
        history.push({ role: 'assistant', content: local.text });
        addOfficeActions(local.links);
      }
    } finally {
      setBusy(false);
      activeController = null;
      input.focus();
    }
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    sendMessage(input.value);
  });
  input.addEventListener('keydown', function(e){
    if(e.key === 'Enter' && !e.shiftKey){
      e.preventDefault();
      sendMessage(input.value);
    }
  });
  function autosize(){
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }
  input.addEventListener('input', autosize);

  stopBtn.addEventListener('click', function(){
    if(activeController) activeController.abort();
    if(window.speechSynthesis) window.speechSynthesis.cancel();
  });

  newChatBtn.addEventListener('click', function(){
    if(activeController) activeController.abort();
    if(window.speechSynthesis) window.speechSynthesis.cancel();
    history = [];
    clearAttachment();
    stopTypists();
    messagesEl.innerHTML = '';
    input.value = '';
    autosize();
    renderStarters();
  });

  // --- Voice output toggle ---
  function updateSpeakToggleLabel(){
    speakToggleBtn.textContent = speakEnabled ? strings.speakToggleOn : strings.speakToggleOff;
    speakToggleBtn.setAttribute('aria-pressed', String(speakEnabled));
  }
  updateSpeakToggleLabel();
  speakToggleBtn.addEventListener('click', function(){
    speakEnabled = !speakEnabled;
    if(!speakEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
    updateSpeakToggleLabel();
  });

  // --- Typing sound toggle, beside "Read replies aloud" ---
  var soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.className = speakToggleBtn.className;
  function updateSoundLabel(){
    soundBtn.textContent = soundOn ? (strings.soundOn || 'Typing sound: on') : (strings.soundOff || 'Typing sound: off');
    soundBtn.setAttribute('aria-pressed', String(soundOn));
  }
  updateSoundLabel();
  soundBtn.addEventListener('click', function(){
    soundOn = !soundOn;
    try{ localStorage.setItem('shrsTypeSound', soundOn ? 'on' : 'off'); }catch(e){}
    updateSoundLabel();
  });
  speakToggleBtn.parentNode.insertBefore(soundBtn, speakToggleBtn.nextSibling);

  // --- Voice input ---
  var SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(SpeechRecognitionCtor){
    recognition = new SpeechRecognitionCtor();
    recognition.lang = speechLang;
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.addEventListener('result', function(e){
      var transcript = '';
      for(var i = 0; i < e.results.length; i++){
        transcript += e.results[i][0].transcript;
      }
      input.value = transcript;
      autosize();
    });
    recognition.addEventListener('end', function(){
      recognizing = false;
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
    });
    recognition.addEventListener('error', function(){
      recognizing = false;
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
    });

    micBtn.addEventListener('click', function(){
      if(recognizing){
        recognition.stop();
        return;
      }
      try{
        recognition.start();
        recognizing = true;
        micBtn.classList.add('is-listening');
        micBtn.setAttribute('aria-pressed', 'true');
      }catch(err){ /* already started or blocked — ignore */ }
    });
  } else {
    micBtn.addEventListener('click', function(){
      addNotice(strings.micUnsupported);
    });
  }

  // --- Document / image attachment ---
  function setAttachment(label, kind, payload){
    pendingAttachment = Object.assign({ label: label, kind: kind }, payload);
    attachmentLabelEl.textContent = label;
    attachmentEl.hidden = false;
  }
  function clearAttachment(){
    pendingAttachment = null;
    attachmentEl.hidden = true;
    attachmentLabelEl.textContent = '';
    uploadInput.value = '';
  }
  attachmentRemoveBtn.addEventListener('click', clearAttachment);
  uploadBtn.addEventListener('click', function(){ uploadInput.click(); });

  function loadScriptOnce(src){
    if(scriptCache[src]) return scriptCache[src];
    scriptCache[src] = new Promise(function(resolve, reject){
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function(){ reject(new Error('load failed')); };
      document.head.appendChild(s);
    });
    return scriptCache[src];
  }

  function readAsText(file){
    return new Promise(function(resolve, reject){
      var reader = new FileReader();
      reader.onload = function(){ resolve(reader.result); };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }
  function readAsArrayBuffer(file){
    return new Promise(function(resolve, reject){
      var reader = new FileReader();
      reader.onload = function(){ resolve(reader.result); };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }
  function readAsDataURL(file){
    return new Promise(function(resolve, reject){
      var reader = new FileReader();
      reader.onload = function(){ resolve(reader.result); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function extractPdfText(file){
    await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    var buffer = await readAsArrayBuffer(file);
    var doc = await window.pdfjsLib.getDocument({ data: buffer }).promise;
    var text = '';
    for(var i = 1; i <= doc.numPages && text.length < MAX_ATTACHMENT_CHARS; i++){
      var page = await doc.getPage(i);
      var content = await page.getTextContent();
      text += content.items.map(function(it){ return it.str; }).join(' ') + '\n';
    }
    return text;
  }

  async function extractDocxText(file){
    await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
    var buffer = await readAsArrayBuffer(file);
    var result = await window.mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value;
  }

  uploadInput.addEventListener('change', async function(){
    var file = uploadInput.files && uploadInput.files[0];
    if(!file) return;

    if(file.size > MAX_ATTACHMENT_BYTES){
      addNotice(strings.uploadTooLarge);
      uploadInput.value = '';
      return;
    }

    var name = file.name || 'attachment';
    var lower = name.toLowerCase();
    var reading = addNotice(strings.uploadReading);

    try{
      if(file.type.indexOf('image/') === 0){
        var dataUrl = await readAsDataURL(file);
        var base64 = dataUrl.split(',')[1];
        setAttachment(name, 'image', { mediaType: file.type, data: base64 });
      } else if(file.type === 'text/plain' || lower.endsWith('.txt')){
        var text = await readAsText(file);
        setAttachment(name, 'text', { text: text.slice(0, MAX_ATTACHMENT_CHARS) });
      } else if(file.type === 'application/pdf' || lower.endsWith('.pdf')){
        var pdfText = await extractPdfText(file);
        setAttachment(name, 'text', { text: pdfText.slice(0, MAX_ATTACHMENT_CHARS) });
      } else if(lower.endsWith('.docx') || file.type.indexOf('wordprocessingml') !== -1){
        var docxText = await extractDocxText(file);
        setAttachment(name, 'text', { text: docxText.slice(0, MAX_ATTACHMENT_CHARS) });
      } else {
        addNotice(strings.uploadUnsupported);
        uploadInput.value = '';
        reading.remove();
        return;
      }
      reading.remove();
    }catch(err){
      reading.remove();
      addNotice(strings.uploadReadError);
      uploadInput.value = '';
    }
  });

  // --- On-demand lead capture (real staff handoff, not gated behind a decision tree) ---
  function renderContactForm(){
    var waLink = document.createElement('a');
    waLink.className = 'assistant-escalate';
    waLink.href = whatsappHref();
    waLink.target = '_blank';
    waLink.rel = 'noopener';
    waLink.textContent = strings.continueOnWhatsapp;
    messagesEl.appendChild(waLink);

    var wrap = document.createElement('div');
    wrap.className = 'assistant-msg assistant-msg-bot';
    var form = document.createElement('form');
    form.className = 'assistant-contact-form';
    form.innerHTML =
      '<input type="text" name="full_name" placeholder="' + strings.namePlaceholder + '" required />' +
      '<input type="text" name="contact" placeholder="' + strings.contactPlaceholder + '" required />' +
      '<input type="hidden" name="_subject" value="' + strings.emailSubject + '" />' +
      '<input type="hidden" name="_template" value="table" />' +
      '<input type="hidden" name="_captcha" value="false" />' +
      '<input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" />' +
      '<button type="submit" class="btn btn-gold">' + strings.sendLabel + '</button>';

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var btn = form.querySelector('button');
      var originalLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = strings.sendingLabel;
      var fd = new FormData(form);
      fd.append('language', config.lang);
      fd.append('submitted_at', new Date().toISOString());
      var endpoint = config.endpoint.replace('formsubmit.co/', 'formsubmit.co/ajax/');
      fetch(endpoint, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
        .then(function(res){
          if(!res.ok) throw new Error('bad status ' + res.status);
          form.remove();
          addMessage(strings.sentConfirmation, 'bot');
        })
        .catch(function(err){
          if((navigator.onLine === false || (err && err.name === 'TypeError')) && window.SHRSOutbox){
            var ref = 'MSG-' + Date.now().toString(36).toUpperCase();
            window.SHRSOutbox.keep(ref, endpoint, fd).then(function(){
              form.remove();
              addMessage(({ en:'There is no connection at the moment. Your message is saved on this device and will be sent to the office automatically as soon as you are back online.',
                ar:'لا يوجد اتصال الآن. رسالتكم محفوظة على هذا الجهاز وستُرسل إلى المكتب تلقائياً فور عودة الاتصال.',
                fr:'Pas de connexion pour le moment. Votre message est enregistré sur cet appareil et sera envoyé automatiquement au bureau dès le retour de la connexion.',
                yo:'Kò sí ìntánẹ́ẹ̀tì báyìí. A ti fi ìfiránṣẹ́ yín pamọ́ sórí ẹ̀rọ yìí, yóò sì lọ sí ọ́fíìsì fúnra rẹ̀ ní kété tí ìntánẹ́ẹ̀tì bá padà.' })[config.lang] || '', 'bot');
            }).catch(function(){ btn.disabled = false; btn.textContent = originalLabel; addMessage(strings.sendError, 'bot'); });
            return;
          }
          btn.disabled = false;
          btn.textContent = originalLabel;
          addMessage(strings.sendError, 'bot');
        });
    });
    wrap.appendChild(form);
    messagesEl.appendChild(wrap);
    scrollToBottom();
  }
  contactToggleBtn.addEventListener('click', function(){
    if(!messagesEl.childElementCount) renderStarters();
    renderContactForm();
  });
})();

/* rev 2026-12-14b */
