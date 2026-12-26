/* brands.js: which brand to buy (12/26). One list for the Food page, VamFit's shopping table and Deals > Food. No AI, nothing private.
   st = store key as in deals.json. Row types: r = the brand behind a price that is already in deals.json (same store and size); y = a pick Bobby Parrish (FlavCity) named in his store videos, with the price seen then;
   look = brands to look for, not a Bobby pick. Never write a brand or a pick here that was not read on a source page. c = when the price was seen. A price older than 400 days is no longer shown. */
window.BRANDS = window.BRANDS || (function () {
  'use strict';
  var N = { costco: 'Costco', aldi: 'Aldi', heb: 'H-E-B', mandi: 'Desi Mandi' }, OLD = 400 * 864e5;
  var R = [ // price rows: item, store, size starts with, brand
    ['Greek yogurt', 'costco', '48 oz', 'Kirkland Signature Nonfat Greek Yogurt'], ['Paneer', 'costco', '2 packs', 'Kirkland Signature Paneer'], ['Paneer', 'heb', '12 oz', 'Nanak Paneer'], ['Tofu', 'heb', '14 oz', 'H-E-B Organics Tofu, Firm'],
    ['Oats', 'heb', '42 oz', 'H-E-B Old Fashioned Oats'], ['Green peas', 'heb', '16 oz', 'H-E-B Frozen Green Peas'], ['Mixed vegetables', 'heb', '16 oz', 'H-E-B Frozen Mixed Vegetables'], ['Whey', 'costco', '', 'Kirkland Signature Whey']];
  var Y = [ // Bobby's picks: item, store, brand and product, size, price, seen, main (used for the price when deals.json has none)
    ['Olive oil', 'costco', 'Kirkland Signature Baena extra virgin olive oil, glass bottle', '1 liter', 12.99, '2026-12-26', 1], ['Olive oil', 'aldi', 'Aldi Sicilian extra virgin olive oil', 'bottle', 11.19, '2026-08-15'],
    ['Oats', 'costco', 'One Degree Organics Sprouted Rolled Oats', '45 oz', 13.99, '2026-09-26'], ['Eggs', 'aldi', 'Aldi pasture-raised eggs', 'dozen', 3.55, '2026-08-15'], ['Greek yogurt', 'aldi', 'Aldi plain Greek yogurt', 'big tub', 6.29, '2026-08-15'],
    ['Chicken breast', 'aldi', 'Aldi organic whole chicken, cut up at home', 'per lb', 2.79, '2026-08-15'], ['Butter', 'costco', 'Kirkland Signature grass-fed butter, New Zealand', '', 0, '2026-09-26'], ['Butter', 'aldi', 'Aldi Irish grass-fed butter', 'pack', 3.99, '2026-08-15'],
    ['Bread', 'aldi', 'Knock Your Sprouts Off organic sprouted bread', 'loaf', 3.59, '2026-08-15'], ['Blueberries', 'costco', 'Kirkland Signature wild blueberries, frozen', '', 0, '2026-09-26'], ['Cheese', 'aldi', 'Aldi organic cheddar slices', 'pack', 2.79, '2026-08-15']];
  var LOOK = { 'Whole moong (also for sprouts)': 'Laxmi (Desi Mandi has it)', 'Chana dal': 'Laxmi (Desi Mandi has it)', 'Toor dal': 'Laxmi or Deep', 'Urad dal': 'Deep', 'Idli rava': 'Aara' };
  var RULE = { 'Greek yogurt': 'plain only, no flavors', Eggs: 'pasture-raised', Paneer: 'milk from grass-fed cows, if you see it', Buttermilk: 'milk from grass-fed cows, if you see it', Oats: 'organic or tested for glyphosate', Whey: 'grass-fed, no \u201Cnatural flavors\u201D', 'Olive oil': 'one country or region on the label, glass bottle' };
  var same = function (a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }, usd = function (n) { return '$' + n.toFixed(2); }, mon = function (c) { return new Date(c + 'T12:00:00').toLocaleDateString('en-US', { month: 'short' }); }, live = function (y) { return y[4] > 0 && Date.now() - Date.parse(y[5]) < OLD; };
  function of(item, st, u, n) { var m = /^Brand: (.{2,50})$/.exec(n || ''); if (m) return m[1]; var r = R.filter(function (x) { return same(x[0], item) && x[1] === st && String(u || '').indexOf(x[2]) === 0; })[0]; return r ? r[3] : ''; }
  function picks(item) { return Y.filter(function (y) { return !item || same(y[0], item); }).map(function (y) { return { item: y[0], st: y[1], store: N[y[1]], b: y[2], u: y[3], p: live(y) ? y[4] : 0, c: y[5], main: !!y[6] }; }); }
  function say(k) { return k.b + (k.p ? ', ' + usd(k.p) + (k.u ? (k.u === 'per lb' ? ' per lb' : ' for ' + (/^\d/.test(k.u) ? k.u : 'a ' + k.u)) : '') : '') + ' at ' + k.store + (k.p && mon(k.c) ? ' (seen in ' + mon(k.c) + ')' : ''); }
  // the lines under one item. st, u, n: the price row that is shown (st may be empty). k: 'b' brand, 'y' Bobby's pick, 'l' look for, 'r' his rule
  function lines(item, st, u, n) { var o = [], b = of(item, st, u, n), P = picks(item).filter(function (k) { return !(k.main && st === k.st && u === k.u); }).slice(0, 1), L = Object.keys(LOOK).filter(function (k) { return same(k, item); })[0], r = Object.keys(RULE).filter(function (k) { return same(k, item); })[0], own = picks(item).filter(function (k) { return k.main && st === k.st && u === k.u; })[0];
    if (own) o.push(['b', own.b]); else if (b) o.push(['b', b]); P.forEach(function (k) { o.push(['y', (own ? 'or ' : '') + say(k)]); }); if (!b && !own && L) o.push(['l', 'Brand to look for: ' + LOOK[L]]); if (r && !P.length && !own) o.push(['r', 'Label: ' + RULE[r]]); return o.map(function (x) { return x.concat(own && x[0] === 'b' ? [1] : []); }); }
  // a price for an item deals.json has no row for (olive oil)
  function main(item) { var k = picks(item).filter(function (x) { return x.main && x.p; })[0]; return k || null; }
var tube = function (s) { return 'https://www.youtube.com/channel/UCnq1w-56tAvMdDup-CL6Vtg/search?query=' + encodeURIComponent(s.replace(/ grocery$/, '').replace('\u2019', '')); }; // only his own videos, by store
  return { of: of, picks: picks, say: say, lines: lines, main: main, tube: tube, stores: ['Costco', 'Aldi', 'Walmart', 'Trader Joe\u2019s', 'Whole Foods', 'Target', 'Kroger', 'Indian grocery'], rule: RULE,
    note: 'Bobby pick = a product Bobby Parrish (FlavCity, the Bobby Approved app) named in his Costco and Aldi videos, read from written lists of them. For Indian stores and H-E-B no list of his was found, so those show only the brand.' };
})();
