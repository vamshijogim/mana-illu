/* Mana Illu add-on: "What runs by itself" (Vamshi 12/23: "if I stopped using Claude today, will my apps get affected? How to track?").
   Lists every regular job, who runs it, and when it last ran. The list is runs.json; the dates are read from what each job published.
   No family data is kept in this file. */
(function () {
  'use strict';
  var B = 'https://vamshijogim.github.io/', T = { free: ['Runs without Claude', '#15803d'], next: ['Needs Claude today, free version ready or planned', '#b45309'], claude: ['Needs Claude or another AI', '#b91c1c'] }, C = null, D = {};
  function get(p) { return fetch(B + p + '?' + Math.floor(Date.now() / 3e5), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function load(M, done) { Promise.all([get('mana-illu/runs.json'), get('mana-illu/auto.json'), get('vamfit/food.json'), get('learn-hub/ideas/ideas.json'), get('learn-hub/lessons-src/status.json'), get('learn-hub/library/news.json'), get('mana-illu/health.json'), get('learn-hub/radar/radar.json'), get('mana-illu/tools/apps.json').then(function (a) { return a && Promise.all(a.apps.map(function (x) { return get(x.id + '/version.json').then(function (v) { return { a: x, v: v }; }); })); })]).then(function (r) { D.vers = r[8];
    C = r[0]; if (r[1] && r[1].deals) { D.deals = r[1].deals.at; D.old = r[1].deals.old || []; D.of = r[1].deals.of; } if (r[2]) D.food = r[2].checked; if (r[3]) D.notes = r[3].updated || r[3].date || r[3].at || '';
    if (r[4]) { D.lessons = r[4].day; D.made = r[4]; } if (r[5]) D.news = r[5].updated; if (r[6]) { D.health = r[6].at; D.check = r[6]; } if (r[7]) D.radar = r[7].ok;
    var j = M.S && M.S.jobs, s = j && j.snap && String(j.snap.text || '').match(/cloud-merged (\d{4}-\d\d-\d\d)/); if (s) D.memory = s[1]; done(); }); }
  function when(v) { // "Today", "Yesterday" or the date, and whether it is late
    if (!v) return null; var d = new Date(String(v).slice(0, 10) + 'T12:00'), n = new Date(); n.setHours(12, 0, 0, 0); if (isNaN(d)) return null; var a = Math.round((n - d) / 864e5);
    return { a: a, t: a <= 0 ? 'today' : a === 1 ? 'yesterday' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }; }
  function view(M) {
    var E = M.el, root = E('div', 'aut'), body = E('div', '', E('p', 'mu', 'Reading\u2026')); root.append(body);
    load(M, function () {
      if (!C) { body.replaceChildren(E('p', 'mu', 'The list could not be read. Check the connection and open this page again.')); return; }
      var out = [E('p', 'mu', 'If Claude stopped today, the first group carries on.')];
      if (D.vers) out.push(E('section', 'card pad', E('b', 'aut-h', 'Automatic upgrades'), E('p', 'mu', 'Every three days each app is tested on phone, laptop and tablet size and gets a new version. If a fault is found, the app goes back to its last good version. You do nothing.'),
        D.vers.map(function (q) { var v = q.v, w = v && v.at && when(v.at), L = v && v.news && v.news.length ? E('details', '', E('summary', '', 'What is new'), E('ul', '', v.news.map(function (t) { return E('li', '', t); }))) : null, o = null; if (q.a.auto) { o = E('a', 'btn s', 'Open'); o.href = B + q.a.id + '/'; }
          return E('div', 'aut-r', E('b', '', q.a.name + (v && v.v ? ' ' + v.v : '')), E('span', v && v.ok === false || v && v.back || w && w.a > 7 ? 'aut-l' : 'mu', !v || !v.v ? 'First upgrade is on its way' : v.ok === false ? 'Upgrade waits, a fault was found: ' + (v.faults || [])[0] : v.back ? 'A fault was found, so it went back to this version ' + w.t : (w.a > 7 ? 'Late: upgraded ' : 'Upgraded ') + w.t + '. ' + v.pressed + ' button presses passed.'), L, o); })));
      if (D.check) { var K = D.check, P = K.apps.filter(function (a) { return a.faults.length; }), late = K.feeds.filter(function (f) { return !f.ok; }), w0 = when(K.at), n = K.apps.reduce(function (s, a) { return s + a.pressed; }, 0), NM = { food: 'Food', poker: 'Poker', vamfit: 'VamFit', notes: 'Study Notes', vibha: 'Vibha\u2019s app', jeevika: 'Jeevika\u2019s app', gunateja: 'Gunateja' };
        out.push(E('section', 'card pad', E('b', 'aut-h', K.faults ? 'Self-check: ' + K.faults + (K.faults === 1 ? ' thing needs a look' : ' things need a look') : 'Self-check: no fault found'), E('p', 'mu', 'Checked ' + (w0 ? w0.t : '') + '. ' + n.toLocaleString('en-US') + ' button presses on phone and laptop size, in six apps. It cannot open your private Mana Illu pages.'),
          P.map(function (a) { return E('p', '', (NM[a.app] || a.app) + ', ' + a.size + ': ' + a.faults[0]); }), K.pages.map(function (u) { return E('p', '', 'Did not open: ' + u); }), (K.future || []).map(function (x) { return E('p', '', 'In later years: ' + x); }), (K.audit || []).map(function (x) { return E('p', '', 'Audit: ' + x); }), late.map(function (f) { return E('p', '', 'Late: ' + f.n + (f.d ? ', last ' + f.d : '')); }))); }
      ['free', 'next', 'claude'].forEach(function (k) { var L = C.items.filter(function (x) { return x.s === k; }); if (!L.length) return;
        var h = E('b', 'aut-h', T[k][0] + ' \u00b7 ' + L.length); h.style.borderColor = T[k][1];
        out.push(E('section', 'card pad', h, L.map(function (x) { var w = x.date && when(D[x.date]), late = w && w.a > (x.max || 2);
          var extra = x.date === 'deals' && D.old && D.old.length ? (D.of - D.old.length) + ' of ' + D.of + ' parts were read; the rest kept their last good copy.' : x.date === 'lessons' && D.made ? D.made.made + ' made in the last run, ' + (D.made.missing + D.made.sapMissing) + ' still to come.' : '';
          return E('div', 'aut-r', E('b', '', x.t), E('span', 'mu', x.by), x.w ? E('span', '', x.w) : null, extra ? E('span', '', extra) : null,
            w ? E('span', late ? 'aut-l' : 'aut-k', (late ? 'Late: last ran ' : 'Last ran ') + w.t) : x.date ? E('span', 'mu', 'No run seen yet') : null); }))); });
      out.push(E('section', 'card pad', E('b', '', 'Track what you approve'), E('p', 'mu', 'Tap Build this on an idea. It moves to Waiting, then to Built with a button that opens it.'), M.on(E('button', 'btn', 'Open your approved ideas'), function () { M.go('tools'); })));
      body.replaceChildren.apply(body, out); });
    return [root]; }
  function card(M) { var E = M.el; return E('section', 'card pad', E('b', '', 'What runs by itself'), E('p', 'mu', 'App versions and upgrades, which jobs need Claude, and when each one last ran.'), M.on(E('button', 'btn s', 'Show the list'), function () { M.go('auto'); })); }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'auto', ver: 'auto-1.2 (2026-12-27)', titles: { auto: 'What runs by itself' }, views: { auto: view }, init: function (M) {
    var s = document.createElement('style'); s.textContent = '.aut section{margin-bottom:14px}.aut-h{display:block;border-left:5px solid;padding-left:10px;margin-bottom:4px}.aut-r{display:grid;gap:2px;padding:12px 0;border-top:1px solid rgba(120,120,128,.25);font-size:15px;line-height:1.45}.aut-r:first-of-type{border-top:0}.aut-r span{font-size:14px}.aut-k,.aut-l{font-weight:600}.aut-l{color:#b91c1c}.aut summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600}.aut ul{margin:0 0 6px;padding-left:20px}'; document.head.appendChild(s);
    var I = window.MANA_IDEAS; if (I && I.block) { var b = I.block; I.block = function () { return [card(M)].concat(b.apply(this, arguments)); }; } } });
})();
