/* Mana Illu add-on: weekly body check photos from the phone (2026-12-22).
   Asked for: "there is no option for me to drag and drop on phone ... easy option to upload in app directly".
   The Body check card used to open the OneDrive web folder, which cannot upload from a phone. It now has Front, Side and Back buttons
   (camera or photo library) and one button that hands all of them to the phone's share sheet, where OneDrive is picked.
   Photos stay in this browser's own storage, the same place and shape VamFit uses. Once OneDrive is connected (one time, in VamFit) they are saved by themselves through the family backend; no AI, no keys in this file.
   If the card is not found, or this browser cannot keep photos, the old OneDrive link stays as it was. */
(function () {
  'use strict';
  var VER = 'bodyphotos-1.2 (2026-12-22)', LINK = 'a[href*="22d05647997d4868"]', POSES = ['Front', 'Side', 'Back'], WEEK = 6 * 864e5;
  function E(t, c) { var e = document.createElement(t); if (c) e.className = c; for (var i = 2; i < arguments.length; i++) { var x = arguments[i]; if (x != null) e.append(x); } return e; }
  function day() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  function db() { return new Promise(function (ok, no) { try { var r = indexedDB.open('vamfitPhotos', 1);
    r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains('p')) r.result.createObjectStore('p', { keyPath: 'id' }); };
    r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; } catch (e) { no(e); } }); }
  function all() { return db().then(function (d) { return new Promise(function (ok, no) { var q = d.transaction('p').objectStore('p').getAll(); q.onsuccess = function () { d.close(); ok(q.result || []); }; q.onerror = function () { d.close(); no(q.error); }; }); }); }
  function write(puts, dels) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('p', 'readwrite'), s = t.objectStore('p');
    puts.forEach(function (r) { s.put(r); }); (dels || []).forEach(function (i) { s.delete(i); });
    t.oncomplete = function () { d.close(); ok(); }; t.onerror = t.onabort = function () { d.close(); no(t.error || new Error('full')); }; }); }); }
  function shrink(f) { return new Promise(function (ok0) { // longest side 1280 px JPEG; the original if this phone cannot redraw it
    var u = URL.createObjectURL(f), im = new Image(), done = false, ok = function (b) { if (done) return; done = true; URL.revokeObjectURL(u); ok0(b); };
    setTimeout(function () { ok(f); }, 8000); im.onerror = function () { ok(f); };
    im.onload = function () { try { var k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(function (b) { ok(b && b.size ? b : f); }, 'image/jpeg', 0.85); } catch (e) { ok(f); } };
    im.src = u; }); }
  function newest(L) { var o = {}, now = Date.now(); L.forEach(function (r) { if (r && r.b && now - r.at <= WEEK && (!o[r.pose] || o[r.pose].at < r.at)) o[r.pose] = r; }); return o; }

  var box = null, msg, slots, send, steps, see, SHOW = false, CUR = {}, URLS = [], SHARING = false, AUTO = false, BUSY = false, note;
  function say(t) { msg.textContent = t; }
  function todo() { return POSES.map(function (p) { return CUR[p]; }).filter(function (r) { return r && !r.sent; }); }
  function paint() {
    URLS.forEach(function (u) { URL.revokeObjectURL(u); }); URLS = [];
    slots.replaceChildren.apply(slots, POSES.map(function (p) {
      var r = CUR[p], inp = E('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('aria-label', p + ' photo');
      inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (f) add(p, f); });
      var l = E('label', 'bp-s' + (r ? ' has' : ''), inp);
      if (r && !SHOW) l.append(E('span', 'bp-i', '\u2705')); else if (r) { var u = URL.createObjectURL(r.b), im = E('img'); URLS.push(u); im.src = u; im.alt = p + ' ' + r.d; l.append(im); } else l.append(E('span', 'bp-i', '\ud83d\udcf7'));
      l.append(E('b', '', p), E('span', 'bp-n', r ? (r.sent ? 'Saved \u2713' : 'Ready') + ' \u00b7 retake' : 'Tap to add')); return l; }));
    var got = POSES.filter(function (p) { return CUR[p]; }), n = todo().length, need = ['Front', 'Side'].filter(function (p) { return !CUR[p]; });
    see.hidden = !got.length; see.textContent = SHOW ? 'Hide photos' : 'Show photos';
    var S = [[!need.length, 'Photos', got.length ? got.join(', ') + ' added' + (need.length ? '. Still to add: ' + need.join(', ').toLowerCase() : '') : 'Tap the boxes below: front and side. Back is optional'],
      [got.length > 0 && !n, 'Copy in OneDrive', !got.length ? 'After you add photos' : n ? (AUTO ? 'Saving by itself\u2026' : 'Tap Save to OneDrive below') : got.every(function (p) { return CUR[p].od; }) ? 'Saved by itself' : 'Sent from this phone'],
      [false, 'Waist and numbers', 'Save your waist below, then open VamFit \u203a Sunday body check. That is what updates your plan']], nx = 0; while (nx < 2 && S[nx][0]) nx++;
    steps.replaceChildren.apply(steps, S.map(function (x, i) { return E('li', '', E('span', '', x[0] ? '\u2705' : i === nx ? '\ud83d\udc49' : '\u25ab\ufe0f'), E('div', '', E('b', '', x[1] + (!x[0] && i === nx ? ' \u00b7 next' : '')), E('div', 'mu', x[2]))); }));
    send.hidden = !n || AUTO; note.textContent = AUTO ? 'Photos save to your OneDrive by themselves, in the Apps folder.' : 'Saving opens the share sheet: pick OneDrive, then 05. Health \u203a 07. Body-Check. The photos go nowhere else.'; send.textContent = 'Save ' + (n === 1 ? '1 photo' : n + ' photos') + ' to OneDrive';
  }
  function load() { return all().then(function (L) { CUR = newest(L); paint(); }); }
  function add(p, f) {
    if (f.type && !/^image\//.test(f.type)) { say('That is not a photo.'); return; }
    say('Adding ' + p.toLowerCase() + '\u2026');
    shrink(f).then(function (b) { var d = day(), at = Date.now(), r = { id: d + '-' + p + '-' + at + '-' + Math.random().toString(36).slice(2, 7), d: d, pose: p, b: b, at: at }, old = CUR[p];
      return write([r], old && old.d === d ? [old.id] : []).then(function () { CUR[p] = r; paint(); var left = POSES.filter(function (x) { return !CUR[x]; });
        if (AUTO) { auto(); return; } say(left.length ? p + ' added. Next: ' + left[0].toLowerCase() + ', or save now.' : 'All added. Tap Save to OneDrive.'); });
    }).catch(function () { say('Could not keep the photo on this phone (storage full or private browsing).'); });
  }
  function od(a) { return new Promise(function (ok, no) { google.script.run.withSuccessHandler(ok).withFailureHandler(no).od(a); }); }
  function b64(b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { no(r.error); }; r.readAsDataURL(b); }); }
  function auto() { // one photo at a time; any trouble brings the Save button back
    var r = todo()[0]; if (!AUTO || BUSY || !r || !box) return; BUSY = true; say('Saving ' + r.pose.toLowerCase() + ' to OneDrive\u2026');
    b64(r.b).then(function (x) { return od({ act: 'put', name: 'Vamshi - Body Check - ' + r.pose + ' - ' + r.d + '.jpg', b64: x }); }).then(function (o) {
      if (!o || !o.saved) { var e = new Error('no'); e.sign = o && o.bad === 'signin'; throw e; }
      r.sent = Date.now(); r.od = 1; return write([r]).then(function () { BUSY = false; say('\u2705 ' + r.pose + ' is in your OneDrive.'); paint(); auto(); });
    }).catch(function (e) { BUSY = AUTO = false; paint(); say(e.sign ? 'OneDrive needs your OK again: open VamFit \u203a Progress photos \u203a Automatic save to OneDrive.' : 'Could not reach OneDrive. The photo is safe on this phone. It tries again next time, or tap Save.'); });
  }
  function odCheck() { try { od({ act: 'status' }).then(function (o) { if (o && o.v && o.on) { AUTO = true; if (box) { paint(); auto(); } } }).catch(function () {}); } catch (e) {} }
  function share() {
    var L = todo(); if (!L.length || SHARING) return;
    var F = L.map(function (r) { return new File([r.b], 'Vamshi - Body Check - ' + r.pose + ' - ' + r.d + '.jpg', { type: r.b.type || 'image/jpeg' }); }); // no waiting before share(): iPhone needs it right after the tap
    var mark = function (t) { L.forEach(function (r) { r.sent = Date.now(); }); say(t); return write(L).then(paint, paint); };
    var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: F })); } catch (e) {}
    if (can) { SHARING = true; navigator.share({ files: F }).then(function () { SHARING = false; return mark('Done. If you picked OneDrive, they are in the folder you chose.'); },
      function (e) { SHARING = false; say(e && e.name === 'AbortError' ? 'Not saved yet. Tap the button when you are ready.' : 'The share sheet did not open. Tap the button again.'); }); return; }
    F.forEach(function (f, i) { setTimeout(function () { var a = E('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, i * 400); });
    mark('Downloaded. Move them into 07. Body-Check.');
  }
  function build(folder) {
    slots = E('div', 'bp-g'); send = E('button', 'btn bp-go'); send.type = 'button'; send.hidden = true; send.addEventListener('click', share);
    steps = E('ol', 'bp-st'); see = E('button', 'chip'); see.type = 'button'; see.addEventListener('click', function () { SHOW = !SHOW; paint(); });
    msg = E('p', 'mu'); msg.setAttribute('aria-live', 'polite');
    var f = E('a', 'mu', 'See the folder in OneDrive'); f.href = folder; f.target = '_blank'; f.rel = 'noopener noreferrer';
    box = E('div', 'bp', E('p', 'mu', 'Same spot, same light, before food. Tap each box to take or pick a photo.'), steps, slots, send, msg, see,
      note = E('p', 'mu'), f);
  }
  function fix(root) {
    var a = root.querySelector(LINK); if (!a || (box && box.contains(a))) return;
    var card = a.closest('section'), row = a.closest('.chips') || a; if (!card) return;
    if (!box) build(a.href);
    var p = card.querySelector('p.mu'); if (p && /OneDrive app tap/.test(p.textContent)) p.remove();
    row.replaceWith(box);
  }
  function css() { var s = E('style'); s.textContent = '.bp{margin:8px 0 14px}.bp-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.bp-s{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:112px;padding:8px 4px;border:1.5px dashed currentColor;border-radius:14px;cursor:pointer;text-align:center;overflow:hidden}.bp-s.has{border-style:solid}.bp-s input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;margin:0;padding:0}.bp-s:focus-within{outline:3px solid #0a84ff;outline-offset:2px}.bp-s img{width:100%;height:96px;object-fit:cover;border-radius:9px}.bp-st{list-style:none;margin:10px 0;padding:0}.bp-st li{display:flex;gap:10px;padding:5px 0}.bp-i{font-size:26px;line-height:1.2}.bp-n{font-size:12px;opacity:.75}.bp-go{width:100%;min-height:48px}.bp-go[hidden]{display:none}'; document.head.append(s); }
  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({ id: 'bodyphotos', ver: VER, views: {}, init: function (M) {
    var main = M.q('#main'); if (!main || !window.indexedDB) return;
    all().then(function (L) { css(); CUR = newest(L);
      (M.BUILT || []).forEach(function (b) { if (/Body check: waist here/.test(b[0])) b[0] = '\ud83d\udcf8 Body check: waist and photos here, saved to your OneDrive'; });
      var run = function () { try { var had = !!box; fix(main); if (!had && box) { paint(); auto(); } } catch (e) { console.log('Mana bodyphotos', e); } };
      new MutationObserver(run).observe(main, { childList: true, subtree: true }); run(); odCheck();
      document.addEventListener('visibilitychange', function () { if (!document.hidden && box && !SHARING) load().catch(function () {}); });
    }).catch(function () {}); // no storage: the old link stays
  } });
})();
