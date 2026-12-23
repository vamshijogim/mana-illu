/* Mana Illu add-on: Food plan (Duet optimize, 2026-12-21).
   Opens the food page of this site (food/index.html) inside Mana Illu: breakfast and lunch from VamFit,
   supper from the restaurant dish library, a Change button on every meal. Meals are picked by date in the browser,
   with fixed rules: no Claude, no server, no timer. Changes stay in this browser only (same storage as the food page).
   Wide screens: a Food tab in the top bar. Phones: the first card in Health, so the bottom bar keeps its 8 buttons. */
(function () {
  'use strict';
  var VER = 'food-2.0 (2026-12-22)';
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

  function homeRow() {
    var b = E('button', 'card pad im-card', E('i', '', M.ico('food')), E('span', '', E('b', '', 'Food plan'), E('small', '', 'What to cook, and send the week to the family')));
    b.type = 'button'; b.style.order = '-1'; return M.on(b, function () { M.go('food'); });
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
      M = m;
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
        try { if (!wide()) { var ap = r.filter(function (x) { return x && x.classList && x.classList.contains('apptop'); })[0]; if (ap) ap.prepend(homeRow()); } } catch (e) { console.log('Mana food row', e); }
        return r;
      };
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83c\udf5b Food plan: what to cook, how to make it, what to buy; send it to the family', wide() ? 'Food' : 'Home, above your apps', 'food']);
    }
  });
})();
