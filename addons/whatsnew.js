/* Mana Illu add-on: the "New" signal (Vamshi 12/22: "some signal saying new feature, so I know").
   Each app keeps its own whatsnew.json. This shows a New button at the top with a count, a dot on the section, and one list for all apps.
   An item stops being new after it is opened. What was opened is kept on this device only, shared by the apps on the same address. */
(function () {
  'use strict';
  var VER = 'whatsnew-1.1 (2026-12-22)', B = 'https://vamshijogim.github.io/', APPS = [['mana-illu', ''], ['learn-hub', 'learn-hub/'], ['vamfit', 'vamfit/']], ALL = [], M;
  function seen() { try { return JSON.parse(localStorage.getItem('wn.seen')) || {}; } catch (e) { return {}; } }
  function mark(L) { var s = seen(); L.forEach(function (x) { s[x.id] = 1; }); try { localStorage.setItem('wn.seen', JSON.stringify(s)); } catch (e) {} show(); }
  function fresh() { var s = seen(), lim = Date.now() - 5 * 864e5; return ALL.filter(function (x) { return !s[x.id] && new Date(x.d + 'T12:00').getTime() > lim; }); }
  function open(x) {
    mark([x]); var d = document.getElementById('dlg'); if (d.open) d.close();
    if (/^https:\/\/vamshijogim\.github\.io\//.test(x.go)) { try { sessionStorage.setItem('fromMana', '1'); } catch (e) {} location.href = x.go + (/(vibha|jeevika)\/$/.test(x.go) ? '#hub' : ''); return; }
    if (x.repo !== 'mana-illu') { try { sessionStorage.setItem('fromMana', '1'); } catch (e) {} location.href = B + x.repo + '/#new-' + x.go; return; }
    var p = x.go.split(':'); if (p[0] === 'deals' && window.MANA_DEALS) window.MANA_DEALS.open(p[1]); else M.go(typeof M.V[p[0]] === 'function' ? p[0] : 'home'); }
  function list() {
    var E = M.el, d = document.getElementById('dlg'), F = fresh(), f = F.map(function (x) { return x.id; }), L = F.concat(ALL.filter(function (x) { return f.indexOf(x.id) < 0; })).slice(0, 20), h = E('h3', '', F.length ? 'New in your apps' : 'Added lately'); h.tabIndex = -1;
    d.replaceChildren(h, E('div', 'wn-l', L.map(function (x) { var b = E('button', 'wn-i', E('div', '', f.indexOf(x.id) >= 0 ? E('i', 'wn-t', 'New') : null, E('b', '', x.t)), x.was ? E('span', 'wn-was', E('em', '', 'Before: '), x.was) : null, E('span', '', x.was ? E('em', '', 'Now: ') : null, x.w), x.pic ? E('span', 'wn-p', ['Before', 'Now'].map(function (n, i) { var im = E('img'); im.src = B + 'mana-illu/news/' + x.pic + (i ? '-now' : '-was') + '.webp'; im.alt = n + ': ' + x.t; im.loading = 'lazy'; im.width = 390; im.height = 520; return E('span', '', E('em', '', n), im); })) : null, E('small', '', x.app + ' \u00b7 ' + new Date(x.d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))); return M.on(b, function () { open(x); }); })),
      E('div', 'chips', M.on(E('button', 'btn', 'Close'), function () { d.close(); }))); d.showModal(); h.focus(); mark(F); } // opened once = seen: the bar goes away by itself
  function show() {
    var F = fresh(), top = document.querySelector('.top'), b = document.getElementById('wnb'); if (!top) return;
    if (!b) { b = document.createElement('button'); b.id = 'wnb'; b.type = 'button'; b.onclick = list; top.insertBefore(b, document.getElementById('thm')); }
    if (matchMedia('(max-width:599px)').matches) { if (b.parentNode === top) top.after(b); } else if (b.parentNode !== top) top.insertBefore(b, document.getElementById('thm'));
    b.hidden = !F.length; b.textContent = b.parentNode === top ? 'New ' + F.length : F.length + ' new feature' + (F.length > 1 ? 's' : '') + '. See what changed'; b.setAttribute('aria-label', F.length + ' new features. Show them');
    var v = {}; F.forEach(function (x) { if (x.kid) return; v[x.repo === 'mana-illu' ? x.go.split(':')[0] : x.repo === 'learn-hub' ? 'notes' : 'health'] = 1; });
    [].forEach.call(document.querySelectorAll('#nav button'), function (n) { n.classList.toggle('wn-d', !!v[n.dataset.v]); }); }
  window.MANA_NEW = { list: list, all: function () { return ALL; } };
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'whatsnew', ver: VER, init: function (m) {
    M = m; var s = document.createElement('style'); s.textContent = '.wn-i em{font-style:normal;font-weight:700}.wn-was{opacity:.8}.wn-p{display:grid!important;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0}.wn-p span{display:grid;gap:4px;min-width:0}.wn-p img{width:100%;height:auto;border:1px solid rgba(120,120,128,.35);border-radius:12px}#wnb{font:600 14px/1 inherit;font-family:inherit;background:#c2410c;color:#fff;border:0;border-radius:99px;min-height:36px;padding:0 13px;cursor:pointer;white-space:nowrap;flex:none}#wnb[hidden]{display:none}@media(max-width:599px){#wnb{display:block;width:calc(100% - 32px);margin:4px 16px 10px;min-height:44px;font-size:15px;white-space:normal;line-height:1.25}}#nav button{position:relative}#nav button.wn-d:after{content:"";position:absolute;top:5px;left:calc(50% + 9px);width:9px;height:9px;border-radius:50%;background:#ea580c}@media(min-width:900px){#nav button.wn-d:after{left:auto;right:5px;top:5px}}.wn-l{display:grid;gap:8px;margin:12px 0}.wn-i{font:inherit;color:inherit;text-align:left;background:var(--soft);border:1px solid var(--ln);border-radius:14px;padding:12px 14px;cursor:pointer;display:grid;gap:3px}.wn-i span{font-size:15px;line-height:1.4}.wn-i small{color:var(--mu);font-size:13px}.wn-t{font-style:normal;font-size:12px;font-weight:700;background:#c2410c;color:#fff;border-radius:99px;padding:2px 8px;margin-right:7px;vertical-align:1px}'; document.head.appendChild(s);
    APPS.forEach(function (a) { fetch(B + (a[1] || 'mana-illu/') + 'whatsnew.json?' + Math.floor(Date.now() / 6e5), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (!j) return; j.items.forEach(function (x) { if (/^[\w-]+$/.test(x.id) && /^\d{4}-\d\d-\d\d$/.test(x.d)) ALL.push({ id: x.id, d: x.d, t: String(x.t), w: String(x.w), was: String(x.was || ''), pic: /^[\w-]+$/.test(x.pic || '') ? x.pic : '', go: String(x.go), app: String(x.app || j.app), repo: a[0], kid: x.app ? 1 : 0 }); }); ALL.sort(function (p, q) { return p.d < q.d ? 1 : p.d > q.d ? -1 : 0; }); show(); }).catch(function () {}); });
    var o = M.go; setTimeout(show, 0); document.addEventListener('click', function () { setTimeout(function () { var v = M.view(), F = fresh().filter(function (x) { return x.repo === 'mana-illu' && x.go === v; }); if (F.length) mark(F); }, 1500); });
  } });
})();
// Our own apps open in the same window, and each one shows "‹ Mana Illu" to come back (Vamshi 12/23). Outside sites still open in a new tab.
// The girls' apps get #hub; on the girls' own devices nothing shows.
(function () {
  var own = function (u) { try { var x = new URL(u, location.href); if (x.host !== location.host || !/^\/(vibha|jeevika|learn-hub|vamfit|mana-illu\/(food|poker))\//.test(x.pathname)) return ''; if (/^\/(vibha|jeevika)\/(index\.html)?$/.test(x.pathname) && !x.hash) x.hash = 'hub'; return x.href; } catch (e) { return ''; } };
  var note = function () { try { sessionStorage.setItem('fromMana', '1'); } catch (e) {} };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'), h = a && !a.hasAttribute('download') && own(a.href); if (h) { note(); a.href = h; a.target = '_self'; } }, true);
  var o = window.open; window.open = function (u, t, f) { var h = u ? own(String(u)) : ''; if (h) { note(); location.href = h; return window; } return o.call(window, u, t, f); };
})();
// An open tab moves to the newest version by itself when you come back to it (Vamshi 12/23: a fix was live but the old tab still showed the problem).
// It never reloads while you are typing or a window is open; then it shows an Update button instead.
(function () {
  var sig = function (h) { return (h.match(/addons\/[\w-]+\.js\?v=\w+/g) || []).sort().join(); }, mine = [].map.call(document.scripts, function (x) { return x.getAttribute('src') || ''; }).filter(function (x) { return /^addons\//.test(x); }).sort().join(), last = Date.now(), wait = 0;
  function inside(f) { try { var d = f.contentDocument, a = d.activeElement; return !!(d.body.matches('.psc,.vt') || a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.value); } catch (e) { return true; } }
  function bar() { if (document.getElementById('mxup')) return; var b = document.createElement('button'); b.id = 'mxup'; b.type = 'button'; b.textContent = 'New version ready. Update'; b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;background:#0066cc;color:#fff;border:0;border-radius:99px;min-height:48px;padding:0 22px;font:600 16px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);cursor:pointer'; b.onclick = function () { location.reload(); }; document.body.append(b); }
  function look(back) { if (wait || document.hidden) return; wait = 1; last = Date.now(); fetch('index.html?t=' + last, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) { var a = sig(h); if (!a || a === mine) return;
      var tried = ''; try { tried = sessionStorage.getItem('mxup'); } catch (e) {} var e = document.activeElement, busy = document.querySelector('dialog[open]') || e && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || e.tagName === 'IFRAME' && inside(e)) || [].some.call(document.querySelectorAll('textarea'), function (t) { return t.value; });
      if (back && !busy && tried !== a) { try { sessionStorage.setItem('mxup', a); } catch (x) {} location.reload(); } else bar(); }).catch(function () {}).then(function () { wait = 0; }); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - last > 6e4) look(true); });
  addEventListener('focus', function () { if (Date.now() - last > 6e4) look(true); });
  setInterval(function () { look(false); }, 9e5);
  window.MANA_UP = look;
})();
