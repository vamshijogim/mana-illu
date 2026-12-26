/* Mana Illu add-on: three things from the ideas Vamshi selected on 12/25.
   1. Plan and decide (learn-hub/life.js): kept the same on phone and laptop, like the notes. A local copy (mana.life.v1) and the family's own save (S.edits.life); the newest change of each item wins.
   2. Big screen: the clock, what is next, today's food and reminders in large letters, for a TV browser, a tablet or the laptop. Read only. The screen stays on where the browser allows it.
   3. Hide amounts: one tap covers money and health numbers on this device, for when somebody looks over the shoulder. It only covers what is on the screen; nothing is changed or deleted.
   No AI, nothing personal in this file. */
(function () {
  'use strict';
  var KEY = 'mana.life.v1', M, E0, LF = null, busy = false, again = false, tm = 0, HID = 'mana.hide';
  function arr(v) { return Array.isArray(v) ? v : []; }
  function local() { try { return arr(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return []; } }
  function ready() { return M.S.edits && (M.S.edits !== E0 || !M.cloud); }
  function get() { return LIFE.merge(local(), M.S.edits && M.S.edits.life); }
  function put(L) { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} if (M.S.edits) M.S.edits.life = L; clearTimeout(tm); tm = setTimeout(go, 900); }
  function go() {
    if (!ready()) { clearTimeout(tm); tm = setTimeout(go, 1000); return; } if (busy) { again = true; return; } busy = true;
    var S = M.S, end = function (far) { busy = false; far = arr(far); var L = LIFE.merge(get(), far), t = JSON.stringify(L), ch = t !== JSON.stringify(local()); S.edits.life = L; try { localStorage.setItem(KEY, t); } catch (e) {}
      if (t !== JSON.stringify(LIFE.merge(far, []))) M.save(); if (ch && LF && !LF.busy()) LF.paint(); if (again) { again = false; go(); } };
    if (!M.cloud) return end(S.edits.life);
    M.api('load', undefined, function (r) { var far = {}; try { far = JSON.parse(r && r.edits || '{}') || {}; } catch (e) {} if (!far.done && !far.add) { busy = false; return; } end(far.life); }, function () { busy = false; }); }
  function E() { return M.el.apply(null, arguments); }
  function B(t, f, c) { var b = E('button', c || 'btn', t); b.type = 'button'; return M.on(b, f); }
  function view() { var c = E('section', 'card pad'); LF = LIFE.mount(c, { app: 'home', get: get, put: put }); return [c]; }

  // ---- big screen ----
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function clock(m) { var h = Math.floor(m / 60) % 24; return (h % 12 || 12) + ':' + pad(m % 60) + (h < 12 ? ' AM' : ' PM'); }
  function food(k) { try { var j = JSON.parse(localStorage.getItem('fd.days') || '{}'); return arr(j[k]); } catch (e) { return []; } }
  function board() {
    if (document.getElementById('bigb')) return; var d = document.createElement('dialog'), lock = null, iv = 0, asked = false, back = document.activeElement; d.id = 'bigb'; d.setAttribute('aria-label', 'Big screen');
    function draw() { var n = new Date(), mi = n.getHours() * 60 + n.getMinutes(), k = iso(n), P = window.MANA_DAY ? window.MANA_DAY(n).list.slice().sort(function (a, b) { return a.m - b.m; }) : [], now = P.filter(function (x) { return x.m <= mi && mi < (x.e || x.m + 20); })[0], next = P.filter(function (x) { return x.m > mi; }).slice(0, 5), F = food(k), N = [];
      try { N = arr(JSON.parse(localStorage.getItem('mana.notes.v1') || '[]')).filter(function (x) { return x && !x.x && !x.done && x.d && x.d <= k; }).sort(function (a, b) { return (a.h || '') < (b.h || '') ? -1 : 1; }).slice(0, 6); } catch (e) {}
      if (!F.length && !asked && navigator.onLine) { asked = true; var f = document.createElement('iframe'); f.src = '/mana-illu/food/'; f.title = 'Food plan'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:absolute;width:400px;height:10px;left:-9999px;border:0'; d.append(f); setTimeout(function () { f.remove(); draw(); }, 6000); }
      function col(t, L, none) { return E('section', '', E('h2', '', t), L.length ? E('div', '', L) : E('p', 'bb-n', none)); }
      var w = E('div', 'bb'); w.append(E('header', '', E('div', 'bb-t', n.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })), E('div', 'bb-d', n.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }))));
      if (now) w.append(E('p', 'bb-w', 'Now: ' + now.t)); w.append(E('div', 'bb-g', col('Next', next.map(function (x) { return E('div', 'bb-r', E('b', '', clock(x.m)), E('span', '', x.t)); }), 'Nothing more today. Good night.'), col('Food today', F.map(function (x) { return E('div', 'bb-r', E('b', '', x[0]), E('span', '', x[1])); }), asked ? 'Loading the food plan\u2026' : 'Open Food once on this device.'), N.length ? col('Do not forget', N.map(function (x) { return E('div', 'bb-r', E('span', '', x.t + (x.d < k ? ' (from ' + new Date(x.d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ')' : ''))); })) : null));
      var o = d.querySelector('.bb'); if (o) o.replaceWith(w); else d.prepend(w); }
    var full = B('Full screen', function () { if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(function () {}); }, 'bb-b'), x = B('Close', function () { d.close(); }, 'bb-b'), bar = E('div', 'bb-a'); if (d.requestFullscreen) bar.append(full); bar.append(x); d.append(bar);
    function awake() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(function (l) { if (d.open) lock = l; else l.release(); }, function () {}); }
    d.addEventListener('close', function () { clearInterval(iv); document.removeEventListener('visibilitychange', awake); if (lock) lock.release().catch(function () {}); d.remove(); if (back && back.isConnected) back.focus(); }); document.body.append(d); draw(); iv = setInterval(draw, 15000); document.addEventListener('visibilitychange', awake); d.showModal(); awake(); }
  window.MANA_BOARD = board;

  // ---- hide amounts ----
  var ON = false, OB = null, WHERE = { home: 1, money: 1, tax: 1, health: 1, jobs: 1, coming: 1 }, DOT = '\u2022\u2022\u2022';
  function cover(t, v) { t = t.replace(/(-?[$\u20b9]\s?)\d[\d,]*(?:\.\d+)?(\s?(?:K|M|lakh)\b)?/g, '$1' + DOT).replace(/\b\d{2,3}\s?\/\s?\d{2,3}\b(?!\s?\/)/g, function (m) { var a = m.split('/').map(Number); return a[0] > 31 && a[1] > 31 && a[0] > a[1] ? DOT + '/' + DOT : m; });
    if (v === 'health') t = t.replace(/\b\d+(?:\.\d+)?(?=\s?(?:%|mg\/dL|mg|g\/dL|ng\/mL|pg\/mL|mmol\/L|U\/L|IU|lb|lbs|kg|bpm|in\b))/g, DOT).replace(/^\s*\d+(?:\.\d+)?\s*$/, DOT); return t; }
  function mask() { var m = document.getElementById('main'), v = M.view(); if (!ON || !m || !WHERE[v]) return; var w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (n.parentNode.closest && n.parentNode.closest('textarea,script,style,.lf,.nt')) continue; var t = cover(n.data, v); if (t !== n.data) n.data = t; } }
  function set(on, draw) { ON = on; try { if (on) localStorage.setItem(HID, '1'); else localStorage.removeItem(HID); } catch (e) {} document.documentElement.classList.toggle('mhide', on); var b = document.getElementById('hidb'); if (b) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Show amounts' : 'Hide amounts'); b.title = on ? 'Show amounts' : 'Hide amounts'; b.classList.toggle('on', on); }
    if (OB) { OB.disconnect(); OB = null; } if (on) { OB = new MutationObserver(function () { OB.disconnect(); mask(); see(); }); mask(); see(); } if (draw) M.draw(); }
  function see() { OB.observe(document.getElementById('main'), { childList: true, subtree: true, characterData: true }); }

  function tile(ic, t, w, f) { var b = E('button', 'tile app lf-tile'); b.type = 'button'; b.append(E('span', 'ic p', M.ico(ic)), E('b', '', t), E('span', '', w)); return M.on(b, f); }
  var CSS = '.lf-tile{font:inherit;color:inherit;text-align:left;cursor:pointer;border:0}#hidb.on{background:#0a5fc2!important;color:#fff!important}#hidb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.mhide #main input[inputmode=decimal]{-webkit-text-security:disc}' +
    '#bigb{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0;background:#0b0f17;color:#fff;overflow:auto}#bigb::backdrop{background:#0b0f17}.bb{padding:clamp(18px,4vw,64px);padding-bottom:110px;font-size:clamp(20px,2.2vw,40px);line-height:1.35}.bb header{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 32px}.bb-t{font-size:clamp(68px,13vw,240px);font-weight:700;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.bb-d{font-size:clamp(24px,3.2vw,60px);font-weight:600}.bb-w{margin:18px 0 0;font-size:clamp(24px,3vw,56px);font-weight:700;color:#ffd479}.bb-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:28px clamp(28px,4vw,72px);margin-top:clamp(20px,3vw,48px)}.bb h2{font-size:1em;margin:0 0 8px;color:#a9c8ff;font-weight:700}.bb-r{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 .7em;padding:.35em 0;border-top:1px solid #334}.bb-r b{min-width:4.8em;font-variant-numeric:tabular-nums}.bb-r span:only-child{grid-column:1/-1}.bb-n{margin:0;opacity:.85}.bb-a{position:fixed;right:18px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;gap:10px}.bb-b{font:600 17px/1 system-ui,sans-serif;min-height:48px;padding:0 20px;border-radius:99px;border:1px solid #56607a;background:#1b2436;color:#fff;cursor:pointer}';
  // today's plan (times and titles) is worked out inside the page; the big screen reads the same list
  window.MANA_OPT = (window.MANA_OPT || []).concat([{ id: 'day-plan', re: /function todayCard\(\) \{/g, to: function (m) { return 'window.MANA_DAY = dayPlan; ' + m; } }]);
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'life', ver: 'life-1.0 (2026-12-26)', titles: { life: 'Decide' }, views: { life: view }, open: function (v) { if (v !== 'board') return false; board(); return true; }, init: function (m) {
    M = m; E0 = M.S.edits; if (M.P) { M.P.plan = 'M12 4v16M7 20h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z'; M.P.tv = 'M3 5h18v12H3zM8 21h8M12 17v4'; } var s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    var t = document.getElementById('thm'); if (t) { var h = document.createElement('button'); h.id = 'hidb'; h.type = 'button'; h.className = 'ib'; h.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/></svg>'; h.addEventListener('click', function () { set(!ON, true); M.say(ON ? 'Money and health numbers are covered on this device. Tap the eye to show them.' : ''); }); t.before(h); }
    var on = false; try { on = localStorage.getItem(HID) === '1'; } catch (e) {} set(on, false);
    if (window.LIFE) { var o = M.V.home; if (typeof o === 'function') M.V.home = function () { var r = o.apply(this, arguments); try { var ap = r.filter(function (x) { return x && x.classList && x.classList.contains('apptop'); })[0], L = [tile('plan', 'Plan and decide', 'advisors, projects, wins, skills', function () { M.go('life'); }), tile('tv', 'Big screen', 'clock, next, food on a TV', board)]; if (ap) ap.append(L[0], L[1]); } catch (e) { console.log('Mana life', e); } return r; };
      var n = 0, iv = setInterval(function () { if (ready()) { clearInterval(iv); go(); } else if (++n > 240) clearInterval(iv); }, 300); document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); }); }
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['Plan and decide: advisors that argue and vote, projects, wins, skills check', 'Home, tile Plan and decide', 'life'], ['Hide amounts: cover money and health numbers', 'The eye button, at the top', 'money']); } });
})();
