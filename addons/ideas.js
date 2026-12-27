/* Mana Illu add-on: "Your approved ideas" (Vamshi 12/21: "i approve but don't see it implemented on the app").
   Every idea he tapped Build this on shows one plain status: Waiting, Built (with a button to open it), How to use it, Your turn, or Can't be built (with the reason).
   Answers still come from one place: the app's own list plus the MANA MADE draft. No network calls, nothing personal in this file. */
(function () {
  'use strict';
  var G = 'https://vamshijogim.github.io/', open = '', app = '';
  // Built after the copy inside the page was made; the page's copy still says "needs"
  var NOW = { 'c8Y0PckYY-s-2': { s: 'built', note: 'In VamFit: Gym tools, Weight and waist over time. Weight shows a 7-day average line.', url: G + 'vamfit/' },
    // Approved 12/23, answered the same day
    'e_7gMyGeM1Q-0': { s: 'cant', note: "3D effects are decoration only and slow the phone." },
    'e_7gMyGeM1Q-1': { s: 'tip', note: "Tap the search box at the top of any app, then the small microphone on the iPhone keyboard, and speak. Your phone turns it into text; no app change needed." },
    'e_7gMyGeM1Q-2': { s: 'built', note: "Study Notes, Learn, Your progress: a picture with a bar for every stage.", url: 'https://vamshijogim.github.io/learn-hub/#new-roadmap' },
    'e_7gMyGeM1Q-3': { s: 'cant', note: "Scroll effects are decoration only and make a workout page harder to use in the gym." },
    'eXatkJ2p0k8-0': { s: 'built', note: "Every Ask Claude button in Mana Illu, and the Study Notes Mentor, now repeat your goal in one line before the answer." },
    'eXatkJ2p0k8-1': { s: 'built', note: "Study Notes, Mentor: every answer ends with two checks you can answer yes or no.", url: 'https://vamshijogim.github.io/learn-hub/#new-mentor' },
    'eXatkJ2p0k8-2': { s: 'built', note: "Every Ask Claude button in Mana Illu now asks for three yes or no checks and lists what is not certain." },
    'eXatkJ2p0k8-3': { s: 'tip', note: "For a big decision, paste the same question into a second AI and compare. Leave out names and numbers. Mana Illu does not send your questions to several AIs by itself." },
    'eXatkJ2p0k8-4': { s: 'built', note: "Already how every app works: nothing is sent, paid or submitted until you tap it yourself." },
    'xrNpxpGz_os-2': { s: 'tip', note: "Nothing to build. If you want it: App Store, Signal, install on all four phones, then make one family group. It is free." },
    'xrNpxpGz_os-3': { s: 'cant', note: "Mullvad costs about 5 euros a month, and your rule is free only." },
    'D80KFhH3tUw-0': { s: 'tip', note: "On Home, Notes and reminders, tap Say it. Your browser's own speech service (Google or Apple) turns it into words; typing always works. In other boxes use the keyboard microphone." },
    'D80KFhH3tUw-1': { s: 'built', note: "Already in Study Notes: while a lesson plays, the picture map moves to the step being spoken.", url: 'https://vamshijogim.github.io/learn-hub/' },
    'D80KFhH3tUw-2': { s: 'cant', note: "Live webcam coaching sends your camera to an outside AI, which Mana Shield does not allow." },
    'D80KFhH3tUw-3': { s: 'cant', note: "A live overlay needs an AI listening all the time. Study Notes, Mentor, Check facts does the same job when you tap it." },
    '9WxDKVf3DWY-0': { s: 'tip', note: "Your notes stay on each device. To move them: Study Notes, More, Settings, Download backup, then restore that file on the other device.", url: 'https://vamshijogim.github.io/learn-hub/' },
    '9WxDKVf3DWY-1': { s: 'built', note: "Already: the to-do list on Home, refreshed every morning, one action per item." },
    '9WxDKVf3DWY-2': { s: 'built', note: "Already in VamFit: the week of workouts and meals is made for you, and it changes every week.", url: 'https://vamshijogim.github.io/vamfit/' },
    'OWwjZeZnuOY-0': { s: 'tip', note: "Ask Claude to write the email as a Gmail draft, then read it and tap Send yourself." },
    'OWwjZeZnuOY-1': { s: 'cant', note: "Needs a Mac; yours is a Windows laptop. To sell something, give Claude three photos and ask for a title, a price range and the text." },
    'OWwjZeZnuOY-2': { s: 'tip', note: "On each iPhone: Safari, open the app, Share, Add to Home Screen. A web app cannot make a live widget." },
    'OWwjZeZnuOY-3': { s: 'tip', note: "In Claude, tap the voice button, say the topic, the audience and the number of slides, and ask for a PowerPoint file." },
    'OWwjZeZnuOY-4': { s: 'built', note: "Built without Grok or a bank login: Money, Money right now shows the next bills, your monthly plan and the age of each balance." } };
  // Ideas now live on the Tools tab, but the page still redrew only its old Ideas tab when the ideas arrived, so Tools stayed on "Loading ideas"
  window.MANA_OPT = (window.MANA_OPT || []).concat([{ id: 'ideas-null', re: /x\.why \? el\('div', 'mu', x\.why\) : null, steps,/g, to: function () { return "x.why ? el('div', 'mu', x.why) : '', steps || '',"; } }, { id: 'ideas-redraw', all: true, re: /if \(view === 'ideas'\) draw\(\)/g, to: function () { return "if (view === 'ideas' || view === 'tools') draw()"; } }, { id: 'ask-check', re: /return 'https:\/\/claude\.ai\/new\?q=' \+ encodeURIComponent\(p\);/g, to: function () { return "return 'https://claude.ai/new?q=' + encodeURIComponent(p + '\\n\\nFirst repeat my goal in one line. At the end give three yes or no checks that the answer is right, name your sources, and say what is not certain.');"; } }, { id: 'ideas', re: /function ideasBlock\(\) \{ loadIdeas\(\);/g, to: function (m) { return m + ' if (window.MANA_IDEAS && IDB) try { return window.MANA_IDEAS.block({ ideas: IDB.ideas, videos: IDB.videos, mark: ideaMark, made: madeOf, card: ideaCard, draw: draw, go: go }); } catch (e) { console.log(\'Mana ideas\', e); }'; } }]);
  function place(x, mk) { // where to open a built idea
    if (/^view:/.test(mk.url || '')) return ['Open it', mk.url.slice(5)];
    if (/\/(vibha|jeevika)\//.test(mk.url || '')) return ['Open Vibha\u2019s app', mk.url];
    if (/^https:\/\//.test(mk.url || '')) return [/vamfit/.test(mk.url) ? 'Open VamFit' : /learn-hub/.test(mk.url) ? 'Open Study Notes' : 'Open it', mk.url];
    var t = String(mk.note || '');
    if (/VamFit/.test(t) || x.app === 'VamFit') return ['Open VamFit', G + 'vamfit/'];
    if (/Study Notes/.test(t) || x.app === 'Study Notes') return ['Go to Study Notes', 'notes'];
    if (/^Built without Grok/.test(t)) return ['Go to Money', 'money'];
    if (/Ask anything|Mana Shield|brief|MANA TODO|to-do list|routine/i.test(t)) return ['Go to Home', 'home'];
    if (/\b(labs?|blood pressure|BP log|Health)\b/i.test(t)) return ['Go to Health', 'health'];
    return null; }
  function own(a) { if (a.href.indexOf(G) === 0) a.target = '_top'; return a; } // our own pages stay in this window
  var ORDER = [['wait', 'Waiting', 'Not built yet. The morning run or a Claude chat takes these next.'], ['built', 'Built', 'These work today. Tap the button to open one.'], ['tip', 'How to use it', 'Nothing to build: a habit, or something to ask Claude for.'], ['needs', 'On hold', 'These need your go-ahead or something from you first.'], ['cant', 'Can\u2019t be built', 'Left out, with the reason.']];
  window.MANA_IDEAS = { top: null, sort: function (C) {
    var B = { wait: [], built: [], tip: [], needs: [], cant: [] }, fresh = [];
    C.ideas.forEach(function (x) { var m = C.mark(x.id), mk = C.made(x.id), yes = !!m && m.kind === 'build'; if (NOW[x.id]) mk = NOW[x.id]; else if (window.MANA_NOW && window.MANA_NOW[x.id]) mk = window.MANA_NOW[x.id]; if (mk && /^https:\/\/www\.google\.com\/url\?q=/.test(mk.url || '')) mk = { s: mk.s, note: mk.note, url: decodeURIComponent(mk.url.split('?q=')[1].split('&')[0]) };
      if (mk) { if (B[mk.s] && (yes || mk.s === 'built' || mk.s === 'needs')) B[mk.s].push({ x: x, mk: mk, yes: yes, d: m && m.d || '' }); }
      else if (yes) B.wait.push({ x: x, yes: true, d: m.d || '' }); else if (!m) fresh.push(x); });
    Object.keys(B).forEach(function (k) { B[k].sort(function (a, b) { return a.yes !== b.yes ? (a.yes ? -1 : 1) : a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }); });
    return { B: B, fresh: fresh }; },
  block: function (C) {
    var M = window.MANA_M, E = M.el, R = this.sort(C), B = R.B, n = R.fresh.length;
    var card = E('section', 'card pad ia'), body = E('div', '');
    function row(o) { var p = o.mk && o.mk.s === 'built' ? place(o.x, o.mk) : null;
      return E('div', 'ia-r', E('b', '', o.x.title), E('div', 'mu', (o.x.app || 'All apps') + (o.yes ? ' \u00b7 you approved it' + (o.d ? ' ' + new Date(o.d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '') : '')), E('div', '', o.mk ? String(o.mk.note || '').slice(0, 400) : o.x.what),
        p ? E('div', 'chips', /^https/.test(p[1]) ? own(M.out(p[1], p[0], 'chip')) : M.on(E('button', 'chip', p[0]), function () { if (p[1] === 'board' && window.MANA_BOARD) return window.MANA_BOARD(); C.go(p[1]); })) : null); }
    function show() { body.textContent = ''; var o = ORDER.filter(function (z) { return z[0] === open; })[0]; if (!o) return;
      var all = B[open], apps = {}; all.forEach(function (z) { apps[z.x.app || 'All apps'] = 1; }); var ks = Object.keys(apps).sort(); if (app && !apps[app]) app = '';
      var L = all.filter(function (z) { return !app || (z.x.app || 'All apps') === app; });
      body.append(E('p', 'mu', o[2])); if (all.length > 6 && ks.length > 1) body.append(E('div', 'chips', [''].concat(ks).map(function (k) { var b = E('button', 'chip' + (app === k ? ' on' : ''), k || 'All'); b.setAttribute('aria-pressed', String(app === k)); return M.on(b, function () { app = k; show(); }); })));
      body.append(E('div', '', L.slice(0, 12).map(row))); if (L.length > 12) { var mb = E('button', 'btn', 'Show ' + (L.length - 12) + ' more'); M.on(mb, function () { mb.replaceWith(E('div', '', L.slice(12).map(row))); }); body.append(mb); } }
    var tabs = E('div', 'ia-t', ORDER.filter(function (o) { return B[o[0]].length; }).map(function (o) { var b = E('button', 'ia-b', E('b', '', String(B[o[0]].length)), E('span', '', o[1])); b.dataset.k = o[0]; b.setAttribute('aria-expanded', String(open === o[0]));
      return M.on(b, function () { open = open === o[0] ? '' : o[0]; app = ''; tabs.querySelectorAll('button').forEach(function (z) { z.setAttribute('aria-expanded', String(z.dataset.k === open)); }); show(); }); }));
    if (!tabs.childNodes.length) tabs = null;
    card.append(E('b', '', 'Your approved ideas'), E('p', 'mu', 'What happened to your ideas. The ones you approved come first. Tap a number to see them.')); if (tabs) card.append(tabs); card.append(body); show();
    this.top = card;
    var nv = Object.keys(C.videos || {}).length;
    return [M.h2('New ideas for your apps \u00b7 ' + n), E('p', 'mu', 'Read from ' + nv + ' videos you follow, a few more every night. Build this = you approve it, and it moves to Your approved ideas as Waiting. Not for me hides it.'),
      n ? E('div', 'list w', R.fresh.slice(0, 6).map(C.card)) : E('p', 'mu', 'Nothing new to decide. The next ones come after tonight\u2019s run.'),
      n > 6 ? E('details', 'card', E('summary', '', 'More ideas (' + (n - 6) + ')'), E('div', 'in list', R.fresh.slice(6, 60).map(C.card))) : null]; } };
  var CSS = '.ia-t{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px;margin-top:8px}.ia-b{font:inherit;color:inherit;background:var(--ia,rgba(120,120,128,.12));border:0;border-radius:14px;padding:10px 6px;display:grid;gap:2px;justify-items:center;cursor:pointer;min-height:60px}.ia-b b{font-size:22px;line-height:1.1}.ia-b span{font-size:13px}.ia-b[aria-expanded=true]{outline:2px solid currentColor;outline-offset:-2px}.ia-r{padding:12px 0;border-top:1px solid rgba(120,120,128,.22);display:grid;gap:3px}.ia-r .chips{margin-top:6px}.ia p{margin:8px 0}';
  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({ id: 'ideas', ver: 'ideas-1.0 (2026-12-22)', views: {}, init: function (M) { if (M.BUILT && !M.BUILT.some(function (b) { return /Gym tools/.test(b[0]); })) M.BUILT.splice(2, 0, ['Gym tools: rest timer, plate calculator, fix a logged weight, weight and waist lines, backup file', 'Health \u203a VamFit, under the workout', 'health'], ['Money right now, best time to do something, My stores and Returns in Deals', 'Money, Horoscope and Deals', 'money'], ['Shaolin + Japanese practice, matched to each gym day', 'Home \u203a Today, and Health \u203a VamFit', 'home']);
    if (!document.getElementById('ia-css')) { var s = document.createElement('style'); s.id = 'ia-css'; s.textContent = CSS; document.head.appendChild(s); } } });
})();
