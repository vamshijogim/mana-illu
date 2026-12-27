var MY_CLIENT_ID = 'PASTE_CLIENT_ID_HERE';
var MY_SECRET = 'PASTE_PRODUCTION_SECRET_HERE';
// Mana Illu bank figures, 2026-12-27. Reads the linked banks through Plaid (read only: it can not move money) and puts the figures in Money and Tax.
// The two lines above stay empty when the keys are already stored. New set-up: fill them, save, run bankConnect, open one link per bank, then run bankRun. After that it runs by itself.
var BK_MAX = 10; // the free plan allows 10 banks in total, removed ones count too
function bkP_() { return PropertiesService.getScriptProperties(); }
function bkJ_(k, d) { try { return JSON.parse(bkP_().getProperty(k) || '') || d; } catch (e) { return d; } }
function bkS_(k, v) { bkP_().setProperty(k, JSON.stringify(v)); if (typeof propsDirty_ === 'function') propsDirty_(); }
function bkDay_(n) { return Utilities.formatDate(new Date(Date.now() + (n || 0) * 864e5), 'America/Chicago', 'yyyy-MM-dd'); }
function bkName_(s) { return String(s || '').replace(/[<>*`|]/g, '').replace(/[xX\u2022.]*\d{4,}/g, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim().slice(0, 48); }
function bkR_(n) { return Math.round(n * 100) / 100; }
function bkCall_(path, body) {
  var p = bkP_(), id = String(p.getProperty('PLAID_ID') || '').trim(), sec = String(p.getProperty('PLAID_SECRET') || '').trim();
  if (!id || !sec) throw new Error('The two Plaid keys are missing. Fill the first two lines of this file, save, and run bankConnect again.');
  body.client_id = id; body.secret = sec;
  var r = UrlFetchApp.fetch('https://production.plaid.com' + path, { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true }), o = {};
  try { o = JSON.parse(r.getContentText()); } catch (e) {}
  if (r.getResponseCode() !== 200) { var x = new Error((o.error_code || 'HTTP ' + r.getResponseCode()) + ': ' + (o.error_message || '')); x.code = o.error_code || ''; throw x; }
  return o;
}
function bkTimer_(fast) {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'bankRun') ScriptApp.deleteTrigger(t); }); // only this file's own timer
  var b = ScriptApp.newTrigger('bankRun').timeBased(); (fast ? b.everyMinutes(5) : b.everyHours(1)).create(); bkS_('bk:fast', fast ? 1 : 0);
}
function bankConnect() {
  if (!/PASTE_|^\s*$/.test(MY_CLIENT_ID) && !/PASTE_|^\s*$/.test(MY_SECRET)) bkP_().setProperties({ PLAID_ID: MY_CLIENT_ID.trim(), PLAID_SECRET: MY_SECRET.trim() }); // kept in this script's private store
  var items = bkJ_('bk:items', []), wait = bkJ_('bk:wait', []).filter(function (w) { return Date.now() - w.at < 864e5; }), free = Math.min(4, BK_MAX - items.length), out = [];
  function make(label, more) {
    var b = { client_name: 'Mana Illu', language: 'en', country_codes: ['US'], user: { client_user_id: 'home' }, hosted_link: { url_lifetime_seconds: 86400 } };
    Object.keys(more).forEach(function (k) { b[k] = more[k]; });
    var r = bkCall_('/link/token/create', b); if (!r.hosted_link_url) throw new Error('Plaid gave no link page.');
    wait.push({ t: r.link_token, at: Date.now(), fix: more.access_token ? 1 : 0 }); out.push(label + '\n' + r.hosted_link_url);
  }
  items.forEach(function (i) { if (i.err) make('SIGN IN AGAIN: ' + i.n, { access_token: i.a }); });
  for (var n = 1; n <= free; n++) make('BANK OR CARD ' + n + ' (one link = one bank)', { products: ['transactions'], required_if_supported_products: ['liabilities', 'investments'], transactions: { days_requested: 400 } });
  if (free > 0) make('INVESTMENTS OR 401K (only if it was not found with the links above)', { products: ['investments'] });
  bkS_('bk:wait', wait); bkTimer_(true);
  Logger.log(out.join('\n\n') + '\n\nOpen a link, choose the bank, sign in at the bank. When all are done, run bankRun.');
}
function bkPick_() { // finished links become saved, read-only access
  var wait = bkJ_('bk:wait', []), items = bkJ_('bk:items', []), keep = [], got = 0;
  wait.forEach(function (w) {
    var g; try { g = bkCall_('/link/token/get', { link_token: w.t }); } catch (e) { if (Date.now() - w.at < 864e5) keep.push(w); return; }
    var done = false;
    (g.link_sessions || []).forEach(function (s) {
      var L = s.results && s.results.item_add_results || []; if (!L.length && s.on_success && s.on_success.public_token) L = [{ public_token: s.on_success.public_token, institution: s.on_success.metadata && s.on_success.metadata.institution }];
      if (w.fix && s.finished_at) { done = true; items.forEach(function (i) { i.err = ''; }); return; }
      L.forEach(function (x) {
        try { var r = bkCall_('/item/public_token/exchange', { public_token: x.public_token }); done = true;
          if (!items.some(function (i) { return i.id === r.item_id; })) { items.push({ id: r.item_id, a: r.access_token, n: bkName_(x.institution && x.institution.name) || 'Bank', err: '' }); got++; bkS_('bk:items', items); }
        } catch (e) { done = true; Logger.log('One bank was not saved: ' + e.message + '. Run bankConnect and link it again.'); }
      });
    });
    if (!done && Date.now() - w.at < 864e5) keep.push(w);
  });
  bkS_('bk:wait', keep); bkS_('bk:items', items);
  var fast = keep.some(function (w) { return Date.now() - w.at < 72e5; }) ? 1 : 0, has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'bankRun'; });
  if (!has || fast !== +bkJ_('bk:fast', 0)) bkTimer_(!!fast);
  return got;
}
function bankRun() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try {
    var got = bkPick_(), items = bkJ_('bk:items', []), last = +(bkP_().getProperty('bk:at') || 0), hand = !arguments[0] || !arguments[0].triggerUid;
    if (!items.length) { Logger.log('No bank is linked yet. Run bankConnect first.'); return; }
    var F = get_('bankfin') ? JSON.parse(get_('bankfin')) : null;
    if (hand || got || !F || Date.now() - last > 6 * 36e5) { F = bkRead_(items, F); bkS_('bk:items', items); if (F) { put_('bankfin', JSON.stringify(F)); bkP_().setProperty('bk:at', String(Date.now())); } }
    if (F) bkSave_(F);
    Logger.log(F ? 'DONE. ' + F.acc.length + ' accounts from ' + items.length + ' banks are in Mana Illu, Money. ' + (F.tx || []).length + ' purchases and payments with details.' + (F.err ? ' ' + F.err : '') : 'The banks gave no figures yet. It tries again by itself.');
  } finally { lock.releaseLock(); }
}
function bkSave_(F) { // only the part "fin" is replaced, everything else in the family save stays
  var t = get_('edits'), o = t ? JSON.parse(t) : { done: {}, add: [] }; if (!o || typeof o.done !== 'object' || !Array.isArray(o.add)) throw new Error('The family save could not be read, nothing was changed.');
  if (JSON.stringify(o.fin) === JSON.stringify(F)) return; o.fin = F; var s = JSON.stringify(o); while (s.length > 96000 && o.fin.tx && o.fin.tx.length) { o.fin = JSON.parse(JSON.stringify(o.fin)); o.fin.tx = o.fin.tx.slice(0, -20); s = JSON.stringify(o); } if (s.length > 100000) throw new Error('The family save is full.'); put_('edits', s);
}
function bkKind_(a) { var s = String(a.subtype || ''); return a.type === 'credit' ? 'card' : a.type === 'loan' ? 'loan' : a.type === 'depository' ? 'cash' : /401|403|457|ira|roth|retire|pension|keogh|sep/i.test(s) ? 'retire' : 'invest'; }
function bkWord_(c, d) { // the bank's own fine label first: "services" alone hides insurance, school and car repairs
  d = String(d || ''); if (/^FOOD_AND_DRINK/.test(d)) return /GROCER/.test(d) ? 'Groceries' : 'Eating out'; if (/SERVICES_INSURANCE/.test(d)) return 'Insurance'; if (/SERVICES_(EDUCATION|CHILDCARE)/.test(d)) return 'School and classes'; if (/SERVICES_AUTOMOTIVE/.test(d)) return 'Car and transport';
  var W = { FOOD_AND_DRINK: 'Food and drink', GENERAL_MERCHANDISE: 'Shopping', RENT_AND_UTILITIES: 'Rent and utilities', TRANSPORTATION: 'Car and transport', TRANSFER_OUT: 'Sent to others', LOAN_PAYMENTS: 'Loan and card payments', MEDICAL: 'Health', GENERAL_SERVICES: 'Services', PERSONAL_CARE: 'Personal care', GOVERNMENT_AND_NON_PROFIT: 'Government and giving', HOME_IMPROVEMENT: 'Home', BANK_FEES: 'Bank fees', ENTERTAINMENT: 'Entertainment', TRAVEL: 'Travel' }; return W[c] || 'Other'; }
function bkRead_(items, old) {
  var t = bkDay_(), y = t.slice(0, 4), F = { d: t, auto: 1, at: {}, acc: [], due: [], mon: [], spend: [], bill: [], large: [], tax: [], tx: [], tw: [], his: {}, part: '', h: old && old.h || [] }, tx = [], who = {}, errs = [], okTx = 0, okAcc = 0, taxes = {};
  function tax(d, kind, acc, a) { var yy = d.slice(0, 4), k = yy + '|' + kind + '|' + acc; if (yy >= String(y - 1)) taxes[k] = bkR_((taxes[k] || 0) + a); }
  items.forEach(function (it) {
    var A; it.err = '';
    try { A = bkCall_('/accounts/get', { access_token: it.a }).accounts || []; okAcc++; } catch (e) {
      it.err = e.code || 'error'; errs.push(it.n + (/LOGIN|CONSENT|EXPIR|REVOK/.test(it.err) ? ' needs a new sign-in: in the Family Dashboard script, run bankConnect.' : ' did not answer, its last figures are shown.'));
      if (old) old.acc.forEach(function (x) { if (x.i === it.id.slice(-6)) F.acc.push(x); }); return; }
    A.forEach(function (a) { var b = a.balances || {}, k = bkKind_(a), v = b.current == null ? b.available : b.current; who[a.account_id] = bkName_((bkName_(a.name).toLowerCase().indexOf(it.n.toLowerCase()) < 0 ? it.n + ' ' : '') + a.name);
      if (v != null) F.acc.push({ b: it.n, n: bkName_(a.name) || 'Account', k: k, a: k === 'card' ? bkR_(v) : k === 'loan' ? Math.abs(bkR_(v)) : bkR_(v), d: t, i: it.id.slice(-6) }); });
    try { var off = 0, all = 1, from = String(y - 1) + '-01-01', mine = [];
      while (off < all && off < 5000) { var r = bkCall_('/transactions/get', { access_token: it.a, start_date: from, end_date: t, options: { count: 500, offset: off } }); all = r.total_transactions; if (!r.transactions.length) break; mine = mine.concat(r.transactions); off += r.transactions.length; }
      tx = tx.concat(mine.filter(function (x) { return !x.pending; })); okTx++; } catch (e) { it.tx = e.code; }
    try { (bkCall_('/transactions/recurring/get', { access_token: it.a }).outflow_streams || []).forEach(function (s) {
      var a = Math.abs((s.last_amount || s.average_amount || {}).amount || 0), p = { MONTHLY: 'm', ANNUALLY: 'y', QUARTERLY: 'q' }[s.frequency], d = s.predicted_next_date; if (!p || !a || !d || s.is_active === false || d < t || /^(TRANSFER|LOAN_PAYMENTS)/.test((s.personal_finance_category || {}).primary || '')) return;
      F.bill.push({ n: bkName_(s.merchant_name || s.description), a: bkR_(a), d: d, p: p }); }); } catch (e) {}
    try { var l = bkCall_('/liabilities/get', { access_token: it.a }).liabilities || {};
      (l.credit || []).concat(l.student || [], l.mortgage || []).forEach(function (c) { if (!c.next_payment_due_date) return; var ap = (c.aprs || []).filter(function (x) { return x.apr_type === 'purchase_apr'; })[0], s = c.last_statement_balance, m = c.minimum_payment_amount == null ? c.next_monthly_payment : c.minimum_payment_amount;
        F.due.push({ n: who[c.account_id] || it.n, a: s == null ? (m == null ? null : bkR_(m)) : bkR_(s), m: m == null ? null : bkR_(m), d: c.next_payment_due_date, o: c.is_overdue ? 1 : 0, r: ap ? ap.apr_percentage : 0 }); }); } catch (e) {}
    try { var io = 0, ia = 1; while (io < ia && io < 3000) { var iv = bkCall_('/investments/transactions/get', { access_token: it.a, start_date: String(y - 1) + '-01-01', end_date: t, options: { count: 500, offset: io } }); ia = iv.total_investment_transactions; if (!iv.investment_transactions.length) break; io += iv.investment_transactions.length;
      iv.investment_transactions.forEach(function (x) { var ac = F.acc.length && who[x.account_id], k = A.filter(function (a) { return a.account_id === x.account_id; })[0]; if (k && bkKind_(k) === 'retire') return; if (/dividend/.test(x.subtype || '') && !/reinvest/.test(x.subtype)) tax(x.date, 'Dividends', ac, -x.amount); else if (x.subtype === 'interest') tax(x.date, 'Interest', ac, -x.amount); }); } } catch (e) {}
  });
  if (!okAcc) { if (old) { old.err = errs.join(' '); return old; } return null; }
  // money moved between his own accounts is neither income nor spending: a transfer or card payment is left out when the same amount shows on another linked account within 5 days
  var pool = {}; function cat(x) { return (x.personal_finance_category || {}).primary || ''; } function mv(x) { return /^(TRANSFER_IN|TRANSFER_OUT|LOAN_PAYMENTS)$/.test(cat(x)); }
  tx.forEach(function (x, i) { x.k = i; var a = Math.abs(x.amount).toFixed(2); (pool[a] = pool[a] || []).push(x); });
  var skip = {}; tx.forEach(function (x) { if (!mv(x) || skip[x.k]) return; var m = pool[Math.abs(x.amount).toFixed(2)].filter(function (z) { return z.k !== x.k && !skip[z.k] && z.account_id !== x.account_id && z.amount * x.amount < 0 && Math.abs(new Date(z.date) - new Date(x.date)) <= 5 * 864e5; })[0]; if (m) { skip[x.k] = 1; skip[m.k] = 1; } });
  var M = {}, C = {}, now = t.slice(0, 7), pd = new Date(t.slice(0, 7) + '-15T12:00:00Z'); pd.setUTCMonth(pd.getUTCMonth() - 1); var prev = pd.toISOString().slice(0, 7);
  tx.forEach(function (x) { var c = x.personal_finance_category || {}; if (/INTEREST_EARNED/.test(c.detailed || '') && x.amount < 0) tax(x.date, 'Interest', who[x.account_id] || '', -x.amount);
    if (skip[x.k]) return; var m = x.date.slice(0, 7), q = M[m] = M[m] || [0, 0]; if (x.amount < 0 && !/^(INCOME|TRANSFER_IN)$/.test(cat(x))) q[1] += x.amount; /* a refund lowers spending */ else if (x.amount < 0) q[0] -= x.amount; else q[1] += x.amount;
    var inn = /^(INCOME|TRANSFER_IN)$/.test(cat(x)) && x.amount < 0, w = inn ? '+' : bkWord_(cat(x), c.detailed), H = F.his[m] = F.his[m] || {}; if (!inn) H[w] = (H[w] || 0) + x.amount;
    if (m === now || m === prev) { var an = who[x.account_id] || '', ai = F.tw.indexOf(an); if (ai < 0) ai = F.tw.push(an) - 1; F.tx.push([x.date, bkName_(x.merchant_name || x.name).slice(0, 34), bkR_(inn ? -x.amount : x.amount), w, ai]); }
    if ((m === now || m === prev) && !inn) { C[w] = C[w] || [0, 0]; C[w][m === now ? 0 : 1] += x.amount; }
    if (x.amount > 0 && m >= prev) F.large.push([x.date, bkName_(x.merchant_name || x.name), bkR_(x.amount)]); });
  F.mon = Object.keys(M).sort().slice(-6).map(function (m) { return [m, bkR_(Math.max(0, M[m][0])), bkR_(Math.max(0, M[m][1]))]; });
  F.spend = Object.keys(C).map(function (w) { return [w, bkR_(Math.max(0, C[w][0])), bkR_(Math.max(0, C[w][1]))]; }).filter(function (x) { return x[1] || x[2]; }).sort(function (a, b) { return b[1] - a[1] || b[2] - a[2]; }).slice(0, 20);
  F.part = Object.keys(M).sort()[0] || ''; Object.keys(F.his).sort().slice(0, -6).forEach(function (m) { delete F.his[m]; }); Object.keys(F.his).forEach(function (m) { Object.keys(F.his[m]).forEach(function (w) { var v = Math.round(F.his[m][w]); if (v > 0) F.his[m][w] = v; else delete F.his[m][w]; }); });
  F.tx.sort(function (a, b) { return Math.abs(b[2]) - Math.abs(a[2]); }); while (JSON.stringify(F.tx).length > 26000) F.tx = F.tx.slice(0, -10); // the smallest ones go first; the app says how many dollars are not listed
  F.large = F.large.sort(function (a, b) { return b[2] - a[2]; }).slice(0, 8); F.tax = Object.keys(taxes).filter(function (k) { return taxes[k] > 0; }).sort().map(function (k) { return k.split('|').concat(taxes[k]); }).slice(0, 40);
  F.acc = F.acc.slice(0, 40); F.due = F.due.slice(0, 20); F.bill = F.bill.sort(function (a, b) { return a.d < b.d ? -1 : 1; }).slice(0, 40);
  if (old && (errs.length || !okTx)) ['mon', 'spend', 'large', 'tx'].concat(errs.length ? ['tax', 'due', 'bill'] : []).forEach(function (k) { // one bank did not answer: a half picture would mislead, so these parts keep their last full figures and date
    var had = old[k] || []; if (!had.length) return; if (k === 'due' || k === 'bill') had = had.filter(function (x) { return x.d >= t && !F[k].some(function (z) { return z.n === x.n; }); }).concat(F[k]); F[k] = had; F.at[k] = old.at && old.at[k]; if (k === 'tx') { F.tw = old.tw; F.his = old.his; F.part = old.part; } });
  ['acc', 'due', 'mon', 'spend', 'bill', 'large', 'tax', 'tx'].forEach(function (k) { if (F[k].length && !F.at[k]) F.at[k] = t; });
  var sum = Math.round(F.acc.reduce(function (s, x) { return s + (x.k === 'card' || x.k === 'loan' ? -x.a : x.a); }, 0)); F.h = F.h.filter(function (x) { return x[0] !== t; }).concat([[t, sum]]).slice(-60);
  F.err = errs.join(' '); return F;
}
