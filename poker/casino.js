/* Poker Coach: the casino table (Vamshi 12/27: "it is not what I saw in the winstar or choctaw poker tables... they play totally different").
   Nine seats, small stakes, players who call a lot and raise big. What to notice, what to do, and the house rules.
   Room facts (stakes, buy-in, fee, straddle) are from public listings read 12/27/2026 and can change: ask at the desk. The rest is general coaching, not a promise to win. Runs on this device only. */
window.PCAS = function (x) {
  'use strict';
  var PE = x.PE, PC = x.PC, main = x.main, esc = x.esc;
  var ROOM = { win: { n: 'WinStar, Thackerville', sb: 1, bb: 3, buy: 300, cap: 6, st: 1, f: 'Listed as nine seats, $1/$3, buy-in $100 to $300, fee 10% of the pot up to $6.' }, choc: { n: 'Choctaw, Durant', sb: 1, bb: 2, buy: 300, cap: 5, st: 0, f: 'Listed as $1/$2, buy-in $100 to $500. $1/$3 runs only sometimes. Fee 10% of the pot up to $5.' } };
  var P = {
    lcall: { name: 'Dee', tag: 'Calls everything', base: 'station', vpip: 56, pfr: 4, aggr: .14, bluff: .01, sticky: 1.5, c: '#c0307a', see: 'Calls before the flop, calls after it, almost never raises.', read: 'Never bluff Dee. Bet your good hands big, because Dee pays. If Dee raises, fold one pair.' },
    lwait: { name: 'Walt', tag: 'Waits for aces', base: 'rock', vpip: 15, pfr: 4, aggr: .4, bluff: .01, sticky: .95, c: '#0a66d6', see: 'Folds for an hour, then suddenly raises.', read: 'When Walt raises, fold everything except your very best cards. Take his small pots when he checks.' },
    lact: { name: 'Rick', tag: 'Wants action', base: 'maniac', vpip: 58, pfr: 24, aggr: .72, bluff: .24, sticky: 1.1, c: '#b3261e', see: 'Doubles the bet before looking at the cards, raises to $25 with anything.', read: 'Sit on his left if you can. Wait for a good pair, then let Rick bet for you and just call.' },
    lchase: { name: 'Tina', tag: 'Chases every draw', base: 'station', vpip: 46, pfr: 7, aggr: .2, bluff: .04, sticky: 1.6, c: '#0b7a8a', see: 'Pays any price with two of the same suit. Bets big the moment the third one lands.', read: 'Make Tina pay a lot on the flop and turn. When the suit comes and Tina bets, fold.' },
    lvac: { name: 'Bo', tag: 'On vacation', base: 'rookie', vpip: 52, pfr: 9, aggr: .3, bluff: .08, sticky: 1.35, c: '#b85a00', see: 'Chats, drinks, plays any two cards that look nice.', read: 'Be friendly and bet your good hands. Bo folds nothing, so no tricks.' },
    lreg: { name: 'Sam', tag: 'Plays here every week', base: 'pro', vpip: 22, pfr: 17, aggr: .6, bluff: .12, sticky: 1, c: '#55555e', see: 'Quiet, neat chips, few hands, always raises instead of calling.', read: 'Stay away from big pots with Sam. Your money comes from the other seats.' } };
  Object.keys(P).forEach(function (k) { PC.STYLES[k] = P[k]; });
  var LINE = [['lcall', 'Dee'], ['lwait', 'Walt'], ['lact', 'Rick'], ['lchase', 'Tina'], ['lvac', 'Bo'], ['lreg', 'Sam'], ['lcall', 'Hank'], ['lvac', 'Joy']];

  var DIFF = [ // [what you see, what it means, what to do]
    ['Five people just call', 'A lesson table folds. A real one wants to see the flop.', 'Play fewer hands. Raise only the good ones, and raise big.'],
    ['Raises are $15, not $6', 'A small raise makes nobody fold.', 'Start at five big blinds. Add one more bet for every player already in.'],
    ['Nobody believes your bluff', 'They paid to play, so they call.', 'Bluff almost never. Show good hands and get paid.'],
    ['A quiet player suddenly raises', 'It is nearly always two pair or better.', 'Fold one pair. Even aces.'],
    ['Someone puts $6 in before the cards', 'This is a straddle. The whole hand costs double.', 'Play tighter, because every bet is now bigger.'],
    ['Top pair goes four ways', 'With four players in, one pair often loses.', 'Bet once or twice. When the big money goes in, let go.'],
    ['The table is slow', 'About 25 to 30 hands an hour, so you will fold a lot.', 'Use the time. Watch who shows what, and remember one thing about each seat.'],
    ['The house takes a piece of every pot', 'Small pots are not worth fighting for.', 'Fold the small blind more. Win fewer, bigger pots.']];
  var RULES = [
    ['Ask at the poker desk', 'Say: one three no limit, please. They write your name down and call you.'],
    ['One chip without a word is a call', 'Want to raise? Say raise first, then move the chips.'],
    ['Push the whole raise in one move', 'Going back for more chips is not allowed. It counts as only a call.'],
    ['What you say counts', 'Say call and you must call. Speak only when it is your turn.'],
    ['Keep a chip on your cards', 'If the dealer takes them by mistake, the hand is gone.'],
    ['Do not talk about the hand', 'Not even after you fold. It can change what others do.'],
    ['Show both cards to win', 'Never throw them away before the dealer gives you the pot.'],
    ['You can only lose what is in front of you', 'No money from the pocket in the middle of a hand.'],
    ['Phone off the table when you play a hand', 'Rooms differ, so look at what others do.'],
    ['Tip the dealer', 'A dollar when you win a normal pot is common.']];
  var MONEY = [
    ['Bring two buy-ins, no more', 'At $300 each, that is $600. It is the price of the evening, not an investment.'],
    ['Stop when both are gone', 'No card machine, no borrowing. Go home.'],
    ['Leave after three or four hours', 'Tired players call too much. So do players who are down.'],
    ['Leave when Rick and Dee leave', 'If only quiet, careful players are left, there is nobody to win from.'],
    ['Most players lose', 'The house takes its fee from every pot. Good play makes it cheaper and gives you a chance, it does not promise a win.'],
    ['Write every session down', 'Winnings are taxable. Real games keeps the list for you.']];
  // q: rich text, a: answers, c: right one, why
  var SPOTS = [
    { q: 'You are last to act with [Ah Qs]. Four players just called $3. What now?', a: ['Call $3 too', 'Raise to $10', 'Raise to $35'], c: 2, why: 'Fifteen dollars, plus five for each player already in. Ten dollars gets five callers.' },
    { q: 'Walt has folded for an hour. Now he raises to $20. You have [Ad Jc].', a: ['Fold', 'Call', 'Raise'], c: 0, why: 'Walt has aces, kings or ace king. Your ace jack is behind all of them.' },
    { q: 'You bet three times with [As Kd] on [Kh 9c 4s 7d 2c]. Dee, who only calls, now raises to $120.', a: ['Call, I have top pair', 'Fold', 'All in'], c: 1, why: 'Dee never raises. When it happens, one pair is beaten.' },
    { q: 'You missed everything with [Jc Tc]. Dee checks the last card to you. Pot $60.', a: ['Bluff $45', 'Bluff all in', 'Check'], c: 2, why: 'Dee calls with any pair. Save the money.' },
    { q: 'Rick raises to $25 again, his fifth time this hour. You have [Ts Th].', a: ['Fold', 'Call or raise', 'Wait for aces'], c: 1, why: 'Rick raises with weak cards. A pair of tens is far ahead of that.' },
    { q: 'You have [Qd Qh]. The flop is [Js 8s 3c]. Tina calls everything. Pot $50.', a: ['Bet $15', 'Bet $40', 'Check'], c: 1, why: 'Tina pays any price to see the next card. Make the price high now.' },
    { q: 'Same hand. The turn is [2s], the third spade. Tina, who only calls, bets $70.', a: ['Fold', 'Raise', 'Call to see'], c: 0, why: 'Tina waited for that card. You are beaten.' },
    { q: 'You are first to act with [Kh Td] at a nine seat table.', a: ['Call $3', 'Raise to $15', 'Fold'], c: 2, why: 'Eight players act after you. King ten makes the second best hand too often.' },
    { q: 'Four players called. You have [5h 5c] on the button.', a: ['Call $3', 'Fold', 'Raise to $40'], c: 0, why: 'Cheap, and a third five wins a big pot from people who do not fold. No five on the flop? You are done.' },
    { q: 'You called with [5h 5c]. The flop is [Kd 9s 6c]. Someone bets $20.', a: ['Call once', 'Fold', 'Raise'], c: 1, why: 'You came for a third five. It did not come.' },
    { q: 'The flop is [Kd 9s 5d] and you have [5h 5c]. Three players are in. Pot $25.', a: ['Check and hope', 'Bet $20', 'Bet $5'], c: 1, why: 'Three fives. They call here, so start building the pot now.' },
    { q: 'You raise with [Ac Kc]. Four callers. The flop is [Qh 8d 7h]. You missed.', a: ['Bet $50', 'Check', 'All in'], c: 1, why: 'Against four players somebody has a queen or a draw. A bluff here just burns money.' },
    { q: 'You push one $25 chip forward over a $3 bet and say nothing. What did you do?', a: ['Raised to $25', 'Called $3', 'Nothing yet'], c: 1, why: 'One chip without a word is a call. Say raise first.' },
    { q: 'You have [Ah Ad]. You raised to $20 and five people called. The flop is [Tc 9c 8d]. Two players go all in before you.', a: ['Fold', 'All in', 'Call, aces are aces'], c: 0, why: 'Two all ins on a board like this means a straight, two pair or three of a kind. It hurts, but fold.' },
    { q: 'Rick doubles the blind to $6 before the cards. You have [9h 8h] in an early seat.', a: ['Call $6', 'Fold', 'Raise to $20'], c: 1, why: 'Double price, bad seat, many players behind you. Wait for a better one.' },
    { q: 'You are $300 down and it is 1 AM. The table looks easy.', a: ['Buy in again', 'Play faster to win it back', 'Go home'], c: 2, why: 'You are tired and angry, so you are now the easy player.' },
    { q: 'You have [As Ks]. The flop is [Ad 7c 2h]. Two callers. Pot $60.', a: ['Bet $40', 'Check to trap', 'Bet $10'], c: 0, why: 'They call with any ace. A trap only lets them see cards for free.' },
    { q: 'Sam, who plays here every week, raises your bet on the turn. You have one pair.', a: ['Call him down', 'Raise again', 'Fold'], c: 2, why: 'Sam knows you have something and raises anyway. Find an easier seat to win from.' }];

  /* ---------- how the coach changes at this table ---------- */
  var NAME = { rock: 1, station: 1, rookie: 1 };
  function adjust(a, c, G) {
    var f = function (n) { return '$' + Math.round(n); }, bb = G.bb, pre = a.street === 'preflop', B = c.opps.filter(function (o) { return pre ? o.pfRaised && o.led : o.led; })[0], who = B && B.name, n = c.opps.length;
    if (pre) {
      if (c.raises === 0 && a.act === 'raise') {
        var su = PE.suit(c.hand[0]) === PE.suit(c.hand[1]), pr = PE.rank(c.hand[0]) === PE.rank(c.hand[1]), to = Math.round((5 * Math.max(bb, G.str || 0) + c.limpers * bb * 5 / 3) / 5) * 5;
        if (c.limpers >= 3 && a.top > 12) { a.act = c.toCall === 0 ? 'check' : su || pr ? 'call' : 'fold'; a.size = 0; a.why = c.limpers + ' players are already in and they will not fold. ' + (a.act === 'call' ? 'Pay the small price and hope for a big hand.' : a.act === 'fold' ? 'These cards make small pairs that lose here. Fold.' : 'See the flop for free.'); }
        else { a.size = to; a.why = 'Good cards for this seat. Raise to ' + f(to) + (c.limpers ? ': $' + 5 * bb + ' plus a bit for each player already in.' : '. A small raise makes nobody fold here.'); } }
      else if (c.raises >= 1 && B && B.style === 'rock' && a.top > 2.5) { a.act = 'fold'; a.size = 0; a.why = who + ' waits for aces and kings. When ' + who + ' raises, only your very best cards may play. Fold.'; }
      else if (a.act === 'raise' && c.raises === 1) { a.size = Math.max(a.size, Math.round(G.curBet * 3.5 / 5) * 5); }
      if (a.act === 'fold' && !/Fold\.$/.test(a.why)) a.why = c.raises ? (who || 'Somebody') + ' raised, and these cards are not good enough to pay for it. Fold and watch.' : 'Not good enough for this seat. Fold, and watch who plays what.';
      return a; }
    var lv = PE.strength(c.hand, c.board).lvl, late = c.board.length >= 4, big = c.toCall >= (c.pot - c.toCall) * .45;
    if (c.toCall > 0 && B && NAME[B.style] && late && big && lv < 3 && a.act !== 'fold') { a.act = 'fold'; a.size = 0; a.why = who + ' almost never bets big without a real hand. At this table that means two pair or better. One pair is not enough, so fold.'; }
    else if (c.toCall === 0 && a.act === 'bet') { if (lv < 2 && n >= 3) { a.act = 'check'; a.size = 0; a.why = n + ' players are still in. Somebody has something, and they call here. No bluff.'; } else { var s = Math.round(c.pot * .75); a.size = s; a.why = 'You are probably ahead, and this table pays. Bet ' + f(s) + ', about three quarters of the pot.'; } }
    else if (c.toCall === 0 && a.act === 'check' && n >= 3 && lv < 2) a.why = 'You have little and ' + n + ' players are in. Check, and fold to a bet.';
    return a; }

  /* what could be learned from the hand that just ended */
  function notes(G) {
    var o = []; G.p.forEach(function (p) { if (p.hero || !p.shown || p.folded || !p.hand.length || G.board.length < 5) return; var S = PC.STYLES[p.style], h = PE.describe(PE.eval7(p.hand.concat(G.board))).toLowerCase(), r = S.base; o.push([p.aggr && r !== 'maniac' ? 3 : p.calledPost ? 2 : 1, p.name + (p.aggr ? ' bet and had ' : p.calledPost ? ' called all the way with ' : ' showed ') + h + '. ' + (p.aggr && NAME[r] ? 'That bet was real.' : p.aggr && r === 'maniac' ? 'Remember it next time Rick bets.' : p.calledPost ? 'So never bluff ' + p.name + '.' : '')]); });
    if (G.str) o.push([1, 'Rick doubled the price before the cards. The pot was bigger for everybody.']); if (!o.length && !G.sawFlop) o.push([1, 'Nobody saw a flop. That is rare here: it takes a big raise.']);
    return o.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 2).map(function (q) { return q[1]; }); }

  /* ---------- the page ---------- */
  var CSS = '.ca-h{background:linear-gradient(135deg,#0d4a33,#1a7650);color:#fff;border-radius:20px;padding:20px;margin:12px 0}.ca-h b{display:block;font-size:25px;line-height:1.15;letter-spacing:-.01em;margin-bottom:4px}.ca-h p{margin:0 0 14px}.ca-h .btn{background:#fff;color:#0d4a33}.ca-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ca-t{display:grid;gap:2px;align-content:center;text-align:left;border:0;background:var(--card);color:var(--ink);border-radius:18px;padding:14px;min-height:92px;font:inherit}.ca-t b{font-size:18px}.ca-t span{color:var(--ink2);font-size:14px}.ca-p{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}.ca-c{background:var(--card);border-radius:18px;padding:14px 16px}.ca-c.now{background:var(--acs)}.ca-c b{font-size:18px;display:block}.ca-c p{margin:4px 0 0}.ca-c .do{font-weight:650;color:var(--g)}.ca-w{display:flex;gap:12px;align-items:center;margin-bottom:4px}.ca-w i{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;font-style:normal;flex:none}.ca-w span{color:var(--ink2);font-size:14px}.ca-b{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0}.ca-b h2{margin:0;font-size:22px}.ca-s{margin:10px 0;border-left:4px solid var(--g)}' +
    '@media(min-width:900px){.ca-g{grid-template-columns:repeat(3,1fr)}.ca-p{grid-template-columns:repeat(2,minmax(0,1fr))}.ca-h{padding:28px}.ca-h b{font-size:32px}}@media(min-width:1300px){.ca-p.six{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
    '.seats.nine{grid-template-columns:repeat(4,minmax(0,1fr))}.seats.nine .seat{padding:5px;font-size:11px;min-height:92px}.seats.nine .seat .nm{font-size:13px;padding-right:0}.seats.nine .seat .st{display:inline}.seats.nine .seat .bt{position:static;margin-left:4px;font-size:10px;font-weight:600;opacity:.92}.seats.nine .seat .tg{display:block;font-size:11px;line-height:1.15;opacity:.9;min-height:25px}@media(min-width:900px){.seats.nine .seat{font-size:13px;padding:9px}.seats.nine .seat .nm{font-size:15px}.seats.nine .seat .tg{font-size:13px;min-height:0}}@media(min-width:1000px){.pl2{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);gap:18px;align-items:start}}';
  if (!document.getElementById('cacss')) { var st = document.createElement('style'); st.id = 'cacss'; st.textContent = CSS; document.head.append(st); }
  var T = { diff: ['What is different', DIFF, 8], who: ['Who sits there', null], spots: ['What would you do?', null], rules: ['House rules', RULES], money: ['Money rules', MONEY] };
  function rows(L) { return '<div class="ca-p">' + L.map(function (r) { return '<div class="ca-c"><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p>' + (r[2] ? '<p class="do">' + esc(r[2]) + '</p>' : '') + '</div>'; }).join('') + '</div>'; }
  function say(id) { return id === 'who' ? Object.keys(P).map(function (k) { return P[k].name + '. ' + P[k].tag + '. ' + P[k].see + ' ' + P[k].read; }) : (T[id][1] || []).map(function (r) { return r[0] + '. ' + r[1] + (r[2] ? ' ' + r[2] : ''); }); }
  function view(id) {
    if (!T[id]) { main.innerHTML = '<div class="ca-h"><b>A real casino table</b><p>Nine seats. They call a lot and raise big. Practice chips.</p><div class="row"><button class="btn" data-room="win">Sit at WinStar $1/$3</button><button class="btn" data-room="choc">Sit at Choctaw $1/$2</button></div></div><div class="ca-g">' +
        [['diff', '8 things to know'], ['who', '6 kinds of players'], ['spots', SPOTS.length + ' real spots'], ['rules', 'Before you sit down'], ['money', 'What to bring, when to go']].map(function (t) { return '<button class="ca-t" data-go="casino:' + t[0] + '"><b>' + T[t[0]][0] + '</b><span>' + t[1] + '</span></button>'; }).join('') + '<button class="ca-t" data-go="real"><b>My real sessions</b><span>Win or loss so far</span></button></div>';
      main.querySelectorAll('[data-room]').forEach(function (b) { b.onclick = function () { x.sit(b.dataset.room); }; }); return; }
    var h = '<div class="ca-b"><button class="btn ghost" data-go="casino">‹ Casino</button><h2>' + T[id][0] + '</h2>' + (id === 'spots' ? '' : x.LB) + '</div>';
    if (id === 'who') h += '<div class="ca-p six">' + Object.keys(P).map(function (k) { var q = P[k]; return '<div class="ca-c"><div class="ca-w"><i style="background:' + q.c + '">' + q.name[0] + '</i><div><b>' + q.tag + '</b><span>' + q.name + '</span></div></div><p>' + esc(q.see) + '</p><p class="do">' + esc(q.read) + '</p></div>'; }).join('') + '</div>';
    else if (id === 'spots') h += '<div id="caq"></div>'; else h += rows(T[id][1]);
    if (id === 'rules') h += '<p class="muted small">' + esc(ROOM.win.n + ': ' + ROOM.win.f + ' ' + ROOM.choc.n + ': ' + ROOM.choc.f) + ' From public listings, read December 27, 2026. Ask at the desk.</p>';
    main.innerHTML = h; if (id === 'spots') x.quiz(SPOTS.slice().sort(function () { return Math.random() - .5; }), main.querySelector('#caq')); else x.listen(main.querySelector('[data-listen]'), function () { return say(id); }, '.ca-c'); }
  return { view: view, adjust: adjust, notes: notes, LINE: LINE, ROOM: ROOM, P: P, SPOTS: SPOTS, lines: function () { return [].concat(say('diff'), say('who'), say('rules'), say('money')); } };
};
