/* What you leave stops talking (Vamshi 12/30: "study notes kept playing... why ?"). HUB_PAGE=... node tools/check_quiet.js [phone|laptop]
   In Mana Illu: start every kind of voice in Study Notes, Poker and Immigration, go to another tab, nothing may sound, also not a little later. Coming back: silent, same place, Play goes on. */
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../..'), hub = fs.readFileSync(process.env.HUB_PAGE, 'utf8'), L = 'https://vamshijogim.github.io', z = process.argv[2] || 'laptop';
const T = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', mp3: 'audio/mpeg', png: 'image/png' };
const bad = []; let n = 0;
const ok = (t, c, x) => { n++; if (!c) bad.push(t + (x === undefined ? '' : ' ' + JSON.stringify(x).slice(0, 200))); };

function serve(r) {
  const u = new URL(r.request().url());
  if (u.host === 'script.google.com') { const q = JSON.parse(r.request().postData() || '{}'); return r.fulfill({ json: q.fn === 'page' ? { ok: hub } : q.fn === 'boot' ? { ok: { load: { edits: '{"done":{},"add":[]}', snap: '', inbox: '' } } } : { ok: 1 } }); }
  if (u.origin !== L) return r.abort();
  if (process.env.LIVE) return r.continue();
  let f = decodeURIComponent(u.pathname); if (f.endsWith('/')) f += 'index.html';
  f = ROOT + f.replace(/^\/vamfit\//, '/vamfit/docs/');
  if (!fs.existsSync(f)) return r.fulfill({ status: 404 });
  const B = fs.readFileSync(f), type = T[f.split('.').pop()] || 'application/octet-stream', g = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || '');
  if (!g) return r.fulfill({ body: B, contentType: type });
  const a = +g[1], e = g[2] ? +g[2] : B.length - 1;
  return r.fulfill({ status: 206, headers: { 'content-range': `bytes ${a}-${e}/${B.length}`, 'accept-ranges': 'bytes', 'content-type': type }, body: B.subarray(a, e + 1) });
}

