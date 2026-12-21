/* Mana Illu add-on: Tools + Discover in one tab, a link box for every app, and Deals (Duet optimize, 2026-12-21).
   Rules and lists only: no Claude, no paid service, nothing runs on a timer. Every store link is the store's own site,
   checked by hand on 2026-12-21. Links you save go into the app's own saved edits (same place as your other additions),
   so phone and laptop see the same list. Change a list below and nothing else needs to change. */
(function () {
  'use strict';
  var VER = 'deals-links-1.1 (2026-12-21)';

  // ---- 1. Apps a link can be for. New app = one row. ----
  var APPS = [['auto', 'Let Mana decide'], ['tools', 'Tools and ideas'], ['home', 'Home'], ['health', 'Health'], ['vamfit', 'VamFit (exercise)'],
    ['food', 'Food and supper menu'], ['money', 'Money'], ['tax', 'Tax'], ['deals', 'Deals'], ['notes', 'Study Notes'], ['jy', 'Horoscope'],
    ['poker', 'Poker coach'], ['vibha', 'Vibha\u2019s app'], ['jeevika', 'Jeevika\u2019s app'], ['other', 'Somewhere else']];
  // ---- 2. Auto-route when no app is picked: first row that matches the link or your note wins. New rule = one row. ----
  var ROUTES = [
    ['poker', /poker|hold.?em|wsop/],
    ['deals', /coupon|promo|deal|sale\b|clearance|costco|\bross\b|h-e-b|\bheb\b|walmart|target\.com|camelcamelcamel|slickdeals|gasbuddy|gas price|amazon\.com\/(dp|gp)|price drop|cashback/],
    ['vamfit', /workout|exercise|yoga|fitness|stretch|\bgym\b|running|shaolin|tai.?chi|vamfit|squat|plank|cardio|hiit|mobility|pushup|push-up/],
    ['food', /recipe|cook|supper|dinner|lunch|breakfast|\bmeal|curry|\bdal\b|sambar|biryani|pappu|rasam|kitchen|tiffin/],
    ['jy', /horoscope|panchang|raasi|rasi\b|nakshatra|astrolog|jyotish|muhurtham/],
    ['tax', /\btax|irs\.gov|1099|w-2|1040|fbar/],
    ['money', /401k|401\(k\)|\b529\b|invest|fidelity|vanguard|budget|credit card|mortgage|savings|stock/],
    ['health', /doctor|health|blood pressure|diabetes|sugar|cholesterol|aetna|medicine|ayurved|sleep/],
    ['vibha', /\bsat\b|college|scholarship|\butd\b|fafsa|admission|mechanical engineering/],
    ['jeevika', /pre-?ap|biology|9th grade|freshman|medical school|hosa|premed|pre-med/],
    ['notes', /\bsop\b|lesson|course|tutorial|lecture|study notes|s\/4hana|sap\b/],
    ['tools', /./]];
  // ---- 3. Links you already sent in chat (12/21), so nothing is lost. Read-only here. ----
  var SEED = [
    { url: 'https://www.youtube.com/watch?v=xrNpxpGz_os', app: 'tools', t: 'Mana Illu ideas: follow the host' },
    { url: 'https://www.youtube.com/watch?v=0bl_cwNGVmM&t=405s', app: 'tools', t: 'Mana Illu ideas: follow the host' },
    { url: 'https://www.youtube.com/watch?v=O1RKLfkY_Xg&t=59s', app: 'vamfit', t: 'New exercise ideas from the host' },
    { url: 'https://pureusadeals.com/', app: 'deals', t: 'Deal site you liked (make Deals better than this)' },
    { url: 'https://camelcamelcamel.com/', app: 'deals', t: 'Amazon price history site' }];

  // ---- 4. Deals data. Store pages are the stores' own. Dates come from rules, never typed in. ----
  var COSTCO = [ // gas hours from each warehouse page on costco.com, read 2026-12-21
    { n: 'Costco East Plano', a: '3800 N Central Expy, Plano, TX 75074', u: 'https://www.costco.com/warehouse-locations/e-plano-tx-664.html' },
    { n: 'Costco West Plano', a: '1701 Dallas Pkwy, Plano, TX 75093', u: 'https://www.costco.com/warehouse-locations/w-plano-tx-684.html' },
    { n: 'Costco Frisco', a: '11220 Dallas Pkwy, Frisco, TX 75033', u: 'https://www.costco.com/warehouse-locations/frisco-tx-1097.html' }];
  var GAS_HOURS = ['6 AM to 7:30 PM', '6 AM to 10 PM', '6 AM to 10 PM', '6 AM to 10 PM', '6 AM to 10 PM', '6 AM to 10 PM', '6 AM to 8:30 PM']; // Sun..Sat
  var GASBUDDY = 'https://www.gasbuddy.com/gasprices/texas/plano';
  var STORES = [
    { n: 'Costco', why: 'You shop here. The savings change each month in the warehouse.', l: [['This month\u2019s warehouse savings', 'https://www.costco.com/warehouse-savings.html']] },
    { n: 'H-E-B', why: 'You shop here. Clip digital coupons in the H-E-B app or site before you go.', l: [['Weekly ad', 'https://www.heb.com/weekly-ads/weeklyadlanding.jsp'], ['How digital coupons work', 'https://www.heb.com/help/savings/what-are-digital-coupons'], ['Clearance', 'https://www.heb.com/category/clearance/2864/427806']] },
    { n: 'Ross', why: 'In store only (no online shop). Clearance has pink tags; new markdowns land on Mondays in January.', l: [['Ross stores near home', 'https://www.google.com/maps/search/?api=1&query=Ross+Dress+for+Less+near+Plano+TX+75025']] }];
  function lastDow(y, m, dow) { var d = new Date(y, m + 1, 0); while (d.getDay() !== dow) d.setDate(d.getDate() - 1); return d; }
  function nthDow(y, m, dow, n) { var d = new Date(y, m, 1); while (d.getDay() !== dow) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var EVENTS = [ // [name, rule(year) -> [start, end], note, link text, link]
    ['Ross 49\u00a2 day', function (y) { var d = lastDow(y, 0, 1); return [d, d]; },
      'Last Monday of January, the final markdown of Ross\u2019s January clearance (2025: Jan 27, 2026: Jan 26). Ross never announces it, so it is a pattern, not a promise. Look for pink tags; about 1 in 10 clearance items, go early.', 'Ross stores near home', 'https://www.google.com/maps/search/?api=1&query=Ross+Dress+for+Less+near+Plano+TX+75025'],
    ['Texas tax-free: emergency supplies', function (y) { var m = lastDow(y, 3, 1); return [add(m, -2), m]; },
      'Saturday to the last Monday in April: generators, batteries, flashlights and more with no sales tax.', 'Texas Comptroller rules', 'https://comptroller.texas.gov/taxes/publications/98-1017.php'],
    ['Texas tax-free: ENERGY STAR and water-saving', function (y) { var m = lastDow(y, 4, 1); return [add(m, -2), m]; },
      'Memorial Day weekend, Saturday to Monday: ENERGY STAR appliances, ceiling fans, water-efficient items.', 'Texas Comptroller rules', 'https://comptroller.texas.gov/taxes/publications/96-1331.php'],
    ['Texas tax-free weekend (school clothes and supplies)', function (y) { var f = add(nthDow(y, 7, 1, 4), -17); return [f, add(f, 2)]; },
      'Friday to Sunday in August: most clothing, shoes, backpacks and school supplies under $100 each.', 'Texas Comptroller rules', 'https://comptroller.texas.gov/taxes/publications/98-490/'],
    ['Black Friday and Cyber Monday', function (y) { var f = add(nthDow(y, 10, 4, 4), 1); return [f, add(f, 3)]; },
      'The day after Thanksgiving through Monday. Check the price history of a big buy first (box below).', '', '']];

  // ---- helpers ----
  var M, CSS_DONE = false, LIVE = null, LIVE_TRIED = false;
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function isoD(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmt(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function appName(k) { var r = APPS.filter(function (a) { return a[0] === k; })[0]; return r ? r[1] : 'Tools and ideas'; }
  function route(text) { var s = String(text || '').toLowerCase(); for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i][1].test(s)) return ROUTES[i][0]; return 'tools'; }
  function nextEvent(rule, t0) { var y = t0.getFullYear(), r = rule(y); if (r[1] < t0) r = rule(y + 1); return r; }
  function events(t0) { return EVENTS.map(function (e) { var r = nextEvent(e[1], t0); return { n: e[0], s: r[0], e: r[1], note: e[2], lt: e[3], lu: e[4] }; }).sort(function (a, b) { return a.s - b.s; }); }
  function when(ev, t0) { var d = Math.round((ev.s - t0) / 864e5); if (d <= 0 && ev.e >= t0) return 'On now'; if (d === 1) return 'Tomorrow'; return 'In ' + d + ' days'; }
  // Checks a pasted link. Returns {ok, url, why}. Same idea as the Scam checker: short, odd or look-alike links are stopped.
  function check(raw) {
    var s = String(raw || '').trim().replace(/^<|>$/g, ''), u;
    if (!s) return { ok: false, why: '' };
    if (/^www\./i.test(s)) s = 'https://' + s;
    try { u = new URL(s); } catch (e) { return { ok: false, why: 'Not a link' }; }
    if (u.protocol !== 'https:') return { ok: false, why: 'Use the https link' };
    var h = u.hostname.toLowerCase();
    if (u.username || u.password || s.indexOf('@') > 0 && s.indexOf('@') < s.indexOf(h)) return { ok: false, why: 'Link hides its real site, not saved' };
    if (/^\d+(\.\d+){3}$/.test(h) || h.indexOf('.') < 0) return { ok: false, why: 'Not a normal web address' };
    if (/(^|\.)xn--/.test(h)) return { ok: false, why: 'Look-alike letters in the address, not saved' };
    if (/^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|cutt\.ly|rb\.gy|shorturl\.at)$/.test(h)) return { ok: false, why: 'Short link: open it once and paste the full address' };
    if (u.href.length > 300) return { ok: false, why: 'Link is too long to keep (over 300 characters)' };
    return { ok: true, url: u.href };
  }
  function mine() { return (M.S.edits.add || []).filter(function (a) { return a.kind === 'link'; }); }
  function allLinks() { var m = mine().map(function (a) { return { id: a.id, url: a.url, app: a.area, t: a.t, d: a.d, mine: true }; });
    return m.reverse().concat(SEED.filter(function (s) { return !m.some(function (x) { return x.url === s.url; }); }).map(function (s) { return { url: s.url, app: s.app, t: s.t, d: '2026-12-21', seed: true }; })); }
  function saveLinks(text, app, note) {
    var lines = String(text || '').split(/[\s,]+/).filter(Boolean), have = mine(), res = { added: [], bad: [], dup: 0 }, d = isoD(today());
    lines.slice(0, 20).forEach(function (l, i) {
      var c = check(l); if (!c.ok) { if (c.why) res.bad.push(l.slice(0, 60) + ' (' + c.why + ')'); return; }
      if (have.concat(res.added).some(function (x) { return x.url === c.url; })) { res.dup++; return; }
      var a = app === 'auto' || !app ? route(c.url + ' ' + note) : app;
      res.added.push({ id: 'lk-' + Date.now().toString(36) + i, kind: 'link', url: c.url, area: a, t: String(note || '').trim().slice(0, 120) || host(c.url), g: 'Link you saved', d: d, v: app === 'auto' || !app ? 'auto' : 'picked' });
    });
    if (have.length + res.added.length > 150) { res.bad.push('You have 150 links saved, the most Mana keeps in one place'); res.added = []; }
    if (res.added.length) { M.S.edits.add = (M.S.edits.add || []).concat(res.added); M.save(); }
    return res;
  }
  function css() {
    if (CSS_DONE) return; CSS_DONE = true;
    var s = document.createElement('style'); s.id = 'mx-css';
    s.textContent = '.mx-tag{display:inline-block;font-size:12px;font-weight:650;padding:2px 9px;border-radius:999px;background:var(--acs,#e0e7ff);color:var(--ac,#4f46e5)}' +
      '.mx-row{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:10px 0;border-top:1px solid var(--ln)}.mx-row:first-of-type{border-top:0}' +
      '.mx-row>div{min-width:0;flex:1}.mx-url{font-size:13px;color:var(--mu);overflow-wrap:anywhere}.mx-big{font-size:28px;font-weight:700;line-height:1.1}' +
      '.mx-f textarea,.mx-f input,.mx-f select{width:100%;box-sizing:border-box;border:1px solid var(--ln);border-radius:12px;padding:10px 12px;background:var(--soft);margin:4px 0 10px;font-size:16px}' +
      '.mx-f label{display:block;font-size:14px;font-weight:600}.mx-ok{color:var(--g,#16a34a)}.mx-warn{color:var(--r,#dc2626)}.mx-code{font-family:ui-monospace,Menlo,monospace;background:var(--soft);border:1px dashed var(--ln);padding:2px 8px;border-radius:8px}';
    document.head.appendChild(s);
  }
  function E() { return M.el.apply(null, arguments); }

  // ---- link box (used in the dialog, in Tools and in Deals) ----
  function linkForm(fixed, done) {
    var ta = E('textarea'); ta.rows = 3; ta.placeholder = 'Paste one or more links (https), one per line'; ta.setAttribute('aria-label', 'Links');
    var sel = E('select'); sel.setAttribute('aria-label', 'Which app');
    APPS.forEach(function (a) { var o = E('option', '', a[1]); o.value = a[0]; sel.append(o); }); sel.value = fixed || 'auto';
    var note = E('input'); note.placeholder = 'What is it for? (optional, helps Mana pick the app)'; note.setAttribute('aria-label', 'Note');
    var msg = E('p', 'mu'); msg.setAttribute('aria-live', 'polite');
    ta.oninput = note.oninput = function () { if (sel.value !== 'auto') { msg.textContent = ''; return; } var c = check(ta.value.split(/\s+/)[0]); msg.textContent = c.ok ? 'Mana would put this in: ' + appName(route(c.url + ' ' + note.value)) : (c.why || ''); };
    sel.onchange = ta.oninput;
    var go = M.on(E('button', 'btn', M.ico('link'), 'Save link'), function () {
      var r = saveLinks(ta.value, sel.value, note.value);
      msg.className = 'mu ' + (r.added.length ? 'mx-ok' : 'mx-warn');
      msg.textContent = (r.added.length ? 'Saved ' + r.added.length + ': ' + r.added.map(function (a) { return appName(a.area); }).join(', ') + '. ' : '') + (r.dup ? r.dup + ' already saved. ' : '') + (r.bad.length ? 'Not saved: ' + r.bad.join('; ') : '') || 'Paste a link first.';
      if (r.added.length) { ta.value = ''; note.value = ''; if (done) done(r); }
    });
    return E('div', 'mx-f', E('label', '', 'Link', ta), E('label', '', 'For which app', sel), E('label', '', 'Note', note), E('div', 'chips', go), msg);
  }
  function linkList(filter, max) {
    var L = allLinks().filter(function (x) { return !filter || x.app === filter; }), shown = L.slice(0, max || 50);
    if (!L.length) return M.empty ? M.empty('No links saved yet.') : E('p', 'mu', 'No links saved yet.');
    return E('div', 'card pad', shown.map(function (x) {
      var rm = x.mine ? M.on(E('button', 'chip q', 'Remove'), function () { M.S.edits.add = M.S.edits.add.filter(function (a) { return a.id !== x.id; }); M.save(); M.draw(); }) : E('span', 'mu', 'From chat');
      return E('div', 'mx-row', E('div', '', M.out(x.url, x.t || host(x.url), 'ttl'), E('div', 'mx-url', host(x.url) + ' \u00b7 ' + (x.d || '')), E('span', 'mx-tag', appName(x.app))), rm);
    }), L.length > shown.length ? E('p', 'mu', (L.length - shown.length) + ' more saved.') : null);
  }
  function openLink(fixed) {
    var d = M.q('dlg'); if (!d) return;
    d.replaceChildren(E('h3', '', 'Save a link for Mana Illu'), E('p', 'mu', 'Found a video or page that could make an app better? Paste it. Pick the app, or leave it on Let Mana decide. Saved links are read when new ideas are worked out.'),
      linkForm(fixed, function () { setTimeout(function () { if (d.open) d.close(); M.draw(); }, 900); }), E('div', 'chips', M.on(E('button', 'btn s', 'Close'), function () { d.close(); })));
    d.showModal();
  }

  // ---- install card (real app on laptop and phone) ----
  function standalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function installCard() {
    if (standalone()) return null;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), P = window.MANA_INSTALL, msg = E('p', 'mu');
    var body = P ? [E('p', '', 'Put Mana Illu on this computer as its own app: own window, Start menu and taskbar icon, opens without the browser bar.'), E('div', 'chips', M.on(E('button', 'btn', 'Install Mana Illu'), function () { P.prompt(); P.userChoice.then(function (c) { msg.textContent = c && c.outcome === 'accepted' ? 'Installed. Open it from the Start menu or taskbar.' : 'Not installed. You can tap Install again any time.'; window.MANA_INSTALL = null; }); })), msg]
      : ios ? [E('p', '', 'On iPhone: tap Share, then Add to Home Screen. Mana Illu then opens full screen like an app.')]
        : [E('p', '', 'On a laptop: open this page in Microsoft Edge or Chrome, then menu \u22ef \u203a Apps (Edge) or Cast, save and share (Chrome) \u203a Install. It becomes its own app with a Start menu icon.')];
    return E('section', 'card pad', E('b', '', 'Make Mana Illu a real app on this device'), body);
  }

  // ---- Today tile for the iPhone Home Screen (free Scriptable app, no Claude) ----
  var TILE = 'const fm = FileManager.local(), path = fm.joinPath(fm.documentsDirectory(), "mana-today.js");\nlet code = null;\ntry { const r = new Request("https://vamshijogim.github.io/mana-illu/widget/today.js"); r.timeoutInterval = 10; code = await r.loadString(); if (code.indexOf("MANA_TODAY") >= 0) fm.writeString(path, code); else code = null; } catch (e) {}\nif (!code && fm.fileExists(path)) code = fm.readString(path);\nif (code) await eval("(async () => {\\n" + code + "\\n})()"); else { const w = new ListWidget(); w.addText("Mana Illu: no internet yet"); Script.setWidget(w); Script.complete(); }\n';
  function tileCard() {
    var msg = E('p', 'mu'), pre = E('pre', 'mu', TILE);
    pre.style.cssText = 'white-space:pre-wrap;word-break:break-all;font-size:11px;max-height:7em;overflow:auto';
    return E('section', 'card pad', E('b', '', 'Today tile on your iPhone Home Screen'),
      E('p', '', 'Shows Costco gas open or closed, the next deal day and a To do button. Free, no Claude, updates by itself.'),
      E('p', 'mu', 'Once: get the free Scriptable app, tap Copy below, in Scriptable tap + and paste, then add a Scriptable widget and pick that script.'),
      E('div', 'chips', M.on(E('button', 'btn', 'Copy tile code'), function () {
        var done = function () { msg.textContent = 'Copied. Paste it into a new script in Scriptable.'; };
        try { navigator.clipboard.writeText(TILE).then(done, function () { msg.textContent = 'Press and hold the code below, then Copy.'; }); } catch (e) { msg.textContent = 'Press and hold the code below, then Copy.'; }
      })), msg, pre);
  }

  // ---- Tools: one tab ----
  var oldTools, oldIdeas;
  function toolsView() {
    var t = [], i = [];
    try { t = oldTools() || []; } catch (e) { console.log('tools', e); }
    try { i = oldIdeas() || []; } catch (e) { console.log('ideas', e); }
    t = t.filter(Boolean); i = i.filter(Boolean);
    var k = -1; i.forEach(function (n, j) { if (k < 0 && n.tagName === 'H2' && /Tools built for you/.test(n.textContent)) k = j; });
    var moved = k >= 0 ? i.splice(k, 2) : [];
    return [E('p', 'mu', 'One place now. Use now = helpers that work today. Ideas and news = what the morning job found in your videos and AI news; when an idea gets built, it moves up to Use now.'),
      E('div', 'chips', M.on(E('button', 'chip', M.ico('link'), 'Save a link for any app'), function () { openLink(); }), M.on(E('button', 'chip', 'Go to Ideas and news'), function () { var h = document.getElementById('mx-ideas'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); })),
      installCard(), tileCard(), M.h2('Use now')].concat(t, moved, [(function () { var h = M.h2('Ideas and news'); h.id = 'mx-ideas'; return h; })()], i, [M.h2('Links you saved'), linkList(null, 30)]);
  }

  // ---- Deals ----
  function gasCard(t0) {
    var md = t0.getMonth() * 100 + t0.getDate(), closed = md === 1125 || md === 1, hrs = closed ? 'Closed today (Christmas and New Year\u2019s Day)' : 'Gas today ' + GAS_HOURS[t0.getDay()];
    var live = LIVE && LIVE.gas || null;
    return E('section', 'card pad', E('b', '', 'Gas near home \u00b7 Costco first'),
      live && live.tx ? E('div', 'rt', E('div', '', E('div', 'mx-big', '$' + live.tx.price), E('div', 'mu', 'Texas average, regular, week of ' + live.tx.week + ' (U.S. Energy Information Administration)'))) : null,
      COSTCO.map(function (c) { return E('div', 'mx-row', E('div', '', E('b', '', c.n), E('div', 'mu', c.a + ' \u00b7 ' + hrs)), E('div', 'chips', M.out(c.u, 'Costco page', 'chip'), M.out('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.a), 'Directions', 'chip'))); }),
      E('div', 'mx-row', E('div', '', E('b', '', 'Lowest price anywhere in Plano right now'), E('div', 'mu', 'GasBuddy lists every station by price, updated by drivers through the day. Costco needs your membership card at the pump.')), M.out(GASBUDDY, 'See lowest', 'chip')));
  }
  function eventsBlock(t0) {
    return E('div', 'list', events(t0).map(function (ev) {
      var same = ev.s.getTime() === ev.e.getTime();
      return E('section', 'card pad', E('div', 'rt', E('div', '', E('b', '', ev.n), E('div', 'mu', fmt(ev.s) + (same ? '' : ' to ' + fmt(ev.e)))), E('span', 'mx-tag', when(ev, t0))),
        E('p', 'mu', ev.note), ev.lu ? E('div', 'chips', M.out(ev.lu, ev.lt, 'chip')) : null);
    }));
  }
  function storesBlock() {
    return E('div', 'list', STORES.map(function (s) { return E('section', 'card pad', E('b', '', s.n), E('p', 'mu', s.why), E('div', 'chips', s.l.map(function (l) { return M.out(l[1], l[0], 'chip'); })), E('div', 'mx-url', 'Opens ' + host(s.l[0][1]))); }));
  }
  function amazonBox() {
    var f = E('input'); f.placeholder = 'Paste an Amazon product link'; f.setAttribute('aria-label', 'Amazon link');
    var o = E('div', 'chips'), m = E('p', 'mu');
    var run = function () {
      o.replaceChildren(); var c = check(f.value), a = c.ok ? /(?:\/dp\/|\/gp\/product\/|\/gp\/aw\/d\/)([A-Z0-9]{10})/i.exec(c.url) : null;
      if (!f.value.trim()) { m.textContent = ''; return; }
      if (!c.ok) { m.textContent = c.why; return; }
      if (!/(^|\.)amazon\.com$/.test(new URL(c.url).hostname)) { m.textContent = /a\.co$|amzn\.to$/.test(new URL(c.url).hostname) ? 'Short Amazon link: open it once and paste the full address.' : 'That is not an amazon.com link.'; return; }
      if (!a) { m.textContent = 'Could not find the product code in that link. Open the product page and copy its address.'; return; }
      var id = a[1].toUpperCase(); m.textContent = 'Product ' + id + '. See if today\u2019s price is a real low before you buy:';
      o.append(M.out('https://camelcamelcamel.com/product/' + id, 'Price history', 'chip'), M.out('https://www.amazon.com/dp/' + id, 'Open on Amazon (clean link)', 'chip'));
    };
    f.oninput = run;
    return E('section', 'card pad mx-f', E('b', '', 'Is this Amazon price a real deal?'), f, m, o);
  }
  function liveBlock() {
    if (!M.cloud) return null;
    if (!LIVE_TRIED) { LIVE_TRIED = true; try { google.script.run.withSuccessHandler(function (r) { if (r && typeof r === 'object') { LIVE = r; if (M.view() === 'deals') M.draw(); } }).withFailureHandler(function () {}).deals(); } catch (e) {} }
    var L = LIVE && Array.isArray(LIVE.deals) ? LIVE.deals.filter(function (x) { return x && check(x.url).ok; }).slice(0, 12) : [];
    if (!L.length) return null;
    return [M.h2('Live deals for your stores'), E('div', 'card pad', L.map(function (x) {
      return E('div', 'mx-row', E('div', '', M.out(x.url, String(x.t || '').slice(0, 140), 'ttl'), E('div', 'mx-url', (x.store ? x.store + ' \u00b7 ' : '') + host(x.url) + (x.src ? ' \u00b7 found on ' + x.src : '')),
        x.code ? E('div', '', 'Code ', E('span', 'mx-code', String(x.code).slice(0, 30)), ' ', M.copyBtn ? M.copyBtn(function () { return x.code; }) : null) : null));
    }), E('p', 'mu', 'Prices and codes come from the deal post. Check the price at checkout before you pay.'))];
  }
  function dealsView() {
    var t0 = today();
    return [E('p', 'mu', 'Deals near home (Plano 75025). Every link opens the store\u2019s own site. A code shows only when a deal post lists one.'),
      M.h2('Gas'), gasCard(t0), M.h2('Coming up'), eventsBlock(t0)].concat(liveBlock() || [], [M.h2('Your stores'), storesBlock(), M.h2('Price check'), amazonBox(),
      M.h2('Deal links you saved'), E('div', 'card pad', linkForm('deals')), linkList('deals', 20)]);
  }

  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({
    id: 'deals-links', ver: VER, titles: { deals: 'Deals' },
    views: { deals: dealsView },
    nav: function (list) { var out = list.filter(function (x) { return x[0] !== 'ideas'; }); if (!out.some(function (x) { return x[0] === 'deals'; })) { var at = out.map(function (x) { return x[0]; }).indexOf('tools'); out.splice(at < 0 ? out.length : at + 1, 0, ['deals', 'Deals']); } return out; },
    open: function (v) { if (v === 'link') { openLink(); return true; } return false; },
    init: function (m) {
      M = m; css();
      if (!M.P.deals) M.P.deals = 'M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM8 8.5a1.5 1.5 0 1 0 0-.01';
      if (!M.P.link) M.P.link = 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1';
      oldTools = M.V.tools; oldIdeas = M.V.ideas;
      if (oldTools && oldIdeas) { M.V.tools = function () { return toolsView(); }; M.V.ideas = M.V.tools; }
      if (M.BUILT) M.BUILT.forEach(function (b) { if (b[2] === 'ideas') { b[2] = 'tools'; b[1] = String(b[1]).replace('Discover, further down', 'Tools, under Ideas and news'); } if (b[2] === 'tools' && b[1] === 'Tools') b[1] = 'Tools, under Use now'; });
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83c\udff7 Deals: Costco gas first, lowest gas in Plano, Ross 49\u00a2 day, Texas tax-free weekends, Amazon price check', 'Deals', 'deals'], ['\ud83d\udd17 Save a link for any app', 'Link button at the top', 'tools']);
      var addB = M.q('add');
      if (addB && !M.q('mxlink')) { var b = M.el('button', 'ib'); b.id = 'mxlink'; b.setAttribute('aria-label', 'Save a link'); b.append(M.ico('link')); M.on(b, function () { openLink(); }); addB.before(b); }
    },
    _test: { route: route, check: check, events: events, nextEvent: nextEvent, EVENTS: EVENTS, saveLinks: saveLinks, APPS: APPS, ROUTES: ROUTES, setM: function (m) { M = m; } }
  });
})();
