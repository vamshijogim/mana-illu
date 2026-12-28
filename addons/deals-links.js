/* Mana Illu add-on: Tools + Discover in one tab, a link box for every app, and Deals (Duet optimize, 2026-12-21).
   Rules and lists only: no Claude, no paid service, nothing runs on a timer. Every store link is the store's own site,
   checked by hand on 2026-12-21. Links you save go into the app's own saved edits (same place as your other additions),
   so phone and laptop see the same list. Change a list below and nothing else needs to change. */
(function () {
  'use strict';
  var VER = 'deals-links-7.0 (2026-12-27)';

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
    if (BAD && BAD[s]) return { ok: false, why: 'This deal has ended' };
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
    s.textContent = 'a.dx-src{display:inline-flex;align-items:center;min-height:44px;padding:0 8px}#main h2{scroll-margin-top:calc(var(--jt,60px) + 62px)}.list.w>.dl{display:flex;flex-direction:column;align-items:flex-start;margin-bottom:0}.dl-top{width:100%}.dl .chips{margin-top:auto}.dl-top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.dl-top .mx-tag{margin-left:auto}.dl-p{font-size:28px;font-weight:700;line-height:1.15}.dl-t{display:block;margin:4px 0 2px}.dl-w{font-size:15px;margin-bottom:10px}.dl .mx-url{margin-top:8px}.dl .mx-url a{color:inherit;text-decoration:underline}.dl-c{margin:8px 0 12px}.dx-hg .chip{align-self:stretch;justify-content:center}.dl-c .chip[aria-pressed=true]{background:var(--ink2,#1c1c1e);border-color:var(--ink2,#1c1c1e);color:var(--bg,#fff)}.dl-m{margin-bottom:12px}.dl-m summary{font-weight:650;cursor:pointer;min-height:28px}.mx-tag{display:inline-block;font-size:12px;font-weight:650;padding:2px 9px;border-radius:999px;background:var(--acs,#e0e7ff);color:var(--ac,#4f46e5)}' +
      '.mx-row{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:10px 0;border-top:1px solid var(--ln)}.mx-row:first-of-type{border-top:0}' +
      '.mx-row>div{min-width:0;flex:1}.mx-url{font-size:13px;color:var(--mu);overflow-wrap:anywhere}.mx-big{font-size:28px;font-weight:700;line-height:1.1}' +
      '.mx-f textarea,.mx-f input,.mx-f select{width:100%;box-sizing:border-box;border:1px solid var(--ln);border-radius:12px;padding:10px 12px;background:var(--soft);margin:4px 0 10px;font-size:16px}' +
      '.mx-f label{display:block;font-size:14px;font-weight:600}.mx-ok{color:var(--g,#16a34a)}.mx-warn{color:var(--r,#dc2626)}.mx-code{font-family:ui-monospace,Menlo,monospace;background:var(--soft);border:1px dashed var(--ln);padding:2px 8px;border-radius:8px}' +
      '.dx-bar{display:flex;gap:12px;align-items:center;margin:4px 0 10px}.dx-q{flex:1;min-width:0;max-width:420px;box-sizing:border-box;border:1px solid var(--ln);border-radius:12px;padding:11px 14px;font-size:16px;background:var(--soft);color:inherit}.dx-tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none;scroll-margin-top:calc(var(--jt,60px) + 8px)}.dx-tabs::-webkit-scrollbar{display:none}.dx-tabs .chip{flex:none}.dx-tabs .chip[aria-pressed=true]{background:var(--ac,#4f46e5);border-color:var(--ac,#4f46e5);color:var(--card,#fff)}' +
      '.dx-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:26px 0 10px}.dx-head h2{margin:0;font-size:20px}.dx-head p{margin:2px 0 0;font-size:14px}.dx-body>.dx-head:first-child{margin-top:8px}.dx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(248px,1fr));gap:12px}.dx-card{display:flex;flex-direction:column;align-items:flex-start;gap:7px;padding:16px;margin:0;min-width:0}.dx-top{display:flex;width:100%;gap:8px;justify-content:space-between;align-items:center}.dx-shop{font-size:13px;font-weight:650;color:var(--mu)}' +
      '.dx-t{line-height:1.3;overflow-wrap:anywhere}.dx-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.dx-p{font-size:26px;font-weight:700;line-height:1.1}.dx-p.sm{font-size:19px}.dx-save{font-size:14px;font-weight:650;color:var(--g,#15803d)}.dx-n{font-size:13px;line-height:1.45;color:var(--mu)}.dx-n a{color:inherit;text-decoration:underline}.dx-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px}.dx-end{margin-top:auto}.dx-tag{flex:none;font-size:12px;font-weight:650;padding:3px 9px;border-radius:999px;border:1px solid var(--ln);color:var(--mu);white-space:nowrap}.dx-tag.hot,.dx-tag.ok{border-color:transparent}.dx-tag.hot{background:#fef3c7;color:#92400e}.dx-tag.ok{background:#dcfce7;color:#166534}' +
      '.dx-code{display:inline-flex;gap:12px;align-items:center;border:1.5px dashed var(--ac,#4f46e5);border-radius:10px;background:none;color:inherit;padding:9px 13px;font:inherit;cursor:pointer;min-height:44px;max-width:100%}.dx-code b{font-size:15px;min-width:0;font-family:ui-monospace,Menlo,monospace;letter-spacing:.04em;overflow-wrap:anywhere}.dx-code span{flex:none;font-size:13px;font-weight:650;color:var(--ac,#4f46e5)}.dx-use{display:flex;flex-direction:column;gap:5px;font-size:13px;color:var(--mu)}.dx-on{display:flex;flex-direction:column;gap:1px;font-size:14px;line-height:1.35;padding:3px 0}.dx-on a{color:inherit;text-decoration:underline;text-underline-offset:2px}' +
      '.dx-gas{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:26px;padding:20px;margin:0 0 8px}.dx-hero{display:flex;flex-direction:column;align-items:flex-start;gap:6px}.dx-hero p{margin:0}.dx-big{font-size:46px;font-weight:750;line-height:1;letter-spacing:-.02em}.dx-row{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--ln)}.dx-ret .dx-n{font-size:14px;margin-top:4px}.dx-ret .dx-n b{color:var(--ink,inherit)}.dx-ret .chip{min-height:44px;display:inline-flex;align-items:center}.dx-ret .dx-pg{background:#0066cc;border-color:#0066cc;color:#fff}@media(max-width:699px){.dx-ret .dx-row{display:block;padding:16px 0}.dx-ret .dx-act{margin-top:12px!important}}.dx-list>.dx-row:first-child{border-top:0;padding-top:0}.dx-row>div:not(.dx-when){flex:1;min-width:0;overflow-wrap:anywhere}.dx-rp{font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}.dx-when{flex:0 0 104px;font-size:13px;font-weight:650}@media(max-width:560px){.dx-row{flex-wrap:wrap}.dx-row{gap:8px 10px}.dx-row>div:not(.dx-when){flex:1 1 130px}.dx-row .dx-when{flex:0 0 100%}}.dx-more{margin-top:10px}.dx-place{display:flex;gap:14px;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:12px}.dx-old{border-left:4px solid #d97706;margin-bottom:10px}.dx-try{margin-top:12px}' +
      '.dx-lsw{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr));gap:14px;align-items:start}.dx-ls{display:flex;flex-direction:column;gap:10px;padding:18px;margin:0;min-width:0}.dx-ls>*{max-width:100%}.dx-pics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.dx-pic{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:var(--soft)}.dx-own summary{cursor:pointer;font-weight:600;padding:10px 0;font-size:15px}.dx-own p{margin:0;font-size:15px;line-height:1.5;overflow-wrap:anywhere}.dx-it{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--ln)}.dx-ip{flex:none;width:64px;height:64px;object-fit:contain;background:#fff;border-radius:10px}.dx-ib{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.dx-it .chip{flex:none;min-height:44px;display:inline-flex;align-items:center}@media(max-width:480px){.dx-it{flex-wrap:wrap}.dx-it .chip{margin-left:76px}.dx-ib{flex:1 1 calc(100% - 76px)}}'+
      '.dx-rh{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:17px}.dx-rank{flex:none;width:26px;height:26px;border-radius:50%;background:var(--soft);display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:700}.dx-rh .dx-n{margin:0!important}.dx-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:470px;margin:8px 0 4px}.dx-wk span{display:flex;flex-direction:column;align-items:center;padding:6px 2px;border-radius:9px;background:var(--soft);font-size:14px}.dx-wk b{white-space:nowrap;letter-spacing:-.02em}.dx-wk i{font-style:normal;font-size:12px;color:var(--mu)}.dx-wk .on{background:#0066cc;color:#fff}.dx-wk .on i{color:#fff}' +
      '.dx-navs{scroll-margin-top:calc(var(--jt,60px) + 8px);margin-bottom:12px}.dx-gs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:4px;border-radius:14px;background:var(--soft);border:1px solid var(--ln);max-width:640px}.dx-gs .chip{border:0;background:none;border-radius:10px;min-height:44px;padding:0 4px;justify-content:center;font-size:15px;font-weight:600;white-space:nowrap}.dx-gs .chip[aria-pressed=true]{background:var(--ac,#4f46e5);color:var(--card,#fff)}.dx-navs .dx-tabs{padding:12px 0 0}@media(max-width:480px){.dx-gs .chip{font-size:14px;letter-spacing:-.01em}}' +
      '.dx-top2{display:grid;gap:14px}.dx-top2>div{display:grid;gap:14px;align-content:start;min-width:0}.dx-pns{display:grid;gap:14px;align-items:start}.dx-pn{padding:16px;margin:0;min-width:0}.dx-ph{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px;margin-bottom:4px}.dx-ph h2{margin:0;font-size:19px}.dx-pn .dx-row{flex-wrap:wrap}.dx-pn .dx-row>div:first-child{flex:1 1 150px}.dx-pn .dx-when{flex:0 0 100%!important}.dx-ph+.dx-row,.dx-ph+.dx-i{border-top:0}.dx-g1{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.dx-g1>div{flex:1 1 120px;min-width:0}.dx-wrap .dx-code{flex:0 1 auto;padding:6px 10px}@media(min-width:900px){.dx-top2{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)}.dx-pns{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
      '.dx-is{padding:4px 16px;margin:0}.dx-pn.dx-is{padding:16px}.dx-i{display:grid;grid-template-columns:84px minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:12px 0;border-top:1px solid var(--ln);min-width:0}.dx-is:not(.two):not(.dx-pn)>.dx-i:first-child{border-top:0}.dx-ip2 b{display:block;font-size:20px;line-height:1.15;font-variant-numeric:tabular-nums;letter-spacing:-.02em}.dx-ip2 b.sm{font-size:15px;letter-spacing:0;overflow-wrap:anywhere}.dx-ip2 .dx-save{font-size:13px;white-space:nowrap}.dx-ib2{min-width:0;overflow-wrap:anywhere;line-height:1.35}.dx-ib2>b{font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.dx-ib2 .dx-use{margin-top:6px;align-items:flex-start}.dx-ib2 .dx-code{padding:6px 9px;gap:8px}.dx-ib2 .dx-code b{font-size:13px;letter-spacing:0;font-weight:700;display:inline;white-space:nowrap}.dx-ib2 .dx-tag{display:inline-block;margin-top:6px}.dx-ia{display:flex;flex-direction:column;gap:6px}.dx-ia .chip{min-height:44px;display:inline-flex;align-items:center;justify-content:center}.dx-go{background:#0066cc!important;border-color:#0066cc!important;color:#fff!important}@media(max-width:480px){.dx-i{grid-template-columns:72px minmax(0,1fr) auto;gap:4px 10px}.dx-ip2 b{font-size:17px;white-space:nowrap}.dx-ip2 b.sm{white-space:normal}}.dx-sd{padding:0 16px;margin:0}.dx-sd summary{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:60px;cursor:pointer}.dx-sn{min-width:0}.dx-sn b,.dx-sn span{display:block}.dx-sn b{font-size:17px}.dx-sd .dx-is{padding:0}.dx-sd .dx-act{padding:8px 0 16px}@media(min-width:900px){.dx-is.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 36px}.dx-is.two>.dx-i:nth-child(-n+2){border-top:0}}@media(max-width:899px){.dx-is.two>.dx-i:first-child{border-top:0}}' +
      '.dx-sb{flex:none;min-height:46px}.dx-bar{flex-wrap:wrap}.dx-bar .dx-n{flex:0 0 auto}.dx-st{margin:-2px 0 12px;font-size:15px;font-weight:600;line-height:1.4}.dx-st[hidden]{display:none}.dx-st.k{color:var(--g,#15803d)}.dx-st.x{color:var(--r,#b91c1c)}.dx-sf{display:flex;gap:10px;align-items:center}.dx-w{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--ln)}.dx-w:first-child{border-top:0}.dx-w>div{flex:1;min-width:0}.dx-w .dx-sr:first-child{border-top:0;padding-top:4px}.dx-o{flex:none;width:44px;height:44px;border:0;background:none;padding:9px;cursor:pointer;margin:-8px 0 0 -9px}.dx-o:before{content:"";display:block;width:24px;height:24px;border-radius:50%;border:2px solid var(--mu);box-sizing:border-box}.dx-o:hover:before{border-color:#0066cc;background:#0066cc33}.dx-un{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 16px;margin:0 0 12px}.dx-off{text-decoration:line-through;color:var(--mu)}.dx-w .dx-sr b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}@media(max-width:560px){.dx-w .dx-sr{flex-wrap:wrap}.dx-w .dx-sr>div:first-child{flex:1 1 100%}.dx-pl.dx-row>div:not(.dx-when){flex:1 1 100%}.dx-pl .dx-rp{flex:1 1 100%}.dx-bar{gap:8px}.dx-bar .dx-q{flex:1 1 60%}.dx-bar .dx-n{flex:0 0 100%}}'+
      '.dx-cts{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,45%),1fr));gap:10px}.dx-ct{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:14px 16px;margin:0;font:inherit;color:inherit;text-align:left;cursor:pointer;border:1px solid var(--ln)}.dx-ct b{font-size:17px}' +
      '.dx-hg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,210px),1fr));gap:14px;margin-top:12px}.dx-hc2{display:flex;flex-direction:column;align-items:flex-start;gap:7px;padding:12px;margin:0;min-width:0;transition:transform .18s}@media(hover:hover) and (pointer:fine){.dx-hc2:hover{transform:translateY(-3px)}}.dx-hp{position:relative;display:block;width:100%;aspect-ratio:4/3;border-radius:14px;background:#fff;overflow:hidden}.dx-he{position:absolute;inset:0;display:grid;place-items:center;font-size:44px}.dx-hi{position:relative;background:#fff;width:100%;height:100%;object-fit:contain;padding:8px;box-sizing:border-box}.dx-hs{position:absolute;left:8px;top:8px;background:#dc2626;color:#fff;font-size:13px;font-weight:700;padding:3px 9px;border-radius:99px}.dx-ht{font-size:15px;line-height:1.3;overflow-wrap:anywhere;font-weight:600}.dx-hc2>.chip{margin-top:auto}@media(prefers-reduced-motion:reduce){.dx-hc2{transition:none}}' +
      '.dx-near{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 8px;font-size:15px}.dx-near span{min-width:0;overflow-wrap:anywhere}.dx-nf{margin-bottom:12px}.dx-nr{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}.dx-nr .dx-q{flex:1 1 200px}.dx-row .dx-act{margin:0;padding:0;flex:0 1 auto!important}@media(min-width:721px){.dx-near{justify-content:flex-start}}#main:has(.dx-bar) .jump,body:has(.dx-bar) .find{display:none}.dx-act{align-items:center}.dx-body>.dx-list{margin-bottom:0}' +
      '.dx-body>.dx-best,.dx-body>.dx-sr-l{margin:0 0 12px}.dx-best{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:20px;border:2px solid var(--ac,#4f46e5)}.dx-best .dx-act{margin-top:2px}.dx-bt{font-size:20px;line-height:1.3;overflow-wrap:anywhere}.dx-bp{font-size:38px;font-weight:750;line-height:1;letter-spacing:-.02em}.dx-star{font-size:15px;font-weight:700}.dx-why{margin:0;font-size:15px;line-height:1.45}.dx-sr{display:flex;gap:12px;align-items:center;padding:11px 0;border-top:1px solid var(--ln)}.dx-sr>div{flex:1;min-width:0;overflow-wrap:anywhere;line-height:1.35}.dx-sr b{font-weight:600}.dx-sr .dx-p{font-size:19px;font-variant-numeric:tabular-nums}.dx-body>.card.pad{margin-bottom:12px}.dx-sort{margin:12px 0}' +
      '@media(max-width:720px){.dx-bar{margin:0 0 6px}.dx-body .gl-h{padding:10px 16px}.dx-body .chips.dx-sw{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.dx-sw .chip{flex:none}.dx-grid.dx-strip{display:flex;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;margin:0 -16px;padding:2px 16px 8px;scroll-padding:16px}.dx-strip .dx-card{flex:0 0 74%;scroll-snap-align:start}.dx-strip .dx-card:only-child{flex-basis:100%}.dx-gas{grid-template-columns:minmax(0,1fr);gap:16px;padding:16px}.dx-grid{grid-template-columns:minmax(0,1fr);gap:10px}.dx-when{flex-basis:78px}.dx-big{font-size:40px}}';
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
      return E('div', 'mx-row', E('div', '', OUT(x.url, x.t || host(x.url), 'ttl'), E('div', 'mx-url', host(x.url) + ' \u00b7 ' + (x.d || '')), E('span', 'mx-tag', appName(x.app))), rm);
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
      o.append(OUT('https://camelcamelcamel.com/product/' + id, 'Price history', 'chip'), OUT('https://www.amazon.com/dp/' + id, 'Open on Amazon (clean link)', 'chip'));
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
  function loadDeals() { if (FOUND && !FOUND.bad ? Date.now() - FTRY < 6e5 : Date.now() - FTRY < 20000) return; FTRY = Date.now(); fetch(DEALS_URL, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { FOUND = j && Array.isArray(j.deals) ? j : { deals: [] }; return month(FOUND); }).then(redraw).catch(function () { FOUND = FOUND || { deals: [], bad: true }; redraw(); setTimeout(function () { if (FOUND && FOUND.bad) FOUND = null; }, 20000); }); }
  // Costco's own list of this month's warehouse prices (costco_month.json, tools/costco_month.py, read every morning). It replaces older hand-read Costco rows of the same item.
  function month(F) { return fetch(LIVE_URL.replace('live.json', 'costco_month.json'), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (m) { if (!m || !Array.isArray(m.L) || !m.L.length) return;
    var K = { Food: 'food', Clothes: 'clothes', Tech: 'tech' }, w = function (t) { return String(t).toLowerCase().split(/[^a-z]+/).filter(Boolean)[0] + ' '; }, N = {}; m.L.forEach(function (x) { N[w(x.t) + x.p] = 1; });
    F.deals = F.deals.filter(function (x) { return !(x.st === 'costco' && N[w(x.t) + x.p]); }).concat(m.L.map(function (x) { return { cat: K[x.k] || 'home', t: x.t + (x.z ? ', ' + x.z : ''), st: 'costco', p: x.p, was: Math.round((x.p + x.off) * 100) / 100, u: x.u, s: m.src, b: x.b || m.b, e: x.e || m.e, c: m.at, n: [x.where ? 'In the warehouse only' : '', x.l || '', x.i ? 'Item ' + x.i : ''].filter(Boolean).join('. ') }; })); }).catch(function () {}); }
  function liveNow(t0) { return (FOUND && FOUND.deals || []).filter(function (x) { var c = dayOf(x && x.c), e = dayOf(x && x.e), b = dayOf(x && x.b); return x && (!b || b <= t0) && x.t && PLACES[x.st] && (x.p > 0 || x.off > 0) && c && !BAD[x.u] && check(x.u).ok && (e ? e >= t0 : (t0 - c) / 864e5 <= 5); }).sort(function (a, b) { return pct(b) - pct(a) || ((a.e || '9') < (b.e || '9') ? -1 : (a.e || '9') > (b.e || '9') ? 1 : 0); }); }
  function pct(x) { return x.was > x.p && x.p ? Math.round((1 - x.p / x.was) * 100) : 0; }
  function matches(text) { var W = String(text || '').toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; }); if (!W.length) return []; loadLive(); return allDeals(today()).filter(function (x) { var h = ' ' + (x.t + ' ' + (x.k || '')).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ', n = W.filter(function (w) { return h.indexOf(' ' + w + ' ') >= 0; }).length; return n >= Math.min(2, W.length); }); }
  // ---- The Deals page (3.0). live.json is written by tools/update_live.py from public pages; deals.json holds the grocery and family list.
  // Rule: nothing old is shown. Gas older than 3 days, a code not re-checked for 4 days, a sale past its last day: all leave by themselves.
  var LIVE_URL = 'https://vamshijogim.github.io/mana-illu/live.json', LV = null, LTRY = 0, TAB = 'today', Q = '', CALW = 'now', CALK = 'All', OPEN = {};
  var TABS = [['today', 'Today'], ['picks', 'Picked for you'], ['hot', 'Hot now'], ['stores', 'My stores'], ['gas', 'Gas'], ['coupons', 'Coupons'], ['fun', 'Movies and trips'], ['food', 'Food'], ['sport', 'Sports'], ['goruck', 'GORUCK'], ['clothes', 'Clothes'], ['home', 'Home'], ['tech', 'Tech'], ['outlet', 'Allen outlets'], ['local', 'Local sales'], ['returns', 'Returns'], ['dates', 'Sale dates'], ['tools', 'My list']];
  function mapTo(q) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q); }
  function shortD(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function span(b, e) { return !e || +b === +e ? shortD(b) : b.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' to ' + e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function ago(s, t0) { var d = dayOf(String(s || '').slice(0, 10)); return d ? Math.round((t0 - d) / 864e5) : 999; }
  function readOn(s, t0) { var n = ago(s, t0); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : shortD(dayOf(String(s).slice(0, 10))); }
  function loadLive() {
    if (LV && !LV.bad ? Date.now() - LTRY < 6e5 : Date.now() - LTRY < 20000) return; LTRY = Date.now();
    fetch(LIVE_URL, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { // the Costco list has its own small file, so a warehouse can be added without touching the daily reader
      return fetch(LIVE_URL.replace('live.json', 'costco.json'), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (c) { if (c && c.L && j && j.gas) { var own = j.gas.costco || (j.gas.costco = []), nm = {}; own.forEach(function (x) { nm[x.n] = x; }); c.L.forEach(function (x) { if (!nm[x.n]) own.push({ n: x.n, a: x.a, r: x.r, p: x.p, d: c.at }); else if (c.at > j.gas.at) { nm[x.n].r = x.r; nm[x.n].p = x.p; } }); } return j; }); }).then(function (j) { return Promise.all([loadLinks(), loadSites()]).then(function () { LV = prune(j || {}); if (IT) prune(IT); redraw(); }); }).catch(function () { LV = LV || { bad: true }; redraw(); });
  }
  // Links are opened every day by tools/check_links.py. One that is dead, or a deal that has ended, is not shown.
  var BAD = {}, LK = null;
  function OUT(u, t, c) { return BAD[u] ? null : M.out(u, t, c); }
  function prune(o) { if (Array.isArray(o)) { for (var i = o.length - 1; i >= 0; i--) { if (o[i] && typeof o[i] === 'object' && BAD[o[i].u]) o.splice(i, 1); else prune(o[i]); } } else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { prune(o[k]); }); return o; }
  // detail.json (tools/details.py, daily on GitHub): photos and the seller's words for local sales, single items for the stores in Sale dates
  var DT = null, DTRY = 0; function loadDetail() { if (DT || Date.now() - DTRY < 15000) return; DTRY = Date.now(); fetch(LIVE_URL.replace('live.json', 'detail.json'), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { DT = prune(j || {}); redraw(); }).catch(function () { DTRY = Date.now(); }); }
  function pic(u, c) { if (!check(u).ok) return null; var i = document.createElement('img'); i.src = u; i.alt = ''; i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.className = c; i.onerror = function () { i.remove(); }; return i; }
  var SITES = null; function loadSites() { return fetch(LIVE_URL.replace('live.json', 'shops.json'), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { SITES = j; }).catch(function () {}); }
  function loadLinks() { return fetch(LIVE_URL.replace('live.json', 'links.json'), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (!j || !j.dead) return; LK = j; BAD = {}; j.dead.concat(j.ended || []).forEach(function (u) { BAD[u] = 1; }); [LV, DT, IT, FOUND, HT].forEach(prune); /* lists that came first lose their dead rows too */ }).catch(function () {}); }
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
    hotNow(t0).slice(0, 160).forEach(function (x) { if (!L.some(function (y) { return y.u === x.u; })) L.push(x); });
    storeItems(t0).forEach(function (x) { if (!L.some(function (y) { return y.u === x.u; })) L.push(x); });
    var fv = function (x) { return x.c === 'clothes' && FAV.indexOf(x.shop) >= 0 ? 1 : 0; };
    return L.sort(function (a, b) { return fv(b) - fv(a) || pct(b) - pct(a); });
  }
  // ---- Hot now (12/27: "i see many deals online but the deals app doesn't show"): what most shoppers like right now, any kind of item, with a photo. hot.json is written every 4 hours by tools/item_deals.py.
  var HT = null, HTRY = 0, HK = 'All', HN = 24;
  function loadHot() { if (HT && !HT.bad ? Date.now() - HTRY < 9e5 : Date.now() - HTRY < 15000) return; HTRY = Date.now(); fetch(LIVE_URL.replace('live.json', 'hot.json'), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { HT = prune(j && Array.isArray(j.L) ? j : { L: [] }); redraw(); }).catch(function () { if (!HT) { HT = { L: [], bad: 1 }; redraw(); } }); }
  function hotNow(t0) { loadHot(); if (!HT || ago(HT.at, t0) > 2) return []; return HT.L.filter(function (x) { return x && x.t && x.u && check(x.u).ok && !BAD[x.u] && ago(x.d, t0) <= 4 && (!x.e || dayOf(x.e) >= t0) && (x.p || x.o); }).map(function (x) { return { c: x.k || kindOf(x.t), shop: sname(String(x.s || '')), t: x.t, p: x.p || 0, was: x.w, off: x.o || '', e: x.e, u: x.u, read: x.d, code: x.c, via: x.via || 'Slickdeals', i: x.i, v: x.v || 0 }; }); }
  function kindOf(t) { return /pillow|blanket|sheet|towel|furniture|chair|table|lamp|light|heater|vacuum|clean|cook|pan\b|pot\b|kitchen|knife|blender|mixer|fryer|storage|tool|drill|saw\b|wrench|dewalt|milwaukee|ryobi|makita|garden|christmas|ornament|decor|candle|mattress|rug\b/i.test(t) ? 'home' : FITR.clothes.test(t) || /\bbag\b|backpack|luggage|wallet|belt|sandal|slipper|mule/i.test(t) ? 'clothes' : /snack|coffee|tea\b|soda|coke|pepsi|cereal|candy|chocolate|protein|\boz\b.*(bar|chip|nut)|food|sauce|gum\b/i.test(t) ? 'food' : /vitamin|supplement|shampoo|lotion|toothbrush|razor|shaver|massag|sunscreen|makeup|skin|floss|toothpaste/i.test(t) ? 'health' : /tire\b|tires|car\b|motor oil|wiper|automotive|obd/i.test(t) ? 'auto' : /lego|game|toy|xbox|playstation|ps5|nintendo|switch|puzzle|steam/i.test(t) ? 'play' : FITR.tech.test(t) || /usb|ssd|router|charger|anker|wi-?fi|laptop/i.test(t) ? 'tech' : FITR.sport.test(t) ? 'sport' : ''; }
  var HKS = [['All', 'All'], ['tech', 'Tech'], ['home', 'Home and tools'], ['clothes', 'Clothes and shoes'], ['food', 'Food'], ['sport', 'Sports'], ['health', 'Health and beauty'], ['auto', 'Car'], ['play', 'Toys and games'], ['', 'Other']];
  function hotCard(x, t0) { var sv = pct(x), ph = E('span', 'dx-hp', E('span', 'dx-he', { tech: '\ud83d\udcbb', home: '\ud83c\udfe0', clothes: '\ud83d\udc5f', food: '\ud83d\uded2', sport: '\ud83c\udfcb\ufe0f', health: '\ud83e\uddf4', auto: '\ud83d\ude97', play: '\ud83c\udfae' }[x.c] || '\ud83c\udff7\ufe0f'), pic(x.i, 'dx-hi'), sv >= 5 ? E('span', 'dx-hs', sv + '% off') : null), a = OUT(x.u, 'Open deal', 'chip'); if (!a) return null; return E('section', 'card dx-hc2', ph, E('div', 'dx-price', E('span', 'dx-p', x.p ? usd(x.p) : x.off), sv ? E('s', 'mu', usd(x.was)) : null), (function () { var b = E('b', 'dx-ht', cut(x.t)); b.title = x.t; return b; })(), E('div', 'dx-n', [x.shop, x.v ? '\ud83d\udc4d ' + x.v : '', readOn(x.read, t0)].filter(Boolean).join(' \u00b7 ')), x.code ? E('div', '', codeBtn(x.code)) : null, x.e ? E('div', '', endTag(x.e, t0)) : null, a); }
  function hotTime() { var d = HT && HT.at ? new Date(HT.at) : null; return d && !isNaN(d) ? readOn(HT.at, today()) + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''; }
  function hotTab(t0) {
    var A = hotNow(t0); if (!HT) return [none('Loading hot deals\u2026')]; if (!A.length) return [none(HT.bad ? 'The hot list did not load. Check the internet and open this page again.' : 'No fresh hot list right now. Old deals are never shown.')];
    var n = function (k) { return A.filter(function (x) { return k === 'All' || x.c === k; }).length; }, L = A.filter(function (x) { return HK === 'All' || x.c === HK; }), S = L.slice(0, HN); if (!L.length) { HK = 'All'; L = A; S = L.slice(0, HN); }
    return [E('p', 'mu', 'What shoppers like most right now.'), E('div', 'chips dl-c dx-sw', HKS.filter(function (k) { return n(k[0]); }).map(function (k) { var b = E('button', 'chip', k[1] + ' (' + n(k[0]) + ')'); b.type = 'button'; b.setAttribute('aria-pressed', String(HK === k[0])); return M.on(b, function () { HK = k[0]; HN = 24; M.draw(); }); })), E('div', 'dx-hg', S.map(function (x) { return hotCard(x, t0); })), L.length > S.length ? E('div', 'chips dx-more', M.on(E('button', 'btn', 'Show ' + Math.min(24, L.length - S.length) + ' more'), function () { HN += 24; M.draw(); })) : null, E('p', 'dx-n', 'From Slickdeals and DealNews. A hot price can end at any time.')].filter(Boolean);
  }
  function card(x, t0) { // the tall card: only for the one best match of a search
    var sv = pct(x), y = x.si ? why(x.t)[1] : '';
    return E('section', 'card dx-card', E('div', 'dx-top', E('span', 'dx-shop', x.shop + (y ? ' \u00b7 ' + y : '')), endTag(x.e, t0)),
      E('b', 'dx-t', x.t),
      E('div', 'dx-price', E('span', x.p ? 'dx-p' : 'dx-p sm', x.p ? usd(x.p) : x.off), sv ? E('s', 'mu', usd(x.was)) : null, sv ? E('span', 'dx-save', sv + '% off') : null),
      x.note ? E('div', 'dx-n', x.note) : null, x.code ? E('div', 'dx-use', 'Price needs this code', codeBtn(x.code)) : null,
      E('div', 'dx-act', OUT(x.u, 'Open deal', 'btn'), x.dir ? (place().home ? OUT(mapTo(x.dir), 'Directions', 'chip') : OUT(mapNear(x.shop), 'Find one near', 'chip')) : null),
      E('div', 'dx-n', (x.via === 'Slickdeals' ? 'Posted ' : 'Price read ') + readOn(x.read, t0), x.via ? (x.via === 'Slickdeals' ? ' on ' : ' by ') + x.via : '', x.s && check(x.s).ok ? [' \u00b7 ', OUT(x.s, 'source', 'dx-src')] : null));
  }
  function grid(L, t0, key, n) {
    if (!L.length) return null; var all = OPEN[key] || L.length <= n + 1, S = all ? L : L.slice(0, n), G = items(S, t0);
    return all ? G : E('div', '', G, E('div', 'chips dx-more', M.on(E('button', 'chip', 'Show all ' + L.length), function () { OPEN[key] = 1; M.draw(); })));
  }
  function head(t, sub, to) { return E('div', 'dx-head', E('div', '', E('h2', '', t), sub ? E('p', 'mu', sub) : null), to ? M.on(E('button', 'chip', 'See all'), function () { tab(to); }) : null); }
  window.MANA_DEALS = { open: function (k) { TAB = k || 'today'; Q = ''; M.go('deals'); } };
  function tab(k) { if (TAB === 'today' && k !== 'today' && window.MANA_GLANCE) window.MANA_GLANCE.pushed(k); TAB = k; Q = ''; M.draw(); var n = document.querySelector('.dx-navs'); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: 'start' }); }
  function cols() { var m = M.q('main'), w = m ? m.clientWidth : 1000; return w < 700 ? 6 : Math.max(3, Math.floor((w - 20) / 260)); }
  function strip(L) { return E('div', 'dx-grid dx-strip', L); }
  function none(t) { return E('div', 'card pad', E('p', 'mu', t)); }

  // ---- Where am I? Home by default; a ZIP, city or address for trips. Kept only on this device; a store or map link gets it only when tapped.
  var HOME = 'Plano 75025', FAV = ['Costco', 'eBay', 'Target', 'Walmart', 'Kroger', 'Ross', 'Amazon'], NEAR_OPEN = false, SHOP = 'All';
  var Z3 = 'AL350-369,AK995-999,AZ850-865,AR716-729,CA900-961,CO800-816,CT060-069,DE197-199,DC200-200,VA201-201,DC202-205,FL320-349,GA300-319,GA398-399,HI967-968,ID832-838,IL600-629,IN460-479,IA500-528,KS660-679,KY400-427,LA700-714,ME039-049,MD206-219,MA010-027,MA055-055,MI480-499,MN550-567,MS386-397,MO630-658,MT590-599,NE680-693,NV889-898,NH030-038,NJ070-089,NM870-884,NY005-005,NY100-149,NC270-289,ND580-588,OH430-458,TX733-733,OK730-749,OR970-979,PA150-196,RI028-029,SC290-299,SD570-577,TN370-385,TX750-799,TX885-885,UT840-847,VT050-059,VA220-246,WA980-994,WV247-268,WI530-549,WY820-831'.split(',');
  var TXZ = [[750, 750, 'Home'], [752, 753, 'Dallas'], [751, 751, 'Dallas'], [760, 760, 'Arlington'], [761, 761, 'Fort Worth'], [762, 762, 'Denton'], [765, 765, 'Temple'], [766, 767, 'Waco'], [770, 774, 'Houston'], [775, 775, 'Galveston'], [776, 777, 'Beaumont'], [778, 778, 'College Station'], [780, 782, 'San Antonio'], [783, 784, 'Corpus Christi'], [785, 785, 'McAllen'], [786, 787, 'Austin'], [733, 733, 'Austin'], [790, 791, 'Amarillo'], [793, 794, 'Lubbock'], [797, 797, 'Midland'], [798, 799, 'El Paso'], [756, 757, 'Tyler']];
  var SN = 'AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC Washington DC,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming'.split(',').reduce(function (o, x) { o[x.slice(0, 2)] = x.slice(3); return o; }, {});
  function where() { var v = ''; try { v = localStorage.getItem('mana.near') || ''; } catch (e) {} v = v.trim().slice(0, 90); return v; }
  function setWhere(v) { try { v ? localStorage.setItem('mana.near', v) : localStorage.removeItem('mana.near'); } catch (e) {} NEAR_OPEN = false; M.draw(); }
  function place() { // {home, me, txt, zip, st, city, tx: city name in our own Texas gas list}
    var v = where(); if (!v) return { home: true, txt: HOME, zip: '75025', st: 'TX', city: 'Plano' }; if (v === '@me') return { me: true, txt: 'where I am now' };
    var z = v.match(/\b(\d{5})(?:-\d{4})?\s*$/) || v.match(/^\s*(\d{5})\s*$/), o = { txt: v, zip: z ? z[1] : '' }, cs, up = v.toLowerCase();
    if (o.zip) { var n = +o.zip.slice(0, 3); Z3.forEach(function (r) { if (!o.st && n >= +r.slice(2, 5) && n <= +r.slice(6)) o.st = r.slice(0, 2); }); if (o.st === 'TX') TXZ.forEach(function (r) { if (!o.tx && n >= r[0] && n <= r[1]) o.tx = r[2]; }); }
    cs = v.replace(/[\s,]*\d{5}(-\d{4})?\s*$/, '').match(/(?:^|,)\s*([A-Za-z .'-]{3,40}?)[\s,]+([A-Za-z]{2})\s*$/); if (cs && SN[cs[2].toUpperCase()]) { o.st = cs[2].toUpperCase(); o.city = cs[1].trim(); }
    if (!o.st) Object.keys(SN).forEach(function (k) { if (new RegExp('\\b' + SN[k] + '\\s*$', 'i').test(v)) { o.st = k; var c = v.replace(new RegExp('[\\s,]*' + SN[k] + '\\s*$', 'i'), '').split(',').pop().trim(); if (/^[A-Za-z .'-]{3,40}$/.test(c)) o.city = c; } });
    var g = LV && LV.gasaway && LV.gasaway.tx || {}; Object.keys(g).concat((LV && LV.gas && LV.gas.areas || []).map(function (a) { return a.c; })).forEach(function (c) { if ((!o.st || o.st === 'TX') && up.indexOf(c.toLowerCase()) >= 0) { o.st = 'TX'; o.tx = c; if (!o.city) o.city = c; } });
    return o; }
  function mapNear(q) { var w = place(); return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + (w.me ? ' near me' : ' near ' + (w.home ? 'Plano TX 75025' : w.txt))); }
  function saleUrls() { var w = place(), sl = function (s) { return s.trim().replace(/[^A-Za-z ]/g, '').replace(/\s+/g, '-'); }; if (w.home) return ['https://www.estatesales.net/TX/Plano/75025', 'https://garagesalefinder.com/yard-sales/plano-tx/'];
    return [w.city && w.st ? 'https://www.estatesales.net/' + w.st + '/' + sl(w.city) : 'https://www.estatesales.net/', w.zip ? 'https://garagesalefinder.com/yard-sales/' + w.zip + '/' : w.city && w.st ? 'https://garagesalefinder.com/yard-sales/' + sl(w.city).toLowerCase() + '-' + w.st.toLowerCase() + '/' : 'https://garagesalefinder.com/']; }
  function nearBar() {
    var w = place(), b = E('div', 'dx-near', E('span', '', 'Near: ', E('b', '', w.txt)), M.on(E('button', 'chip', NEAR_OPEN ? 'Close' : 'Change place'), function () { NEAR_OPEN = !NEAR_OPEN; M.draw(); var i = document.getElementById('dxnear'); if (i) i.focus(); }));
    if (!NEAR_OPEN) return b;
    var i = E('input', 'dx-q'), m = E('p', 'dx-n', 'ZIP works best. The place stays on this device; a map or store site sees it only when you tap its button.'); i.id = 'dxnear'; i.placeholder = 'ZIP, city and state, or address'; i.autocomplete = 'postal-code'; i.setAttribute('aria-label', 'ZIP, city or address'); if (!w.home && !w.me) i.value = w.txt;
    var use = function () { var v = i.value.replace(/[<>"]/g, '').trim(); if (v.length < 3) { m.textContent = 'Type a ZIP, or a city and state such as Denver, CO.'; return; } setWhere(v); }; i.onkeydown = function (e) { if (e.key === 'Enter') use(); };
    return E('div', 'card pad dx-nf', b, E('div', 'dx-nr', i, M.on(E('button', 'btn', 'Use this place'), use)), E('div', 'chips', M.on(E('button', 'chip', 'Near me now'), function () { setWhere('@me'); }), M.on(E('button', 'chip', 'Home, ' + HOME), function () { setWhere(''); })), m); }
  function awayGas(t0, full) { // gas when not at home: the state's AAA average, our own Texas city list, and live pump prices one tap away
    var w = place(), g = part('gasaway', 4, t0), av = g && w.st && g.st[w.st], L = g && w.tx && g.tx[w.tx], u = 'https://www.gasbuddy.com/home?search=' + encodeURIComponent(w.zip || w.txt) + '&fuel=1&method=all'; L = L ? L.slice().sort(function (a, b) { return a[1] - b[1]; }) : null;
    var here = w.me ? 'near you' : 'near ' + w.txt, sm = L || !av;
    return [E('section', 'card dx-gas', E('div', 'dx-hero', E('span', 'dx-shop', L ? 'Cheapest regular in ' + w.tx : av ? 'Average regular in ' + SN[w.st] : 'Gas ' + here), L || av ? E('div', 'dx-big', '$' + (L ? L[0][1] : av).toFixed(2)) : null, L ? E('b', '', L[0][0]) : null,
        av && L ? E('p', 'mu', SN[w.st] + ' average: $' + av.toFixed(2)) : !L ? E('p', 'mu', 'Tap for today\u2019s price at each station ' + here + ', cheapest first.') : null,
        E('div', 'chips', w.me ? OUT(mapNear('gas stations'), 'Gas prices near me', 'btn') : OUT(u, 'Cheapest pumps ' + here, 'btn'))),
      E('div', 'dx-list', (L || []).slice(0, full ? 9 : 5).map(function (r) { return E('div', 'dx-row', E('div', '', E('b', '', r[0]), E('div', 'dx-n', w.tx)), E('span', 'dx-rp', '$' + r[1].toFixed(2)), OUT(mapNear(r[0] + ' gas station'), 'Go', 'chip')); }), E('div', 'dx-row', E('div', '', E('b', '', 'Costco gas'), E('div', 'dx-n', 'Usually the lowest. Needs your card.')), OUT(mapNear('Costco gas station'), 'Find', 'chip')), E('div', 'dx-row', E('div', '', E('b', '', 'All stations on the map'), E('div', 'dx-n', 'Google Maps shows prices on the pins')), OUT(mapNear('gas stations'), 'Map', 'chip')))),
      E('p', 'dx-n', (av ? 'Averages from AAA, ' + readOn(g.d, t0) + '. ' : '') + (L ? 'Texas city prices are one per chain. ' : '') + 'Station prices open on GasBuddy or Google Maps, live for that place.')]; }
  function nearStores() { var w = place(); return E('div', 'chips dx-sw dl-c', ['Costco', 'Walmart', 'Target', 'Ross Dress for Less', 'Kroger', 'Indian grocery store', 'Great Clips', 'Outlet mall'].map(function (s) { return OUT(mapNear(s), s, 'chip'); })); }

  // ---- My stores: single items with a price at the stores the family uses. "Picked" = matches the kind of thing you buy.
  var WHY = [[/women|girl|venus|lotion|wreath/i, 'For the family', 1], [/kettlebell|dumbbell|\bbench\b|\brack\b|yoga|exercise|massag|compression|recovery|resistance|pull.?up|treadmill|foam roll|sauna/i, 'Gym and recovery', 6], [/running|sneaker|\bshoes?\b|\bboots?\b(?! leg)/i, 'Shoes', 5], [/\bmen.?s?\b|jacket|hoodie|tee\b|t.?shirt|pants|shorts|jogger|socks/i, 'Clothes for you', 5], [/laptop|monitor|keyboard|headphone|earbud|\bssd\b|tablet|ipad|iphone|router|charger|power bank|desktop|thinkcentre|omnibook/i, 'Tech', 4], [/backpack|luggage|suitcase/i, 'Bags', 3], [/cook|\bpan\b|blender|fryer|crock|kettle|mixer|instant pot|filter/i, 'Kitchen', 3], [/clean|scrub|storage|tote|vacuum|purifier|curtain|toothbrush/i, 'Home', 2]];
  function why(t) { for (var i = 0; i < WHY.length; i++) if (WHY[i][0].test(t)) return WHY[i]; return [0, '', 0]; }
  function catOf(t) { var y = why(t)[1]; return y === 'Gym and recovery' ? 'sport' : y === 'Shoes' || y === 'Clothes for you' || (y === 'For the family' && /shirt|shoe|dress|pants|legging/i.test(t)) ? 'clothes' : y === 'Tech' ? 'tech' : y === 'Kitchen' || y === 'Home' ? 'home' : ''; }
  function storeItems(t0) {
    var s = part('stores', 4, t0), L = [], seen = {};
    if (s) s.L.forEach(function (x) { if (check(x.u).ok && ago(x.d, t0) <= 5 && (!x.e || dayOf(x.e) >= t0)) L.push({ c: catOf(x.t), shop: x.st, t: x.t, p: x.p, was: x.was, e: x.e, u: x.u, read: x.d, code: x.code, via: x.v, si: 1 }); });
    return L.filter(function (x) { var k = x.shop + x.t.slice(0, 24); if (seen[k]) return false; seen[k] = 1; return true; }); }
  function krogerFood(t0) { var o = []; (FOUND && FOUND.groceries || []).forEach(function (g) { g.o.forEach(function (x) { if (x.st === 'kroger' && (x.e ? dayOf(x.e) >= t0 : ago(x.c, t0) <= 7)) o.push({ g: g.g, x: x }); }); }); return o; }
  function score(x) { return why(x.t)[2] + pct(x) / 18; }
  function myStores(t0) {
    if (!LV || !FOUND) return [none('Loading store prices\u2026')];
    var A = allDeals(t0).filter(function (x) { return FAV.indexOf(x.shop) >= 0 && x.p && x.c !== 'list'; }), K = krogerFood(t0), F = FAV.slice(0, 6), n = function (s) { return A.filter(function (x) { return x.shop === s; }).length + (s === 'Kroger' ? K.length : 0); };
    var out = [E('p', 'mu', 'Single items with a price, read this week. Gym, shoes, men\u2019s clothes and tech come first.'), E('div', 'chips dl-c dx-sw', ['All'].concat(F).map(function (s) { var b = E('button', 'chip', s === 'All' ? 'All' : s + ' (' + n(s) + ')'); b.setAttribute('aria-pressed', String(SHOP === s)); return M.on(b, function () { SHOP = s; M.draw(); }); }))];
    var S = A.filter(function (x) { return SHOP === 'All' || x.shop === SHOP; }).sort(function (a, b) { return score(b) - score(a); }), P = S.filter(function (x) { return why(x.t)[2] >= 3; }), R = S.filter(function (x) { return P.indexOf(x) < 0; });
    if (P.length) out.push(head('Picked for you', P.length + ' items'), grid(P, t0, 'mp' + SHOP, 24)); if (R.length) out.push(head(P.length ? 'More items' : 'Items'), grid(R, t0, 'mr' + SHOP, 9));
    if ((SHOP === 'All' || SHOP === 'Kroger') && K.length) out.push(head('Kroger food prices', 'For your grocery list'), E('section', 'card dx-list pad', K.map(function (k) { return E('div', 'dx-row', E('div', '', E('b', '', k.g), E('div', 'dx-n', k.x.u + (k.x.e ? ' \u00b7 to ' + shortD(dayOf(k.x.e)) : '') + ' \u00b7 read ' + readOn(k.x.c, t0))), E('span', 'dx-rp', usd(k.x.p)), OUT('https://www.kroger.com/search?query=' + encodeURIComponent(k.g.toLowerCase()), 'Kroger', 'chip')); })));
    if (SHOP === 'Ross' || SHOP === 'All') out.push(E('section', 'card pad', E('b', '', 'Ross'), E('p', '', 'Ross does not publish any item or price online, so no app can list them. Go early on a weekday, and look for clearance stickers. The January markdown is under Sale dates.'), E('div', 'chips', OUT(mapNear('Ross Dress for Less'), 'Nearest Ross', 'chip'))));
    if (!S.length && SHOP !== 'Ross' && !(SHOP === 'Kroger' && K.length)) out.push(none('No item price from ' + SHOP + ' was found in the last few days.'));
    out.push(E('p', 'dx-n', 'From DealNews and Slickdeals. A price can end early, and an online price can differ in the store.')); return out; }

  // ---- Returned and overstock goods. Shop pages opened and ratings read on 2026-12-23; tools/check_links.py reads the bf shops again every day.
  // n name, c city, a address, b what you can buy, r stars, k how many ratings, by who, bf page name on binfever.com, w Sunday to Saturday [open, close, price; 0 = closed], u other page, l its label, x note
  var BF = 'https://www.binfever.com/store/', RET = [
    { n: 'Best Buy open box', mi: 4, c: 'Plano, Frisco and Allen', a: '2800 N Central Expy, Plano TX 75074', b: 'Tech and appliances that people returned, checked by Best Buy, each with its own price. Open the list, pick an item, and choose your store for pickup.', r: 0, k: 0, by: '', u: 'https://www.bestbuy.com/site/searchpage.jsp?st=open+box', l: 'See items and prices', x: 'Stores: 2800 N Central Expy, Plano; 3333 Preston Rd and 5299 Eldorado Pkwy, Frisco; 190 E Stacy Rd, Allen.' },
    { n: 'Crazy Hot Deals', mi: 12, c: 'Garland', a: '3359 W Walnut St 100, Garland TX 75042', b: 'Store returns in bins. Everything has one price, and it drops each day.', r: 4.6, k: 928, by: 'Google', bf: 'crazy-hot-deals-garland-tx', w: [['10 AM', '8 PM', 4], ['9 AM', '8 PM', 2], ['9 AM', '8 PM', 1], ['9 AM', '6 PM', .5], 0, ['9 AM', '8 PM', 8], ['9 AM', '8 PM', 6]], x: 'Shoppers mention long lines, and Wednesday hours that change.' },
    { n: 'Daily Deals', mi: 12, c: 'Carrollton', a: '1927 E Belt Line Rd 170, Carrollton TX 75006', b: 'Returns and overstock from Amazon, Target and others, in bins.', r: 4.6, k: 539, by: 'Google', bf: 'daily-deals-carrollton-tx', w: [['10 AM', '7 PM', 7], ['10 AM', '7 PM', 5], ['10 AM', '7 PM', 3], ['10 AM', '4 PM', 1], ['10 AM', '7 PM', 12], ['9 AM', '8 PM', 12], ['9 AM', '8 PM', 9]], x: 'Go early for the best choice.' },
    { n: 'Bullseye Bargains', mi: 13, c: 'Garland', a: '2905 Miller Park N, Garland TX 75042', b: 'Returns and overstock in bins.', r: 4.5, k: 4, by: 'Google', bf: 'bullseye-bargains-bin-store-and-more-garland-tx', w: [['10 AM', '4 PM', 6], ['9 AM', '5 PM', 4], ['9 AM', '5 PM', 2], ['9 AM', '5 PM', 1], 0, ['9 AM', '5 PM', 12], ['10 AM', '4 PM', 8]] },
    { n: 'Mega Deals Ofertas', mi: 16, c: 'Garland', a: '219 W Kingsley Rd 302, Garland TX 75041', b: 'Returns and overstock in bins. Shoppers like the variety and the clean shop.', r: 4.1, k: 56, by: 'Google', bf: 'mega-deals-ofertas-garland-tx', w: [['10 AM', '8 PM', 6], ['10 AM', '8 PM', 4], ['10 AM', '8 PM', 2], ['10 AM', '7 PM', 1], 0, ['10 AM', '8 PM', 10], ['10 AM', '8 PM', 8]], x: 'Some shoppers complain about the service.' },
    { n: 'Bargain Bins', mi: 17, c: 'Garland', a: '3420 Broadway Blvd 115, Garland TX 75043', b: 'Returns and overstock in bins.', r: 4.1, k: 14, by: 'Google', bf: 'bargain-bins-inc-garland-tx', w: [['10 AM', '7 PM', 4], ['10 AM', '7 PM', 3], ['10 AM', '7 PM', 2], ['10 AM', '7 PM', 1], 0, ['9 AM', '7 PM', 7], ['9 AM', '7 PM', 5]] },
    { n: 'Crazy Deals', mi: 11, c: 'McKinney', a: '803 N McDonald St, McKinney TX 75069', b: 'Amazon returns in bins: home decor, electronics, brand-name goods.', r: 3.9, k: 18, by: 'Google', bf: 'crazy-deals-mckinney-tx', w: [['9 AM', '8 PM', 4], ['9 AM', '8 PM', 3], ['9 AM', '8 PM', 2], ['9 AM', '8 PM', 1], ['9 AM', '8 PM', 8], ['9 AM', '8 PM', 6.5], ['9 AM', '8 PM', 5]], x: 'Check the price at the register, and test electronics if they let you.' },
    { n: 'Best Buy Outlet', mi: 13, c: 'Farmers Branch', a: '4245 Lyndon B Johnson Fwy, Farmers Branch TX 75244', b: 'Open-box and clearance tech and appliances from Best Buy.', r: 3.7, k: 373, by: 'web listings', u: 'https://www.bestbuy.com/site/searchpage.jsp?st=open+box', l: 'Best Buy open-box list', x: 'This outlet has no page of its own. Yelp shoppers rate it lower, 2.6 from 12.' },
    { n: 'Deal Grabber', mi: 5, c: 'Plano', a: '3031 W 15th St, Plano TX 75075', b: 'Priced one by one, not in bins: small appliances, linens, kitchen, tools, toys, furniture. Sold as is.', r: 3.4, k: 10, by: 'Yelp', u: 'https://www.yelp.com/biz/deal-grabber-plano', l: 'Yelp page', x: 'Its own website is down. One listing says 10 AM to 7 PM.' },
    { n: 'Nellis Auction', mi: 18, c: 'Dallas', a: '2832 Anode Ln, Dallas TX 75220', b: 'Returns and overstock of every kind. The only one here where you see each item with a photo first.', r: 2.6, k: 31, by: 'RatingFacts, all its locations', u: 'https://www.nellisauction.com/', l: 'See items', x: 'Bid online, pick up within 7 days. A fee of about 15% is added. Complaints: items not as described.' }];
  function retShops() { var N = LK && LK.shops || {}; return RET.map(function (r) { var d = N[r.bf], o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; }); if (d) { if (d.r) { o.r = d.r; o.k = d.k; } if (d.w) o.w = d.w; o.shut = d.shut; } return o; }).filter(function (r) { return !r.shut; }).sort(function (a, b) { return (a.mi > 11) - (b.mi > 11) || (a.mi > 11 ? b.r - a.r || b.k - a.k : a.mi - b.mi); }); }
  function price(p) { return p < 1 ? Math.round(p * 100) + '\u00a2' : '$' + (p % 1 ? p.toFixed(2) : p); }
  function retRow(r, i, t0) {
    var W = r.w, d = t0.getDay(), t = W && W[d], hol = t0.getMonth() === 11 && t0.getDate() >= 24 || t0.getMonth() === 0 && t0.getDate() === 1, dn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return E('div', 'dx-row', E('div', '', E('div', 'dx-rh', E('span', 'dx-rank', String(i + 1)), E('b', '', r.n + ', ' + r.c), E('span', 'dx-tag', 'About ' + r.mi + ' miles'), r.r ? E('span', 'dx-star', '\u2605 ' + r.r.toFixed(1)) : null, !r.r ? null : E('span', 'dx-n', r.k.toLocaleString('en-US') + ' ratings, ' + r.by + (r.k < 10 ? ' (very few)' : ''))),
      E('div', 'dx-n', E('b', '', 'You can buy: '), r.b),
      W ? E('div', 'dx-n', E('b', '', 'Today: '), t ? 'everything ' + price(t[2]) + ', listed open ' + t[0] + ' to ' + t[1] : 'closed to restock', hol ? '. Holiday hours may differ, so call first.' : '') : null,
      W ? E('div', 'dx-wk', [1, 2, 3, 4, 5, 6, 0].map(function (k) { return E('span', k === d ? 'on' : '', E('i', '', dn[k]), E('b', '', W[k] ? price(W[k][2]) : 'Shut')); })) : null,
      r.x ? E('div', 'dx-n', E('b', '', 'Good to know: '), r.x) : null),
      E('div', 'dx-act', r.bf ? OUT(BF + r.bf, 'Prices and hours', 'chip dx-pg') : OUT(r.u, r.l, 'chip dx-pg'), OUT(mapTo(r.n + ' ' + r.a), 'Directions', 'chip'))); }
  function returnsTab(t0) {
    var w = place(), s = part('stores', 5, t0), O = s && s.outs || [];
    var on = [['Amazon Resale', 'Amazon\u2019s own returned and open-box items, sorted by condition. 30-day returns.', 'https://www.amazon.com/Warehouse-Deals/b?node=10158976011']].concat(O.filter(function (o) { return check(o.u).ok; }).map(function (o) { return [o.t, o.o, o.u]; }), [['eBay Refurbished', 'Tested items with a warranty.', 'https://www.ebay.com/b/eBay-Refurbished/bn_7040708936']]);
    var row = function (n, x, L) { return E('div', 'dx-row', E('div', '', E('b', '', n), E('div', 'dx-n', x)), L); };
    return [].concat.apply([], [E('p', 'mu', 'Shops that sell what people returned to Amazon, Target, Walmart and Best Buy.'), w.home ? null : head('Near ' + w.txt, ''),
      w.home ? [['Closest to home', 'Nearest on top. Miles are measured straight from 75025.', 0, 11], ['Farther away', 'About 12 to 18 miles, best rated on top. Bin stores change their stock every day and publish no item list.', 12, 99]].map(function (g) { return [head(g[0], g[1]), E('section', 'card dx-list dx-ret pad', retShops().filter(function (r) { return r.mi >= g[2] && r.mi <= g[3]; }).map(function (r, i) { return retRow(r, i, t0); }))]; }) : E('div', 'chips', ['Bin store Amazon returns', 'Liquidation store', 'Best Buy Outlet', 'Goodwill outlet'].map(function (q) { return OUT(mapNear(q), q, 'chip'); })),
      head('Online'), E('section', 'card dx-list pad', on.map(function (r) { return row(r[0], r[1], OUT(r[2], 'Open', 'chip')); })),
      E('section', 'card pad', E('b', '', 'Costco returns'), E('p', '', 'Costco has no shop for returned items. It sells them by the pallet or truck to dealers. Inside a warehouse, shoppers say a price ending in .97 is a markdown, and an odd ending such as .00 or .88 is often a manager\u2019s price on a returned or last item. Costco does not confirm this.')),
      E('section', 'card pad', E('b', '', 'Before you pay'), E('ul', '', ['Open the box and count the parts', 'Plug it in: most bin stores have a test outlet', 'Ask about returns; most of these shops say all sales are final', 'Skip car seats, helmets, medicine, food and beauty items'].map(function (t) { return E('li', '', t); })))]).reduce(function (a, b) { return a.concat(b); }, []); }

  // Gas: cheapest first. Costco prices are Costco's own; the others are one price per chain and city.
  function gasRows(g) {
    var R = (g.costco || []).map(function (c) { return { n: c.n, w: c.a, p: c.r, prem: c.p, own: 1, d: c.d, dir: 'Costco Gas ' + c.a }; });
    (g.areas || []).forEach(function (a) { a.L.forEach(function (x) { var n = x[0] === 'HEB Gas' ? 'H-E-B' : x[0]; R.push({ n: n, w: a.c, p: x[1], dir: n + ' gas station ' + a.c + ' TX' }); }); });
    return R.sort(function (a, b) { return a.p - b.p || (b.own || 0) - (a.own || 0); });
  }
  function gasBlock(t0, full) {
    if (!place().home) return awayGas(t0, full);
    var g = part('gas', 3, t0); if (!LV) return [none('Loading gas prices\u2026')]; if (!g) return [none('Gas prices could not be read in the last 3 days, so none are shown.')];
    var R = gasRows(g).filter(function (r) { return !r.d || ago(r.d, t0) <= 3; }), a = g.aaa, best = R[0], al = R.filter(function (r) { return r.n === 'Costco Allen'; })[0], md = t0.getMonth() * 100 + t0.getDate(), shut = md === 1125 || md === 1, S = full ? R : R.slice(0, 5).concat(al && R.indexOf(al) > 4 ? [al] : []), d = a && Math.round((a.now - a.week) * 100), y = a && Math.round((a.now - a.yday) * 100), tm = String(g.at).slice(11, 16).split(':');
    var mv = function (n, w) { return n === 0 ? 'same as ' + w : Math.abs(n) + '\u00a2 ' + (n > 0 ? 'more' : 'less') + ' than ' + w; };
    return [E('section', 'card dx-gas', E('div', 'dx-hero', E('span', 'dx-shop', 'Cheapest regular near home'), E('div', 'dx-big', '$' + best.p.toFixed(2)), E('b', '', best.n + ', ' + best.w), a ? E('p', 'mu', 'A 15-gallon fill is $' + (best.p * 15).toFixed(2) + '. That is $' + ((a.now - best.p) * 15).toFixed(2) + ' less than at the Dallas average.') : null, al && al !== best ? E('p', '', E('b', '', 'Costco Allen: $' + al.p.toFixed(2)), al.p - best.p < .005 ? ', the same price.' : ', ' + Math.round((al.p - best.p) * 100) + '\u00a2 more a gallon, so $' + ((al.p - best.p) * 15).toFixed(2) + ' more on a 15-gallon fill.') : null, E('div', 'chips', OUT(mapTo(best.dir), 'Directions', 'btn')),
      a ? E('p', 'dx-n', 'Dallas average (AAA): $' + a.now.toFixed(2) + ' regular, $' + a.prem.toFixed(2) + ' premium. ' + mv(y, 'yesterday') + ', ' + mv(d, 'a week ago') + '.') : null),
      E('div', 'dx-list', S.map(function (r) { return E('div', 'dx-row', E('div', '', E('b', '', r.n), E('div', 'dx-n', r.w + (r.prem ? ' \u00b7 premium $' + r.prem.toFixed(2) : ''))), E('span', 'dx-rp', '$' + r.p.toFixed(2)), OUT(mapTo(r.dir), 'Go', 'chip')); }),
        full ? null : E('div', 'chips dx-more', M.on(E('button', 'chip', 'All ' + R.length + ' prices'), function () { tab('gas'); })))),
      E('p', 'dx-n', 'Read ' + readOn(g.at, t0) + ' at ' + new Date(2000, 0, 1, +tm[0], +tm[1]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '. Costco prices come from Costco and need a membership' + (shut ? '; Costco gas is closed today' : '; pumps open ' + GAS_HOURS[t0.getDay()] + ' today') + '. The others are one price per chain and city, so a pump can differ by a few cents.')];
  }

  // Coupons: codes re-checked in the last days, and Great Clips' own offer pages.
  function codesNow(t0) { var c = part('codes', 4, t0); return c ? c.L.filter(function (x) { return ago(x.d, t0) <= 4 && (!x.e || dayOf(x.e) >= t0) && check(x.u).ok; }) : []; }
  function codeGroups(t0) { var by = {}, out = []; codesNow(t0).forEach(function (x) { var k = x.st + '|' + (x.st === 'Amazon' ? x.u : x.code); if (!by[k]) { by[k] = { st: x.st, code: x.code, d: x.d, e: x.e, L: [] }; out.push(by[k]); } if (x.d > by[k].d) by[k].d = x.d; by[k].L.push(x); }); return out; }
  function codeCard(g, t0) {
    var S = OPEN['c' + g.st + g.code] ? g.L : g.L.slice(0, 3);
    return E('section', 'card dx-card', E('div', 'dx-top', E('span', 'dx-shop', g.st), endTag(g.e, t0)), codeBtn(g.code),
      E('div', 'dx-n', g.st === 'Amazon' ? 'Works on this item only' : 'Works on'), S.map(function (x) { return E('div', 'dx-on', OUT(x.u, x.t, ''), x.o ? E('span', 'dx-n', x.o) : null); }),
      S.length < g.L.length ? M.on(E('button', 'chip', (g.L.length - S.length) + ' more'), function () { OPEN['c' + g.st + g.code] = 1; M.draw(); }) : null, E('div', 'dx-n dx-end', 'Checked by DealNews ' + readOn(g.d, t0)));
  }
  function clipCard(x, t0, d) { return E('section', 'card dx-card', E('div', 'dx-top', E('span', 'dx-shop', 'Great Clips'), endTag(x.e, t0)), E('div', 'dx-price', E('span', 'dx-p', x.o), x.o.indexOf('off') < 0 ? E('span', 'mu', 'haircut') : null), E('div', 'dx-n', x.w), E('div', 'dx-act', OUT(x.u, 'Open coupon', 'btn'), x.w.indexOf('Any') ? OUT(mapTo('Great Clips ' + x.w), 'Directions', 'chip') : null), E('div', 'dx-n dx-end', (x.e ? '' : 'Tap Redeem at the salon: the code lasts 14 days. ') + 'Read on Great Clips\u2019 own page ' + readOn(d, t0))); }
  function clipsNow(t0) { var c = part('clips', 7, t0); return c ? c.L.filter(function (x) { return (!x.e || dayOf(x.e) >= t0) && check(x.u).ok; }) : []; }
  function coupons(t0) {
    if (!LV) return [none('Loading coupons\u2026')];
    var G = codeGroups(t0), am = G.filter(function (g) { return g.st === 'Amazon'; }), ot = G.filter(function (g) { return g.st !== 'Amazon'; }), C = clipsNow(t0), ch = (LV.codes && LV.codes.checked || []).filter(function (s) { return !G.some(function (g) { return g.st === s; }); });
    var T = (LV && LV.tryc || []).filter(function (x) { return check(x.u).ok && ago(x.c, t0) <= 10; });
    return [E('p', 'mu', 'Tap a code to copy it, then paste it at checkout. Only codes re-checked in the last few days are here. A store can still end one early.'),
      head('Amazon', 'Amazon codes work on one product each.'), am.length ? E('div', 'dx-grid', am.map(function (g) { return codeCard(g, t0); })) : none('No checked Amazon code today.'),
      T.length ? E('section', 'card pad dx-try', E('b', '', 'Blue light glasses'), E('p', 'dx-n', 'No current coupon was found for the two pairs on your list. This other pair may have one:'), T.map(function (x) { return E('div', 'dx-on', OUT(x.u, x.t, ''), E('span', 'dx-n', x.n)); })) : null,
      C.length ? head('Great Clips', 'One coupon for each person. Prices are for a haircut.') : null, C.length ? E('div', 'dx-grid', C.map(function (x) { return clipCard(x, t0, LV.clips.d); })) : null,
      head('Other stores'), ot.length ? E('div', 'dx-grid', ot.map(function (g) { return codeCard(g, t0); })) : none('No checked code today.'),
      ch.length ? E('p', 'dx-n', 'Checked, no working code right now: ' + ch.join(', ') + '. Their sales without a code are under the other tabs.') : null];
  }

  // Local sales, Allen outlets, sale dates
  var GOODS = [['Furniture', /furnitur|sofa|couch|dresser|bedroom|dining|table|chair|recliner|desk/i], ['Kitchen things', /kitchen|cookware|dish|china\b|pyrex|glassware/i], ['Tools and garage', /\btools?\b|garage|workshop|lawn|mower/i], ['Clothes and shoes', /cloth(es|ing)|shoes|purse|handbag|apparel/i], ['Jewelry', /jewel|gold\b|sterling|watches/i], ['Electronics', /electronic|\btvs?\b|stereo|speaker|computer/i], ['Appliances', /applianc|washer|refrigerator|freezer/i], ['Toys and games', /\btoys?\b|games|lego/i], ['Books and music', /books|vinyl|records|piano|guitar/i], ['Art and decor', /\bart\b|artwork|decor|décor|painting|lamps?|rugs?/i], ['Vintage and collectibles', /vintage|antique|collectib|primitive|mid.?century/i], ['Fabric and crafts', /fabric|quilt|sewing|craft|yarn/i], ['Holiday decorations', /christmas|holiday/i], ['Exercise gear', /exercise|gym|fitness|treadmill|weights/i]];
  function cut(t) { t = String(t); return t.length > 78 ? t.slice(0, 78).replace(/\s+\S*$/, '') + '…' : t; }
  function saleKind(t) { return /estate/i.test(t) ? 'A company sells everything inside a home. Walk in, pick, and pay the price on the tag. Prices usually drop on the last day.' : /auction/i.test(t) ? 'An auction: you bid, and the highest bid wins. Open it to see each lot.' : /moving/i.test(t) ? 'A family is moving and sells what they will not take. You can ask for a lower price.' : /garage|yard/i.test(t) ? 'A family sells used things from the garage. Small prices, and you can ask for less.' : 'A sale in person. Open it to see the photos and rules.'; }
  function localRows(t0, n) {
    loadDetail(); var l = part('local', 8, t0), D = DT && DT.local || {}, same = DT && DT.same || [], L = l ? l.L.filter(function (x) { return dayOf(x.e) >= t0 && check(x.u).ok && same.indexOf(x.u) < 0; }) : []; if (!L.length) return none(LV ? 'No estate or moving sale is listed near Plano right now.' : 'Loading local sales…');
    return E('div', 'dx-lsw', L.slice(0, n || 99).map(function (x) {
      var b = dayOf(x.b), on = b <= t0, d = D[x.u] || {}, tx = (d.t || '') + '. ' + (d.d || ''), G = GOODS.filter(function (g) { return g[1].test(tx); }).map(function (g) { return g[0]; }), P = (d.p || []).slice(0, n ? 3 : 6), ty = /auction/i.test(tx) ? 'auction' : /moving/i.test(x.t + tx) && !/estate/i.test(x.t) ? 'moving' : /estatesales\.net|estate/i.test(x.u + x.t) ? 'estate' : x.t;
      return E('section', 'card dx-ls', E('div', 'dx-top', E('b', 'dx-bt', ty === 'auction' ? 'Auction in ' + x.c : cut(x.t)), on ? E('span', 'dx-tag hot', +dayOf(x.e) === +t0 ? 'Last day' : 'On now') : E('span', 'dx-tag ok', 'Coming')),
        E('div', 'dx-why', saleKind(ty)),
        P.length ? E('div', 'dx-pics', P.map(function (u) { return pic(u, 'dx-pic'); })) : null,
        G.length ? E('div', 'dx-why', E('b', '', 'What is there: '), G.join(', ').replace(/, (.)/g, function (m, c) { return ', ' + c.toLowerCase(); }) + '.') : E('div', 'dx-why', E('b', '', 'What is there: '), d.n ? 'the seller wrote no list. Look at the photos.' : 'the seller has not said yet.'),
        !n && d.d ? E('details', 'dx-own', E('summary', '', 'Seller’s own words'), E('p', '', d.d)) : null,
        E('div', 'dx-why', E('b', '', 'When: '), span(b, dayOf(x.e)) + (x.h ? ', opens ' + x.h + (on ? '' : ' on the first day') : '')),
        E('div', 'dx-n', 'Prices are on the tags at the sale' + (d.p && d.p.length ? '; some photos show them' : '') + '. ' + x.c + '.'),
        E('div', 'dx-act', OUT(x.u, d.n > 3 ? 'See all ' + d.n + ' photos and address' : 'See photos and address', 'btn')));
    }));
  }
  var ALLEN = ['Nike', 'Adidas', 'ASICS', 'New Balance', 'Columbia', 'Under Armour', 'Polo Ralph Lauren', 'Ralph Lauren', 'Coach', 'Coach Outlet', 'Michael Kors', 'Kate Spade', 'Tory Burch', 'Aerie', 'American Eagle', 'Ann Taylor', 'Banana Republic', 'Brooks Brothers', 'Crocs', 'Clarks', 'Carter\'s', 'Bath & Body Works', 'Le Creuset'];
  var ALLEN_H = ['11 AM to 6 PM', '10 AM to 8 PM', '10 AM to 8 PM', '10 AM to 8 PM', '10 AM to 8 PM', '10 AM to 9 PM', '10 AM to 9 PM'];
  function localTab(t0) {
    var w = place(), u = saleUrls();
    return [E('p', 'mu', w.home ? 'Real sales near Plano that you visit in person. Each one says what it is and what is there. Some give the address only on the morning of the sale.' : 'Live lists for ' + w.txt + '. The list with dates in this app is for home only.'), w.home ? localRows(t0) : null, head(w.home ? 'More places to look' : 'Look here'),
      E('section', 'card dx-list pad', [['GarageSaleFinder', 'Garage and yard sales by day', u[1]], ['EstateSales.net', 'Whole-house sales with photos', u[0]], ['Facebook Marketplace', 'People near you; free items too', 'https://www.facebook.com/marketplace/'], ['Craigslist garage sales', w.home ? 'Dallas area, within 15 miles' : 'Pick the nearest city', w.home ? 'https://dallas.craigslist.org/search/gms?postal=75025&search_distance=15' : 'https://geo.craigslist.org/iso/us' + (w.st ? '/' + w.st.toLowerCase() : '')], ['HiBid auctions', 'Bid online, pick up near you', 'https://www.hibid.com/'], ['ShopGoodwill', 'Goodwill\u2019s own online auctions', 'https://shopgoodwill.com/']].map(function (r) { return E('div', 'dx-row', E('div', '', E('b', '', r[0]), E('div', 'dx-n', r[1])), OUT(r[2], 'Open', 'chip')); })),
      E('div', 'chips dx-more', M.on(E('button', 'chip', 'Returned goods from Amazon, Target and others'), function () { tab('returns'); }))]; }
  function outlet(t0) {
    var md = t0.getMonth() * 100 + t0.getDate(), h = md === 1125 ? 'Closed today (Christmas)' : md === 1124 || md === 1131 ? 'Holiday hours today, about 10 AM to 6 PM' : 'Usually ' + ALLEN_H[t0.getDay()] + ' today';
    return [E('section', 'card pad dx-place', E('div', '', E('b', '', 'Allen Premium Outlets'), E('div', 'mu', '820 W Stacy Rd, Allen'), E('div', 'dx-n', h + '. Holiday hours can change; check before you drive.')), E('div', 'chips', OUT(mapTo('Allen Premium Outlets 820 W Stacy Rd Allen TX'), 'Directions', 'btn'), OUT('https://www.premiumoutlets.com/outlet/allen', 'Mall website', 'chip'))),
      head('Items on sale from brands with a store there')].concat(brandItems(t0));
  }
  function brandItems(t0) { // single items; the outlet shops themselves publish no item prices
    var b = part('brands', 6, t0), L = b ? b.L.filter(function (x) { return x.st && check(x.u).ok && ago(x.d, t0) <= 6 && (!x.e || dayOf(x.e) >= t0); }).map(function (x) { return { c: 'clothes', shop: x.st, t: x.t, p: x.p, was: x.was, e: x.e, u: x.u, read: x.d, code: x.code, via: x.v, si: 1, note: x.at && x.at.replace(/\W/g, '').toLowerCase().indexOf(x.st.replace(/\W/g, '').toLowerCase()) < 0 ? 'Sold at ' + x.at : '' }; }) : [], seen = {};
    allDeals(t0).forEach(function (x) { if (x.p && ALLEN.some(function (a) { return x.shop === a || new RegExp('\\b' + a.replace(/[^\w ]/g, '.') + '\\b', 'i').test(x.t); })) L.push(x); });
    L = L.filter(function (x) { var k = x.t.toLowerCase().replace(/\W/g, '').slice(0, 24); if (seen[k]) return false; seen[k] = 1; return true; }).sort(function (a, b) { return score(b) - score(a); });
    return [E('p', 'mu', 'These are online prices. The outlet shops do not publish their own item prices, so use these to judge a tag in the store: if the outlet asks more, buy online.'), L.length ? grid(L, t0, 'allen', 24) : none(LV ? 'No single item from these brands is on sale today.' : 'Loading\u2026')]; }
  function calRows(t0) {
    var c = part('cal', 45, t0), L = c ? c.L.map(function (x) { return { n: x.n, k: x.k, b: dayOf(x.b), e: dayOf(x.e), t: x.t, s: x.s }; }) : [];
    events(t0).forEach(function (v) { if (/^Texas/.test(v.n) || !c) L.push({ n: v.n, k: 'Tax-free', b: v.s, e: v.e, t: v.note, s: /^Texas/.test(v.n) ? 'A' : 'E', u: v.lu }); });
    return L.filter(function (x) { return x.b && (x.e || (x.b > t0 ? x.b : add(x.b, 14))) >= t0; }).sort(function (a, b) { return a.b - b.b; });
  }
  // every sale row opens a page: the store's sale page when it was seen to open today, else its front page, else a web search (shops.json, links.json)
  function saleUrl(x, on) {
    if (x.u) return [x.u, 'Open'];
    var s = SITES && SITES[x.n], k = LK && LK.sale && LK.sale[x.n];
    if (s && k === 'sale') return [s[0], on ? 'See sale' : 'Sale page'];
    if (s && k !== 'no') return [s[1], 'Open store'];
    return ['https://www.google.com/search?q=' + encodeURIComponent(x.n + ' sale'), 'Search'];
  }
  function itemRow(y, t0, n) {
    var off = y.was > y.p ? Math.round(100 - y.p * 100 / y.was) : 0;
    return E('div', 'dx-it', y.i ? pic(y.i, 'dx-ip') : null, E('div', 'dx-ib', E('b', 'dx-t', cut(y.t.replace(/^[^)(]{0,30}\):\s*/, ''))), E('div', 'dx-price', E('span', 'dx-rp', usd(y.p)), off ? E('s', 'mu', usd(y.was)) : null, off ? E('span', 'dx-save', off + '% off') : null), y.code ? E('div', 'dx-use', 'Price needs this code', codeBtn(y.code)) : null, E('div', 'dx-n', 'At ' + n + ' · ' + (y.v === 'Slickdeals' ? 'posted ' : 'read ') + readOn(y.d, t0))), OUT(y.u, 'Open item', 'chip'));
  }
  function saleItems(n, t0) { var L = DT && DT.sale && DT.sale[n] || []; return L.filter(function (y) { return ago(y.d, t0) <= 6 && (!y.e || dayOf(y.e) >= t0) && check(y.u).ok; }).sort(function (a, b) { return (b.was ? 1 - b.p / b.was : 0) - (a.was ? 1 - a.p / a.was : 0); }); }
  function saleCard(x, t0, first) { // an open sale: one line per store; open it to see the things in it, each with its price and its own link
    var L = saleItems(x.n, t0), k = 'si' + x.n, S = OPEN[k] ? L : L.slice(0, 5), go = saleUrl(x, true), lo = L.reduce(function (n, y) { return y.p && y.p < n ? y.p : n; }, 1e9), d = E('details', 'card dx-sd', E('summary', '', E('span', 'dx-sn', E('b', '', x.n), E('span', 'dx-n', x.t + ' \u00b7 ' + L.length + (L.length === 1 ? ' item' : ' items') + (lo < 1e9 ? ' from ' + usd(lo) : ''))), E('span', 'dx-tag', x.e ? 'To ' + x.e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'On now')), E('div', 'dx-is', S.map(function (y) { return item({ shop: '', t: y.t, p: y.p, was: y.was, e: y.e, u: y.u, read: y.d, code: y.code }, t0); })),
      E('div', 'dx-act', L.length > 5 ? M.on(E('button', 'chip', OPEN[k] ? 'Show fewer' : 'Show all ' + L.length + ' items'), function () { OPEN[k] = !OPEN[k]; OPEN['sd' + x.n] = 1; M.draw(); }) : null, OUT(mapNear(x.n), 'Nearest store', 'chip'), M.out(go[0], 'Whole sale', 'chip')));
    d.open = OPEN['sd' + x.n] === undefined ? !!first : !!OPEN['sd' + x.n]; d.addEventListener('toggle', function () { OPEN['sd' + x.n] = d.open ? 1 : 0; }); return d;
  }
  function dateRow(x, t0) {
    var on = x.b <= t0, n = Math.round((x.b - t0) / 864e5), go = saleUrl(x, on);
    return E('div', 'dx-row', E('div', 'dx-when', on ? (x.e ? 'To ' + x.e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'On now') : span(x.b, x.e)), E('div', '', E('b', '', x.n), E('div', 'dx-n', x.t)), x.s === 'E' ? E('span', 'dx-tag q', 'Expected') : on ? null : E('span', 'dx-tag ok', n === 1 ? 'Tomorrow' : 'Announced'), M.out(go[0], go[1], 'chip'));
  }
  function dates(t0) {
    if (!LV) return [none('Loading sale dates\u2026')];
    var R = calRows(t0), lim = add(t0, 30), kinds = ['All'].concat(R.map(function (x) { return x.k; }).filter(function (k, i, a) { return a.indexOf(k) === i; }));
    var W = { now: function (x) { return x.b <= t0; }, next: function (x) { return x.b > t0 && x.b <= lim; }, year: function (x) { return x.b > lim; } }, nm = { now: 'On now', next: 'Next 30 days', year: 'Rest of the year' };
    var chip = function (t, on, fn) { var b = E('button', 'chip', t); b.setAttribute('aria-pressed', String(on)); return M.on(b, fn); };
    var S = R.filter(W[CALW]).filter(function (x) { return CALK === 'All' || x.k === CALK; }), out = [];
    if (CALW === 'now' && S.length) {
      loadDetail(); var seenS = {}, H = S.filter(function (x) { if (!saleItems(x.n, t0).length || seenS[x.n]) return false; return seenS[x.n] = 1; }), N0 = S.filter(function (x) { return !seenS[x.n]; });
      if (!DT) out.push(none('Loading the items…'));
      if (H.length) out.push(head('Items on sale now', H.length + ' stores. Tap a store to see its items.'), E('div', 'dx-lsw', H.map(function (x, i) { return saleCard(x, t0, i === 0); })));
      if (DT && N0.length) out.push(head('Sales with no item prices', 'These sales are on, but no single item with a price was published this week. The link opens the store’s sale page.'), E('section', 'card dx-list pad', N0.map(function (x) { return dateRow(x, t0); })));
    }
    else if (CALW !== 'year') out.push(S.length ? E('section', 'card dx-list pad', S.map(function (x) { return dateRow(x, t0); })) : none('Nothing in this group. Try another one above.'));
    else { var by = {}, ord = []; S.forEach(function (x) { var m = x.b.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); if (!by[m]) { by[m] = []; ord.push(m); } by[m].push(x); }); ord.forEach(function (m, i) { var d = E('details', 'card dl-m pad dx-list', E('summary', '', m + ' (' + by[m].length + ')'), by[m].map(function (x) { return dateRow(x, t0); })); d.open = i === 0; out.push(d); }); if (!ord.length) out.push(none('Nothing in this group.')); }
    return [E('p', 'mu', R.length + ' sales from now to ' + (R.length ? R[R.length - 1].b.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '') + '. Announced = the store gave the date. Expected = a guess from last year\u2019s date.'),
      E('div', 'chips dl-c dx-sw', Object.keys(nm).map(function (k) { return chip(nm[k] + ' (' + R.filter(W[k]).length + ')', CALW === k, function () { CALW = k; M.draw(); }); })), E('div', 'chips dl-c dx-sw', kinds.map(function (k) { return chip(k, CALK === k, function () { CALK = k; M.draw(); }); }))].concat(out, [calCard()]);
  }
  function groceries() {
    var S = FOUND && FOUND.stores || {}, L = ['patel', 'bazaar', 'mandi'].filter(function (k) { return S[k] && check(S[k].flier).ok; });
    return [window.MANA_PAID ? MANA_PAID.card() : null, E('section', 'card pad dx-place', E('div', '', E('b', '', 'This week\u2019s shopping list'), E('div', 'dx-n', 'Every item on the family food plan, with its brand, price and store.')), E('div', 'chips', M.on(E('button', 'btn', 'Open Food plan'), function () { M.go('food'); }))),
      L.length ? E('section', 'card pad dx-list', L.map(function (k) { return E('div', 'dx-row', E('div', '', E('b', '', PLACES[k][0]), E('div', 'dx-n', PLACES[k][1])), OUT(S[k].flier, 'Store page', 'chip'), OUT(mapTo(PLACES[k][2]), 'Go', 'chip')); })) : null].concat(bobby());
  }
  // Bobby Parrish's named picks (addons/brands.js), and his newest videos for every store
  function bobby() { var B = window.BRANDS; if (!B) return []; var G = {}, O = []; B.picks().forEach(function (k) { if (!G[k.st]) { G[k.st] = []; O.push(k.st); } G[k.st].push(k); });
    var row = function (k) { return E('div', 'dx-row', E('div', '', E('b', '', k.b), E('div', 'dx-n', [k.item, /^(empty|none|n\/?a|null)$/i.test(k.u || '') ? '' : k.u, k.p ? 'seen in ' + new Date(k.c + 'T12:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'price not shown'].filter(Boolean).join(' \u00B7 '))), k.p ? E('b', '', usd(k.p)) : null, OUT(B.url(k), 'Open', 'chip')); };
    return [head('Bobby Approved brands', 'By store, with the price when it was seen')].concat(O.map(function (s) { var L = G[s], more = L.length > 8 ? E('details', '', E('summary', '', (L.length - 8) + ' more'), L.slice(8).map(row)) : null; return E('section', 'card pad dx-list', E('b', 'dx-shop', L[0].store), L.slice(0, 8).map(row), more); }), [
    E('section', 'card pad', E('b', '', 'What Bobby says now, by store'), E('div', 'dx-n', B.note), E('div', 'chips', B.stores.map(function (s) { return OUT(B.tube(s), s, 'chip'); })))]); }
  // Fun: movies, free weekend events, trips. live.json "fun" is read every morning; each part hides itself when it is old.
  function funPart(k, days, t0) { var f = LV && LV.fun; return f && f[k] && ago(f[k + 'D'], t0) <= days ? f[k] : null; }
  function tidy(t) { return String(t).replace(/\*+/g, '').replace(/\[Email Delivery\)?\]?/i, '(by email)').replace(/^\$20, Cinemark \$25 eGift Card/, 'Cinemark $25 eGift card for $20').replace(/\bwyb\b/i, 'when you buy a').replace(/\bGC\b/g, 'gift card').replace(/\bTix\b/g, 'tickets').trim(); }
  function funRow(a, b, tag, u, lab) { return E('div', 'dx-row', E('div', '', E('b', '', tidy(a)), b ? E('div', 'dx-n', b) : null), tag || null, check(u).ok ? OUT(u, lab || 'Open', 'chip') : null); }
  function evRows(t0, n) { var L = (funPart('ev', 8, t0) || []).filter(function (x) { return dayOf(x.e) >= t0; }), nr = /^(Plano|Allen|Frisco|Richardson|McKinney)$/; L = L.filter(function (x) { return nr.test(x.c); }).concat(L.filter(function (x) { return !nr.test(x.c); })); return { n: L.length, el: L.slice(0, n || 40).map(function (x) { return funRow(x.t, x.h + ' · ' + x.w, E('span', 'dx-tag ok', 'Free'), x.u, 'Details'); }) }; }
  function cineBox(t0) {
    var c = funPart('cine', 4, t0); if (!c) return none(LV ? 'The Costco price could not be read in the last days.' : 'Loading…');
    var h = (c.h || []).map(function (x) { return x[1]; }), lo = Math.min.apply(null, h), o = (c.o || []).filter(function (x) { return ago(x.d, t0) <= 60 && check(x.u).ok; });
    return E('section', 'card pad', E('div', 'dx-top', E('span', 'dx-shop', 'Costco · Cinemark gift cards, 4 of $25'), E('span', 'dx-tag' + (c['in'] ? ' ok' : ' hot'), c['in'] ? 'In stock online' : 'Out of stock online')),
      E('div', 'dx-price', E('span', 'dx-p', usd(c.p)), E('s', 'mu', usd(c.v)), E('span', 'dx-save', Math.round((1 - c.p / c.v) * 100) + '% off')),
      E('div', 'dx-n', 'Checked ' + readOn(c.d, t0) + (h.length > 2 ? '. Lowest in ' + h.length + ' checks: ' + usd(lo) : '. The price is checked every morning') + '. Your warehouse may still have the cards.'),
      E('div', 'dx-act', OUT(c.u, 'Open at Costco', 'btn')),
      o.length ? E('div', 'dx-list', E('b', '', 'Also seen, newest first'), o.map(function (x) { return funRow(x.t, 'Posted ' + readOn(x.d, t0) + (ago(x.d, t0) > 7 ? '. May have ended; open it to check' : ''), null, x.u); })) : null); }
  function tripRow(x, t0) { var t = tidy(x.t).replace(/ or Vice Versa/i, '').replace(/ Airfares? on /i, ' on ').replace(/ BE \(/, ', basic fare (').replace(/^Round ?Trip /i, ''), pr = x.p ? '$' + x.p + (x.per ? ' ' + x.per : '') : x.o || ''; return E('div', 'dx-row', E('div', '', E('b', '', t), pr ? E('div', 'dx-price', E('span', 'dx-p sm', pr), x.was ? E('s', 'mu', x.was) : null) : null, E('div', 'dx-n', [x.s, (x.v === 'Slickdeals' ? 'posted ' : 'price read ') + readOn(x.d, t0)].filter(Boolean).join(' · ').replace(/^./, function (c) { return c.toUpperCase(); }))), check(x.u).ok ? OUT(x.u, 'Open', 'chip') : null); }
  function md(s) { return dayOf(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function aveloSale(t0) { // Avelo's own sale, only while it can still be booked and only if it covers McKinney
    var a = funPart('av', 4, t0), s = a && a.sale; if (!s || dayOf(s.e) < t0) return null;
    return E('section', 'card pad', E('div', 'dx-top', E('span', 'dx-shop', 'Avelo · McKinney airport'), endTag(s.e, t0)), E('div', 'dx-price', E('span', 'dx-p sm', s.o)), E('p', '', s.to.length ? 'From McKinney to ' + s.to.join(', ') + '.' : 'All Avelo flights.'),
      E('div', 'dx-n', (s.f ? 'Fly ' + md(s.f) + ' to ' + md(s.l) + '. ' : '') + (s.no ? 'Not on ' + s.no.replace(/(\d+\/\d+)\/\d+/g, '$1') + '. ' : '') + 'Taxes are not discounted.'), E('div', 'dx-use', 'Use this code', codeBtn(s.code)), E('div', 'dx-act', OUT('https://www.aveloair.com/', 'Search flights', 'btn'), OUT(s.u, 'Sale rules', 'chip'))); }
  function aveloBox(t0) {
    var a = funPart('av', 8, t0), s = aveloSale(t0); if (!a) return [none(LV ? 'The McKinney list could not be read in the last days.' : 'Loading…')];
    var F = (a.f || []).filter(function (x) { return ago(x.d, t0) <= 14; });
    return [s || none('No Avelo sale for McKinney right now. It is checked every morning.'), F.length ? E('section', 'card dx-list pad', F.map(function (x) { return funRow(x.t, 'Posted ' + readOn(x.d, t0), null, x.u); })) : null,
      a.r.length ? E('details', 'card pad dx-list', E('summary', '', 'Nonstop cities and days (' + a.r.length + ')'), a.r.map(function (r) { return funRow(r.n, r.d, null, 'https://www.aveloair.com/', 'Fares'); })) : null,
      E('div', 'card pad', E('div', 'dx-n', 'Avelo shows today’s fare only in its own search. A small bag under the seat is free; a carry-on, a checked bag and seat choice cost extra, so compare the total.'), E('div', 'chips', OUT('https://www.aveloair.com/', 'Avelo fares', 'chip'), OUT(mapTo('McKinney National Airport 1910 FM 546 McKinney TX 75069'), 'Directions', 'chip')))]; }
  function funTab(t0) {
    var w = place(), T = (funPart('tr', 8, t0) || []).filter(function (x) { return ago(x.d, t0) <= 9; }), k = function (n) { return T.filter(function (x) { return x.k === n; }); }, card2 = function (L) { return E('section', 'card dx-list pad', L); }, ev = evRows(t0), ab = k('abroad'), us = k('us');
    var q = encodeURIComponent(w.me ? 'near me' : 'near ' + (w.home ? 'Plano TX' : w.txt));
    return [head('Cinemark'), cineBox(t0),
      card2([funRow('Discount Tuesday', 'Lower ticket price all day at most Cinemark theatres, no code. Holiday weeks can be left out.', null, 'https://www.cinemark.com/discounts/discount-tuesdays', 'See days'), funRow('Student, matinee and family day', 'Bring a student ID. No code needed.', null, 'https://www.cinemark.com/discounts', 'See all'),
        w.home ? funRow('Cinemark West Plano', 'Movies and times today', null, 'https://www.cinemark.com/theatres/tx-plano/cinemark-west-plano-xd-and-screenx', 'Times') : null, w.home ? funRow('Cinemark Legacy, Plano', 'Movies and times today', null, 'https://www.cinemark.com/theatres/tx-plano/cinemark-legacy-and-xd', 'Times') : funRow('Cinemas ' + (w.me ? 'near me' : 'near ' + w.txt), 'On the map', null, mapNear('Cinemark'), 'Map')].filter(Boolean)),
      k('movie').length ? head('Other movie tickets') : null, k('movie').length ? card2(k('movie').map(function (x) { return tripRow(x, t0); })) : null,
      head('Events', w.home ? 'Free, this weekend and next. Nearest cities first.' : 'Live lists for ' + w.txt), w.home ? (ev.n ? card2(ev.el) : none(LV ? 'No free event is listed right now.' : 'Loading…')) : null,
      card2([funRow('Events on Google', 'Concerts, shows and fairs by date', null, 'https://www.google.com/search?q=events+' + q + '&ibp=htl;events'), w.home ? funRow('Plano city events', 'Festivals and downtown', null, 'https://www.visitplano.com/events/') : null, w.home ? funRow('Kids and family events in Plano', 'Day by day', null, 'https://kidseventsthisweek.com/tx/plano') : null, funRow('Eventbrite', 'Workshops, music, meetups', null, 'https://www.eventbrite.com/')].filter(Boolean)),
      head('Flights from McKinney', 'Avelo, the only airline there')].concat(aveloBox(t0), [head('Flights from Dallas', 'DFW and Love Field'), k('fly').length ? card2(k('fly').map(function (x) { return tripRow(x, t0); })) : none(LV ? 'No low fare from Dallas was posted in the last week.' : 'Loading…'),
      us.length ? head('Trips in the US') : null, us.length ? card2(us.map(function (x) { return tripRow(x, t0); })) : null,
      ab.length ? E('details', 'card pad dx-list', E('summary', '', 'Trips abroad and cruises (' + ab.length + ')'), E('p', 'dx-n', 'These leave the US. On a work or family visa, ask your immigration lawyer before you book.'), ab.map(function (x) { return tripRow(x, t0); })) : null,
      card2([funRow('Costco Travel', 'Hotels, cars and packages for members', null, 'https://www.costcotravel.com/'), funRow('Google Flights', 'All dates for one route', null, 'https://www.google.com/travel/flights'), funRow('Hotels ' + (w.home || w.me ? 'near me' : 'in ' + w.txt), 'Prices by date', null, 'https://www.google.com/travel/search?q=hotels+' + q)])]).filter(Boolean).map(function (n) { if (n.style && !n.classList.contains('dx-head')) n.style.marginBottom = '12px'; return n; }); }
  // a store-wide "up to 75% off" is not an item (Vamshi 12/23): the store's single items with a price take its place, and the sale page goes to the end
  function split(L, k, t0) {
    loadDetail(); var W = L.filter(function (x) { return !x.p && /%|sitewide/i.test(x.off || ''); }), I = L.filter(function (x) { return W.indexOf(x) < 0; }), done = {};
    W.forEach(function (x) { if (done[x.shop]) return; done[x.shop] = 1; saleItems(x.shop, t0).forEach(function (y) { if (!I.some(function (z) { return z.u === y.u; }) && FIT(y.t, k)) I.push({ c: k, shop: x.shop, t: cut(y.t), p: y.p, was: y.was, e: y.e, u: y.u, read: y.d, code: y.code, via: y.v }); }); });
    return { I: I, W: W };
  }
  var FITR = { sport: /ball|bike|cycl|fitness|gym|dumb|weight|yoga|golf|tennis|pickle|camp|hik|run|sport|ski|swim|kayak|tent|bottle|goal|helmet|basket|treadmill|trainer|training/i, clothes: /shirt|jacket|pant|short|shoe|boot|sock|hoodie|coat|polo|jean|sneaker|fleece|legging|sweat|vest|glove|hat|cap\b|dress|clog|jogger|tee\b/i, tech: /tv|monitor|laptop|phone|tablet|headphone|earbud|speaker|ssd|camera|watch|console|controller|router|printer|charger|keyboard|mouse|pc\b|gb\b|tb\b/i };
  function FIT(t, k) { return FITR[k] ? FITR[k].test(t) : k === 'home' ? !FITR.clothes.test(t) && !FITR.tech.test(t) : false; }
  function wide2(W, t0) { return W.length ? [head('Whole-store sales', 'No single price here; these open the sale page.'), E('section', 'card dx-list pad', W.map(function (x) { return E('div', 'dx-row', E('div', '', E('b', '', x.t), E('div', 'dx-n', x.off)), endTag(x.e, t0), OUT(x.u, 'Open sale', 'chip')); }))] : []; }
  function dealTab(k, t0) {
    var SP = split(allDeals(t0).filter(function (x) { return x.c === k; }), k, t0), W = SP.W, L = SP.I, nm = TABS.filter(function (t) { return t[0] === k; })[0][1];
    if (!L.length && !W.length) return [none(LV && FOUND ? 'No current ' + nm + ' deals. Old prices are never shown.' : 'Loading\u2026')];
    if (k === 'clothes') { var A1 = L.filter(function (x) { return FAV.indexOf(x.shop) >= 0; }), B1 = L.filter(function (x) { return FAV.indexOf(x.shop) < 0; }), dt = E('details', 'card pad', E('summary', '', 'Other clothing stores (' + B1.length + ')'), grid(B1, t0, 'c2', 60)); return [head('At your stores', 'Costco, eBay, Target, Walmart and Amazon'), A1.length ? grid(A1, t0, k, 60) : none('No clothes price at your stores today.'), B1.length ? dt : null].concat(wide2(W, t0)); }
    if (k !== 'goruck') return [L.length ? grid(L, t0, k, 60) : none('No single item with a price today.')].concat(wide2(W, t0));
    return [E('p', 'mu', 'From GORUCK\u2019s own sale list, sizes in stock only. ' + LV.goruck.all + ' items are on sale; the best savings are here.'), E('div', 'chips dl-c', OUT('https://www.goruck.com/collections/deals', 'See the full GORUCK sale', 'chip'))].concat(['Rucks and gear', 'Shoes', 'Clothes'].reduce(function (o, g) { var G = L.filter(function (x) { return x.g === g; }); return G.length ? o.concat([head(g), grid(G, t0, 'g' + g, 60)]) : o; }, []));
  }
  // 12/27 "Relook at deals tab UI design": five groups instead of sixteen tabs, Today is one short page with the picks on top, and an item is one row, not a tall card.
  var GROUPS = [['today', 'Today', ['today', 'picks']], ['shop', 'Shop', ['hot', 'stores', 'clothes', 'sport', 'goruck', 'tech', 'home', 'outlet']], ['eat', 'Food, gas', ['food', 'gas']], ['save', 'Coupons', ['coupons', 'dates', 'tools']], ['out', 'Go out', ['fun', 'local', 'returns']]];
  function tabName(k) { return TABS.filter(function (t) { return t[0] === k; })[0][1]; }
  function groupOf(k) { return GROUPS.filter(function (g) { return g[2].indexOf(k) >= 0; })[0] || GROUPS[0]; }
  function item(x, t0) {
    var sv = pct(x), meta = [x.shop, sv ? 'was ' + usd(x.was) : '', x.note || '', 'checked ' + readOn(x.read, t0)].filter(Boolean).join(' \u00b7 ');
    return E('div', 'dx-i', E('div', 'dx-ip2', E('b', x.p ? '' : 'sm', x.p ? usd(x.p) : x.off), sv ? E('span', 'dx-save', sv + '% off') : null),
      E('div', 'dx-ib2', (function () { var b = E('b', '', cut(x.t)); b.title = x.t; return b; })(), E('div', 'dx-n', meta), x.code ? E('div', 'dx-use', 'Price needs this code', codeBtn(x.code)) : null, x.e ? E('div', '', endTag(x.e, t0)) : null),
      E('div', 'dx-ia', OUT(x.u, 'Open', 'chip dx-go'), x.dir ? (place().home ? OUT(mapTo(x.dir), 'Go there', 'chip') : OUT(mapNear(x.shop), 'Find near', 'chip')) : null));
  }
  function items(L, t0) { return E('section', 'card dx-is' + (L.length > 5 ? ' two' : ''), L.map(function (x) { return item(x, t0); })); }
  function panel(t, to, kids, cls) { kids = kids.filter(Boolean); return kids.length ? E('section', 'card dx-pn' + (cls ? ' ' + cls : ''), E('div', 'dx-ph', E('h2', '', t), to ? M.on(E('button', 'chip', 'See all'), function () { tab(to); }) : null), kids) : null; }
  function gasMini(t0) {
    if (!place().home) { var w = awayGas(t0); return panel('Gas', 'gas', [w[0].querySelector('.dx-hero')]); }
    var g = part('gas', 3, t0); if (!g) return panel('Gas', '', [E('p', 'mu', LV ? 'No gas price was read in the last 3 days, so none is shown.' : 'Loading\u2026')]);
    var X = gasRows(g).filter(function (r) { return !r.d || ago(r.d, t0) <= 3; }), a = X[0], c = X.filter(function (r) { return r.n === 'Costco Allen'; })[0]; if (!a) return null;
    return panel('Gas', 'gas', [E('div', 'dx-g1', E('span', 'dx-big', '$' + a.p.toFixed(2)), E('div', '', E('b', '', a.n + ', ' + a.w), g.aaa ? E('div', 'dx-n', 'Dallas average $' + g.aaa.now.toFixed(2)) : null), OUT(mapTo(a.dir), 'Go', 'chip dx-go')), c && c !== a ? E('div', 'dx-row', E('div', '', E('b', '', 'Costco Allen')), E('span', 'dx-rp', '$' + c.p.toFixed(2)), OUT(mapTo(c.dir), 'Go', 'chip')) : null, E('p', 'dx-n', 'Read ' + readOn(g.at, t0) + '. The pump can differ by a few cents.')]);
  }
  function picksFor(A) { // things you buy, best saving first, no more than two of a kind or three from one shop
    var k = {}, sh = {}, seen = {}; var CL = wants().filter(function (w) { return w.done && ago(w.dd, today()) <= 60; }).map(function (w) { return toks(w.t).map(stem); }); return A.filter(function (x) { var T = toks(x.t).map(stem); return x.p && x.c !== 'list' && x.c !== 'food' && !CL.some(function (C) { return C.length && C.every(function (c) { return T.indexOf(c) >= 0; }); }) && why(x.t)[2] >= 3 && pct(x) >= 20; }).sort(function (a, b) { return score(b) - score(a); }).filter(function (x) { var w = why(x.t)[1], t = x.t.toLowerCase().slice(0, 22); if (seen[t] || (k[w] || 0) >= 2 || (sh[x.shop] || 0) >= 3) return false; seen[t] = 1; k[w] = (k[w] || 0) + 1; sh[x.shop] = (sh[x.shop] || 0) + 1; return true; }).slice(0, cols() === 6 ? 5 : 8); }
  // 12/27 "its like reading a story novel": the best deal and tiles; the long page is behind "Picked for you"
  function front(t0) {
    var H = window.MANA_GLANCE; if (!LV) return [none('Loading today\u2019s deals\u2026')]; if (LV.bad) return [none('Could not load. Check the internet and open this page again.')];
    var A = allDeals(t0), P = picksFor(A), b = P[0], g = place().home && part('gas', 3, t0), gr = g ? gasRows(g).filter(function (r) { return !r.d || ago(r.d, t0) <= 3; })[0] : null, w = wants().filter(function (x) { return !x.done; }), cd = codeGroups(t0).length + clipsNow(t0).length, l = place().home ? part('local', 8, t0) : null, ls = l ? l.L.filter(function (x) { return dayOf(x.e) >= t0; }).length : 0, nx = calRows(t0).filter(function (x) { return x.b > t0; })[0], o = function (k) { return function () { tab(k); }; }, best = A.reduce(function (n, x) { return Math.max(n, x.p ? pct(x) : 0); }, 0), hr = null;
    if (w.length) loadItems(); if (b) { hr = H.hero({ w: 'b', k: 'Best for you today \u00b7 ' + b.shop, t: cut(b.t), s: usd(b.p) + ', ' + pct(b) + '% off' }); hr.append(E('div', 'chips dx-hc', OUT(b.u, 'Open deal', 'btn'), P.length > 1 ? M.on(E('button', 'btn', (P.length - 1) + ' more picks'), o('picks')) : null)); }
    var HO = hotNow(t0); return [undoBar(), hr, H.grid([{ i: 'hot', c: 2, l: 'Hot now', v: HO.length ? HO.length + ' deals' : '', s: 'Most liked today', on: o('hot') }, gr ? { i: 'gas', c: 4, l: 'Cheapest gas', v: '$' + gr.p.toFixed(2), s: gr.n + (gr.n.indexOf(gr.w) < 0 ? ', ' + gr.w : ''), on: o('gas') } : { i: 'gas', c: 4, l: 'Gas', on: o('gas') },
      { i: 'cart', c: 1, l: 'Shop', v: 'To ' + best + '% off', s: 'Clothes, tech, home', on: o('stores') }, { i: 'food', c: 3, l: 'Food', s: 'Costco, Kroger, Indian', on: o('food') },
      { i: 'tag', c: 5, l: 'Coupons', v: cd ? cd + ' codes' : '', on: o('coupons') }, { i: 'list', c: 2, l: 'My list', v: w.length ? w.length + (w.length === 1 ? ' item' : ' items') : '', s: w.length ? '' : 'Add what you need', on: o('tools') }, { i: 'ticket', c: 6, l: 'Go out', s: 'Movies, trips, sales', on: o('fun') },
      { i: 'cal', c: 1, l: 'Next big sale', v: nx ? nx.b.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '', s: nx ? cut(nx.n) : '', on: o('dates') }])]; }
  function todayTab(t0) {
    if (!LV) return [none('Loading today\u2019s deals\u2026')];
    var A = allDeals(t0), mine = wants().filter(function (w) { return !w.done; }), P = picksFor(A), G = codeGroups(t0), C = clipsNow(t0), s = {}, home = place().home;
    var ends = A.filter(function (x) { return x.p && x.e && dayOf(x.e) <= add(t0, 1) && P.indexOf(x) < 0; }).slice(0, 2);
    var CO = C.slice(0, 1).map(function (x) { return E('div', 'dx-row', E('div', '', E('b', '', 'Great Clips haircut ' + x.o), E('div', 'dx-n', x.w)), OUT(x.u, 'Open', 'chip')); }).concat(G.filter(function (g) { if (s[g.st]) return false; s[g.st] = 1; return true; }).slice(0, 3).map(function (g) { return E('div', 'dx-row dx-wrap', E('div', '', E('b', '', g.st), E('div', 'dx-n', cut(g.L[0].t) + (g.L[0].o ? ', ' + g.L[0].o : ''))), codeBtn(g.code), OUT(g.L[0].u, 'Open', 'chip')); }));
    var out = [E('div', 'dx-top2', E('div', '', undoBar(), mine.length ? (loadItems(), panel('On your list', 'tools', mine.slice(0, 4).map(function (w) { return wantRow(w, t0, true); }), 'dx-is')) : null, panel('Picked for you', 'stores', P.length ? P.map(function (x) { return item(x, t0); }) : [E('p', 'mu', 'No good price on the things you buy today. Look in Shop for the rest.')], 'dx-is')), E('div', '', gasMini(t0), panel('Coupons', 'coupons', CO), panel('Ends today or tomorrow', '', ends.map(function (x) { return item(x, t0); }), 'dx-is')))];
    var T = ['stores', 'clothes', 'sport', 'goruck', 'tech', 'home', 'food'].map(function (k) { var L = A.filter(function (x) { return k === 'stores' ? FAV.indexOf(x.shop) >= 0 && x.p && x.c !== 'list' : x.c === k; }), m = L.reduce(function (n, x) { return Math.max(n, pct(x)); }, 0); if (!L.length) return null; var b = E('button', 'card dx-ct', E('b', '', tabName(k)), E('span', 'mu', L.length + (L.length === 1 ? ' deal' : ' deals')), m ? E('span', 'dx-save', 'up to ' + m + '% off') : null); b.type = 'button'; return M.on(b, function () { tab(k); }); }).filter(Boolean);
    var few = cols() === 6 ? 2 : 3; if (T.length) out.push(head('Shop by kind', ''), E('div', 'dx-cts', T));
    var near = []; if (home) { var l = part('local', 8, t0), LS = l ? l.L.filter(function (x) { return dayOf(x.e) >= t0 && check(x.u).ok; }) : [], EV = evRows(t0, few), av = aveloSale(t0);
      near.push(panel('Local sales', 'local', LS.slice(0, few).map(function (x) { return E('div', 'dx-row', E('div', '', E('b', '', cut(x.t)), E('div', 'dx-n', x.c + ' \u00b7 ' + span(dayOf(x.b), dayOf(x.e)))), OUT(x.u, 'Open', 'chip')); })), panel('Free events', 'fun', EV.el));
      if (av) near.push(panel('Flights from McKinney', 'fun', Array.prototype.slice.call(av.childNodes))); }
    else near.push(panel('Sales near ' + place().txt, 'local', [E('div', 'chips', OUT(saleUrls()[1], 'Garage sales', 'chip'), OUT(saleUrls()[0], 'Estate sales', 'chip'))]));
    near.push(panel('Sales starting soon', 'dates', calRows(t0).filter(function (x) { return x.b > t0 && x.b <= add(t0, 14); }).slice(0, few + 1).map(function (x) { return dateRow(x, t0); })));
    near = near.filter(Boolean); if (near.length) out.push(head('Around you', ''), E('div', 'dx-pns', near));
    return out;
  }
  // ---- My list (12/27: "i need an option to close it out after i buy or decide to cancel it"). Tap the circle = bought, Not buying = closed. Both can be undone, and stay in Done.
  // Kept with the family's saved data, so phone and laptop show the same list: {id, kind:'want', area:'deals', t, d, done:'b'|'x', dd, p, st}
  var ORDERED = { id: 'wt-seed1', kind: 'want', area: 'deals', t: 'Blue light glasses', d: '2026-12-22', done: 'b', dd: '2026-12-27' }, UNDO = null, UTM = 0;
  function wants() { var L = (M.S.edits.add || []).filter(function (a) { return a.kind === 'want'; }); return L.some(function (a) { return a.id === ORDERED.id; }) ? L : L.concat([ORDERED]); }
  function setWant(w, ch) { var n = Object.assign({}, w, ch); Object.keys(n).forEach(function (k) { if (n[k] === null) delete n[k]; }); var A = M.S.edits.add || [], at = A.some(function (a) { return a.id === w.id; }); M.S.edits.add = at ? A.map(function (a) { return a.id === w.id ? n : a; }) : A.concat([n]); M.save(); return n; }
  function addWant(q) { q = q.trim().replace(/\s+/g, ' ').slice(0, 60); if (!q) return ''; var L = wants(), o = L.filter(function (w) { return w.t.toLowerCase() === q.toLowerCase(); })[0]; if (o && !o.done) return 'Already on your list.'; if (o) { setWant(o, { done: null, dd: null, p: null, st: null }); return 'Back on your list.'; }
    if (L.filter(function (w) { return !w.done; }).length >= 40) return 'Your list is full (40). Close a few first.'; setWant({ id: 'wt-' + Date.now().toString(36), kind: 'want', area: 'deals', t: q.charAt(0).toUpperCase() + q.slice(1), d: isoD(today()) }, {}); return 'Added to your list.'; }
  function wantHits(w, t0) { return search2(w.t, t0).all.slice(0, 3); }
  function closeWant(w, how, x) { var was = Object.assign({}, w); setWant(w, { done: how, dd: isoD(today()), p: how === 'b' && x ? x.p : null, st: how === 'b' && x ? x.shop : null }); UNDO = was; clearTimeout(UTM); UTM = setTimeout(function () { UNDO = null; redraw(); }, 8000); M.draw(); }
  function undoBar() { return UNDO ? E('div', 'card dx-un', E('span', '', '\u201c' + UNDO.t + '\u201d moved to Done.'), M.on(E('button', 'btn', 'Undo'), function () { setWant(UNDO, { done: null, dd: null, p: null, st: null }); UNDO = null; M.draw(); })) : null; }
  function wantRow(w, t0, few) { var H = wantHits(w, t0), x = H[0], c = E('button', 'dx-o'); c.type = 'button'; c.setAttribute('aria-label', 'Bought: ' + w.t); c.title = 'Bought'; M.on(c, function () { closeWant(w, 'b', x); });
    var no = E('button', 'chip', 'Not buying'); no.type = 'button'; M.on(no, function () { closeWant(w, 'x'); }); var yes = E('button', 'chip', 'Bought'); yes.type = 'button'; M.on(yes, function () { closeWant(w, 'b', x); });
    return E('div', 'dx-w', c, E('div', '', E('b', '', w.t), !IT && !x ? E('div', 'dx-n', 'Looking for today\u2019s price\u2026') : x ? E('div', '', H.slice(0, few ? 1 : 3).map(function (y) { return srow(y, t0); })) : E('div', 'dx-n', 'No price found today. It is checked every day.'), few ? null : E('div', 'dx-act', yes, no, x ? null : OUT(mapNear(w.t), 'Look near me', 'chip')))); }
  function myList(t0) { loadItems(); var L = wants(), O = L.filter(function (w) { return !w.done; }), D = L.filter(function (w) { return w.done; }).sort(function (a, b) { return a.dd < b.dd ? 1 : -1; });
    var i = E('input', 'dx-q'), m = E('p', 'dx-n'), f = E('form', 'dx-sf', i, (function () { var b = E('button', 'btn', 'Add'); b.type = 'submit'; return b; })()); i.placeholder = 'What do you want to buy?'; i.setAttribute('aria-label', 'Add to my list'); i.maxLength = 60; m.setAttribute('role', 'status'); f.onsubmit = function (e) { e.preventDefault(); if (!i.value.trim()) { m.textContent = 'Type the thing first.'; i.focus(); return; } var r = addWant(i.value); if (/full|Already/.test(r)) { m.textContent = r; return; } M.draw(); };
    var done = D.length ? E('details', 'card pad', E('summary', '', 'Done (' + D.length + ')'), D.slice(0, 60).map(function (w) { return E('div', 'dx-row', E('div', '', E('b', w.done === 'b' ? '' : 'dx-off', (w.done === 'b' ? '\u2713 ' : '') + w.t), E('div', 'dx-n', (w.done === 'b' ? 'Bought' : 'Not buying') + ' \u00b7 ' + shortD(dayOf(w.dd)) + (w.p ? ' \u00b7 price that day ' + usd(w.p) + ' at ' + w.st : ''))), M.on(E('button', 'chip', 'Put back'), function () { setWant(w, { done: null, dd: null, p: null, st: null }); M.draw(); })); })) : null;
    return [undoBar(), E('section', 'card pad', f, m), O.length ? E('section', 'card pad dx-list', O.map(function (w) { return wantRow(w, t0); })) : none('Nothing on your list. Add a thing you want, and its best price shows here every day.'), done]; }
  // ---- Places and services near home (12/27: "Unlimited car wash" found nothing, because only things with a store price were searched). near.json: tools/near.py, every morning on GitHub
  var NR = null, NTRY = 0;
  function loadNear() { if (NR && !NR.bad || Date.now() - NTRY < 8000) return; NTRY = Date.now(); fetch('https://vamshijogim.github.io/mana-illu/near.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { NR = j && Array.isArray(j.kinds) ? j : { kinds: [], plans: [], P: {} }; redraw(); }).catch(function () { NR = { kinds: [], plans: [], P: {}, bad: 1 }; redraw(); }); }
  var GOODSQ = /\b(soap|shampoo|kit|mitt|bucket|towels?|wax|gun|machine|dryer|clippers?|scissors|polish|shoes?|bag|mat|toy|book|gauge|inflator|cover|cable|case|supplies|detergent|maker|beans|pods|mix|pan|stand|lights?|bulb|food processor|cleaner|repellent|charger|sunglasses)\b/i;
  function nearKind(q) { if (!NR || GOODSQ.test(q)) return null; var l = q.toLowerCase(); return NR.kinds.filter(function (k) { try { return new RegExp(k[2], 'i').test(l); } catch (e) { return false; } })[0] || null; }
  function nearFind(q, t0) { // by kind ("car wash") or by the name of a place ("quick n clean")
    var k = nearKind(q), W = toks(q).filter(function (w) { return !STOP.test(w) && w !== 'me'; }), P = NR && NR.P || {}, nm = [], out = [], home = place().home; if (!NR || NR.bad) return { n: 0, el: [] };
    if (!k && W.length && W.join('').length > 3) { var sn = {}; Object.keys(P).forEach(function (x) { P[x].forEach(function (y) { var T = toks(y.n); if (!sn[y.n + y.m] && W.every(function (w) { return T.some(function (z) { return z === w || (w.length > 3 && z.indexOf(w) === 0); }); })) { sn[y.n + y.m] = 1; nm.push(y); } }); }); }
    var L = home ? (k ? P[k[0]] || [] : nm) : [], G = !home ? [] : NR.plans.filter(function (x) { if (k) return x.k === k[0]; var T = toks(x.n); return W.length && W.join('').length > 3 && W.every(function (w) { return T.indexOf(w) >= 0; }); }); if (!k && !L.length && !G.length) return { n: 0, el: [] };
    if (G.length) out.push(head('Monthly plans near you', 'Unlimited visits for one car. Prices as last seen; the store\u2019s page has the final word.'), E('section', 'card pad dx-list', G.map(function (x) { return E('div', 'dx-row dx-pl', E('div', '', E('b', '', x.n), E('div', 'dx-n', x.a), E('div', 'dx-n', x.lo ? [x.w, (x.src === 'page' ? 'Read on their page ' : 'Seen in a web search ') + shortD(dayOf(x.d))].filter(Boolean).join('. ') : 'No price found. Ask at the store.')), x.lo ? E('b', 'dx-rp', (x.hi ? usd(x.lo) + ' to ' + usd(x.hi) : 'From ' + usd(x.lo)) + ' a month') : null, x.u ? OUT(x.u, 'See plans', 'chip dx-go') : null, OUT(mapTo(x.n + ' ' + x.a + ' TX'), 'Go', 'chip')); })));
    if (L.length) { var lim = SMORE ? 99 : 10; out.push(head(k ? k[1] + ' near you' : 'Places near you', 'Nearest first, from Plano 75025.'), E('section', 'card pad dx-list', L.slice(0, lim).map(function (x) { return E('div', 'dx-row', E('div', '', E('b', '', x.n), E('div', 'dx-n', [x.m + ' miles', x.a, x.h].filter(Boolean).join(' \u00b7 '))), x.u ? OUT(x.u, 'Website', 'chip') : null, OUT('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.n + ' ' + (x.a || x.p.join(','))), 'Go', 'chip')); }), L.length > lim ? M.on(E('button', 'chip', 'Show all ' + L.length), function () { SMORE = 1; FILL && FILL(); }) : null)); }
    return { n: L.length + G.length, el: out, kind: k }; }
  function elsewhere(q, first) { var w = place(), e = encodeURIComponent(q + ' deals near ' + (w.me ? 'me' : w.home ? 'Plano TX' : w.txt)); return E('section', 'card pad', E('b', '', first ? 'Look for \u201c' + q + '\u201d here' : 'Not what you wanted?'), E('div', 'chips', OUT(mapNear(q), 'Places near you', first ? 'chip dx-go' : 'chip'), OUT('https://www.google.com/search?q=' + e, 'Search the web', 'chip'), M.on(E('button', 'chip', 'Add to my list'), function (ev) { this.textContent = addWant(q); this.disabled = true; }))); }
  // ---- Search (12/23): names the best buy, with the reason. Prices: items.json (tools/item_deals.py, daily on GitHub) plus every deal already on this page.
  var IT = null, ITRY = 0, SORT = 'best', FILL = null, SMORE = 0;
  function redraw() { if (M.view() !== 'deals') return; var a = document.activeElement; if (FILL && a && a.classList && a.classList.contains('dx-q')) FILL(); else M.draw(); } // never closes the keyboard while you type
  function loadItems() { if (IT || Date.now() - ITRY < 15000) return; ITRY = Date.now(); fetch('https://vamshijogim.github.io/mana-illu/items.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { IT = prune(j && Array.isArray(j.L) ? j : { L: [] }); redraw(); }).catch(function () { ITRY = 0; IT = IT || { L: [], bad: 1 }; redraw(); setTimeout(function () { if (IT && IT.bad) IT = null; }, 15000); }); }
  var SNAME = { 'amazon.com': 'Amazon', 'walmart.com': 'Walmart', 'costco.com': 'Costco', 'target.com': 'Target', 'bestbuy.com': 'Best Buy', 'ebay.com': 'eBay', 'homedepot.com': 'Home Depot', 'lowes.com': 'Lowe\u2019s', 'samsclub.com': 'Sam\u2019s Club', 'woot.com': 'Woot', 'macys.com': 'Macy\u2019s', 'kohls.com': 'Kohl\u2019s', 'dickssportinggoods.com': 'Dick\u2019s', 'newegg.com': 'Newegg', 'staples.com': 'Staples', 'walgreens.com': 'Walgreens', 'cvs.com': 'CVS', 'acehardware.com': 'Ace Hardware', 'aliexpress.com': 'AliExpress', 'aliexpress.us': 'AliExpress' };
  function sname(d) { return SNAME[d] || d.replace(/^(store|shop|us|m)\./, '').replace(/\.(com|net|org|co|us|shop|store)$/, '').replace(/^./, function (c) { return c.toUpperCase(); }); }
  var STOP = /^(for|the|a|an|and|or|of|to|in|on|at|with|my|me|best|cheap|cheapest|good|deal|deals|price|prices|buy|rated|top|sale|near|under|below|less|than|from|some|need|want|discount|discounts|which|is|any)$/;
  var SYN = { couch: 'sofa', fridge: 'refrigerator', refrigerator: 'fridge', television: 'tv', trainers: 'sneakers', cellphone: 'phone', massag: 'massager', notebook: 'laptop', sneaker: 'shoes', blueray: 'blue', bluelight: 'blue' };
  function stem(w) { w = w.replace(/ies$/, 'y'); var x = w.replace(/(ing|ers?|es|ed|s|e)$/, ''); return x.length >= 3 ? x : w; }
  function toks(t) { return String(t).toLowerCase().replace(/[\u2019']/g, '').split(/[^a-z0-9.]+/).filter(Boolean); }
  var ACC = /\b(case|cover|charger|stand|holder|mount|cable|adapter|sleeve|bag|cleaner|replacement|refill|parts?|filters?|protector|strap|band|toy|figure|costume|sticker|accessor\w+|kit for)\b/i;
  function pool(t0) { // one list, one shape
    var o = [], seen = {}; if (IT) IT.L.forEach(function (x) { if (ago(x.d, t0) <= 14 && (!x.e || dayOf(x.e) >= t0) && check(x.u).ok) { seen[x.u] = 1; o.push({ t: x.t, p: x.p, shop: sname(x.s), u: x.u, d: x.d, k: x.q.replace(/\|/g, ' '), tags: x.q.split('|').filter(Boolean), was: x.w, avg: x.a, r: x.r, n: x.n, v: x.v, code: x.c, e: x.e, via: x.via || 'Slickdeals' }); } });
    allDeals(t0).forEach(function (x) { if (x.p && !seen[x.u]) o.push({ t: x.t, p: x.p, shop: x.shop, u: x.u, d: String(x.read || '').slice(0, 10), k: (x.k || '') + ' ' + (x.g || ''), tags: [], was: x.was, code: x.code, e: x.e, via: x.via, note: x.note }); });
    (FOUND && FOUND.groceries || []).forEach(function (g) { g.o.forEach(function (x) { if (x.p && PLACES[x.st] && (x.e ? dayOf(x.e) >= t0 : ago(x.c, t0) <= 7)) o.push({ t: g.g + (x.u ? ', ' + x.u : ''), p: x.p, shop: PLACES[x.st][0], d: x.c, e: x.e, k: '', near: PLACES[x.st][2], food: 1, tags: [g.g.toLowerCase()] }); }); }); return o; }
  function save2(x) { return x.avg > x.p ? 1 - x.p / x.avg : x.was > x.p ? 1 - x.p / x.was : 0; }
  // what the item IS: the words before "with", "for", a comma or a bracket. "Laptop Backpack w/ straps" is a backpack, not a laptop.
  function headOf(t) { return String(t).split(/\s(?:w\/|with|for|by|from|and|in|\+|&)\s?|[,(|:]| [-\u2013] /i)[0]; }
  var UNIT = /^(\d.*|pro|max|ultra|mini|plus|air|gen|black|white|gray|grey|blue|red|pink|green|set|sets|kit|bundle|pack|pair|men|women|mens|womens|system|edition|series|only|new|refurbished|combo|cordless|electric|wireless|v\d+|xl|x?large|small|medium|bed)$/;
  var WHO = /^(men|mens|women|womens|kid|kids|boy|boys|girl|girls|back|neck|home|office|car|gym|travel|school|adult|adults|bed|bath|kitchen)$/, KID = /\b(kids?|toddler|youth|boys?|girls?|baby|doll)\b/i;
  function isIt(x, S) { // 1 = this is the item, 0 = cannot tell, -1 = the word only describes something else
    var H = toks(headOf(x.t)), P = H.map(stem), N = S.filter(function (z) { return !WHO.test(z[2]); }), at = -1, i, own; if (!N.length) N = S; var s = N[N.length - 1];
    own = function (y) { return S.some(function (z) { return z[0] === y || (z[1] && z[1] === y); }); };
    for (i = P.length - 1; i >= 0; i--) if (P[i] === s[0] || (s[1] && P[i] === s[1])) { at = i; break; }
    if (at < 0) return P.some(own) ? 0 : toks(x.t).map(stem).indexOf(s[0]) >= 0 ? -1 : 0; if (/^(no|for)$/.test(H[at - 1] || '')) return -1;
    for (i = at + 1; i < H.length; i++) { if (own(P[i])) continue; return UNIT.test(H[i]) ? 1 : -1; } return 1; }
  function search2(q, t0) {
    var cap = /(?:under|below|less than|<|max)\s*\$?\s*(\d+(?:\.\d+)?)/i.exec(q), max = cap ? +cap[1] : 0, W = toks(cap ? q.replace(cap[0], ' ') : q).filter(function (w) { return !STOP.test(w); }), S = W.map(function (w) { return [stem(w), SYN[w] ? stem(SYN[w]) : '', w]; }), out = []; if (!S.length) return { all: [], close: [], W: W };
    var opt = (/\bfor (?:my |the )?(back|neck|home|travel|gym|car|school|kitchen|office)\s*$/i.exec(q) || [])[1], wt = S.map(function (z) { return opt && z[2] === opt.toLowerCase() && S.length > 1 ? .2 : 1; }), wsum = wt.reduce(function (a, b) { return a + b; }, 0);   // "heating pad for back": back is a wish, heating pad is a must
    var WS = S.map(function (z) { return z[0]; }), isStore = pool(t0).reduce(function (o, x) { toks(x.shop).forEach(function (w) { o[stem(w)] = 1; }); return o; }, {}), IS = S.filter(function (z) { return !isStore[z[0]]; });
    pool(t0).forEach(function (x) { if (max && x.p > max) return; var T = toks(x.t + ' ' + x.shop).map(stem), hit = 0, seq = 0;
      var tag = (x.tags || []).reduce(function (n, g) { var G = toks(g).map(stem), all = G.every(function (y) { return WS.indexOf(y) >= 0 || S.some(function (z) { return z[1] === y; }); }); return all ? Math.max(n, G.length) : n; }, 0); // the shelf it was found on is part of what you typed
      S.forEach(function (z, i) { var f = T.some(function (y) { return y === z[0] || (z[1] && y === z[1]) || (z[0].length > 4 && y.indexOf(z[0]) === 0); }); if (f) hit += wt[i]; else if (tag && (x.tags || []).some(function (g) { return toks(g).map(stem).indexOf(z[0]) >= 0; })) hit += .95 * wt[i]; });
      var rel = hit / wsum; if (rel < .6) return; var kind = IS.length ? isIt(x, IS) : 1, phrase = IS.length > 1 && toks(x.t).map(stem).join(' ').indexOf(IS.slice(0, 2).map(function (z) { return z[0]; }).join(' ')) >= 0;
      if (tag && kind === 0 && IS.length === tag) kind = .5; if (x.food) kind = toks(headOf(x.t)).map(stem).indexOf(IS.length ? IS[IS.length - 1][0] : '') >= 0 ? 1 : kind;
      if (!x.food && ACC.test(headOf(x.t)) && !ACC.test(q)) kind = -1; var sv = save2(x);
      x.sv = sv; x.rel = rel; x.kind = kind; x.sc = rel * 100 + kind * 26 + (phrase ? 22 : 0) + (tag > 1 ? 12 : 0) + (x.food && IS.length ? 30 : 0) + Math.min(sv, .7) * (x.avg > x.p ? 60 : 38) + (x.r ? (x.r - 3.9) * 34 * Math.min(1, Math.log10(x.n + 1) / 3) + 4 : 0) + Math.log(1 + Math.max(0, x.v || 0)) * 6 - Math.max(0, ago(x.d, t0)) * 1.2 + (FAV.indexOf(x.shop) >= 0 ? 4 : 0) - (x.v < 0 ? 6 : 0) - (KID.test(x.t) && !KID.test(q) ? 22 : 0) - (/refurb|renewed|open.?box|\bused\b/i.test(x.t) && !/refurb|used|renewed/i.test(q) ? 14 : 0); out.push(x); });
    var seenT = {}; out.sort(function (a, b) { return b.sc - a.sc; }); out = out.filter(function (x) { var k = x.shop + x.p + x.t.slice(0, 24).toLowerCase(); if (seenT[k]) return false; return seenT[k] = 1; });
    var good = function (x) { return x.rel > (opt ? .83 : .94) && x.kind >= 0; }, full = out.filter(good), rest = out.filter(function (x) { return !good(x); }); return { all: full, close: rest, W: W, max: max }; }
  function whyBuy(x, L) { var o = []; if (x.avg > x.p) o.push(Math.round((1 - x.p / x.avg) * 100) + '% under its 90-day average of ' + usd(x.avg)); else if (x.was > x.p) o.push(Math.round((1 - x.p / x.was) * 100) + '% under the list price of ' + usd(x.was)); if (x.r) o.push('rated ' + x.r + ' of 5 by ' + x.n.toLocaleString('en-US') + ' buyers'); if (x.v > 4) o.push(x.v + ' more shoppers liked this price than not'); if (L && L.length > 2 && L.every(function (y) { return y.p >= x.p; })) o.push('lowest price of the ' + L.length + ' found'); return o; }
  function bestCard(x, L, t0, q) { var W = whyBuy(x, L), strong = x.sv >= .1 || x.r >= 4, lab = x.food ? 'Lowest shelf price' : strong ? 'Best buy' : x.v > 4 ? 'Shoppers\u2019 pick' : 'Best match';
    return E('section', 'card dx-best', E('div', 'dx-top', E('span', 'dx-shop', lab + ' \u00b7 ' + x.shop), x.e ? endTag(x.e, t0) : null), E('b', 'dx-bt', x.t), E('div', 'dx-price', E('span', 'dx-bp', usd(x.p)), x.was > x.p || x.avg > x.p ? E('s', 'mu', usd(x.avg > x.p ? x.avg : x.was)) : null, x.sv >= .01 ? E('span', 'dx-save', 'Save ' + usd(Math.round(((x.avg > x.p ? x.avg : x.was) - x.p) * 100) / 100)) : null, x.r ? E('span', 'dx-star', '\u2605 ' + x.r) : null),
      E('p', 'dx-why', x.food ? 'From the store\u2019s current food price list. Pack sizes differ, so compare the size too.' : W.length ? 'Why: ' + W.join(', ') + '.' : 'No rating or usual price was posted for it, so read the reviews before you buy.'), x.code ? E('div', 'dx-use', 'Price needs this code', codeBtn(x.code)) : null, E('div', 'dx-act', x.u ? OUT(x.u, 'Open deal', 'btn') : x.near ? OUT(mapTo(x.near), 'Directions', 'btn') : null), E('div', 'dx-n', stamp(x, t0))); }
  function stamp(x, t0) { return (x.via === 'Slickdeals' ? 'Posted ' : 'Price read ') + readOn(x.d, t0) + (x.via ? (x.via === 'Slickdeals' ? ' on ' : ' by ') + x.via : '') + (ago(x.d, t0) > 4 ? '. The price may have changed.' : ''); }
  function srow(x, t0) { var a = (x.avg > x.p ? x.avg : x.was > x.p ? x.was : 0); return E('div', 'dx-sr', E('div', '', E('b', '', x.t), E('div', 'dx-n', [x.shop, x.sv >= .01 ? Math.round(x.sv * 100) + '% off ' + usd(a) : '', x.r ? '\u2605 ' + x.r + ' (' + x.n.toLocaleString('en-US') + ')' : '', x.v > 4 ? '+' + x.v + ' votes' : '', ago(x.d, t0) > 0 ? readOn(x.d, t0) : 'today', x.code ? 'code ' + x.code : ''].filter(Boolean).join(' \u00b7 '))), E('span', 'dx-p', usd(x.p)), x.u ? OUT(x.u, 'Open', 'chip') : x.near ? OUT(mapTo(x.near), 'Go', 'chip') : null); }
  function storeSearch(q, open) { var e = encodeURIComponent(q), L = [['Walmart', 'https://www.walmart.com/search?q=' + e + '&sort=rating_high'], ['Target', 'https://www.target.com/s?searchTerm=' + e + '&sortBy=RatingHigh'], ['Amazon', 'https://www.amazon.com/s?k=' + e + '&s=review-rank'], ['Costco', 'https://www.costco.com/s?keyword=' + e], ['Best Buy', 'https://www.bestbuy.com/site/searchpage.jsp?st=' + e], ['eBay', 'https://www.ebay.com/sch/i.html?_nkw=' + e + '&LH_BIN=1&_sop=15'], ['Kroger', 'https://www.kroger.com/search?query=' + e]], d = E('details', 'card pad', E('summary', '', 'Check live shelves at your stores'), E('p', 'dx-n', 'Opens the store with this search. Walmart, Target and Amazon show the best rated first.'), E('div', 'chips', L.map(function (x) { return OUT(x[1], x[0], 'chip'); }))); d.open = !!open; return d; }
  var FNUM = { p: 0, n: 0, o: 0 };
  function found(q, t0) {
    loadItems(); loadNear(); var NF = nearFind(q, t0); FNUM = { p: 0, n: NF.n, o: 0 }; var KW = { gas: 'gas fuel petrol station', returns: 'amazon returns bins crazy', fun: 'cinemark movies movie tickets flights flight avelo events trips travel hotel', local: 'garage estate yard moving', outlet: 'allen outlets outlet mall', coupons: 'coupons coupon codes code promo', goruck: 'goruck', clothes: 'clothes', sport: 'sports', food: 'food groceries grocery' };
    var R = search2(q, t0), W = R.W, out = [], tb = Object.keys(KW).filter(function (k) { var A = KW[k].split(' ').map(stem); return W.length && (k !== 'local' || /sale/i.test(q)) && (k !== 'returns' || !/^amazon$/i.test(W.join(''))) && W.every(function (w) { return A.indexOf(stem(w)) >= 0; }); })[0], L = tb && /^(gas|returns|fun|local|outlet|coupons)$/.test(tb) ? [] : R.all; if (tb && !L.length) R.close = [];
    var foodQ = L.length && L[0].food && !store, noneAt = 0, ord = { best: function (a, b) { return b.sc - a.sc; }, low: function (a, b) { return a.p - b.p; }, save: function (a, b) { return b.sv - a.sv || b.sc - a.sc; }, rate: function (a, b) { return (b.r || 0) - (a.r || 0) || (b.v || 0) - (a.v || 0); } };
    var store = L.length && W.length === 1 && L.every(function (x) { return toks(x.shop).map(stem).indexOf(stem(W[0])) >= 0; }), hit = function (s) { var T = toks(s).map(stem); return W.length && W.every(function (w) { w = stem(w); return T.some(function (y) { return y === w || (w.length > 3 && y.indexOf(w) === 0); }); }); };
    if (!IT) out.push(none('Checking today\u2019s prices\u2026'));
    if (foodQ) { var FL = L.filter(function (x) { return x.food; }).sort(function (a, b) { return a.p - b.p; }); L = FL.concat(L.filter(function (x) { return !x.food; })); }
    if (NF.kind) { L = L.filter(function (x) { return x.rel >= .99 && x.kind > 0; }); R.close = []; } out = out.concat(NF.el); FNUM.p = L.length;
    if (L.length) { out.push(bestCard(L[0], L, t0, q)); var rest = L.slice(1).sort(ord[SORT]); if (rest.length) { out.push(E('div', 'chips dl-c dx-sort', [['best', 'Best value'], ['low', 'Lowest price'], ['save', 'Biggest saving'], ['rate', 'Top rated']].map(function (s) { var b = E('button', 'chip', s[1]); b.setAttribute('aria-pressed', String(SORT === s[0])); return M.on(b, function () { SORT = s[0]; FILL && FILL(); }); })));
      var n = SMORE ? rest.length : 12; out.push(E('section', 'card dx-list pad', E('b', '', (L.length) + ' prices found' + (R.max ? ' under ' + usd(R.max) : '')), rest.slice(0, n).map(function (x) { return srow(x, t0); }), rest.length > n ? M.on(E('button', 'chip', 'Show all ' + rest.length), function () { SMORE = 1; FILL && FILL(); }) : null)); } }
    else if (IT && !NF.n) noneAt = out.push(none(IT.bad ? 'The price list did not load. Check the internet and try again.' : 'No current price for \u201c' + q + '\u201d in today\u2019s list' + (R.close.length ? '. These are close.' : '. I will not guess one. Your stores\u2019 live shelves are below.')));
    if (R.close.length && L.length < 6) out.push(E('section', 'card dx-list pad', E('b', '', 'Close matches'), R.close.slice(0, L.length ? 6 : 12).map(function (x) { return srow(x, t0); })));
    var G = codeGroups(t0).filter(function (g) { return hit(g.st + ' ' + g.code + ' coupon ' + g.L.map(function (x) { return x.t; }).join(' ')); }), C = clipsNow(t0).filter(function (x) { return hit('great clips haircut coupon ' + x.w); }), D = calRows(t0).filter(function (x) { return hit(x.n + ' ' + x.t + ' ' + x.k); }).slice(0, 8);
    FNUM.o = G.length + C.length + D.length + (tb ? 1 : 0);
    if (G.length || C.length) out.push(head('Coupons'), E('div', 'dx-grid', C.map(function (x) { return clipCard(x, t0, LV.clips.d); }), G.slice(0, 9).map(function (g) { return codeCard(g, t0); })));
    if (D.length) out.push(head('Sale dates'), E('section', 'card dx-list pad', D.map(function (x) { return dateRow(x, t0); })));
    if (tb) { var nm = TABS.filter(function (y) { return y[0] === tb; })[0]; if (nm) { if (noneAt) out.splice(noneAt - 1, 1); if (tb === 'gas') out = gasBlock(t0).filter(Boolean).concat(out); out.unshift(E('div', 'card pad', M.on(E('button', 'btn', 'Open ' + nm[1]), function () { tab(tb); }))); } } else if (noneAt && (G.length || C.length || D.length)) out.splice(noneAt - 1, 1);
    var zero = !L.length && !NF.n && !tb && !(G.length || C.length || D.length); if (!NF.kind) out.push(storeSearch(W.join(' ') || q, zero)); if (zero && IT) out.splice(noneAt || 0, 0, elsewhere(q, true)); else out.push(elsewhere(q)); return out;
  }
  var STAT = '';
  function dealsView() {
    var t0 = today(), box = E('div', 'dx-body'), old = LV && !LV.bad && ago(LV.updated, t0); loadDeals(); loadLive();
    var fill = function () { var B = Q.trim().length > 1 ? found(Q.trim(), t0) : TAB === 'today' ? front(t0) : TAB === 'picks' ? todayTab(t0) : TAB === 'gas' ? gasBlock(t0, true) : TAB === 'coupons' ? coupons(t0) : TAB === 'fun' ? funTab(t0) : TAB === 'local' ? localTab(t0) : TAB === 'stores' ? myStores(t0) : TAB === 'hot' ? hotTab(t0) : TAB === 'returns' ? returnsTab(t0) : TAB === 'outlet' ? outlet(t0) : TAB === 'dates' ? dates(t0) : TAB === 'tools' ? myList(t0).concat([amazonBox(), E('section', 'card pad', E('b', '', 'Save a deal link'), linkForm('deals')), linkList('deals', 20)]) : dealTab(TAB, t0); if (TAB === 'food' && Q.trim().length < 2) B = groceries().concat(B); box.replaceChildren.apply(box, B.filter(Boolean)); if (STAT.charAt(0) === 'x') STAT = ''; paintSt(); };
    var st = E('div', 'dx-st'); st.setAttribute('role', 'status');
    var q = E('input', 'dx-q'); q.type = 'search'; q.placeholder = 'Store, item or service'; q.setAttribute('aria-label', 'Search deals'); q.value = Q; q.enterKeyHint = 'search'; q.autocomplete = 'off'; q.onfocus = function () { loadItems(); loadNear(); }; q.oninput = function () { Q = q.value; SMORE = 0; clearTimeout(q.tm); q.tm = setTimeout(fill, 140); go.disabled = false; }; q.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); press1(); } }; FILL = fill;
    var go = E('button', 'btn dx-sb', 'Search'); go.type = 'button'; M.on(go, function () { press1(); });
    function press1() { clearTimeout(q.tm); q.blur(); if (Q.trim().length < 2) { STAT = 'x|Type at least two letters first.'; paintSt(); q.focus(); return; } if (IT && IT.bad) { IT = null; ITRY = 0; } if (NR && NR.bad) { NR = null; NTRY = 0; } loadItems(); loadNear(); STAT = 'w'; paintSt(); go.disabled = true; var at = Date.now(); (function wait() { if ((!IT || !NR) && Date.now() - at < 20000) return setTimeout(wait, 200); setTimeout(function () { go.disabled = false; STAT = 'd'; fill(); }, 350); })(); }
    function paintSt() { var s = Q.trim(), t = '', c = ''; if (STAT.charAt(0) === 'x') { t = STAT.slice(2); c = 'x'; } else if (s.length < 2) t = ''; else if (STAT === 'w' || !IT || !NR) { t = '\u23f3 Searching\u2026'; c = 'w'; } else if (IT.bad && NR.bad) { t = '\u274c Failed: the lists did not load. Check the internet and press Search again.'; c = 'x'; }
      else { var b = [FNUM.p ? FNUM.p + (FNUM.p === 1 ? ' price' : ' prices') : '', FNUM.n ? FNUM.n + (FNUM.n === 1 ? ' place' : ' places') + ' near you' : '', FNUM.o && !FNUM.p && !FNUM.n ? 'see below' : ''].filter(Boolean); t = (b.length ? '\u2705 Done: ' + b.join(', ') : 'Done: nothing found for \u201c' + s + '\u201d. Two other places to look are below') + ' \u00b7 ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + (IT.bad || NR.bad ? '. Part of the list did not load; press Search to try again.' : ''); c = b.length ? 'k' : ''; }
      st.textContent = t; st.className = 'dx-st ' + c; st.hidden = !t; }
    var g0 = groupOf(TAB), press = function (x, on, k) { var b = E('button', 'chip', x); b.type = 'button'; b.setAttribute('aria-pressed', String(on && !Q)); return M.on(b, function () { tab(k); }); };
var sib = g0[2].filter(function (k) { return k !== 'today'; }), hd = TAB === 'today' ? null : window.MANA_GLANCE.head('deals', sib.length > 1 ? g0[1] : tabName(TAB)), nav = E('div', 'dx-navs', TAB !== 'today' && sib.length > 1 ? E('div', 'dx-tabs', sib.map(function (k) { return press(tabName(k), TAB === k, k); })) : null); fill();
    setTimeout(function () { var t = nav.querySelector('.dx-tabs'), on = t && t.querySelector('[aria-pressed=true]'); if (on) t.scrollLeft = on.offsetLeft - t.offsetLeft - 40; }, 0);
    if (Q.trim().length < 2 && !place().home && /^(gas|food|local|returns|stores|outlet)$/.test(TAB)) box.prepend(nearStores());
    return [hd, (TAB === 'today' || TAB === 'hot') && !NEAR_OPEN && place().home ? null : nearBar(), E('div', 'dx-bar', q, go, E('span', 'dx-n', !LV ? 'Loading\u2026' : LV.bad ? 'Could not load. Check the internet.' : 'Updated ' + (TAB === 'hot' && hotTime() || readOn(LV.updated, t0)))), st, nav, old > 1 ? E('div', 'card pad dx-old', 'The daily update has not run since ' + shortD(dayOf(LV.updated.slice(0, 10))) + '. Prices too old to trust are hidden.') : null, box].filter(Boolean);
  }

  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({
    id: 'deals-links', ver: VER, titles: { deals: 'Deals' },
    views: { deals: dealsView },
    nav: function (list) { var out = list.filter(function (x) { return x[0] !== 'ideas'; }); if (!out.some(function (x) { return x[0] === 'deals'; })) { var at = out.map(function (x) { return x[0]; }).indexOf('tools'); out.splice(at < 0 ? out.length : at + 1, 0, ['deals', 'Deals']); } return out; },
    open: function (v) { if (v === 'link') { openLink(); return true; } return false; },
    init: function (m) {
      M = m; css(); if (window.MANA_GLANCE) window.MANA_GLANCE.reset('deals', function () { TAB = 'today'; Q = ''; });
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
