/* Tasbīḥ counter (/tasbih/). Counts are kept in this browser only
   (localStorage); nothing is sent anywhere. */
(function () {
  'use strict';
  var root = document.querySelector('[data-tb]');
  if (!root) return;
  var AR = (document.documentElement.lang || '').indexOf('ar') === 0;
  var LG = (document.documentElement.lang || 'en').slice(0, 2);

  var P = {
    subhan: { ar: 'سُبْحَانَ اللَّهِ', tr: 'Subḥān Allāh', en: 'Glory be to Allah' },
    hamd: { ar: 'الْحَمْدُ لِلَّهِ', tr: 'Al-ḥamdu lillāh', en: 'All praise is for Allah' },
    akbar: { ar: 'اللَّهُ أَكْبَرُ', tr: 'Allāhu akbar', en: 'Allah is the Greatest' },
    tahlil: { ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', tr: 'Lā ilāha illā Allāhu waḥdahu lā sharīka lah, lahu al-mulku wa lahu al-ḥamd, wa huwa ʿalā kulli shayʾin qadīr', en: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His the praise, and He has power over all things.' },
    istighfar: { ar: 'أَسْتَغْفِرُ اللَّهَ', tr: 'Astaghfiru Allāh', en: 'I seek the forgiveness of Allah' },
    bihamdih: { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Subḥān Allāhi wa bi-ḥamdih', en: 'Glory be to Allah, and praise be to Him' },
    salawat: { ar: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', tr: 'Allāhumma ṣalli ʿalā Muḥammad', en: 'O Allah, send blessings upon Muhammad' },
    free: { ar: '', tr: '', en: '' }
  };
  var SETS = {
    prayer: { steps: [['subhan', 33], ['hamd', 33], ['akbar', 33], ['tahlil', 1]], src: AR ? 'صحيح مسلم 597' : 'Ṣaḥīḥ Muslim 597' },
    sleep: { steps: [['subhan', 33], ['hamd', 33], ['akbar', 34]], src: AR ? 'صحيح البخاري 3705، وصحيح مسلم 2727' : 'Ṣaḥīḥ al-Bukhārī 3705; Ṣaḥīḥ Muslim 2727' },
    istighfar: { steps: [['istighfar', 100]], src: AR ? 'صحيح مسلم 2702' : 'Ṣaḥīḥ Muslim 2702' },
    bihamdih: { steps: [['bihamdih', 100]], src: AR ? 'صحيح البخاري 6405، وصحيح مسلم 2691' : 'Ṣaḥīḥ al-Bukhārī 6405; Ṣaḥīḥ Muslim 2691' },
    salawat: { steps: [['salawat', 0]], src: AR ? 'صحيح مسلم 408' : 'Ṣaḥīḥ Muslim 408' },
    free: { steps: [['free', 0]], src: '' }
  };
  var T = AR
    ? { of: 'من', step: 'الذكر', done: 'تمّ، تقبّل الله', again: 'ابدأوا من جديد', src: 'المصدر:', today: 'اليوم', free: 'عدٌّ حرّ' }
    : ({
      fr: { of: 'sur', step: 'Dhikr', done: 'Terminé. Qu’Allah l’accepte.', again: 'Recommencer', src: 'Source :', today: 'Aujourd’hui', free: 'Comptage libre' },
      yo: { of: 'nínú', step: 'Dhikr', done: 'Ó ti parí. Kí Allah gbà á.', again: 'Tún bẹ̀rẹ̀', src: 'Orísun:', today: 'Òní', free: 'Kíkà láìní ààlà' }
    })[LG] || { of: 'of', step: 'Dhikr', done: 'Complete. May Allah accept it.', again: 'Start again', src: 'Source:', today: 'Today', free: 'Free count' };
  var MEAN = {
    fr: { subhan: 'Gloire à Allah', hamd: 'Toute louange est à Allah', akbar: 'Allah est le plus Grand', tahlil: 'Nul ne mérite d’être adoré en dehors d’Allah, Seul, sans associé. À Lui la royauté et à Lui la louange, et Il est capable de toute chose.', istighfar: 'Je demande pardon à Allah', bihamdih: 'Gloire et louange à Allah', salawat: 'Ô Allah, prie sur Muhammad' },
    yo: { subhan: 'Ògo ni fún Allah', hamd: 'Gbogbo ọpẹ́ ni fún Allah', akbar: 'Allah ló tóbi jùlọ', tahlil: 'Kò sí ẹni tí ó yẹ fún ìjọ́sìn àfi Allah nìkan, kò ní akẹgbẹ́. Tirẹ̀ ni ìjọba, tirẹ̀ sì ni ọpẹ́, Òun sì ni Alágbára lórí ohun gbogbo.', istighfar: 'Mo tọrọ àforíjìn lọ́dọ̀ Allah', bihamdih: 'Ògo ni fún Allah, ọpẹ́ sì ni fún Un', salawat: 'Allah, ṣe ìkẹ́ fún Muhammad' }
  }[LG] || {};

  var $ = function (s) { return root.querySelector(s); };
  var dial = $('[data-tb-tap]'), nEl = $('[data-tb-n]'), tEl = $('[data-tb-target]'), ring = $('[data-tb-ring]');
  var arEl = $('[data-tb-ar]'), trEl = $('[data-tb-tr]'), enEl = $('[data-tb-en]'), stepEl = $('[data-tb-step]');
  var srcEl = $('[data-tb-src]'), todayEl = $('[data-tb-today]'), doneEl = $('[data-tb-done]');
  var vib = $('[data-tb-vibrate]');
  var C = 2 * Math.PI * 46;
  ring.style.strokeDasharray = C;

  var KEY = 'shrs.tasbih.v1';
  var store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  if (store.day !== dayKey()) { store.day = dayKey(); store.today = 0; }
  var state = { set: store.set && SETS[store.set] ? store.set : 'prayer', step: 0, n: 0, finished: false, wait: false };
  if (store.vibrate === false) vib.checked = false;

  function save() {
    store.set = state.set; store.vibrate = vib.checked;
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }
  function buzz(ms) { if (vib.checked && navigator.vibrate) navigator.vibrate(ms); }

  function render() {
    var set = SETS[state.set], st = set.steps[state.step], p = P[st[0]], target = st[1];
    arEl.textContent = st[0] === 'free' ? '' : p.ar;
    if (trEl) trEl.textContent = p.tr;
    if (enEl) enEl.textContent = MEAN[st[0]] || p.en;
    root.classList.toggle('is-free', st[0] === 'free');
    root.classList.toggle('is-long', p.ar.length > 40);
    nEl.textContent = state.n;
    tEl.textContent = target ? (T.of + ' ' + target) : (st[0] === 'free' ? T.free : '');
    var frac = target ? Math.min(state.n / target, 1) : 0;
    ring.style.strokeDashoffset = C * (1 - frac);
    stepEl.textContent = set.steps.length > 1 ? (T.step + ' ' + (state.step + 1) + ' ' + T.of + ' ' + set.steps.length) : '';
    srcEl.textContent = set.src ? (T.src + ' ' + set.src) : '';
    todayEl.textContent = store.today || 0;
    doneEl.hidden = !state.finished;
    dial.disabled = state.finished;
    root.querySelectorAll('[data-tb-set]').forEach(function (b) {
      var on = b.getAttribute('data-tb-set') === state.set;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function tap() {
    if (state.finished || state.wait) return;
    var set = SETS[state.set], target = set.steps[state.step][1];
    state.n++; store.today = (store.today || 0) + 1;
    dial.classList.remove('is-pulse'); void dial.offsetWidth; dial.classList.add('is-pulse');
    if (target && state.n >= target) {
      if (state.step < set.steps.length - 1) {
        buzz(120); state.wait = true; render();
        setTimeout(function () { state.wait = false; if (state.step < set.steps.length - 1) state.step++; state.n = 0; render(); }, 380);
        save(); return;
      }
      state.finished = true; buzz([80, 60, 160]);
    } else buzz(12);
    save(); render();
  }
  function reset() { state.wait = false; state.step = 0; state.n = 0; state.finished = false; render(); }

  dial.addEventListener('click', tap);
  $('[data-tb-undo]').addEventListener('click', function () {
    if (state.finished) { state.finished = false; }
    if (state.n > 0) { state.n--; store.today = Math.max(0, (store.today || 0) - 1); save(); }
    render();
  });
  $('[data-tb-reset]').addEventListener('click', reset);
  $('[data-tb-again]').addEventListener('click', reset);
  vib.addEventListener('change', save);
  root.querySelectorAll('[data-tb-set]').forEach(function (b) {
    b.addEventListener('click', function () { state.set = b.getAttribute('data-tb-set'); save(); reset(); });
  });
  render();
})();
