/* Mana Illu add-on: "What should I do?" on the Health page (Vamshi 12/23). The tool itself is VamFit's help.js, so both apps share one list and one food add-on. */
(function () {
  'use strict';
  var M, SRC = '/vamfit/help.js?v=3', P = null, TXT = '';
  addEventListener('popstate', function (e) { if (window.VFHELP) window.VFHELP.pop(e); }); // set before Mana's own handler, which goes Home on every Back
  function tool() { return window.VFHELP ? Promise.resolve(window.VFHELP) : P || (P = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = SRC; s.onload = function () { ok(window.VFHELP); }; s.onerror = function () { P = null; s.remove(); no(); }; document.head.appendChild(s); })); }
  function open(id, ask) { return tool().then(function (H) { H.open(id || '', ask); }, function () { var c = document.querySelector('#vhCard .mu'); if (c) c.textContent = 'It did not load. Check the internet and try again.'; }); }
  function card() {
    var E = M.el, a = window.VFHELP && window.VFHELP.active(), i = E('textarea'), f = E('form', 'hr-f'), l = E('label', 'hr-lb', 'What is bothering you?'), sub = E('button', 'btn', 'Get the steps');
    i.id = 'hlask'; l.htmlFor = 'hlask'; i.rows = 3; i.maxLength = 300; i.value = TXT; i.placeholder = 'Type it here. Example: my eyes seem blurry and dry'; i.setAttribute('enterkeyhint', 'go'); i.oninput = function () { TXT = i.value; };
    var run = function () { var q = i.value.trim(); if (!q) { i.focus(); return; } TXT = ''; i.blur(); open('', q); }; i.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); run(); } }; sub.type = 'submit'; f.onsubmit = function (e) { e.preventDefault(); run(); }; f.append(i, sub);
    var c = E('div', 'card pad hr-ask', l, f, E('div', 'mu hr-p', a ? 'In your food plan now: ' + a.t + '.' : 'You get the steps, warning signs, food, what to buy, and doctors if you want one. It stays on this device.'), E('div', 'chips hr-b', M.on(E('button', 'chip', a ? 'Open my problem' : 'See all problems'), function () { open(a ? a.id : ''); })));
    c.id = 'vhCard'; return c;
  }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'health', ver: 'health-1.1 (2026-12-23)', init: function (m) {
    M = m; var old = M.V.health;
    if (old) M.V.health = function () { var r = old.apply(this, arguments); try { r = Array.isArray(r) ? r.slice() : [r]; r.unshift(card()); tool().catch(function () {}); } catch (e) { console.log('Mana health', e); } return r; };
    document.addEventListener('vfhelp', function () { var c = document.getElementById('vhCard'); if (c) c.replaceWith(card()); });
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83e\ude7a What should I do? Tested remedies, food, shopping and doctors for any health problem', 'Health, first card', 'health']);
  } });
})();
