/* Mana Illu add-on: weekly body check photos from the phone (2026-12-22).
   Asked for: "there is no option for me to drag and drop on phone ... easy option to upload in app directly".
   The Body check card used to open the OneDrive web folder, which cannot upload from a phone. It now has Front, Side and Back buttons
   (camera or photo library) and one button that hands all of them to the phone's share sheet, where OneDrive is picked.
   Laptop (2.0): drop photos on the card or pick several at once; Save writes them straight into the OneDrive folder on that laptop (picked once, Chrome or Edge).
   Photos stay in this browser's own storage, the same place and shape VamFit uses. Once OneDrive is connected (one time, in VamFit) they are saved by themselves through the family backend; no AI, no keys in this file.
   3.0 (12/27, "i will only upload in the app... rest you had to take care"): the phone only uploads. The photo waits in the family mailbox as a draft
   (server: od_ in the family script) and this page, the next time it is open on the laptop, writes it into the OneDrive folder, checks its size and clears the wait.
   If the card is not found, or this browser cannot keep photos, the old OneDrive link stays as it was. */
(function () {
  'use strict';
  var VER = 'bodyphotos-3.3 (2026-12-27)', LINK = 'a[href*="22d05647997d4868"]', POSES = ['Front', 'Side', 'Back'], WEEK = 6 * 864e5;
  function E(t, c) { var e = document.createElement(t); if (c) e.className = c; for (var i = 2; i < arguments.length; i++) { var x = arguments[i]; if (x != null) e.append(x); } return e; }
  function day() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
  function db() { return new Promise(function (ok, no) { try { var r = indexedDB.open('vamfitPhotos', 1);
    r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains('p')) r.result.createObjectStore('p', { keyPath: 'id' }); };
    r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; } catch (e) { no(e); } }); }
  function all() { return db().then(function (d) { return new Promise(function (ok, no) { var q = d.transaction('p').objectStore('p').getAll(); q.onsuccess = function () { d.close(); ok(q.result || []); }; q.onerror = function () { d.close(); no(q.error); }; }); }); }
  function write(puts, dels) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('p', 'readwrite'), s = t.objectStore('p');
    puts.forEach(function (r) { s.put(r); }); (dels || []).forEach(function (i) { s.delete(i); });
    t.oncomplete = function () { d.close(); ok(); }; t.onerror = t.onabort = function () { d.close(); no(t.error || new Error('full')); }; }); }); }
  function shrink(f) { return new Promise(function (ok0, no0) { // longest side 1280 px JPEG; the original if this phone cannot redraw it
    var u = URL.createObjectURL(f), im = new Image(), done = false, ok = function (b) { if (done) return; done = true; URL.revokeObjectURL(u); ok0(b); };
    setTimeout(function () { ok(f); }, 8000); im.onerror = function () { heic(f).then(function (y) { if (y) ok(f); else if (!done) { done = true; no0(new Error('notphoto')); } }); }; // a broken file never replaces a good photo
    im.onload = function () { try { var k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(function (b) { ok(b && b.size ? b : f); }, 'image/jpeg', 0.85); } catch (e) { ok(f); } };
    im.src = u; }); }
  function heic(f) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(f.size > 10000 && /^ftyp(he|mi|ms|av)/.test(String.fromCharCode.apply(null, new Uint8Array(r.result)))); }; r.onerror = function () { ok(false); }; r.readAsArrayBuffer(f.slice(4, 12)); }); }
  function newest(L) { var o = {}, now = Date.now(); L.forEach(function (r) { if (r && r.b && now - r.at <= WEEK && (!o[r.pose] || o[r.pose].at < r.at)) o[r.pose] = r; }); return o; }

  // ---- laptop: a folder on this computer, remembered by the browser ----
  var PC = false, DIR = null; try { PC = !matchMedia('(pointer:coarse)').matches; } catch (e) {}
  var CANDIR = PC && typeof window.showDirectoryPicker === 'function';
  function ddb(mode, f) { return new Promise(function (ok, no) { var r = indexedDB.open('manaFolder', 1); r.onupgradeneeded = function () { r.result.createObjectStore('h'); }; r.onerror = function () { no(r.error); };
    r.onsuccess = function () { var d = r.result, t = d.transaction('h', mode), q = f(t.objectStore('h')); t.oncomplete = function () { d.close(); ok(q.result); }; t.onerror = function () { d.close(); no(t.error); }; }; }); }
  var PATH = '%USERPROFILE%\\OneDrive\\Personal\\1. Master\\Family\\01. Vamshi\\05. Health\\07. Body-Check', WHERE = 'OneDrive \u203a Personal \u203a 1. Master \u203a Family \u203a 01. Vamshi \u203a 05. Health \u203a 07. Body-Check';
  function pick() { return window.showDirectoryPicker({ id: 'bodycheck', mode: 'readwrite', startIn: 'documents' }).then(function (h) { if (!/body-?check/i.test(h.name)) { var e = new Error('wrong'); e.name = 'WrongFolder'; e.dir = h.name; throw e; } DIR = h; if (box) paint(); return ddb('readwrite', function (s) { return s.put(h, 'body'); }).catch(function () {}).then(function () { return h; }); }); }
  function toFolder() { // must start from a click: the browser may ask to allow the folder again
    var L = todo(); if (!L.length || SHARING) return; SHARING = true;
    var ask = DIR ? DIR.requestPermission({ mode: 'readwrite' }).then(function (p) { if (p !== 'granted') { var e = new Error('no'); e.name = 'AbortError'; throw e; } return DIR; }) : pick();
    ask.then(function (h) { say('Saving\u2026'); return L.reduce(function (P, r) { return P.then(function () { return h.getFileHandle('Vamshi - Body Check - ' + r.pose + ' - ' + r.d + '.jpg', { create: true }); })
      .then(function (f) { return f.createWritable(); }).then(function (w) { return w.write(r.b).then(function () { return w.close(); }); }).then(function () { r.sent = Date.now(); r.dir = h.name; return write([r]); }); }, Promise.resolve()).then(function () { return h; }); })
      .then(function (h) { SHARING = false; paint(); say('\u2705 Saved in the folder \u201c' + h.name + '\u201d. OneDrive uploads it by itself.'); })
      .catch(function (e) { SHARING = false; paint(); if (e && e.name === 'AbortError') { say('Not saved yet. Click the button when you are ready.'); return; }
        if (e && e.name === 'WrongFolder') { say(wrong(e)); return; }
        if (e && e.name === 'NotFoundError') { DIR = null; paint(); say('That folder was moved or renamed. Click Save and pick it again.'); return; } say('Could not write to that folder. Click Change folder and pick 07. Body-Check.'); });
  }
  function wrong(e) { return 'You picked \u201c' + e.dir + '\u201d. Pick 07. Body-Check: ' + WHERE + '.'; }
  // ---- photos that came from the phone: into the folder, checked, then cleared ----
  var WAIT = [], DRAIN = false, TOLD = '', HOME = null;
  function drain(click) {
    if (!CANDIR || !RELAY || DRAIN || !WAIT.length) return Promise.resolve(); DRAIN = true;
    var ok = !DIR ? (click ? pick() : Promise.resolve(null)) : (click ? DIR.requestPermission({ mode: 'readwrite' }) : DIR.queryPermission({ mode: 'readwrite' })).then(function (p) { return p === 'granted' ? DIR : null; });
    return ok.then(function (h) { if (!h) return 0; TOLD = 'Saving\u2026'; home(); var n = 0; return WAIT.slice().reduce(function (P, w) { return P.then(function () { return od({ act: 'get', id: w.id }); }).then(function (o) { if (!o || !o.b64) return;
        var x = atob(o.b64), u = new Uint8Array(x.length); for (var i = 0; i < x.length; i++) u[i] = x.charCodeAt(i);
        return h.getFileHandle(o.name, { create: true }).then(function (f) { return f.createWritable().then(function (q) { return q.write(u).then(function () { return q.close(); }); }).then(function () { return f.getFile(); }); })
          .then(function (f) { if (f.size !== u.length) throw new Error('size'); return od({ act: 'done', id: w.id }); }).then(function () { n++; WAIT = WAIT.filter(function (y) { return y !== w; }); }); }); }, Promise.resolve()).then(function () { return n; }); })
      .then(function (n) { DRAIN = false; if (n) TOLD = '\u2705 ' + (n === 1 ? '1 photo' : n + ' photos') + ' from your phone saved in 07. Body-Check.'; home(); if (box && n) say(TOLD); })
      .catch(function (e) { DRAIN = false; TOLD = e && e.name === 'WrongFolder' ? wrong(e) : e && e.name === 'AbortError' ? '' : e && e.name === 'NotFoundError' ? 'The folder was moved. Click Save and pick 07. Body-Check again.' : 'Could not save yet. The photos are safe; click Save to try again.'; if (e && e.name === 'NotFoundError') DIR = null; home(); });
  }
  function home() { // one card on the laptop's Home, only while photos wait or right after they were saved
    if (!HOME) return; HOME.hidden = !WAIT.length && !TOLD; if (HOME.hidden) return; var b = E('button', 'btn', 'Save to OneDrive'); b.type = 'button'; b.addEventListener('click', function () { drain(true); });
    var cp = E('button', 'chip', 'Copy folder path'); cp.type = 'button'; cp.addEventListener('click', function () { navigator.clipboard.writeText(PATH).then(function () { cp.textContent = 'Copied'; }, function () {}); });
    HOME.replaceChildren(E('b', '', WAIT.length ? (WAIT.length === 1 ? '1 body check photo' : WAIT.length + ' body check photos') + ' from your phone' : 'Body check photos'), E('p', 'mu', TOLD || (DIR ? 'One click saves them in 07. Body-Check. If Chrome asks, choose Allow on every visit: then it needs no click.' : 'First time only: click Save, then pick this folder: ' + WHERE + '.')), WAIT.length && !DRAIN ? E('div', 'chips', b, DIR ? null : cp) : ''); }
  function waiting() { if (!CANDIR || !RELAY) return; od({ act: 'list' }).then(function (o) { WAIT = o && o.L || []; if (WAIT.length) { TOLD = ''; home(); drain(false); } }).catch(function () {}); }
  var UP = {}, rec, box = null, chg, msg, slots, send, steps, see, SHOW = false, CUR = {}, URLS = [], SHARING = false, AUTO = false, RELAY = false, BUSY = false, note, FOLDER = '';
  function say(t) { msg.textContent = t; }
  function todo() { return POSES.map(function (p) { return CUR[p]; }).filter(function (r) { return r && (AUTO ? !r.od && !r.dir : !r.sent); }); }
  // 3.2 (12/27, "where is the enter button"): one place for his numbers, VamFit's check-in; it says what was saved and what changed. The old waist row here is hidden.
  function nums() { try { var L = JSON.parse(localStorage.getItem('bodyLog') || '[]'), x = L[L.length - 1]; return x && x.waist && Date.now() - x.t < WEEK ? x : null; } catch (e) { return null; } }
  function choose() { var p = POSES.filter(function (x) { return !CUR[x]; })[0] || 'Front'; slots.querySelector('[data-p="' + p + '"] input').click(); }
  function stepSave() { if (!POSES.some(function (p) { return CUR[p]; })) { say('Add a photo first, then it can go to OneDrive.'); choose(); return; } if (!todo().length) { window.open(FOLDER, '_blank', 'noopener'); return; } if (AUTO) { if (BUSY) say('It is already on its way\u2026'); else auto(); return; } share(); }
  function paint() {
    URLS.forEach(function (u) { URL.revokeObjectURL(u); }); URLS = [];
    slots.replaceChildren.apply(slots, POSES.map(function (p) {
      var r = CUR[p], inp = E('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = PC; inp.setAttribute('aria-label', p + ' photo');
      inp.addEventListener('change', function () { if (inp.files && inp.files.length) many(inp.files, p); });
      var l = E('label', 'bp-s' + (r ? ' has' : ''), inp); l.dataset.p = p;
      if (r && !SHOW) l.append(E('span', 'bp-i', '\u2705')); else if (r) { var u = URL.createObjectURL(r.b), im = E('img'); URLS.push(u); im.src = u; im.alt = p + ' ' + r.d; l.append(im); } else l.append(E('span', 'bp-i', '\ud83d\udcf7'));
      l.append(E('b', '', p), E('span', 'bp-n', r ? (todo().indexOf(r) < 0 ? 'Saved \u2713' : 'Ready') + ' \u00b7 ' + (PC ? 'replace' : 'retake') : PC ? 'Click or drop' : 'Tap to add')); return l; }));
    var got = POSES.filter(function (p) { return CUR[p]; }), n = todo().length, need = ['Front', 'Side'].filter(function (p) { return !CUR[p]; });
    see.hidden = !got.length; see.textContent = SHOW ? 'Hide photos' : 'Show photos';
    var num = nums(), S = [[!need.length, 'Photos', got.length ? got.join(', ') + ' added' + (need.length ? '. Still to add: ' + need.join(', ').toLowerCase() : '') : (PC ? 'Drop them on the boxes, or click a box' : 'Tap the boxes') + ': front and side. Back is optional'],
      [got.length > 0 && !n, 'Copy in OneDrive', !got.length ? 'After you add photos' : n ? (AUTO ? 'Saving by itself\u2026' : (PC ? 'Click' : 'Tap') + ' Save to OneDrive') : got.every(function (p) { return CUR[p].od; }) ? (RELAY ? 'Sent. Your laptop puts them in 07. Body-Check when Mana Illu is open there' : 'Saved by itself') : got.every(function (p) { return CUR[p].dir; }) ? 'Saved in the folder ' + CUR[got[0]].dir : 'Sent from this ' + (PC ? 'laptop' : 'phone')],
      num ? [true, 'Your numbers', 'Waist ' + num.waist + ' in, saved ' + num.d, 'See what changed'] : [false, 'Your numbers', 'These change your exercise and food', 'Enter my numbers']], nx = 0; while (nx < 3 && S[nx][0]) nx++;
    // 3.3 (12/27, "why aren't they clickable? they are all greyed out"): every step is a button that does what it names
    var lab = [got.length === 3 ? 'Replace' : need.length < 2 && got.length ? 'Add ' + (need[0] || 'back').toLowerCase() : 'Choose photos', !got.length ? 'Add photos first' : n ? (AUTO ? 'Send now' : 'Save now') : 'Open folder', num ? 'See or change' : 'Enter my numbers'];
    steps.replaceChildren.apply(steps, S.map(function (x, i) { var b = E(i === 2 ? 'a' : 'button', 'bp-b' + (!x[0] && i === nx ? ' nx' : ''), E('span', '', x[0] ? '\u2705' : i === nx ? '\ud83d\udc49' : '\ud83d\udd35'), E('span', 'bp-t', E('b', '', x[1] + (!x[0] && i === nx ? ' \u00b7 next' : '')), E('span', '', x[2])), E('span', 'bp-a', lab[i] + ' \u203a')); if (i === 2) b.href = '/vamfit/#checkin'; else { b.type = 'button'; b.addEventListener('click', i ? stepSave : choose); } return E('li', '', b); }));
    proof(); send.hidden = !n || AUTO; chg.hidden = !DIR || AUTO; note.textContent = AUTO ? 'You only upload. They go by themselves to ' + WHERE + '.' : CANDIR ? (DIR ? 'Saves straight into the folder \u201c' + DIR.name + '\u201d on this laptop.' : 'First time only: pick this folder: ' + WHERE + '. After that, one click saves.') : PC ? 'This browser downloads the photos; drag them into 07. Body-Check in OneDrive. In Chrome or Edge they save straight into the folder.' : 'Saving opens the share sheet: pick ' + WHERE + '.'; send.textContent = 'Save ' + (n === 1 ? '1 photo' : n + ' photos') + ' to OneDrive';
  }
  // 3.1 (12/27, "there is no confirmation on if the photo i uploaded is in the app"): one line per photo: when it was added, its size, and where it is now
  function when(t) { var d = new Date(t); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  function size(b) { return b.size > 1e6 ? (b.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b.size / 1000)) + ' KB'; }
  function state(p, r) { if (UP[p]) return UP[p]; if (!r) return ['', '']; if (BUSY === r.id) return ['w', '\u23f3 In the app. Sending to OneDrive\u2026']; if (r.err && todo().indexOf(r) >= 0) return ['x', '\u274c In the app, but not sent: ' + when(r.err)];
    if (r.od) return ['k', '\u2705 In the app. Sent ' + when(r.sent)]; if (r.dir) return ['k', '\u2705 In the app. Saved in ' + r.dir + ' ' + when(r.sent)]; if (r.sent) return ['k', '\u2705 In the app. Handed over ' + when(r.sent)]; return ['k', '\u2705 Uploaded: it is in the app. Not in OneDrive yet']; }
  function proof() { var L = POSES.filter(function (p) { return CUR[p] || UP[p]; }), last = POSES.map(function (p) { return CUR[p]; }).filter(Boolean).sort(function (a, b) { return b.at - a.at; })[0]; rec.hidden = !L.length;
    rec.replaceChildren.apply(rec, [last ? E('b', '', 'Last photo: ' + last.pose + ', ' + when(last.at)) : null].concat(L.map(function (p) { var r = CUR[p], st = state(p, r), d = E('div', 'bp-r ' + st[0], E('b', '', p), r ? E('span', 'mu', 'Uploaded ' + when(r.at) + ' \u00b7 ' + size(r.b)) : null, E('span', 'bp-x', st[1])); if (st[0] === 'x') { var b = E('button', 'chip', 'Try again'); b.type = 'button'; b.addEventListener('click', function () { if (UP[p]) { delete UP[p]; proof(); slots.querySelector('[data-p="' + p + '"] input').click(); } else { delete r.err; odCheck(); } }); d.append(b); } return d; })).filter(Boolean)); }
  function load() { return all().then(function (L) { CUR = newest(L); paint(); }); }
  function many(fs, from) { // several files: the box used first, then the empty ones, then the rest
    var L = Array.prototype.filter.call(fs || [], function (f) { return !f.type || /^image\//.test(f.type); }); if (!L.length) { say('That is not a photo.'); return; }
    var o = (from ? [from] : []).concat(POSES.filter(function (p) { return p !== from && !CUR[p]; }), POSES.filter(function (p) { return p !== from && CUR[p]; }));
    L.slice(0, 3).reduce(function (P, f, i) { return P.then(function () { return add(o[i], f); }); }, Promise.resolve()).then(function () { if (L.length > 3) say('Used the first 3 photos.'); });
  }
  function add(p, f) {
    if (f.type && !/^image\//.test(f.type)) { say('That is not a photo.'); return Promise.resolve(); }
    UP[p] = ['w', '\u23f3 Uploading\u2026']; proof(); say('Uploading ' + p.toLowerCase() + '\u2026');
    return shrink(f).then(function (b) { var d = day(), at = Date.now(), r = { id: d + '-' + p + '-' + at + '-' + Math.random().toString(36).slice(2, 7), d: d, pose: p, b: b, at: at }, old = CUR[p];
      return write([r], old && old.d === d ? [old.id] : []).then(all).then(function (L) { if (!L.some(function (x) { return x.id === r.id && x.b && x.b.size === b.size; })) throw new Error('not kept'); delete UP[p]; CUR[p] = r; paint(); var left = POSES.filter(function (x) { return !CUR[x]; });
        if (AUTO) { auto(); return; } say(left.length ? p + ' uploaded. Next: ' + left[0].toLowerCase() + ', or save now.' : 'All added. ' + (PC ? 'Click' : 'Tap') + ' Save to OneDrive.'); });
    }).catch(function (e) { var np = e && e.message === 'notphoto'; UP[p] = ['x', '\u274c Failed ' + when(Date.now()) + (np ? '. This file cannot be opened as a photo. Pick another one' : '. The photo is not in the app')]; proof(); say(np ? 'That file is broken or not a photo. Your earlier photo is safe.' : 'This browser could not keep the photo (storage full or private browsing).'); });
  }
  function od(a) { return new Promise(function (ok, no) { google.script.run.withSuccessHandler(ok).withFailureHandler(no).od(a); }); }
  function b64(b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { no(r.error); }; r.readAsDataURL(b); }); }
  function auto() { // one photo at a time; any trouble brings the Save button back
    var r = todo()[0]; if (!AUTO || BUSY || !r || !box) return; BUSY = r.id; proof(); say('Sending ' + r.pose.toLowerCase() + ' to OneDrive\u2026');
    b64(r.b).then(function (x) { return od({ act: 'put', name: 'Vamshi - Body Check - ' + r.pose + ' - ' + r.d + '.jpg', b64: x }); }).then(function (o) {
      if (!o || !o.saved) { var e = new Error('no'); e.sign = o && o.bad === 'signin'; throw e; }
      r.sent = Date.now(); r.od = 1; delete r.err; return write([r]).then(function () { BUSY = false; say('\u2705 ' + r.pose + (RELAY ? ' sent. Nothing more to do on this ' + (PC ? 'laptop' : 'phone') + '.' : ' is in your OneDrive.')); if (RELAY) waiting(); paint(); auto(); });
    }).catch(function (e) { BUSY = AUTO = false; r.err = Date.now(); write([r]).catch(function () {}); paint(); say(e.sign ? 'OneDrive needs your OK again: open VamFit \u203a Progress photos \u203a Automatic save to OneDrive.' : 'Could not reach OneDrive. The photo is safe in this browser. It tries again next time, or tap Save.'); });
  }
  function odCheck() { try { od({ act: 'status' }).then(function (o) { if (o && o.v && o.on) { AUTO = true; RELAY = !!o.relay; if (box) { paint(); auto(); } waiting(); } }).catch(function () {}); } catch (e) {} }
  function share() {
    if (CANDIR) { toFolder(); return; }
    var L = todo(); if (!L.length || SHARING) return;
    var F = L.map(function (r) { return new File([r.b], 'Vamshi - Body Check - ' + r.pose + ' - ' + r.d + '.jpg', { type: r.b.type || 'image/jpeg' }); }); // no waiting before share(): iPhone needs it right after the tap
    var mark = function (t) { L.forEach(function (r) { r.sent = Date.now(); }); say(t); return write(L).then(paint, paint); };
    var can = false; try { can = !PC && !!(navigator.canShare && navigator.canShare({ files: F })); } catch (e) {}
    if (can) { SHARING = true; navigator.share({ files: F }).then(function () { SHARING = false; return mark('Done. If you picked OneDrive, they are in the folder you chose.'); },
      function (e) { SHARING = false; say(e && e.name === 'AbortError' ? 'Not saved yet. Tap the button when you are ready.' : 'The share sheet did not open. Tap the button again.'); }); return; }
    F.forEach(function (f, i) { setTimeout(function () { var a = E('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, i * 400); });
    mark('Downloaded. Move them into 07. Body-Check.');
  }
  function build(folder) {
    FOLDER = folder;
    rec = E('div', 'bp-rc'); rec.setAttribute('role', 'status'); slots = E('div', 'bp-g'); send = E('button', 'btn bp-go'); send.type = 'button'; send.hidden = true; send.addEventListener('click', share);
    steps = E('ol', 'bp-st'); see = E('button', 'chip'); see.type = 'button'; see.addEventListener('click', function () { SHOW = !SHOW; paint(); });
    chg = E('button', 'chip', 'Change folder'); chg.type = 'button'; chg.hidden = true; chg.addEventListener('click', function () { pick().then(function () { say('Folder changed.'); }).catch(function () {}); }); msg = E('p', 'mu'); msg.setAttribute('aria-live', 'polite');
    var f = E('a', 'mu', 'See the folder in OneDrive'); f.href = folder; f.target = '_blank'; f.rel = 'noopener noreferrer';
    box = E('div', 'bp', E('p', 'mu', 'Same spot, same light, before food.' + (PC ? '' : ' Tap each box to take or pick a photo.')), E('div', 'bp-2', E('div', 'bp-l', steps), E('div', '', slots, rec, send, msg, note = E('p', 'mu'), E('div', 'chips', see, chg, f))));
    f.className = 'chip';
    if (PC) { var off = function () { box.classList.remove('drag'); };
      box.addEventListener('dragover', function (e) { e.preventDefault(); box.classList.add('drag'); }); box.addEventListener('dragleave', function (e) { if (!box.contains(e.relatedTarget)) off(); });
      box.addEventListener('drop', function (e) { e.preventDefault(); off(); var s = e.target.closest && e.target.closest('.bp-s'); many(e.dataTransfer && e.dataTransfer.files, s ? s.dataset.p : null); }); }
  }
  function fix(root) {
    var a = root.querySelector(LINK); if (!a || (box && box.contains(a))) return;
    var card = a.closest('section'), row = a.closest('.chips') || a; if (!card) return;
    if (!box) build(a.href);
    var p = card.querySelector('p.mu'); if (p && /OneDrive app tap/.test(p.textContent)) p.remove();
    row.replaceWith(box); var w = card.querySelector('.phrow'); if (w) { w.hidden = true; w.style.display = 'none'; [].forEach.call(card.children, function (x) { if (x.textContent === 'Save waist') x.style.display = 'none'; }); }
  }
  function css() { var s = E('style'); s.textContent = '.bp{margin:8px 0 14px}.bp-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.bp-s{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:112px;padding:8px 4px;border:1.5px dashed currentColor;border-radius:14px;cursor:pointer;text-align:center;overflow:hidden}.bp-s.has{border-style:solid}.bp-s input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;margin:0;padding:0}.bp-s:focus-within{outline:3px solid #0a84ff;outline-offset:2px}.bp-s img{width:100%;height:96px;object-fit:cover;border-radius:9px}.bp-rc{display:grid;gap:8px;margin:10px 0}.bp-rc[hidden]{display:none}.bp-r{display:grid;gap:2px;border:1px solid var(--ln,#d2d2d7);border-left:4px solid #15803d;border-radius:12px;padding:10px 12px;line-height:1.4}.bp-r.w{border-left-color:#b45309}.bp-r.x{border-left-color:#b91c1c}.bp-r .chip{justify-self:start;min-height:44px;margin-top:6px}.bp-b{appearance:none;font:inherit;width:100%;box-sizing:border-box;display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:4px 12px;align-items:center;text-align:left;text-decoration:none;color:var(--tx,#1d1d1f);background:var(--soft,#f5f5f7);border:1.5px solid var(--ln,#d2d2d7);border-radius:16px;padding:12px 14px;min-height:64px;cursor:pointer}.bp-b:hover{border-color:#0a7a43}.bp-b.nx{border-color:#0a7a43}.bp-b>span:first-child{font-size:20px}.bp-t{display:grid;gap:2px}.bp-t b{font-size:17px}.bp-t>span{font-size:14px;color:var(--tx,#1d1d1f);opacity:.8}.bp-a{font-weight:650;font-size:15px;white-space:nowrap;border-radius:99px;padding:9px 14px;background:var(--card,#fff);border:1px solid var(--ln,#d2d2d7)}.bp-b.nx .bp-a{background:#0a7a43;color:#fff;border-color:#0a7a43}@media(max-width:480px){.bp-a{grid-column:2;justify-self:start}}.bp-st{list-style:none;margin:10px 0;padding:0}.bp-st li{display:flex;gap:10px;padding:5px 0}.bp-i{font-size:26px;line-height:1.2}.bp-n{font-size:12px;opacity:.75}.bp-go{width:100%;min-height:48px}.bp-go[hidden],.bp-home[hidden]{display:none}.bp-home{border-left:4px solid var(--ac)}.bp-home .btn{min-height:46px;background:#0a66c2;color:#fff}.bp .chips{margin-top:10px}.bp-2{display:flex;flex-direction:column}.bp-l{order:2}.bp.drag .bp-s{border-color:#0a84ff;background:rgba(10,132,255,.08)}@media(min-width:900px){.bp-l{order:0}.bp-2{display:grid;grid-template-columns:minmax(260px,1fr) minmax(420px,1.6fr);gap:8px 32px;align-items:start}.bp-s{min-height:170px}.bp-s:hover{background:rgba(127,127,127,.08)}.bp-s img{height:132px}.bp-go{width:auto;min-width:240px}}'; document.head.append(s); }
  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({ id: 'bodyphotos', ver: VER, views: {}, init: function (M) {
    var main = M.q('main'); if (!main || !window.indexedDB) return;
    var hv = CANDIR && M.V.home; if (typeof hv === 'function') M.V.home = function () { var r = hv.apply(this, arguments); if (!Array.isArray(r)) return r; HOME = E('section', 'card pad bp-home'); HOME.setAttribute('aria-live', 'polite'); home(); r = r.slice(); r.unshift(HOME); return r; };
    all().then(function (L) { return CANDIR ? ddb('readonly', function (s) { return s.get('body'); }).then(function (h) { DIR = h || null; }, function () {}).then(function () { return L; }) : L; }).then(function (L) { css(); CUR = newest(L);
      (M.BUILT || []).forEach(function (b) { if (/Body check: waist here/.test(b[0])) b[0] = '\ud83d\udcf8 Body check: waist and photos here, saved to your OneDrive'; });
      var run = function () { try { var had = !!box; fix(main); if (!had && box) { paint(); auto(); } } catch (e) { console.log('Mana bodyphotos', e); } };
      new MutationObserver(run).observe(main, { childList: true, subtree: true }); run(); odCheck();
      document.addEventListener('visibilitychange', function () { if (!document.hidden && RELAY && !DRAIN) waiting(); if (!document.hidden && box && !SHARING) load().catch(function () {}); });
    }).catch(function () {}); // no storage: the old link stays
  } });
})();
