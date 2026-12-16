/* Sultan Hanafi Royal Schools — the outbox.
   An admission application made without a connection is kept safely on this
   device (IndexedDB, files included) and sent by itself the moment the device
   is back online: on the form page if it is still open, otherwise on the next
   visit to any page of the site. The family is told when it has gone. */
(function () {
  'use strict';
  if (window.SHRSOutbox || !('indexedDB' in window)) return;
  var DB = 'shrs-outbox', STORE = 'items', sending = false;

  function open() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: 'ref' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode), s = t.objectStore(STORE), out = fn(s);
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function add(item) { return tx('readwrite', function (s) { return s.put(item); }); }
  function all() { return tx('readonly', function (s) { return s.getAll(); }); }
  function remove(ref) { return tx('readwrite', function (s) { return s.delete(ref); }); }

  /* Keep a FormData (text and files) for later. */
  function keep(ref, endpoint, fd) {
    var fields = [], files = [];
    fd.forEach(function (v, k) {
      if (typeof v === 'string') fields.push([k, v]);
      else files.push({ k: k, name: v.name || 'file', type: v.type || '', blob: v });
    });
    return add({ ref: ref, endpoint: endpoint, fields: fields, files: files, at: Date.now() });
  }

  var L = (document.documentElement.lang || 'en').slice(0, 2);
  var SENT = {
    en: 'Your admission application {ref} has now been sent to the Admissions Office.',
    ar: 'أُرسل طلب القبول {ref} الآن إلى مكتب القبول.',
    fr: 'Votre demande d’admission {ref} vient d’être envoyée au bureau des admissions.',
    yo: 'A ti fi ìwé ìbéèrè ìgbàwọlé {ref} ránṣẹ́ sí Ọ́fíìsì Ìgbàwọlé báyìí.'
  };
  function toast(ref) {
    var t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;z-index:2147483000;left:50%;bottom:22px;transform:translateX(-50%);max-width:min(92vw,460px);padding:14px 18px 14px 16px;'
      + 'display:flex;gap:12px;align-items:center;border-radius:16px;font:500 14px/1.45 Inter,Cairo,system-ui,sans-serif;color:#FFF4DA;'
      + 'background:linear-gradient(165deg,#4A1420,#22080E);box-shadow:inset 0 0 0 1px rgba(233,206,138,.45),0 18px 40px -16px rgba(30,4,10,.8);';
    t.innerHTML = '<span style="flex:0 0 auto;width:10px;height:10px;border-radius:50%;background:#46D08A;box-shadow:0 0 0 4px rgba(70,208,138,.2)"></span><span></span>';
    t.lastChild.textContent = (SENT[L] || SENT.en).replace('{ref}', ref);
    document.body.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .6s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 700); }, 9000);
  }

  function flush() {
    if (sending || navigator.onLine === false) return Promise.resolve();
    sending = true;
    return all().then(function (items) {
      return items.reduce(function (p, it) {
        return p.then(function () {
          var fd = new FormData();
          it.fields.forEach(function (f) { fd.append(f[0], f[1]); });
          it.files.forEach(function (f) { fd.append(f.k, new File([f.blob], f.name, { type: f.type })); });
          return fetch(it.endpoint, { method: 'POST', body: fd }).then(function (r) {
            if (!r.ok) return;
            return remove(it.ref).then(function () {
              toast(it.ref);
              try { document.dispatchEvent(new CustomEvent('shrs:outbox-sent', { detail: { ref: it.ref } })); } catch (e) {}
            });
          }).catch(function () {});
        });
      }, Promise.resolve());
    }).catch(function () {}).then(function () { sending = false; });
  }

  window.SHRSOutbox = { keep: keep, flush: flush, pending: all };
  window.addEventListener('online', function () { setTimeout(flush, 1500); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(flush, 2500); });
  else setTimeout(flush, 2500);
})();
