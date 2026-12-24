/* Mana Illu add-on: Subscriptions and renewals, in the Money tab (12/24, idea from Brooke Wright: list what renews, catch price rises and trials).
   He types each one once. The next charge date moves on by itself, for good. No AI, no bank link, no mail is read. The list lives in his own Mana Illu
   data (S.edits.add, kind "sub"), so phone and laptop show the same. This file holds none of it. */
(function () {
  'use strict';
  var M, GONE = null, PER = { m: ['Every month', 1, 'a month'], q: ['Every 3 months', 3, 'every 3 months'], y: ['Every year', 12, 'a year'], t: ['Free trial', 0, 'after the trial'] };
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function day(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function good(s) { return /^\d{4}-\d\d-\d\d$/.test(s || '') && iso(day(s)) === s; }
  function gap(a, b) { return Math.round((day(b) - day(a)) / 864e5); }
  // next charge on or after today; the 31st becomes the last day of a short month and goes back to the 31st after it
  function next(d, per, today) { var step = (PER[per] || PER.m)[1], p = d.split('-').map(Number), k = 0, o = d; if (!step) return d; if (d < today) k = Math.max(0, Math.floor(((+today.slice(0, 4) - p[0]) * 12 + (+today.slice(5, 7) - p[1])) / step) - 1);
    for (;; k++) { var m = p[1] - 1 + k * step, y = p[0] + Math.floor(m / 12), mm = m % 12, last = new Date(y, mm + 1, 0).getDate(); o = y + '-' + pad(mm + 1) + '-' + pad(Math.min(p[2], last)); if (o >= today) return o; } }
  function month(x) { var s = PER[x.per][1]; return s ? x.amt / s : 0; }
  function usd(v) { return '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function list(today) { return (M.S.edits.add || []).filter(function (a) { return a && a.kind === 'sub' && good(a.d) && isFinite(+a.amt); }).map(function (a) { var v = String(a.v || 'm').split('|'), per = PER[v[0]] ? v[0] : 'm'; return { id: a.id, t: a.t, amt: +a.amt, per: per, was: v[1] === undefined || v[1] === '' ? null : +v[1], d: a.d, n: next(a.d, per, today) }; }).sort(function (a, b) { return a.n < b.n ? -1 : 1; }); }
  function notes(today) { var J = M.S.jobs, o = [], m, re = /(?:^|[-.;]\s*)([A-Z][\w&' ]{2,40}?) expires (\d{1,2})\/(\d{1,2})\/(\d{4})([^.;]{0,60})/g, s = J && J.snap && typeof J.snap.text === 'string' ? J.snap.text : ''; s = (s.split('\nMONEY')[1] || '').split('\nOTHER OPEN')[0];
    while ((m = re.exec(s))) { var d = m[4] + '-' + pad(m[2]) + '-' + pad(m[3]); if (d >= today) o.push([m[1].trim(), d, m[5].replace(/[()]/g, '').trim()]); } return o; }
  function when(d, today) { var n = gap(today, d); return day(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: n > 300 ? 'numeric' : undefined }) + ', ' + (n < 0 ? 'ended' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'); }
  function form(x) {
    var E = M.el, P = x ? x.per : 'm', a = M.field('What is it?', {}), b = M.field('Price ($)', { num: 1 }), c = M.field('Next charge, or the day the trial ends', { type: 'date' }), msg = E('p', 'mu'), row = E('div', 'chips'); row.style.margin = '12px 0';
    a.i.maxLength = 50; a.i.placeholder = 'e.g. Music app'; c.i.type = 'date'; if (x) { a.i.value = x.t; b.i.value = x.amt; c.i.value = x.n; } msg.setAttribute('role', 'status');
    function chips() { row.textContent = ''; Object.keys(PER).forEach(function (k) { var e = E('button', 'chip' + (P === k ? ' on' : ''), PER[k][0]); e.type = 'button'; e.setAttribute('aria-pressed', String(P === k)); M.on(e, function () { P = k; chips(); }); row.append(e); }); } chips();
    M.sheet(x ? 'Change ' + x.t : 'Add a subscription', [a, b, row, c, msg], function () {
      var t = a.i.value.replace(/[<>|]/g, '').trim(), n = parseFloat(b.i.value.replace(/[$,\s]/g, '')), d = c.i.value;
      if (!t) { msg.textContent = 'Type its name.'; return false; } if (!/^\$?[\d,]*\.?\d{1,2}$|^\$?[\d,]+$/.test(b.i.value.replace(/\s/g, '')) || !(n >= 0 && n < 1e5)) { msg.textContent = 'Use numbers only for the price, like 9.99.'; return false; } if (!good(d)) { msg.textContent = 'Pick the next charge date.'; return false; }
      var was = x ? (n !== x.amt && P === x.per ? x.amt : P === x.per ? x.was : null) : null, r = { id: x ? x.id : 'sub' + Date.now(), kind: 'sub', g: 'Added by you', area: 'Money', t: t.slice(0, 50), amt: n, v: P + (was === null ? '' : '|' + was), d: d };
      M.S.edits.add = M.S.edits.add.filter(function (q) { return q.id !== r.id; }).concat(r); M.save(); GONE = null; paint(); }); }
  function card() {
    var E = M.el, today = iso(new Date()), L = list(today), c = E('section', 'card pad sb'), run = L.filter(function (x) { return x.per !== 't'; }), mo = run.reduce(function (s, x) { return s + month(x); }, 0), N = notes(today).filter(function (n) { return !L.some(function (x) { return x.t.toLowerCase().slice(0, 9) === n[0].toLowerCase().slice(0, 9); }); }); c.id = 'subCard';
    c.append(E('b', 'mn-h', 'Subscriptions and renewals')); if (run.length) c.append(E('div', 'amt big', usd(Math.round(mo * 100) / 100)), E('p', 'mu', 'a month, ' + usd(Math.round(mo * 12)) + ' a year')); else if (!L.length) c.append(E('p', 'mu', 'Add each one once: phone, music, storage, gym, free trials. You see the next charge, the cost of a year, and when a price goes up.'));
    L.forEach(function (x) { var n = gap(today, x.n), soon = x.per === 't' ? n <= 7 : x.per === 'y' ? n <= 30 : n <= 3, up = x.was !== null && x.amt > x.was ? x.amt - x.was : 0, f = PER[x.per][1] ? 12 / PER[x.per][1] : 0;
      var tx = E('div', '', E('b', '', x.t), E('span', 'mu', (x.per === 't' ? (n < 0 ? 'Trial ended ' : 'Trial ends ') : 'Next charge ') + when(x.n, today)));
      if (soon && x.per === 't') tx.append(E('span', 'sb-w', n < 0 ? 'Did you cancel it? If yes, remove it. If no, change it to every month.' : 'Cancel before this day if you do not want to pay.')); else if (soon && x.per === 'y') tx.append(E('span', 'sb-w', 'Decide now: keep it or cancel it.'));
      if (up && f) tx.append(E('span', 'sb-w', 'Price went up ' + usd(Math.round(up * 100) / 100) + ', that is ' + usd(Math.round(up * f * 100) / 100) + ' more a year.'));
      tx.append(E('div', 'chips', M.on(E('button', 'chip', 'Change'), function () { form(x); }), M.on(E('button', 'chip q', 'Remove'), function () { GONE = M.S.edits.add.filter(function (q) { return q.id === x.id; })[0]; M.S.edits.add = M.S.edits.add.filter(function (q) { return q.id !== x.id; }); M.save(); paint(); }))); [].forEach.call(tx.querySelectorAll('button'), function (b) { b.setAttribute('aria-label', b.textContent + ' ' + x.t); });
      c.append(E('div', 'mn-r', tx, E('div', 'sb-p', E('b', '', usd(x.amt)), E('span', 'mu', PER[x.per][2])))); });
    N.forEach(function (n) { c.append(E('div', 'mn-r', E('div', '', E('b', '', n[0]), E('span', 'mu', 'Expires ' + when(n[1], today) + (n[2] ? '. ' + n[2] : '')), E('span', 'mu', 'From your notes')))); });
    if (GONE) c.append(E('div', 'chips', M.on(E('button', 'chip', 'Undo: put ' + GONE.t + ' back'), function () { M.S.edits.add = M.S.edits.add.concat(GONE); GONE = null; M.save(); paint(); })));
    c.append(M.on(E('button', 'btn', 'Add a subscription'), function () { form(null); })); return c; }
  function paint() { var c = document.getElementById('subCard'); if (c) c.replaceWith(card()); }
  window.MANA_SUBS = { next: next };
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'subs', ver: 'subs-1.0 (2026-12-24)', init: function (m) {
    M = m; var o = M.V.money; if (typeof o !== 'function') return; var s = document.createElement('style'); s.textContent = '.sb .mn-r>div:first-child{min-width:0;overflow-wrap:anywhere}.sb .mn-r span{display:block}.sb-p{text-align:right;flex:none}.sb-w{font-weight:600;color:#b3470b;margin-top:4px}@media(prefers-color-scheme:dark){.sb-w{color:#ffb27a}}.sb .chips{margin-top:8px;flex-wrap:wrap}.sb .chip{min-height:44px}.sb>.btn{margin-top:14px;min-height:44px}'; document.head.append(s);
    M.V.money = function () { var r = o.apply(this, arguments); try { r = r.slice(); var i = r.findIndex(function (x) { return x && x.tagName && x.children.length === 0 && /^Monthly plan$/.test(x.textContent.trim()) || x && x.tagName === 'H2' && /^Monthly plan/.test(x.textContent); }); r.splice(i < 0 ? 1 : i, 0, card()); } catch (e) { console.log('Mana subs', e); } return r; };
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['Subscriptions and renewals: next charge, cost of a year, price rises', 'Money, below Balances', 'money']);
  } });
})();
