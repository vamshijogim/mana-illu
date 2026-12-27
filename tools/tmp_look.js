// One command that checks all the apps before anything is published. No AI, no keys, no private data.
//   NODE_PATH=$(npm root -g) node tools/check_all.js            all apps, phone and laptop, about two minutes
//   NODE_PATH=$(npm root -g) node tools/check_all.js food phone  one app, one size
// Needs Node and Playwright, with the app folders next to each other. It works on a private copy in the browser; nothing live is touched.
// It opens every section, presses every button it can see, and fails on: a script error, a missing file, sideways scroll,
// a button too small for a thumb, a link that goes nowhere, a day in the week menu without its three videos, or our web address in something shared.
// Not covered: a real iPhone, real WhatsApp, playing YouTube, camera and microphone, and the private hub page (it is not in this folder).
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), LIVE = 'https://vamshijogim.github.io';
const APPS = { food: '/mana-illu/food/', poker: '/mana-illu/poker/', vamfit: '/vamfit/', notes: '/learn-hub/', vibha: '/vibha/', jeevika: '/jeevika/', gunateja: '/learn-hub/gunateja/#books' };
// The hub's own page is private and not in this folder. With a private copy: HUB_PAGE=/path/page.html VIEW=deals node tools/check_all.js hub phone (never put that file in a repository)
// Big apps can be split: SHARD=1/4 takes every fourth button of the first screen and all that opens from it.
try { for (const a of require('./apps.json').apps) if (a.auto && /^[\w.-]+$/.test(a.id)) APPS[a.id] = a.url; } catch (e) {} // apps found later (tools/apps.json)
if (process.env.HUB_PAGE) APPS.hub = '/mana-illu/index.html';
const VIEW = process.env.VIEW || '', [PART, PARTS] = (process.env.SHARD || '1/1').split('/').map(Number);
const SEED = { vibha: { 'vibha.v6': '{}' }, jeevika: { arc1: '{"name":"Test"}' }, hub: { 'mana.k': 'K'.repeat(43) } }; // a device already in use, so the app itself opens
const [app, size] = process.argv.slice(2), SECS = +process.env.SECS || 50;

