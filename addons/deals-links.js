/* Mana Illu add-on: Tools + Discover in one tab, a link box for every app, and Deals (Duet optimize, 2026-12-21).
   Rules and lists only: no Claude, no paid service, nothing runs on a timer. Every store link is the store's own site,
   checked by hand on 2026-12-21. Links you save go into the app's own saved edits (same place as your other additions),
   so phone and laptop see the same list. Change a list below and nothing else needs to change. */
(function () {
  'use strict';
  var VER = 'deals-links-2.0 (2026-12-22)';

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
  var GASBUDDY = 'https://www.gasbuddy.com/gasprices/texas/plano';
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
    s.textContent = '#main h2{scroll-margin-top:calc(var(--jt,60px) + 62px)}.list.w>.dl{display:flex;flex-direction:column;align-items:flex-start;margin-bottom:0}.dl-top{width:100%}.dl .chips{margin-top:auto}.dl-top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.dl-top .mx-tag{margin-left:auto}.dl-p{font-size:28px;font-weight:700;line-height:1.15}.dl-t{display:block;margin:4px 0 2px}.dl-w{font-size:15px;margin-bottom:10px}.dl .mx-url{margin-top:8px}.dl .mx-url a{color:inherit;text-decoration:underline}.dl-c{margin:8px 0 12px}.dl-c .chip[aria-pressed=true]{background:var(--fg,#1c1c1e);color:var(--bg,#fff)}.dl-m{margin-bottom:12px}.dl-m summary{font-weight:650;cursor:pointer;min-height:28px}.mx-tag{display:inline-block;font-size:12px;font-weight:650;padding:2px 9px;border-radius:999px;background:var(--acs,#e0e7ff);color:var(--ac,#4f46e5)}' +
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
  function gasCard(t0) {
    var md = t0.getMonth() * 100 + t0.getDate(), closed = md === 1125 || md === 1, hrs = closed ? 'Closed today' : 'Today ' + GAS_HOURS[t0.getDay()];
    return E('section', 'card pad', E('p', 'mu', hrs + ' at all three. Membership card needed. No price here: the sites that list Costco gas prices do not agree, so Mana does not guess.'),
      COSTCO.map(function (c) { return E('div', 'mx-row', E('div', '', E('b', '', c.n), E('div', 'mu', c.a)), M.out('https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Costco Gas ' + c.a), 'Directions', 'chip')); }),
      E('div', 'mx-row', E('div', '', E('b', '', 'Lowest price in Plano now')), M.out(GASBUDDY, 'See on GasBuddy', 'chip')));
  }
  function eventsBlock(t0) {
    return E('div', 'list', events(t0).map(function (ev) {
      var same = ev.s.getTime() === ev.e.getTime();
      return E('section', 'card pad', E('div', 'rt', E('div', '', E('b', '', ev.n), E('div', 'mu', fmt(ev.s) + (same ? '' : ' to ' + fmt(ev.e)))), E('span', 'mx-tag', when(ev, t0))),
        E('p', 'mu', ev.note), ev.lu ? E('div', 'chips', M.out(ev.lu, ev.lt, 'chip')) : null);
    }));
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
  // ---- Real deals with price, place and link (Vamshi 12/22: "publish along with price and location, link"). List: deals.json in this repo.
  // Every row has the date its price was read. A row leaves the page after its end date, or 5 days after that reading if it has none.
  var DEALS_URL = 'https://vamshijogim.github.io/mana-illu/deals.json', FOUND = null, FTRY = 0, CAT = 'all';
  var PLACES = { costco: ['Costco', '3800 N Central Expy, Plano (also West Plano, Frisco)', 'Costco 3800 N Central Expy Plano TX 75074'], heb: ['H-E-B Plano', '6001 Preston Rd, Plano', 'H-E-B 6001 Preston Rd Plano TX 75093'],
    patel: ['Patel Brothers', '6205 Coit Rd, Suite 201, Plano', 'Patel Brothers 6205 Coit Rd Plano TX'], bazaar: ['India Bazaar', '832 W Spring Creek Pkwy, Plano', 'India Bazaar 832 W Spring Creek Pkwy Plano TX 75023'], mandi: ['Desi Mandi', '420 E Round Grove Rd, Unit 700, Lewisville', 'Desi Mandi 420 E Round Grove Rd Lewisville TX 75067'],
    kroger: ['Kroger', 'your nearest store', 'Kroger near Plano TX 75025'], tomthumb: ['Tom Thumb', 'your nearest store', 'Tom Thumb near Plano TX 75025'], aldi: ['Aldi', 'your nearest store', 'Aldi near Plano TX 75025'],
    bestbuy: ['Best Buy Plano', '2800 N Central Expy, Plano', 'Best Buy 2800 N Central Expy Plano TX 75074'], amazon: ['Amazon', 'Online, delivered', ''] };
  var CATS = [['all', 'All'], ['list', 'For your list'], ['food', 'Food'], ['home', 'Home and car'], ['tech', 'Tech']];
  function usd(n) { return '$' + (n % 1 ? n.toFixed(2) : n); }
  function dayOf(s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function loadDeals() { if (FOUND && !FOUND.bad ? Date.now() - FTRY < 6e5 : Date.now() - FTRY < 20000) return; FTRY = Date.now(); fetch(DEALS_URL, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { FOUND = j && Array.isArray(j.deals) ? j : { deals: [] }; if (M.view() === 'deals') M.draw(); }).catch(function () { FOUND = FOUND || { deals: [], bad: true }; if (M.view() === 'deals') M.draw(); setTimeout(function () { if (FOUND && FOUND.bad) FOUND = null; }, 20000); }); }
  function liveNow(t0) { return (FOUND && FOUND.deals || []).filter(function (x) { var c = dayOf(x && x.c), e = dayOf(x && x.e), b = dayOf(x && x.b); return x && (!b || b <= t0) && x.t && PLACES[x.st] && (x.p > 0 || x.off > 0) && c && check(x.u).ok && (e ? e >= t0 : (t0 - c) / 864e5 <= 5); }).sort(function (a, b) { return pct(b) - pct(a) || ((a.e || '9') < (b.e || '9') ? -1 : (a.e || '9') > (b.e || '9') ? 1 : 0); }); }
  function pct(x) { return x.was > x.p && x.p ? Math.round((1 - x.p / x.was) * 100) : 0; }
  function matches(text) { var W = String(text || '').toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; }); if (!W.length) return []; return liveNow(today()).filter(function (x) { var h = ' ' + (x.t + ' ' + (x.k || '')).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ', n = W.filter(function (w) { return h.indexOf(' ' + w + ' ') >= 0; }).length; return n >= Math.min(2, W.length); }); }
  function dealCard(x, t0) {
    var P = PLACES[x.st], e = dayOf(x.e), left = e ? Math.round((e - t0) / 864e5) : null, save = x.was > x.p ? x.was - x.p : 0;
    return E('section', 'card pad dl', E('div', 'dl-top', E('div', 'dl-p', x.p ? usd(x.p) : usd(x.off) + ' off'), save ? E('div', 'mu', E('s', '', usd(x.was)), ' save ' + pct(x) + '%') : null, x.e ? E('span', 'mx-tag', left === 0 ? 'Ends today' : left === 1 ? 'Ends tomorrow' : 'Ends ' + fmt(e)) : null),
      E('b', 'dl-t', x.t), x.n ? E('div', 'mu', x.n) : null, E('div', 'dl-w', E('b', '', P[0]), ' \u00b7 ' + P[1]),
      E('div', 'chips', M.out(x.u, 'See it at ' + P[0].replace(' Plano', ''), 'btn'), P[2] ? M.out('https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(P[2]), 'Directions', 'chip') : null),
      E('div', 'mx-url', 'Price read ' + fmt(dayOf(x.c)) + ' \u00b7 ', check(x.s).ok ? M.out(x.s, 'where it was listed', '') : null));
  }
  function dealsList(t0) {
    loadDeals(); if (!FOUND) return [E('p', 'mu', 'Loading deals\u2026')];
    var L = liveNow(t0), up = dayOf(FOUND.updated); if (!L.length) return [E('div', 'card pad', E('p', '', FOUND.bad ? 'The deals list could not be loaded. Check the internet and open Deals again.' : 'No current deals. The last list is from ' + (up ? fmt(up) : 'earlier') + ', and old prices are not shown.'))];
    if (CAT !== 'all' && !L.some(function (x) { return x.cat === CAT; })) CAT = 'all';
    var S = CAT === 'all' ? L : L.filter(function (x) { return x.cat === CAT; });
    return [E('p', 'mu', L.length + ' deals, biggest savings first. Last updated ' + (up ? fmt(up) : '') + '. Prices can change; the store\u2019s own price counts.'),
      E('div', 'chips dl-c', CATS.filter(function (c) { return c[0] === 'all' || L.some(function (x) { return x.cat === c[0]; }); }).map(function (c) { var b = E('button', 'chip', c[1]); b.setAttribute('aria-pressed', String(CAT === c[0])); return M.on(b, function () { CAT = c[0]; M.draw(); }); })),
      E('div', 'list w', S.map(function (x) { return dealCard(x, t0); }))];
  }
  function indianStores() {
    var S = FOUND && FOUND.stores || {}, L = ['patel', 'bazaar', 'mandi'].filter(function (k) { return S[k] && check(S[k].flier).ok; }); if (!L.length) return [];
    var none = !liveNow(today()).some(function (x) { return L.indexOf(x.st) >= 0; });
    return [M.h2('Weekly groceries'), E('section', 'card pad', E('b', '', 'This week\u2019s shopping table'), E('p', 'mu', 'Every item on your VamFit meal plan with its price and the store to buy it at. Uses the same price list as this page.'), E('div', 'chips', M.out('https://vamshijogim.github.io/vamfit/#shop', 'Open the table', 'btn'))), M.h2('Indian stores'), E('section', 'card pad', none ? E('p', 'mu', 'No current fliers were found (checked ' + (dayOf(FOUND.updated) ? fmt(dayOf(FOUND.updated)) : 'recently') + '). Usual shelf prices for these stores are in the shopping table above.') : null, L.map(function (k) { return E('div', 'mx-row', E('div', '', E('b', '', PLACES[k][0]), E('div', 'mu', PLACES[k][1]), E('div', 'chips', M.out(S[k].flier, 'Store page', 'chip'), M.out('https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(PLACES[k][2]), 'Directions', 'chip')))); }))];
  }
  function more(title, body) { return E('details', 'card pad dl-m', E('summary', '', title), body); }
  function dealsView() {
    var t0 = today();
    return [M.h2('Deals now')].concat(dealsList(t0), indianStores(), [M.h2('Gas'), gasCard(t0), M.h2('More'),
      more('Coming sale days', [eventsBlock(t0), calCard()]), more('Check an Amazon price', amazonBox()), more('Deal links you saved', [E('div', '', linkForm('deals')), linkList('deals', 20)])]);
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
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83c\udff7 Deals: real prices with store, address and link; gas, sale days, Amazon price check', 'Deals', 'deals'], ['\ud83d\udd17 Save a link for any app', 'Link button at the top', 'tools']);
      var addB = M.q('add');
      if (addB && !M.q('mxlink')) { var b = M.el('button', 'ib'); b.id = 'mxlink'; b.setAttribute('aria-label', 'Save a link'); b.append(M.ico('link')); M.on(b, function () { openLink(); }); addB.before(b); }
    },
    share: function () { return { matches: matches, usd: usd, APPS: APPS, route: route, appName: appName, check: check, isoD: isoD, today: today, host: host, linkForm: linkForm, linkList: linkList, css: css }; },
    _test: { route: route, check: check, events: events, nextEvent: nextEvent, EVENTS: EVENTS, saveLinks: saveLinks, APPS: APPS, ROUTES: ROUTES, setM: function (m) { M = m; } }
  });
})();
