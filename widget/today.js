// MANA_TODAY 1.0 (2026-12-21). Mana Illu "Today" tile for the free Scriptable app on iPhone.
// No Claude, no account, no key, nothing paid. Works out everything from rules on the phone, so it runs as long as the phone does.
// Shows: Costco gas open or closed now (tap: lowest gas in Plano), the next deal day (Ross 49-cent day, Texas tax-free weekends,
// Black Friday) and a To do button that opens Mana Illu. Same rules as the Deals tab (addons/deals-links.js).
const SITE = "https://vamshijogim.github.io/mana-illu/";
const GASBUDDY = "https://www.gasbuddy.com/gasprices/texas/plano";
function lastDow(y, m, dow) { const d = new Date(y, m + 1, 0); while (d.getDay() !== dow) d.setDate(d.getDate() - 1); return d; }
function nthDow(y, m, dow, n) { const d = new Date(y, m, 1); while (d.getDay() !== dow) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; }
function addD(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
const EVENTS = [
  ["Ross 49\u00a2 day", y => { const d = lastDow(y, 0, 1); return [d, d]; }],
  ["Tax-free: emergency supplies", y => { const m = lastDow(y, 3, 1); return [addD(m, -2), m]; }],
  ["Tax-free: ENERGY STAR", y => { const m = lastDow(y, 4, 1); return [addD(m, -2), m]; }],
  ["Tax-free weekend", y => { const f = addD(nthDow(y, 7, 1, 4), -17); return [f, addD(f, 2)]; }],
  ["Black Friday", y => { const f = addD(nthDow(y, 10, 4, 4), 1); return [f, addD(f, 3)]; }]];
function dayOf(now) { return new Date(now.getFullYear(), now.getMonth(), now.getDate()); }
function nextEvents(now) {
  const t0 = dayOf(now);
  return EVENTS.map(([n, rule]) => { let r = rule(t0.getFullYear()); if (r[1] < t0) r = rule(t0.getFullYear() + 1); return { n, s: r[0], e: r[1] }; }).sort((a, b) => a.s - b.s);
}
function when(ev, now) { const t0 = dayOf(now), d = Math.round((ev.s - t0) / 864e5); if (d <= 0 && ev.e >= t0) return "on now"; if (d === 1) return "tomorrow"; return "in " + d + " days"; }
function shortDate(d) { return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); }
// Costco gas hours (East Plano, West Plano, Frisco all the same, from costco.com 2026-12-21): Mon-Fri 6-10 PM, Sat 6-8:30 PM, Sun 6-7:30 PM; closed Dec 25 and Jan 1.
function closeAt(d) { return d.getDay() === 0 ? 19.5 : d.getDay() === 6 ? 20.5 : 22; }
function holiday(d) { return (d.getMonth() === 11 && d.getDate() === 25) || (d.getMonth() === 0 && d.getDate() === 1); }
function hm(h) { const H = Math.floor(h), M = Math.round((h - H) * 60); return (H % 12 || 12) + (M ? ":" + String(M).padStart(2, "0") : "") + (H < 12 ? " AM" : " PM"); }
function gas(now) {
  const h = now.getHours() + now.getMinutes() / 60, tom = addD(dayOf(now), 1);
  if (holiday(now)) return { open: false, t: "Closed today", s: holiday(tom) ? "Closed tomorrow too" : "Opens 6 AM tomorrow" };
  if (h < 6) return { open: false, t: "Opens 6 AM", s: "Closes " + hm(closeAt(now)) };
  if (h < closeAt(now)) return { open: true, t: "Open till " + hm(closeAt(now)), s: "East, West Plano, Frisco" };
  return { open: false, t: "Closed now", s: holiday(tom) ? "Closed tomorrow" : "Opens 6 AM tomorrow" };
}
// Next moment the tile should change: gas opening or closing, or midnight.
function nextChange(now) {
  const t = [dayOf(now).getTime() + 6 * 36e5, dayOf(now).getTime() + closeAt(now) * 36e5, addD(dayOf(now), 1).getTime()].filter(x => x > now.getTime() + 60000);
  return new Date(Math.min(...t));
}
function build(family, now) {
  if (family === "extraLarge") family = "large";
  if (String(family).indexOf("accessory") === 0) {
    const A = new ListWidget(), g = gas(now), e = nextEvents(now)[0];
    A.url = SITE + "?open=deals"; A.refreshAfterDate = nextChange(now);
    const a1 = A.addText("Gas " + g.t); a1.font = Font.semiboldSystemFont(13); a1.lineLimit = 1; a1.minimumScaleFactor = 0.7;
    if (family !== "accessoryCircular") { const a2 = A.addText(e.n + " " + when(e, now)); a2.font = Font.systemFont(12); a2.lineLimit = 2; a2.minimumScaleFactor = 0.7; }
    return A;
  }
  const W = new ListWidget(), ink = Color.white(), dim = new Color("#ffffff", 0.78), g = gas(now), ev = nextEvents(now);
  W.backgroundColor = new Color("#3f37c9");
  W.setPadding(14, 16, 14, 16);
  W.url = SITE + "?open=deals";
  W.refreshAfterDate = nextChange(now);
  const head = W.addText("TODAY \u00b7 MANA ILLU"); head.font = Font.semiboldSystemFont(11); head.textColor = dim;
  W.addSpacer(6);
  const gs = W.addStack(); gs.layoutVertically(); gs.url = GASBUDDY;
  const g1 = gs.addText("\u26fd Costco gas"); g1.font = Font.semiboldSystemFont(13); g1.textColor = dim;
  const g2 = gs.addText(g.t); g2.font = Font.boldSystemFont(family === "small" ? 17 : 20); g2.textColor = ink; g2.lineLimit = 1; g2.minimumScaleFactor = 0.7;
  if (family !== "small") { const g3 = gs.addText(g.s + " \u00b7 tap for lowest price in Plano"); g3.font = Font.systemFont(12); g3.textColor = dim; g3.lineLimit = 1; }
  W.addSpacer(8);
  const show = family === "large" ? 4 : family === "medium" ? 2 : 1;
  ev.slice(0, show).forEach((e, i) => {
    const r = W.addStack(); r.layoutVertically(); r.url = SITE + "?open=deals";
    const a = r.addText(e.n); a.font = i === 0 ? Font.boldSystemFont(15) : Font.semiboldSystemFont(13); a.textColor = ink; a.lineLimit = 1; a.minimumScaleFactor = 0.75;
    const b = r.addText(when(e, now) + (family === "small" ? "" : " \u00b7 " + shortDate(e.s))); b.font = Font.systemFont(12); b.textColor = dim; b.lineLimit = 1;
    W.addSpacer(4);
  });
  W.addSpacer();
  if (family !== "small") {
    const row = W.addStack(); row.url = SITE + "?open=jobs"; row.centerAlignContent();
    const t = row.addText("\u2611 Open To do in Mana Illu"); t.font = Font.semiboldSystemFont(13); t.textColor = ink;
  }
  return W;
}
const fam = (typeof config !== "undefined" && config.widgetFamily) || "medium";
const tile = build(fam, new Date());
if (typeof config !== "undefined" && config.runsInWidget) Script.setWidget(tile); else if (tile.presentMedium) await tile.presentMedium();
if (typeof Script !== "undefined") Script.complete();
if (typeof module !== "undefined") module.exports = { gas, nextEvents, when, nextChange, build };
