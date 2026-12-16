/* ===================================================================
   THE HIJRI CALENDAR
   -------------------------------------------------------------------
   The Umm al-Qura Hijri calendar (built into the browser), with the
   tabular arithmetic as a fallback; a calculation, not a moon-sighting. Every place on the
   site that prints a Hijri date says so where it prints it.

   This lived inside js/personalisation.js, which is 1,072 lines and
   returns at its second statement on any page without the
   Personalisation Centre in it. That was fine while the date band was
   only ever on the marketing pages. It stopped being fine the moment
   the Digital Campus wanted the same band: the choice was to load the
   whole preference engine into a sign-in page, or to copy fifteen
   lines of arithmetic into a second file and let the two drift.

   Neither. The arithmetic is its own file now and both callers share
   it. personalisation.js keeps the preference handling and the strip
   it already owned; portal-chrome.js asks the same object for the same
   number. One algorithm, one place to correct it.
   =================================================================== */
(function () {
  'use strict';

  var MONTHS_EN = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani",
    'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', "Sha'ban",
    'Ramadan', 'Shawwal', "Dhu al-Qi'dah", "Dhu al-Hijjah"];
  var MONTHS_AR = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى',
    'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

  // Julian Day Number of a Gregorian date (counted in whole days, UTC).
  function gregorianToJD(y, m, d) {
    return Math.round(Date.UTC(y, m - 1, d) / 86400000) + 2440588;
  }

  /* Tabular ("Kuwaiti algorithm") arithmetic: kept only as the fallback
     for a browser without the Umm al-Qura calendar. It can run a day
     ahead of the Umm al-Qura date (it did in Rajab 1448). */
  function tabJdToHijri(jdIn) {
    var jd = jdIn - 1948440 + 10632;
    var n = Math.floor((jd - 1) / 10631);
    jd = jd - 10631 * n + 354;
    var j = Math.floor((10985 - jd) / 5316) * Math.floor((50 * jd) / 17719)
      + Math.floor(jd / 5670) * Math.floor((43 * jd) / 15238);
    jd = jd - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50)
      - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    var month = Math.floor((24 * jd) / 709);
    var day = jd - Math.floor((709 * month) / 24);
    var year = 30 * n + j - 30;
    return { year: year, month: month, day: day };
  }

  function tabHijriToJD(year, month, day) {
    return day + Math.ceil(29.5 * (month - 1)) + (year - 1) * 354
      + Math.floor((3 + 11 * year) / 30) + 1948440 - 1;
  }

  /* The Umm al-Qura calendar, as published by Saudi Arabia and built into
     every modern browser. This is the date the site shows. */
  var UQ = null;
  try {
    var f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' });
    var probe = f.formatToParts(new Date(Date.UTC(2026, 11, 16)));
    var pv = {}; probe.forEach(function (x) { pv[x.type] = x.value; });
    if (parseInt(pv.day, 10) === 7 && parseInt(pv.month, 10) === 7) UQ = f;
  } catch (e) { UQ = null; }

  function jdToHijri(jdIn) {
    if (UQ) {
      var ms = (jdIn - 2440588) * 86400000;
      var parts = UQ.formatToParts(new Date(ms + 43200000)), v = {};
      parts.forEach(function (x) { v[x.type] = x.value; });
      var y = parseInt(String(v.year || v.relatedYear || '').replace(/\D/g, ''), 10);
      var m = parseInt(v.month, 10), d = parseInt(v.day, 10);
      if (y && m && d) return { year: y, month: m, day: d };
    }
    return tabJdToHijri(jdIn);
  }

  function hijriToJD(year, month, day) {
    var est = tabHijriToJD(year, month, 1);
    if (UQ) {
      for (var k = -4; k <= 4; k++) {
        var h = jdToHijri(est + k);
        if (h.year === year && h.month === month && h.day === 1) return est + k + day - 1;
      }
    }
    return est + day - 1;
  }

  function todayJD() {
    var now = new Date();
    return gregorianToJD(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }

  function monthNames(lang) {
    return lang === 'ar' ? MONTHS_AR : MONTHS_EN;
  }

  // "27 Safar 1448H" — the form the masthead band has always printed.
  function label(lang, h) {
    var d = h || jdToHijri(todayJD());
    return d.day + ' ' + (monthNames(lang)[d.month - 1] || '') + ' ' + d.year + (lang === 'ar' ? ' هـ' : 'H');
  }

  window.SHRSHijri = {
    MONTHS_EN: MONTHS_EN,
    MONTHS_AR: MONTHS_AR,
    gregorianToJD: gregorianToJD,
    jdToHijri: jdToHijri,
    hijriToJD: hijriToJD,
    todayJD: todayJD,
    monthNames: monthNames,
    today: function () { return jdToHijri(todayJD()); },
    label: label
  };
})();
