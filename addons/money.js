/* Mana Illu add-on: Money right now (Vamshi 12/22: "Money tab hasn't changed from last 2 to 3 weeks... why?").
   The old tab showed figures written into the page on one day. This reads the bills and the monthly plan from his own notes when the tab opens
   (MASTER INBOX lines first, then MASTER SNAPSHOT, which the morning run refreshes), and shows the real age of every bank balance.
   No bank is connected, so a balance changes only when he types it. No family figures are kept in this file. */
(function () {
  'use strict';
  var VER = 'money-1.0 (2026-12-22)', AMT = '(\\$|Rs\\.? ?)([\\d,]+(?:\\.\\d{1,2})?)', M;
  function num(s) { return parseFloat(String(s).replace(/,/g, '')); }
  function usd(v, c) { return (c || '$') + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function text(x) { return x && typeof x.text === 'string' ? x.text : ''; }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function nice(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function age(d) { return Math.round((today() - d) / 864e5); }
  function snapDate(s) { var m = s.split('\n')[0].match(/cloud-merged (\d{4})-(\d\d)-(\d\d)/); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function lines(J) { // newest first: [text, date written]
    var s = text(J.snap), sd = snapDate(s) || today(), o = [];
    (text(J.inbox).split('--- LINES TO MERGE ---')[1] || '').split('\n').forEach(function (l) { var m = l.trim().match(/^(\d{4})-(\d\d)-(\d\d)\s*\|/); if (m) o.unshift([l, new Date(+m[1], m[2] - 1, +m[3])]); });
    return o.concat(s.split('\n').map(function (l) { return [l, sd]; })); }
  // "<name> $amount ... due M/D" anywhere in the notes; the newest line about a payee and date wins
  function bills(J) {
    var L = [], seen = {}, t = today(), re = new RegExp('([A-Z][\\w&\' .-]{2,48}?)(?: bill)? ' + AMT + ' (?:is )?(due|on) (\\d{1,2})\\/(\\d{1,2})(?:\\/(\\d{4}))?([^.;]{0,90})', 'g');
    lines(J).forEach(function (r) { var m; if (/^\s*-?\s*(Scholarships|2027:|ALREADY)/.test(r[0]) || /\|\s*(app|deals?)\b/i.test(r[0])) return; re.lastIndex = 0;
      while ((m = re.exec(r[0]))) { var n = m[1].replace(/^.*(?:Next|PAID|bill due|\)|:)\s*/i, '').replace(/^(and|the|plus)\s+/i, '').trim(), y = m[7] ? +m[7] : r[1].getFullYear(), d = new Date(y, m[5] - 1, +m[6]); if (!m[7] && r[1] - d > 120 * 864e5) d.setFullYear(y + 1); if (n.length < 3 || /deposit|closes|premiums/i.test(n)) continue;
        var k = n.toLowerCase().replace(/[^a-z]/g, '').slice(0, 6) + d.getMonth(); if (seen[k]) continue; seen[k] = 1; if (d < t || d - t > 62 * 864e5) continue;
        var au = m[8].match(/AutoPay (\d{1,2}\/\d{1,2})/i), ex = /\bpaid\b/i.test(m[8]) ? 'Paid' : au ? 'AutoPay ' + au[1] : (m[8].match(/\(([^)]{4,60})\)?/) || [0, ''])[1]; L.push({ n: n, a: num(m[3]), c: /Rs/.test(m[2]) ? 'Rs ' : '$', d: d, x: ex }); } });
    return L.sort(function (a, b) { return a.d - b.d; }); }
  function plan(J) { // take-home and the monthly split
    var R = lines(J), i, m, o = {}; for (i = 0; i < R.length; i++) { m = R[i][0].match(/Take-home \$([\d,]+)\/mo; surplus \$([\d,]+): ([^.]+)\./); if (m) { o = { t: num(m[1]), s: num(m[2]), d: R[i][1], L: m[3].split(/,\s(?=[A-Z a-z\d]+\$)|,\s/).map(function (x) { var p = x.match(/^(.*?) \$([\d,]+)(?: \((.*?)\)?)?$/) || x.match(/^(.*?) \$([\d,]+)/); return p ? [p[1].trim(), num(p[2])] : null; }).filter(Boolean) }; var r = R[i][0].match(/Rent[^$]*\$([\d,.]*\d)/); if (r) o.r = num(r[1]); return o; } }
    return null; }
  function balDate(s) { var b = window.MANA_M.D && window.MANA_M.D.built ? new Date(window.MANA_M.D.built) : new Date(), d = new Date(s + ', ' + b.getFullYear()); if (d > b) d.setFullYear(d.getFullYear() - 1); return d; }
  function latest(name) { var L = M.S.edits.add.filter(function (a) { return a.kind === 'bal' && a.t === name; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; }); return L[0] || null; }
  function isOld(d, name) { return age(d) > (/401/.test(name) ? 100 : 31); }
  function update() { // one form for all accounts; empty boxes are left alone
    var E = M.el, rows = M.D.plan.bal.map(function (b) { var f = M.field(b[0] + ' ($)', { num: 1 }), l = latest(b[0]); f.i.placeholder = usd(Math.round(l ? l.amt : b[1])).slice(1); f.i.autocomplete = 'off'; return [b[0], f]; }), m = E('p', 'mu');
    M.sheet('Update my balances', [E('p', 'mu', 'Open your bank app, then type today\u2019s number. Leave a box empty to keep the old one. Saved in your own Google account.')].concat(rows.map(function (r) { return r[1]; }), [m]), function () {
      var d = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), add = [], bad = 0; rows.forEach(function (r, i) { var v = r[1].i.value.trim(); if (!v) return; var n = num(v.replace(/[$\s]/g, '')); if (!/^\$?[\d,]+(\.\d{1,2})?$/.test(v.replace(/\s/g, '')) || !(n >= 0 && n <= 1e7)) bad = 1; else add.push({ id: 'm' + Date.now() + i, kind: 'bal', g: 'Added by you', area: 'Money', t: r[0], amt: n, d: d }); });
      if (bad) { m.textContent = 'Use numbers only, like 2111.51.'; return false; } if (!add.length) { m.textContent = 'Type at least one balance.'; return false; }
      M.S.edits.add = M.S.edits.add.filter(function (a) { return !(a.kind === 'bal' && a.d === d && add.some(function (n) { return n.t === a.t; })); }).concat(add); M.save(); }); }
  function balances() {
    var E = M.el, tot = 0, old = 0, tiles = M.D.plan.bal.map(function (b) { var l = latest(b[0]), v = l ? l.amt : b[1], d = l ? new Date(l.d + 'T12:00') : balDate(b[2]), o = isOld(d, b[0]); tot += v; if (o) old++; var a = M.out(b[3], '', 'tile mn-t' + (o ? ' old' : '')); a.append(E('b', '', usd(Math.round(v))), E('span', '', b[0]), E('span', 'mn-a', (o ? 'Old: ' : '') + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + (age(d) > 1 ? ', ' + age(d) + ' days ago' : age(d) === 1 ? ', yesterday' : ', today'))); return a; });
    return [E('div', 'hrow', M.h2('Balances'), M.on(E('button', 'btn', 'Update balances'), update)), E('div', 'tiles', tiles), E('p', 'mu', 'Total ' + usd(Math.round(tot)) + '. ' + (old ? old + (old === 1 ? ' balance is' : ' balances are') + ' old. ' : '') + 'No bank is linked, to keep your logins private, so a balance changes when you type it here. Tap a tile to open the bank.')]; }
  function top(J) {
    var E = M.el; if (!J) return E('section', 'card pad', E('p', 'mu', 'Reading your notes\u2026')); var B = bills(J), p = plan(J), sd = snapDate(text(J.snap)), t = today(), kids = [E('div', 'rt', E('b', 'mn-h', 'Money right now'), sd ? E('span', 'mu', 'Notes from ' + nice(sd)) : null)];
    if (B.length) { var wk = B.filter(function (x) { return x.c === '$' && x.d - t <= 14 * 864e5; }), s = wk.reduce(function (a, x) { return a + x.a; }, 0); if (wk.length) kids.push(E('div', 'amt big', usd(s)), E('p', 'mu', 'due in the next 14 days'));
      kids.push(E('div', '', B.map(function (x) { var n = Math.round((x.d - t) / 864e5); return E('div', 'mn-r', E('div', '', E('b', '', x.n), E('span', 'mu', nice(x.d) + ' \u00b7 ' + (n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days') + (x.x ? ' \u00b7 ' + x.x : ''))), E('b', '', usd(x.a, x.c))); }))); } else kids.push(E('p', '', 'No bill with a date in your notes for the next two months.'));
    return E('section', 'card pad mn', kids); }
  function planCard(J) { var p = J && plan(J), E = M.el; if (!p) return null; var C = ['b', 'g', 'a', 'p', 'r', 't'], P = [['n', p.t - p.s, 'Spending' + (p.r ? ' (rent ' + usd(Math.round(p.r)) + ')' : '')]].concat(p.L.map(function (x, i) { return [C[i % 6], x[1], x[0]]; })), bar = E('div', 'bar stack');
    P.forEach(function (x) { var i = E('i', x[0]); i.style.width = 100 * x[1] / p.t + '%'; bar.append(i); });
    return E('div', 'card pad', E('span', 'mu', 'Every month \u00b7 from your notes, ' + nice(p.d)), E('div', 'rt', E('div', 'amt big', usd(p.t)), E('span', 'mu', 'take-home pay')), bar, E('div', 'kv', P.map(function (x) { return E('div', 'rt', E('span', '', E('i', 'dot ' + x[0]), x[2]), E('b', '', usd(Math.round(x[1])))); }))); }
  window.MANA_MONEY = { bills: bills, plan: plan, ver: VER };
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'money', ver: VER, init: function (m) {
    M = m; var asked = false, o = M.V.money; if (typeof o !== 'function') return; var s = document.createElement('style'); s.textContent = '.tile.mn-t{display:flex!important;flex-direction:column;align-items:flex-start;gap:3px;min-height:0;padding:14px}.mn-t span{display:block}.mn-h{font-size:18px}.mn .amt.big{margin-top:8px}.mn p{margin:2px 0 8px}.mn-r{display:flex;justify-content:space-between;gap:14px;align-items:center;border-top:1px solid var(--ln);padding:11px 0}.mn-r span{display:block;font-size:14px}.mn-r>b{white-space:nowrap}.mn-t .mn-a{font-size:13px;margin-top:2px}.mn-t.old .mn-a{color:#b45309;font-weight:600}html[data-theme=dark] .mn-t.old .mn-a{color:#fbbf24}'; document.head.appendChild(s);
    M.V.money = function () {
      var r = o.apply(this, arguments); try {
        if (!M.S.jobs && M.cloud && !asked) { asked = true; M.api('jobs', undefined, function (j) { if (j && !j.err) { M.S.jobs = j; if (M.view() === 'money') { var y = scrollY; M.draw(); scrollTo(0, y); } } }, function () {}); }
        var names = M.D.plan.bal.map(function (b) { return b[0]; }), i = r.findIndex(function (x) { return x && x.classList && x.classList.contains('hrow') && /^Balances/.test(x.textContent); }), J = M.S.jobs, pc = planCard(J), n0 = M.D.plan.investNote;
        if (i < 0) return r; var end = r.findIndex(function (x, k) { return k > i && x && x.classList && x.classList.contains('hrow'); }), extra = r.slice(i, end).filter(function (x) { return x && x.classList && x.classList.contains('list'); })[0];
        if (extra) { [].slice.call(extra.children).forEach(function (c) { var tt = c.querySelector('.rt b, .rt a, .rt > div'); if (tt && names.some(function (n) { return c.textContent.indexOf(n) === 0; })) c.remove(); }); if (!extra.children.length) extra = null; }
        var rest = r.slice(end), mid = r.slice(1, i), B = J ? bills(J) : [], nd = 0; mid.forEach(function (x) { if (!x || !x.classList || !x.classList.contains('list')) return; [].slice.call(x.children).forEach(function (c) { var t = c.textContent; if (/Take-home \$/.test(t) || B.some(function (b) { return t.indexOf(usd(b.a, b.c)) >= 0; })) c.remove(); }); nd = x.children.length; }); if (J) mid = nd ? mid.map(function (x) { if (x && x.classList && x.classList.contains('hrow')) { var h = x.querySelector('h2'); if (h) h.textContent = 'Also due soon'; } return x; }) : mid.filter(function (x) { return x && x.classList && x.classList.contains('hrow'); }).map(function (x) { var h = x.querySelector('h2'); if (h) h.textContent = 'Other due dates'; return x; }).concat(M.empty('Nothing else due in the next month.')); rest.forEach(function (x) { if (!x || !x.querySelectorAll) return; [].forEach.call(x.querySelectorAll('p.mu'), function (p) { if (p.textContent === n0) p.textContent = 'Written ' + new Date(M.D.built).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ': ' + n0; }); });
        return [top(J), balances()].reduce(function (a, b) { return a.concat(b); }, []).concat(extra || [], [M.h2('Monthly plan')], [pc || r[0]], mid, rest);
      } catch (e) { console.log('Mana money', e); return r; } };
  } });
})();
