/* Mana Illu add-on: keeps "Needs you now" true (2026-12-22).
   1. A Done tap sticks even when the morning job rewords an item or gives it a new date (it used to come back as a new item).
   2. Appointments close themselves the day after. Late items can be cleared together, or kept with "Still open".
   3. The list is read again when you come back to the app, not only when it is opened.
   No personal data in this file. */
(function () {
  'use strict';
  var VER = 'todo-1.0 (2026-12-22)', DAY = 864e5, last = Date.now(), OLDOPEN = false;
  var SMALL = { the: 1, a: 1, an: 1, to: 1, 'for': 1, of: 1, and: 1, your: 1, you: 1, is: 1, 'in': 1, on: 1, it: 1, from: 1, 'with': 1 };
  function words(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9$.\- ]+/g, ' ').split(/\s+/).map(function (w) { return w.replace(/^[.\-]+|[.\-]+$/g, ''); }).filter(function (w) { return w && !SMALL[w]; }); }
  function same(a, b) { // same job in other words: four words in five match, and every number matches
    var A = words(a), B = words(b); if (!A.length || !B.length) return false; if (A.join(' ') === B.join(' ')) return true;
    var n = function (L) { return L.filter(function (w) { return /\d/.test(w); }).sort().join(' '); }; if (n(A) !== n(B)) return false;
    var u = {}, hit = 0, all = 0; A.forEach(function (w) { u[w] = 1; }); B.forEach(function (w) { u[w] = (u[w] || 0) | 2; }); Object.keys(u).forEach(function (w) { all++; if (u[w] === 3) hit++; }); return A.length > 2 && hit / all >= .78;
  }
  function today() { return new Date().setHours(0, 0, 0, 0); }
  function key() { return new Date().toLocaleDateString('en-CA'); }
  window.MANA_TODO = function (L, S) {
    var D = S.edits.done, taps = Object.keys(D).filter(function (k) { return k.indexOf('todo:') === 0 && String(D[k]).indexOf('|') > 0; }).map(function (k) { var v = String(D[k]), i = v.indexOf('|'); return { k: k, d: v.slice(0, 10), at: Date.parse(v.slice(0, 10) + 'T12:00:00'), t: v.slice(i + 1) }; }), t0 = today();
    L.forEach(function (x) {
      if (x.arch || D[x.id]) return;
      if (x.d && x.d < t0 && /\b\d{1,2}(:\d{2})?\s?[AP]M\b/.test(x.title) && !/\b(due|by|before|closes|deadline|until)\b/i.test(x.title)) { x.arch = { d: x.d.toLocaleDateString('en-CA'), r: 'The day has passed' }; return; }
      if (D['mx:' + x.id]) return; // you put it back yourself
      var m = taps.filter(function (p) { return p.k !== x.id && (!x.d || x.d - p.at <= 14 * DAY) && same(p.t, x.title); })[0];
      if (m) { D[x.id] = m.d + '|' + x.title.replace(/[|\r\n]/g, ' '); D['mx:' + x.id] = m.d; }
    });
    return L;
  };
  window.MANA_KEEP = function (x, S) { var v = S.edits.done['keep:' + x.id]; return !!v && today() - Date.parse(String(v).slice(0, 10) + 'T00:00:00') < 7 * DAY; };
  window.MANA_OLD = function (L, M) {
    var el = M.el, on = M.on, d = el('details', 'ffold tdold'), n = L.length; d.open = OLDOPEN; d.addEventListener('toggle', function () { OLDOPEN = d.open; });
    var t0 = today(), A = L.filter(function (x) { return t0 - x.d <= 7 * DAY; }), B = L.filter(function (x) { return t0 - x.d > 7 * DAY; }), box = el('div', '');
    var close = function (X) { X.forEach(function (x) { M.S.edits.done[x.id] = key() + '|' + x.title.replace(/[|\r\n]/g, ' '); }); M.save(); M.draw(); M.say(X.length === 1 ? 'Done: ' + X[0].title : X.length + ' items closed. Undo is in To do, Archive.'); };
    var part = function (name, X) { if (!X.length) return; var b = el('button', 'btn ghost s', 'All ' + X.length + ' are finished'), armed = 0;
      on(b, function () { if (!armed) { armed = 1; b.textContent = 'Tap again to close ' + X.length; setTimeout(function () { armed = 0; b.textContent = 'All ' + X.length + ' are finished'; }, 4000); return; } close(X); });
      box.append(el('div', 'tdh', el('b', '', name), X.length > 1 ? b : null));
      X.forEach(function (x) { box.append(el('div', 'ffr', on(el('button', 'fft', el('b', '', x.title), el('span', 'mu', x.d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' \u00b7 ' + x.who)), function () { M.sheetTodo(x); }), el('span', 'tdb', on(el('button', 'btn ghost s', 'Still open'), function () { M.S.edits.done['keep:' + x.id] = key(); M.save(); M.draw(); M.say('Moved up to Needs you now.'); }), on(el('button', 'btn s', 'Done'), function () { close([x]); })))); }); };
    part('Last 7 days', A); part('Older', B); d.append(el('summary', '', n + ' past ' + (n === 1 ? 'its' : 'their') + ' date: finished, or still open?'), box); return d;
  };
  window.MANA_OPT = (window.MANA_OPT || []).concat([
    { id: 'todo-list', re: /return out2\.sort\(function \(a, b\)/g, to: function (m) { return 'if (window.MANA_TODO) try { out2 = window.MANA_TODO(out2, S); } catch (e) { console.log(\'Mana todo\', e); } ' + m; } },
    { id: 'todo-old', re: /if \(R\.old\.length\) b\.append\(el\('details'/g, to: function (m) { return 'if (R.old.length && window.MANA_OLD) b.append(window.MANA_OLD(R.old, { el: el, on: on, S: S, save: save, draw: draw, say: say, sheetTodo: jobSheet })); else ' + m; } },
    { id: 'todo-keep', re: /if \(n < 0\) R\.old\.push\(x\);/g, to: function () { return 'if (n < 0) (window.MANA_KEEP && window.MANA_KEEP(x, S) ? R.now : R.old).push(x);'; } },
    { id: 'todo-late', re: /w = n === 0 \? 'Today' : n === 1/g, to: function () { return "w = n < 0 ? 'Late, was ' + x.d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : n === 0 ? 'Today' : n === 1"; } },
    { id: 'todo-money', re: /x\.area === 'Money' && !done\(x\.id\)/g, all: true, to: function (m) { return m + ' && !x.arch'; } }]);
  function reread(M) {
    if (!M.cloud || document.visibilityState !== 'visible' || Date.now() - last < 12e4) return; last = Date.now();
    var busy = function () { var a = document.activeElement, d = document.getElementById('dlg'); return (d && d.open) || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
    M.api('load', undefined, function (r) { try { var e = JSON.parse(r && r.edits || 'null'); if (e && e.done) M.S.edits.done = e.done; } catch (x) {}
      M.api('jobs', undefined, function (j) { if (!j || j.err) return; M.S.jobs = j; if (!busy() && /^(home|jobs|money)$/.test(M.view())) { var y = scrollY; M.draw(); scrollTo(0, y); } }, function () {}); }, function () {});
  }
  var CSS = '.tdh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 4px;min-height:44px}.tdb{display:flex;gap:6px;flex:none}.tdold .ffr{flex-wrap:wrap}.tdold .fft{flex:1 1 200px;min-width:0}@media(max-width:599px){.tdold .tdb{width:100%}.tdold .tdb .btn{flex:1}}';
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'todo', title: VER, init: function (M) {
    var s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    document.addEventListener('visibilitychange', function () { reread(M); }); addEventListener('focus', function () { reread(M); }); setInterval(function () { reread(M); }, 6e5); } });
  window.MANA_TODO.same = same;
})();
