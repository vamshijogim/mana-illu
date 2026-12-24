/* Poker school: 12 short animated lessons for somebody who has never played. One idea per scene, a recorded voice that starts by itself,
   words that light up as they are spoken, cards and chips that move. Also the poker words people can tap anywhere on the page. */
window.PSchool = function (x) {
  'use strict';
  var gc = x.gc, cs = x.cs, vkey = x.vkey, esc = x.esc, KEY = 'pokerSchool.v1', D = { done: [], at: 0, slow: false, mute: false, chips: 100, best: {} };
  try { var d0 = JSON.parse(localStorage.getItem(KEY)); if (d0 && Array.isArray(d0.done)) D = Object.assign(D, d0); } catch (e) {}
  /* small table sounds, made on the device */
  var AC = null; function sfx(k) { if (D.mute) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var t = AC.currentTime, tone = function (f, at, len, v, ty) { var o = AC.createOscillator(), g = AC.createGain(); o.type = ty || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(v, t + at + .008); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g); g.connect(AC.destination); o.start(t + at); o.stop(t + at + len + .02); };
      if (k === 'card') { var n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * .06, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); n.buffer = b; var g = AC.createGain(); g.gain.value = .09; n.connect(g); g.connect(AC.destination); n.start(); }
      else if (k === 'chip') { tone(2600, 0, .05, .05, 'triangle'); tone(3300, .06, .05, .04, 'triangle'); } else if (k === 'win') { [660, 880, 1175].forEach(function (f, i) { tone(f, i * .09, .22, .07); }); } else tone(210, 0, .2, .08); } catch (e) {} }
  window.PG_SFX = sfx;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }

  /* s: what is said. you / ray / stella: cards ("b b" = face down). b: shared cards. pot, bet {seat: $}, tag {seat: words}, hi: cards to light, out: who quit, btn: dealer, five: five big cards, big: words or a picture in the middle.
     A scene keeps what the scene before it had, except tag, hi, five and big. null clears. */
  var L = [
    { id: 'goal', t: 'What you win', sc: [
      { w: 'pot', s: 'Poker is about one pile of money. The pile is called the pot.', ray: 'b b', stella: 'b b', you: 'b b', pot: 20, big: 'pot' },
      { s: 'There are only two ways to win the pot.', big: ['2 ways', 'to win'] },
      { s: 'Way one. You have the best cards at the end. Who has the best cards here? Tap them.', you: 'Ks Kh', ray: '8d 8c', stella: 'Jh 5c', tap: 'Ks Kh', any: 1, yes: 'Yes. Two kings are the best.' },
      { s: 'You get all the money.', win: 'you', hi: 'Ks Kh', tag: { you: 'You win $20' } },
      { s: 'Way two. Everybody else quits. Then you win, even with bad cards.', you: '7c 2d', ray: 'b b', stella: 'b b', pot: 20, out: ['ray', 'stella'], tag: { ray: 'I quit', stella: 'I quit' } },
      { s: 'Nobody even sees your cards.', win: 'you', tag: { you: 'You win $20' } }],
      q: { q: 'You have bad cards. Everybody else quits. Who wins the money?', a: ['You', 'The player with the best cards', 'Nobody'], c: 0, why: 'You win. When everybody else quits, the money is yours, whatever cards you have.' } },
    { id: 'cards', t: 'Your cards and the shared cards', sc: [
      { s: 'You get two cards. Only you can see them.', ray: 'b b', stella: 'b b', you: 'As 9s', tag: { you: 'Only for you' } },
      { s: 'Later, five cards come to the middle. They belong to everybody.', b: '9h 4c Kd 2s 7d' },
      { s: 'So you have seven cards to use. Two of yours, and five shared.', hi: 'As 9s 9h 4c Kd 2s 7d', big: null },
      { s: 'Look. You have a nine, and there is a nine in the middle.', hi: '9s 9h' },
      { s: 'Two nines. That is called a pair.', hi: '9s 9h', tag: { you: 'A pair of nines' } },
      { s: 'Now you do it. Tap the two cards that match.', you: 'Qd 6c', b: 'Jh Qs 4c 9d 2h', tap: 'Qd Qs', yes: 'Right. You have a pair of queens.' },
      { s: 'Your best five cards are your hand. The computer always finds them for you.', you: 'As 9s', b: '9h 4c Kd 2s 7d', hi: '9s 9h As Kd 7d' }],
      q: { q: 'You have a king and a five. The middle shows a king. What do you have?', cards: 'Kc 5d', mid: 'Ks 8h 3c', a: ['A pair of kings', 'Nothing', 'A pair of fives'], c: 0, why: 'Your king and the king in the middle make a pair of kings.' } },
    { id: 'ranks', t: 'Which hand wins', sc: [
      { s: 'Now, which cards win? Here is the list, from weak to strong.', ray: null, stella: null, you: null, big: ['Weak', 'to strong'] },
      { s: 'Nothing matches. Then only your highest card counts. This is the weakest.', five: 'Ah Jc 8d 5s 2c', hi: 'Ah', name: 'High card', lv: 1 },
      { w: 'pair', s: 'A pair. Two cards with the same number.', five: '9s 9h Kd 7d 4c', hi: '9s 9h', name: 'One pair', lv: 2 },
      { s: 'Two pair. Two of one number, and two of another.', five: 'Ks Kd 6h 6c 3s', hi: 'Ks Kd 6h 6c', name: 'Two pair', lv: 3 },
      { s: 'Three of a kind. Three cards with the same number.', five: '8s 8h 8c Qd 4s', hi: '8s 8h 8c', name: 'Three of a kind', lv: 4 },
      { s: 'Quick question. Which one is stronger?', big: ['Which one', 'is stronger?'], pick: ['Three of a kind', 'Two pair'], yes: 'Yes. Three of a kind beats two pair.' },
      { w: 'straight', s: 'A straight. Five numbers in a row. Five, six, seven, eight, nine.', five: '5h 6c 7d 8s 9c', hi: '5h 6c 7d 8s 9c', name: 'Straight', lv: 5 },
      { w: 'flush', s: 'A flush. Five cards with the same sign. The numbers do not matter.', five: 'Ah Jh 8h 6h 3h', hi: 'Ah Jh 8h 6h 3h', name: 'Flush', lv: 6 },
      { s: 'Which one is stronger?', big: ['Which one', 'is stronger?'], pick: ['Flush', 'Straight'], yes: 'Yes. A flush beats a straight.' },
      { w: 'full', s: 'A full house. Three of one number, and two of another.', five: 'Qs Qh Qd 5c 5h', hi: 'Qs Qh Qd 5c 5h', name: 'Full house', lv: 7 },
      { s: 'Four of a kind. All four cards of one number.', five: 'Js Jh Jd Jc 7s', hi: 'Js Jh Jd Jc', name: 'Four of a kind', lv: 8 },
      { w: 'straightf', s: 'A straight flush. In a row, and the same sign. Almost nobody ever sees it.', five: '6s 7s 8s 9s Ts', hi: '6s 7s 8s 9s Ts', name: 'Straight flush', lv: 9 },
      { s: 'You do not have to remember all this today. Most hands are won with one pair or two pair.', big: ['Remember', 'pair, then two pair'] }],
      q: { q: 'Which one is stronger?', a: ['Two pair', 'One pair'], c: 0, why: 'Two pair beats one pair. What is harder to get is worth more.' } },
    { id: 'moves', t: 'The moves: check, bet, call, raise, fold', sc: [
      { s: 'When it is your turn, you choose one move. There are only a few.', you: 'Kc Qd', ray: 'b b', stella: 'b b', b: null, pot: 10, big: ['Your turn', 'choose one'] },
      { w: 'check', s: 'Check. It means: I pay nothing, and I stay. You can check only if nobody has bet.', tag: { you: 'Check' } },
      { s: 'Try it. Nobody has bet. You want to stay for free. What do you say?', pick: ['Check', 'Call', 'Fold'], yes: 'Right. Check. It is free.', yt: 'Check' },
      { w: 'bet', s: 'Bet. It means: I put in money. Now everybody must pay to stay.', bet: { ray: 5 }, tag: { ray: 'Bet $5' } },
      { w: 'call', s: 'Call. It means: I pay the same as you, and I stay.', bet: { ray: 5, you: 5 }, tag: { you: 'Call $5' } },
      { s: 'Now Stella bets five dollars. You like your cards, and you want to pay the same. What do you say?', bet: { stella: 5 }, tag: { stella: 'Bet $5' }, pick: ['Call', 'Check', 'Fold'], yes: 'Right. Call. You pay five dollars.', yt: 'Call $5', yb: { stella: 5, you: 5 } },
      { w: 'raise', s: 'Raise. It means: I pay more. Now the others must pay more too.', bet: { ray: 5, you: 15 }, tag: { you: 'Raise to $15' } },
      { w: 'fold', s: 'Fold. It means: I quit. I lose only the money I already put in.', out: ['ray'], bet: { ray: 5, you: 15 }, tag: { ray: 'Fold' } },
      { s: 'Ray bets fifty dollars. Your cards are bad. What do you do?', you: '8c 3d', out: [], bet: { ray: 50 }, tag: { ray: 'Bet $50' }, pick: ['Fold', 'Call', 'Raise'], yes: 'Good. You saved fifty dollars.', yt: 'Fold' },
      { s: 'Folding is not losing. Folding saves your money.', out: ['ray'], big: ['Fold', 'saves money'] }],
      q: { q: 'Ray bets five dollars. You want to stay, and pay the same. What do you say?', a: ['Call', 'Check', 'Fold'], c: 0, why: 'Call means: I pay the same, and I stay. You cannot check, because Ray already bet.' } },
    { id: 'blinds', t: 'Why there is money at the start', sc: [
      { s: 'If nobody had to pay, everybody would wait for perfect cards. So two players must pay first.', you: 'b b', ray: 'b b', stella: 'b b', pot: 0, btn: 'you' },
      { s: 'This round button shows the dealer. After every hand it moves to the next player.', btn: 'you', ring: 'btn' },
      { w: 'sb', s: 'The next player pays a small amount. This is the small blind. Here, one dollar.', bet: { ray: 1 }, tag: { ray: 'Small blind' } },
      { w: 'bb', s: 'The next one pays double. This is the big blind. Here, two dollars.', bet: { ray: 1, stella: 2 }, tag: { stella: 'Big blind' } },
      { s: 'They are called blind because these players pay before they see their cards.', btn: 'you', bet: { ray: 1, stella: 2 } },
      { s: 'A new hand. Now Stella has the button. Who pays the small blind? Tap that player.', btn: 'stella', bet: {}, seat: 'you', yes: 'Right. The player after the button. This time it is you.' },
      { s: 'To stay in the hand, everybody must pay at least the big blind.', btn: 'you', bet: { ray: 1, stella: 2, you: 2 }, you: 'Kc Qd', tag: { you: 'Call $2' } }],
      q: { q: 'The big blind is two dollars. What is the least you pay to stay in?', a: ['Two dollars', 'Nothing', 'One dollar'], c: 0, why: 'You must pay the same as the big blind. Here that is two dollars.' } },
    { id: 'rounds', t: 'The four rounds', sc: [
      { s: 'One hand has four rounds. In every round, everybody chooses a move.', you: 'Kc Qd', ray: 'b b', stella: 'b b', pot: 6, btn: 'stella', big: ['4 rounds', 'of choices'] },
      { s: 'Round one. You see only your two cards. Everybody chooses.', tag: { you: 'Round 1' } },
      { w: 'flop', s: 'Then three shared cards come together. This is called the flop.', b: 'Qs 8d 3h', tag: { you: 'Round 2: the flop' } },
      { s: 'Everybody chooses again. This is the most important moment. Now you know five of your seven cards.', hi: 'Kc Qd Qs 8d 3h' },
      { w: 'turn', s: 'Then one more card. This is called the turn. Choose again.', b: 'Qs 8d 3h 5c', tag: { you: 'Round 3: the turn' } },
      { w: 'river', s: 'Then the last card. This is called the river. Choose one last time.', b: 'Qs 8d 3h 5c 2s', tag: { you: 'Round 4: the river' } },
      { s: 'How many shared cards are in the middle now?', pick: ['Five', 'Three', 'Seven'], yes: 'Yes, five. No more cards will come.' },
      { s: 'If two players are still here, they show their cards. The best hand wins.', out: ['stella'], ray: '8h 7h', hi: 'Kc Qd Qs', tag: { you: 'A pair of queens', ray: 'A pair of eights' } }],
      q: { q: 'What is the flop?', a: ['The first three shared cards', 'Your own two cards', 'The last shared card'], c: 0, why: 'The flop is the first three shared cards. They come together.' } },
    { id: 'full', t: 'One full hand, slowly', sc: [
      { s: 'Let us play one hand together. Ray pays one dollar. Stella pays two dollars.', you: 'b b', ray: 'b b', stella: 'b b', b: null, pot: 0, btn: 'you', bet: { ray: 1, stella: 2 }, tag: { ray: 'Small blind', stella: 'Big blind' } },
      { s: 'You look. An ace and a nine of spades, and you choose last. What do you do?', you: 'As 9s', hi: 'As 9s', bet: { ray: 1, stella: 2 }, pick: ['Raise', 'Fold'], yes: 'Good. That is a hand to play.' },
      { s: 'You raise to six dollars. You are saying: I have good cards.', bet: { ray: 1, stella: 2, you: 6 }, tag: { you: 'Raise to $6' } },
      { s: 'Ray pays the same. Stella quits, and leaves her two dollars.', bet: { ray: 6, stella: 2, you: 6 }, out: ['stella'], tag: { ray: 'Call', stella: 'Fold' } },
      { s: 'The money goes to the middle. Fourteen dollars.', bet: {}, pot: 14, ring: 'pot' },
      { s: 'The flop comes. Do you have something? Tap your pair.', b: '9h 4c Kd', tap: '9s 9h', yes: 'Yes. A pair of nines.' },
      { s: 'Ray checks. He does not look strong. What do you do with your pair?', tag: { ray: 'Check' }, pick: ['Bet $7', 'Fold'], yes: 'Good. Make him pay to stay.', yt: 'Bet $7', yb: { you: 7 } },
      { s: 'Ray calls. He has something, but probably not much.', bet: { you: 7, ray: 7 }, tag: { ray: 'Call' } },
      { s: 'The turn is a two. It helps nobody. You both check. It costs nothing.', bet: {}, pot: 28, b: '9h 4c Kd 2s', tag: { ray: 'Check', you: 'Check' } },
      { s: 'The river is a seven. Ray checks again. You bet ten dollars, and Ray calls.', b: '9h 4c Kd 2s 7d', bet: { you: 10, ray: 10 }, tag: { you: 'Bet $10', ray: 'Call' } },
      { s: 'Now you both show your cards. Who wins? Tap that player.', bet: {}, pot: 48, ray: '5h 4s', seat: 'you', yes: 'Yes, you. Ray has a pair of fours. You have a pair of nines.', yt: 'A pair of nines' },
      { s: 'Nine is higher than four. You win forty-eight dollars. You had put in twenty-three.', win: 'you', hi: '9s 9h', tag: { you: 'You win $48' } }],
      q: { q: 'Why did you win?', a: ['Your pair was higher', 'You had more cards', 'Ray quit'], c: 0, why: 'Both had one pair. Nines are higher than fours.' } },
    { id: 'first', t: 'Good cards and bad cards', sc: [
      { s: 'This is where beginners lose the most money. They play too many cards.', you: null, ray: null, stella: null, b: null, big: ['Most cards', 'are bad cards'] },
      { s: 'The best start is a big pair. Two aces, two kings, two queens. Raise.', two: 'Ah As', name: 'Raise', col: 'g' },
      { s: 'Next, an ace with a king or a queen. Raise.', two: 'Ad Kd', name: 'Raise', col: 'g' },
      { s: 'A small pair is fine if it is cheap. You hope for a third one.', two: '6h 6c', name: 'Only if cheap', col: 'a' },
      { s: 'A king and a four look nice, but they lose. Fold.', two: 'Kh 4c', name: 'Fold', col: 'r' },
      { s: 'A nine and a three. Fold. Do not think about it.', two: '9c 3d', name: 'Fold', col: 'r' },
      { s: 'Now you decide. What do you do with these?', two: 'Qh Qd', name: '?', col: 'a', pick: ['Raise', 'Fold'], yes: 'Yes. A big pair. Raise.' },
      { s: 'And with these?', two: 'Jc 4d', name: '?', col: 'a', pick: ['Fold', 'Raise'], yes: 'Yes. Fold. One good card is not enough.' },
      { s: 'And these?', two: 'As Qd', name: '?', col: 'a', pick: ['Raise', 'Fold'], yes: 'Yes. An ace with a queen. Raise.' },
      { s: 'Good players fold about three of every four hands. Waiting is part of the game.', big: 'dots:3/4:r' }],
      q: { q: 'You have a nine and a three. What do you do?', cards: '9c 3d', a: ['Fold', 'Raise', 'Call and hope'], c: 0, why: 'Fold. These cards win too rarely. Wait for better ones.' } },
    { id: 'seat', t: 'Why the last seat is best', sc: [
      { s: 'Where you sit matters. The players choose one after the other.', you: 'Kc Js', ray: 'b b', stella: 'b b', b: 'Jd 6s 2c', pot: 12, btn: 'you', big: null },
      { s: 'If you are first, you must choose without knowing anything.', btn: 'stella', tag: { you: '1st' } },
      { s: 'If you are last, you see what everybody did. Then you choose.', btn: 'you', tag: { ray: '1st', stella: '2nd', you: 'Last' } },
      { s: 'Ray checks. Stella checks. Both look weak. You have a pair of jacks. What do you do?', tag: { ray: 'Check', stella: 'Check' }, hi: 'Js Jd', pick: ['Bet $6', 'Fold'], yes: 'Good. Now is the moment.', yt: 'Bet $6' },
      { s: 'So you bet, and often you win at once.', bet: { you: 6 }, out: ['ray', 'stella'], tag: { you: 'Bet $6', ray: 'Fold', stella: 'Fold' } },
      { w: 'dealer', s: 'The dealer button is always last after the flop. So play more hands there, and fewer hands when you are first.', bet: {}, pot: 18, out: [], ring: 'btn' }],
      q: { q: 'Which seat is the best one?', a: ['The dealer, who chooses last', 'The one who chooses first', 'All are the same'], c: 0, why: 'The last player sees what all the others did before choosing.' } },
    { id: 'price', t: 'Is it worth paying?', sc: [
      { s: 'Somebody bets. Should you pay? Ask one question. How much can I win for my money?', you: 'Ah 7h', ray: 'b b', stella: null, b: 'Kh 9h 2c', pot: 30, btn: 'you' },
      { s: 'There are thirty dollars in the pot. Ray bets ten more. So you can win forty.', bet: { ray: 10 }, tag: { ray: 'Bet $10' }, ring: 'pot' },
      { s: 'You pay ten to win forty. If you win one time in five, you do not lose money.', bet: { ray: 10 }, big: 'dots:1/5:g' },
      { s: 'You have four hearts. One more heart gives you a flush.', bet: { ray: 10 }, hi: 'Ah 7h Kh 9h' },
      { s: 'The next card is a heart about one time in five. So this price is fair. You can call.', bet: { ray: 10, you: 10 }, tag: { you: 'Call $10' } },
      { s: 'Now Ray bets forty, not ten. You would pay forty to win seventy. What do you do?', bet: { ray: 40 }, tag: { ray: 'Bet $40' }, pick: ['Fold', 'Call'], yes: 'Right. Too expensive for one time in five.', yt: 'Fold' },
      { s: 'Remember it like shopping. A small bet is cheap, so you may look. A big bet needs good cards.', out: [], bet: {}, big: ['Small bet', 'cheap look'] }],
      q: { q: 'You are waiting for one card. When do you pay?', a: ['When the bet is small', 'When the bet is big', 'Always'], c: 0, why: 'Pay only a small bet. The card you want usually does not come.' } },
    { id: 'tells', t: 'What the others are telling you', sc: [
      { s: 'You cannot see their cards. But their money talks. Watch what they do.', you: 'Qh Qc', ray: 'b b', stella: 'b b', b: 'Js 7d 3c', pot: 16, btn: 'you' },
      { s: 'Stella checks, and checks again. What is she telling you?', tag: { stella: 'Check, check' }, pick: ['My cards are weak', 'My cards are strong'], yes: 'Yes. Two checks usually mean weak cards.' },
      { s: 'A quiet player suddenly raises. It usually means: my cards are very strong. Be careful.', bet: { ray: 40 }, tag: { ray: 'Raise!' } },
      { s: 'A player raises almost every hand. He cannot always have good cards.', bet: {}, tag: { ray: 'Raise, raise, raise' } },
      { w: 'bluff', s: 'Sometimes a player bets with nothing, and hopes you quit. This is called a bluff.', bet: { stella: 12 }, stella: '6d 4h', tag: { stella: 'I have nothing!' } },
      { s: 'Beginners bluff too much. For now, bet when you have good cards, and fold when you do not.', bet: {}, stella: 'b b', big: ['Good cards: bet', 'Bad cards: fold'] }],
      q: { q: 'Ray was quiet for one hour. Now he raises big. What does it usually mean?', a: ['He has very strong cards', 'He is joking', 'He has bad cards'], c: 0, why: 'A quiet player who raises usually has very strong cards. Fold, unless yours are very strong too.' } },
    { id: 'quit', t: 'When to stop', sc: [
      { s: 'Knowing when to stop saves more money than any trick.', you: 'Td 9d', ray: 'b b', stella: null, b: null, pot: 8, btn: 'you', big: ['Stop', 'at the right time'] },
      { s: 'The flop gives you nothing, and Ray bets. What do you do?', b: 'Ks 6c 2h', bet: { ray: 6 }, tag: { ray: 'Bet $6' }, pick: ['Fold', 'Call and hope'], yes: 'Good. Do not pay to hope.', yt: 'Fold' },
      { s: 'Stop when you have only one pair, and somebody bets big two times.', you: 'Kc 9c', bet: { ray: 40 }, pot: 60, b: 'Ks 6c 2h 7s', out: ['you'], hi: 'Kc Ks', tag: { ray: 'Bet $40 again', you: 'Fold' } },
      { s: 'Money you already put in is gone. Do not pay more just to save it.', out: [], bet: {}, ring: 'pot' },
      { s: 'And before you sit down, decide how much you can lose. When it is gone, go home.', big: ['Your limit', 'decide it before'] },
      { s: 'That is all of poker. Now sit at a real table below, and use it.', big: ['Well done', 'you know the game'] }],
      q: { q: 'You already put in twenty dollars, but now your cards look bad. What do you do?', a: ['Fold', 'Pay more to save the twenty'], c: 0, why: 'Fold. The twenty is gone. Look only at what comes next.' } }];

  /* poker words, tap to see and hear */
  var WD = [
    ['pot', /\bpots?\b/i, 'Pot', 'The money in the middle. The winner takes it.', 'goal', 0],
    ['bb', /\bbig blind\b/i, 'Big blind', 'The money one player must pay before seeing the cards. To stay, you pay at least this much.', 'blinds', 3],
    ['sb', /\bsmall blind\b/i, 'Small blind', 'Half of the big blind. One player must pay it before seeing the cards.', 'blinds', 2],
    ['check', /\bchecks?\b(?! the| it| its)/i, 'Check', 'Stay and pay nothing. You can do it only if nobody has bet.', 'moves', 1],
    ['bet', /\bbets?\b/i, 'Bet', 'Put money in. The others must pay to stay.', 'moves', 2],
    ['call', /\b(calls?|called)\b(?! the blinds)/i, 'Call', 'Pay the same amount, and stay.', 'moves', 3],
    ['raise', /\b(raises?|raised)\b/i, 'Raise', 'Pay more than the others, so they must pay more too.', 'moves', 4],
    ['fold', /\b(folds?|folded)\b/i, 'Fold', 'Quit this hand. You lose only what you already put in.', 'moves', 5],
    ['flop', /\bflop\b/i, 'Flop', 'The first three shared cards. They come together.', 'rounds', 2],
    ['turn', /\bthe turn\b/i, 'Turn', 'The fourth shared card.', 'rounds', 4],
    ['river', /\briver\b/i, 'River', 'The fifth and last shared card.', 'rounds', 5],
    ['dealer', /\bdealer\b/i, 'Dealer', 'The player with the round button. After the flop, the dealer chooses last. That is the best seat.', 'seat', 5],
    ['bluff', /\bbluff(s|ed|ing)?\b/i, 'Bluff', 'Bet with bad cards, and hope the others quit.', 'tells', 4],
    ['allin', /\ball in\b/i, 'All in', 'Put in all your money at once.', '', 0],
    ['straightf', /\bstraight flush\b/i, 'Straight flush', 'Five cards in a row, all with the same sign.', 'ranks', 9],
    ['straight', /\bstraight\b/i, 'Straight', 'Five numbers in a row, like five, six, seven, eight, nine.', 'ranks', 5],
    ['flush', /\bflush\b/i, 'Flush', 'Five cards with the same sign, like five hearts.', 'ranks', 6],
    ['full', /\bfull house\b/i, 'Full house', 'Three cards of one number, and two of another.', 'ranks', 7],
    ['pair', /\bpairs?\b/i, 'Pair', 'Two cards with the same number, like two nines.', 'ranks', 2],
    ['kicker', /\bkicker\b/i, 'Kicker', 'Your other card. If two players have the same pair, the higher other card wins.', '', 0]];

  var CSS = '.ps-c{padding:0!important;overflow:hidden}.ps-s{position:relative;height:330px;background:radial-gradient(ellipse 75% 65% at 50% 45%,#24906a 0,#126143 62%,#0d4a33 100%);color:#fff;overflow:hidden;--cw:44px;--ch:60px;--cf:18px}' +
    '.ps-k{position:absolute;width:var(--cw);height:var(--ch);transform:translate(-50%,-50%) scale(var(--z,1));transition:left .65s cubic-bezier(.2,.8,.3,1),top .65s cubic-bezier(.2,.8,.3,1),opacity .35s,transform .35s,filter .35s}.ps-k .gc{width:100%;height:100%;margin:0;font-size:var(--cf);transition:none;animation:none;transform:none}.ps-k .gc.hi{box-shadow:0 0 0 3px #ffd34d,0 0 18px rgba(255,211,77,.7);transform:none}.ps-k.lit{transform:translate(-50%,-62%) scale(calc(var(--z,1)*1.07));z-index:3}.ps-k.dim{filter:brightness(.62)}.ps-k.gone{opacity:.25;filter:grayscale(1)}.ps-k.turn{animation:psf .45s ease}@keyframes psf{0%{transform:translate(-50%,-50%) scale(var(--z,1)) rotateY(90deg)}}' +
    '.ps-b{position:absolute;width:var(--cw);height:var(--ch);transform:translate(-50%,-50%);border:2px dashed rgba(255,255,255,.28);border-radius:8px;box-sizing:border-box}.ps-b,.ps-t,.ps-m,.ps-pot,.ps-g{pointer-events:none}.ps-k{z-index:2}' +
    '.ps-n{position:absolute;transform:translate(-50%,-50%);font-size:14px;font-weight:700;white-space:nowrap;display:flex;align-items:center;gap:6px}.ps-n .d{width:22px;height:22px;border-radius:50%;background:#fff;color:#111;display:inline-grid;place-items:center;font-size:12px;font-weight:800;transition:box-shadow .3s}' +
    '.ps-t{position:absolute;transform:translate(-50%,-50%);background:#fff;color:#15171c;border-radius:14px;padding:5px 11px;font-size:14px;font-weight:700;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.3);animation:psp .35s cubic-bezier(.2,1.5,.4,1) both;z-index:5}@keyframes psp{from{transform:translate(-50%,-50%) scale(.3);opacity:0}}' +
    '.ps-m{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:5px;font-weight:800;font-size:15px;transition:left .7s cubic-bezier(.4,0,.2,1),top .7s cubic-bezier(.4,0,.2,1),opacity .4s;z-index:4;white-space:nowrap}.ps-m u,.ps-pot u{width:18px;height:18px;border-radius:50%;background:#e8b923;border:3px dashed #fff;box-sizing:border-box;display:inline-block;text-decoration:none;box-shadow:0 2px 4px rgba(0,0,0,.35)}' +
    '.ps-pot{position:absolute;transform:translate(-50%,-50%);background:rgba(0,0,0,.38);border-radius:14px;padding:6px 14px;font-weight:800;font-size:18px;display:flex;align-items:center;gap:7px;transition:left .8s,top .8s,box-shadow .3s,opacity .3s;white-space:nowrap;z-index:4}.ps-pot small{font-weight:600;font-size:13px}.rg{box-shadow:0 0 0 4px #ffd34d!important}' +
    '.ps-g{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:12px;background:rgba(8,48,33,.72);animation:psi .35s both;z-index:6;padding:12px}@keyframes psi{from{opacity:0}}.ps-g b{font-size:40px;line-height:1.05;letter-spacing:-.02em}.ps-g span{font-size:22px;font-weight:600}.ps-g .f{display:flex;gap:7px;--cw:54px;--ch:76px;--cf:23px}.ps-g .f .gc{width:54px;height:76px;font-size:23px;margin:0}.ps-g .f .gc.hi{box-shadow:0 0 0 3px #ffd34d,0 0 18px rgba(255,211,77,.7)}.ps-g .f.w2 .gc{width:84px;height:118px;font-size:36px}.ps-g .nm{font-size:27px;font-weight:800}.ps-g .nm.pill{padding:6px 20px;border-radius:30px}.ps-g .nm.g{background:#15703a}.ps-g .nm.a{background:#92400e}.ps-g .nm.r{background:#b91c1c}.ps-g .lv{display:flex;gap:5px}.ps-g .lv i{width:22px;height:9px;border-radius:5px;background:rgba(255,255,255,.28)}.ps-g .lv i.on{background:#ffd34d}.ps-g .ds{display:flex;gap:12px}.ps-g .ds i{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.22);animation:psd .4s cubic-bezier(.2,1.5,.4,1) both}.ps-g .ds i.g{background:#34d27b}.ps-g .ds i.r{background:#ef5350}@keyframes psd{from{transform:scale(0)}}.ps-g .pl{display:flex;flex-wrap:wrap;justify-content:center;max-width:150px;gap:4px}.ps-g .pl u{width:34px;height:34px;border-radius:50%;background:#e8b923;border:5px dashed #fff;box-sizing:border-box;animation:psd .4s both}' +
    '.ps-x{padding:14px 16px 16px}.ps-cap{font-size:21px;line-height:1.42;font-weight:600;min-height:92px;margin:8px 0 10px;letter-spacing:-.005em}.ps-cap i{font-style:normal;color:var(--ink2);transition:color .12s}.ps-cap i.on{color:var(--ink)}.ps-cap i.nw{color:var(--ac)}.ps-cap.all i{color:var(--ink)}.ps-pg{display:flex;gap:4px}.ps-pg i{flex:1;height:6px;border-radius:6px;background:var(--line)}.ps-pg i.on{background:#0066cc}' +
    '.ps-ct{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:8px}.ps-ct button,.ps-o button{min-height:48px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:16px;font-weight:650;cursor:pointer}.ps-ct .p{background:#0066cc;border-color:#0066cc;color:#fff}.ps-o{display:flex;gap:8px;margin-top:8px}.ps-o button{flex:1;min-height:44px;font-size:14px;padding:4px 8px}.ps-o button[aria-pressed=true]{border-color:#0066cc;color:var(--ac)}' +
    '.ps-ch{float:right;color:var(--ink)}.ps-pay{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);font-size:46px;font-weight:850;color:#ffd34d;text-shadow:0 3px 14px rgba(0,0,0,.55);z-index:9;animation:pspay 1.3s ease-out both;pointer-events:none}@keyframes pspay{0%{transform:translate(-50%,-20%) scale(.4);opacity:0}25%{transform:translate(-50%,-50%) scale(1.15);opacity:1}100%{transform:translate(-50%,-190%) scale(1);opacity:0}}.ps-mv{display:flex;gap:8px;flex-wrap:wrap}.ps-mv button{flex:1 1 30%;min-height:58px;border-radius:14px;border:0;background:#0066cc;color:#fff;font-size:18px;font-weight:700;cursor:pointer;padding:6px 10px}.ps-mv .bad{background:var(--rb);color:var(--r)}.ps-mv .hint{box-shadow:0 0 0 4px #ffd34d}.ps-ask{flex:1;min-height:58px;border-radius:14px;border:2px dashed #0066cc;display:grid;place-items:center;font-size:17px;font-weight:700;color:var(--ac);text-align:center;padding:4px 8px;box-sizing:border-box}.tapme .ps-k,.tapme .ps-n{cursor:pointer}.tapme .ps-k .gc:not(.hi):not(.bk){animation:pstap 1.4s ease-in-out infinite!important}@keyframes pstap{50%{box-shadow:0 0 0 3px rgba(255,255,255,.75)}}.tapme .ps-n{padding:13px 12px;margin:0;background:rgba(0,0,0,.25);border-radius:14px}.shk{animation:psshk .45s!important}@keyframes psshk{20%,60%{margin-left:-9px}40%,80%{margin-left:9px}}' +
    '.ps-pl{position:absolute;inset:0;z-index:8;border:0;background:rgba(6,38,26,.5);color:#fff;font:inherit;cursor:pointer;display:grid;place-content:center;justify-items:center;gap:12px;width:100%}.ps-pl u{width:78px;height:78px;border-radius:50%;background:#0066cc;display:grid;place-items:center;text-decoration:none;font-size:30px;padding-left:5px;box-sizing:border-box;box-shadow:0 6px 22px rgba(0,0,0,.4)}.ps-pl b{font-size:21px}' +
    '.ps-q button{display:block;width:100%;text-align:left;min-height:52px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font-size:18px;font-weight:600;padding:10px 14px;margin:8px 0;cursor:pointer}.ps-q .ok{background:var(--gb);border-color:var(--g);color:var(--g)}.ps-q .no{background:var(--rb);border-color:var(--r);color:var(--r)}' +
    '.ps-l{display:grid;grid-template-columns:1fr;gap:6px;margin:12px 0}.ps-l button{display:flex;align-items:center;gap:12px;text-align:left;min-height:52px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:8px 12px;font-size:16px;font-weight:600;cursor:pointer}.ps-l u{flex:none;width:30px;height:30px;border-radius:50%;background:var(--bg);display:grid;place-items:center;text-decoration:none;font-size:14px}.ps-l .dn u{background:var(--g);color:#fff}.ps-l .cu{border-color:#0066cc;box-shadow:0 0 0 1px #0066cc}' +
    '.ps-gm{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.ps-gm button{min-height:96px;text-align:left;border-radius:16px;border:0;background:#126143;color:#fff;padding:14px;cursor:pointer;display:flex;flex-direction:column;gap:5px}.ps-gm b{font-size:19px}.ps-gm span{font-size:14px;line-height:1.35}' +
    '.pw{cursor:pointer;padding:9px 5px;margin:0 -5px;text-decoration:underline dotted var(--ac) 2px;text-underline-offset:3px}.pw-w{display:flex;flex-wrap:wrap;gap:8px}.pw-w button{min-height:44px;padding:6px 14px;border-radius:22px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:15px;font-weight:600;cursor:pointer}' +
    '.pw-d{position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:min(560px,100%);box-sizing:border-box;background:var(--card);color:var(--ink);border-radius:20px 20px 0 0;box-shadow:0 -8px 40px rgba(0,0,0,.3);padding:18px 18px calc(18px + env(safe-area-inset-bottom));z-index:90;animation:pwu .25s both}@keyframes pwu{from{transform:translate(-50%,100%)}}.pw-d h3{margin:0 0 4px;font-size:24px}.pw-d p{font-size:19px;line-height:1.4;margin:0 0 14px}.pw-d div{display:flex;gap:8px}.pw-d .btn{flex:1}' +
    '.od{display:flex;gap:5px;margin:8px 0 2px}.od i{width:18px;height:18px;border-radius:50%;background:var(--line)}.od i.on{background:#0066cc}' +
    '@media(max-width:859px){body.psc header{position:static!important}.ps-s{height:clamp(250px,42dvh,330px);--cw:42px;--ch:56px}.ps-x{padding:10px 14px 14px}.ps-cap{min-height:88px;margin:6px 0 8px}.ps-o button{font-size:13px}}' +
    '@media(min-width:860px){.ps-c{display:grid;grid-template-columns:1.25fr 1fr}.ps-s{height:450px;--cw:62px;--ch:86px;--cf:25px}.ps-x{padding:22px 24px;display:flex;flex-direction:column}.ps-cap{font-size:26px;flex:1;min-height:150px}.ps-l{grid-template-columns:1fr 1fr 1fr}.ps-t,.ps-n{font-size:16px}.ps-m{font-size:18px}.ps-g .f .gc{width:74px;height:104px;font-size:30px}}' +
    '@media(prefers-reduced-motion:reduce){.ps-c *{transition:none!important;animation:none!important}}';
  if (!document.getElementById('pscss')) { var st = document.createElement('style'); st.id = 'pscss'; st.textContent = CSS; document.head.append(st); }

  /* ---------- the full state of a scene ---------- */
  var KEEP = ['you', 'ray', 'stella', 'b', 'pot', 'bet', 'btn', 'out'];
  function state(l, n) { var o = {}; for (var i = 0; i <= n; i++) { var s = l.sc[i]; KEEP.forEach(function (k) { if (k in s) o[k] = s[k]; }); if (i < n && s.win) o.pot = 0; } var s1 = l.sc[n]; ['tag', 'hi', 'five', 'two', 'big', 'name', 'lv', 'col', 'win', 'ring', 's', 'tap', 'any', 'pick', 'seat', 'yes', 'yt', 'yb'].forEach(function (k) { o[k] = s1[k]; }); return o; }
  var P = { you: [[43, 85], [57, 85]], ray: [[11, 14], [23, 14]], stella: [[77, 14], [89, 14]], b: [[20, 56], [35, 56], [50, 56], [65, 56], [80, 56]] },
    NM = { you: [20, 85], ray: [17, 27], stella: [83, 27] }, TG = { you: [50, 71.5], ray: [22, 37], stella: [78, 37] }, MB = { you: [82, 85], ray: [37, 13], stella: [63, 13] }, PO = [50, 24], NAME = { you: 'You', ray: 'Ray', stella: 'Stella' };
  function pay(n) { D.chips += n; save(); var e = box && box.querySelector('.ps-ch b'); if (e) { count(e, D.chips - n, D.chips); var s0 = $('.ps-s'); if (s0) { var f = document.createElement('div'); f.className = 'ps-pay'; f.textContent = '+$' + n; s0.append(f); setTimeout(function () { f.remove(); }, 1300); } } sfx('win'); }
  var li = Math.min(D.at || 0, L.length - 1), si = 0, run = false, tok = 0, AU = null, VI = null, box = null, raf = 0, started = false, lastPot = 0, inQ = false;
  var $ = function (q) { return box && box.querySelector(q); };
  function at(e, p) { e.style.left = p[0] + '%'; e.style.top = p[1] + '%'; }
  function mk(c, p, html) { var e = document.createElement('div'); e.className = c; at(e, p); if (html != null) e.innerHTML = html; $('.ps-s').append(e); return e; }

  /* draws a scene; what was already on the table glides to its new place */
  function draw(o) {
    var S = $('.ps-s'), seen = {}, hi = (o.hi || '').split(' '), out = o.out || [], covered = o.five || o.two || o.big;
    S.querySelectorAll('.ps-t,.ps-g,.ps-n,.ps-b').forEach(function (e) { e.remove(); });
    var delay = 0;
    ['you', 'ray', 'stella', 'b'].forEach(function (w) {
      if (w !== 'b' && o[w]) mk('ps-n', NM[w], NAME[w] + (o.btn === w ? ' <span class="d' + (o.ring === 'btn' ? ' rg' : '') + '" title="Dealer">D</span>' : '')).dataset.n = w;
      if (w === 'b' && (o.you || o.b)) P.b.forEach(function (p) { mk('ps-b', p); });
      (o[w] ? o[w].split(' ') : []).forEach(function (c, i) {
        var id = w + i, e = S.querySelector('[data-c="' + id + '"]'), fresh = !e, small = w === 'ray' || w === 'stella'; seen[id] = 1;
        if (fresh) { e = document.createElement('div'); e.className = 'ps-k'; e.dataset.c = id; at(e, [50, -14]); if (small) e.style.setProperty('--z', '.8'); S.append(e); }
        if (e.dataset.v !== c) { e.innerHTML = gc(c === 'b' ? 'b' : cs(c)[0]); if (!fresh) { e.classList.remove('turn'); void e.offsetWidth; e.classList.add('turn'); } e.dataset.v = c; }
        var on = c !== 'b' && hi.indexOf(c) >= 0; e.classList.toggle('lit', on); e.firstChild.classList.toggle('hi', on); e.classList.toggle('dim', !!o.hi && !on && c !== 'b' && !covered); e.classList.toggle('gone', out.indexOf(w) >= 0);
        if (fresh && started && delay < 3) setTimeout(function () { sfx('card'); }, delay * 110 + 80); if (fresh) { e.style.transitionDelay = (delay++ * 110) + 'ms'; void e.offsetWidth; requestAnimationFrame(function () { at(e, P[w][i]); }); setTimeout(function () { e.style.transitionDelay = ''; }, 1500); } else at(e, P[w][i]); }); });
    S.querySelectorAll('.ps-k').forEach(function (e) { if (!seen[e.dataset.c]) e.remove(); });
    /* money */
    var bet = o.bet || {};
    ['you', 'ray', 'stella'].forEach(function (w) { var e = S.querySelector('[data-m="' + w + '"]'), v = bet[w] || 0;
      if (v) { if (!e) { e = mk('ps-m', NM[w], ''); e.dataset.m = w; e.style.opacity = 0; void e.offsetWidth; if (started) sfx('chip'); } e.innerHTML = '<u></u>$' + v; e.style.opacity = 1; requestAnimationFrame(function () { at(e, MB[w]); }); }
      else if (e) { e.removeAttribute('data-m'); at(e, PO); e.style.opacity = 0; setTimeout(function () { e.remove(); }, 750); } });
    var pt = S.querySelector('.ps-pot'), total = o.pot || 0; if (!pt) { pt = mk('ps-pot', PO, '<u></u><small>Pot</small> <span></span>'); }
    pt.classList.toggle('rg', o.ring === 'pot'); pt.style.opacity = total ? 1 : 0; at(pt, o.win ? [84, 85] : PO); count(pt.querySelector('span'), lastPot, total); lastPot = total;
    Object.keys(o.tag || {}).forEach(function (w) { mk('ps-t', TG[w], esc(o.tag[w])).dataset.t = w; });
    if (covered) { var h = '', f = function (s, c) { return '<div class="f ' + (c || '') + '">' + s.split(' ').map(function (k) { return gc(cs(k)[0], hi.indexOf(k) >= 0 ? 'nw hi' : 'nw'); }).join('') + '</div>'; }, m;
      if (o.five) h = '<div class="nm">' + o.name + '</div>' + f(o.five) + '<div class="lv" aria-label="Strength ' + o.lv + ' of 9">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<i class="' + (i <= o.lv ? 'on' : '') + '"></i>'; }).join('') + '</div>';
      else if (o.two) h = f(o.two, 'w2') + '<div class="nm pill ' + o.col + '">' + o.name + '</div>';
      else if (o.big === 'pot') h = '<div class="pl">' + '<u></u>'.repeat(9) + '</div><b>The pot</b>';
      else if (typeof o.big === 'string' && (m = o.big.match(/^dots:(\d)\/(\d+):(\w)$/))) h = '<div class="ds">' + dots(+m[1], +m[2], m[3]) + '</div><span>' + (m[3] === 'r' ? 'Fold ' + m[1] + ' of ' + m[2] : 'Win ' + m[1] + ' time in ' + m[2]) + '</span>';
      else h = '<b>' + o.big[0] + '</b><span>' + o.big[1] + '</span>';
      var g = document.createElement('div'); g.className = 'ps-g'; g.innerHTML = h; g.querySelectorAll('.nw,.ds i,.pl u').forEach(function (e, i) { e.style.animationDelay = i * 90 + 'ms'; }); S.append(g); } }
  function dots(n, m, c) { var h = ''; for (var i = 0; i < m; i++) h += '<i class="' + (i < n ? c : '') + '"></i>'; return h; }
  function count(e, a, b) { if (a === b) { e.textContent = '$' + b; return; } var t0 = performance.now(), my = e.dataset.t = String(Math.random()); (function f(t) { if (e.dataset.t !== my) return; var k = Math.min(1, Math.max(0, (t - t0) / 700)); e.textContent = '$' + Math.round(a + (b - a) * k); if (k < 1) requestAnimationFrame(f); })(t0); }

  /* ---------- voice ---------- */
  function idx() { if (VI) return Promise.resolve(); return fetch('voice/index.json').then(function (r) { return r.json(); }).then(function (j) { VI = {}; j.k.forEach(function (k) { VI[k] = 1; }); }).catch(function () { VI = {}; }); }
  function hush() { tok++; cancelAnimationFrame(raf); if (AU) { AU.onended = AU.onerror = null; AU.pause(); } }
  function stop() { document.body.classList.remove('psc'); hush(); run = false; started = false; }
  function say(t, cap, done) { hush(); var my = tok, w = cap ? [].slice.call(cap.querySelectorAll('i')) : [], len = w.map(function (e) { return e.textContent.length + (/[.?!:]$/.test(e.textContent.trim()) ? 7 : /,$/.test(e.textContent.trim()) ? 3 : 1); }), sum = len.reduce(function (a, b) { return a + b; }, 0);
    if (cap) { cap.classList.remove('all'); w.forEach(function (e) { e.className = ''; }); }
    var end = function (ok) { if (my !== tok) return; cancelAnimationFrame(raf); if (cap) { cap.classList.add('all'); w.forEach(function (e) { e.className = ''; }); } if (done) done(ok); };
    idx().then(function () { if (my !== tok) return; if (D.mute || !VI[vkey(t)]) return end(false); AU = AU || new Audio(); AU.src = 'voice/' + vkey(t) + '.mp3'; AU.defaultPlaybackRate = AU.playbackRate = D.slow ? .8 : 1; AU.preservesPitch = true; AU.onended = function () { end(true); }; AU.onerror = function () { end(false); };
      var f = function () { if (my !== tok) return; var p = AU.duration ? AU.currentTime / AU.duration * sum : 0, a = 0; w.forEach(function (e, i) { e.className = a + len[i] < p ? 'on' : a <= p ? 'nw' : ''; a += len[i]; }); raf = requestAnimationFrame(f); };
      AU.play().then(function () { if (my === tok) { AU.playbackRate = D.slow ? .8 : 1; f(); } }).catch(function () { end(false); }); }); }

  /* ---------- the player ---------- */
  function mount(b) { box = b; started = false; run = false; inQ = false; si = 0; shell(); }
  function shell() { var l = L[li]; hush(); lastPot = 0; inQ = false;
    box.innerHTML = '<div class="card ps-c"><div class="ps-s" role="img" aria-label="Poker table"></div><div class="ps-x"><div class="muted">Lesson ' + (li + 1) + ' of ' + L.length + '<span class="ps-ch">Your chips <b>$' + D.chips + '</b></span></div><div style="font-weight:700;font-size:18px">' + l.t + '</div><div class="ps-in"></div></div></div>';
    if (!started) { scene(true); $('.ps-s').querySelectorAll('.ps-g').forEach(function (e) { e.remove(); }); var p = document.createElement('button'); p.className = 'ps-pl'; p.type = 'button'; p.setAttribute('aria-label', 'Play lesson ' + (li + 1)); p.innerHTML = '<u>▶</u><b>Play lesson ' + (li + 1) + '</b><span>' + l.t + '</span>'; p.onclick = function () { started = true; run = true; p.remove(); scene(); top0(); }; $('.ps-s').append(p); } else scene(); list(); }
  function scene(still) { var l = L[li], o = state(l, si), my; draw(o);
    $('.ps-in').innerHTML = '<div class="ps-pg" style="margin-top:10px" aria-hidden="true">' + l.sc.map(function (_, i) { return '<i class="' + (i <= si ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="ps-cap" aria-live="polite">' + o.s.split(' ').map(function (w) { return '<i>' + esc(w) + '</i>'; }).join(' ') + '</div><div class="ps-ct"><button type="button" data-p="b">‹ Back</button><button type="button" class="p" data-p="r"></button><button type="button" data-p="n">Next ›</button></div><div class="ps-o"><button type="button" data-p="a">↻ Say it again</button><button type="button" data-p="s" aria-pressed="' + D.slow + '">Slower voice</button><button type="button" data-p="m" aria-pressed="' + D.mute + '">No voice</button></div>';
    $('.ps-in').onclick = click; lab(); doing(o); if (still) { $('.ps-cap').classList.add('all'); return; } talk(); }
  function lab() { var r = $('[data-p=r]'); if (r) r.textContent = run ? '⏸ Pause' : '▶ Play'; }
  function talk() { var o = L[li].sc[si], cap = $('.ps-cap'); say(o.s, cap, function (ok) { if (needs()) return; if (!run) return; if (!ok) { var my0 = tok; setTimeout(function () { if (my0 === tok && run) step(1); }, 1800 + o.s.length * 60); return; } var my = tok; setTimeout(function () { if (my === tok && run) step(1); }, 750); }); }
  /* steps the learner does: tap cards, tap a player, or choose a move */
  var solved = false, tries = 0, got = [];
  function needs() { var s = L[li].sc[si]; return !solved && !!(s.tap || s.pick || s.seat); }
  function doing(o) { solved = false; tries = 0; got = []; var S = $('.ps-s'), c = $('.ps-ct'); S.onclick = null; S.classList.remove('tapme'); if (!o.tap && !o.pick && !o.seat) return;
    if (o.pick) { var ord = o.pick.map(function (_, i) { return i; }); if (Math.random() < .5) ord.reverse(); c.className = 'ps-mv'; c.innerHTML = ord.map(function (i) { return '<button type="button" data-m1="' + i + '">' + esc(o.pick[i]) + '</button>'; }).join(''); }
    else { c.className = 'ps-mv'; c.innerHTML = '<div class="ps-ask">👆 ' + (o.tap ? (o.any ? 'Tap the best cards on the table' : 'Tap 2 cards on the table') : 'Tap a player on the table') + '</div>'; S.classList.add('tapme');
      S.onclick = function (e) { if (solved) return; var k = e.target.closest('.ps-k'), n = e.target.closest('.ps-n'), w = k ? k.dataset.c.replace(/\d$/, '') : n ? n.dataset.n : ''; if (o.seat) { if (w && w !== 'b') w === o.seat ? right(o) : wrong(k || n, o); return; } if (!k) return; var v = k.dataset.v, T = o.tap.split(' ');
        if (T.indexOf(v) < 0) return wrong(k, o); if (o.any) { T.forEach(lit); return right(o); } if (got.indexOf(v) < 0) { got.push(v); lit(v); sfx('chip'); } if (got.length === T.length) right(o); }; } }
  function lit(v) { var e = $('.ps-s').querySelector('.ps-k[data-v="' + v + '"]'); if (e) { e.classList.add('lit'); e.firstChild.classList.add('hi'); } }
  function wrong(e, o) { tries++; sfx('no'); if (e) { e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); setTimeout(function () { e.classList.remove('shk'); }, 500); }
    var a = $('.ps-ask'); if (a) a.textContent = tries < 2 ? 'Not that one. Try again.' : 'Look at the yellow one.'; if (tries >= 2) { if (o.tap) lit(o.tap.split(' ').filter(function (v) { return got.indexOf(v) < 0; })[0]); if (o.seat) { var n = $('.ps-n[data-n="' + o.seat + '"]'); if (n) n.style.color = '#ffd34d'; } if (o.pick) { var g = $('[data-m1="0"]'); if (g) g.classList.add('hint'); } } }
  function right(o) { solved = true; $('.ps-s').classList.remove('tapme'); if (o.yt || o.yb) { S1(o); } pay(tries ? 5 : 10); var c = $('.ps-mv'), cap = $('.ps-cap'); cap.innerHTML = o.yes.split(' ').map(function (w) { return '<i>' + esc(w) + '</i>'; }).join(' '); cap.style.color = 'var(--g)'; c.className = 'ps-ct'; c.innerHTML = '<button type="button" data-p="b">‹ Back</button><button type="button" class="p" data-p="n" style="grid-column:span 2">Next ›</button>'; run = true;
    say(o.yes, cap, function (ok) { if (!ok && !D.mute) return; var my = tok; setTimeout(function () { if (my === tok && run) step(1); }, ok ? 700 : 2200); }); }
  function S1(o) { var S = $('.ps-s'), st = state(L[li], si); if (o.yt) { S.querySelectorAll('.ps-t').forEach(function (e) { if (e.dataset.t === 'you') e.remove(); }); mk('ps-t', TG.you, esc(o.yt)); } if (o.yb) { var w = 'you', v = o.yb.you, e = S.querySelector('[data-m="you"]'); if (!e && v) { e = mk('ps-m', NM[w], '<u></u>$' + v); e.dataset.m = w; void e.offsetWidth; at(e, MB[w]); sfx('chip'); } } }
  function step(d) { if (si + d < 0) return; if (si + d >= L[li].sc.length) return quiz(); si += d; scene(); }
  function click(e) { var m1 = e.target.closest('[data-m1]'); if (m1) { var o1 = state(L[li], si); if (!started) { var p1 = $('.ps-pl'); if (p1) p1.remove(); started = true; } if (solved) return; return +m1.dataset.m1 === 0 ? right(o1) : (m1.classList.add('bad'), wrong(m1, o1)); } var b = e.target.closest('[data-p]'); if (!b) return; var k = b.dataset.p; var pl = $('.ps-pl'); if (pl) { pl.remove(); started = true; }
    if (k === 'b') step(-1); else if (k === 'a' && solved) say(L[li].sc[si].yes, $('.ps-cap')); else if (k === 'n') step(1); else if (k === 'a') talk();
    else if (k === 'r') { run = !run; lab(); if (run) talk(); else { hush(); $('.ps-cap').classList.add('all'); } }
    else if (k === 's') { D.slow = !D.slow; save(); b.setAttribute('aria-pressed', D.slow); talk(); } else if (k === 'm') { D.mute = !D.mute; save(); b.setAttribute('aria-pressed', D.mute); talk(); } }
  function quiz() { var l = L[li], q = l.q, ord = q.a.map(function (_, i) { return i; }), S = $('.ps-s'); inQ = true; for (var i = ord.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
    var g = document.createElement('div'); g.className = 'ps-g'; S.querySelectorAll('.ps-g').forEach(function (e) { e.remove(); }); g.style.background = 'rgba(8,48,33,.93)'; g.innerHTML = q.cards ? '<span>Your cards</span><div class="f">' + q.cards.split(' ').map(function (c) { return gc(cs(c)[0], 'nw'); }).join('') + '</div>' + (q.mid ? '<span>In the middle</span><div class="f">' + q.mid.split(' ').map(function (c) { return gc(cs(c)[0], 'nw'); }).join('') + '</div>' : '') : '<b>Your turn</b><span>One question</span>'; S.append(g);
    $('.ps-in').innerHTML = '<div class="ps-cap" style="min-height:0">' + q.q.split(' ').map(function (w) { return '<i>' + esc(w) + '</i>'; }).join(' ') + '</div><div class="ps-q">' + ord.map(function (i) { return '<button type="button" data-i="' + i + '">' + esc(q.a[i]) + '</button>'; }).join('') + '</div><div class="ps-r" aria-live="polite"></div>';
    say(q.q, $('.ps-cap')); $('.ps-in').onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) { var ok = +b.dataset.i === q.c; b.className = ok ? 'ok' : 'no'; if (!ok) { sfx('no'); $('.ps-r').innerHTML = '<p style="font-size:17px;margin:4px 0">Not this one. Try again.</p>'; return; }
        box.querySelectorAll('.ps-q button').forEach(function (z) { z.disabled = true; }); if (D.done.indexOf(l.id) < 0) D.done.push(l.id); D.at = Math.min(li + 1, L.length - 1); save(); list(); if (!q.paid) { q.paid = 1; pay(20); } else sfx('win');
        $('.ps-r').innerHTML = '<p class="ps-w" style="font-size:18px;line-height:1.4;margin:4px 0 12px">' + q.why.split(' ').map(function (w) { return '<i style="font-style:normal">' + esc(w) + '</i>'; }).join(' ') + '</p><button type="button" class="btn wide" data-nx>' + (li < L.length - 1 ? 'Next lesson: ' + L[li + 1].t : 'Sit at a real table') + '</button><button type="button" class="btn ghost wide" data-ag style="margin-top:8px">Watch this lesson again</button>'; say(q.why); return; }
      if (e.target.closest('[data-ag]')) return open(li, 0); if (e.target.closest('[data-nx]')) { if (li < L.length - 1) return open(li + 1, 0); hush(); x.sit(); } }; }
  function top0() { if (!box) return; document.body.classList.add('psc'); setTimeout(function () { var y = box.getBoundingClientRect().top; if (innerWidth < 860) scrollTo({ top: scrollY + y - 6, behavior: 'smooth' }); else if (y < 0 || y > innerHeight * .5) scrollTo({ top: Math.max(0, scrollY + y - 120), behavior: 'smooth' }); }, 30); }
  function open(l, s) { li = l; si = s || 0; D.at = li; save(); started = true; run = true; shell(); top0(); }
  function list() { var e = x.list(); if (!e) return; e.className = 'ps-l'; e.innerHTML = L.map(function (l, i) { var d = D.done.indexOf(l.id) >= 0; return '<button type="button" data-l="' + i + '" class="' + (d ? 'dn ' : '') + (i === li ? 'cu' : '') + '"><u>' + (d ? '✓' : i + 1) + '</u>' + l.t + '</button>'; }).join(''); e.onclick = function (v) { var b = v.target.closest('[data-l]'); if (b) open(+b.dataset.l, 0); }; }

  /* ---------- two quick games, ten rounds each ---------- */
  var RK = '23456789TJQKA', SU = 'shdc', HN = ['High card', 'One pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'], gm = null;
  function cn(c) { return RK[PE.rank(c)] + SU[PE.suit(c)]; }
  function beat(a, b) { return a === b ? 'The same kind of hand. The higher cards win.' : HN[a] + ' beats ' + HN[b].charAt(0).toLowerCase() + HN[b].slice(1) + '.'; }
  function start(k) { hush(); run = false; gm = { k: k, n: 0, ok: 0, row: 0, top: 0 }; started = true; round(); top0(); }
  function round() { var g = gm, t = 0, o, want = Math.random() < .5; g.n++; if (g.n > 10) return fin();
    do { var d = PE.shuffle(PE.deck()); if (g.k === 'who') { g.A = [d[0], d[1]]; g.B = [d[2], d[3]]; g.M = d.slice(4, 9); g.a = PE.eval7(g.A.concat(g.M)); g.b = PE.eval7(g.B.concat(g.M)); } else { g.A = [d[0], d[1]]; g.f = 0; var q = x.first(g.A); g.go = q; } t++; } while (t < 400 && (g.k === 'who' ? g.a.score === g.b.score || (g.a.cat === g.b.cat && (g.n < 5 || Math.random() < .75)) || Math.max(g.a.cat, g.b.cat) < (g.n % 3) : g.go == null || g.go !== want));
    lastPot = 0; o = g.k === 'who' ? { you: g.A.map(cn).join(' '), ray: g.B.map(cn).join(' '), b: g.M.map(cn).join(' ') } : { two: g.A.map(cn).join(' '), name: '?', col: 'a', hi: '' };
    box.innerHTML = '<div class="card ps-c"><div class="ps-s"></div><div class="ps-x"><div class="muted">' + (g.k === 'who' ? 'Who wins?' : 'Play or fold?') + ' Round ' + g.n + ' of 10<span class="ps-ch">Your chips <b>$' + D.chips + '</b></span></div><div class="ps-pg" style="margin-top:10px">' + '0123456789'.split('').map(function (i) { return '<i class="' + (+i < g.n ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="ps-in"><div class="ps-cap all" style="min-height:0">' + (g.k === 'who' ? 'Who has the better hand?' : 'You are the first to choose. Good enough to play?') + '</div><div class="ps-mv">' + (g.k === 'who' ? '<button data-g="1">You</button><button data-g="0">Ray</button>' : '<button data-g="1">Play</button><button data-g="0">Fold</button>') + '</div><div class="ps-r"></div></div><button type="button" class="btn ghost" data-lv style="margin-top:12px">‹ Back to the lessons</button></div></div>';
    draw(o); box.querySelector('.ps-x').onclick = function (e) { if (e.target.closest('[data-lv]')) { gm = null; started = false; si = 0; return shell(); } if (e.target.closest('[data-gn]')) return round(); var b = e.target.closest('[data-g]'); if (!b || b.disabled) return; ans(+b.dataset.g, b, o); }; }
  function ans(v, b, o) { var g = gm, win = g.k === 'who' ? (g.a.score > g.b.score ? 1 : 0) : (g.go ? 1 : 0), ok = v === win, tx, sp; box.querySelectorAll('[data-g]').forEach(function (z) { z.disabled = true; z.style.opacity = +z.dataset.g === win ? 1 : .45; }); if (!ok) b.classList.add('bad');
    if (g.k === 'who') { var W = win ? g.a : g.b, Z = win ? g.b : g.a, all = (win ? g.A : g.B).concat(g.M), bst = x.best5(all); sp = beat(W.cat, Z.cat); tx = 'You: ' + HN[g.a.cat].toLowerCase() + '. Ray: ' + HN[g.b.cat].toLowerCase() + '. <b>' + sp + '</b>'; o.hi = bst.map(cn).join(' '); o.tag = {}; o.tag[win ? 'you' : 'ray'] = HN[W.cat]; draw(o); }
    else { sp = g.go ? 'Good enough. Raise.' : 'Not good enough. Fold.'; tx = '<b>' + sp + '</b> ' + x.firstWhy(g.A); o.name = g.go ? 'Play' : 'Fold'; o.col = g.go ? 'g' : 'r'; draw(o); }
    if (ok) { g.ok++; g.row++; g.top = Math.max(g.top, g.row); pay(g.row >= 3 ? 10 : 5); } else { g.row = 0; sfx('no'); }
    box.querySelector('.ps-r').innerHTML = '<p style="font-size:18px;line-height:1.4;margin:12px 0">' + (ok ? (g.row >= 3 ? '🔥 ' + g.row + ' in a row! ' : 'Right! ') : 'Not this time. ') + tx + '</p><button type="button" class="btn wide" data-gn>' + (g.n < 10 ? 'Next' : 'See my score') + '</button>'; say(sp); }
  function fin() { var g = gm, old = D.best[g.k] || 0; D.best[g.k] = Math.max(old, g.ok); save(); box.innerHTML = '<div class="card ps-c"><div class="ps-s"></div><div class="ps-x"><h2 style="margin-top:0">' + (g.ok >= 9 ? 'Excellent!' : g.ok >= 7 ? 'Very good!' : g.ok >= 5 ? 'Good start' : 'Keep going') + '</h2><p style="font-size:19px;line-height:1.45">' + g.ok + ' of 10 right. Best run: ' + g.top + ' in a row. ' + (g.ok > old && old ? 'That is your new record.' : old ? 'Your record is ' + D.best[g.k] + '.' : '') + '</p><button type="button" class="btn wide" data-again>Play again</button><button type="button" class="btn ghost wide" data-lv style="margin-top:8px">‹ Back to the lessons</button></div></div>'; draw({ big: [g.ok + ' of 10', '$' + D.chips + ' in chips'] }); if (g.ok >= 7) sfx('win'); box.querySelector('.ps-x').onclick = function (e) { if (e.target.closest('[data-again]')) start(g.k); else if (e.target.closest('[data-lv]')) { gm = null; started = false; si = 0; shell(); } }; }
  function games() { return '<div class="ps-gm"><button type="button" data-gs="who"><b>🏆 Who wins?</b><span>Two hands. Tap the winner. Ten rounds.' + (D.best.who ? ' Record: ' + D.best.who + ' of 10.' : '') + '</span></button><button type="button" data-gs="pf"><b>🃏 Play or fold?</b><span>Two cards. Are they good enough? Ten rounds.' + (D.best.pf ? ' Record: ' + D.best.pf + ' of 10.' : '') + '</span></button></div>'; }

  /* ---------- poker words: tap to see and hear, on every page ---------- */
  function word(k) { var w = WD.filter(function (q) { return q[0] === k; })[0]; if (!w) return; closeW(); x.quiet(); var d = document.createElement('div'); d.className = 'pw-d'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', w[2]); d.innerHTML = '<h3>' + w[2] + '</h3><p>' + w[3] + '</p><div>' + (w[4] ? '<button type="button" class="btn ghost" data-show>▶ Show me</button>' : '') + '<button type="button" class="btn" data-x>OK</button></div>'; document.body.append(d); run = false; lab(); say(w[2] + '. ' + w[3]);
    d.onclick = function (e) { if (e.target.closest('[data-show]')) { closeW(); x.show(function () { var i = L.findIndex(function (l) { return l.id === w[4]; }); open(i, Math.max(0, L[i].sc.findIndex(function (q) { return q.w === k; }))); }); } else if (e.target.closest('[data-x]')) { hush(); closeW(); } }; }
  function closeW() { var d = document.querySelector('.pw-d'); if (d) d.remove(); }
  document.addEventListener('click', function (e) { var w = e.target.closest('[data-w0]'); if (w) { e.preventDefault(); e.stopPropagation(); word(w.dataset.w0); } else if (!e.target.closest('.pw-d')) closeW(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { hush(); closeW(); } });
  /* marks each poker word once per block, and draws "3 times in 10" as dots */
  function mark(root) { root.querySelectorAll('.pr span,.pk p,.gr,.lesson p,.pk-h+p,#gans>p').forEach(function (b) { if (b.dataset.pw || b.closest('button,.ps-c,details,.pw,.gsr')) return; b.dataset.pw = 1; var had = {}, T = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n, N = [];
      while ((n = T.nextNode())) if (!n.parentNode.closest('button,.mc,.gc,.mcs')) N.push(n);
      var tx = b.textContent;
      N.forEach(function (n) { var hits = []; WD.forEach(function (w) { if (had[w[0]]) return; var m = w[1].exec(n.nodeValue); if (m && !hits.some(function (h) { return m.index < h[1] && m.index + m[0].length > h[0]; })) { hits.push([m.index, m.index + m[0].length, w[0]]); had[w[0]] = 1; } }); hits.sort(function (p, q) { return q[0] - p[0]; }).slice(-3).forEach(function (h) { var r = n.splitText(h[0]); r.splitText(h[1] - h[0]); var s = document.createElement('span'); s.className = 'pw'; s.dataset.w0 = h[2]; s.setAttribute('role', 'button'); s.tabIndex = 0; r.parentNode.insertBefore(s, r); s.append(r); }); });
      var m = /(\d) times? in (\d+)\b/.exec(tx); if (m && +m[2] <= 10 && +m[1] < +m[2] && b.closest('.pk')) { var o = document.createElement('div'); o.className = 'od'; o.setAttribute('aria-hidden', 'true'); o.innerHTML = dots(+m[1], +m[2], 'on'); b.append(o); } }); }
  function watch(root) { var t = 0, f = function () { t = 0; mark(root); }; new MutationObserver(function () { if (!t) t = setTimeout(f, 30); }).observe(root, { childList: true, subtree: true }); mark(root); }
  function words() { return '<div class="pw-w">' + WD.map(function (w) { return '<button type="button" data-w0="' + w[0] + '">' + w[2] + '</button>'; }).join('') + '</div>'; }
  function lines() { var o = []; L.forEach(function (l) { l.sc.forEach(function (s) { o.push(s.s); if (s.yes) o.push(s.yes); }); o.push(l.q.q, l.q.why); }); WD.forEach(function (w) { o.push(w[2] + '. ' + w[3]); }); for (var a = 0; a < 9; a++) for (var b = 0; b <= a; b++) o.push(beat(a, b)); o.push('Who has the better cards right now?', 'Good enough. Raise.', 'Not good enough. Fold.'); return o; }
  return { games: games, start: start, mount: mount, stop: stop, lines: lines, words: words, watch: watch, L: L, state: state, done: function () { return D.done.length; } };
};
