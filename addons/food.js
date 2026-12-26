/* Mana Illu add-on: Food plan (Duet optimize, 2026-12-21).
   Opens the food page of this site (food/index.html) inside Mana Illu: breakfast and lunch from VamFit,
   supper from the restaurant dish library, a Change button on every meal. Meals are picked by date in the browser,
   with fixed rules: no Claude, no server, no timer. Changes are kept in this browser and in his own Mana Illu data, so every device shows the same menu.
   Wide screens: a Food tab in the top bar. Phones: Food in the bottom bar, and a row on Home. */
(function () {
  'use strict';
  var VER = 'food-2.1 (2026-12-26)';
  var PAGE = 'food/';
  var M = null, F = null;
  function wide() { try { return matchMedia('(min-width: 600px)').matches; } catch (e) { return innerWidth >= 600; } }
  function E(t, c, k) { return M.el.apply(null, arguments); }
  function frame() {
    if (!F) {
      F = document.createElement('iframe'); F.id = 'mxfood'; F.title = 'Food plan'; F.src = PAGE + '?t=' + Date.now(); /* always the newest page, never a stored one */
      F.style.cssText = 'border:0;width:100%;height:1400px;display:block;background:transparent'; F.scrolling = 'no';
    }
    return F;
  }
  function foodView() {
    var bar = E('div', 'snbar', E('span', 'mu', 'What to cook, how to make it and what to buy. Send any of it to the family.'),
      M.out(new URL(PAGE, location.href).href, 'Open full screen', 'chip', 'share'));
    return [bar, frame()]; // the food page sets its own height, so there is one scrollbar
  }
  function healthCard() {
    return E('div', 'card pad mxfoodcard', E('b', '', 'Food plan'),
      E('div', 'mu', 'What to cook today, how to make it and what to buy this week.'),
      E('div', 'chips', M.on(E('button', 'btn', 'Open food plan'), function () { M.go('food'); })));
  }

  // Home's day list: the dish that was chosen or made final for that day, instead of a general line
  window.MANA_DISH = function (d, slot, old) {
    try { var c = JSON.parse(localStorage.getItem('mp.ch.' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + slot) || 'null'), n = c && (c.own || c.n);
      var h = JSON.parse(localStorage.getItem('vfHelp') || 'null'), ad = h && Array.isArray(h.add) && h.add.filter(function (a) { return a && a[0] === (slot === 's' ? 'd' : slot) && /^[\d½¼¾]|^(ginger|lemon)/i.test(a[1]); })[0], more = ad ? '. 🌿 Add ' + String(ad[1]).slice(0, 80) : '';
      return typeof n === 'string' && n ? n.slice(0, 80) + more + (slot === 's' ? '. Kitchen closed after' : '') : slot === 's' && more ? old.replace(/(\. Kitchen closed after)?$/, more + '$1') : old + more; } catch (e) { return old; }
  };
  window.MANA_OPT = (window.MANA_OPT || []).concat([
    { id: 'food-b', re: /'Breakfast', 'Today\\'s dish is in VamFit'/g, to: function () { return "'Breakfast', window.MANA_DISH(d, 'b', 'See the Food plan')"; } },
    { id: 'food-l', re: /'Lunch', 'Today\\'s dish is in VamFit'/g, to: function () { return "'Lunch', window.MANA_DISH(d, 'l', 'See the Food plan')"; } },
    { id: 'food-s', re: /'Early dinner', din \+ '\. Kitchen closed after'/g, to: function () { return "'Early dinner', window.MANA_DISH(d, 's', din + '. Kitchen closed after')"; } }]);

  function hairLine(E) { // the extra foods picked under What should I do?, so they are seen without opening anything
    try { var h = JSON.parse(localStorage.getItem('vfHelp') || 'null'), L = h && h.w && Array.isArray(h.add) ? h.add.filter(function (a) { return /^[\d½¼¾]|^(ginger|lemon)/i.test(a[1]); }) : []; if (!L.length) return null;
      var n = { b: 'Breakfast', l: 'Lunch', d: 'Dinner' }, s = E('small', '', '🌿 For ' + h.w + '. ' + L.map(function (a) { return n[a[0]] + ': add ' + a[1]; }).join('. ') + '.'); s.style.cssText = 'display:block;margin-top:6px;white-space:normal'; return s; } catch (e) { return null; } }
  function homeRow() {
    var b = E('button', 'card pad im-card', E('i', '', M.ico('food')), E('span', '', E('b', '', 'Food plan'), E('small', '', 'What to cook, and send the week to the family'), hairLine(E)));
    b.type = 'button'; b.style.order = '-1'; return M.on(b, function () { M.go('food'); });
  }

  // The menu follows him: changes and final weeks (mp.ch.*, mp.fin.*) are kept in his own Mana Illu data (S.edits.food), newest change wins, last 14 days and later only.
  function sync(M) {
    var S = M.S, E0 = S.edits, busy = false, tm = 0, LOG = 'mp.sync';
    function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function obj(t) { try { var v = JSON.parse(t || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
    function ok(k) { if (k === 'vfHelp' || k === 'mp.hide' || k === 'mp.sea') return true; var m = /^mp\.(?:ch|fin)\.(\d{4}-\d\d-\d\d)[bls]?$/.exec(k); return m && Date.parse(m[1]) > Date.now() - 14 * 864e5; }
    function ready() { return S.edits && S.edits !== E0 && typeof S.edits === 'object'; } // never save before his real data has loaded
    function mine() { // what this device holds, with the time each thing last changed here
      var L = obj(ls(LOG)), now = Date.now(), k, i;
      try { for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (ok(k) && (!L[k] || L[k].v !== ls(k))) L[k] = { v: ls(k), at: now }; } } catch (e) {}
      for (k in L) { if (!ok(k)) delete L[k]; else if (L[k].v !== null && ls(k) === null) L[k] = { v: null, at: now }; }
      return L;
    }
    function join(far) { // returns true when this device has something newer
      var L = mine(), up = false, hit = false, k; far = far && typeof far === 'object' && !Array.isArray(far) ? far : {};
      for (k in far) if (ok(k) && far[k] && typeof far[k].at === 'number' && (far[k].v === null || typeof far[k].v === 'string' && far[k].v.length < (k === 'mp.hide' ? 4000 : 900)) && (!L[k] || L[k].at < far[k].at)) {
        hit = true; L[k] = { v: far[k].v, at: far[k].at }; try { if (far[k].v === null) localStorage.removeItem(k); else localStorage.setItem(k, far[k].v); } catch (e) {} if (k === 'vfHelp') try { document.dispatchEvent(new Event('vfhelp')); } catch (e) {} }
      for (k in L) if (!far[k] || far[k].at < L[k].at) up = true;
      try { localStorage.setItem(LOG, JSON.stringify(L)); } catch (e) {}
      S.edits.food = L; if (hit && M.view() === 'home') { var y = scrollY; M.draw(); scrollTo(0, y); } return up;
    }
    function go() {
      if (busy || !ready()) return; busy = true;
      var end = function (far, hers) { busy = false; try { if (join(far) || hers) M.save(); } catch (e) { console.log('Mana food sync', e); } };
      if (!M.cloud) return end(S.edits.food);
      // dishes chosen in Gunateja's app wait on the family server; the newest choice wins. No answer (older script): nothing changes
      var withHers = function (food) { M.api('devPicks', undefined, function (g) { g = obj(JSON.stringify(g || {})); food = food && typeof food === 'object' && !Array.isArray(food) ? food : {}; var hit = false; for (var k in g) if (ok(k) && /^mp\.(ch|fin)\./.test(k) && g[k] && typeof g[k].at === 'number' && (!food[k] || !(food[k].at >= g[k].at))) { food[k] = g[k]; hit = true; } end(food, hit); }, function () { end(food); }); };
      var was = JSON.stringify(S.edits);
      M.api('load', undefined, function (r) {
        var far = obj(r && r.edits), k; if (!far.done && !far.add) { busy = false; return; } // not a real answer: touch nothing
        if (JSON.stringify(S.edits) === was) for (k in far) if (far[k] != null) S.edits[k] = far[k]; // start from what his other device saved last, so nothing of it is lost
        withHers(far.food);
      }, function () { busy = false; });
    }
    var n = 0, t = setInterval(function () { if (ready()) { clearInterval(t); go(); } else if (++n > 240) clearInterval(t); }, 250);
    addEventListener('storage', function (e) { if (e.key && ok(e.key)) { clearTimeout(tm); tm = setTimeout(go, 1200); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
    document.addEventListener('vfhelp', function () { if (busy) return; clearTimeout(tm); tm = setTimeout(go, 1200); });
  }

  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({
    id: 'food', ver: VER, titles: { food: 'Food plan' },
    views: { food: foodView },
    nav: function (list) {
      if (list.some(function (x) { return x[0] === 'food'; })) return list; // on the phone too: Vamshi looked for it in the bottom bar
      var out = list.slice(), at = out.map(function (x) { return x[0]; }).indexOf('health');
      out.splice(at < 0 ? out.length : at + 1, 0, ['food', 'Food']); return out;
    },
    init: function (m) {
      M = m; try { sync(M); } catch (e) { console.log('Mana food sync', e); }
      if (M.P && !M.P.food) M.P.food = 'M4 11h16a8 8 0 0 1-16 0zM7 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M17 7c0-1.5 1-2 1-3.5';
      var oldHealth = M.V.health;
      if (oldHealth) M.V.health = function () {
        var r = oldHealth.apply(this, arguments);
        try { if (!wide()) { r = Array.isArray(r) ? r.slice() : [r]; r.unshift(healthCard()); } } catch (e) { console.log('Mana food card', e); }
        return r;
      };
      /* phone and small tablet: Food has no tab there, so it gets its own row on Home, above the apps (Vamshi could not find it, 2026-12-23) */
      var oldHome = M.V.home;
      if (oldHome) M.V.home = function () {
        var r = oldHome.apply(this, arguments);
        try { if (!wide() || hairLine(M.el)) { var ap = r.filter(function (x) { return x && x.classList && x.classList.contains('apptop'); })[0]; if (ap) ap.prepend(homeRow()); } } catch (e) { console.log('Mana food row', e); }
        return r;
      };
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83c\udf5b Food plan: what to cook, how to make it, what to buy; send it to the family', wide() ? 'Food' : 'Home, above your apps', 'food']);
    }
  });
})();
