/* Mana Illu add-on loader (Duet optimize, 2026-12-21).
   The main page still comes from Apps Script. Add-on apps live here, in the mana-illu Pages repo, so a new app needs no Apps Script deploy.
   How it works: before the page runs, MANA_PATCH puts three small hooks into it (exact text matches). If any hook text is not found,
   none are applied and Mana Illu opens exactly as before. Add-ons register with MANA_ADDONS.push({ id, title, views, nav, init }).
   No family data is kept in these files. */
(function () {
  'use strict';
  var A = window.MANA_ADDONS = window.MANA_ADDONS || [];
  var G = function (n) { return 'typeof ' + n + " !== 'undefined' ? " + n + ' : null'; };
  var HOOK = 'V.jy = jyView; try { if (window.MANA_HOOK) window.MANA_HOOK({ V: V, S: S, D: D, P: P, BUILT: ' + G('BUILT') +
    ', el: el, on: on, ico: ico, h2: h2, box: ' + G('box') + ', empty: ' + G('empty') + ', panel: ' + G('panel') + ', field: ' + G('field') +
    ', sheet: ' + G('sheet') + ', out: out, safe: ' + G('safe') + ', copyBtn: ' + G('copyBtn') + ', save: save, draw: draw, api: api, say: say, q: q,' +
    " go: function (v) { go(v); }, view: function () { return view; }, cloud: !!CLOUD }); } catch (mxE) { console.log('Mana add-on hook', mxE); }";
  var PATCHES = [
    { id: 'hook', re: /V\.jy = jyView;/g, to: function () { return HOOK; } },
    { id: 'nav', re: /var NAV = (\[\[[^;]*?\]\]);/g, to: function (m, l) { return 'var NAV = window.MANA_NAV ? window.MANA_NAV(' + l + ') : ' + l + ';'; } },
    { id: 'title', re: /notes: 'Study Notes' \}\[view\]/g, to: function (m) { return m + " || (window.MANA_TITLE ? window.MANA_TITLE(view) : '')"; } }
  ];
  var ST = { ok: false, why: '', views: {} };
  window.MANA_ADDON_STATUS = ST;
  function count(s, re) { re.lastIndex = 0; var n = 0; while (re.exec(s)) n++; re.lastIndex = 0; return n; }
  window.MANA_PATCH = function (html) {
    try {
      if (!A.length) { ST.why = 'no add-ons'; return html; }
      if (html.indexOf('window.MANA_HOOK') >= 0) { ST.ok = true; ST.why = 'already in page'; return html; } // the owner folded the hooks into Blank.html
      var bad = PATCHES.filter(function (p) { return count(html, p.re) !== 1; }).map(function (p) { return p.id; });
      if (bad.length) { ST.why = 'page changed, hook not found: ' + bad.join(', '); console.log('Mana add-ons off: ' + ST.why); return html; }
      PATCHES.forEach(function (p) { html = html.replace(p.re, p.to); });
      (window.MANA_OPT || []).forEach(function (p) { try { var c = count(html, p.re); if (c === 1 || (p.all && c > 0)) html = html.replace(p.re, p.to); else console.log('Mana add-on: optional patch skipped', p.id); } catch (e) {} }); // small extras: skipped alone if the page changed
      ST.ok = true; return html;
    } catch (e) { ST.why = 'patch error'; console.log('Mana add-ons', e); return html; }
  };
  window.MANA_HOOK = function (M) {
    window.MANA_M = M;
    A.forEach(function (a) {
      try {
        Object.keys(a.views || {}).forEach(function (k) { if (!M.V[k] || a.replace) { var f = a.views[k]; M.V[k] = function () { return f(M); }; ST.views[k] = a.id; } });
        if (a.init) a.init(M);
      } catch (e) { console.log('Mana add-on ' + a.id, e); }
    });
  };
  window.MANA_NAV = function (list) {
    var out = list.slice();
    A.forEach(function (a) { try { if (a.nav) out = a.nav(out, ST.views) || out; } catch (e) { console.log('Mana add-on nav ' + a.id, e); } });
    return out.filter(function (x) { return x && x[0] && (ST.views[x[0]] || list.some(function (y) { return y[0] === x[0]; })); });
  };
  window.MANA_TITLE = function (v) { var t = ''; A.forEach(function (a) { if (!t && a.titles && a.titles[v]) t = a.titles[v]; }); return t; };
  window.MANA_GO = function (v) { var M = window.MANA_M; if (!M) return; A.forEach(function (a) { try { if (a.open && a.open(v, M)) v = null; } catch (e) {} }); if (v && M.V[v]) M.go(v); };
})();
