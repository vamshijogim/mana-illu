/* Mana Illu: Money, Advice. 2026-12-26. Vamshi: "act like a financial advisor on where I can stop, where I can improve, where to spend".
   Plain arithmetic on his own bank figures, on his own device. No AI, nothing is sent anywhere, no family figure in this file.
   make({f: bank figures, acc: accounts, bills, plan, t: today}) gives {ready, facts, first[], cut[], next[], good[]}; every item is {t, w, d, y}: title, why, what to do, dollars a year. */
(function () {
  var FLEX = /^(Food and drink|Shopping|Entertainment|Travel|Personal care|Services)$/, HOW = {
    'Food and drink': 'Pick two home-cooked evenings that are takeout today. The Food tab has the week ready, and Deals has the cheapest store.',
    'Shopping': 'Put it in the cart and wait 48 hours. Buy only what you still want, and check Deals for a coupon first.',
    'Entertainment': 'Keep the one service used most and pause the others for a month.',
    'Travel': 'Set the amount before you look at flights or hotels.',
    'Personal care': 'Space the visits out by one more week.',
    'Services': 'Ask each one for a lower price or cancel what was not used in the last month.' };
  function r0(n) { return Math.round(n); }
  function usd(n) { return (n < 0 ? '-$' : '$') + Math.abs(r0(n)).toLocaleString('en-US'); }
  function sum(L, k) { return L.reduce(function (s, x) { return s + (+x[k] || 0); }, 0); }
  function days(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
  function make(o) {
    var f = o.f || {}, t = o.t, now = t.slice(0, 7), acc = o.acc || [], bills = o.bills || [], P = o.plan, R = { ready: false, facts: {}, first: [], cut: [], next: [], good: [] };
    var of = function (k) { return sum(acc.filter(function (x) { return x.k === k; }), 'a'); }, cash = of('cash'), cards = of('card'), inv = of('invest');
    var M = (f.mon || []).filter(function (x) { return x[0] < now && x[2] > 0; }), full = M.slice(1).slice(-3), pv = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 2, 1)).toISOString().slice(0, 7), whole = full.some(function (x) { return x[0] === pv; }); // whole months only: the oldest one may be cut off, or still loading
    var in1 = sum(full, 1) / (full.length || 1), out = sum(full, 2) / (full.length || 1), left = in1 - out, F = R.facts; F.months = full.length; F.in = in1; F.out = out; F.left = left; F.cash = cash; F.cards = cards; F.plan = P ? P.s : null;
    // 1. first: nothing late, nothing short
    var late = bills.filter(function (x) { return x.late || x.d < t; }), soon = bills.filter(function (x) { return x.c !== 'Rs ' && x.d >= t && days(t, x.d) <= 14; }), due = sum(soon, 'a');
    late.forEach(function (x) { R.first.push({ t: 'Pay ' + x.n + ' today', w: 'The date has passed. A late payment costs a fee and can hurt your credit score.', d: 'Pay in the bank or company app, then turn on autopay for at least the minimum.' }); });
    if (cash && due > cash) R.first.push({ t: 'Move ' + usd(due - cash + 100) + ' into checking', w: 'Bills in the next 14 days are ' + usd(due) + ' and your cash is ' + usd(cash) + '.', d: 'Do it at least 3 working days before the first bill.' });
    var stm = (f.due || []).filter(function (x) { return x.a > 0 && x.d >= t; }), owe = sum(stm, 'a'), hi = stm.filter(function (x) { return x.r >= 10; }).sort(function (a, b) { return b.r - a.r; });
    if (owe > 0) { if (owe <= cash) R.first.push({ t: 'Pay every card in full: ' + usd(owe), w: 'You have the cash. ' + (hi[0] ? hi[0].n + ' charges ' + hi[0].r + '% a year on what stays unpaid, more than savings can earn.' : 'What stays unpaid is charged interest, more than savings can earn.'), d: 'Set each card to autopay the full statement balance.' });
      else R.first.push({ t: 'Pay the card with the highest rate first' + (hi[0] ? ': ' + hi[0].n : ''), w: 'The statements add up to ' + usd(owe) + ' and your cash is ' + usd(cash) + '.', d: 'Pay the minimum on all, then everything extra on that one. No new investing until it is gone.', y: hi[0] ? hi[0].a * hi[0].r / 100 : 0 }); }
    if (full.length && left < 0) R.first.push({ t: 'You spend ' + usd(-left) + ' a month more than comes in', w: 'Average of the last ' + (full.length === 1 ? 'whole month' : full.length + ' whole months') + ': in ' + usd(in1) + ', out ' + usd(out) + '. A big one-time buy or money sent to an account that is not linked can cause this.', d: 'Look at Spending, Largest purchases first. If nothing there was one-time, start with the biggest line below.' });
    // 2. where to stop or cut
    var dm = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7), 0)).getUTCDate(), dn = +t.slice(8), early = dn < 10;
    if (whole) (f.spend || []).forEach(function (x) { var c = x[0], a = +x[1] || 0, b = +x[2] || 0; if (c === 'Bank fees') { if (a + b >= 1) R.cut.push({ t: 'Bank fees: ' + usd(a + b) + ' in two months', w: 'This buys nothing.', d: 'Call the bank and ask them to give the fee back. Many do it once a year. Then ask which account has no fee.', y: (a + b) * 6 }); return; }
      if (!FLEX.test(c)) return; var pace = early ? a : a / dn * dm, up = b > 0 && pace - b >= 25, down = !early && b >= 80 && pace < b * 0.8, base = up ? b : Math.max(a, b), save = base * 0.15; if (down || base < 80 && !(up && pace - b >= 80)) return; // one busy month is never counted as a yearly saving
      R.cut.push(up ? { t: c + ': ' + usd(pace - b) + ' more than last month', w: usd(a) + ' so far this month' + (early ? '' : ', on the way to ' + usd(pace)) + '. All of last month was ' + usd(b) + '.', d: HOW[c] + (save >= 10 ? ' 15% less than last month saves ' + usd(save) + ' a month.' : ''), y: save * 12, up: 1 } : { t: c + ': 15% less saves ' + usd(save) + ' a month', w: 'About ' + usd(base) + ' a month now.', d: HOW[c], y: save * 12 }); });
    var sub = (f.bill || []).filter(function (x) { return x.a > 0 && x.a <= 80; }), per = { m: 12, q: 4, y: 1 }, sy = sub.reduce(function (s, x) { return s + x.a * (per[x.p] || 12); }, 0);
    if (sub.length > 1) R.cut.push({ t: sub.length + ' small repeating payments: ' + usd(sy) + ' a year', w: sub.slice().sort(function (a, b) { return b.a * per[b.p] - a.a * per[a.p]; }).slice(0, 8).map(function (x) { return x.n + ' ' + usd(x.a); }).join(', ') + '.', d: 'Ask one question for each: did anyone use it in the last 30 days? If not, cancel it today.', y: 0, list: 1 });
    R.cut.sort(function (a, b) { return (b.y || 0) - (a.y || 0); }); R.cut = R.cut.slice(0, 6); F.save = sum(R.cut, 'y');
    // 3. where the next dollar goes
    var need = out || (P ? P.t - P.s : 0), mths = need ? cash / need : 0; F.need = need; F.mths = mths;
    if (need) { if (mths < 3) R.next.push({ t: 'Safety money: build ' + usd(need * 3), w: 'Your cash covers ' + (mths < 0.1 ? 'only a few days' : (r0(mths * 10) / 10) + (r0(mths * 10) === 10 ? ' month' : ' months')) + ' of spending.' + (inv > 0 ? ' Investments of ' + usd(inv) + ' can help in an emergency, but shares may be down on the day you need them.' : ''), d: 'Keep it in a savings account or a government money fund, not in shares. 3 months first, then 6, the safer level for a home with one income.' });
      else if (mths < 6) R.next.push({ t: 'Safety money: 3 months done, go on to ' + usd(need * 6), w: 'Your cash covers ' + (r0(mths * 10) / 10) + ' months of spending.', d: 'Six months is the safer level for a home with one income.' });
      else R.good.push({ t: 'Safety money is there', w: 'Your cash covers ' + (r0(mths * 10) / 10) + ' months of spending.' + (mths > 9 ? ' More than 9 months can move to goals with a date.' : '') }); }
    if (P && P.L && P.L.length && full.length) { var rest = Math.max(0, left), rows = [], short = 0; P.L.forEach(function (x) { var g = Math.min(rest, x[1]); rest -= g; short += x[1] - g; rows.push(x[0] + ' ' + usd(g) + (g < x[1] ? ' of ' + usd(x[1]) : '')); });
      R.next.push(short < 1 ? { t: 'Your savings plan fits real life', w: 'You have ' + usd(left) + ' left in an average month and the plan needs ' + usd(P.s) + '.', d: rows.join(', ') + (rest >= 25 ? '. Still free: ' + usd(rest) + '. Add it to safety money first.' : '.') } : { t: 'The plan needs ' + usd(short) + ' a month more than you have left', w: 'The plan saves ' + usd(P.s) + ', real life leaves ' + usd(left) + '. Money already moved to an account that is not linked counts as spent here.', d: 'With what is left, in the order of your own plan: ' + rows.join(', ') + '. The cuts above are worth ' + usd(F.save / 12) + ' a month.' }); }
    R.next.push({ t: 'Do not cut these', w: 'They pay back more than they cost.', d: 'Your 401(k) at least up to the full company match, health and life insurance, and the card autopay.' });
    // 4. what goes well
    if (full.length && left > 0) R.good.push({ t: 'You keep ' + usd(left) + ' a month', w: r0(100 * left / in1) + '% of what comes in, on average.' }); if (!late.length && (f.due || []).length) R.good.push({ t: 'No card is late', w: 'That is the biggest part of a credit score.' });
    if (whole) (f.spend || []).forEach(function (x) { if (FLEX.test(x[0]) && x[2] >= 80 && dn >= 20 && x[1] / dn * dm < x[2] * 0.8) R.good.push({ t: x[0] + ' is going down', w: usd(x[1]) + ' so far, last month ' + usd(x[2]) + '.' }); });
    R.ready = whole && (f.spend || []).length > 0; return R; }
  window.MANA_ADVICE = { make: make, ver: 'advice-1.0 (2026-12-26)' };
})();
