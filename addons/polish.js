/* Mana Illu add-on: fixes and polish (2026-12-22, review Vamshi asked for: "find any bugs, test them properly and then fix it and improve").
   1. Gym text on Home and Health follows VamFit's day mix (same week table as MIX_WEEKS in vamfit/docs/index.html: change both together).
      Shaolin + Japanese practice is its own line in Today.
   2. Ideas for today: leaves out lines that only report a past status, shows dates as "Jan 4", and drops a wrong name on his own health lines.
   3. Says so when the morning job has not refreshed the to-do list or calendar.
   4. Layout: gaps between cards, buttons that stay inside their card, icons level with their text, a soft fade when the tab changes.
   5. Laptop: titles line up with the cards, short cards share the width, Show all never leaves a half-empty row. Phone: the date under the title stays on one line.
   No Apps Script deploy, no network calls, no personal data in this file. */
(function () {
  'use strict';
  var VER = 'polish-1.5 (2026-12-22)', DAY = 864e5, W1 = Date.UTC(2026, 9, 26), FROM = 10;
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
    // Home: horoscope is one short card; the whole guidance is one tap away (design review 12/22)
    { id: 'jy-short', re: /if \(jySeen\(\)\) \{ b\.append\(el\('p', 'jy1', 'Avoid: ' \+ R\.no\[0\] \+ '\. Rahu Kalam ' \+ jyR\(P\.rahu, pl\) \+ '\.'\)/g, to: function () { return "if (true) { b.append(el('p', 'jy1', el('b', '', 'Avoid: '), R.no[0] + '.'), el('p', 'jy1', el('b', '', 'Rahu Kalam: '), jyR(P.rahu, pl)), sl ? el('p', 'jy1', el('b', '', 'Good time: '), jyR(sl.t, pl)) : ''"; } },
    { id: 'tax-529', re: /("id":"t18"[^}]*?"when":"Jan 2027",)"s":"r","label":"Missing"/g, to: function (m, a) { return a + '"s":"a","label":"Wait or check"'; } }, // not late: expected Jan 2027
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
  var CSS = '.tile.app:not([href*="/vibha/"]):not([href*="/jeevika/"]):not(.dv-tile) .shr{display:none!important}:root:not([data-theme=dark]){--g:#15703a;--r:#b91c1c}#nowcard{margin-bottom:12px}.px-hide{display:none!important}h2.px-f{cursor:pointer;display:flex;align-items:center;min-height:48px;margin:4px 0!important}h2.px-f::after{content:"\u2303";margin-left:auto;color:var(--mu);font-size:18px}h2.px-shut::after{content:"\u203a";font-size:24px}h2.px-shut{border-bottom:1px solid var(--ln)}.jump .chip{min-height:44px!important}.px-tight{padding-block:10px!important}.px-tight .aghd .mu{display:none}.px-tight .aghd h2{font-size:17px;margin:0}.px-tight>.mu{margin:0}.shr{width:44px!important;height:44px!important;top:0!important;right:0!important;background:none!important;border:0!important}@media(max-width:899px){nav button[data-v=notes]{display:none!important}}.px-one{margin:0 0 12px}.px-one>summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:var(--mu);font-weight:600}.px-one>summary b{color:var(--fg,inherit);margin-right:6px}.jym .jy1{margin:4px 0}@media(max-width:599px){nav button{font-size:11px!important;white-space:nowrap;letter-spacing:-.02em}}' + '.btn:not([hidden]):not(.fft){display:inline-flex;align-items:center;justify-content:center;gap:6px}.btn svg.i{width:18px;height:18px}.btn.more{display:flex}' +
    'summary.btn::after{display:none!important}' +
    '.trow.cur .tm{color:#1f55c4}:root[data-theme=dark] .trow.cur .tm{color:#8db4ff}.trow .chip.on,.logbar .chip.on{background:#15703a!important;border-color:#15703a!important;color:#fff!important}.score .gdone{color:#15703a}:root[data-theme=dark] .score .gdone{color:#4ade80}.trow .arr{color:var(--ac)}.hero .chip.hb{color:#15703a}.top>*{min-width:0}@media(max-width:599px){.top{gap:7px}.top .ib{flex:none}.trow .ckb{min-width:44px;min-height:44px}}a.ttl,button.ttl,.ttl[role=button]{padding:10px 0;margin:-10px 0}.trow .tlink{display:inline-block;padding:10px 0;margin:-10px 5px -10px 0}.dx-on a,.mx-l a{display:inline-block;padding:11px 0}:root[data-theme=dark] dialog .chip.on,:root[data-theme=dark] dialog .chip[aria-pressed=true]{color:#00172e}' +
    '#main .card a.btn,#main .card .btn{max-width:100%}#main .card a.btn{white-space:normal;text-align:center}#main .card a.btn svg{flex:none}' +
    '#main>.card+.card,#main>.card+details,#main>details+.card,#main>.tiles+.card,#main>.tiles+details,.cols>div>.card+.card,.cols>div>.card+details,.cols>div>.tiles+.card,.cols>div>.tiles+details{margin-top:12px}' +
    '#main>.chips+.card,#main>.chips+details,#main>.chip+.card,#main>.btn+.card,#main>.mu+.chips,#main .btn+.list,#main .list+.card,#main .card+.list{margin-top:12px}' +
    '.vfc .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center}.vfc .chip{flex:none}' +
    '.chips{align-items:center}.chips>.btn{margin-top:0}.chips:has(>.btn){margin-top:10px}.two:has(>label){align-items:end}.bar.stack~.kv,.card .kv{max-width:560px}.kv .amt{margin-left:auto}' +
    '@media(max-width:599px){.top small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}' +
    '@media(min-width:900px){.top{padding-left:24px!important;padding-right:24px!important}.kv.k6{max-width:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:8px 56px}.list.w>.card{height:100%;margin:0}.list.w{align-items:stretch!important}.addrow{grid-template-columns:repeat(auto-fit,minmax(160px,240px))}#main .mu{max-width:110ch}}' +
    '@media(min-width:1280px){.top{padding-left:32px!important;padding-right:32px!important}.tiles.apps,.tiles.apps.apptop{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))!important}.tiles:not(.apps){grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}}' +
    '.cols>div>.chips+.card{margin-top:12px}.px-old{background:var(--ab);color:var(--a);border-radius:14px;padding:12px 14px;margin:0 0 12px;display:grid;gap:2px;font-size:14px;line-height:1.4}' +
    '@media(prefers-reduced-motion:no-preference){.btn,.chip,.ib,.tile,nav button{transition:transform .16s ease}.btn:active,.chip:active,.ib:active,.tile:active,nav button:active{transform:scale(.96)}' +
    '#main.px-in>*{animation:pxin .32s cubic-bezier(.2,.7,.3,1) both}#main.px-in>*:nth-child(2){animation-delay:.03s}#main.px-in>*:nth-child(3){animation-delay:.06s}#main.px-in>*:nth-child(n+4){animation-delay:.09s}@keyframes pxin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}';
  // Phone: on the long pages every section after the first is one line; tap its title or the button at the top to open it
  var KEEP = { tools: /^Use now/, health: /^(Blood pressure|Labs to watch)/ }, OPEN = {};
  function body(h) { var L = [], n = h.nextElementSibling; while (n && n.tagName !== 'H2' && !(n.classList.contains('hrow') && n.querySelector('h2'))) { L.push(n); n = n.nextElementSibling; } return L; }
  function setFold(h, k, open) { OPEN[k] = open; h.classList.toggle('px-shut', !open); h.setAttribute('aria-expanded', open); body(h).forEach(function (x) { x.classList.toggle('px-hide', !open); }); }
  function folds(M, main) {
    var v = M.view(), keep = KEEP[v], ia = v === 'tools' && main.querySelector(':scope>.ia'), nx = ia && !ia.dataset.px && Array.prototype.filter.call(main.children, function (x) { return x.tagName === 'H2' && /^Ideas and news/.test(x.textContent); })[0];
    if (nx) { ia.dataset.px = 1; main.insertBefore(ia, nx); } // tools you can use come before the count of built ideas
    if (innerWidth >= 900 || !keep) return;
    Array.prototype.forEach.call(main.children, function (h) {
      if (h.tagName !== 'H2' || h.classList.contains('px-f')) return; var t = h.textContent.replace(/[\s·]*\(?\d+\)?$/, '').trim(), k = v + '|' + t; if (keep.test(t) || !body(h).length) return;
      h.classList.add('px-f'); h.setAttribute('role', 'button'); h.tabIndex = 0; setFold(h, k, !!OPEN[k]);
      var f = function () { setFold(h, k, h.classList.contains('px-shut')); }; h.addEventListener('click', f); h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
  }
  document.addEventListener('click', function (e) { // a button at the top opens the section it goes to
    var b = e.target.closest && e.target.closest('.jump .chip'), m = document.getElementById('main'); if (!b || !m) return;
    var h = Array.prototype.filter.call(m.querySelectorAll('h2.px-shut'), function (x) { return x.textContent.indexOf(b.textContent) === 0; })[0]; if (h) h.click(); }, true);
  function layout(M, main) { // after every redraw
    folds(M, main);
    var W = innerWidth, sm = document.getElementById('day');
    if (sm) { var t = sm.textContent, full = sm.dataset.full || (sm.dataset.full = t), want = W < 600 && M.view() !== 'home' ? full.replace(/^Hi [^,]+, /, '') : W < 480 ? full.replace(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)[a-z]*day, ([A-Z][a-z]{2})[a-z]*/, '$1, $2') : full; if (t !== want) sm.textContent = want; }
    Array.prototype.forEach.call(main.querySelectorAll('.kv'), function (k) { if (k.children.length >= 6 && !k.classList.contains('k6')) k.classList.add('k6'); });
    if (W < 900) return;
    Array.prototype.forEach.call(main.querySelectorAll('.list.w'), function (L) { // fill the last row before the Show all button
      var c = Array.prototype.slice.call(L.children), n = c.filter(function (x) { return !x.hidden; }).length, b = L.nextElementSibling; if (n === c.length || !n || !b || !/^Show all/.test(b.textContent)) return;
      var cols = getComputedStyle(L).gridTemplateColumns.split(' ').length, to = Math.ceil(n / cols) * cols; if (to === n) return;
      c.slice(0, to).forEach(function (x) { x.hidden = false; }); if (to >= c.length) b.remove(); });
  }
  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({ id: 'polish', ver: VER, views: {}, init: function (M) {
    if (!window.PX_SHR) { window.PX_SHR = 1; document.addEventListener('click', function (e) { // a girl's own link: say what it really does
      if (!e.target.closest || !e.target.closest('.shr') || e.target.closest('.dv-tile')) return; setTimeout(function () { var m = document.querySelector('#dlg p.mu'); if (m) m.textContent = 'Only for her own phone or laptop. A new device shows a lock page until you approve it in Tools, Approve a device. The address shows your GitHub name, so do not send it to anyone else.';
        var i = document.querySelector('#dlg input'), o = document.querySelector('#dlg .chips .btn'); if (!i || !o) return; i.value = i.value.split('#')[0]; // the old private link is retired: only the plain address
        var b = o.cloneNode(true); o.replaceWith(b); b.addEventListener('click', function () { i.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (navigator.clipboard) navigator.clipboard.writeText(i.value).catch(function () {}); b.textContent = ok ? 'Copied' : 'Select and copy'; }); }, 0); }, true); }
    if (!document.getElementById('px-css')) { var s = document.createElement('style'); s.id = 'px-css'; s.textContent = CSS; document.head.appendChild(s); }
    var home = M.V.home;
    if (home) M.V.home = function () {
      try { M.S.agent = tidy(M.S.agent); } catch (e) { console.log('Mana polish', e); }
      var r = home.apply(this, arguments);
      try { var o = stale(M); if (o) { r = Array.isArray(r) ? r.slice() : [r]; r.unshift(o); } } catch (e) { console.log('Mana polish', e); }
      try { // what to do first: next up, needs you now, apps, then the horoscope
        r = Array.isArray(r) ? r.slice() : [r]; var top = [];
        ['px-old', '#nowcard', 'ff', 'apptop', 'cols', 'jym'].forEach(function (k) { var i = r.findIndex(function (x) { return x && x.nodeType === 1 && (k[0] === '#' ? x.id === k.slice(1) : x.classList.contains(k)); }); if (i >= 0) top.push(r.splice(i, 1)[0]); });
        r = top.concat(r);
        r.forEach(function (x) { // Today: now and the next 3, the rest one tap away
          var T = x && x.nodeType === 1 && x.querySelector('.today'); if (!T || T.dataset.px) return; T.dataset.px = 1;
          var A = Array.prototype.filter.call(T.querySelectorAll('.trow'), function (y) { return !/^Logged/.test(y.textContent); }), P0 = A.reduce(function (n, y, j) { return y.classList.contains('past') ? j + 1 : n; }, 0), c = A.findIndex(function (y) { return y.classList.contains('cur'); }), i = Math.min(c >= 0 ? c : P0, A.length);
          var ob = Array.prototype.filter.call(T.querySelectorAll('button'), function (y) { return /^Show earlier today/.test(y.textContent); })[0]; if (ob) ob.remove();
          var E = A.slice(0, i), L = A.slice(i + 4), ms = E.filter(function (y) { return y.querySelector('.tks') && !/\b(did|skp)\b/.test(y.className); }).length;
          var fold = function (G, t) { G.forEach(function (y) { y.hidden = true; }); G[0].before(M.on(M.el('button', 'btn ghost', t), function () { G.forEach(function (y) { y.hidden = false; }); this.remove(); })); };
          if (E.length) fold(E, ms ? ms + ' not marked earlier. Show' : 'Show earlier today (' + E.length + ')');
          if (L.length > 1) fold(L, 'Show the rest of today (' + L.length + ')'); });
        r.forEach(function (x) { if (x && x.nodeType === 1 && x.classList.contains('ff') && !x.querySelector('.ffr')) x.classList.add('px-tight'); });
        r = r.map(function (x) { // an empty Ideas card is one line; the question box is one tap away
          if (!x || x.nodeType !== 1 || !x.classList.contains('agent') || x.classList.contains('kids') || x.querySelector('.agc,.agwait') || !/Nothing to suggest/.test(x.textContent)) return x;
          var d = M.el('details', 'px-one', M.el('summary', '', M.el('b', '', 'Ideas'), 'nothing new today. Ask anything ›')); d.append(x); return d; });
      } catch (e) { console.log('Mana polish', e); }
      return r;
    };
    // Log with an empty box: say what is missing
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.logbar .lrow .btn'); if (!b) return; var i = b.parentNode.querySelector('input'), p = b.parentNode.nextElementSibling; if (!i || i.value.trim()) return;
      if (!p || !p.classList.contains('px-say')) { p = M.el('p', 'mu px-say', 'Type what you did first.'); p.setAttribute('role', 'status'); b.parentNode.after(p); } i.focus(); }, true);
    var main = M.q('main'), last = '', tm = 0; if (!main) return;
    var lay = function () { document.querySelectorAll('a[target=_blank][href*="//vamshijogim.github.io/"]').forEach(function (x) { if (!/\.(pdf|ics)$/.test(x.pathname)) x.target = '_top'; }); /* our own pages stay in this window */ try { layout(M, main); } catch (e) { console.log('Mana polish', e); } }; lay(); addEventListener('resize', lay);
    new MutationObserver(function () { lay(); var v = M.view(); if (v === last) return; last = v; main.classList.add('px-in'); clearTimeout(tm); tm = setTimeout(function () { main.classList.remove('px-in'); }, 600); }).observe(main, { childList: true });
  } });
})();
