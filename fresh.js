/* An open page inside Mana Illu (Food, Poker) moves to the newest version by itself: when it opens, when you come back to it, and every 10 minutes.
   tools/stamp.py writes data-build into the page before every publish. While you type, or in the middle of a poker lesson, it shows an Update button instead. */
(function () {
  var me = document.currentScript, mine = me.dataset.build, last = 0, busy = 0;
  function go(b) { try { if (sessionStorage.getItem('fresh') === b) return; sessionStorage.setItem('fresh', b); } catch (e) {} var u = new URL(location.href); u.searchParams.set('b', b); location.replace(u.href); }
  function typing() { var e = document.activeElement; return e && /^(TEXTAREA|SELECT|INPUT)$/.test(e.tagName) && !/^(checkbox|radio|button)$/.test(e.type) && e.value; }
  function bar(b) { if (document.getElementById('frbar')) return; var x = document.createElement('button'); x.id = 'frbar'; x.type = 'button'; x.textContent = 'New version ready. Update'; x.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(20px + env(safe-area-inset-bottom));z-index:9999;background:#0066cc;color:#fff;border:0;border-radius:99px;min-height:48px;padding:0 22px;font:600 16px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);cursor:pointer'; x.onclick = function () { try { sessionStorage.removeItem('fresh'); } catch (e) {} go(b); }; document.body.append(x); }
  function look(first) { if (busy || document.hidden || Date.now() - last < 3e4) return; busy = 1; last = Date.now();
    fetch(location.pathname + '?t=' + last, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) { var m = h.match(/data-build="(\w+)"/); if (!m || m[1] === mine) return; if (!first && (typing() || document.body.classList.contains('psc') || document.body.classList.contains('vt'))) bar(m[1]); else go(m[1]); }).catch(function () {}).then(function () { busy = 0; }); }
  look(true); document.addEventListener('visibilitychange', function () { look(); }); addEventListener('focus', function () { look(); }); setInterval(look, 6e5);
})();
