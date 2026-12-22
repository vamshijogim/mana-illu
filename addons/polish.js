/* Mana Illu add-on: fixes and polish (2026-12-22, review Vamshi asked for: "find any bugs, test them properly and then fix it and improve").
   1. Gym text on Home and Health follows VamFit's day mix (same week table as MIX_WEEKS in vamfit/docs/index.html: change both together).
      Shaolin + Japanese practice is its own line in Today.
   2. Ideas for today: leaves out lines that only report a past status, shows dates as "Jan 4", and drops a wrong name on his own health lines.
   3. Says so when the morning job has not refreshed the to-do list or calendar.
   4. Layout: gaps between cards, buttons that stay inside their card, icons level with their text, a soft fade when the tab changes.
   No Apps Script deploy, no network calls, no personal data in this file. */
(function () {
  'use strict';
  var VER = 'polish-1.0 (2026-12-22)', DAY = 864e5, W1 = Date.UTC(2026, 9, 26), FROM = 10;
  // ---- 1. gym text ----
  var N = { A: 'Upper A', B: 'Lower A', C: 'Upper B', D: 'Lower B', E: 'Push + glutes', F: 'Back + quads', G: 'Back + legs', H: 'Chest + hamstrings', I: 'Legs: hamstrings + glutes', J: 'Push + arms', K: 'Legs: quads + calves', L: 'Pull + arms' };
  var WEEKS = ['EFGH', 'IJKL', 'ABCD', 'DCBA'];
  function gymText(t) { // t = UTC midnight of the date; '' at weekends, null before the mix starts
    var d = (new Date(t).getUTCDay() + 6) % 7, w = Math.floor((t - d * DAY - W1) / (7 * DAY)) + 1, n = w - FROM;
    if (d > 4) return ''; if (n < 0) return null; if (d === 2) return 'Athletic: agility + circuit + wall squat';
    var W = WEEKS[n % 4]; if (Math.floor(n / 4) % 2) W = W.slice(2) + W.slice(0, 2);
    return N[W[d < 2 ? d : d - 1]] + ' + abs + ' + (d === 0 ? 'wall squat' : 'cardio');
  }
  function away(t) { // travel dates he typed into VamFit in this browser (never stored here)
    try { var p = JSON.parse(localStorage.getItem('bodyPlan') || 'null'), k = new Date(t).toISOString().slice(0, 10).replace(/-/g, ''); return !!p && (p.away || []).some(function (a) { return a && k >= a.f && k <= a.to; }); } catch (e) { return false; }
  }
  window.MANA_GYM = function (old) {
    var out = old.slice();
    [1, 2, 3, 4, 5].forEach(function (w) {
      Object.defineProperty(out, w, { get: function () {
        var n = new Date(), t = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()), d = n.getDay(); if (d === 0) { t += DAY; d = 1; } // Sunday looks at the coming week
        var x = t + (w - d) * DAY, g = gymText(x); return away(x) ? 'Travel day: 20-minute room workout + walk' : g == null ? old[w] : g; } });
    });
    return out;
  };
  window.MANA_GYM.text = gymText;
  window.MANA_OPT = (window.MANA_OPT || []).concat([{ id: 'tax-india', re: /(Wise transfers to India) \([^)"]*\)/g, to: function (m, l) { return l; } }, // one amount only, in Money
    { id: 'gym', re: /var GYM = (\['', '[^\]]*\]);/g, to: function (m, l) { return 'var GYM = window.MANA_GYM ? window.MANA_GYM(' + l + ') : ' + l + ';'; } },
    // Shaolin + Japanese practice as its own line in Today (time can be changed in Edit my routine; a tick counts as a day with movement)
    { id: 'practice-key', re: /\['ganji', 'Ragi ganji', 340\]/g, to: function () { return "['practice', 'Shaolin + Japanese practice', 305], ['ganji', 'Saunf water', 340]"; } },
    // VamFit: only saunf water until breakfast, so the old ragi ganji line is corrected here too
    { id: 'practice-row', re: /add\('ganji', 340, 'Ragi ganji \+ saunf water', ''/g, to: function () { return "add('practice', w === 1 || w === 3 || w === 5 ? 305 : 335, 'Shaolin + Japanese practice', (w === 0 || w === 6 ? 20 : 15) + ' minutes at home, matched to today\\'s gym', w === 0 || w === 6 ? 20 : 15, VF, 'move'); add('ganji', 340, 'Saunf water only', 'Fasting until breakfast'"; } },
    { id: 'practice-moved', re: /k === 'gym' \|\| k === 'walk' \|\| k === 'yoga' \|\|/g, to: function (m) { return m + " k === 'practice' ||"; } }]);

  // ---- 2. ideas ----
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nice(s) { var y = new Date().getFullYear(); return String(s || '').replace(/\b(20\d\d)-(\d\d)-(\d\d)\b/g, function (m, a, b, c) { return +b >= 1 && +b <= 12 ? MO[b - 1] + ' ' + (+c) + (+a > y + 1 ? ', ' + a : '') : m; }); }
  // A line that only says how things stood on a day is not a task. Anything else that is overdue still shows.
  function status(c) { return c.kind === 'suggest' && c.state === 'new' && /\b(as of \d|cutoff\b.*\bpassed\b|no \w+ before \d)/i.test(c.t) && (/^Overdue since/.test(c.why) || /\bpassed\b/i.test(c.t)); }
  function tidy(A) {
    if (!A || !A.cards || A.px) return A;
    var B = {}; Object.keys(A).forEach(function (k) { B[k] = A[k]; }); B.px = 1;
    B.cards = A.cards.filter(function (c) { return c && !status(c); }).map(function (c) {
      var o = {}; Object.keys(c).forEach(function (k) { o[k] = c[k]; });
      if (/\/ HEALTH$/.test(o.src || '')) o.t = String(o.t).replace(/^Vibha: (?!.*\bVibha\b)/, '');
      ['t', 'why', 'does'].forEach(function (k) { if (o[k]) o[k] = nice(o[k]); }); return o; });
    return B;
  }

  // ---- 3. old data notice ----
  function dayOf(x) { var m = /updated (20\d\d)-(\d\d)-(\d\d)/.exec(x && x.text || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function stale(M) {
    var J = M.S.jobs; if (!J || J.err) return null; var n = new Date(); n.setHours(0, 0, 0, 0);
    var L = [['To-do list', dayOf(J.todo), 2], ['Calendar', dayOf(J.cal), 3]].filter(function (x) { return x[1] && Math.round((n - x[1]) / DAY) >= x[2]; });
    if (!L.length) return null;
    return M.el('div', 'px-old', M.el('b', '', 'Some information here may be old'), M.el('span', '', L.map(function (x) { return x[0] + ': last updated ' + MO[x[1].getMonth()] + ' ' + x[1].getDate(); }).join(' \u00b7 ') + '. The morning run has not refreshed it since.'));
  }

  // ---- 4. layout ----
  var CSS = '.btn:not([hidden]):not(.fft){display:inline-flex;align-items:center;justify-content:center;gap:6px}.btn svg.i{width:18px;height:18px}.btn.more{display:flex}' +
    'summary.btn::after{display:none!important}' +
    '#main .card a.btn,#main .card .btn{max-width:100%}#main .card a.btn{white-space:normal;text-align:center}#main .card a.btn svg{flex:none}' +
    '#main>.card+.card,#main>.card+details,#main>details+.card,#main>.tiles+.card,#main>.tiles+details,.cols>div>.card+.card,.cols>div>.card+details,.cols>div>.tiles+.card,.cols>div>.tiles+details{margin-top:12px}' +
    '#main>.chips+.card,#main>.chips+details,#main>.chip+.card,#main>.btn+.card,#main>.mu+.chips,#main .btn+.list,#main .list+.card,#main .card+.list{margin-top:12px}' +
    '.vfc .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center}.vfc .chip{flex:none}' +
    '.cols>div>.chips+.card{margin-top:12px}.px-old{background:var(--ab);color:var(--a);border-radius:14px;padding:12px 14px;margin:0 0 12px;display:grid;gap:2px;font-size:14px;line-height:1.4}' +
    '@media(prefers-reduced-motion:no-preference){.btn,.chip,.ib,.tile,nav button{transition:transform .16s ease,background-color .16s ease}.btn:active,.chip:active,.ib:active,.tile:active,nav button:active{transform:scale(.96)}' +
    '#main.px-in>*{animation:pxin .32s cubic-bezier(.2,.7,.3,1) both}#main.px-in>*:nth-child(2){animation-delay:.03s}#main.px-in>*:nth-child(3){animation-delay:.06s}#main.px-in>*:nth-child(n+4){animation-delay:.09s}@keyframes pxin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}';
  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({ id: 'polish', ver: VER, views: {}, init: function (M) {
    if (!document.getElementById('px-css')) { var s = document.createElement('style'); s.id = 'px-css'; s.textContent = CSS; document.head.appendChild(s); }
    var home = M.V.home;
    if (home) M.V.home = function () {
      try { M.S.agent = tidy(M.S.agent); } catch (e) { console.log('Mana polish', e); }
      var r = home.apply(this, arguments);
      try { var o = stale(M); if (o) { r = Array.isArray(r) ? r.slice() : [r]; r.unshift(o); } } catch (e) { console.log('Mana polish', e); }
      return r;
    };
    var main = M.q('#main'), last = '', tm = 0; if (!main) return;
    new MutationObserver(function () { var v = M.view(); if (v === last) return; last = v; main.classList.add('px-in'); clearTimeout(tm); tm = setTimeout(function () { main.classList.remove('px-in'); }, 600); }).observe(main, { childList: true });
  } });
})();
