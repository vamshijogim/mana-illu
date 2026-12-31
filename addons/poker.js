/* Mana Illu add-on: Poker Coach (Duet optimize, 2026-12-21, live 2026-12-22 at Vamshi's word "Put it live").
   Opens the Poker Coach page of this site (poker/index.html) inside Mana Illu: lessons, drills, practice tables with a coach
   on every decision, Pro mode with casino and card house fees, famous WSOP hands. Practice chips only, no real money.
   The page is self-contained: no keys, no family data, no network calls, no Claude; progress stays in this browser only.
   Wide screens: a Poker tab after Study Notes. Phones: a Poker Coach card at the top of Tools, so the bottom bar keeps its 8 buttons. */
(function () {
  'use strict';
  var VER = 'poker-4.0 (2026-12-23)';
  var PAGE = 'poker/';
  var M = null, F = null;
  function wide() { try { return matchMedia('(min-width: 600px)').matches; } catch (e) { return innerWidth >= 600; } }
  function dark() { return document.documentElement.dataset.theme === 'dark'; }
  function E() { return M.el.apply(null, arguments); }
  function fit() {
    if (!F || !F.isConnected) return;
    var top = F.getBoundingClientRect().top, nav = innerWidth < 900 ? (M.q('nav') ? M.q('nav').offsetHeight : 0) : 0;
    var h = Math.max(360, Math.floor(innerHeight - Math.max(0, top + scrollY) - nav - 8)); F.style.height = h + 'px';
    var over = document.documentElement.scrollHeight - innerHeight; if (over > 0) F.style.height = Math.max(360, h - over) + 'px'; // one scroll bar, not two (Vamshi 12/30)
  }
  function frame() {
    if (!F) {
      F = document.createElement('iframe'); F.id = 'mxpoker'; F.title = 'Poker Coach';
      F.src = PAGE + '?t=' + Date.now() + '&theme=' + (dark() ? 'dark' : 'light');
      F.setAttribute('allow', 'clipboard-write');
      F.style.cssText = 'border:0;width:100%;height:calc(100dvh - 160px);min-height:360px;display:block;border-radius:16px;background:transparent';
      addEventListener('resize', fit);
    } else {
      try { F.contentWindow.postMessage({ miTheme: dark() ? 'dark' : 'light' }, location.origin); } catch (e) {}
    }
    return F;
  }
  function full() { location.href = PAGE + '?from=mana&theme=' + (dark() ? 'dark' : 'light'); }
  function pokerView() {
    if (!wide()) return [E('div', 'card pad', E('b', '', '\u2660 Poker Coach'), E('p', 'mu', 'Twelve short lessons that talk. You tap the cards and choose the moves. Then two quick games and real hands.'), M.on(E('button', 'btn', 'Start here'), full))];
    var bar = E('div', 'snbar', E('span', 'mu', 'Short talking lessons you play, two quick games, then real hands. Also casino games and slots. Practice chips only.'),
      M.out(new URL(PAGE, location.href).href, 'Open full screen', 'chip', 'share'));
    var f = frame();
    requestAnimationFrame(fit); setTimeout(fit, 300);
    return [bar, f];
  }
  function toolsCard() {
    return E('div', 'card pad mxpokercard', E('b', '', '\u2660 Poker Coach'),
      E('div', 'mu', 'Short talking lessons you play, two quick games, then real hands step by step. Casino games too: blackjack, video poker, craps and baccarat, which bet to press on a slot, and Jackpot Party, a free slots app.'),
      E('div', 'chips', M.on(E('button', 'btn', 'Open Poker Coach'), full)));
  }

  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({
    id: 'poker', ver: VER, titles: { poker: 'Poker Coach' },
    views: { poker: pokerView },
    nav: function (list) {
      if (!wide() || list.some(function (x) { return x[0] === 'poker'; })) return list;
      var out = list.slice(), at = out.map(function (x) { return x[0]; }).indexOf('notes');
      out.splice(at < 0 ? out.length : at + 1, 0, ['poker', 'Poker']); return out;
    },
    init: function (m) {
      M = m; var cs = document.createElement('style'); cs.textContent = 'body:has(#mxpoker) #find,body:has(#mxpoker) .find{display:none!important}'; document.head.append(cs);
      if (M.P && !M.P.poker) M.P.poker = 'M12 3c3 4 7 6 7 10a4 4 0 0 1-7 2.5V18l2 3H10l2-3v-2.5A4 4 0 0 1 5 13c0-4 4-6 7-10z';
      var oldTools = M.V.tools;
      if (oldTools) M.V.tools = function () {
        var r = oldTools.apply(this, arguments);
        try { if (!wide()) { r = Array.isArray(r) ? r.slice() : [r]; var k = 0; r.some(function (n, j) { if (n && n.tagName === 'H2') { k = j + 1; return true; } return false; }); r.splice(k, 0, toolsCard()); } } catch (e) { console.log('Mana poker card', e); }
        return r;
      };
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\u2660 Poker Coach: learn Texas Hold\u2019em, practice with a coach on every hand, Pro mode with casino fees', wide() ? 'Poker' : 'Tools, first card', wide() ? 'poker' : 'tools']);
    }
  });
})();