if (!app || !size) { // start one process per app and size, a few at a time
  const jobs = []; for (const a of Object.keys(APPS).filter(a => a !== "hub")) if (!app || a === app || app === 'phone' || app === 'laptop') for (const s of ['phone', 'laptop']) if (!(app === 'phone' || app === 'laptop') || s === app) jobs.push([a, s]);
  let bad = 0, run = 0; const next = () => { const j = jobs.shift(); if (!j) { if (!run) { console.log(bad ? `NOT READY: ${bad} of the checks failed` : 'no fault found ("part" means some buttons were not reached: give it more time with SECS=150)'); process.exit(bad ? 1 : 0); } return; }
    run++; const c = spawn(process.execPath, [__filename, ...j]); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', x => { run--; if (x) bad++; process.stdout.write(o); next(); }); };
  for (let i = 0; i < 6; i++) next(); return;
}

const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const file = p => { p = decodeURIComponent(p); if (p.endsWith('/')) p += 'index.html'; return path.join(ROOT, p.replace(/^\/vamfit\//, '/vamfit/docs/')); };
const srv = http.createServer((q, r) => { const f = file(q.url.split('?')[0]); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPE[f.split('.').pop()] || 'application/octet-stream'); r.end(fs.readFileSync(f)); });

srv.listen(0, async () => {
  const U = app === 'hub' ? LIVE : 'http://localhost:' + srv.address().port, /* the hub page carries its own address */ bad = new Map(), fail = (w, d) => { const k = w + ': ' + d; bad.set(k, (bad.get(k) || 0) + 1); }, end = Date.now() + SECS * 1000;
  const b = await chromium.launch(); let pressed = 0, all = 0, lost = 0;
  const o = size === 'phone' ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : size === 'tablet' ? { viewport: { width: 800, height: 1280 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5, userAgent: 'Mozilla/5.0 (Linux; Android 15; SM-X230) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36' } : { viewport: { width: 1440, height: 800 } };
  const c = await b.newContext({ ...o, serviceWorkers: 'block', timezoneId: 'America/Chicago' }); c.setDefaultTimeout(1500);
  await c.route('**/*', async r => { const u = new URL(r.request().url()); if (u.origin === U && app !== 'hub') return r.continue();
    if (u.origin === LIVE) { const f = file(u.pathname); if (!fs.existsSync(f)) { if (!/jeevika-opps\.json/.test(f)) fail('missing file', u.pathname); return r.fulfill({ status: 404 }); } return r.fulfill({ path: f, contentType: TYPE[f.split('.').pop()] || 'application/octet-stream', headers: { 'access-control-allow-origin': '*' } }); }
    if (app === 'hub' && u.host === 'script.google.com') { const q = JSON.parse(r.request().postData() || '{}'), E = JSON.stringify({ done: {}, add: [] }); return r.fulfill({ json: q.fn === 'page' ? { ok: fs.readFileSync(process.env.HUB_PAGE, 'utf8') } : q.fn === 'boot' ? { ok: { load: { edits: E }, jobs: {}, agent: {} } } : q.fn === 'load' ? { ok: { edits: E } } : q.fn === 'saveEdits' ? { ok: null } : { err: 'Unknown action' }, headers: { 'access-control-allow-origin': '*' } }); }
    r.abort(); });
  await c.addInitScript(l => { for (const k in l) if (localStorage.getItem(k) == null) localStorage.setItem(k, l[k]);
    window.__out = []; window.open = u => { __out.push(String(u || '')); return null; }; window.print = () => {}; window.alert = () => {}; window.confirm = () => false; window.prompt = () => null;
    try { Object.defineProperty(navigator, 'share', { value: d => { __out.push('share ' + (d.text || '') + (d.url || '')); return Promise.resolve(); } }); navigator.clipboard.writeText = t => { __out.push('copy ' + t); return Promise.resolve(); }; } catch (e) {} }, SEED[app] || {});
  const p = await c.newPage(); let at = 'start';
  p.on('pageerror', e => fail('script error', e.message.slice(0, 140) + ' (after ' + at + ')'));
  p.on('response', r => { if (r.status() === 404 && r.url().startsWith(U) && !/jeevika-opps\.json/.test(r.url()))/* optional extra, the app does without it */ fail('missing file', r.url().slice(U.length).split('?')[0]); });
  const open = async () => { await p.goto(U + APPS[app], { waitUntil: 'load' }); await p.waitForTimeout(1500); if (VIEW) { await p.waitForFunction(() => window.MANA_M && window.MANA_GO, null, { timeout: 9000 }); await p.evaluate(v => MANA_GO(v), VIEW); await p.waitForTimeout(700); } };
  const look = async () => { const O = []; for (const f of p.frames()) { const g = await f.evaluate(() => ({ o: (window.__out || []).splice(0), l: window === top ? [] : [...document.querySelectorAll('a[target=_blank]')].filter(e => e.offsetParent && (e.host === location.host || e.host === 'vamshijogim.github.io') && !/\.(pdf|ics|docx?|xlsx?)$/.test(e.pathname)).map(e => (e.innerText || '').trim().slice(0, 40) + ' ' + e.pathname) })).catch(() => null); if (g) { O.push(...g.o); g.l.forEach(x => fail('our own page opens in a new window (inside a framed page)', x)); } }
    for (const t of O) if (/^(https:\/\/vamshijogim\.github\.io)?\/[\w-]*\/?/.test(t) && !/\.(pdf|ics|docx?|xlsx?)([?#]|$)/.test(t)) fail('our own page opens in a new window', t.split('#')[0].slice(0, 80) + ' (after ' + at + ')'); else if (/github\.io/.test(t) && /^(share|copy)|wa\.me|whatsapp/.test(t) && !/^copy \S+(deals\.ics|\/vibha\/|\/jeevika\/)$/.test(t)/* the owner's own calendar feed; a girl's own app, which opens only after approval */) fail('our web address in something shared', t.slice(0, 80) + ' (after ' + at + ')');
    for (const [w, d] of await p.evaluate(([phone]) => { const out = [], see = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0' && (!e.checkVisibility || e.checkVisibility()); };
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push(['sideways scroll', document.documentElement.scrollWidth + ' on ' + innerWidth]);
      document.querySelectorAll('button,[role=button]').forEach(e => { if (!see(e)) return; const r = e.getBoundingClientRect(); if (phone && (r.height < 32 || r.width < 24)) out.push(['small button', (e.innerText || e.getAttribute('aria-label') || e.className).trim().slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)]); if (!(e.innerText || '').trim() && !e.getAttribute('aria-label') && !e.title && !e.querySelector('img[alt]')) out.push(['button without a name', String(e.className || e.id)]); });
      document.querySelectorAll('a').forEach(e => { if (see(e) && !/^(https?:|mailto:|tel:|blob:|data:|sms:|#.|\.|\/|[a-z])/i.test(e.getAttribute('href') || '')) out.push(['link that goes nowhere', (e.innerText || '').trim().slice(0, 50)]); });
      document.querySelectorAll('a[target=_blank]').forEach(e => { if (see(e) && (e.host === location.host || e.host === 'vamshijogim.github.io') && !/\.(pdf|ics|docx?|xlsx?)$/.test(e.pathname)) out.push(['our own page opens in a new window', (e.innerText || '').trim().slice(0, 40) + ' ' + e.pathname]); });
      if (window.VFV) document.querySelectorAll('a[href*="youtube.com/results"]').forEach(e => { const q = new URL(e.href).searchParams.get('search_query').replace(/\s+/g, ' ').trim().toLowerCase(); if (see(e) && !VFV[q]) out.push(['opens a YouTube search, not a video (run vamfit/pick_videos.py all)', q]); });
      document.querySelectorAll('#wk .day').forEach(r => { if (r.querySelectorAll('a[href*="youtu"]').length < 3) out.push(['menu day without 3 video links', r.innerText.slice(0, 40)]); });
      document.querySelectorAll('#main .dx-card,#main .dx-row').forEach(c => { if (see(c) && !c.querySelector('a[href]') && c.querySelector('.dx-p,.dx-t')) out.push(['deal without a link', c.innerText.replace(/\s+/g, ' ').slice(0, 60)]); });
      { const bt = [...document.body.innerText.replace(/\b(is|are|be|left|stays?|an|the) undefined\b/g, '$1 not defined')/* plain English in a lesson */.matchAll(/(^|[^\w'])(null|undefined|NaN|Invalid Date|Invalid D|\[object \w+\])(?![\w'])/g)][0]; if (bt) out.push(['a broken word on the screen', document.body.innerText.slice(Math.max(0, bt.index - 30), bt.index + 40).replace(/\s+/g, ' ')]); }
      // 12/27: every place to type has a button to send it, near it and visible
      const okBtn = /\b(save|submit|add|go|show|search|get|check|send|find|enter|done|ok|update|apply|start|next|answer|ask|look|make|create|work|see|try|link|use|set|plan|log|join|continue|finish|test|build|compare|say|put|open|unlock|load|copy|translate|sort|count|explain|read|copied)\b|[\u2713\u2192\u203a\u2795\u23f3+]/i;
      document.querySelectorAll('input,textarea').forEach(e => { if (!see(e) || e.disabled || e.readOnly || /^(checkbox|radio|file|range|color|hidden|button|submit)$/.test(e.type)) return; let n = e.closest('form,dialog,[role=dialog]'), hit = false; for (let q = e.parentElement, i = 0; q && q !== document.body && i < 5 && !hit; q = q.parentElement, i++) { hit = [...q.querySelectorAll('button,input[type=submit],[role=button]')].some(x => see(x) && okBtn.test(x.innerText || x.value || x.getAttribute('aria-label') || '')); if (q === n || /^(SECTION|MAIN|DETAILS)$/.test(q.tagName)) break; }
        if (!hit) out.push(['a place to type without a button', (e.getAttribute('aria-label') || e.placeholder || (e.labels && e.labels[0] && e.labels[0].innerText) || e.id || e.name || e.className || e.type).trim().replace(/\s+/g, ' ').slice(0, 60) + ' [' + e.type + ']']); });
      { const TAP = 'a,button,label,summary,input,select,textarea,[role=button],[onclick],[tabindex]'; document.querySelectorAll('main *,#main *,dialog *,body > div *').forEach(e => { if (!see(e) || e.closest(TAP) || e.closest('svg,p.note')) return; const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(), cs = getComputedStyle(e), par = e.parentElement && getComputedStyle(e.parentElement).cursor;
        const T = (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60); if (own && /[\u203a\u2197\u25b8\u2192]$|^(\ud83d\udc49|\u26aa)/.test(own)) out.push(['LOOK arrow, not a button', T + ' .' + e.className]); if (cs.cursor === 'pointer' && par !== 'pointer') out.push(['LOOK hand cursor, not a button', T + ' .' + e.className]);
        if (T && T.length < 90 && !e.querySelector(TAP)) { const r = parseFloat(cs.borderRadius) || 0, box = (parseFloat(cs.borderTopWidth) && cs.borderTopColor !== 'rgba(0, 0, 0, 0)') || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && e.parentElement && cs.backgroundColor !== getComputedStyle(e.parentElement).backgroundColor); const h = e.getBoundingClientRect().height; if (r >= 10 && box && h >= 34 && h < 130) out.push(['LOOK box or pill, not a button', T + ' .' + e.className]); } }); }
      return out; }, [size === 'phone'])) fail(w, d + (VIEW ? ' (after ' + at + ')' : '')); };

  const list = async () => p.$$eval('button,[role=button],summary', E => E.filter(e => e.offsetParent && !e.disabled).map(x => ((x.innerText || x.getAttribute('aria-label') || x.title || x.id || '').trim().replace(/\s+/g, ' ').slice(0, 50)) + '|' + (x.closest('dialog,nav,section')?.id || '')));
  const press = async k => { at = '"' + k.split('|')[0] + '"'; const ok = await p.evaluate(k => { const e = [...document.querySelectorAll('button,[role=button],summary')].find(x => x.offsetParent && !x.disabled && (((x.innerText || x.getAttribute('aria-label') || x.title || x.id || '').trim().replace(/\s+/g, ' ').slice(0, 50)) + '|' + (x.closest('dialog,nav,section')?.id || '')) === k); if (!e) return false; e.click(); return true; }, k).catch(() => false); if (ok) { pressed++; await p.waitForTimeout(120); if (!p.url().startsWith(U + APPS[app])) await open(); await look(); } return ok; };
  try {
    await open(); await look(); const text = await p.evaluate(() => document.body.innerText.trim().length); if (text < 60) fail('empty page', 'only ' + text + ' letters');
    if (await p.evaluate(() => !!document.querySelector('.gate,#gate') && !document.querySelector('nav button'))) fail('lock page', 'the app itself did not open');
    // press whatever is on the screen and not pressed yet; when a screen is done, take the known way to a button that is still open
    const seen = new Set(), way = new Map(), first = await list(); first.forEach((k, i) => { way.set(k, []); if (i % PARTS !== PART - 1 || (VIEW && /\|(nav|tabs|side|bar)|^(Home|Horoscope|Health|Food|Money|Tax|Immigration|Tools|Deals|Study Notes|Poker|More)\|/.test(k))) seen.add(k); }); let here = [], tries = 0;
    while (Date.now() < end) {
      const now = await list(); now.forEach(k => { if (!way.has(k)) way.set(k, here); });
      const k = now.find(k => !seen.has(k) && !/\|nav|\|tabs/.test(k)) || now.find(k => !seen.has(k));
      if (k) { seen.add(k); if (await press(k)) here = [...(way.get(k) || []), k].slice(-5);
        if (VIEW && await p.evaluate(v => localStorage.getItem('hub_tab') !== v, VIEW).catch(() => true)) { await p.evaluate(v => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); MANA_GO(v); }, VIEW).catch(open); await p.waitForTimeout(250); here = []; } continue; }
      const left = [...way.keys()].filter(k => !seen.has(k)); if (!left.length) break;
      await open(); here = []; const go = left[tries++ % left.length]; for (const w of way.get(go)) if (await press(w)) here.push(w);
      if (!(await list()).includes(go)) { seen.add(go); lost++; if (process.env.LOST) console.log('       not pressed: ' + way.get(go).concat(go).map(k => k.split('|')[0]).join(' > ')); }
    }
    all = [...way.keys()].filter(k => !seen.has(k)).length;
  } catch (e) { fail('check stopped', e.message.split('\n')[0].slice(0, 160)); }
  console.log(`${bad.size ? 'FAIL' : all || lost ? 'part' : 'ok  '} ${app}${VIEW ? ' ' + VIEW : ''}${PARTS > 1 ? ' part ' + PART + '/' + PARTS : ''} ${size}: ${pressed} buttons pressed${all ? ', ' + all + ' more not reached in ' + SECS + ' s' : lost ? '' : ', all reached'}${lost ? ', ' + lost + ' seen but not pressed' : ''}`);
  for (const [k, n] of [...bad].slice(0, +process.env.MAX || 25)) console.log('       ' + k + (n > 1 ? ' (' + n + ' times)' : '')); if (bad.size > 25) console.log('       and ' + (bad.size - 25) + ' more');
  await b.close(); process.exit(bad.size ? 1 : 0);
});
