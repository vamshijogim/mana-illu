/* Mana Illu add-on: "What should I do?" on the Health page (Vamshi 12/23). The tool itself is VamFit's help.js, so both apps share one list and one food add-on. */
(function () {
  'use strict';
  var M, SRC = '/vamfit/help.js', P = null;
  addEventListener('popstate', function (e) { if (window.VFHELP) window.VFHELP.pop(e); }); // set before Mana's own handler, which goes Home on every Back
  function tool() { return window.VFHELP ? Promise.resolve(window.VFHELP) : P || (P = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = SRC; s.onload = function () { ok(window.VFHELP); }; s.onerror = function () { P = null; s.remove(); no(); }; document.head.appendChild(s); })); }
  function open(id) { return tool().then(function (H) { H.open(id || ''); }, function () { var c = document.querySelector('#vhCard .mu'); if (c) c.textContent = 'It did not load. Check the internet and try again.'; }); }
  function card() {
    var E = M.el, a = window.VFHELP && window.VFHELP.active(), b = M.on(E('button', 'btn', a ? 'Open' : 'Tell me the problem'), function () { open(a ? a.id : ''); });
    var c = E('div', 'card pad mxfoodcard', E('b', '', 'What should I do?'), E('div', 'mu', a ? 'In your food plan now: ' + a.t + '.' : 'Hair fall, back pain, poor sleep, anything. Tested remedies, food, what to buy, and doctors if you want one.'), E('div', 'chips', b));
    c.id = 'vhCard'; return c;
  }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'health', ver: 'health-1.0 (2026-12-23)', init: function (m) {
    M = m; var old = M.V.health;
    if (old) M.V.health = function () { var r = old.apply(this, arguments); try { r = Array.isArray(r) ? r.slice() : [r]; r.unshift(card()); tool().catch(function () {}); } catch (e) { console.log('Mana health', e); } return r; };
    document.addEventListener('vfhelp', function () { var c = document.getElementById('vhCard'); if (c) c.replaceWith(card()); });
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83e\ude7a What should I do? Tested remedies, food, shopping and doctors for any health problem', 'Health, first card', 'health']);
  } });
})();
