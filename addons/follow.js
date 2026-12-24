/* Mana Illu add-on: "Follow a YouTube host" (12/24: any link he shares means the host is followed too, also without Claude).
   Shows learn-hub/follow/list.json. Adding one opens a filled-in GitHub note; a GitHub job reads only the link and the kind from it (learn-hub/.github/workflows/follow.yml). */
(function () {
  'use strict';
  var M, D = null, K = 'ai', TXT = '', OPEN = '', NAME = { ai: 'AI and work', health: 'Gym, yoga, health', food: 'Cooking', horoscope: 'Horoscope' }, USE = { ai: 'New ideas for your apps, on Tools', health: 'Tips in VamFit', food: 'New dishes on your menu', horoscope: 'Notes in Horoscope' };
  function ok(u) { return /^https?:\/\/((www|m)\.)?(youtube\.com\/(watch\?|shorts\/|live\/|playlist\?|@|channel\/)|youtu\.be\/)\S{3,}$/i.test(u); }
  function all(t) { return (String(t).match(/https?:\/\/[^\s"'<>)\]]+/gi) || []).map(function (u) { return u.replace(/[.,;]+$/, ''); }).filter(function (u, n, L) { return ok(u) && L.indexOf(u) === n; }).slice(0, 20); }
  function issue(u, k) { return 'https://github.com/vamshijogim/learn-hub/issues/new?title=' + encodeURIComponent('Follow') + '&body=' + encodeURIComponent('kind: ' + k + '\n' + u); }
  function load() { if (D) return; D = { L: [], lists: [] }; fetch('../learn-hub/follow/list.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && Array.isArray(j.L)) { D = j; paint(); } else D = null; }).catch(function () { D = null; }); }
  function paint() { var c = document.getElementById('fwCard'); if (c) c.replaceWith(card()); }
  function card() {
    var E = M.el, i = E('textarea', 't'), msg = E('p', 'mu'), f = E('form', ''), go = E('button', 'btn', 'Follow this host'), lab = E('label', 'fw-l', 'Paste one or more YouTube links'), L = (D && D.L) || [], c;
    i.id = 'fwUrl'; i.rows = 2; i.inputMode = 'url'; i.placeholder = 'https://www.youtube.com/...'; i.value = TXT; i.autocomplete = 'off'; i.oninput = function () { TXT = i.value; }; lab.htmlFor = 'fwUrl'; go.type = 'submit'; f.noValidate = true; msg.setAttribute('role', 'status');
    var ks = E('div', 'chips', Object.keys(NAME).map(function (k) { var b = E('button', 'chip' + (K === k ? ' on' : ''), NAME[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(K === k)); return M.on(b, function () { K = k; paint(); }); }));
    f.onsubmit = function (e) { e.preventDefault(); var L2 = all(i.value), u = L2.join('\n'); if (!u) { msg.textContent = 'No YouTube video, playlist or host link found. Copy it again from YouTube with Share, Copy link.'; i.focus(); return; }
      if (/playlist\?/.test(u) && K !== 'food') { msg.textContent = 'A playlist works for Cooking only. For the others, paste a video or the host page.'; return; }
      window.open(issue(u, K), '_blank', 'noopener'); msg.textContent = 'GitHub opened with ' + (L2.length > 1 ? L2.length + ' links' : 'the link') + ' filled in. Press its green button and you are done. It answers there in about a minute.'; };
    f.append(lab, i, ks, go);
    c = E('section', 'card pad'); c.id = 'fwCard';
    c.append(E('h2', 'hr-t', 'Follow a YouTube host'), E('p', 'mu', L.length ? 'Following ' + L.length + ' hosts. New videos are read by themselves every night.' : 'Every host behind a link you share is followed. New videos are read every night.'), f, msg);
    if (L.length) c.append(E('div', 'chips', Object.keys(NAME).map(function (k) { var n = L.filter(function (x) { return x.kind === k; }).length, b = E('button', 'chip', NAME[k] + ' · ' + n); b.setAttribute('aria-expanded', String(OPEN === k)); return M.on(b, function () { OPEN = OPEN === k ? '' : k; paint(); }); })));
    if (OPEN) c.append(E('p', 'mu', USE[OPEN] + '.'), E('div', 'chips', L.filter(function (x) { return x.kind === OPEN; }).map(function (x) { return M.out('https://www.youtube.com/channel/' + x.id, x.name, 'chip'); })));
    return c;
  }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'follow', ver: 'follow-1.1 (2026-12-24)', init: function (m) {
    M = m; if (!document.getElementById('fw-css')) { var s = document.createElement('style'); s.id = 'fw-css'; s.textContent = '#fwCard{margin-bottom:16px}#fwCard .fw-l{display:block;font-weight:600;margin:10px 0 6px}#fwCard textarea{width:100%;min-height:74px;box-sizing:border-box;resize:vertical;font-size:16px}#fwCard .chips{margin:10px 0}'; document.head.appendChild(s); }
    ['tools', 'ideas'].forEach(function (v) { var o = M.V[v]; if (typeof o === 'function') M.V[v] = function () { var r = o.apply(this, arguments); try { r = Array.isArray(r) ? r.slice() : [r]; load(); r.unshift(card()); } catch (e) { console.log('Mana follow', e); } return r; }; });
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\u25b6\ufe0f Follow a YouTube host: paste a link, new videos are read every night', 'Tools, first card', 'tools']);
  } });
})();
