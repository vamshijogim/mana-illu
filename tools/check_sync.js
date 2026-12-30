/* Do the tabs agree with each other? The button test only finds errors; this one compares the same fact in two places.
   Added 12/24/2026 after Home showed FSA money to claim while the Money tab said the election was used up.
   HUB_PAGE=/path/to/private/page node tools/check_sync.js      (invented FSA figures; the private page is never stored here) */
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), L = 'https://vamshijogim.github.io', HUB = process.env.HUB_PAGE;
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json' };
const H = 'MASTER SNAPSHOT, cloud-merged 2031-01-02.\n';
const CASES = [
  ['used up, in words', H + '- FSA: plan year, election $1,000, all used.', '$0'],
  ['used up, no amount', H + '- Dental: estimate, FSA used up.', '$0'],
  ['part used', H + '- FSA: election $1,000, used $400.', '$600'],
  ['not all used', H + '- FSA: election $1,000, not all used; left $250.', '$250'],
  ['no record', '', 'FSA']];
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'ok    ' : 'FAULT ') + t); };
if (!HUB) { console.log('Set HUB_PAGE to the private page file.'); process.exit(2); }
(async () => {
  const b = await chromium.launch(), html = fs.readFileSync(HUB, 'utf8');
  async function one(size, c, all) {
    const ctx = await b.newContext({ ...(size === 'phone' ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 800 } }), serviceWorkers: 'block', timezoneId: 'America/Chicago' });
    await ctx.route('**/*', r => { const u = new URL(r.request().url());
      if (u.origin === L) { let f = decodeURIComponent(u.pathname); if (f.endsWith('/')) f += 'index.html'; f = ROOT + f.replace(/^\/vamfit\//, '/vamfit/docs/'); return fs.existsSync(f) ? r.fulfill({ path: f, contentType: T[f.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404 }); }
      if (u.host === 'script.google.com') { const q = JSON.parse(r.request().postData() || '{}'), td = new Date().toISOString().slice(0, 10), E = JSON.stringify({ done: {}, add: [], fin: { d: td, at: { acc: td }, acc: [{ b: 'Test', n: 'Test', k: 'cash', a: 1 }] } }); return r.fulfill({ json: q.fn === 'page' ? { ok: html } : q.fn === 'boot' ? { ok: { load: { edits: E }, jobs: { snap: { text: c[1] }, inbox: { text: '' } }, agent: {} } } : q.fn === 'load' ? { ok: { edits: E } } : { err: 'test' }, headers: { 'access-control-allow-origin': '*' } }); }
      return r.abort(); });
    await ctx.addInitScript(() => { localStorage['mana.k'] = 'K'.repeat(43); });
    const p = await ctx.newPage(); p.on('pageerror', e => say(false, size + ' page error: ' + e.message));
    await p.goto(L + '/mana-illu/'); await p.waitForSelector('button.tile'); await p.waitForTimeout(1200);
    const tile = w => p.evaluate(w => { const t = [...document.querySelectorAll('button.tile')].find(t => t.innerText.includes(w)); return t ? t.querySelector('b').textContent.trim() : null; }, w);
    const go = async w => { await p.locator('nav button', { hasText: w }).first().click(); await p.waitForTimeout(700); return p.evaluate(() => document.body.innerText); };
    const n = size + ' · ' + c[0], fsa = await tile('FSA') || await tile('balance not read'), lab = await tile('labs out of range'), tax = await tile('tax items');
    say(fsa === c[2], n + ': Home FSA ' + fsa + ', expected ' + c[2]);
    await go('Money'); await p.locator('.gl-t', { hasText: 'FSA' }).click(); await p.waitForTimeout(300); const m = await p.evaluate(() => document.body.innerText), amt = await p.evaluate(() => { const s = [...document.querySelectorAll('.card > span')].find(s => /FSA|Ready to claim/.test(s.textContent)); return s ? s.parentElement.querySelector('.amt.big').textContent.trim() : null; });
    say(c[1] ? amt === fsa : amt === 'Check Inspira', n + ': Money FSA ' + amt);
    say(!/Ready to claim/.test(m), n + ': Money does not say Ready to claim');
    if (all) { const h = await go('Health'); say(new RegExp('Labs to watch\\s*(·\\s*)?' + lab + '\\b|\\b' + lab + '\\s+Labs to watch').test(h), n + ': labs, Home ' + lab + ' and Health');
      const x = await p.evaluate(async () => { MANA_M.go('tax'); await new Promise(r => setTimeout(r, 500)); return document.body.innerText; }), k = [...new Set(x.match(/Get these now · (\d+)/gi) || [])], sum = k.reduce((a, s) => a + +s.match(/(\d+)$/)[1], 0); say(tax === null /* Home shows it only from Jan 15 */ || sum === +tax, n + ': tax items, Home ' + tax + ' and Tax ' + sum); }
    await ctx.close();
  }
  await Promise.all(['phone', 'laptop'].map(async s => { for (let i = 0; i < CASES.length; i++) await one(s, CASES[i], i === 0); }));
  console.log(bad ? bad + ' FAULTS' : 'All tabs agree'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAULT ' + e.message.slice(0, 300)); process.exit(1); });
