/* Mana Illu add-on: Food plan (Duet optimize, 2026-12-21).
   Opens the food page of this site (food/index.html) inside Mana Illu: breakfast and lunch from VamFit,
   supper from the restaurant dish library, a Change button on every meal. Meals are picked by date in the browser,
   with fixed rules: no Claude, no server, no timer. Changes stay in this browser only (same storage as the food page).
   Wide screens: a Food tab in the top bar. Phones: the first card in Health, so the bottom bar keeps its 8 buttons. */
(function () {
  'use strict';
  var VER = 'food-1.0 (2026-12-21)';
  var PAGE = 'food/';
  var M = null, F = null;
  function wide() { try { return matchMedia('(min-width: 600px)').matches; } catch (e) { return innerWidth >= 600; } }
  function E(t, c, k) { return M.el.apply(null, arguments); }
  function fit() {
    if (!F || !F.isConnected) return;
    var top = F.getBoundingClientRect().top + (window.scrollY || 0), nav = innerWidth < 900 ? (M.q('nav') ? M.q('nav').offsetHeight : 0) : 0;
    F.style.height = Math.max(420, Math.floor(innerHeight - Math.max(0, top - (window.scrollY || 0)) - nav - 8)) + 'px';
  }
  function frame() {
    if (!F) {
      F = document.createElement('iframe'); F.id = 'mxfood'; F.title = 'Food plan'; F.src = PAGE;
      F.style.cssText = 'border:0;width:100%;height:calc(100dvh - 160px);display:block;border-radius:16px;background:transparent';
      addEventListener('resize', fit);
    }
    return F;
  }
  function foodView() {
    var bar = E('div', 'snbar', E('span', 'mu', 'Breakfast and lunch from VamFit, supper from the restaurant dishes. Tap Change on any meal.'),
      M.out(new URL(PAGE, location.href).href, 'Open full screen', 'chip', 'share'));
    var f = frame();
    requestAnimationFrame(fit); setTimeout(fit, 300);
    return [bar, f];
  }
  function healthCard() {
    return E('div', 'card pad mxfoodcard', E('b', '', 'Food plan'),
      E('div', 'mu', 'Today\u2019s breakfast, lunch and supper, with a Change button and recipe videos.'),
      E('div', 'chips', M.on(E('button', 'btn', 'Open food plan'), function () { M.go('food'); })));
  }

  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({
    id: 'food', ver: VER, titles: { food: 'Food plan' },
    views: { food: foodView },
    nav: function (list) {
      if (!wide() || list.some(function (x) { return x[0] === 'food'; })) return list;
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
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83c\udf5b Food plan: breakfast, lunch and supper for each day, Change any meal, recipe videos', wide() ? 'Food' : 'Health, first card', 'food']);
    }
  });
})();
