/* Careers: the application form.
   1. Shows the chosen file names and checks type and size before sending.
   2. Sends the application to /api/careers, which emails it to the school
      with the CV attached and keeps a copy on record.
   3. If the school's own mailer did not send it (not configured, or down),
      the same application, files included, also goes through the form
      mailer the site's other forms use, so the office always gets an email.
   The applicant is told it succeeded only when one of the two worked. */
(function () {
  'use strict';
  var form = document.getElementById('careers-form');
  if (!form) return;
  var MAX = 4 * 1024 * 1024;
  var FALLBACK = 'https://formsubmit.co/info@shroyalschools.com';
  var msgs = {};
  try { msgs = JSON.parse(form.getAttribute('data-msgs') || '{}'); } catch (e) {}
  var status = form.querySelector('.cr-status');
  var btn = form.querySelector('button[type="submit"]');
  var label = btn.textContent;

  function okType(f) { return /\.(pdf|docx?)$/i.test(f.name); }

  form.querySelectorAll('input[type="file"]').forEach(function (inp) {
    var drop = inp.closest('.cr-drop');
    var name = drop.querySelector('.cr-drop-n');
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      drop.classList.toggle('has-file', !!f);
      name.textContent = f ? f.name : name.getAttribute('data-empty');
      drop.classList.remove('is-bad');
      if (f && !okType(f)) { drop.classList.add('is-bad'); say(msgs.bad_type, 'bad'); }
      else if (f && f.size > MAX) { drop.classList.add('is-bad'); say(msgs.bad_size, 'bad'); }
      else say('', '');
    });
  });

  function say(html, kind) {
    status.innerHTML = html || '';
    status.className = 'cr-status' + (kind ? ' is-' + kind : '');
  }

  function invalid() {
    var bad = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      var empty = el.type === 'checkbox' ? !el.checked : el.type === 'file' ? !(el.files && el.files[0]) : !el.value.trim();
      var wrong = !empty && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
      el.toggleAttribute('aria-invalid', empty || wrong);
      if ((empty || wrong) && !bad) bad = el;
    });
    return bad;
  }

  function fallbackData() {
    var fd = new FormData();
    var g = function (n) { var el = form.elements[n]; return el ? el.value : ''; };
    var pos = form.elements.position;
    fd.append('_subject', 'Careers application — ' + (pos.options[pos.selectedIndex] || {}).text + ': ' + g('name'));
    fd.append('_template', 'table');
    fd.append('_captcha', 'false');
    fd.append('_replyto', g('email'));
    ['name', 'email', 'phone', 'subjects', 'qualification', 'experience', 'message'].forEach(function (n) {
      if (g(n)) fd.append(n, g(n));
    });
    fd.append('position', (pos.options[pos.selectedIndex] || {}).text || '');
    ['cv', 'letter'].forEach(function (n) {
      var f = form.elements[n] && form.elements[n].files[0];
      if (f) fd.append(n === 'cv' ? 'CV' : 'Cover letter', f, f.name);
    });
    return fd;
  }

  function finish(ok, html) {
    btn.disabled = false;
    btn.textContent = label;
    if (ok) {
      form.reset();
      form.querySelectorAll('.cr-drop').forEach(function (d) {
        d.classList.remove('has-file', 'is-bad');
        var n = d.querySelector('.cr-drop-n'); n.textContent = n.getAttribute('data-empty');
      });
      form.classList.add('is-sent');
    }
    say(html, ok ? 'ok' : 'bad');
    status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.classList.remove('is-sent');
    var bad = invalid();
    if (bad) { say(msgs.required, 'bad'); bad.focus(); return; }
    var files = ['cv', 'letter'].map(function (n) { return form.elements[n].files[0]; }).filter(Boolean);
    if (files.some(function (f) { return !okType(f); })) { say(msgs.bad_type, 'bad'); return; }
    if (files.some(function (f) { return f.size > MAX; })) { say(msgs.bad_size, 'bad'); return; }

    btn.disabled = true;
    btn.textContent = msgs.sending || label;
    say('', '');

    var stored = false;
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { accept: 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); })
      .then(function (x) {
        if (x.j && x.j.ok && x.j.emailed) return finish(true, msgs.ok);
        // A refusal about the form itself (a missing field, too many tries):
        // say what the school said, and do not send it anywhere else.
        if (x.r.status === 400 || x.r.status === 429) return finish(false, x.j.error || msgs.required);
        stored = !!(x.j && x.j.ok);
        return sendFallback();
      })
      .catch(sendFallback);

    function sendFallback() {
      return fetch(FALLBACK, { method: 'POST', body: fallbackData() })
        .then(function (r) { if (!r.ok) throw new Error(r.status); finish(true, msgs.ok); })
        .catch(function () { finish(stored, stored ? msgs.ok : msgs.err); });
    }
  });
})();
