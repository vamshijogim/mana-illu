/* Mana Illu add-on: "What should I do?" on the Health page (Vamshi 12/23). The tool itself is VamFit's help.js, so both apps share one list and one food add-on. */
(function () {
  'use strict';
  var M, SRC = '/vamfit/help.js?v=4', P = null, TXT = '';
  addEventListener('popstate', function (e) { if (window.VFHELP) window.VFHELP.pop(e); }); // set before Mana's own handler, which goes Home on every Back
  function tool() { return window.VFHELP ? Promise.resolve(window.VFHELP) : P || (P = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = SRC; s.onload = function () { ok(window.VFHELP); }; s.onerror = function () { P = null; s.remove(); no(); }; document.head.appendChild(s); })); }
  function open(id, ask) { return tool().then(function (H) { H.open(id || '', ask); }, function () { var c = document.querySelector('#vhCard .mu'); if (c) c.textContent = 'It did not load. Check the internet and try again.'; }); }
  var QUICK = [['Hair fall', 'my hair is falling'], ['Eyes', 'my eyes are dry and blurry'], ['Back pain', 'my lower back hurts'], ['Sleep', 'I can not sleep well'], ['Stomach', 'acidity after food'], ['Skin', 'my skin is dry and itchy']];
  function row() { var E = M.el, b = E('button', 'card pad im-card', E('i', '', M.ico('health')), E('span', '', E('b', '', 'Fix a health problem'), E('small', '', 'Hair, eyes, back, sleep. Type it and get the remedies'))); b.type = 'button'; b.id = 'hlRow'; return M.on(b, function () { M.go('health'); setTimeout(function () { var c = document.getElementById('vhCard'); if (c) c.scrollIntoView({ block: 'center' }); }, 60); }); }
  function card() {
    var E = M.el, a = window.VFHELP && window.VFHELP.active(), i = E('textarea'), f = E('form', 'hr-f'), l = E('label', 'hr-lb', 'What is bothering you?'), sub = E('button', 'btn', 'Get the steps');
    i.id = 'hlask'; l.htmlFor = 'hlask'; i.rows = 3; i.maxLength = 300; i.value = TXT; i.placeholder = 'Type it here. Example: my eyes seem blurry and dry'; i.setAttribute('enterkeyhint', 'go'); i.oninput = function () { TXT = i.value; };
    var run = function () { var q = i.value.trim(); if (!q) { i.focus(); return; } TXT = ''; i.blur(); open('', q); }; i.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); run(); } }; sub.type = 'submit'; f.onsubmit = function (e) { e.preventDefault(); run(); }; f.append(i, sub);
    var c = E('div', 'card pad hr-ask', E('h2', 'hr-t', 'Fix a health problem'), l, E('div', 'chips hr-b', QUICK.map(function (x) { var b = E('button', 'chip', x[0]); b.type = 'button'; return M.on(b, function () { open('', x[1]); }); })), f, E('div', 'mu hr-p', a ? 'In your food plan now: ' + a.t + '.' : 'You get the steps, warning signs, food, what to buy, and doctors if you want one. It stays on this device.'), E('div', 'chips hr-b', M.on(E('button', 'chip', a ? 'Open my problem' : 'See all problems'), function () { open(a ? a.id : ''); })));
    c.id = 'vhCard'; return c;
  }
  // 12/28: the search box on top knew only bills, labs, tax and dates and ended in "Nothing found". It now always leads to health, deals and his own tools.
  var BUY = /\b(price|prices|deal|deals|buy|cheap|cheapest|coupon|coupons|sale|store|costco|walmart|amazon|cost)\b/i, FW = /^(the|and|for|with|when|where|how|what|why|from|that|this|have|has|was|are|you|your|can|get|my|me|in|on|up|to|of|is|it|a|i)$/;
  var PG = [['Horoscope: good and bad times, festivals, best dates, rahu, panchangam', 'Horoscope', 'jy'], ['Food: week menu, recipes, groceries', 'Food', 'food'], ['Money: accounts, spending, budget', 'Money', 'money'], ['Tax: returns, FBAR, FSA', 'Tax', 'tax'], ['Immigration: visa, green card, lawyers, bulletin', 'Immigration', 'immig'], ['Poker: lessons and table', 'Poker', 'poker'], ['Study Notes: SAP, AI, exam', 'Study Notes', 'notes'], ['Devices: who has which app', 'Devices', 'devices'], ['To do: tasks and reminders', 'To do', 'jobs'], ['Coming up: dates and appointments', 'Coming up', 'coming'], ['Tools: links and add-ons', 'Tools', 'tools']];
  function more(box) {
    var E = M.el, q = box.value.trim(), m = document.querySelector('main'); if (q.length < 2 || !m) return; var o = m.querySelector('.hr-more'); if (o && o.dataset.q === q) return; if (o) o.remove();
    var no = [].filter.call(m.children, function (x) { return /^Nothing found\.?$/.test(x.textContent.trim()); })[0], mk = function (t, s, f) { var b = E('button', 'card pad im-card', E('span', '', E('b', '', t), E('small', '', s))); b.type = 'button'; return M.on(b, f); }, out = function (f) { return function () { clear(box); f(); }; };
    var he = mk('Health: ' + q, 'Causes, what to do now, when to see a doctor', function () { open('', q); }), de = mk('Deals: ' + q, 'Prices and stores for this', out(function () { if (window.MANA_DEALS) window.MANA_DEALS.open('today', q); })), W = q.toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 && !FW.test(w); });
    var ap = PG.concat(M.BUILT || []).map(function (x) { var t = (x[0] + ' ' + x[1]).toLowerCase(); return [W.filter(function (w) { return t.indexOf(w) >= 0; }).length, x]; }).filter(function (x) { return x[0] && x[0] >= W.length / 2 && x[1][2]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3).map(function (x) { return mk(x[1][0].replace(/^\W+/, ''), 'In your apps: ' + x[1][1], out(function () { M.go(x[1][2]); })); });
    var c = E('div', 'hr-more', E('h2', '', no ? 'Not in your bills, labs or dates. Look here' : 'Look here too'), E('div', '', BUY.test(q) ? [de, he] : [he, de], ap)); c.dataset.q = q; if (no) no.remove(); if (no) m.prepend(c); else m.append(c);
  }
  function clear(box) { box.value = ''; box.dispatchEvent(new Event('input', { bubbles: true })); }
  function top() { var box = document.getElementById('find'), m = document.querySelector('main'); if (!box || !m || box.dataset.h) return; box.dataset.h = 1; box.placeholder = 'Search anything: bills, health, deals'; box.enterKeyHint = 'search'; new MutationObserver(function () { if (box.value.trim()) more(box); }).observe(m, { childList: true });
    box.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); setTimeout(function () { var b = m.querySelector('.hr-more button'); if (b && m.firstElementChild.classList.contains('hr-more')) b.click(); }, 200); }); }

  window.MANA_FIX = { open: open, active: function () { return window.VFHELP && window.VFHELP.active(); } };
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'health', ver: 'health-1.3 (2026-12-28)', init: function (m) {
    M = m; top(); setTimeout(top, 1500); var old = M.V.health;
    if (old) M.V.health = function () { var r = old.apply(this, arguments); try { r = Array.isArray(r) ? r.slice() : [r]; r.unshift(card()); tool().catch(function () {}); } catch (e) { console.log('Mana health', e); } return r; };
    var hm = M.V.home; if (typeof hm === 'function') M.V.home = function () { var r = hm.apply(this, arguments); try { var ap = r.filter(function (x) { return x && x.classList && x.classList.contains('apptop'); })[0]; if (ap) ap.prepend(row()); else r.splice(1, 0, row()); } catch (e) { console.log('Mana health row', e); } return r; };
    document.addEventListener('vfhelp', function () { var c = document.getElementById('vhCard'); if (c) c.replaceWith(card()); });
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83e\ude7a What should I do? Tested remedies, food, shopping and doctors for any health problem', 'Home, Fix a health problem', 'health']);
  } });
})();
