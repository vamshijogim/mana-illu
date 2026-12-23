/* Mana Illu add-on: Tools + Discover in one tab, a link box for every app, and Deals (Duet optimize, 2026-12-21).
   Rules and lists only: no Claude, no paid service, nothing runs on a timer. Every store link is the store's own site,
   checked by hand on 2026-12-21. Links you save go into the app's own saved edits (same place as your other additions),
   so phone and laptop see the same list. Change a list below and nothing else needs to change. */
(function () {
  'use strict';
  var VER = 'deals-links-3.0 (2026-12-22)';

  // ---- 1. Apps a link can be for. New app = one row. ----
  var APPS = [['auto', 'Let Mana decide'], ['tools', 'Tools and ideas'], ['home', 'Home'], ['jobs', 'To do'], ['coming', 'Coming up'], ['health', 'Health'], ['vamfit', 'VamFit (exercise)'],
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
    s.textContent = 'a.dx-src{display:inline-flex;align-items:center;min-height:44px;padding:0 8px}#main h2{scroll-margin-top:calc(var(--jt,60px) + 62px)}.list.w>.dl{display:flex;flex-direction:column;align-items:flex-start;margin-bottom:0}.dl-top{width:100%}.dl .chips{margin-top:auto}.dl-top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.dl-top .mx-tag{margin-left:auto}.dl-p{font-size:28px;font-weight:700;line-height:1.15}.dl-t{display:block;margin:4px 0 2px}.dl-w{font-size:15px;margin-bottom:10px}.dl .mx-url{margin-top:8px}.dl .mx-url a{color:inherit;text-decoration:underline}.dl-c{margin:8px 0 12px}.dl-c .chip[aria-pressed=true]{background:var(--fg,#1c1c1e);color:var(--bg,#fff)}.dl-m{margin-bottom:12px}.dl-m summary{font-weight:650;cursor:pointer;min-height:28px}.mx-tag{display:inline-block;font-size:12px;font-weight:650;padding:2px 9px;border-radius:999px;background:var(--acs,#e0e7ff);color:var(--ac,#4f46e5)}' +
      '.mx-row{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:10px 0;border-top:1px solid var(--ln)}.mx-row:first-of-type{border-top:0}' +
      '.mx-row>div{min-width:0;flex:1}.mx-url{font-size:13px;color:var(--mu);overflow-wrap:anywhere}.mx-big{font-size:28px;font-weight:700;line-height:1.1}' +
      '.mx-f textarea,.mx-f input,.mx-f select{width:100%;box-sizing:border-box;border:1px solid var(--ln);border-radius:12px;padding:10px 12px;background:var(--soft);margin:4px 0 10px;font-size:16px}' +
      '.mx-f label{display:block;font-size:14px;font-weight:600}.mx-ok{color:var(--g,#16a34a)}.mx-warn{color:var(--r,#dc2626)}.mx-code{font-family:ui-monospace,Menlo,monospace;background:var(--soft);border:1px dashed var(--ln);padding:2px 8px;border-radius:8px}' +
      '.dx-bar{display:flex;gap:12px;align-items:center;margin:4px 0 10px}.dx-q{flex:1;min-width:0;max-width:420px;box-sizing:border-box;border:1px solid var(--ln);border-radius:12px;padding:11px 14px;font-size:16px;background:var(--soft);color:inherit}.dx-tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none;scroll-margin-top:calc(var(--jt,60px) + 8px)}.dx-tabs::-webkit-scrollbar{display:none}.dx-tabs .chip{flex:none}.dx-tabs .chip[aria-pressed=true]{background:var(--ac,#4f46e5);border-color:var(--ac,#4f46e5);color:var(--card,#fff)}' +
      '.dx-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:26px 0 10px}.dx-head h2{margin:0;font-size:20px}.dx-head p{margin:2px 0 0;font-size:14px}.dx-body>.dx-head:first-child{margin-top:8px}.dx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(248px,1fr));gap:12px}.dx-card{display:flex;flex-direction:column;align-items:flex-start;gap:7px;padding:16px;margin:0;min-width:0}.dx-top{display:flex;width:100%;gap:8px;justify-content:space-between;align-items:center}.dx-shop{font-size:13px;font-weight:650;color:var(--mu)}' +
      '.dx-t{line-height:1.3;overflow-wrap:anywhere}.dx-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.dx-p{font-size:26px;font-weight:700;line-height:1.1}.dx-p.sm{font-size:19px}.dx-save{font-size:14px;font-weight:650;color:var(--g,#15803d)}.dx-n{font-size:13px;line-height:1.45;color:var(--mu)}.dx-n a{color:inherit;text-decoration:underline}.dx-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px}.dx-end{margin-top:auto}.dx-tag{flex:none;font-size:12px;font-weight:650;padding:3px 9px;border-radius:999px;border:1px solid var(--ln);color:var(--mu);white-space:nowrap}.dx-tag.hot,.dx-tag.ok{border-color:transparent}.dx-tag.hot{background:#fef3c7;color:#92400e}.dx-tag.ok{background:#dcfce7;color:#166534}' +
      '.dx-code{display:inline-flex;gap:12px;align-items:center;border:1.5px dashed var(--ac,#4f46e5);border-radius:10px;background:none;color:inherit;padding:9px 13px;font:inherit;cursor:pointer;min-height:44px;max-width:100%}.dx-code b{font-size:15px;min-width:0;font-family:ui-monospace,Menlo,monospace;letter-spacing:.04em;overflow-wrap:anywhere}.dx-code span{flex:none;font-size:13px;font-weight:650;color:var(--ac,#4f46e5)}.dx-use{display:flex;flex-direction:column;gap:5px;font-size:13px;color:var(--mu)}.dx-on{display:flex;flex-direction:column;gap:1px;font-size:14px;line-height:1.35;padding:3px 0}.dx-on a{color:inherit;text-decoration:underline;text-underline-offset:2px}' +
      '.dx-gas{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:26px;padding:20px;margin:0 0 8px}.dx-hero{display:flex;flex-direction:column;align-items:flex-start;gap:6px}.dx-hero p{margin:0}.dx-big{font-size:46px;font-weight:750;line-height:1;letter-spacing:-.02em}.dx-row{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--ln)}.dx-list>.dx-row:first-child{border-top:0;padding-top:0}.dx-row>div:not(.dx-when){flex:1;min-width:0;overflow-wrap:anywhere}.dx-rp{font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}.dx-when{flex:0 0 104px;font-size:13px;font-weight:650}.dx-more{margin-top:10px}.dx-place{display:flex;gap:14px;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:12px}.dx-old{border-left:4px solid #d97706;margin-bottom:10px}.dx-try{margin-top:12px}' +
      '#main:has(.dx-bar) .jump,body:has(.dx-bar) .find{display:none}.dx-act{align-items:center}.dx-body>.dx-list{margin-bottom:0}' +
      '@media(max-width:720px){.dx-sw{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.dx-sw .chip{flex:none}.dx-grid.dx-strip{display:flex;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;margin:0 -16px;padding:2px 16px 8px;scroll-padding:16px}.dx-strip .dx-card{flex:0 0 74%;scroll-snap-align:start}.dx-strip .dx-card:only-child{flex-basis:100%}.dx-gas{grid-template-columns:minmax(0,1fr);gap:16px;padding:16px}.dx-grid{grid-template-columns:minmax(0,1fr);gap:10px}.dx-when{flex-basis:78px}.dx-big{font-size:40px}}';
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

  // ---- Deal days in the phone's own Calendar app and widget (nothing to install) ----
  var ICS = 'https://vamshijogim.github.io/mana-illu/deals.ics';
  function calCard() {
    var msg = E('p', 'mu'), a = E('a', 'btn', 'Add deal days to my Calendar');
    a.href = ICS.replace(/^https:/, 'webcal:');
    return E('section', 'card pad', E('b', '', 'Deal days in your Calendar'),
      E('p', '', 'Ross 49\u00a2 day, Texas tax-free weekends, Black Friday and Costco gas closed days show in your phone\u2019s own Calendar and its Home Screen widget. Nothing to install; dates update by themselves every year.'),
      E('div', 'chips', a, M.on(E('button', 'btn', 'Copy calendar link'), function () {
        var done = function () { msg.textContent = 'Copied. In Outlook: Add calendar \u203a From internet, paste.'; };
        try { navigator.clipboard.writeText(ICS).then(done, function () { msg.textContent = ICS; }); } catch (e) { msg.textContent = ICS; }
      })), msg);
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
    return [E('p', 'mu', 'Use now = tools that work today. Ideas and news = what the morning run found for you to decide on.'),
      E('div', 'chips', M.on(E('button', 'chip', M.ico('link'), 'Save a link for any app'), function () { openLink(); }), M.on(E('button', 'chip', 'Go to Ideas and news'), function () { var h = document.getElementById('mx-ideas'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); })),
      window.MANA_IDEAS && window.MANA_IDEAS.top || null, M.h2('Use now')].concat(t, moved, [installCard(), calCard(), (function () { var h = M.h2('Ideas and news'); h.id = 'mx-ideas'; return h; })()], i, [M.h2('Links you saved'), linkList(null, 30)]).filter(Boolean);
  }

  // ---- Deals ----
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
  // ---- Real deals with price, place and link (Vamshi 12/22: "publish along with price and location, link"). List: deals.json in this repo.
  // Every row has the date its price was read. A row leaves the page after its end date, or 5 days after that reading if it has none.
  var DEALS_URL = 'https://vamshijogim.github.io/mana-illu/deals.json', FOUND = null, FTRY = 0;
  var PLACES = { costco: ['Costco', '3800 N Central Expy, Plano (also West Plano, Frisco)', 'Costco 3800 N Central Expy Plano TX 75074'], heb: ['H-E-B Plano', '6001 Preston Rd, Plano', 'H-E-B 6001 Preston Rd Plano TX 75093'],
    patel: ['Patel Brothers', '6205 Coit Rd, Suite 201, Plano', 'Patel Brothers 6205 Coit Rd Plano TX'], bazaar: ['India Bazaar', '832 W Spring Creek Pkwy, Plano', 'India Bazaar 832 W Spring Creek Pkwy Plano TX 75023'], mandi: ['Desi Mandi', '420 E Round Grove Rd, Unit 700, Lewisville', 'Desi Mandi 420 E Round Grove Rd Lewisville TX 75067'],
    kroger: ['Kroger', 'your nearest store', 'Kroger near Plano TX 75025'], tomthumb: ['Tom Thumb', 'your nearest store', 'Tom Thumb near Plano TX 75025'], aldi: ['Aldi', 'your nearest store', 'Aldi near Plano TX 75025'],
    bestbuy: ['Best Buy Plano', '2800 N Central Expy, Plano', 'Best Buy 2800 N Central Expy Plano TX 75074'], amazon: ['Amazon', 'Online, delivered', ''] };
  function usd(n) { return '$' + (n % 1 ? n.toFixed(2) : n); }
  function dayOf(s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function loadDeals() { if (FOUND && !FOUND.bad ? Date.now() - FTRY < 6e5 : Date.now() - FTRY < 20000) return; FTRY = Date.now(); fetch(DEALS_URL, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { FOUND = j && Array.isArray(j.deals) ? j : { deals: [] }; if (M.view() === 'deals') M.draw(); }).catch(function () { FOUND = FOUND || { deals: [], bad: true }; if (M.view() === 'deals') M.draw(); setTimeout(function () { if (FOUND && FOUND.bad) FOUND = null; }, 20000); }); }
  function liveNow(t0) { return (FOUND && FOUND.deals || []).filter(function (x) { var c = dayOf(x && x.c), e = dayOf(x && x.e), b = dayOf(x && x.b); return x && (!b || b <= t0) && x.t && PLACES[x.st] && (x.p > 0 || x.off > 0) && c && check(x.u).ok && (e ? e >= t0 : (t0 - c) / 864e5 <= 5); }).sort(function (a, b) { return pct(b) - pct(a) || ((a.e || '9') < (b.e || '9') ? -1 : (a.e || '9') > (b.e || '9') ? 1 : 0); }); }
  function pct(x) { return x.was > x.p && x.p ? Math.round((1 - x.p / x.was) * 100) : 0; }
  function matches(text) { var W = String(text || '').toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; }); if (!W.length) return []; loadLive(); return allDeals(today()).filter(function (x) { var h = ' ' + (x.t + ' ' + (x.k || '')).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ', n = W.filter(function (w) { return h.indexOf(' ' + w + ' ') >= 0; }).length; return n >= Math.min(2, W.length); }); }
  // ---- The Deals page (3.0). live.json is written by tools/update_live.py from public pages; deals.json holds the grocery and family list.
  // Rule: nothing old is shown. Gas older than 3 days, a code not re-checked for 4 days, a sale past its last day: all leave by themselves.
  var LIVE_URL = 'https://vamshijogim.github.io/mana-illu/live.json', LV = null, LTRY = 0, TAB = 'today', Q = '', CALW = 'now', CALK = 'All', OPEN = {};
  var TABS = [['today', 'Today'], ['gas', 'Gas'], ['coupons', 'Coupons'], ['food', 'Food'], ['sport', 'Sports'], ['goruck', 'GORUCK'], ['clothes', 'Clothes'], ['home', 'Home'], ['tech', 'Tech'], ['outlet', 'Allen outlets'], ['local', 'Local sales'], ['dates', 'Sale dates'], ['tools', 'My list']];
  function mapTo(q) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q); }
  function shortD(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function span(b, e) { return !e || +b === +e ? shortD(b) : b.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' to ' + e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function ago(s, t0) { var d = dayOf(String(s || '').slice(0, 10)); return d ? Math.round((t0 - d) / 864e5) : 999; }
  function readOn(s, t0) { var n = ago(s, t0); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : shortD(dayOf(String(s).slice(0, 10))); }
  function loadLive() {
    if (LV && !LV.bad ? Date.now() - LTRY < 6e5 : Date.now() - LTRY < 20000) return; LTRY = Date.now();
    fetch(LIVE_URL, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { LV = j || {}; if (M.view() === 'deals') M.draw(); }).catch(function () { LV = LV || { bad: true }; if (M.view() === 'deals') M.draw(); });
  }
  function part(k, days, t0) { var p = LV && LV[k]; return p && ago(p.d || p.at, t0) <= days ? p : null; }
  function endTag(e, t0) { if (!e) return null; var n = Math.round((dayOf(e) - t0) / 864e5); return E('span', 'dx-tag' + (n <= 1 ? ' hot' : ''), n <= 0 ? 'Ends today' : n === 1 ? 'Ends tomorrow' : 'Ends ' + dayOf(e).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })); }
  function codeBtn(code) {
    var b = E('button', 'dx-code', E('b', '', code), E('span', '', 'Copy')); b.setAttribute('aria-label', 'Copy code ' + code);
    return M.on(b, function () { var ok = function () { b.lastChild.textContent = 'Copied'; setTimeout(function () { b.lastChild.textContent = 'Copy'; }, 1800); }; try { navigator.clipboard.writeText(code).then(ok, function () { b.lastChild.textContent = 'Press and hold to copy'; }); } catch (e) { b.lastChild.textContent = 'Press and hold to copy'; } });
  }
  // every deal, from both files, in one shape: {c, shop, t, p, was, off, note, e, u, read, code, dir, s}
  function allDeals(t0) {
    var L = liveNow(t0).map(function (x) { var P = PLACES[x.st]; return { c: x.cat, shop: P[0], where: P[2] ? P[1] : '', t: x.t, p: x.p, was: x.was, off: x.p ? '' : usd(x.off) + ' off', note: x.n, e: x.e, u: x.u, s: x.s, read: x.c, dir: P[2], k: x.k }; });
    var h = part('hot', 3, t0), g = part('goruck', 8, t0);
    if (h) h.L.forEach(function (x) { if ((!x.e || dayOf(x.e) >= t0) && check(x.u).ok) L.push({ c: x.c, shop: x.st, t: x.t, p: x.p, was: x.was, off: x.off, e: x.e, u: x.u, read: x.d, code: x.code, via: 'DealNews' }); });
    if (g) g.L.forEach(function (x) { if (check(x.u).ok) L.push({ c: 'goruck', shop: 'GORUCK', g: x.g, t: x.t, p: x.p, was: x.was, note: x.n === 1 ? 'One size or color left on sale' : x.n + ' sizes and colors on sale', u: x.u, read: g.d }); });
    return L.sort(function (a, b) { return pct(b) - pct(a); });
  }
  function card(x, t0) {
    var sv = pct(x);
    return E('section', 'card dx-card', E('div', 'dx-top', E('span', 'dx-shop', x.shop), endTag(x.e, t0)),
      E('b', 'dx-t', x.t),
      E('div', 'dx-price', E('span', x.p ? 'dx-p' : 'dx-p sm', x.p ? usd(x.p) : x.off), sv ? E('s', 'mu', usd(x.was)) : null, sv ? E('span', 'dx-save', sv + '% off') : null),
      x.note ? E('div', 'dx-n', x.note) : null, x.code ? E('div', 'dx-use', 'Price needs this code', codeBtn(x.code)) : null,
      E('div', 'dx-act', M.out(x.u, 'Open deal', 'btn'), x.dir ? M.out(mapTo(x.dir), 'Directions', 'chip') : null),
      E('div', 'dx-n', 'Price read ' + readOn(x.read, t0), x.via ? ' by ' + x.via : '', x.s && check(x.s).ok ? [' \u00b7 ', M.out(x.s, 'source', 'dx-src')] : null));
  }
  function grid(L, t0, key, n) {
    if (!L.length) return null; var all = OPEN[key] || L.length <= n + 1, S = all ? L : L.slice(0, n), G = E('div', 'dx-grid', S.map(function (x) { return card(x, t0); }));
    return all ? G : E('div', '', G, E('div', 'chips dx-more', M.on(E('button', 'chip', 'Show all ' + L.length), function () { OPEN[key] = 1; M.draw(); })));
  }
  function head(t, sub, to) { return E('div', 'dx-head', E('div', '', E('h2', '', t), sub ? E('p', 'mu', sub) : null), to ? M.on(E('button', 'chip', 'See all'), function () { tab(to); }) : null); }
  function tab(k) { TAB = k; Q = ''; M.draw(); var n = document.querySelector('.dx-tabs'); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: 'start' }); }
  function cols() { var m = M.q('main'), w = m ? m.clientWidth : 1000; return w < 700 ? 6 : Math.max(3, Math.floor((w - 20) / 260)); }
  function strip(L) { return E('div', 'dx-grid dx-strip', L); }
  function none(t) { return E('div', 'card pad', E('p', 'mu', t)); }

  // Gas: cheapest first. Costco prices are Costco's own; the others are one price per chain and city.
  function gasRows(g) {
    var R = (g.costco || []).map(function (c) { return { n: c.n, w: c.a, p: c.r, prem: c.p, own: 1, dir: 'Costco Gas ' + c.a }; });
    (g.areas || []).forEach(function (a) { a.L.forEach(function (x) { var n = x[0] === 'HEB Gas' ? 'H-E-B' : x[0]; R.push({ n: n, w: a.c, p: x[1], dir: n + ' gas station ' + a.c + ' TX' }); }); });
    return R.sort(function (a, b) { return a.p - b.p || (b.own || 0) - (a.own || 0); });
  }
  function gasBlock(t0, full) {
    var g = part('gas', 3, t0); if (!LV) return [none('Loading gas prices\u2026')]; if (!g) return [none('Gas prices could not be read in the last 3 days, so none are shown.')];
    var R = gasRows(g), a = g.aaa, best = R[0], md = t0.getMonth() * 100 + t0.getDate(), shut = md === 1125 || md === 1, S = full ? R : R.slice(0, 5), d = a && Math.round((a.now - a.week) * 100), y = a && Math.round((a.now - a.yday) * 100), tm = String(g.at).slice(11, 16).split(':');
    var mv = function (n, w) { return n === 0 ? 'same as ' + w : Math.abs(n) + '\u00a2 ' + (n > 0 ? 'more' : 'less') + ' than ' + w; };
    return [E('section', 'card dx-gas', E('div', 'dx-hero', E('span', 'dx-shop', 'Cheapest regular near home'), E('div', 'dx-big', '$' + best.p.toFixed(2)), E('b', '', best.n + ', ' + best.w), a ? E('p', 'mu', 'A 15-gallon fill is $' + (best.p * 15).toFixed(2) + '. That is $' + ((a.now - best.p) * 15).toFixed(2) + ' less than at the Dallas average.') : null, E('div', 'chips', M.out(mapTo(best.dir), 'Directions', 'btn')),
      a ? E('p', 'dx-n', 'Dallas average (AAA): $' + a.now.toFixed(2) + ' regular, $' + a.prem.toFixed(2) + ' premium. ' + mv(y, 'yesterday') + ', ' + mv(d, 'a week ago') + '.') : null),
      E('div', 'dx-list', S.map(function (r) { return E('div', 'dx-row', E('div', '', E('b', '', r.n), E('div', 'dx-n', r.w + (r.prem ? ' \u00b7 premium $' + r.prem.toFixed(2) : ''))), E('span', 'dx-rp', '$' + r.p.toFixed(2)), M.out(mapTo(r.dir), 'Go', 'chip')); }),
        full ? null : E('div', 'chips dx-more', M.on(E('button', 'chip', 'All ' + R.length + ' prices'), function () { tab('gas'); })))),
      E('p', 'dx-n', 'Read ' + readOn(g.at, t0) + ' at ' + new Date(2000, 0, 1, +tm[0], +tm[1]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '. Costco prices come from Costco and need a membership' + (shut ? '; Costco gas is closed today' : '; pumps open ' + GAS_HOURS[t0.getDay()] + ' today') + '. The others are one price per chain and city, so a pump can differ by a few cents.')];
  }

  // Coupons: codes re-checked in the last days, and Great Clips' own offer pages.
  function codesNow(t0) { var c = part('codes', 4, t0); return c ? c.L.filter(function (x) { return ago(x.d, t0) <= 4 && (!x.e || dayOf(x.e) >= t0) && check(x.u).ok; }) : []; }
  function codeGroups(t0) { var by = {}, out = []; codesNow(t0).forEach(function (x) { var k = x.st + '|' + (x.st === 'Amazon' ? x.u : x.code); if (!by[k]) { by[k] = { st: x.st, code: x.code, d: x.d, e: x.e, L: [] }; out.push(by[k]); } if (x.d > by[k].d) by[k].d = x.d; by[k].L.push(x); }); return out; }
  function codeCard(g, t0) {
    var S = OPEN['c' + g.st + g.code] ? g.L : g.L.slice(0, 3);
    return E('section', 'card dx-card', E('div', 'dx-top', E('span', 'dx-shop', g.st), endTag(g.e, t0)), codeBtn(g.code),
      E('div', 'dx-n', g.st === 'Amazon' ? 'Works on this item only' : 'Works on'), S.map(function (x) { return E('div', 'dx-on', M.out(x.u, x.t, ''), x.o ? E('span', 'dx-n', x.o) : null); }),
      S.length < g.L.length ? M.on(E('button', 'chip', (g.L.length - S.length) + ' more'), function () { OPEN['c' + g.st + g.code] = 1; M.draw(); }) : null, E('div', 'dx-n dx-end', 'Checked by DealNews ' + readOn(g.d, t0)));
  }
  function clipCard(x, t0, d) { return E('section', 'card dx-card', E('div', 'dx-top', E('span', 'dx-shop', 'Great Clips'), endTag(x.e, t0)), E('div', 'dx-price', E('span', 'dx-p', x.o), x.o.indexOf('off') < 0 ? E('span', 'mu', 'haircut') : null), E('div', 'dx-n', x.w), E('div', 'dx-act', M.out(x.u, 'Open coupon', 'btn'), x.w.indexOf('Any') ? M.out(mapTo('Great Clips ' + x.w), 'Directions', 'chip') : null), E('div', 'dx-n dx-end', (x.e ? '' : 'Tap Redeem at the salon: the code lasts 14 days. ') + 'Read on Great Clips\u2019 own page ' + readOn(d, t0))); }
  function clipsNow(t0) { var c = part('clips', 7, t0); return c ? c.L.filter(function (x) { return (!x.e || dayOf(x.e) >= t0) && check(x.u).ok; }) : []; }
  function coupons(t0) {
    if (!LV) return [none('Loading coupons\u2026')];
    var G = codeGroups(t0), am = G.filter(function (g) { return g.st === 'Amazon'; }), ot = G.filter(function (g) { return g.st !== 'Amazon'; }), C = clipsNow(t0), ch = (LV.codes && LV.codes.checked || []).filter(function (s) { return !G.some(function (g) { return g.st === s; }); });
    var T = (LV && LV.tryc || []).filter(function (x) { return check(x.u).ok && ago(x.c, t0) <= 10; });
    return [E('p', 'mu', 'Tap a code to copy it, then paste it at checkout. Only codes re-checked in the last few days are here. A store can still end one early.'),
      head('Amazon', 'Amazon codes work on one product each.'), am.length ? E('div', 'dx-grid', am.map(function (g) { return codeCard(g, t0); })) : none('No checked Amazon code today.'),
      T.length ? E('section', 'card pad dx-try', E('b', '', 'Blue light glasses'), E('p', 'dx-n', 'No current coupon was found for the two pairs on your list. This other pair may have one:'), T.map(function (x) { return E('div', 'dx-on', M.out(x.u, x.t, ''), E('span', 'dx-n', x.n)); })) : null,
      C.length ? head('Great Clips', 'One coupon for each person. Prices are for a haircut.') : null, C.length ? E('div', 'dx-grid', C.map(function (x) { return clipCard(x, t0, LV.clips.d); })) : null,
      head('Other stores'), ot.length ? E('div', 'dx-grid', ot.map(function (g) { return codeCard(g, t0); })) : none('No checked code today.'),
      ch.length ? E('p', 'dx-n', 'Checked, no working code right now: ' + ch.join(', ') + '. Their sales without a code are under the other tabs.') : null];
  }

  // Local sales, Allen outlets, sale dates
  function localRows(t0, n) {
    var l = part('local', 8, t0), L = l ? l.L.filter(function (x) { return dayOf(x.e) >= t0 && check(x.u).ok; }) : []; if (!L.length) return none(LV ? 'No estate or moving sale is listed near Plano right now.' : 'Loading local sales\u2026');
    return E('section', 'card dx-list pad', L.slice(0, n || 99).map(function (x) { var b = dayOf(x.b), on = b <= t0; return E('div', 'dx-row', E('div', '', E('b', '', x.t), E('div', 'dx-n', x.c + ' \u00b7 ' + span(b, dayOf(x.e)) + (x.h ? ', opens ' + x.h + (on ? '' : ' on the first day') : ''))), on ? E('span', 'dx-tag hot', +dayOf(x.e) === +t0 ? 'Last day' : 'On now') : null, M.out(x.u, 'Address', 'chip')); }));
  }
  var ALLEN = ['Nike', 'Adidas', 'ASICS', 'New Balance', 'Columbia', 'Under Armour', 'Polo Ralph Lauren', 'Ralph Lauren', 'Coach', 'Coach Outlet', 'Michael Kors', 'Kate Spade', 'Tory Burch', 'Aerie', 'American Eagle', 'Ann Taylor', 'Banana Republic', 'Brooks Brothers', 'Crocs', 'Clarks', 'Carter\'s', 'Bath & Body Works', 'Le Creuset'];
  var ALLEN_H = ['11 AM to 6 PM', '10 AM to 8 PM', '10 AM to 8 PM', '10 AM to 8 PM', '10 AM to 8 PM', '10 AM to 9 PM', '10 AM to 9 PM'];
  function outlet(t0) {
    var c = calRows(t0).filter(function (x) { return ALLEN.indexOf(x.n) >= 0 && x.b <= new Date(+t0 + 14 * 864e5); }), md = t0.getMonth() * 100 + t0.getDate(), h = md === 1125 ? 'Closed today (Christmas)' : md === 1124 || md === 1131 ? 'Holiday hours today, about 10 AM to 6 PM' : 'Usually ' + ALLEN_H[t0.getDay()] + ' today';
    return [E('section', 'card pad dx-place', E('div', '', E('b', '', 'Allen Premium Outlets'), E('div', 'mu', '820 W Stacy Rd, Allen'), E('div', 'dx-n', h + '. Holiday hours can change; check before you drive.')), E('div', 'chips', M.out(mapTo('Allen Premium Outlets 820 W Stacy Rd Allen TX'), 'Directions', 'btn'), M.out('https://www.premiumoutlets.com/outlet/allen', 'Mall website', 'chip'))),
      head('Brands there with a sale', 'These are each brand\u2019s own sale dates. The outlet store can run a different sale.'), c.length ? E('section', 'card dx-list pad', c.map(function (x) { return dateRow(x, t0); })) : none('No sale dates for these brands in the next two weeks.')];
  }
  function calRows(t0) {
    var c = part('cal', 45, t0), L = c ? c.L.map(function (x) { return { n: x.n, k: x.k, b: dayOf(x.b), e: dayOf(x.e), t: x.t, s: x.s }; }) : [];
    events(t0).forEach(function (v) { if (/^Texas/.test(v.n) || !c) L.push({ n: v.n, k: 'Tax-free', b: v.s, e: v.e, t: v.note, s: /^Texas/.test(v.n) ? 'A' : 'E', u: v.lu }); });
    return L.filter(function (x) { return x.b && (x.e || (x.b > t0 ? x.b : add(x.b, 14))) >= t0; }).sort(function (a, b) { return a.b - b.b; });
  }
  function dateRow(x, t0) {
    var on = x.b <= t0, n = Math.round((x.b - t0) / 864e5);
    return E('div', 'dx-row', E('div', 'dx-when', on ? (x.e ? 'To ' + x.e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'On now') : span(x.b, x.e)), E('div', '', E('b', '', x.n), E('div', 'dx-n', x.t)), x.s === 'E' ? E('span', 'dx-tag q', 'Expected') : on ? null : E('span', 'dx-tag ok', n === 1 ? 'Tomorrow' : 'Announced'));
  }
  function dates(t0) {
    if (!LV) return [none('Loading sale dates\u2026')];
    var R = calRows(t0), lim = add(t0, 30), kinds = ['All'].concat(R.map(function (x) { return x.k; }).filter(function (k, i, a) { return a.indexOf(k) === i; }));
    var W = { now: function (x) { return x.b <= t0; }, next: function (x) { return x.b > t0 && x.b <= lim; }, year: function (x) { return x.b > lim; } }, nm = { now: 'On now', next: 'Next 30 days', year: 'Rest of the year' };
    var chip = function (t, on, fn) { var b = E('button', 'chip', t); b.setAttribute('aria-pressed', String(on)); return M.on(b, fn); };
    var S = R.filter(W[CALW]).filter(function (x) { return CALK === 'All' || x.k === CALK; }), out = [];
    if (CALW !== 'year') out.push(S.length ? E('section', 'card dx-list pad', S.map(function (x) { return dateRow(x, t0); })) : none('Nothing in this group. Try another one above.'));
    else { var by = {}, ord = []; S.forEach(function (x) { var m = x.b.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); if (!by[m]) { by[m] = []; ord.push(m); } by[m].push(x); }); ord.forEach(function (m, i) { var d = E('details', 'card dl-m pad dx-list', E('summary', '', m + ' (' + by[m].length + ')'), by[m].map(function (x) { return dateRow(x, t0); })); d.open = i === 0; out.push(d); }); if (!ord.length) out.push(none('Nothing in this group.')); }
    return [E('p', 'mu', R.length + ' sales from now to ' + (R.length ? R[R.length - 1].b.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '') + '. Announced = the store gave the date. Expected = a guess from last year\u2019s date.'),
      E('div', 'chips dl-c dx-sw', Object.keys(nm).map(function (k) { return chip(nm[k] + ' (' + R.filter(W[k]).length + ')', CALW === k, function () { CALW = k; M.draw(); }); })), E('div', 'chips dl-c dx-sw', kinds.map(function (k) { return chip(k, CALK === k, function () { CALK = k; M.draw(); }); }))].concat(out, [calCard()]);
  }
  function groceries() {
    var S = FOUND && FOUND.stores || {}, L = ['patel', 'bazaar', 'mandi'].filter(function (k) { return S[k] && check(S[k].flier).ok; });
    return [E('section', 'card pad dx-place', E('div', '', E('b', '', 'This week\u2019s shopping list'), E('div', 'dx-n', 'Every item on the family food plan, with its price and store.')), E('div', 'chips', M.on(E('button', 'btn', 'Open Food plan'), function () { M.go('food'); }))),
      L.length ? E('section', 'card pad dx-list', L.map(function (k) { return E('div', 'dx-row', E('div', '', E('b', '', PLACES[k][0]), E('div', 'dx-n', PLACES[k][1])), M.out(S[k].flier, 'Store page', 'chip'), M.out(mapTo(PLACES[k][2]), 'Go', 'chip')); })) : null];
  }
  function dealTab(k, t0) {
    var L = allDeals(t0).filter(function (x) { return x.c === k; }), nm = TABS.filter(function (t) { return t[0] === k; })[0][1];
    if (!L.length) return [none(LV && FOUND ? 'No current ' + nm + ' deals. Old prices are never shown.' : 'Loading\u2026')];
    if (k !== 'goruck') return [grid(L, t0, k, 60)];
    return [E('p', 'mu', 'From GORUCK\u2019s own sale list, sizes in stock only. ' + LV.goruck.all + ' items are on sale; the best savings are here.'), E('div', 'chips dl-c', M.out('https://www.goruck.com/collections/deals', 'See the full GORUCK sale', 'chip'))].concat(['Rucks and gear', 'Shoes', 'Clothes'].reduce(function (o, g) { var G = L.filter(function (x) { return x.g === g; }); return G.length ? o.concat([head(g), grid(G, t0, 'g' + g, 60)]) : o; }, []));
  }
  function todayTab(t0) {
    var A = allDeals(t0), out = [head('Gas', '')].concat(gasBlock(t0)), mineL = A.filter(function (x) { return x.c === 'list'; });
    if (mineL.length) out.push(head('For your list'), strip(mineL.map(function (x) { return card(x, t0); })));
    var G = codeGroups(t0), C = clipsNow(t0).slice(0, 1), s = {}, P = G.filter(function (g) { if (s[g.st]) return false; s[g.st] = 1; return true; }).slice(0, cols() - C.length);
    if (P.length || C.length) out.push(head('Coupons', (G.length + clipsNow(t0).length) + ' checked', 'coupons'), strip(C.map(function (x) { return clipCard(x, t0, LV.clips.d); }).concat(P.map(function (g) { return codeCard({ st: g.st, code: g.code, d: g.d, e: g.e, L: g.L.slice(0, 1) }, t0); }))));
    [['sport', 'Sports'], ['goruck', 'GORUCK'], ['clothes', 'Clothes and shoes'], ['food', 'Food'], ['home', 'Home'], ['tech', 'Tech']].forEach(function (c) { var L = A.filter(function (x) { return x.c === c[0]; }), seen = {}, T = L.filter(function (x) { return x.p; }).filter(function (x) { if (c[0] === 'goruck') { if (seen[x.g] > 1) return false; seen[x.g] = (seen[x.g] || 0) + 1; } return true; }).slice(0, cols()); if (T.length) out.push(head(c[1], L.length + ' deals', c[0]), strip(T.map(function (x) { return card(x, t0); }))); });
    out.push(head('Local sales this week', 'Estate and moving sales near Plano', 'local'), localRows(t0, 4));
    var big = calRows(t0).filter(function (x) { return x.b > t0 && x.b <= add(t0, 14); }).slice(0, 6); if (big.length) out.push(head('Starting soon', '', 'dates'), E('section', 'card dx-list pad', big.map(function (x) { return dateRow(x, t0); })));
    return out;
  }
  function found(q, t0) {
    var W = q.toLowerCase().split(/\s+/).filter(Boolean), hit = function (s) { s = s.toLowerCase(); return W.every(function (w) { return s.indexOf(w) >= 0; }); }, out = [];
    var A = allDeals(t0).filter(function (x) { return hit(x.shop + ' ' + x.t + ' ' + (x.k || '') + ' ' + (x.g || '')); }), G = codeGroups(t0).filter(function (g) { return hit(g.st + ' ' + g.code + ' coupon ' + g.L.map(function (x) { return x.t; }).join(' ')); }), C = clipsNow(t0).filter(function (x) { return hit('great clips haircut coupon ' + x.w); }), D = calRows(t0).filter(function (x) { return hit(x.n + ' ' + x.t + ' ' + x.k); }).slice(0, 15);
    if (G.length || C.length) out.push(head('Coupons'), E('div', 'dx-grid', C.map(function (x) { return clipCard(x, t0, LV.clips.d); }), G.map(function (g) { return codeCard(g, t0); })));
    if (A.length) out.push(head('Deals'), E('div', 'dx-grid', A.map(function (x) { return card(x, t0); })));
    if (D.length) out.push(head('Sale dates'), E('section', 'card dx-list pad', D.map(function (x) { return dateRow(x, t0); })));
    return out.length ? out : [none('Nothing found for \u201c' + q + '\u201d.')];
  }
  function dealsView() {
    var t0 = today(), box = E('div', 'dx-body'), old = LV && !LV.bad && ago(LV.updated, t0); loadDeals(); loadLive();
    var fill = function () { var B = Q.trim().length > 1 ? found(Q.trim(), t0) : TAB === 'today' ? todayTab(t0) : TAB === 'gas' ? gasBlock(t0, true) : TAB === 'coupons' ? coupons(t0) : TAB === 'local' ? [E('p', 'mu', 'Estate and moving sales in person, near Plano. Tap Address for the street, photos and hours; some give the address only on the morning of the sale.'), localRows(t0), E('div', 'chips dx-more', M.out('https://www.estatesales.net/TX/Plano/75025', 'EstateSales.net near Plano', 'chip'), M.out('https://garagesalefinder.com/yard-sales/plano-tx/', 'Garage sales in Plano', 'chip'))] : TAB === 'outlet' ? outlet(t0) : TAB === 'dates' ? dates(t0) : TAB === 'tools' ? [amazonBox(), E('section', 'card pad', E('b', '', 'Save a deal link'), linkForm('deals')), linkList('deals', 20)] : dealTab(TAB, t0); if (TAB === 'food' && Q.trim().length < 2) B = groceries().concat(B); box.replaceChildren.apply(box, B.filter(Boolean)); };
    var q = E('input', 'dx-q'); q.type = 'search'; q.placeholder = 'Search a store or item'; q.setAttribute('aria-label', 'Search deals'); q.value = Q; q.oninput = function () { Q = q.value; fill(); };
    var nav = E('div', 'dx-tabs', TABS.map(function (x) { var b = E('button', 'chip', x[1]); b.setAttribute('aria-pressed', String(TAB === x[0] && !Q)); return M.on(b, function () { tab(x[0]); }); })); fill();
    setTimeout(function () { var on = nav.querySelector('[aria-pressed=true]'); if (on) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - 40; }, 0);
    return [E('div', 'dx-bar', q, E('span', 'dx-n', !LV ? 'Loading\u2026' : LV.bad ? 'Could not load. Check the internet.' : 'Updated ' + readOn(LV.updated, t0))), nav, old > 1 ? E('div', 'card pad dx-old', 'The daily update has not run since ' + shortD(dayOf(LV.updated.slice(0, 10))) + '. Prices too old to trust are hidden.') : null, box].filter(Boolean);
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
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83c\udff7 Deals: gas prices, coupons, sports, GORUCK, Allen outlets, local sales and sale dates', 'Deals', 'deals'], ['\ud83d\udd17 Save a link for any app', 'Link button at the top', 'tools']);
      var addB = M.q('add');
      if (addB && !M.q('mxlink')) { var b = M.el('button', 'ib'); b.id = 'mxlink'; b.setAttribute('aria-label', 'Save a link'); b.append(M.ico('link')); M.on(b, function () { openLink(); }); addB.before(b); }
    },
    share: function () { return { tab: function () { return TAB; }, matches: matches, usd: usd, APPS: APPS, route: route, appName: appName, check: check, isoD: isoD, today: today, host: host, linkForm: linkForm, linkList: linkList, css: css }; },
    _test: { route: route, check: check, events: events, nextEvent: nextEvent, EVENTS: EVENTS, saveLinks: saveLinks, APPS: APPS, ROUTES: ROUTES, setM: function (m) { M = m; } }
  });
})();
