/* Mana Illu add-on: Money and Tax, rebuilt (Vamshi 12/26: "the Money and Tax tabs are the worst designs, nothing is current. Take the information from Claude finance").
   Claude's Personal Finance page reads his linked banks, but only inside a normal Claude chat (not in jobs, not in apps). So: one tap asks Claude, one paste fills both tabs.
   The figures live in his own save (S.edits.fin). This file holds none. Without Claude everything still works: bills from his notes, balances typed by hand, tax dates by the calendar. */
(function () {
  'use strict';
  var VER = 'finance-1.3 (2026-12-26)', M, o$, tab = 'now', ttab = 'next', MSG = '', PASTE = false;
  var KIND = { cash: 'Cash', invest: 'Investments', retire: 'Retirement', card: 'Credit cards', loan: 'Loans' }, OWE = { card: 1, loan: 1 };
  var OLD = [[/fidelity/i, 'Fidelity', 'invest'], [/bofa|bank of america/i, 'BofA', 'cash'], [/vanguard|401/i, '401(k)', 'retire'], [/robinhood/i, 'Robinhood', 'invest']];
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function now() { return iso(new Date()); }
  function day(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2] || 1, 12); }
  function isDay(s) { return /^\d{4}-\d\d-\d\d$/.test(s) && iso(day(s)) === s; }
  function gap(a, b) { return Math.round((day(b) - day(a)) / 864e5); }
  function nice(s, y) { var o = { weekday: 'short', month: 'short', day: 'numeric' }; if (y || s.slice(0, 4) !== now().slice(0, 4)) { o.year = 'numeric'; delete o.weekday; } return day(s).toLocaleDateString('en-US', o); }
  function mon(s) { return day(s + '-01').toLocaleDateString('en-US', { month: 'short' }); }
  function usd(v) { var a = Math.abs(v); return (v < 0 ? '-$' : '$') + a.toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function usd0(v) { return usd(Math.round(v)); }
  function when(s) { var n = gap(now(), s); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 0 ? 'in ' + n + ' days' : n === -1 ? 'yesterday' : -n + ' days ago'; }
  function r2(v) { return Math.round(v * 100) / 100; }

  // ---- the question and the answer ----
  function ask() { var y = +now().slice(0, 4);
    return 'Use my linked accounts in Personal Finance and read them now. Do not answer from memory. Never guess: leave out a line when you have no data for it.\n\nReply with ONE code block of plain text and nothing else. One item on each line, parts separated by |. Amounts are plain numbers in dollars, no $ and no commas. Dates are YYYY-MM-DD. Never include an account number.\n\n' +
      'MANA MONEY | ' + 'today\u2019s date\nACCOUNT | bank | account name | cash, invest, retire, card or loan | balance (for a card or loan: what I owe, as a positive number) | date of that balance\nDUE | card or loan name | statement balance | minimum payment | due date | overdue yes or no | interest rate\n' +
      'MONTH | YYYY-MM | money in | money out   (this month and the 5 before it; leave out moves between my own accounts and card payments)\nSPEND | category | this month so far | all of last month   (the 10 largest)\nBILL | name | usual amount | next expected date | m, q or y   (repeating bills and subscriptions)\nLARGE | date | merchant | amount   (the 5 largest purchases in the last 30 days)\n' +
      'TAX | year | interest, dividends, gains, 401k, withheld or other | account | total for that calendar year   (for ' + (y - 1) + ' and ' + y + ')\nEND'; }
  function amt(s) { s = String(s == null ? '' : s).replace(/[$,\s]/g, '').replace(/\u2212/g, '-').replace(/^\((.*)\)$/, '-$1'); return /^-?\d+(\.\d+)?$/.test(s) && Math.abs(+s) < 1e8 ? r2(+s) : null; }
  function name(s) { return String(s || '').replace(/[<>*`]/g, '').replace(/[xX\u2022.*]*\d{4,}/g, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim().slice(0, 48); }
  function kind(s) { s = String(s).toLowerCase(); return /card|credit/.test(s) ? 'card' : /loan|mortgage/.test(s) ? 'loan' : /retire|401|ira/.test(s) ? 'retire' : /invest|broker/.test(s) ? 'invest' : /cash|check|sav/.test(s) ? 'cash' : ''; }
  function parse(text) {
    var o = { d: '', acc: [], due: [], mon: [], spend: [], bill: [], large: [], tax: [] }, bad = 0, t = now();
    String(text || '').slice(0, 40000).split('\n').forEach(function (l) {
      var p = l.replace(/^[\s>|*`-]+/, '').replace(/[\s|`]+$/, '').split('|').map(function (x) { return x.trim(); }), k = (p[0] || '').replace(/\*/g, '').toUpperCase(), a, b;
      if (/^MANA MONEY/.test(k)) { a = (l.match(/\d{4}-\d\d-\d\d/) || [''])[0]; if (isDay(a)) o.d = a > t ? t : a; return; }
      if (!/^(ACCOUNT|DUE|MONTH|SPEND|BILL|LARGE|TAX)$/.test(k)) return;
      if (k === 'ACCOUNT') { a = amt(p[4]); b = kind(p[3]); if (a === null || !b || !name(p[1] + p[2])) return bad++; o.acc.push({ b: name(p[1]), n: name(p[2]), k: b, a: OWE[b] ? Math.abs(a) : a, d: isDay(p[5] || '') && p[5] <= t ? p[5] : '' }); }
      if (k === 'DUE') { a = amt(p[2]); if (!name(p[1]) || !isDay(p[4] || '')) return bad++; o.due.push({ n: name(p[1]), a: a, m: amt(p[3]), d: p[4], o: /^y/i.test(p[5] || '') ? 1 : 0, r: parseFloat(p[6]) > 0 ? parseFloat(p[6]) : 0 }); }
      if (k === 'MONTH') { a = amt(p[2]); b = amt(p[3]); if (!/^\d{4}-(0\d|1[0-2])$/.test(p[1] || '') || a === null || b === null) return bad++; o.mon.push([p[1], Math.abs(a), Math.abs(b)]); }
      if (k === 'SPEND') { a = amt(p[2]); b = amt(p[3]); if (!name(p[1]) || a === null) return bad++; o.spend.push([name(p[1]), Math.abs(a), b === null ? null : Math.abs(b)]); }
      if (k === 'BILL') { a = amt(p[2]); if (!name(p[1]) || a === null || !isDay(p[3] || '')) return bad++; o.bill.push({ n: name(p[1]), a: Math.abs(a), d: p[3], p: /^[mqy]/i.test(p[4] || '') ? p[4].charAt(0).toLowerCase() : 'm' }); }
      if (k === 'LARGE') { a = amt(p[3]); if (!isDay(p[1] || '') || !name(p[2]) || a === null) return bad++; o.large.push([p[1], name(p[2]), Math.abs(a)]); }
      if (k === 'TAX') { a = amt(p[4]); if (!/^20\d\d$/.test(p[1] || '') || !name(p[2]) || a === null) return bad++; o.tax.push([p[1], name(p[2]), name(p[3]), a]); }
    });
    o.d = o.d || t; o.acc.splice(40); o.due.splice(20); o.spend.splice(12); o.bill.splice(40); o.large.splice(8); o.tax.splice(40); o.mon.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }); o.mon = o.mon.slice(-6);
    o.n = o.acc.length + o.due.length + o.mon.length + o.spend.length + o.bill.length + o.large.length + o.tax.length; o.bad = bad; return o; }
  function total(L) { return L.reduce(function (s, x) { return s + (OWE[x.k] ? -x.a : x.a); }, 0); }
  // The hub page keeps only the names it knows when it reads the save, so the figures were lost at the next start. The patch keeps them; the copy on this device brings them back if another device saved without them.
  var KEY = 'mana.fin.v1';
  window.MANA_OPT = (window.MANA_OPT || []).concat([{ id: 'fin-keep', re: /rc: cleanRC\(e\.rc\) \}; \} catch \(x\) \{\} draw\(\);/g, to: function () { return 'rc: cleanRC(e.rc) }; if (e.fin) S.edits.fin = e.fin; } catch (x) {} draw();'; } }]);
  function good(f) { return f && typeof f === 'object' && !Array.isArray(f) ? f : null; }
  function local() { try { return good(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return null; } }
  function fin() { var E0 = M.S.edits, f = good(E0 && E0.fin), l = local();
    if (l && (!f || String(l.d || '') > String(f.d || ''))) { f = l; if (E0) E0.fin = l; } // goes back into the family save with the next change
    else if (f && (!l || JSON.stringify(l) !== JSON.stringify(f))) try { localStorage.setItem(KEY, JSON.stringify(f)); } catch (e) {}
    return f || {}; }
  function merge(f, n) { // a part that is missing in the answer keeps its old figures and its old date
    var o = Object.assign({}, f), at = Object.assign({}, f.at); ['acc', 'due', 'mon', 'spend', 'bill', 'large', 'tax'].forEach(function (k) { if (n[k].length) { o[k] = n[k]; at[k] = n.d; } }); o.at = at; o.d = n.d;
    if (n.acc.length) { var h = (Array.isArray(f.h) ? f.h : []).filter(function (x) { return x[0] !== n.d; }).concat([[n.d, Math.round(total(n.acc))]]).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }), last = {}; h.forEach(function (x) { last[x[0].slice(0, 7)] = x[0]; }); o.h = h.filter(function (x, i) { return i >= h.length - 12 || last[x[0].slice(0, 7)] === x[0]; }).slice(-60); }
    return o; }
  function store(n) { var put = function () { M.S.edits.fin = merge(fin(), n); try { localStorage.setItem(KEY, JSON.stringify(M.S.edits.fin)); } catch (e) {} M.save(); MSG = 'Saved. ' + n.n + ' lines read' + (n.bad ? ', ' + n.bad + ' could not be read' : '') + '.'; PASTE = false; M.draw(); };
    if (!M.cloud) return put();
    M.api('load', undefined, function (r) { var far = null; try { far = JSON.parse(r && r.edits || 'null'); } catch (e) {} if (far && far.done && far.add) Object.keys(far).forEach(function (k) { M.S.edits[k] = far[k]; }); put(); }, put); } // start from what the other device saved last
  function take(text) { var n = parse(text), f = fin(), cut = !/\bEND\b/.test(text); if (!n.n) { MSG = 'This is not the answer from Claude. In Claude, tap Copy on the box that starts with MANA MONEY, then paste it here.'; return M.draw(); }
    if (f.d && n.d < f.d) { MSG = 'This answer is from ' + nice(n.d) + '. You already have newer figures from ' + nice(f.d) + ', so nothing was changed.'; return M.draw(); }
    store(n); if (cut) { MSG = MSG.replace('Saved.', 'Saved, but the end of the answer was missing. Copy it again to be sure.'); } }

  // ---- small parts ----
  function E() { return M.el.apply(null, arguments); }
  function B(cls, t, f, on) { var b = E('button', cls, t); b.type = 'button'; if (on !== undefined) b.setAttribute('aria-pressed', String(!!on)); return M.on(b, f); }
  function card() { var c = E('section', 'card pad fn-c'); [].slice.call(arguments).forEach(function (x) { if (x) c.append(x); }); return c; }
  function head(t, side) { return E('div', 'fn-h', E('h3', '', t), side ? E('span', 'mu', side) : null); }
  function row(a, sub, b, sub2, cls) { return E('div', 'fn-r' + (cls ? ' ' + cls : ''), E('div', '', E('b', '', a), sub ? E('span', 'mu', sub) : null), E('div', 'fn-v', E('b', '', b), sub2 ? E('span', 'mu', sub2) : null)); }
  function tabs(L, cur, set) { var d = E('div', 'fn-t' + (L.length === 6 ? ' six' : '')); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Parts of this tab'); L.forEach(function (x) { d.append(B('chip', x[1], function () { set(x[0]); M.draw(); }, cur === x[0])); }); return d; }
  function part(r, re) { // a heading of the old page and what stands under it
    var i = r.findIndex(function (x) { return x && x.nodeType === 1 && (x.tagName === 'H2' || x.classList.contains('hrow')) && re.test(x.textContent); }), L = []; if (i < 0) return L; L.push(r[i]);
    for (i++; i < r.length; i++) { var x = r[i]; if (x && x.nodeType === 1 && (x.tagName === 'H2' || x.classList.contains('hrow') || x.classList.contains('fn-c') || x.id === 'subCard')) break; if (x) L.push(x); } return L; }
  function fresh(d) { if (!d) return ['r', 'No bank figures yet']; var n = gap(d, now()); return [n <= 7 ? 'g' : n <= 31 ? 'a' : 'r', n <= 0 ? 'Updated today' : n === 1 ? 'Updated yesterday' : 'Updated ' + n + ' days ago']; }

  // ---- the update card, the same in both tabs ----
  function updater(big) {
    var f0 = fin(), s0 = fresh(f0.d); if (f0.auto && gap(f0.d, now()) <= 3) return card(E('div', 'fn-h', E('h3', '', 'Bank figures'), E('span', 'pill ' + s0[0], s0[1])), E('p', 'mu', 'Read from your linked banks by itself, a few times a day. Nothing to do here.'), f0.err ? E('p', 'fn-m', String(f0.err).slice(0, 300)) : null); // Bank.gs in the family script
    var f = f0, s = s0, go = M.out('https://claude.ai/new?q=' + encodeURIComponent(ask()), '1. Ask Claude', 'btn fn-go'), box = E('textarea'), c;
    go.addEventListener('click', function () { try { navigator.clipboard.writeText(ask()).catch(function () {}); } catch (e) {} });
    var paste = B('btn' + (f.d ? ' s' : ''), '2. Paste the answer', function () { MSG = ''; if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (t) { if (/MANA MONEY|ACCOUNT\s*\|/i.test(t) && parse(t).n) take(t); else { PASTE = true; M.draw(); } }, function () { PASTE = true; M.draw(); }); else { PASTE = true; M.draw(); } });
    c = card(E('div', 'fn-h', E('h3', '', big ? 'Bring in today\u2019s real numbers' : 'Bank figures'), E('span', 'pill ' + s[0], s[1])),
      E('p', 'mu', big ? 'Claude\u2019s Personal Finance page can see your linked banks. This app can not, so it takes two taps: ask, then paste.' : 'Tap 1, copy the box Claude writes, come back and tap 2.'), E('div', 'chips', go, paste));
    if (PASTE) { box.rows = 5; box.setAttribute('aria-label', 'Paste the answer from Claude'); box.placeholder = 'Press and hold here, then Paste (on a laptop: Ctrl+V)'; box.className = 'fn-p'; box.addEventListener('input', function () { if (/\bEND\b/.test(box.value)) take(box.value); }); c.append(box, E('div', 'chips', B('btn', 'Save', function () { take(box.value); }), B('btn s', 'Cancel', function () { PASTE = false; MSG = ''; M.draw(); }))); setTimeout(function () { try { box.focus(); } catch (e) {} }, 50); }
    if (MSG) { var m = E('p', 'fn-m', MSG); m.setAttribute('role', 'status'); c.append(m); }
    if (big) c.append(E('details', '', E('summary', '', 'How it works, step by step'), E('ol', '', E('li', '', 'Tap 1. Ask Claude. Claude opens with the question typed. If the box is empty, paste: the question is already copied.'), E('li', '', 'Leave Project or folder empty and press send. If Claude says it can not see your accounts, click More, then Personal Finance, and paste the question there.'), E('li', '', 'Claude writes one box that starts with MANA MONEY. Tap Copy on that box.'), E('li', '', 'Come back here and tap 2. Paste the answer.')), E('p', 'mu', 'The answer is saved in your own Google account, so phone and laptop show the same. No account numbers are kept. Claude reads your banks, it can not move money.')));
    return c; }

  // Vamshi 12/26: "either give me the correct numbers or I don't need those tabs". Money and Tax are in the menu and on Home only while the bank figures are current (31 days). No old balance is ever shown.
  function live() { var f = fin(), d = f.at && f.at.acc; return !!(d && (f.acc || []).length && gap(d, now()) <= 31); }
  function menu() { document.documentElement.classList.toggle('fn-off', !live()); }

  // ---- figures ----
  function accounts() { // linked banks first; an account Claude did not list keeps its last typed or filed figure, marked old
    var f = fin(), L = (f.acc || []).map(function (x) { return { t: x.b && x.n.toLowerCase().indexOf(x.b.toLowerCase()) < 0 ? x.b + ' ' + x.n : x.n || x.b, k: x.k, a: x.a, d: x.d || f.at && f.at.acc || f.d }; }), n = L.length, built = new Date(M.D.built);
    ((M.D.plan && M.D.plan.bal) || []).forEach(function (b) { var o = OLD.filter(function (q) { return q[0].test(b[0]); })[0]; var u = (M.S.edits.add || []).filter(function (a) { return a.kind === 'bal' && a.t === b[0]; }).sort(function (x, y) { return x.d < y.d ? 1 : -1; })[0]; if (!u || gap(u.d, now()) > 31 || o && L.slice(0, n).some(function (x) { return o[0].test(x.t); })) return; // only what he typed himself in the last month
      var d = new Date(b[2] + ', ' + built.getFullYear()); if (d > built) d.setFullYear(d.getFullYear() - 1); L.push({ t: b[0], k: o ? o[2] : 'cash', a: u ? +u.amt : b[1], d: u ? u.d : iso(d), u: b[3], old: 1 }); });
    return L; }
  function stale(x) { return gap(x.d, now()) > (x.k === 'retire' ? 100 : 31); }
  function key(s) { return String(s).toLowerCase().replace(/^the\s+/, '').split(/\s+/)[0].replace(/[^a-z0-9]/g, '').slice(0, 7); }
  function bills() { // cards due, bills Claude saw, and bills with a date in his notes; one row each
    var f = fin(), t = now(), J = M.S.jobs, L = [], add = function (x) { if (!L.some(function (y) { return key(y.n) === key(x.n) && Math.abs(gap(y.d, x.d)) <= 12; })) L.push(x); };
    (f.due || []).forEach(function (x) { var late = x.d < t; if (x.a === 0 && !x.o) return; if (late && !x.o) return; add({ n: x.n, a: x.a === null ? x.m : x.a, d: x.d, s: (x.o ? 'Overdue, says the bank' : 'Card or loan') + (x.m ? ', minimum ' + usd(x.m) : ''), late: late }); });
    if (J && window.MANA_MONEY) try { window.MANA_MONEY.bills(J).forEach(function (x) { add({ n: x.n, a: x.a, c: x.c, d: iso(x.d), s: 'From your notes' + (x.x ? ', ' + x.x : '') }); }); } catch (e) { console.log('Mana finance', e); }
    var nx = window.MANA_SUBS && window.MANA_SUBS.next; (f.bill || []).forEach(function (x) { var d = x.d < t && nx ? nx(x.d, x.p, t) : x.d; if (d >= t) add({ n: x.n, a: x.a, d: d, s: 'Usual amount, seen by your bank' }); });
    return L.filter(function (x) { return gap(t, x.d) <= 62; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }); }
  function billRow(x) { var n = gap(now(), x.d); return row(x.n, nice(x.d) + ', ' + when(x.d) + '. ' + x.s, x.a === null || x.a === undefined ? '' : (x.c === 'Rs ' ? 'Rs ' + x.a.toLocaleString('en-US') : usd(x.a)), '', n < 0 ? 'bad' : n <= 3 ? 'soon' : ''); }
  function sum14(L) { return L.filter(function (x) { return x.c !== 'Rs ' && gap(now(), x.d) <= 14; }).reduce(function (s, x) { return s + (x.a || 0); }, 0); }

  // ---- Money ----
  function overview() {
    if (!live()) { var w = bills().slice(0, 4), c0 = w.length ? card(head('Next to pay', 'from your notes')) : null; w.forEach(function (x) { c0.append(billRow(x)); }); return [updater(true), c0]; }
    var L = accounts(), have = 0, owe = 0, f = fin(), old = L.filter(stale), bl = bills(), k = [], hero, m = (f.mon || []).filter(function (x) { return x[0] === now().slice(0, 7); })[0]; L.forEach(function (x) { if (OWE[x.k]) owe += x.a; else have += x.a; });
    hero = card(E('span', 'mu', owe ? 'What you have, minus what you owe' : 'What you have'), E('div', 'fn-big', usd0(have - owe)), E('div', 'fn-3', E('div', '', E('span', 'mu', 'You have'), E('b', '', usd0(have))), E('div', '', E('span', 'mu', 'You owe'), E('b', '', f.acc ? usd0(owe) : 'Not known')), E('div', '', E('span', 'mu', 'Due in 14 days'), E('b', '', usd(r2(sum14(bl)))))));
    if ((f.h || []).length > 1) { var a = f.h[f.h.length - 1], b = f.h[f.h.length - 2], df = a[1] - b[1]; hero.append(E('p', 'mu', (df >= 0 ? 'Up ' : 'Down ') + usd(Math.abs(df)) + ' since ' + nice(b[0]) + ' (linked accounts).')); }
    if (old.length) hero.append(E('p', 'fn-w', old.length + (old.length === 1 ? ' figure is' : ' figures are') + ' old: ' + old.map(function (x) { return x.t; }).join(', ') + '. The total is only as good as these.'));
    var ac = card(head('Your accounts')); if (f.auto) ac.append(E('p', 'mu', 'Can differ a little from the bank app: purchases still on the way, share prices, and up to a day of delay.')); Object.keys(KIND).forEach(function (q) { var G = L.filter(function (x) { return x.k === q; }); if (!G.length) return; ac.append(E('div', 'fn-g', E('span', '', KIND[q]), E('span', '', usd0(G.reduce(function (s, x) { return s + x.a; }, 0))))); G.forEach(function (x) { ac.append(row(x.t, (stale(x) ? 'Old: ' : 'As of ') + nice(x.d) + ', ' + when(x.d), usd(x.a), '', stale(x) ? 'old' : '')); }); });
    var hand = o$.hand && o$.hand(); if (hand) ac.append(E('div', 'chips', hand));
    var du = card(head('Next to pay', bl.length ? '' : '')); if (bl.length) bl.slice(0, 4).forEach(function (x) { du.append(billRow(x)); }); else du.append(E('p', 'mu', M.cloud && !M.S.jobs ? 'Reading your notes\u2026' : 'No bill with a date in the next two months.')); if (bl.length > 4) du.append(E('div', 'chips', B('chip', 'All ' + bl.length + ' bills', function () { tab = 'bills'; M.draw(); })));
    var mo = m ? card(head('This month', 'as of ' + nice(f.at.mon)), E('div', 'fn-3', E('div', '', E('span', 'mu', 'Money in'), E('b', '', usd0(m[1]))), E('div', '', E('span', 'mu', 'Money out'), E('b', '', usd0(m[2]))), E('div', '', E('span', 'mu', 'Left'), E('b', '', usd0(m[1] - m[2])))), E('div', 'chips', B('chip', 'See where it went', function () { tab = 'spend'; M.draw(); }))) : null;
    var up = updater(!f.d), late = !f.d || gap(f.d, now()) > 7;
    return late ? [up, hero, E('div', 'fn-cols', E('div', '', du, mo), ac)] : [hero, E('div', 'fn-cols', E('div', '', du, mo), ac), up]; }
  function meter(v, max, cls) { var b = E('div', 'fn-b' + (cls ? ' ' + cls : '')), i = E('i'); i.style.width = Math.max(1, 100 * v / (max || 1)) + '%'; b.append(i); b.setAttribute('aria-hidden', 'true'); return b; }
  function spending() {
    var f = fin(), at = f.at || {}, r = []; if (!(f.spend || []).length && !(f.mon || []).length) return [updater(true)];
    if ((f.mon || []).length) { var mx = Math.max.apply(null, f.mon.map(function (x) { return Math.max(x[1], x[2]); })), c = card(head('Money in and money out', 'as of ' + nice(at.mon)), E('div', 'fn-lg', E('span', 'in', 'In'), E('span', 'ou', 'Out'))); f.mon.slice().reverse().forEach(function (x) { c.append(E('div', 'fn-mo', E('b', '', mon(x[0])), E('div', '', E('div', 'fn-ln', meter(x[1], mx, 'in'), E('span', '', usd0(x[1]))), E('div', 'fn-ln', meter(x[2], mx, 'ou'), E('span', '', usd0(x[2])))), E('span', x[1] - x[2] < 0 ? 'fn-neg' : 'mu', (x[1] - x[2] < 0 ? 'Short ' : 'Left ') + usd0(Math.abs(x[1] - x[2]))))); }); r.push(c); }
    if ((f.spend || []).length) { var S = f.spend.slice().sort(function (a, b) { return b[1] - a[1]; }), top = Math.max.apply(null, S.map(function (x) { return Math.max(x[1], x[2] || 0); })), d = card(head('Where it went', mon(at.spend.slice(0, 7)) + ' up to ' + nice(at.spend))); S.forEach(function (x) { var more = x[2] !== null && x[1] > x[2] && x[1] - x[2] >= 25; d.append(E('div', 'fn-s', E('div', 'fn-sr', E('b', '', x[0]), E('b', '', usd0(x[1]))), meter(x[1], top, 'ou'), x[2] === null ? null : E('span', more ? 'fn-neg' : 'mu', 'All of last month ' + usd0(x[2]) + (more ? ': already ' + usd0(x[1] - x[2]) + ' more' : '')))); }); r.push(d); }
    if ((f.large || []).length) { var g = card(head('Largest purchases', 'last 30 days before ' + nice(at.large))); f.large.forEach(function (x) { g.append(row(x[1], nice(x[0]), usd(x[2]))); }); r.push(g, E('p', 'mu', 'Something here you do not know? Call the number on the back of the card first.')); }
    r.push(updater(false)); return [E('div', 'fn-cols', E('div', '', r[0], r[2] && r[2].classList.contains('fn-c') ? r[2] : null), E('div', '', r[1]))].concat(r.slice(2).filter(function (x) { return !x.parentNode; })); }
  function billsTab(r) {
    var L = bills(), t = now(), G = [['Overdue', function (n) { return n < 0; }], ['Next 14 days', function (n) { return n >= 0 && n <= 14; }], ['Later', function (n) { return n > 14; }]], c = card(head('Bills by date', sum14(L) ? usd(r2(sum14(L))) + ' in the next 14 days' : ''));
    G.forEach(function (g) { var q = L.filter(function (x) { return g[1](gap(t, x.d)); }); if (!q.length) return; c.append(E('div', 'fn-g', E('span', '', g[0]))); q.forEach(function (x) { c.append(billRow(x)); }); }); if (!L.length) c.append(E('p', 'mu', 'No bill with a date in the next two months.'));
    c.append(E('p', 'mu', 'Pay in the bank or company app. This page only reminds.')); var sub = r.filter(function (x) { return x && x.id === 'subCard'; })[0], rep = part(r, /^Bills that repeat/), dueH = part(r, /^(Due soon|Also due soon|Other due dates)/);
    if (rep.length) { var h = rep[0].querySelector('h2'); if (h) h.textContent = 'My list of repeating bills'; rep.splice(1, 0, E('p', 'mu', 'Written ' + nice(M.D.built.slice(0, 10)) + '. Blank price means it was never filled in.')); }
    return [E('div', 'fn-cols', E('div', '', c), E('div', '', sub))].concat(dueH, rep); }
  function planTab(r) {
    var f = fin(), m = (f.mon || []).filter(function (x) { return x[0] === now().slice(0, 7); })[0], P = null; try { P = M.S.jobs && window.MANA_MONEY.plan(M.S.jobs); } catch (e) {} var out = [];
    if (m && P) { var lim = P.t - P.s, over = m[2] - lim; out.push(card(head('Plan and real life', 'this month, as of ' + nice(f.at.mon)), row('Planned spending', 'Take-home minus savings', usd0(lim)), row('Spent so far', over > 0 ? usd0(over) + ' over the plan' : usd0(-over) + ' still open', usd0(m[2]), '', over > 0 ? 'bad' : ''), E('p', 'mu', 'Money sent to India or into savings may be counted as spent by the bank.'))); }
    return out.concat(part(r, /^Monthly plan/), part(r, /^Investing every month/)); }
  function adviceTab() { // the thinking is in advice.js
    var P = null, A; try { P = M.S.jobs && window.MANA_MONEY.plan(M.S.jobs); } catch (e) {} if (!live() || !window.MANA_ADVICE) return [updater(true)]; A = window.MANA_ADVICE.make({ f: fin(), acc: accounts(), bills: bills(), plan: P, t: now() }); var F = A.facts, out = [];
    function block(t, L, note) { if (!L.length) return null; var c = card(head(t)); if (note) c.append(E('p', 'mu', note)); L.forEach(function (x) { c.append(E('div', 'fn-d', E('div', 'fn-sr', E('b', '', x.t), x.y >= 60 ? E('span', 'pill g', usd0(x.y) + ' a year') : null), E('span', '', x.w), x.d ? E('span', 'fn-do', x.d) : null)); }); return c; }
    if (F.months) out.push(card(E('span', 'mu', F.left >= 0 ? 'Left in an average month' : 'Short in an average month'), E('div', 'fn-big', usd0(Math.abs(F.left))), E('div', 'fn-3', E('div', '', E('span', 'mu', 'Comes in'), E('b', '', usd0(F.in))), E('div', '', E('span', 'mu', 'Goes out'), E('b', '', usd0(F.out))), E('div', '', E('span', 'mu', 'Cash lasts'), E('b', '', (Math.round(F.mths * 10) / 10) + (Math.round(F.mths * 10) === 10 ? ' month' : ' months')))), F.save >= 60 ? E('p', '', 'The cuts below add up to about ' + usd0(F.save) + ' a year.') : null));
    if (!A.ready) out.push(card(head('More tomorrow'), E('p', 'mu', 'The banks are still sending the older purchases. The spending advice fills in by itself, normally within a day.')));
    out.push(E('div', 'fn-cols', E('div', '', block('Do first', A.first), block('Where to stop or spend less', A.cut, 'Biggest saving on top. Rent, bills and health are left out on purpose.')), E('div', '', block('Where the next dollar goes', A.next), block('Going well', A.good))));
    out.push(E('p', 'mu', 'Suggestions worked out in this app from your linked accounts, as of ' + nice(fin().d) + '. Nothing is sent to an AI. India accounts are not in it. For tax, visa or big investment choices ask your CA, lawyer or a licensed adviser.')); return out; }
  function money(r) {
    var T = { now: function () { return overview(); }, spend: spending, advice: adviceTab, bills: function () { return billsTab(r); }, plan: function () { return planTab(r); }, fsa: function () { return part(r, /^FSA/); } }, L = [['now', 'Overview'], ['advice', 'Advice'], ['spend', 'Spending'], ['bills', 'Bills'], ['plan', 'Plan'], ['fsa', 'FSA']];
    return [tabs(L, tab, function (x) { tab = x; MSG = ''; PASTE = false; })].concat((T[tab] || T.now)()).filter(Boolean); }

  // ---- Tax ----
  function taxYear() { var t = now(); return +t.slice(0, 4) - (t.slice(5) <= '10-15' ? 1 : 0); } // until October 15 the return for last year is open
  function work(s) { var d = day(s), w = d.getDay(); d.setDate(d.getDate() + (w === 6 ? 2 : w === 0 ? 1 : 0)); return iso(d); } // a weekend moves to Monday
  var MO = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function docs() {
    var Y = taxYear(), base = +String(M.D.built).slice(0, 4), t = now(), from = Y + '-10-16', dn = M.S.edits.done || {}, L = [];
    if (t < from) from = Y + '-01-01';
    M.D.tax.forEach(function (x) {
      var o = { id: x.id, n: x.n.replace(/\b20\d\d\b/g, function (y) { return +y - base + Y; }), form: x.form, links: x.links || [], src: x }, w = String(x.when || ''), m, d = '', mark = String(dn[x.id] || '').slice(0, 10), got = isDay(mark) && mark >= from; o.tick = got;
      if (/^(None|Likely none|Not taxable|Pre-tax)/i.test(x.form) || /if any withdrawal/i.test(x.form)) { o.g = got ? 'have' : 'none'; L.push(o); return; }
      if (/FinCEN 114|^Form 8938/i.test(x.form)) { o.g = got ? 'have' : 'file'; o.d = (Y + 1) + '-04-15'; L.push(o); return; }
      if (got || (x.s === 'g' && base === Y && !/not yet issued/i.test(x.found) && !/pay stub/i.test(x.n))) { o.g = 'have'; L.push(o); return; }
      if (/last year return/i.test(x.n)) { o.g = 'now'; L.push(o); return; }
      if (/pay stub/i.test(x.n)) { o.g = t >= Y + '-12-31' ? 'now' : 'wait'; o.d = Y + '-12-31'; o.why = 'Save the last one of December: it shows the whole year.'; L.push(o); return; }
      var re = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?: (\d{1,2})\b(?!\d))?/gi, q; while ((q = re.exec(w))) m = [q[1].toLowerCase(), q[2], q.index]; if (m) { var mm = MO[m[0]], dd = m[1] ? +m[1] : /mid\s+\w+[^]*$/i.test(w) ? 16 : new Date(Y + 1, mm, 0).getDate(); d = (mm >= 9 ? Y : Y + 1) + '-' + pad(mm) + '-' + pad(dd); if (dd === 16 && mm === 2) d = (Y + 1) + '-02-15'; d = work(d); if (d === (Y + 1) + '-02-15' && day(d).getDay() === 1) d = (Y + 1) + '-02-16'; } // Presidents Day
      if (/on request/i.test(w)) { o.g = 'now'; o.why = 'Nobody sends this by itself: you ask for it.'; } else if (/before filing|with return/i.test(w)) { o.g = 'now'; o.why = 'Check it before the CA files.'; } else { o.d = d; o.g = d && d < t ? 'now' : 'wait'; if (o.g === 'now') o.why = 'Expected by ' + nice(d) + ', so ask for it.'; }
      L.push(o); });
    (M.S.edits.add || []).filter(function (a) { return a.kind === 'taxdoc' && (!a.d || a.d >= from || base === Y); }).forEach(function (a) { L.push({ id: a.id, n: a.t, form: 'Added by you', links: M.safe && M.safe(a.url) ? [{ t: 'Open', u: a.url }] : [], g: 'have', mine: 1 }); });
    return L; }
  function docRow(x) {
    var w = x.g === 'wait' ? (x.d ? 'Comes by ' + nice(x.d) + ', ' + when(x.d) : 'Later') : x.g === 'file' ? 'File by ' + nice(x.d, 1) : '', c = E('div', 'fn-d', E('div', 'fn-sr', E('b', '', x.n), x.g === 'have' ? E('span', 'pill g', 'Have it') : null), E('span', 'mu', [x.form, w].filter(Boolean).join('. ')), x.why && x.g !== 'have' ? E('span', '', x.why) : null), b = E('div', 'chips');
    x.links.forEach(function (l) { b.append(M.out(l.u, l.t, 'chip')); });
    if (x.mine) b.append(B('chip q', 'Remove', function () { M.S.edits.add = M.S.edits.add.filter(function (a) { return a.id !== x.id; }); M.save(); M.draw(); })); else if (x.g !== 'have') b.append(B('chip', x.g === 'file' ? 'Filed' : 'I have it', function () { M.S.edits.done[x.id] = now(); M.save(); M.draw(); })); else if (x.tick) b.append(B('chip q', 'Undo', function () { delete M.S.edits.done[x.id]; M.save(); M.draw(); }));
    [].forEach.call(b.querySelectorAll('button,a'), function (e) { e.setAttribute('aria-label', e.textContent + ': ' + x.n); }); if (b.children.length) c.append(b); return c; }
  function group(L, g, t, note, shut) { var q = L.filter(function (x) { return x.g === g; }).sort(function (a, b) { return (a.d || '') < (b.d || '') ? -1 : 1; }); if (!q.length) return null; var c = card(head(t + ' \u00b7 ' + q.length)); if (note) c.append(E('p', 'mu', note)); var box = shut ? E('details', '', E('summary', '', 'Show ' + q.length)) : c; q.forEach(function (x) { box.append(docRow(x)); }); if (shut) c.append(box); return c; }
  function notes() { var J = M.S.jobs, s = J && J.snap && typeof J.snap.text === 'string' ? J.snap.text : '', l = s.split('\n').filter(function (x) { return /^- Tax TY\d{4}:/.test(x); })[0]; return l ? l.replace(/^- /, '').replace(/^Tax TY(\d{4}):/, 'Tax year $1:').split(/\.\s+(?=[A-Z])/).map(function (x) { return x.replace(/\.$/, '') + '.'; }) : []; }
  function tax(r) {
    var Y = taxYear(), L = docs(), n = function (g) { return L.filter(function (x) { return x.g === g; }).length; }, need = n('have') + n('now') + n('wait'), due = work((Y + 1) + '-04-15'), late = now() > due, end = late ? work((Y + 1) + '-10-15') : due, f = fin(), out = [], hero;
    if (ttab === 'next') {
      hero = card(E('span', 'mu', late ? 'If you asked for more time: last day' : 'Your US return for ' + Y + ' is due'), E('div', 'fn-big', nice(end, 1)), E('p', '', when(end).replace(/^in /, '') + (gap(now(), end) > 1 ? ' left. ' : '. ') + n('have') + ' of ' + need + ' papers are here.'), meter(n('have'), need, 'in'));
      var W = L.filter(function (x) { return x.g === 'wait' && x.d; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }), D = {}, tl = card(head('Dates')); W.forEach(function (x) { (D[x.d] = D[x.d] || []).push(x.n); }); D[due] = (D[due] || []).concat('Return for ' + Y + ', and the FBAR if your India accounts together passed $10,000 on any day'); D[work((Y + 1) + '-10-15')] = ['Last day if you filed for more time. It gives time to file, not time to pay']; Object.keys(D).sort().filter(function (d) { return d >= now(); }).forEach(function (d) { tl.append(E('div', 'fn-r', E('div', '', E('b', '', nice(d, 1) + ', ' + when(d)), E('span', 'mu', D[d].join('; '))))); });
      out = [hero, E('div', 'fn-cols', E('div', '', group(L, 'now', 'Get these now', 'You can start today, nothing here has to wait.')), E('div', '', tl))]; }
    if (ttab === 'docs') { var ad = r.filter(function (x) { return x && x.classList && x.classList.contains('addrow'); }); out = ad.concat([E('div', 'fn-cols', E('div', '', group(L, 'now', 'Get these now'), group(L, 'file', 'To file yourself or with the CA')), E('div', '', group(L, 'wait', 'Coming later', 'Not late. The date is when each one is normally ready.'))), group(L, 'have', 'Here already', '', 1), group(L, 'none', 'No paper expected', 'Tap I have it if one arrives anyway.', 1)]); }
    if (ttab === 'nums') { var X = (f.tax || []).filter(function (x) { return x[0] === String(Y); }), G = {}; if (!X.length) out = [updater(true)]; else { var c = card(head('Your ' + Y + ' so far', 'as of ' + nice(f.at.tax))); X.forEach(function (x) { (G[x[1]] = G[x[1]] || []).push(x); }); Object.keys(G).forEach(function (k) { c.append(E('div', 'fn-g', E('span', '', k === '401k' ? '401(k)' : k.charAt(0).toUpperCase() + k.slice(1)), E('span', '', usd(r2(G[k].reduce(function (s, x) { return s + x[3]; }, 0)))))); G[k].forEach(function (x) { c.append(row(x[2] || k, '', usd(x[3]))); }); }); c.append(E('p', 'mu', 'Read from your linked banks, to check the forms against. File only from the official forms. India accounts are not linked, so they are not in here.')); out = [c, updater(false)]; } }
    if (ttab === 'ca') { var nt = notes(), q = part(r, /^Ask your CA/); if (nt.length) out.push(card(head('What your notes say'), E('ul', '', nt.map(function (x) { return E('li', '', x); })))); if (q.length) { q.splice(1, 0, E('p', 'mu', 'First list written ' + nice(M.D.built.slice(0, 10)) + '. Tap Question to add one.')); out = out.concat(q); } out.push(E('p', 'mu', 'Your CA decides. This page only collects.')); }
    return [tabs([['next', 'What next'], ['docs', 'Papers'], ['nums', 'Numbers'], ['ca', 'Ask the CA']], ttab, function (x) { ttab = x; MSG = ''; PASTE = false; })].concat(out).filter(Boolean); }

  var CSS = '.fn-off #nav [data-v=money],.fn-off #nav [data-v=tax],.fn-off nav [data-v=money],.fn-off nav [data-v=tax]{display:none!important}.fn-t{display:flex;gap:8px;overflow-x:auto;padding:4px 0 12px;scrollbar-width:none}.fn-t .chip{flex:none;min-height:44px;font-size:15px}.fn-c{margin:0 0 14px}.fn-c h3{margin:0;font-size:18px}.fn-h{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px}.fn-big{font-size:clamp(34px,6vw,46px);font-weight:750;letter-spacing:-.02em;line-height:1.15;font-variant-numeric:tabular-nums}.fn-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(98px,1fr));gap:10px;margin-top:12px}.fn-3 span,.fn-3 b{display:block}.fn-3 span{font-size:13px}.fn-3 b{font-size:18px;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.fn-r{display:flex;justify-content:space-between;gap:14px;align-items:center;border-top:1px solid var(--ln);padding:11px 0}.fn-r>div:first-child{min-width:0;overflow-wrap:anywhere}.fn-r b,.fn-r span{display:block}.fn-r span{font-size:14px}.fn-v{text-align:right;flex:none;font-variant-numeric:tabular-nums}.fn-r.old .mu,.fn-r.soon .mu,.fn-w{color:var(--a);font-weight:600}.fn-w{margin:10px 0 0;font-size:14px}.fn-r.bad .mu,.fn-neg{color:var(--r);font-weight:600;font-size:14px}.fn-g{display:flex;justify-content:space-between;background:var(--soft);border-radius:10px;padding:8px 12px;margin:14px 0 2px;font-weight:700;font-size:14px;font-variant-numeric:tabular-nums}.fn-g+.fn-r{border-top:0}' +
    '.fn-c .btn{min-height:46px}.fn-c .btn.fn-go{background:#0a5fc2;color:#fff;border-color:#0a5fc2}@media(max-width:599px){.fn-t{gap:6px;flex-wrap:wrap}.fn-t .chip{flex:1 1 auto;justify-content:center;padding:0 7px;font-size:14px;white-space:nowrap}.fn-t.six{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}}.fn-do{border-left:3px solid var(--ac);padding-left:10px;margin-top:6px}.fn-c .chips{margin-top:12px}.fn-c summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600;color:var(--ac);margin-top:6px}.fn-p{width:100%;box-sizing:border-box;margin-top:12px;font:16px/1.4 ui-monospace,Consolas,monospace;border:1px solid var(--ln);border-radius:12px;padding:12px;background:var(--bg);color:var(--tx)}.fn-m{margin:12px 0 0;font-weight:600}.fn-b{height:10px;border-radius:99px;background:var(--soft);overflow:hidden;flex:1}.fn-b i{display:block;height:100%;border-radius:99px;background:#2a78d6}.fn-b.in i{background:#0f8a5f}.fn-lg{display:flex;gap:16px;font-size:14px}.fn-lg span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;background:#2a78d6}.fn-lg .in::before{background:#0f8a5f}' +
    '.fn-mo{display:grid;grid-template-columns:42px minmax(0,1fr);gap:4px 10px;align-items:center;border-top:1px solid var(--ln);padding:10px 0}.fn-mo>span{grid-column:2;font-size:14px}.fn-ln{display:flex;align-items:center;gap:10px}.fn-ln span{width:74px;text-align:right;font-size:14px;font-variant-numeric:tabular-nums}.fn-s{padding:9px 0;border-top:1px solid var(--ln)}.fn-sr{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.fn-s .fn-b{margin:6px 0 4px}.fn-s span,.fn-d>span{font-size:14px;display:block}.fn-d{border-top:1px solid var(--ln);padding:12px 0}.fn-d .chips{margin-top:8px}.fn-d .chip{min-height:44px}.fn-cols>div{min-width:0}@media(min-width:900px){.fn-cols{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;align-items:start}}';

  window.MANA_FIN = { parse: parse, merge: merge, ask: ask, taxYear: taxYear, docs: function () { return docs(); }, ver: VER };
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'finance', ver: VER, init: function (m) {
    M = m; o$ = {}; var a = M.V.money, b = M.V.tax, h = M.V.home, s = document.createElement('style'); if (typeof a !== 'function' || typeof b !== 'function') return; s.textContent = CSS; document.head.append(s);
    var safe = function (old, make) { return function () { var r = old.apply(this, arguments); r = Array.isArray(r) ? r : [r]; try { return make(r); } catch (e) { console.log('Mana finance', e); return r; } }; }; // on any fault the old page shows
    M.V.money = safe(a, function (r) { var hr = part(r, /^Balances/)[0], u = hr && hr.querySelector('.btn'); if (u) { u.textContent = 'Type a balance by hand'; u.className = 'chip'; } o$.hand = function () { return u; }; menu(); return money(r); });
    M.V.tax = safe(b, function (r) { if (!M.S.jobs && M.cloud && !o$.asked) { o$.asked = 1; M.api('jobs', undefined, function (j) { if (j && !j.err) { M.S.jobs = j; if (M.view() === 'tax') M.draw(); } }, function () {}); } return tax(r); });
    M.V.home = safe(h, function (r) { r.forEach(function (x) { if (!x || !x.querySelectorAll) return; [].forEach.call(x.querySelectorAll('button.tile'), function (t) { var sp = t.querySelector('span:last-child'); if (!sp || !/^tax items/.test(sp.textContent)) return; var n = docs().filter(function (d) { return d.g === 'now'; }).length; t.querySelector('b').textContent = String(n); sp.textContent = n === 1 ? 'tax item to get now' : 'tax items to get now'; }); }); menu(); if (!live()) r.forEach(function (x) { if (x && x.querySelectorAll) [].forEach.call(x.querySelectorAll('button.tile'), function (t) { if (/tax items? to get|in the FSA|balance not read yet/.test(t.textContent)) t.remove(); }); }); return r; });
    var tl = M.V.tools; if (typeof tl === 'function') M.V.tools = safe(tl, function (r) { menu(); if (live()) return r; r = r.slice(); var i = r.findIndex(function (x) { return x && x.id === 'mx-ideas'; }), c = card(head('Money and Tax'), E('p', 'mu', 'Hidden, because there are no current bank numbers. They come back by themselves after you bring in today\u2019s numbers, and hide again when those are older than a month.'), E('div', 'chips', B('chip', 'Bring in my bank numbers', function () { M.go('money'); }))); r.splice(i < 0 ? r.length : i, 0, c); return r; });
    menu();
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['Money advice: where to stop, where to save, where the next dollar goes', 'Money, Advice', 'money'], ['Money and Tax with today\u2019s bank figures from your linked banks', 'Money, Overview: comes by itself', 'money']);
  } });
})();
