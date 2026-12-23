/* Mana Illu add-on: approve a phone or laptop for the kids' apps. The reply made here opens one device only.
   The app keys are read from approve.enc.json with this device's own hub key, kept in memory, never shown. Sealing: learn-hub/gate.js. */
(function () {
  'use strict';
  var M = null, VER = 'approve-1.0', APP = { V: { n: 'Vibha', u: 'vibha/' }, J: { n: 'Jeevika', u: 'jeevika/' } };
  function E() { return M.el.apply(null, arguments); }
  function log() { try { return JSON.parse(localStorage.getItem('mana.appr') || '[]'); } catch (e) { return []; } }
  function card() { var b = E('button', 'card pad ap-card', E('b', '', 'Approve a device'), E('small', 'mu', 'Open Vibha\u2019s or Jeevika\u2019s app on a new phone or laptop')); b.type = 'button'; return M.on(b, function () { M.go('approve'); }); }
  function view() {
    var ta = E('textarea', 'ap-in'); ta.rows = 4; ta.placeholder = 'Paste the whole message here'; ta.setAttribute('aria-label', 'Request message');
    var res = E('div', 'ap-res'); res.setAttribute('role', 'status');
    async function read() {
      res.replaceChildren(); var t = ta.value, m = /R([VJ])\.([\w-]{87})(?![\w-])/.exec(t); if (!t.trim()) return;
      if (!m) { res.append(E('p', 'ap-bad', 'No request found. Copy the whole message that starts with \u201cDad, please approve\u201d.')); return; }
      var app = APP[m[1]], raw, cd, keys = await window.GATE.parent();
      try { raw = window.GATE.un(m[2]); cd = await window.GATE.code(raw); } catch (e) { raw = null; }
      if (!raw || ta.value !== t) return;
      if (!keys) { res.replaceChildren(E('p', 'ap-bad', 'Could not read your keys. Check the internet, then open Mana Illu from your own link again.')); return; }
      var link; try { link = 'https://vamshijogim.github.io/' + app.u + '#a=' + await window.GATE.seal(m[1], keys[m[1]], raw); } catch (e) { res.replaceChildren(E('p', 'ap-bad', 'This request is damaged. Ask again from the device.')); return; }
      if (ta.value !== t) return;
      var msg = 'Approved. Tap this on the same device:\n' + link + '\n\nIf it does not open there, copy this whole message and paste it on the lock page.';
      var c = E('input'); c.type = 'checkbox'; var go = E('button', 'btn', 'Approve and send reply'); go.type = 'button'; go.disabled = true; c.onchange = function () { go.disabled = !c.checked; };
      M.on(go, async function () {
        var ok = false; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ text: msg }); ok = 'Sent.'; } } catch (e) { if (e && e.name === 'AbortError') return; }
        if (!ok) try { await navigator.clipboard.writeText(msg); ok = 'Copied. Paste it in a message to ' + app.n + '.'; } catch (e) { var a = E('textarea'); a.value = msg; document.body.append(a); a.select(); try { if (document.execCommand('copy')) ok = 'Copied. Paste it in a message to ' + app.n + '.'; } catch (x) {} a.remove(); }
        if (!ok) { done.textContent = 'Could not copy. Try again.'; return; }
        done.textContent = ok; var L = log().filter(function (x) { return x.c !== cd; }); L.unshift({ a: m[1], c: cd, d: new Date().toISOString().slice(0, 10) }); try { localStorage.setItem('mana.appr', JSON.stringify(L.slice(0, 20))); } catch (e) {} list();
      });
      var done = E('p', 'mu'); done.setAttribute('role', 'status');
      res.replaceChildren(E('b', 'ap-h', app.n + '\u2019s app'), E('p', 'mu', 'Look at the device in your hand. It must show this code:'), E('div', 'ap-code', cd), E('label', 'ap-ck', c, E('span', '', 'The device is in my hand and the code is the same')), go, done);
    }
    ta.addEventListener('input', read);
    var paste = M.on(E('button', 'btn', 'Paste the message'), async function () { try { ta.value = await navigator.clipboard.readText(); read(); } catch (e) { ta.focus(); } }); paste.type = 'button';
    var hist = E('div');
    function list() { var L = log(); hist.replaceChildren.apply(hist, L.length ? [E('section', 'card pad', E('b', 'ap-h', 'Approved from this device')) ] : []); if (L.length) L.forEach(function (x) { hist.firstChild.append(E('div', 'ap-row', E('span', '', APP[x.a] ? APP[x.a].n : ''), E('span', 'mu', x.c), E('span', 'mu', x.d))); }); }
    list();
    var how = E('ol', 'ap-how'); ['On her phone or laptop, open the app and tap Ask Dad.', 'She sends you the message it makes.', 'Copy that message and paste it here.', 'Check the code, approve, and send the reply back.', 'She opens the reply on that same device.'].forEach(function (x) { how.append(E('li', '', x)); });
    return [E('div', 'ap-g', E('section', 'card pad', E('b', 'ap-h', 'How it works'), how, E('p', 'mu', 'The reply opens one device only. Forwarded to anyone else, it does nothing. Your own devices need no approval.')),
      E('section', 'card pad', E('b', 'ap-h', 'New request'), paste, ta, res)), hist];
  }
  var CSS = '.ap-card{display:grid;gap:2px;text-align:left;width:100%;font:inherit;color:inherit;border:0;cursor:pointer;min-height:56px;margin-bottom:12px}.ap-card b{font-size:17px}.ap-card small{font-size:14px}.ap-g{display:grid;gap:14px;align-items:start}.ap-g section{margin:0}.ap-g+div{margin-top:14px}@media(max-width:899px){.ap-g section:last-child{order:-1}}@media(min-width:900px){.ap-g{grid-template-columns:1fr 1fr}}.ap-res .btn{background:#0a66c2;color:#fff}.ap-h{display:block;font-size:19px;margin:0 0 8px}.ap-how{margin:0 0 10px;padding-left:22px}.ap-how li{margin:0 0 6px}.ap-in{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border-radius:12px;margin:10px 0;border:1px solid var(--mu);background:var(--card);color:var(--tx)}.ap-code{font:700 32px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:3px;margin:4px 0 10px}.ap-ck{display:flex;gap:10px;align-items:center;min-height:44px;margin:0 0 10px;cursor:pointer}.ap-ck input{width:22px;height:22px;flex:none}.ap-res .btn:disabled{opacity:.45}.ap-bad{color:var(--r,#b3261e);font-weight:600}.ap-row{display:grid;grid-template-columns:1fr auto auto;gap:14px;padding:10px 0;border-top:1px solid var(--ln)}';
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'approve', ver: VER, titles: { approve: 'Approve a device' }, views: { approve: view },
    init: function (m) {
      M = m; var s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
      var o = M.V.tools; if (typeof o === 'function') M.V.tools = function () { var r = o.apply(this, arguments); try { r = (Array.isArray(r) ? r : [r]).slice(); r.unshift(card()); } catch (e) { console.log('Mana approve', e); } return r; };
      if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['Approve a device for the girls\u2019 apps', 'Tools, first card', 'approve']);
    } });
})();
