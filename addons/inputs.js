/* Mana Illu add-on: your own input in every app, photos included (Duet optimize, 2026-12-22).
   Vamshi 12/21: "all apps should have option to provide manual input including uploading of photos", and on Deals:
   "upload a photo or describe an item so u can check and keep track of it".
   - Every app screen ends with "Your notes and photos" and an Add button. One Add box (the + link button at the top) takes
     a note, a photo or a link, for any app; leave the app on "Let Mana decide" and Mana picks by the same rules as links.
   - Deals gets "Items you track": a photo or description, the store, the price you saw and the price you want.
     Mana never guesses a price. Prices are the ones you type; Check prices opens the stores' own search pages
     (and Amazon price history), so you look and log what you see. Status works it out: at or under your target, or how far above.
   - Text goes into the app's own saved edits (phone and laptop see the same). A photo is shrunk to about 100 KB and kept on
     the device it was taken on, because the cloud store only holds text; other devices show "photo on your other device".
   No Claude, no paid service, no timer. */
(function () {
  'use strict';
  var VER = 'inputs-1.0 (2026-12-22)', M = null, DL = null;
  var MAX = { note: 120, photo: 80, track: 40, tprice: 200 }, ROOM = 92000; // the cloud store takes about 100 KB of text for all your additions
  var STORES = ['Costco', 'H-E-B', 'Ross', 'Amazon', 'Walmart', 'Target', 'Other'];
  var SKIP = { notes: 1, ideas: 1 }; // Study Notes fills the screen; ideas is the same view as tools
  function E() { return M.el.apply(null, arguments); }
  function adds() { return M.S.edits.add || (M.S.edits.add = []); }
  function mineK(k, area) { return adds().filter(function (a) { return a.kind === k && (!area || a.area === area); }); }
  function room(a) { try { return JSON.stringify(M.S.edits).length + JSON.stringify(a).length < ROOM; } catch (e) { return true; } }
  var FULL = 'Mana’s saved space is full. Remove a few old notes or items first.';
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function money(n) { return '$' + (+n).toFixed(2).replace(/\.00$/, ''); }
  function num(v) { v = String(v || '').replace(/[^\d.]/g, ''); return v && isFinite(+v) && +v >= 0 && +v < 1e6 ? +v : null; }
  function appName(k) { return DL ? DL.appName(k) : k; }

  // ---- photos: kept on this device (IndexedDB), never sent anywhere ----
  var DBP = null;
  function db() {
    if (DBP) return DBP;
    DBP = new Promise(function (ok, no) {
      try { var r = indexedDB.open('mana-input', 1); r.onupgradeneeded = function () { r.result.createObjectStore('photos'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; } catch (e) { no(e); }
    });
    return DBP;
  }
  function putPhoto(id, blob) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('photos', 'readwrite'); t.objectStore('photos').put(blob, id); t.oncomplete = function () { ok(true); }; t.onerror = function () { no(t.error); }; }); }); }
  function getPhoto(id) { return db().then(function (d) { return new Promise(function (ok) { var r = d.transaction('photos').objectStore('photos').get(id); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function delPhoto(id) { return db().then(function (d) { d.transaction('photos', 'readwrite').objectStore('photos').delete(id); }).catch(function () {}); }
  function shrink(file) { // longest side 1280 px, JPEG; falls back to the file itself if this browser cannot redraw it
    return new Promise(function (ok0) {
      var once = false, ok = function (v) { if (!once) { once = true; ok0(v); } };
      if (!file || !/^image\//.test(file.type || '')) { ok(null); return; }
      setTimeout(function () { ok(file.size <= 3e6 ? file : null); }, 8000); // a browser that never draws it
      try {
        var u = URL.createObjectURL(file), im = new Image();
        im.onload = function () {
          try {
            var k = Math.min(1, 1280 / Math.max(im.naturalWidth || 1, im.naturalHeight || 1)), c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
            c.toBlob(function (b) { ok(b && b.size ? b : file); }, 'image/jpeg', 0.8);
          } catch (e) { ok(file); }
        };
        im.onerror = function () { URL.revokeObjectURL(u); ok(file.size <= 3e6 ? file : null); };
        im.src = u;
      } catch (e) { ok(file.size <= 3e6 ? file : null); }
    });
  }
  function thumb(id, big) {
    var box = E('div', 'mi-ph' + (big ? ' big' : ''), E('span', 'mu', 'Loading photo\u2026'));
    getPhoto(id).then(function (b) {
      if (!b) { box.replaceChildren(E('span', 'mu', 'Photo is on your other device')); return; }
      try { var im = E('img'); im.alt = 'Your photo'; im.src = URL.createObjectURL(b); box.replaceChildren(im); } catch (e) { box.replaceChildren(E('span', 'mu', 'Photo saved')); }
    });
    return box;
  }
  function photoInput() { var i = E('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('aria-label', 'Photo'); return i; }

  // ---- the one Add box: note, photo or link, for any app ----
  function appSelect(fixed) {
    var sel = E('select'); sel.setAttribute('aria-label', 'Which app');
    (DL ? DL.APPS : [['auto', 'Let Mana decide']]).forEach(function (a) { var o = E('option', '', a[1]); o.value = a[0]; sel.append(o); });
    if (fixed && !DL.APPS.some(function (a) { return a[0] === fixed; })) { var o = E('option', '', 'This screen'); o.value = fixed; sel.append(o); }
    sel.value = fixed || 'auto'; return sel;
  }
  function pick(sel, text) { return sel.value === 'auto' ? (DL ? DL.route(text) : 'tools') : sel.value; }
  function openAdd(tab, fixed) {
    var d = M.q('dlg'); if (!d) return;
    var body = E('div'), tabs = E('div', 'chips mi-tabs');
    var T = [['note', 'Note'], ['photo', 'Photo'], ['link', 'Link']];
    function show(k) {
      [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); });
      body.replaceChildren(k === 'link' ? DL.linkForm(fixed, closeSoon) : form(k, fixed, closeSoon));
    }
    function closeSoon() { setTimeout(function () { if (d.open) d.close(); M.draw(); }, 900); }
    T.forEach(function (t) { var b = M.on(E('button', 'chip', t[1]), function () { show(t[0]); }); b.dataset.k = t[0]; tabs.append(b); });
    d.replaceChildren(E('h3', '', 'Add to Mana Illu'), E('p', 'mu', 'A note, a photo or a link, for any app. Leave the app on Let Mana decide and Mana picks it.'), tabs, body,
      E('div', 'chips', M.on(E('button', 'btn s', 'Close'), function () { d.close(); })));
    show(tab || 'note'); d.showModal();
  }
  function form(kind, fixed, done) {
    var txt = E('textarea'); txt.rows = 3; txt.maxLength = 300;
    txt.placeholder = kind === 'photo' ? 'What is in the photo? (optional, helps Mana pick the app)' : 'Type anything: a reminder, an idea, a number to keep';
    var file = kind === 'photo' ? photoInput() : null, sel = appSelect(fixed), msg = E('p', 'mu'); msg.setAttribute('aria-live', 'polite');
    var go = M.on(E('button', 'btn', kind === 'photo' ? 'Save photo' : 'Save note'), function () {
      var t = txt.value.trim().slice(0, 300), a = { id: uid(kind === 'photo' ? 'ph-' : 'nt-'), kind: kind, t: t, d: DL.isoD(DL.today()), g: kind === 'photo' ? 'Photo you added' : 'Note you added' };
      a.area = pick(sel, t); if (sel.value === 'auto') a.v = 'auto';
      if (mineK(kind).length >= MAX[kind]) { msg.className = 'mu mx-warn'; msg.textContent = 'You have ' + MAX[kind] + ' saved, the most Mana keeps. Remove an old one first.'; return; }
      if (!room(a)) { msg.className = 'mu mx-warn'; msg.textContent = FULL; return; }
      if (kind === 'note') {
        if (t.length < 2) { msg.className = 'mu mx-warn'; msg.textContent = 'Type the note first.'; return; }
        adds().push(a); M.save(); msg.className = 'mu mx-ok'; msg.textContent = 'Saved in ' + appName(a.area) + '.'; txt.value = ''; if (done) done(a); return;
      }
      var f = file.files && file.files[0]; if (!f) { msg.className = 'mu mx-warn'; msg.textContent = 'Pick or take a photo first.'; return; }
      msg.className = 'mu'; msg.textContent = 'Saving\u2026';
      savePhotoItem(a, f).then(function (ok) {
        msg.className = 'mu ' + (ok ? 'mx-ok' : 'mx-warn');
        msg.textContent = ok ? 'Saved in ' + appName(a.area) + '. The photo stays on this device.' : 'This file could not be saved as a photo. Try a JPG or PNG.';
        if (ok) { txt.value = ''; file.value = ''; if (done) done(a); }
      });
    });
    return E('div', 'mx-f', file ? E('label', '', 'Photo (take one or pick from your photos)', file) : null, E('label', '', kind === 'photo' ? 'Caption' : 'Note', txt), E('label', '', 'For which app', sel), E('div', 'chips', go), msg);
  }
  function savePhotoItem(a, f) {
    return shrink(f).then(function (b) {
      if (!b) return false;
      return putPhoto(a.id, b).then(function () { a.who = 'photo'; adds().push(a); M.save(); return true; }, function () { return false; });
    });
  }
  function rmItem(a) {
    return M.on(E('button', 'chip q', 'Remove'), function () {
      M.S.edits.add = adds().filter(function (x) { return x.id !== a.id && !(x.kind === 'tprice' && x.v === a.id); });
      if (a.who === 'photo') delPhoto(a.id); M.save(); M.draw();
    });
  }
  function yoursBlock(area) {
    var L = adds().filter(function (a) { return (a.kind === 'note' || a.kind === 'photo') && a.area === area; }).slice().reverse();
    var rows = L.slice(0, 40).map(function (a) {
      return E('div', 'mx-row', E('div', '', a.kind === 'photo' ? thumb(a.id) : null, a.t ? E('div', '', a.t) : null, E('div', 'mx-url', (a.kind === 'photo' ? 'Photo' : 'Note') + ' \u00b7 ' + (a.d || ''))), rmItem(a));
    });
    return [M.h2('Your notes and photos'), E('div', 'card pad mi-yours', rows.length ? rows : E('p', 'mu', 'Nothing added here yet.'),
      E('div', 'chips', M.on(E('button', 'chip', 'Add a note'), function () { openAdd('note', area); }), M.on(E('button', 'chip', 'Add a photo'), function () { openAdd('photo', area); }),
        M.on(E('button', 'chip', 'Add a link'), function () { openAdd('link', area); })))];
  }

  // ---- Deals: items you track ----
  function prices(id) { return adds().filter(function (a) { return a.kind === 'tprice' && a.v === id; }).sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; }); }
  function lastPrice(it) { var P = prices(it.id); return P.length ? P[P.length - 1] : (it.amt != null ? { amt: it.amt, d: it.d, where: it.where } : null); }
  function status(it) {
    var lp = lastPrice(it), tg = num(it.v);
    if (bought(it)) return ['Bought', ''];
    if (!lp) return ['No price yet', ''];
    if (tg == null) return ['Last seen ' + money(lp.amt), ''];
    if (lp.amt <= tg) return ['At or under your target ' + money(tg), 'mx-ok'];
    return [money(lp.amt - tg) + ' above your target ' + money(tg), 'mx-warn'];
  }
  function bought(it) { return it.g === 'Item you bought'; }
  function asin(u) { var m = /amazon\.com\/(?:[^\/]+\/)?(?:dp|gp\/product)\/([A-Z0-9]{10})/i.exec(u || ''); return m ? m[1].toUpperCase() : ''; }
  function checkLinks(it) {
    var q = encodeURIComponent(it.t.slice(0, 120)), L = [['Google Shopping', 'https://www.google.com/search?tbm=shop&q=' + q]];
    var a = asin(it.url);
    if (a) L.push(['Amazon price history', 'https://camelcamelcamel.com/product/' + a]); else if (it.where === 'Amazon') L.push(['Amazon', 'https://www.amazon.com/s?k=' + q]);
    var S = { Costco: 'https://www.costco.com/s?keyword=' + q, 'H-E-B': 'https://www.heb.com/search?q=' + q, Walmart: 'https://www.walmart.com/search?q=' + q, Target: 'https://www.target.com/s?searchTerm=' + q };
    if (S[it.where]) L.push([it.where, S[it.where]]);
    if (it.where === 'Ross') L.push(['Ross is in store only', 'https://www.google.com/maps/search/?api=1&query=Ross+Dress+for+Less+near+75025']);
    if (it.url && DL.check(it.url).ok) L.push(['Your link', it.url]);
    return L;
  }
  function trackForm(done) {
    var file = photoInput(), what = E('input'); what.placeholder = 'What is it, like Instant Pot 8 qt'; what.maxLength = 200;
    var st = E('select'); STORES.forEach(function (s) { st.append(E('option', '', s)); });
    var pr = E('input'); pr.inputMode = 'decimal'; pr.placeholder = 'Price you saw, like 89.99 (optional)';
    var tg = E('input'); tg.inputMode = 'decimal'; tg.placeholder = 'Price you want to pay (optional)';
    var ln = E('input'); ln.type = 'url'; ln.placeholder = 'Product link (optional)';
    var msg = E('p', 'mu'); msg.setAttribute('aria-live', 'polite');
    var go = M.on(E('button', 'btn', 'Track this item'), function () {
      var f = file.files && file.files[0], t = what.value.trim().slice(0, 200);
      if (!t && !f) { msg.className = 'mu mx-warn'; msg.textContent = 'Add a photo or describe the item.'; return; }
      if (mineK('track').length >= MAX.track) { msg.className = 'mu mx-warn'; msg.textContent = 'You track ' + MAX.track + ' items, the most Mana keeps. Remove one first.'; return; }
      var p = num(pr.value), g = num(tg.value);
      if ((pr.value.trim() && p == null) || (tg.value.trim() && g == null)) { msg.className = 'mu mx-warn'; msg.textContent = 'Type prices as numbers, like 89.99.'; return; }
      var u = ln.value.trim(); if (u) { var c = DL.check(u); if (!c.ok) { msg.className = 'mu mx-warn'; msg.textContent = 'That link is not saved: ' + (c.why || 'not a safe https link'); return; } u = c.url; }
      var a = { id: uid('tk-'), kind: 'track', area: 'deals', t: t || 'Item in your photo', where: st.value, d: DL.isoD(DL.today()), g: 'Item you track' };
      if (p != null) a.amt = p; if (g != null) a.v = String(g); if (u) a.url = u;
      if (!room(a)) { msg.className = 'mu mx-warn'; msg.textContent = FULL; return; }
      var fin = function () { what.value = pr.value = tg.value = ln.value = ''; file.value = ''; msg.className = 'mu mx-ok'; msg.textContent = 'Tracking it.' + (f ? ' The photo stays on this device.' : ''); if (done) done(a); };
      if (f) savePhotoItem(a, f).then(function (ok) { if (ok) fin(); else { msg.className = 'mu mx-warn'; msg.textContent = 'The photo could not be saved. Try a JPG or PNG, or describe the item.'; } });
      else { adds().push(a); M.save(); fin(); }
    });
    return E('div', 'mx-f', E('label', '', 'Photo (optional)', file), E('label', '', 'Describe it', what), E('label', '', 'Store', st), E('label', '', 'Price you saw', pr), E('label', '', 'Your target price', tg), E('label', '', 'Link', ln), E('div', 'chips', go), msg);
  }
  function logPrice(it, row) {
    var inp = E('input'); inp.inputMode = 'decimal'; inp.placeholder = 'Price now, like 79.99'; inp.setAttribute('aria-label', 'Price now');
    var st = E('select'); STORES.forEach(function (s) { st.append(E('option', '', s)); }); st.value = it.where || 'Other';
    var msg = E('p', 'mu'), f = E('div', 'mx-f', E('label', '', 'Price you see now', inp), E('label', '', 'Where', st), E('div', 'chips', M.on(E('button', 'btn s', 'Save price'), function () {
      var p = num(inp.value); if (p == null) { msg.className = 'mu mx-warn'; msg.textContent = 'Type the price as a number.'; return; }
      if (mineK('tprice').length >= MAX.tprice) { var old = adds().filter(function (a) { return a.kind === 'tprice'; })[0]; M.S.edits.add = adds().filter(function (a) { return a !== old; }); }
      var np = { id: uid('tp-'), kind: 'tprice', area: 'deals', v: it.id, amt: p, where: st.value, d: DL.isoD(DL.today()), g: 'Price you saw', t: '' };
      if (!room(np)) { msg.className = 'mu mx-warn'; msg.textContent = FULL; return; }
      adds().push(np); M.save(); M.draw();
    })), msg);
    row.append(f); inp.focus();
  }
  function trackBlock() {
    var L = mineK('track').slice().reverse();
    var rows = L.map(function (it) {
      var s = status(it), lp = lastPrice(it), P = prices(it.id), row;
      row = E('div', 'mx-row mi-track', E('div', '', it.who === 'photo' ? thumb(it.id) : null, E('b', '', it.t), E('div', 'mx-url', it.where + (lp ? ' \u00b7 last ' + money(lp.amt) + ' on ' + lp.d + (lp.where && lp.where !== it.where ? ' at ' + lp.where : '') : '')),
        E('div', s[1] || 'mu', s[0]), (DL.matches && !bought(it) ? DL.matches(it.t).slice(0, 3) : []).map(function (x) { return E('div', 'mi-m', E('b', '', DL.usd(x.p) + ' '), M.out(x.u, x.t, '')); }), P.length > 1 ? E('div', 'mx-url', 'Prices you saw: ' + P.slice(-5).map(function (x) { return money(x.amt); }).join(', ')) : null,
        E('div', 'chips', checkLinks(it).map(function (l) { return M.out(l[1], l[0], 'chip'); }).concat([
          M.on(E('button', 'chip', 'Log a price'), function () { logPrice(it, row); }),
          M.on(E('button', 'chip', bought(it) ? 'Track again' : 'Bought it'), function () { var x = adds().filter(function (a) { return a.id === it.id; })[0]; if (x) x.g = bought(x) ? 'Item you track' : 'Item you bought'; M.save(); M.draw(); })]))), rmItem(it));
      return row;
    });
    return [M.h2('Items you track'), E('div', 'card pad', E('p', 'mu', 'Prices found for your items show here. You can also log a price you saw and set a target.'),
      rows.length ? rows : null, E('details', 'mi-new', E('summary', 'btn', 'Track a new item'), trackForm(function () { setTimeout(M.draw, 600); })))];
  }

  function css() {
    if (document.getElementById('mi-css')) return; var s = document.createElement('style'); s.id = 'mi-css';
    s.textContent = '.mi-m{margin:4px 0;font-size:15px}.mi-m a{text-decoration:underline;color:inherit}.mi-ph{width:96px;height:96px;border-radius:12px;overflow:hidden;background:var(--soft);display:flex;align-items:center;justify-content:center;margin:2px 0 6px;font-size:12px;text-align:center}' +
      '.mi-ph img{width:100%;height:100%;object-fit:cover}.mi-tabs .chip[aria-pressed=true]{background:var(--ac,#4f46e5);color:#fff}.mi-new summary{list-style:none;display:inline-block;margin-top:8px;cursor:pointer}' +
      '.mi-new summary::-webkit-details-marker{display:none}.mi-track .chips{margin-top:6px}';
    document.head.appendChild(s);
  }

  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({
    id: 'inputs', ver: VER,
    open: function (v) { if (v === 'add' || v === 'photo' || v === 'note') { openAdd(v === 'add' ? 'note' : v); return true; } return false; },
    init: function (m) {
      M = m; css();
      var dl = (window.MANA_ADDONS || []).filter(function (a) { return a.id === 'deals-links' && a.share; })[0]; DL = dl ? dl.share() : null;
      if (!DL) return; // needs the Deals and links add-on for the app list and the link checker
      Object.keys(M.V).forEach(function (k) {
        if (SKIP[k] || typeof M.V[k] !== 'function') return;
        var old = M.V[k];
        M.V[k] = function () {
          var r = old.apply(this, arguments); r = Array.isArray(r) ? r.slice() : [r];
          if (k === 'deals' && DL && DL.tab && DL.tab() !== 'tools') return r;
          if (k === 'deals') { var at = -1; r.forEach(function (n, i) { if (at < 0 && n && n.tagName === 'H2' && /^Gas$/.test(n.textContent)) at = i; }); var tb = trackBlock(); if (at < 0) r = r.concat(tb); else r.splice.apply(r, [at, 0].concat(tb)); }
          return r.concat(yoursBlock(k === 'ideas' ? 'tools' : k));
        };
      });
      var lb = M.q('mxlink'); if (lb) { lb.setAttribute('aria-label', 'Add a note, photo or link'); var nb = lb.cloneNode(true); lb.replaceWith(nb); M.on(nb, function () { openAdd('note', M.view()); }); }
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['\ud83d\udcf7 Add a note or photo in any app; track items in Deals', 'Link button at the top', 'deals']);
    },
    _test: { bought: bought, status: status, asin: asin, checkLinks: checkLinks, num: num, shrink: shrink, setM: function (m) { M = m; }, setDL: function (d) { DL = d; } }
  });
})();
