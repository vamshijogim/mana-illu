/* Mana Illu add-on: the full reading of any day, with one exact call for each of seven parts of life, and a score.
   Vamshi 12/30: "exact prediction ... i will check day, week, year", "every single day for next 45 years", "earlier horoscope had more details... this is just too short".
   Every call is good, normal or trouble. The owner taps what really happened; the page counts how often the call was right next to what "normal, every day" would have scored.
   Rules of this file: the calls follow the verdict of the day and of the month, so no page can say the opposite. No birth detail is kept here. */
(function () {
  'use strict';
  var KEY = 'mana.fore.v1', M, C, E0;
  function E() { return M.el.apply(null, arguments); }
  function T() { return window.MANA_BIRTH && window.MANA_BIRTH._t; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(a) { return a[0] + '-' + pad(a[1]) + '-' + pad(a[2]); }

  // the seven areas in the order of the year page; h = houses, first one leads
  // g, n, a = what happens [a thing one can check in the evening, what to do]
  var A = [
    { l: 'Career', h: [10, 6], q: 'at work',
      g: [['A leader or client accepts or praises something you finished', 'Show the finished result in two lines, then stop talking'], ['A pending work item closes, or someone answers what you were waiting for', 'Send the reminder in the morning and close the item in writing'], ['A meeting goes your way and ends with a clear yes', 'Go in with one page and one question to decide']],
      n: [['No surprise at work: the plan of the day holds', 'Finish the two oldest items first'], ['Ordinary work, no big yes and no big no', 'Keep the notes and numbers in order'], ['The team needs you for small things, nothing urgent', 'Answer in one round, not all day']],
      a: [['Someone questions a number, a date or a status at work', 'Check the figure twice and answer with facts, not speed'], ['An urgent task or a delay lands on you', 'Move one other thing to tomorrow at once and say so'], ['A talk at work turns stiff, or a decision is put off', 'Let them finish, then send the facts in one email']],
      w: { g: ['A quiet weekend from work, and a good idea for the week', 'Write the idea down and close the laptop'], n: ['Nothing from work needs you today', 'Keep the phone away from work mail'], a: ['A work message or worry reaches into your free day', 'Answer in one line, and plan the rest for Monday'] } },
    { l: 'Money', h: [2, 11], q: 'with money',
      g: [['Money comes in, or a payment, refund or saving is confirmed', 'Put part of it aside the same day'], ['You pay less than planned, or find a cost you can drop', 'Cancel it today and note the amount'], ['A question about money gets a clear, good answer', 'Get the number in writing']],
      n: [['Only the usual spending', 'Look at the account once, then leave it'], ['No news about money', 'Pay what is due and nothing more'], ['Small, planned costs only', 'Keep the receipts together']],
      a: [['An unplanned cost or a higher bill turns up', 'Wait 24 hours before any large payment that can wait'], ['Someone asks you for money, or a payment is late', 'Say what you can do and by when; promise nothing else'], ['You spend more than you meant to', 'Set a limit before you go in or open the shop page']] },
    { l: 'Marriage and family', h: [7], q: 'with your partner and family',
      g: [['A warm, easy talk with your partner, or a plan you both like', 'Give it an hour without phones'], ['Your partner or a relative helps you or agrees with you', 'Say thank you in words'], ['The family does something together and it goes well', 'Let the others choose the place']],
      n: [['Normal family day, no quarrel and no big news', 'Eat one meal together'], ['Everyone is busy with their own things', 'Ask each person one question'], ['A practical talk about plans and chores', 'Keep it short and share the work']],
      a: [['A small disagreement with your partner over plans, time or money', 'Repeat their point first, then offer two choices'], ['Someone in the family is short with you, or feels left out', 'Do not answer the tone; ask what they need'], ['A family plan changes at the last minute', 'Have a second plan ready and let it go']] },
    { l: 'Children and study', h: [5], q: 'with the children',
      g: [['Good news from one of the children, or they come to you by themselves', 'Praise what they did, not the mark'], ['A child finishes or decides something that was open', 'Write the next step down together'], ['Your advice is asked for, and taken', 'Give one tip, not five']],
      n: [['School and study run as usual', 'Give one child half an hour'], ['No news from school', 'Look at the next date in the calendar'], ['The children keep to themselves', 'Offer a ride or a snack and just listen']],
      a: [['A worry about marks, a form or a deadline', 'Take one next step with a date and leave the rest'], ['A child is moody or does not want to talk', 'Try again later in the car or on a walk'], ['A study plan slips', 'Cut it in half and finish that half']] },
    { l: 'Home and property', h: [4], q: 'at home',
      g: [['A house job gets done, or the home feels calm and in order', 'Finish one more small thing while it goes well'], ['Good news or a good find about the home, the car or a purchase for it', 'Compare the facts once and note them'], ['A restful evening at home', 'Leave the evening free']],
      n: [['Nothing breaks, nothing new at home', 'Do the ten minutes of tidying you put off'], ['Usual house work', 'Pair it with music or a call'], ['The home runs by itself', 'Check one date: filter, registration or insurance']],
      a: [['Something at home or in the car needs repair or attention', 'Fix the smallest cause first; get two prices for the rest'], ['The mood at home is heavy for an hour or two', 'Open a window, put work away, speak little'], ['A delivery, a service visit or a house plan goes wrong', 'Take a photo, write the time down, ask for a new date']] },
    { l: 'Health', h: [1, 6], q: 'in your body and mood',
      g: [['Energy is high and training or walking feels easy', 'Use it for the harder workout you planned'], ['You wake up fresh and the mind is clear', 'Do the hardest thinking first'], ['A good habit holds all day', 'Write it down; the row is what counts']],
      n: [['Normal energy, no complaint', 'Keep the usual workout'], ['Average sleep, average mood', 'Go to bed half an hour earlier'], ['The body is fine, the day is full', 'Stand up once every hour']],
      a: [['Tired in the afternoon, or a short night behind you', 'Choose a walk or yoga, and sleep early'], ['A small ache or stiffness reminds you to go slower', 'Go lighter today; if it stays or is strong, call the doctor'], ['The mind is restless or you take a remark personally', 'Ten slow breaths, and answer tomorrow']] },
    { l: 'Papers and travel', h: [9, 3, 12], q: 'with papers, messages and trips',
      g: [['A form, reply or document you wait for moves forward', 'File it at once under its date'], ['A message or call brings a clear, friendly answer', 'Confirm it in one line'], ['A trip or errand goes smoothly and on time', 'Add the errand you kept putting off']],
      n: [['No news on papers', 'Check the list of open dates once'], ['Usual messages, usual roads', 'Clear the inbox in one go'], ['Short errands only', 'Do them in one round']],
      a: [['A message is read the wrong way, or gets no answer', 'Pick up the phone in place of a third message'], ['A form asks for one more thing, or a date moves', 'Send what is missing the same day and keep a copy'], ['A delay on the road or with a booking', 'Leave 20 minutes earlier']] }];
  var CW = { g: 'Good', n: 'Normal', a: 'Trouble' };
  var PN = { Su: 'Surya', Mo: 'Chandra', Ma: 'Kuja', Me: 'Budha', Ju: 'Guru', Ve: 'Shukra', Sa: 'Shani', Ra: 'Rahu', Ke: 'Ketu' }, SEQ = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }

  // ---- the calls of one day ----
  function calls(c, a) {
    var t = T(); if (!t) return null; var X = t.chart(c.who, c.JY); if (!X || !c.who.me) return null;
    var R = c.read(a, c.who, c.pl); if (!R.birth || !R.birth.D) return null;
    var G = R.A, P = R.P, mid = (P.rise + P.set) / 2, D = R.birth.D, sk = window.MANA_BIRTH.sky(c.who, c.JY, mid) || [], S = Math.round(Date.UTC(a[0], a[1] - 1, a[2]) / 864e5), we = P.w === 0 || P.w === 6, bad = [P.rahu, P.yama, P.guli].concat(P.dur, P.varj);
    var free = function (w) { return !bad.some(function (b) { return b[0] < w[1] && b[1] > w[0]; }); }, H = c.JY.horas(P), day0 = P.rise, late = P.set + 2.5 / 24;
    var hour = function (L, clear) { for (var i = 0; i < L.length; i++) for (var j = 0; j < H.length; j++) { var h = H[j]; if (h.p === L[i] && h.a >= day0 - 1e-6 && h.b <= late && (!clear || free([h.a, h.b]))) return { p: h.p, t: [h.a, h.b] }; } return null; };
    var out = A.map(function (r, i) {
      var F = [], add = function (v, w) { if (v) F.push([v, w]); }, on = r.h.indexOf(G.hl) >= 0, opp = (r.h[0] + 5) % 12 + 1 === G.hl, st = t.state(X, i, a[0], a[1] - 1);
      if (on) add(G.b >= 5 ? 1.2 : G.b <= 3 ? -1.2 : .3, 'the Moon is in your ' + ord(G.hl) + ' house with ' + G.b + ' of 8 points');
      else if (opp) add(G.b >= 5 ? .6 : G.b <= 3 ? -.6 : 0, 'the Moon looks at your ' + ord(r.h[0]) + ' house from the opposite side with ' + G.b + ' of 8 points');
      var rel = (G.hl - r.h[0] + 12) % 12 + 1; if (!on && !opp) add([0, 0, 0, .5, -.4, 0, .5, 0, -.8, .2, .5, .8, -.7][rel], 'the Moon stands ' + (rel === 12 ? 'just before' : ord(rel) + ' from') + ' your ' + ord(r.h[0]) + ' house, ' + ([4, 8, 12].indexOf(rel) >= 0 ? 'a hard place' : 'a helpful place')); // the Moon counted from the house itself, as the old books count it from the birth Moon
      if (G.hl === 8 && (i === 5 || i === 1)) add(-.6, 'the Moon is in your 8th house');
      sk.forEach(function (x) { if (x.h === r.h[0] && x.g !== 'n') add(x.g === 'g' ? .5 : -.5, PN[x.p] + ' passes your ' + ord(x.h) + ' house and is ' + (x.g === 'g' ? 'strong' : 'weak') + ' there'); });
      add(st === 'g' ? .4 : st === 'a' ? -.4 : 0, 'this month ' + (st === 'g' ? 'is good for this part of life' : 'asks for care here'));
      [[D.p, .4, 'short period'], [D.s, .2, 'long period']].forEach(function (d) { if (d[1] === .2 && D.s === D.p) return; var v = X.N[d[0]]; if (t.areas(X, d[0]).some(function (h) { return r.h.indexOf(h) >= 0; }) && Math.abs(v) >= 1) add(v > 0 ? d[1] : -d[1], 'your ' + d[2] + ' of ' + PN[d[0]] + (v > 0 ? ' helps' : ' presses') + ' this house'); });
      add([0, 0, .3, -.3, .3, -.3, .3, -.3, .3, .3][G.t], 'today\u2019s star is ' + c.JB[G.t].n + ' for you');
      var dl = SEQ[P.w]; if (t.areas(X, dl).indexOf(r.h[0]) >= 0 && Math.abs(X.N[dl]) >= 1) add(X.N[dl] > 0 ? .4 : -.4, 'it is ' + PN[dl] + '\u2019s weekday, and ' + PN[dl] + ' rules or holds this house');
      if (G.g !== 'n') add(G.g === 'g' ? .3 : -.4, 'the whole day is ' + (G.g === 'g' ? 'good' : 'careful'));
      var v = F.reduce(function (s, x) { return s + x[0]; }, 0), k = v >= .9 ? 'g' : v <= -.9 ? 'a' : 'n';
      if (k === 'g' && (G.g === 'a' || st === 'a')) k = 'n'; if (k === 'a' && (G.g === 'g' || st === 'g')) k = 'n'; // the verdict of the day and of the month lead
      var lord = SEQ.filter(function (p) { return X.own[p].indexOf(r.h[0]) >= 0; })[0], W = i === 0 && we ? [r.w[k]] : r[k], w = W[(S + i * 2 + G.hl) % W.length];
      var good = SEQ.slice().sort(function (p, q) { return X.N[q] - X.N[p]; }), tm = k === 'g' ? hour([lord].concat(good.slice(0, 3)), true) : k === 'a' ? hour([0, 1, 2].map(function (j) { return good[good.length - 1 - (i + j) % 3]; }), false) : null;
      F.sort(function (x, y) { return Math.abs(y[0]) - Math.abs(x[0]); }); var up = F.filter(function (x) { return x[0] > 0; }), dn = F.filter(function (x) { return x[0] < 0; });
      F = k === 'g' ? up.slice(0, 2) : k === 'a' ? dn.slice(0, 2) : [up[0], dn[0]].filter(Boolean); var mix = k === 'n' && F.length === 2; // a normal call shows what helps and what holds back
      return { i: i, k: k, v: v, s: w[0], d: w[1], t: tm && tm.t, tp: tm && tm.p, y: F.length ? F.map(function (x) { return x[1]; }).join(mix ? ', but ' : '; ') : 'nothing strong touches this house today' }; });
    out.R = R; out.a = a; return out; }

  // ---- what really happened: kept on this device and in the family's own save, the newest mark of a day wins ----
  function clean(o) { o = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; var d = {}, k; if (o.d && typeof o.d === 'object') for (k in o.d) if (/^\d{4}-\d\d-\d\d$/.test(k) && o.d[k] && /^[gna]{7}$/.test(o.d[k].c) && /^[gna-]{7}$/.test(o.d[k].r)) d[k] = o.d[k]; return { d: d, o: o.o && typeof o.o === 'object' && o.o.n > 0 ? o.o : null }; }
  function local() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return clean(); } }
  function merge(x, y) { x = clean(x); y = clean(y); var k; for (k in y.d) if (!x.d[k] || (y.d[k].t || 0) > (x.d[k].t || 0)) x.d[k] = y.d[k]; if (y.o && (!x.o || y.o.n > x.o.n)) x.o = y.o; if (x.o) for (k in x.d) if (k <= x.o.till) delete x.d[k]; return x; }
  function get() { return merge(local(), M.S.edits && M.S.edits.fore); }
  function tally(z, e) { for (var i = 0; i < 7; i++) if (e.r[i] !== '-') { z.n++; if (e.r[i] === e.c[i]) z.ok++; if (e.r[i] === 'n') z.base++; if (e.r[i] === e.c[i] && e.r[i] !== 'n') z.b++; if (e.r[i] === 'n' && e.c[i] !== 'n') z.w++; } return z; }
  function fold(S) { // marks older than about a year are kept as totals, so the save stays small for 45 years
    var K = Object.keys(S.d).sort(); if (K.length <= 400) return S; var z = S.o || { n: 0, ok: 0, base: 0, b: 0, w: 0, till: '' }; K.slice(0, K.length - 366).forEach(function (k) { tally(z, S.d[k]); z.till = k; delete S.d[k]; }); S.o = z; return S; }
  function put(S) { S = fold(S); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { return false; } if (M.S.edits) { M.S.edits.fore = S; if (M.S.edits !== E0 || !M.cloud) M.save(); } return true; }
  function score(S) { var z = S.o ? { n: S.o.n, ok: S.o.ok, base: S.o.base, b: S.o.b, w: S.o.w } : { n: 0, ok: 0, base: 0, b: 0, w: 0 }; Object.keys(S.d).forEach(function (k) { tally(z, S.d[k]); }); return z; }
  function sealed(k) { try { return (JSON.parse(localStorage.getItem(KEY + '.seal')) || {})[k]; } catch (e) { return null; } }
  function seal(k, s) { try { var o = JSON.parse(localStorage.getItem(KEY + '.seal')) || {}; if (o[k]) return; o[k] = s; var L = Object.keys(o).sort(); while (L.length > 200) delete o[L.shift()]; localStorage.setItem(KEY + '.seal', JSON.stringify(o)); } catch (e) {} }

  // ---- the pages ----
  function pill(k) { return C.pill(k, CW[k]); }
  function scoreLine() {
    var z = score(get()), pc = function (n) { return Math.round(n / z.n * 100) + '%'; };
    if (!z.n) return E('p', 'mu fo-sc', 'No marks yet. In the evening tap what really happened, and the score starts.');
    var q = z.b + z.w, d = z.b - z.w, sure = q >= 10 && d * d / q > 3.84;
    return E('p', 'fo-sc', E('b', '', 'Score: ' + z.ok + ' of ' + z.n + ' right (' + pc(z.ok) + '). '), 'Saying \u201cnormal\u201d every time: ' + z.base + ' of ' + z.n + ' (' + pc(z.base) + '). ' + (z.n < 70 ? 'Too few marks to judge: about ten full days are needed.' : sure ? d > 0 ? 'So far better than plain guessing.' : 'So far worse than plain guessing.' : 'So far no real difference from plain guessing.')); }
  function dayView(c) {
    var L = calls(c, c.a); if (!L) return null; var R = L.R, k = iso(c.a), off = c.JV.off, str = L.map(function (x) { return x.k; }).join(''), S = get(), e = S.d[k], sl = sealed(k); if (off >= 0) seal(k, str); var fixed = (e && e.c) || (off <= 0 && /^[gna]{7}$/.test(sl || '') ? sl : str);
    var box = E('section', 'fo'), D = new Date(c.a[0], c.a[1] - 1, c.a[2]), nm = D.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), sc = E('div', 'fo-s', scoreLine());
    if (M.S.edits && (M.S.edits !== E0 || !M.cloud) && (Object.keys(S.d).length || S.o) && JSON.stringify(clean(M.S.edits.fore)) !== JSON.stringify(S)) put(S); // marks made before the family's data had loaded
    var cnt = { g: 0, n: 0, a: 0 }; L.forEach(function (x) { cnt[x.k]++; }); var names = function (q) { return L.filter(function (x) { return x.k === q; }).map(function (x) { return A[x.i].l.toLowerCase(); }).join(', '); };
    box.append(E('h2', '', 'The full reading'), E('div', 'card pad fo-h', E('p', '', E('b', '', nm + '. '), (cnt.g ? 'Good: ' + names('g') + '. ' : '') + (cnt.a ? 'Trouble: ' + names('a') + '. ' : '') + (cnt.n === 7 ? 'All seven parts run as usual.' : 'The rest runs as usual.')), R.birth.per ? E('p', '', R.birth.per + '.') : null, E('p', 'mu', 'Prayer: ' + R.W.d + '. Colour: ' + R.W.c + '. ' + (off > 0 ? 'Come back that evening and mark what happened.' : 'Each line is one call. Mark what really happened.')), sc, goTo(c)));
    box.append(E('div', 'fo-g', L.map(function (x) {
      var r = A[x.i], card = E('article', 'card pad fo-c ' + x.k), res = E('p', 'fo-r', ''), mark = function (v, first) { var ok = v === fixed[x.i]; res.className = 'fo-r ' + (ok ? 'y' : 'n'); res.textContent = (ok ? '\u2713 Right. ' : '\u2715 Wrong. ') + 'The call was \u201c' + CW[fixed[x.i]].toLowerCase() + '\u201d, it was \u201c' + CW[v].toLowerCase() + '\u201d.' + (first === false ? ' Not saved on this device.' : ''); };
      card.append(E('div', 'aghd', E('h3', '', r.l), pill(x.k)), E('p', 'fo-t', x.s + '.'), E('p', '', E('b', '', x.t ? (x.k === 'a' ? 'Most likely: ' : R.hold ? 'Calm hour: ' : 'Best hour: ') : 'When: '), x.t ? c.rng(x.t, c.pl) + (off === 0 && x.t[1] < window.MANA_HORO.now() ? ', over now' : '') : 'no special hour'), E('p', '', E('b', '', x.k === 'a' ? 'How to handle it: ' : 'Do: '), x.d + '.'), E('p', 'mu', E('b', '', 'Why: '), x.y + '.'));
      if (off <= 0) { var bs = ['g', 'n', 'a'].map(function (v) { var b = E('button', 'chip', CW[v]); b.type = 'button'; b.setAttribute('aria-label', r.l + ', what happened: ' + CW[v]); b.setAttribute('aria-pressed', String(!!e && e.r[x.i] === v)); return M.on(b, function () {
          var Q = get(), o = Q.d[k] || { c: fixed, r: '-------' }, was = o.r[x.i] === v; o = { c: o.c, r: o.r.slice(0, x.i) + (was ? '-' : v) + o.r.slice(x.i + 1), t: Date.now() }; Q.d[k] = o; var ok = put(Q); bs.forEach(function (q, j) { q.setAttribute('aria-pressed', String(!was && 'gna'[j] === v)); }); if (was) { res.className = 'fo-r'; res.textContent = 'Mark removed.'; } else mark(v, ok); sc.replaceChildren(scoreLine()); }); });
        card.append(E('div', 'fo-w', E('span', '', 'What happened?'), bs), res); if (e && e.r[x.i] !== '-') mark(e.r[x.i]); }
      return card; })));
    box.append(E('p', 'mu fo-n', 'The sky and the periods are worked out exactly for this day. That they lead to these events is tradition, not proof: your marks show how often it fits. Visa, health and money decisions never wait for a call.'));
    return box; }
  function goTo(c) { // any day up to 2071
    var i = E('input', ''), st = E('span', 'fo-st', ''); i.type = 'date'; i.min = '2026-01-01'; i.max = '2071-12-31'; i.value = iso(c.a); i.setAttribute('aria-label', 'Any day until 2071'); st.setAttribute('role', 'status');
    var b = E('button', 'btn s', 'Show this day'); b.type = 'button'; return E('div', 'fo-d', i, M.on(b, function () { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(i.value || ''); if (!m || i.value < i.min || i.value > i.max) { st.textContent = 'Choose a day between 2026 and 2071.'; return; } var t = c.date(0, c.pl), n = Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - Date.UTC(t[0], t[1] - 1, t[2])) / 864e5); if (n === c.JV.off) { st.textContent = 'This day is open now.'; return; } openDay(n); }), st); }
  function openDay(n) { window.MANA_HORO.span('day'); C.JV.off = n; M.draw(); var x = document.querySelector('.fo'); if (x) x.scrollIntoView({ block: 'start' }); }
  function offOf(c, a) { var t = c.date(0, c.pl); return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(t[0], t[1] - 1, t[2])) / 864e5); }
  function table(c, days, title) { // one row a day, one mark a part; a tap opens the full reading
    var SH = ['Work', 'Money', 'Family', 'Kids', 'Home', 'Health', 'Papers'], g = E('div', 'fo-tb card'); g.append(E('div', 'fo-tr hd', E('span', '', ''), SH.map(function (s) { return E('span', '', s); })));
    days.forEach(function (a) { var L = calls(c, a); if (!L) return; var D = new Date(a[0], a[1] - 1, a[2]), b = E('button', 'fo-tr', E('b', '', D.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })), L.map(function (x) { return E('i', x.k, x.k === 'g' ? '+' : x.k === 'a' ? '!' : '\u00b7'); })); b.type = 'button'; b.setAttribute('aria-label', D.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ': ' + L.map(function (x) { return A[x.i].l + ' ' + CW[x.k].toLowerCase(); }).join(', ')); g.append(M.on(b, function () { openDay(offOf(c, a)); })); });
    return E('section', 'fo', E('h2', '', title), E('p', 'mu', '+ good, \u00b7 normal, ! trouble. Tap a day for the full reading.'), g); }
  function weekView(c) { return table(c, [0, 1, 2, 3, 4, 5, 6].map(function (i) { return c.date(i, c.pl); }), 'The calls of this week'); }
  function monthDays(y, m) { var n = new Date(y, m + 1, 0).getDate(), L = []; for (var d = 1; d <= n; d++) L.push([y, m + 1, d]); return L; }
  function lead(c) { var a = c.date(0, c.pl), t = document.querySelector('.jyv h2'), off = c.JV.mon || 0; return [a, t, off]; }
  function yearView(c) { // the clearest day of every month in each direction, with its call
    var y = c.JV.year, box = E('section', 'fo', E('h2', '', 'The strongest calls of ' + y), E('p', 'mu', 'For each month the clearest good and the clearest hard call, with its day. Tap one for the full reading.')), g = E('div', 'fo-y');
    for (var m = 0; m < 12; m++) { var hi = null, lo = null; monthDays(y, m).forEach(function (a) { (calls(c, a) || []).forEach(function (x) { if (x.k === 'g' && (!hi || x.v > hi.v)) hi = { v: x.v, x: x, a: a }; if (x.k === 'a' && (!lo || x.v < lo.v)) lo = { v: x.v, x: x, a: a }; }); });
      g.append(E('div', 'card pad', E('h3', '', new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long' })), [hi, lo].filter(Boolean).map(function (z) { var b = E('button', 'fo-l ' + z.x.k, E('b', '', z.a[2] + ' ' + new Date(y, m, z.a[2]).toLocaleDateString('en-US', { weekday: 'short' }) + ', ' + A[z.x.i].l), E('span', '', z.x.s + '.')); b.type = 'button'; return M.on(b, function () { openDay(offOf(c, z.a)); }); }))); }
    box.append(g); return box; }
  function view(c, span, month) { C = c; if (!T() || !c.who.me) return null; try { return span === 'day' ? dayView(c) : span === 'week' ? weekView(c) : span === 'month' ? table(c, monthDays(month[0], month[1] - 1), 'The calls of this month') : yearView(c); } catch (e) { console.log('Mana birth forecast', e); return null; } }

  var CSS = '.fo{margin-top:26px}.fo h2{margin:0 0 10px}.fo-h p{margin:0 0 8px;line-height:1.45}.fo-g{display:grid;gap:12px;margin-top:12px}@media(min-width:700px){.fo-g{grid-template-columns:1fr 1fr}}@media(min-width:700px){.fo-g>:last-child{grid-column:1/-1}}@media(min-width:1200px){.fo-g{grid-template-columns:repeat(3,minmax(0,1fr))}}.fo-c{border-left:4px solid var(--ln);margin:0}.fo-c.g{border-color:#15803d}.fo-c.a{border-color:#b91c1c}.fo-c h3{margin:0;font-size:17px}.fo-c p{margin:8px 0 0;line-height:1.45;font-size:15px}.fo-c .fo-t{font-size:17px;font-weight:600}.fo-w{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid var(--ln);margin-top:12px;padding-top:10px}.fo-w span{flex:1 0 100%;font-size:14px;color:var(--mu)}.fo-w .chip{min-height:44px;flex:1;max-width:220px;justify-content:center;text-align:center}.fo-w .chip[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:var(--card,#fff)}.fo-r{font-weight:600}.fo-r:empty{display:none}.fo-r.y{color:var(--g,#15803d)}.fo-r.n{color:var(--r,#b91c1c)}' +
    '.fo-d{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.fo-d input{font:inherit;font-size:16px;min-height:44px;border:1px solid var(--ln);border-radius:12px;padding:0 12px;background:var(--soft);color:inherit;flex:0 1 190px;min-width:0}.fo-d .btn{min-height:44px}.fo-st{font-size:14px;color:var(--mu)}.fo-tb{padding:6px 10px}.fo-tr{display:grid;grid-template-columns:58px repeat(7,minmax(0,1fr));gap:4px;align-items:center;width:100%;font:inherit;color:inherit;background:none;border:0;border-top:1px solid var(--ln);min-height:44px;padding:4px 0;text-align:left}button.fo-tr{cursor:pointer}.fo-tr.hd{border-top:0;font-size:12px;color:var(--mu);min-height:30px}.fo-tr.hd span{text-align:center;white-space:nowrap}.fo-tr b{white-space:nowrap;font-size:15px}@media(max-width:599px){.fo-tr.hd{font-size:10.5px;letter-spacing:-.2px}.fo-tr{gap:3px}.fo-tb{padding:4px 8px}}.fo-tr i{font-style:normal;font-weight:700;text-align:center;border-radius:8px;min-height:30px;line-height:30px;background:var(--soft)}.fo-tr i.g{background:#dcfce7;color:#14532d}.fo-tr i.a{background:#fee2e2;color:#7f1d1d}' +
    '.fo-y{display:grid;gap:12px}@media(min-width:700px){.fo-y{grid-template-columns:1fr 1fr}}@media(min-width:1200px){.fo-y{grid-template-columns:repeat(3,minmax(0,1fr))}}.fo-y .card{margin:0}.fo-y h3{margin:0 0 4px}.fo-l{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:none;border:0;border-left:4px solid var(--ln);padding:8px 0 8px 12px;margin-top:8px;min-height:44px;cursor:pointer;line-height:1.4}.fo-l.g{border-color:#15803d}.fo-l.a{border-color:#b91c1c}.fo-l b,.fo-l span{display:block}.fo-n{margin-top:12px}';
  window.MANA_FORE = { view: view, _t: { calls: calls, merge: merge, score: score, fold: fold, clean: clean, A: A } };
  function init(m) { M = m; E0 = M.S.edits; var s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'horo-fore', ver: 'horo-fore-1.0 (2026-12-30)', init: init });
})();