function spy() {
  if (!localStorage.getItem('mana.k')) localStorage.setItem('mana.k', 'K'.repeat(43));
  window.__m = new Set();
  const pl = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { window.__m.add(this); return pl.call(this); };
  window.__on = () => [...window.__m].filter(a => !a.paused && !a.ended).map(a => (a.currentSrc || a.src).split('/').pop() + '@' + a.currentTime.toFixed(1)).concat(window.speechSynthesis && speechSynthesis.speaking && !speechSynthesis.paused ? ['device voice'] : []);
  window.__at = () => Math.max(0, ...[...window.__m].map(a => a.currentTime));
}

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const size = z === 'phone' ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1440, height: 800 } };
  const c = await b.newContext({ ...size, timezoneId: 'America/Chicago', serviceWorkers: 'block' });
  await c.route('**/*', serve); await c.addInitScript(spy);
  const p = await c.newPage(); p.on('pageerror', e => bad.push('page fault: ' + e.message));
  await p.goto(L + '/mana-illu/'); await p.waitForFunction(() => window.MANA_M && document.querySelector('main').textContent.length > 50); await p.waitForTimeout(1000);
  const wait = ms => p.waitForTimeout(ms), go = v => p.evaluate(v => MANA_M.go(v), v);
  const all = async () => (await Promise.all(p.frames().map(f => f.evaluate(() => window.__on ? __on() : []).catch(() => [])))).flat();
  const frame = async re => { for (let i = 0; i < 60; i++) { const f = p.frames().find(f => re.test(f.url())); if (f) return f; await wait(250); } };
  const heard = async () => { for (let i = 0; i < 28; i++) { const x = await all(); if (x.length) return x; await wait(250); } return []; };
  const leave = async (name, to) => {
    ok(name + ': no sound to test', (await heard()).length); await go(to); await wait(700);
    let x = await all(); ok(name + ': still plays after ' + to, !x.length, x);
    await wait(2500); x = await all(); ok(name + ': starts again behind ' + to, !x.length, x);
  };

  await go('notes'); await wait(z === 'phone' ? 2500 : 0);
  const own = /learn-hub/.test(p.url()); /* a phone opens Study Notes as a page of its own: going back closes it, and its voice with it */
  if (own) { await p.waitForFunction(() => document.querySelector('[data-a=lsPlay]')); await p.evaluate(() => document.querySelector('[data-a=lsPlay]').click()); ok('phone: no sound to test', (await heard()).length); await p.goto(L + '/mana-illu/'); await p.waitForFunction(() => window.MANA_M); await wait(2000); const y = await all(); ok('phone: still plays after going back', !y.length, y); }
  const f = own ? null : await frame(/learn-hub/); if (!own) {
  await f.waitForFunction(() => document.querySelector('[data-a=lsPlay]'), null, { timeout: 25000 });
  for (const [name, sel, to] of [['daily listening', '[data-a=lsPlay]', 'jy'], ['a mentor talk', '[data-a=mentorPlay]', 'health']]) {
    await go('notes'); await wait(500);
    const has = await f.evaluate(s => { const B = [...document.querySelectorAll(s)], x = B.find(q => q.offsetWidth) || B[0]; if (x) x.click(); return !!x; }, sel);
    ok(name + ' has no button', has); if (!has) continue;
    await heard(); await wait(1200); await leave(name, to);
    const t0 = await f.evaluate(() => __at()); await go('notes'); await wait(1500);
    const x = await all(); ok(name + ': talks by itself on coming back', !x.length, x);
    const t1 = await f.evaluate(() => __at()); ok(name + ': the place is lost', Math.abs(t1 - t0) < 1, [t0, t1]);
    const pressed = await f.evaluate(() => { const B = [...document.querySelectorAll('[data-a=mpPP],[data-a=loToggle],[data-a=plToggle],[data-a=podToggle]')].filter(q => q.offsetWidth); const x = B.find(q => q.dataset.a === 'mpPP') || B[0]; if (x) x.click(); return B.map(q => q.dataset.a + ' ' + q.textContent.trim()).concat(mpMode()); });
    await wait(900); ok(name + ': Play does not go on', await f.evaluate(() => __on().length > 0 || mpMode() === 'lo' && LO.on && !LO.paused && !speechSynthesis.paused), pressed);
    await f.evaluate(() => { __m.forEach(a => a.pause()); });
  }

  /* a lesson with moving pictures and a voice */
  await go('notes'); await wait(500);
  const les = await f.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(q => q.offsetWidth && !q.dataset.a && /▶/.test(q.textContent)); if (x) x.click(); return !!x; });
  if (les) {
    await wait(2000);
    await f.evaluate(() => { const x = document.querySelector('[data-k=auto]') || document.querySelector('.cl [data-k=play]'); if (x && !__on().length) x.click(); });
    if ((await heard()).length) await leave('a picture lesson', 'home');
    await go('notes'); await wait(500);
    await f.evaluate(() => { document.querySelectorAll('.cl [data-k=close]').forEach(q => q.click()); });
  }

  /* gone in the same second as Play */
  await f.evaluate(() => { const B = document.querySelectorAll('[data-a=lsPlay]'); (B[1] || B[0]).click(); });
  await go('jy'); await wait(3500); const x = await all(); ok('Play and leave at once: it still starts', !x.length, x);

  }
  if (z === 'laptop') {
    await go('poker'); const q = await frame(/poker\//); await q.waitForFunction(() => window.PokerCoach && PokerCoach.slots);
    await q.evaluate(() => PokerCoach.go('slots', 'learn-zeus')); await wait(500);
    await q.evaluate(() => { [...document.querySelectorAll('button')].find(k => /Listen/.test(k.textContent)).click(); });
    await leave('Poker, Listen', 'jy');
  }

  /* Immigration: Listen sits one tap deep */
  await go('immig'); await wait(1200);
  const press = () => p.evaluate(() => { const k = document.querySelector('.im-say'); if (k) k.click(); return !!k; });
  await p.locator('main .gl-t', { hasText: 'Ask first' }).click(); await wait(800); const im = await press();
  ok('Immigration: no Listen button found', im); if (im) await leave('Immigration, Listen', 'home');

  /* both girls: Listen on Feel good, then another tab */
  if (!process.env.LIVE) await Promise.all(['jeevika', 'vibha'].map(async a => {
    const g = await c.newPage(); g.on('pageerror', e => bad.push(a + ' page fault: ' + e.message)); await g.addInitScript(() => { localStorage.setItem('vibha.v6', '{}'); localStorage.setItem('arc1', '{"name":"Test"}'); });
    await g.goto(L + '/' + a + '/'); await g.waitForFunction(() => window.FEEL && typeof window.go === 'function'); await g.evaluate(() => window.go('feel')); await g.waitForSelector('.fl-cols'); await g.waitForTimeout(500);
    const T = await g.evaluate(() => ['Home', 'Calm', 'Sleep', 'Move', 'Food'].concat([...document.querySelectorAll('.fl-cols [data-k]')].map(e => e.dataset.k)));
    let hit = false; for (const t of T) { hit = await g.evaluate(t => { try { FEEL.at(t); } catch (e) {} const k = [...document.querySelectorAll('button')].find(q => q.offsetWidth && /Listen/.test(q.textContent)); if (k) k.click(); return !!k; }, t); if (hit) break; }
    ok(a + ': no Listen button on Feel good', hit); if (!hit) return; let on = []; for (let i = 0; i < 24 && !on.length; i++) { await g.waitForTimeout(250); on = await g.evaluate(() => __on()); }
    ok(a + ': no sound to test', on.length); await g.evaluate(() => window.go('today')); await g.waitForTimeout(700); on = await g.evaluate(() => __on()); ok(a + ': still plays on another tab', !on.length, on); await g.waitForTimeout(2500); on = await g.evaluate(() => __on()); ok(a + ': starts again on another tab', !on.length, on);
  }));

  await b.close(); console.log(z + ': ' + n + ' checks'); bad.forEach(t => console.log(' - ' + t));
  console.log(bad.length ? 'FAULTS ' + bad.length : 'ALL OK'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('CRASH ' + e.message.split('\n')[0], bad); process.exit(1); });
