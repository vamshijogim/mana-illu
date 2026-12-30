/* Every button gives an answer that stays on the screen, also a WRONG answer, also with animations off and no sound.
   (Vamshi 12/30: "i clicked on the strongest... nothing happens... did you click every option and see if the results were as expected ?")
   A real mouse click on every button of every poker screen, one after the other; a click after which nothing is different is a fault.
   node tools/check_dead.js [phone|laptop] [part 0-7] */
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), L = 'https://vamshijogim.github.io';
const T = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css' };
const Z = process.argv[2] || 'laptop', PART = process.argv[3];
let bad = 0, n = 0;
const ok = (g, t) => { n++; if (!g) { bad++; console.log('FAIL ' + Z + ' ' + t); } };
const PICK = 'button,summary,a[href],[role=button],[data-go],input,select';
const VIEWS = (process.env.VIEWS || 'start ranks ranks:games ranks:real ranks:hold ranks:game-order ranks:game-name ranks:game-seven ranks:game-who ranks:game-act casino play table cards read learn drills tips real me home').split(' ');

// what a person can see: texts, marks, chosen states, values (not the short shake)
const SNAP = () => {
  const o = [];
  document.querySelectorAll('body *').forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || /^(SCRIPT|STYLE)$/.test(e.tagName)) return;
    const own = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.data.trim()).join('');
    const at = ['aria-pressed', 'aria-selected', 'aria-label'].map(k => e.getAttribute(k) || '').join();
    const cl = String(e.className && e.className.baseVal === undefined ? e.className : '').split(/\s+/).filter(x => x !== 'sh').join(' ');
    o.push([e.tagName, cl, e.disabled || '', at, e.open || '', own, e.value === undefined ? '' : e.value + (e.checked || '')].join('|'));
  });
  return o.join('\n') + (window.__said || '');
};

(async () => {
  const b = await chromium.launch();
  const size = Z === 'phone' ? { ...devices['iPhone 13'], defaultBrowserType: undefined, deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } };
  const c = await b.newContext({ ...size, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'America/Chicago' });
  await c.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.origin !== L) return r.abort();
    let f = ROOT + decodeURIComponent(u.pathname);
    if (f.endsWith('/')) f += 'index.html';
    return fs.existsSync(f) ? r.fulfill({ path: f, contentType: T[f.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404 });
  });
  await c.addInitScript(() => {
    window.__said = '';
    window.open = () => { window.__said += 'open'; return null; };
    window.print = () => { window.__said += 'print'; };
    window.confirm = window.prompt = window.alert = () => { window.__said += 'ask'; return null; };
    HTMLMediaElement.prototype.play = function () { return Promise.reject(new Error('no sound')); };
  });
  const p = await c.newPage(), er = [];
  p.on('pageerror', e => er.push(e.message));
  p.on('download', () => p.evaluate(() => { window.__said += 'download'; }).catch(() => 0));
  const open = async () => { await p.goto(L + '/mana-illu/poker/'); await p.waitForFunction(() => window.PokerCoach); };
  const reset = async v => {
    if (!/poker\/$/.test(p.url())) await open();
    await p.evaluate(v => {
      document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.querySelectorAll('.pw-d').forEach(d => d.remove());
      const q = document.querySelector('#gquit'); if (q) q.click();
      const s = v.split(':'); window.PokerCoach.go(s[0], s[1]);
    }, v);
    await p.waitForTimeout(120);
  };
  await open();
  const use = VIEWS.filter((v, i) => PART === undefined || i % 8 === +PART), tabs = new Set();
  for (const v of use) {
    await reset(v);
    const names = await p.$$eval(PICK, L => L.map(e => (e.getAttribute('aria-label') || e.textContent || e.name || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 50)));
    for (let i = 0; i < names.length; i++) {
      await reset(v);
      const h = (await p.$$(PICK))[i];
      if (!h) continue;
      const s = await h.evaluate(e => {
        const r = e.getBoundingClientRect();
        return { on: r.width > 0 && r.height > 0 && !e.disabled && e.checkVisibility({ visibilityProperty: true }), tag: e.tagName, type: e.type, href: e.getAttribute('href') || '', nav: !!e.closest('#tabs'),
          cur: e.classList.contains('on') || e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-current') !== null, h: e.outerHTML.slice(0, 110) };
      });
      if (!s.on || s.cur || (s.nav && tabs.has(names[i])) || /^https?:/.test(s.href) || s.tag === 'SELECT' || (s.tag === 'INPUT' && !/checkbox|radio|button/.test(s.type))) continue;
      if (s.nav) tabs.add(names[i]);
      await h.scrollIntoViewIfNeeded().catch(() => 0);
      const u0 = p.url(), y0 = await p.evaluate(() => scrollY), a = await p.evaluate(SNAP);
      let e1 = '';
      await h.click({ timeout: 1500 }).catch(e => { e1 = e.message.split('\n').filter(x => /intercepts|not stable|outside|Timeout/.test(x)).slice(0, 2).join(' ').slice(0, 170); });
      if (e1) { ok(false, v + ' > "' + names[i] + '" cannot be clicked: ' + e1); continue; }
      await p.waitForTimeout(450); // longer than any shake
      if (p.url() !== u0) { ok(true); continue; }
      const z = await p.evaluate(SNAP), y1 = await p.evaluate(() => scrollY);
      ok(z !== a || Math.abs(y1 - y0) > 40, v + ' > "' + names[i] + '" does nothing  ' + s.h);
    }
  }
  er.slice(0, 5).forEach(e => ok(false, 'fault on the page: ' + e));
  await b.close();
  console.log(Z + ' ' + (PART || 'all') + ': ' + n + ' buttons clicked, ' + bad + ' without an answer');
  console.log(bad ? 'FAULTS' : 'ALL OK');
  process.exit(bad ? 1 : 0);
})();
