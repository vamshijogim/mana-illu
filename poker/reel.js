/* Slot machines for practice: the rules and the reels only, no screen. One spin is worked out completely here; slots.js plays it back.
   Real published reels: Cleopatra and Blazing Sevens (wizardofodds.com). All other reels are ours, set to the published return, because the makers do not publish theirs. */
(function (root) {
  var L30 = '11111 00000 22222 01210 21012 10001 12221 00122 22100 12101 10121 01110 21112 01010 21212 11011 11211 00200 22022 02220 20002 10101 12121 02020 20202 00022 22000 01012 21210 11012'.split(' ').map(function (s) { return s.split('').map(Number); });
  var SH = [[0, 0, 0, 0, 0], [0, 1, 0, 1, 0], [0, 1, 1, 1, 0], [0, 1, 2, 1, 0], [0, 0, 1, 0, 0]], tall = (function () { var o = []; SH.forEach(function (s, k) { (k ? [1, -1] : [1]).forEach(function (d) { for (var r = 0; r < 8; r++) { var l = s.map(function (v) { return r + v * d; }); if (Math.min.apply(0, l) >= 0 && Math.max.apply(0, l) < 8) o.push(l); } }); }); o = o.slice(0, 60);
    for (var x = 8; x < 12; x++) [[0, 0, 0, 0, 0], [1, 0, 1, 0, 1], [0, 1, 0, 1, 0], [0, 1, 1, 1, 0], [1, 0, 0, 0, 1], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 0, 0], [1, 1, 0, 1, 1], [1, 1, 0, 0, 0]].forEach(function (s) { o.push(s.map(function (v) { return x - v; })); }); return o; })();
  var G = {
    zeus: { id: 'zeus', n: 'Zeus', kind: 'lines', rows: 3, L: L30, lines: 30, opt: [1, 10, 20, 30], rtp: 95.97, wild: 'W', scat: 'B', wn: 'Temple', sn: 'Lightning', ord: 'ZPSHVLGIR', free: { 3: 10, 4: 25, 5: 100 },
      pay: { Z: [4, 50, 200, 500], P: [0, 40, 150, 400], S: [0, 30, 100, 350], H: [0, 30, 100, 350], V: [0, 20, 100, 250], L: [0, 20, 100, 250], G: [0, 15, 75, 200], I: [0, 15, 75, 200], R: [0, 5, 50, 150] },
      r: ['VLHVISRVRHIRLHSZZRGPGVGSBVGPISIWI', 'WGRVRLISIRVRLIPSRPLHVHVIRLHZZZRSBIVGVI', 'GPISRGRGVIGHIBPHRGPLRSRGZZZVRLHVGHLWWLRL', 'LPZZSPGSISVBSIRWGSLIVIGRHIGLHS', 'RLGRISRPLVIHSZZZZWWPLGBRGHVILG'],
      f: ['RSVILHVGVIBVGWWWHRSGLHSGPZZIRISRIVP', 'VWWWRILIVSRPLHVLSVBIVHRIRPGRZZZIRSGHLRVI', 'PHGVRLBLVILRGSWWWWRHGIVGRPILGHGPLSRGRZZZRH', 'GSIHIGRSLGVIVSRZZLSPBSHSILIGPWWW', 'ZZZZGSHLRLGRBGRHIPLPSWWWWVRILIGV'] },
    kronos: { id: 'kronos', n: 'Kronos', kind: 'lines', rows: 3, L: L30, lines: 20, opt: [1, 10, 20], both: 1, rtp: 95.94, wild: 'W', scat: 'B', wn: 'Lion', sn: 'Medallion', ord: 'KMPTNshcd', free: { 3: 10, 4: 25, 5: 100 },
      pay: { K: [0, 40, 200, 750], M: [0, 20, 150, 600], P: [0, 30, 100, 600], T: [0, 20, 75, 400], N: [0, 20, 50, 400], s: [0, 10, 40, 400], h: [0, 5, 25, 200], c: [0, 5, 20, 100], d: [0, 5, 20, 100] }, own: 'shcd',
      r: ['PhNdhNcdNcshMKKdsThdhBTcdMcPdhT', 'hKKKsNdMdMWWchNBsTPNdTdchNdTsPc', 'WWcNcTsdNdhNhdTNscsKKKTcdcMhdPcMdMdPTsBsh', 'dThKKKchdsMhBPcWPNcMshchscNdNdPcsTc', 'NsTcMsdsMTPhdcshPcdTcNTBhdKKchcd'],
      f: ['dhcsdKKcsdhMTdNMcNBdhNPhcThdhPT', 'WWWWPcMNdTdcsdhKKKhBTNsMNPNscdThd', 'PcBchdMTMTsTscNdcdNdshNcsdKKKdcdTsWWWWPNhMh', 'chTdBPchdchPcNsMsdPcTcdNshMhsNWWWcKKK', 'hdchPhMcNTKKcscBPdsdcTdcTMdNsThs'] },
    unleashed: { id: 'unleashed', n: 'Kronos Unleashed', kind: 'tall', rows: 8, L: tall, lines: 60, cost: 40, opt: [60], rtp: 95.86, wild: 'W', scat: 'B', wn: 'Temple', sn: 'Lion sun', ord: 'KPVHaqjt', bothK: 1, pay: {}, r: [], f: [] },
    link: { id: 'link', n: 'Zeus Power Link', kind: 'link', rows: 3, L: L30, lines: 25, cost: 50, opt: [25], rtp: 0, wild: 'W', scat: 'B', wn: 'Temple', sn: 'Lightning', ord: 'ZPSHaqjt', free: { 3: 6, 4: 6, 5: 6 }, pay: {}, r: [], f: [] },
    cleo: { id: 'cleo', n: 'Cleopatra', kind: 'lines', rows: 3, L: L30, lines: 20, opt: [1, 5, 10, 20], rtp: 95.03, wild: 'W', dbl: 1, scat: 'B', wn: 'Cleopatra', sn: 'Sphinx', ord: 'WSFGOEAKQJT9', free: { 3: 15, 4: 15, 5: 15 }, mult: 3, scPay: { 2: 2, 3: 5, 4: 20, 5: 100 }, cap: 180,
      pay: { W: [10, 200, 2000, 10000], S: [2, 25, 100, 750], F: [2, 25, 100, 750], G: [0, 15, 100, 400], O: [0, 10, 75, 250], E: [0, 10, 50, 250], A: [0, 10, 50, 125], K: [0, 5, 50, 100], Q: [0, 5, 25, 100], J: [0, 5, 25, 100], T: [0, 5, 25, 100], 9: [2, 5, 25, 100] },
      r: ['EQTGJAOTQF9TBQJWQAFKSQEKOTS9GT', 'QJGQAWQJE9QGKSJFTS9BAOTKFJQEJO', 'K9ETGKJWQTG9JSATOAKS9TFQ9OKE9B', 'K9EAFJSTOJGQEJTOAQBTKGJO9AF9AW', 'GTJFKTWK9STEAJB9AOQAOTEQG9WJFQKEJTGQO9SA9'] },
    blaze: { id: 'blaze', n: 'Blazing Sevens', kind: 'lines', rows: 3, L: L30, lines: 9, opt: [1, 5, 9], coins: 3, rtp: 89.09, ord: 'F7X321$bY', mix: { X: 'F7', Y: '321' }, wn: '', sn: '',
      pays: [null, { $: [0, 20, 50, 100], b: [0, 10, 25, 75], 3: [0, 30, 150, 300], 2: [0, 20, 100, 200], 1: [0, 10, 50, 100], Y: [0, 5, 10, 30] }, { F: [0, 200, 500, 7500], 7: [0, 50, 150, 300], X: [0, 25, 80, 200] }, { F: [0, 500, 2000, 20000], 7: [0, 100, 300, 600], X: [0, 50, 160, 400] }],
      r: ['2D1B27DB372B1D3B273F2B3D71B73BD372B1D73B', 'DFB7D2B17D1B2D3BD71B2D1FDBF3DB2D371F2BF7', '7DB3FB2DB27DB1DBF1D3B27DF2BFD3B17D1B7FD2', '7D2B3D72BF3DF173F1BD27B3F1BD1F3B1D71B2D1', '2F37B2F173BF73FDBF2DBF1DB1F7BF2B7F2D3FBD'].map(function (s) { return s.replace(/D/g, '$').replace(/B/g, 'b'); }) }
  };
  [2, 3].forEach(function (c) { G.blaze.pays[c] = Object.assign({}, G.blaze.pays[1], G.blaze.pays[c]); });
  G.unleashed.pay = /*KU*/{ K: [0, 15, 40, 150], P: [0, 12, 30, 100], V: [0, 10, 25, 75], H: [0, 10, 25, 75], a: [0, 5, 12, 40], q: [0, 4, 10, 30], j: [0, 4, 10, 30], t: [0, 4, 8, 25] }/*KU*/;
  G.link.pay = { Z: [0, 50, 250, 1000], P: [0, 40, 150, 500], S: [0, 40, 125, 400], H: [0, 40, 125, 400], a: [0, 25, 60, 150], q: [0, 20, 50, 125], j: [0, 15, 45, 125], t: [0, 15, 40, 100] };
  G.unleashed.r = ['HHHqqqqPPPttPPPjjaaaBBBaaaaqqqqaaajjjjKKjjjttttqqqttttHHHqqqqtttVVVBBBqqqqHHHKKKVVVVtttKKKKKKVVVjjjjPPVVVaaaattttKKKPPttttKKKKKHHHHqqqqaaatttqqqaaPPPPqqqVVqqKKjjjjPPPjjjjPPPKKKKHHHjjjaaaaHHHHaaaVVVVaaaaVVVVjjjVVVjjjjttttPPPPHHHjjjttttHHHttt', 'VVVVttttjjjjHHHWWWBBBtttVVVaaaHHHqqqPPPPttttjjjqqqqtttPPPPaaajjjjaaaaWWWWWWWWPPPaajjjjaaaaqqqqjjjPPttttqqKKHHHttttVVKKKKKHHHHKKKKVVVKKKPPPKKKVVVVaaaqqqqttqqqHHHjjjBBBjj', 'aaaVVVWWWWWWWWqqaattjjjjttttKKKKKVVqqqKKKKBBBjjVVVVHHHHjjjjtttBBBtttHHHttttqqqqPPPPHHHqqqqKKPPjjjPPPaaattttqqqqjjjaaaqqqVVVVHHHWWWaaaaPPPPaaaajjjttttKKKHHHKKKjjjjVVVPPPBBB', 'ttttPPPWWWWWWWWjjHHHjjjjPPHHHqqqqtttBBBVVVVjjjjHHHaaajjjVVVWWWqqqaaaaVVKKtttPPPPjjjPPPPttttqqKKKKKaaaaHHHHqqqqaaaPPPttKKKjjjttttVVVHHHaaVVVVKKKKBBBqqqaaaqqqqjjjjttttKKK', 'qqqtttVVVVjjHHHBBBttttjjjHHHKKKKKqqqqttttVVVjjjjaaKKHHHHqqqttttHHHaaaPPPKKKaaaaqqqqBBBaaaPPPHHHjjjjPPPPttttPPKKKjjjqqqqKKKKjjjaaatttVVVaaaaqqVVVVttPPPPjjjjVV']; G.unleashed.f = ['HHHaaaajjjPPPPKKKKKqqKKKKKKHHHHjjjjVVVVjjjaaaKKKKttttKKKKKqqqqHHHttaaaVVVHHHjjjjtttaatttPPPVVPPHHHqqqqttttKKKqqqVVVBBBqqqKKKqqqqjjjaaaattttjjVVVVjjjjttttPPPaaaPPPP', 'KKKKKHHHHVVVVjjjVVVqqqPPPPHHHtttKKPPPPttttPPaaaaVVjjjttttKKKqqqqBBBjjjjHHHKKKKVVVPPPtttjjHHHaaattttaaaajjjjHHHaaattttqqqaaajjjttqqqqVVVVWWWWWWWWaaqqPPPWWWWWWWWjjjjKKKqqqq', 'KKKjjjHHHKKPPPPaaajjPPPaaaHHHWWWWWWWWtttPPPqqaaaatttWWWWWWWWjjjjttttaaKKKKKttttBBBjjjVVVttttqqqKKKjjjjqqqqttttaaaKKKKVVVVqqqqVVqqqjjjjPPPPVVVttaaaaHHHHqqqqHHHVVVVjjjHHHPP', 'KKKPPPPHHHKKKaaaaPPPPqqqaajjjttttjjjWWWWWWWWVVttttHHHHKKqqqHHHVVVjjjjtttaaaBBBttttaaaWWWWWWWWVVVVHHHPPPjjjjqqqqjjttttKKKKKVVVjjjjaaaaqqHHHtttKKKKVVVVqqqqttaaaPPjjjPPPqqqq', 'KKKjjjjttttVVqqqBBBttqqqqttttqqqPPPqqqqjjjHHHPPtttqqqqHHHttttVVVVjjjaaPPPPaaaHHHKKKKKaaajjjPPPKKKKHHHHKKqqVVVVKKKjjjjaaaattttVVVjjVVVaaaajjjjHHHtttPPPPaaa'];
  G.link.r = ['ZZZjPZZttqjjSStBjSqHqqaStBPajqPPOatBjHPOOOqSBajtHHtHZOOaa', 'qHHZZZtOOjjajqSOSSqjWjZZHaaSWWPHaZtattjtqHPOOOtaPPStPqqj', 'PtHHaSSaOOOjjHBaaOOqSttatjBjOqqSHZZBaHZZZWPjPPZjqtqPtBtSjWWq', 'ZZqtqZZZSaOOHjaHSWjHHPttSjtPOOOWWZtHaaqjSSaPtjPPqqtjjqaO', 'ajPZOOjHZZZaSBHHtattHjBHZZOSSqPqtaajOOOStaqjjtqqBStPPqPjB']; G.link.f = ['PajPttqHqqtqaSPHtjZZtBSSjaBZjPPjqSBZZZtaHHjjBaaHSqt', 'PPStPSStSjtqqtPqjZZZHHaHaZWqjttWWWjtHZZSWWPaajqHajjqa', 'tjjatHHZZZjSqtWPqqBPSjPtqSWWHPPZZajqBaaHZWWWBajajtBqttHSS', 'tZqPaZZqSjqtjaattjWWWaStHSSatjjHtPZZZPWjSHqqPPjqWWHHa', 'aqqtjtHPSBqZZZPtZZSqajPHZBajqHHaaHPPBSStjjtqBttjaSj'];
  Object.keys(G).forEach(function (k) { var g = G[k]; if (!g.f || !g.f.length) g.f = g.r; });
  /* Vamshi 12/31: at Choctaw the buttons say 50, 100, 200. So one spin starts at 50 credits on every Zeus and Kronos (and Cleopatra), and the pays are raised in step: the published return stays. was = the price the published pays belong to. */
  ['zeus', 'kronos', 'cleo', 'unleashed'].forEach(function (k) { var g = G[k], was = g.cost || g.lines, f = 50 / was, up = k === 'cleo'; g.was = was; g.cost = 50; g.opt = [g.lines]; Object.keys(g.pay).forEach(function (s) { g.pay[s] = g.pay[s].map(function (v) { v *= f; if (v % 1 === .5) { up = !up; return up ? v + .5 : v - .5; } return Math.round(v); }); }); });

  function at(s, i) { return s[((i % s.length) + s.length) % s.length]; }
  function pays(g, coins) { return g.pays ? g.pays[coins || 1] : g.pay; }
  /* best run from the first cell of c. c: the five pictures of a line */
  function run(g, c, P) {
    var W = g.wild, best = null, i, n, p;
    function put(s, n, p, d) { if (p && (!best || p > best.p)) best = { s: s, n: n, p: p, x: d ? 2 : 1 }; }
    if (g.mix) { for (var k in g.mix) { for (n = 0; n < 5 && g.mix[k].indexOf(c[n]) >= 0; n++); if (n > 2 && P[k]) put(k, n, P[k][n - 2]); } for (n = 1; n < 5 && c[n] === c[0]; n++); if (n > 2 && P[c[0]]) { p = P[c[0]][n - 2]; if (p && (!best || p >= best.p)) best = { s: c[0], n: n, p: p, x: 1 }; } return best; }
    for (i = 0; i < 5 && c[i] === W; i++); var lead = i, s = c[i], top = g.ord[0]; if (lead > 1) put(top, lead, P[top][lead - 2]);
    if (i < 5 && s !== g.scat && P[s]) { for (n = i; n < 5 && (c[n] === s || c[n] === W); n++); if (n > 1) { var dbl = g.dbl && c.slice(0, n).indexOf(W) >= 0; put(s, n, P[s][n - 2] * (dbl ? 2 : 1), dbl); } }
    return best;
  }
  function judge(g, m, ln, coins) {
    var W = [], sum = 0, i, P = pays(g, coins), c = [0, 0, 0, 0, 0], a, b, r;
    for (i = 0; i < ln; i++) { var l = g.L[i]; for (r = 0; r < 5; r++) c[r] = m[r][l[r]]; a = run(g, c, P);
      if (a) { a.d = 'l'; a.i = i; a.c = c.slice(); W.push(a); sum += a.p; }
      if ((g.both || (g.bothK && c[4] !== undefined)) && !(a && a.n === 5)) { b = run(g, c.slice().reverse(), P); if (b && (g.both || b.s === 'K')) { b.d = 'r'; b.i = i; b.c = c.slice(); W.push(b); sum += b.p; } } }
    return { w: W, sum: sum };
  }
  function cells(g, w) { var o = []; for (var k = 0; k < w.n; k++) { var r = w.d === 'r' ? 4 - k : k; o.push([r, g.L[w.i][r]]); } return o; }
  function grid(g, st, free) { return (free ? g.f : g.r).map(function (s, r) { var o = []; for (var q = 0; q < g.rows; q++) o.push(at(s, st[r] + q)); return o; }); }
  function stops(g, free, rnd) { return (free ? g.f : g.r).map(function (s) { return rnd(s.length); }); }
  function scats(g, m) { var o = []; if (g.scat) m.forEach(function (R, r) { var q = R.indexOf(g.scat); if (q >= 0) { var e = R.lastIndexOf(g.scat); o.push([r, q, e]); } }); return o; }
  /* Kronos Unleashed: reels whose suns share a row are one box; box = reels x rows; 3, 4, 5 suns give 1, 2, 5 free spins a boxed place */
  function boxes(sc) { var B = []; sc.forEach(function (s) { var b = B[B.length - 1]; if (b && b.r1 === s[0] - 1 && b.lq <= s[2] && b.le >= s[1]) { b.r1 = s[0]; b.q0 = Math.min(b.q0, s[1]); b.q1 = Math.max(b.q1, s[2]); b.lq = s[1]; b.le = s[2]; } else B.push({ r0: s[0], r1: s[0], q0: s[1], q1: s[2], lq: s[1], le: s[2] }); }); B.forEach(function (b) { b.n = (b.r1 - b.r0 + 1) * (b.q1 - b.q0 + 1); }); return B; }
  var JP = [['MINI', 125, 700], ['MINOR', 500, 250], ['MAJOR', 3125, 45], ['MEGA', 15625, 4], ['KRONOS', 125000, 0.2]];
  function jack(rnd) { var x = rnd(9992) / 10, i = 0; while (x >= JP[i][2]) { x -= JP[i][2]; i++; } return i; }
  var KUP = /*KUP*/{ hit: 21, up: 4 }/*KUP*/;
  /* Lightning re-spins of the tall game. Every step says what landed, so the screen can show it */
  function tower(g, m, rnd, st0) {
    var rows = 8, up = 0, A = [], steps = [], left = 3, use = { fill: 0, jack: 0, row: 0, pay: 0 }, jp = 0, got = 0, r, q, last = null;
    for (r = 0; r < 5; r++) { A.push([]); for (q = 0; q < 8; q++) A[r].push(r === 0 ? 'K' : ''); }
    var count = function () { var n = 0; for (var r = 1; r < 5; r++) for (var q = 0; q < rows; q++) if (A[r][q]) n++; return n; }, full = function () { return count() === 4 * rows; };
    while (left > 0 && !full()) {
      left--; var land = [], ups = [], ev = [], force = left === 0 && got < 4 ? 4 - got : 0;
      for (r = 1; r < 5; r++) for (q = 0; q < rows; q++) if (!A[r][q]) { var x = rnd(1000); if (x < KUP.up) ups.push([r, q]); else if (x < KUP.up + KUP.hit) land.push([r, q]); }
      while (force-- > 0 && !ups.length && land.length < 4) { r = 1 + rnd(4); q = rnd(rows); if (!A[r][q] && !land.some(function (z) { return z[0] === r && z[1] === q; })) land.push([r, q]); else if (count() + land.length < 4 * rows) force++; }
      land.forEach(function (z) { A[z[0]][z[1]] = 'K'; }); ups.forEach(function (z) { A[z[0]][z[1]] = 'K'; }); got += land.length + ups.length;
      ups.forEach(function (z) { var can = ['fill', 'jack', 'row', 'pay'].filter(function (k) { return use[k] < (k === 'pay' ? 2 : 4); }), k = can.length ? can[rnd(can.length)] : ''; if (!k) return; use[k]++; var e = { k: k, at: z };
        if (k === 'fill') { e.c = []; for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var R = z[0] + a, Q = z[1] + b; if (R > 0 && R < 5 && Q >= 0 && Q < rows && !A[R][Q]) { A[R][Q] = 'K'; e.c.push([R, Q]); } } }
        if (k === 'row') { for (var w = 0; w < 5; w++) A[w].push('K'); rows++; }
        if (k === 'pay') { up++; e.up = up; }
        if (k === 'jack') { var j = [jack(rnd), jack(rnd)]; e.j = j; e.v = JP[j[0]][1] + JP[j[1]][1]; jp += e.v; }
        ev.push(e); });
      if (land.length || ups.length) left++;
      steps.push({ land: land, ups: ups, ev: ev, left: left, rows: rows, up: up });
    }
    var n = 60 + (rows - 8) * 10, M = A.map(function (R) { return R.map(function (s) { return s || '.'; }); }), P = g.pay, f = [1, 2, 4][up], g2 = Object.assign({}, g, { pay: { K: P.K.map(function (v) { return v * f; }) } }), j = judge(g2, M, n), sum = j.sum + jp, add = Math.max(0, g.cost - sum);
    return { steps: steps, m: M, rows: rows, up: up, lines: n, w: j.w, line: j.sum, jp: jp, add: add, sum: sum + add };
  }
  /* Power Link style hold and spin: six or more orbs stay, new ones join them */
  var OV = [[50, 40], [75, 24], [100, 16], [150, 9], [250, 6], [400, 3], ['MINI', 1.4, 500], ['MINOR', .5, 1500], ['MAJOR', .08, 10000]], OT = OV.reduce(function (a, v) { return a + v[1]; }, 0);
  function orb(rnd) { var x = rnd(100000) / 100000 * OT, i = 0; while (i < OV.length - 1 && x >= OV[i][1]) { x -= OV[i][1]; i++; } var v = OV[i]; return typeof v[0] === 'string' ? { n: v[0], v: v[2] } : { v: v[0] }; }
  var LKP = /*LKP*/{ hit: 58, light: 6, sigma: 5 }/*LKP*/;
  function hold(m, orbs, rnd) {
    var A = [[], [], [], [], []], n = 0, r, q, steps = []; for (r = 0; r < 5; r++) for (q = 0; q < 3; q++) if (orbs[r + ',' + q]) { A[r][q] = orbs[r + ',' + q]; n++; }
    var left = Math.min(6, n - 3), spins = left; while (left-- > 0 && n < 15) { var land = [], ev = []; for (r = 0; r < 5; r++) for (q = 0; q < 3; q++) if (!A[r][q]) { var x = rnd(1000), o = null; if (x < LKP.light) o = { k: 'light', v: 25 * (1 + rnd(4)) }; else if (x < LKP.light + LKP.sigma) o = { k: 'sigma', v: 0 }; else if (x < LKP.light + LKP.sigma + LKP.hit) o = orb(rnd); if (o) { A[r][q] = o; n++; land.push([r, q, Object.assign({}, o)]); } }
      land.forEach(function (z) { var o = A[z[0]][z[1]]; if (o.k === 'light') { A.forEach(function (R) { R.forEach(function (e) { if (e && e !== o) e.v += o.v; }); }); ev.push({ k: 'light', at: z, v: o.v }); } if (o.k === 'sigma') { var t = 0; A.forEach(function (R) { R.forEach(function (e) { if (e && e !== o) t += e.v; }); }); o.v = t; ev.push({ k: 'sigma', at: z, v: t }); } });
      steps.push({ land: land, ev: ev, left: left, v: A.map(function (R) { return [0, 1, 2].map(function (q) { return R[q] ? Object.assign({}, R[q]) : null; }); }) }); }
    var sum = 0; A.forEach(function (R) { R.forEach(function (e) { if (e) sum += e.v; }); }); var mega = n === 15 ? 50000 : 0; return { steps: steps, spins: spins, sum: sum + mega, mega: mega, n: n, start: orbs };
  }
  /* one whole spin with everything it brings. credits at one credit a line */
  function one(g, ln, free, rnd, st, coins) {
    st = st || stops(g, free, rnd); var m = grid(g, st, free), j = judge(g, m, ln, coins), o = { st: st, m: m, w: j.w, line: j.sum, sum: j.sum, sc: scats(g, m), win: 0, scp: 0 }, cost = g.cost || ln * (coins || 1);
    if (g.scPay && g.scPay[o.sc.length]) { o.scp = g.scPay[o.sc.length] * cost; o.sum += o.scp; }
    if (free && g.mult) { var five = 0; j.w.forEach(function (w) { if (w.s === 'W' && w.n === 5) five += w.p; }); o.sum = (o.sum - five) * g.mult + five; }
    if (g.kind === 'tall') { if (m[0].filter(function (s) { return s === 'K'; }).length > 5) { o.tower = tower(g, m, rnd); o.sum += o.tower.sum; } if (o.sc.length > 2) { o.box = boxes(o.sc); o.fs = o.box.reduce(function (a, b) { return a + b.n; }, 0) * [1, 2, 5][o.sc.length - 3]; o.pre = free ? 0 : 5 * cost; o.sum += o.pre; } }
    else if (g.free && g.free[o.sc.length]) o.fs = g.free[o.sc.length];
    if (g.kind === 'link') { o.orbs = {}; var n = 0; m.forEach(function (R, r) { R.forEach(function (s, q) { if (s === 'O') { o.orbs[r + ',' + q] = orb(rnd); n++; } }); }); o.no = n; if (n > 5 && !free) { o.hold = hold(m, o.orbs, rnd); o.sum += o.hold.sum; } }
    return o;
  }
  function spin(g, ln, rnd, st, coins) { var o = one(g, ln, 0, rnd, st, coins); o.total = o.sum; if (o.fs) { o.F = []; var left = o.fs, n = left, cap = g.cap || 500; o.ft = 0; while (left-- > 0 && o.F.length < cap) { var z = one(g, ln, 1, rnd, null, coins); o.F.push(z); o.ft += z.sum; if (z.fs) { left += z.fs; n += z.fs; } } o.fn = o.F.length; o.total += o.ft; } return o; }
  /* what a machine gives: long run, how often, how rough */
  function study(g, ln, n, rnd, coins) { var cost = g.cost || ln * (coins || 1), t = 0, hit = 0, back = 0, fe = 0, big = 0, i, ft = 0, hf = 0, ht = 0, q2 = 0, base = 0; for (i = 0; i < n; i++) { var o = spin(g, ln, rnd, null, coins); t += o.total; q2 += o.total * o.total; base += o.line + o.scp; if (o.total) hit++; if (o.total >= cost) back++; if (o.F) { fe++; ft += o.ft; } if (o.tower || o.hold) { hf++; ht += (o.tower || o.hold).sum; } if (o.total >= 50 * cost) big++; } var v = q2 / n - (t / n) * (t / n); return { rtp: 100 * t / n / cost, se: 100 * Math.sqrt(v / n) / cost, hit: 100 * hit / n, back: 100 * back / n, free: fe ? n / fe : 0, feat: hf ? n / hf : 0, big: big ? n / big : 0, base: 100 * base / n / cost, fr: 100 * ft / n / cost, ht: 100 * ht / n / cost, sd: Math.sqrt(v) / cost }; }
  function seeded(s) { s = s >>> 0 || 1; return function (n) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return Math.floor(s / 4294967296 * n); }; }
  var X = { G: G, JP: JP, OV: OV, at: at, pays: pays, run: run, judge: judge, cells: cells, grid: grid, stops: stops, scats: scats, boxes: boxes, one: one, spin: spin, study: study, seeded: seeded, tower: tower, hold: hold, KUP: KUP, LKP: LKP };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.PREEL = X;
})(typeof window === 'undefined' ? this : window);
