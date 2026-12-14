/* French and Yoruba for text that scripts write at run time.
 *
 * Most of the site's scripts were written with English and Arabic strings
 * only. On a French or Yoruba page this file, loaded before them, holds the
 * page's phrasebook (window.__UI_STR from js/ui-strings.<lang>.js) and swaps
 * any English label a script writes (text, aria-label, title, placeholder,
 * alt) for its translation, including dates. Exact matches only: page copy
 * that is already translated is never touched. window.__uiT(text) lets a
 * script translate a string before it uses it (for typed-out messages).
 */
(function () {
  'use strict';
  var D = window.__UI_STR;
  if (!D) { window.__uiT = function (s) { return s; }; return; }
  var M = D.map || {}, W = D.words || {}, FR = D.lang === 'fr';
  var RULES = (D.rules || []).map(function (r) { return [new RegExp(r[0]), r[1]]; });
  var DATE_WORD = /\b(January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g;
  var DATE_SHAPE = /^[\s\w,.·:–\-–—()]*\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\b[\s\w,.·:–\-—()]*$/;
  var DAY_ONLY = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/;

  function date(t) {
    if (t.length > 90 || !(DATE_SHAPE.test(t) || DAY_ONLY.test(t))) return null;
    if (/[a-z]{3,}/.test(t.replace(DATE_WORD, '').replace(/\b(am|pm|at)\b/gi, ''))) return null;
    var out = t.replace(DATE_WORD, function (w) { return W[w] || w; });
    if (FR) out = out.replace(/^([a-zé]+),\s/i, '$1 ');
    return out;
  }
  function tr(s) {
    var t = s.trim();
    if (!t || !/[A-Za-z]/.test(t)) return null;
    var v = Object.prototype.hasOwnProperty.call(M, t) ? M[t] : null;
    if (v == null) {
      for (var i = 0; i < RULES.length; i++) {
        if (RULES[i][0].test(t)) { v = t.replace(RULES[i][0], RULES[i][1]); break; }
      }
    }
    if (v == null) v = date(t);
    if (v == null || v === t) return null;
    return s.replace(t, v);
  }
  window.__uiT = function (s) { var r = tr(String(s)); return r == null ? s : r; };

  var ATTRS = ['aria-label', 'title', 'placeholder', 'alt', 'data-tip'];
  function skip(el) {
    for (var e = el; e && e.nodeType === 1 && e !== document.documentElement; e = e.parentElement) {
      var n = e.nodeName;
      if (n === 'SCRIPT' || n === 'STYLE' || n === 'TEXTAREA' || n === 'CODE') return true;
      if (e.getAttribute('translate') === 'no' || e.isContentEditable) return true;
      if (/^ar/.test(e.getAttribute('lang') || '')) return true;
    }
    return false;
  }
  function text(n) {
    var r = tr(n.nodeValue);
    if (r != null && !skip(n.parentElement)) n.nodeValue = r;
  }
  function attrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v) { var r = tr(v); if (r != null && !skip(el)) el.setAttribute(ATTRS[i], r); }
    }
    if (el.nodeName === 'INPUT' && /^(button|submit)$/i.test(el.type) && el.value) {
      var rv = tr(el.value); if (rv != null) el.value = rv;
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { text(root); return; }
    if (root.nodeType !== 1) return;
    if (root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE') return;
    attrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else attrs(n); }
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'characterData') text(m.target);
        else if (m.type === 'attributes') attrs(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
