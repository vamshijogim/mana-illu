/* Mana Illu add-on: Leaks and spam calls (Vamshi 12/30: "I just enter only the phone number and email ids"). The page itself is learn-hub/leaks.js.
   The list is kept in the family's own save next to projects and notes, so phone and laptop show the same. No address or number is in this file. */
(function () {
  'use strict';
  var M = null, VER = 'leaks-1.0 (2026-12-30)';
  function E() { return M.el.apply(null, arguments); }
  function item() { var L = window.MANA_LIFE; return L ? L.get().filter(function (x) { return x.k === 'lk'; })[0] || null : null; }
  function put(d) { var L = window.MANA_LIFE; if (L) L.put(L.get().filter(function (x) { return x.k !== 'lk'; }).concat({ id: 'leaks', k: 'lk', e: d.e, p: d.p, u: Date.now() })); }
  function view() { var d = E('div', 'lk-page'); if (window.LEAKS && window.MANA_LIFE) window.LEAKS.mount(d, { get: item, put: put }); else d.append(E('section', 'card pad', E('p', '', 'This page did not load. Check the internet and open Mana Illu again.'))); return [d]; }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'leaks', ver: VER, titles: { leaks: 'Leaks and spam' }, views: { leaks: view }, init: function (m) { M = m; if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['Leaks and spam calls: has my email leaked, stop spam calls, block list', 'Tools, tile Leaks and spam', 'leaks']); } });
})();
