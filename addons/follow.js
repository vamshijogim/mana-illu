/* Mana Illu add-on: "Follow a YouTube host" (12/24: any link he shares means the host is followed too, also without Claude).
   Paste, tap, done. The link is kept in his own Mana Illu data (S.edits.follow); a free GitHub job collects it every hour from his own server, which
   gives out YouTube links only (Follow.gs; learn-hub/tools/follow.py pull). The answers are in learn-hub/follow/done.json. */
(function () {
  'use strict';
  var M, D = null, K = 'auto', TXT = '', OPEN = '', NAME = { auto: 'Choose for me', ai: 'AI and work', health: 'Gym, yoga, health', food: 'Cooking', horoscope: 'Horoscope' }, USE = { ai: 'New ideas for your apps, on Tools', health: 'Tips in VamFit', food: 'New dishes on your menu', horoscope: 'Notes in Horoscope' };
  function ok(u) { return /^https?:\/\/((www|m)\.)?(youtube\.com\/(watch\?|shorts\/|live\/|playlist\?|@|channel\/)|youtu\.be\/)\S{3,}$/i.test(u); }
  function all(t) { return (String(t).match(/https?:\/\/[^\s"'<>)\]]+/gi) || []).map(function (u) { return u.replace(/[.,;]+$/, ''); }).filter(function (u, n, L) { return ok(u) && L.indexOf(u) === n; }).slice(0, 20); }
  // the same name for a link as in follow.py: video:ID, list:ID, channel:ID or handle:@name
  function idOf(u) { var m; return (m = /youtu\.be\/([\w-]{11})(?![\w-])/i.exec(u) || /(?:[?&]v=|shorts\/|live\/)([\w-]{11})(?![\w-])/i.exec(u)) ? 'video:' + m[1] : (m = /[?&]list=(PL[\w-]{10,60})/.exec(u)) ? 'list:' + m[1] : (m = /channel\/(UC[\w-]{22})/.exec(u)) ? 'channel:' + m[1] : (m = /youtube\.com\/(@[^\/?#\s]{2,90})/i.exec(u)) ? 'handle:' + decodeURIComponent(m[1]) : ''; }
  var KEY = 'mana.follow', E0, RES = {}, READY = null;
  var EXEC = 'https://script.google.com/macros/s/AKfycbwR8BylWQUPSCn4SeTaqmNos7EBIyGoUhjiutBlzo7NGHrFgv0JeztKf9m_AgAXDrdi/exec?follow=1'; // gives out YouTube links only
  function ready() { fetch(EXEC).then(function (r) { return r.text(); }).then(function (t) { READY = t.charAt(0) === '{'; if (!READY && !(document.activeElement && document.activeElement.id === 'fwUrl')) paint(); }).catch(function () {}); }
  function mine() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.u === 'string' && idOf(x.u); }) : []; } catch (e) { return []; } }
  function keep(L) { try { localStorage.setItem(KEY, JSON.stringify(L.slice(-60))); } catch (e) {} }
  function wait() { return mine().filter(function (x) { var r = RES[idOf(x.u)]; return !(r && (r.ok || r.n >= 3)); }); }
  function send() { var S = M.S; if (!S.edits || S.edits === E0 || typeof S.edits !== 'object') return false; // never save before his real data has loaded
    var W = wait().map(function (x) { return { u: x.u, k: x.k }; }), H = W.map(function (x) { return idOf(x.u); });
    (Array.isArray(S.edits.follow) ? S.edits.follow : []).forEach(function (x) { var i = x && idOf(String(x.u || '')), r = RES[i]; if (i && H.indexOf(i) < 0 && !(r && (r.ok || r.n >= 3))) { H.push(i); W.push({ u: x.u, k: x.k }); } }); W = W.slice(-40);
    if (JSON.stringify(S.edits.follow || []) === JSON.stringify(W)) return true; S.edits.follow = W; M.save(); return true; }
  function answers() { fetch('../learn-hub/follow/done.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { RES = j && typeof j === 'object' ? j : {}; }).catch(function () {}).then(function () { var n = 0, t = setInterval(function () { if (send() || ++n > 240) { clearInterval(t); if (document.activeElement && document.activeElement.id === 'fwUrl') return; paint(); } }, 500); }); }
  function load() { if (D) return; D = { L: [], lists: [] }; fetch('../learn-hub/follow/list.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && Array.isArray(j.L)) { D = j; paint(); } else D = null; }).catch(function () { D = null; }); }
  function paint() { var c = document.getElementById('fwCard'); if (c) c.replaceWith(card()); }
  function card() {
    var E = M.el, i = E('textarea', 't'), msg = E('p', 'mu'), f = E('form', ''), go = E('button', 'btn', 'Follow this host'), lab = E('label', 'fw-l', 'Paste one or more YouTube links'), L = (D && D.L) || [], c;
    i.id = 'fwUrl'; i.rows = 2; i.inputMode = 'url'; i.placeholder = 'https://www.youtube.com/...'; i.value = TXT; i.autocomplete = 'off'; i.oninput = function () { TXT = i.value; }; lab.htmlFor = 'fwUrl'; go.type = 'submit'; f.noValidate = true; msg.setAttribute('role', 'status');
    var ks = E('div', 'chips', Object.keys(NAME).map(function (k) { var b = E('button', 'chip' + (K === k ? ' on' : ''), NAME[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(K === k)); return M.on(b, function () { K = k; paint(); }); }));
    f.onsubmit = function (e) { e.preventDefault(); var L2 = all(i.value), u = L2.join('\n'); if (!u) { msg.textContent = 'No YouTube video, playlist or host link found. Copy it again from YouTube with Share, Copy link.'; i.focus(); return; }
      var O = mine(), H = O.map(function (x) { return idOf(x.u); }), N = L2.map(function (x) { return x.replace(/^http:/, 'https:'); }).filter(function (x) { return idOf(x) && H.indexOf(idOf(x)) < 0; });
      if (!N.length) { msg.textContent = 'You already gave this one. See the list below.'; return; }
      keep(O.concat(N.map(function (x) { return { u: x, k: K, d: Date.now() }; }))); TXT = ''; send(); if (!READY) ready(); paint(); var m2 = document.querySelector('#fwCard [role=status]'); if (m2) m2.textContent = 'Saved ' + (N.length > 1 ? N.length + ' links' : 'the link') + '. Nothing else to do.'; };
    f.append(lab, i, ks, go);
    c = E('section', 'card pad'); c.id = 'fwCard';
    c.append(E('h2', 'hr-t', 'Follow a YouTube host'), E('p', 'mu', L.length ? 'Following ' + L.length + ' hosts. New videos are read by themselves every night.' : 'Every host behind a link you share is followed. New videos are read every night.'), f, msg);
    var P = mine().slice(-6).reverse(); if (P.length) c.append(E('ul', 'fw-u', P.map(function (x) { var r = RES[idOf(x.u)], li = E('li', ''); li.append(M.out(x.u, x.u.replace(/^https?:\/\/(www\.|m\.)?/, '').slice(0, 44), 'fw-a'), E('span', 'mu', r ? r.say : READY === false ? 'Saved. Picked up once the one-time setup is pasted' : 'Waiting for the next hourly pick-up')); return li; })));
    if (L.length) c.append(E('div', 'chips', Object.keys(USE).map(function (k) { var n = L.filter(function (x) { return x.kind === k; }).length, b = E('button', 'chip', NAME[k] + ' · ' + n); b.setAttribute('aria-expanded', String(OPEN === k)); return M.on(b, function () { OPEN = OPEN === k ? '' : k; paint(); }); })));
    if (OPEN) c.append(E('p', 'mu', USE[OPEN] + '.'), E('div', 'chips', L.filter(function (x) { return x.kind === OPEN; }).map(function (x) { return M.out('https://www.youtube.com/channel/' + x.id, x.name, 'chip'); })));
    return c;
  }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'follow', ver: 'follow-2.0 (2026-12-24)', init: function (m) {
    M = m; E0 = m.S.edits; answers(); if (mine().length) ready(); if (!document.getElementById('fw-css')) { var s = document.createElement('style'); s.id = 'fw-css'; s.textContent = '#fwCard{margin-bottom:16px}#fwCard .fw-l{display:block;font-weight:600;margin:10px 0 6px}#fwCard textarea{width:100%;min-height:74px;box-sizing:border-box;resize:vertical;font-size:16px}#fwCard .chips{margin:10px 0}#fwCard .fw-u{list-style:none;margin:12px 0;padding:0}#fwCard .fw-u li{padding:8px 0;border-top:1px solid rgba(128,128,128,.25);display:grid;gap:2px}#fwCard .fw-u .fw-a{min-height:32px;display:inline-flex;align-items:center;overflow-wrap:anywhere}'; document.head.appendChild(s); }
    ['tools', 'ideas'].forEach(function (v) { var o = M.V[v]; if (typeof o === 'function') M.V[v] = function () { var r = o.apply(this, arguments); try { r = Array.isArray(r) ? r.slice() : [r]; load(); r.unshift(card()); } catch (e) { console.log('Mana follow', e); } return r; }; });
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\u25b6\ufe0f Follow a YouTube host: paste a link, new videos are read every night', 'Tools, first card', 'tools']);
  } });
})();
