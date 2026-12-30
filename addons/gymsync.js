/* Mana Illu add-on: gym days tapped in VamFit count on the home page (2026-12-22).
   Asked for: "I marked as I went to gym yesterday but it shows 0 in main page".
   Before, a VamFit tap reached Mana Illu only if one save went through at that moment. Now Mana Illu looks for VamFit's gym days itself, when
   it opens and when he comes back to it: first in this phone's own storage, then in VamFit's list in his Google account.
   Only the gym tick of the last 14 days is added. Each day is added once, so a day he un-ticks here stays un-ticked. No AI, no keys in this file. */
(function () {
  'use strict';
  var EXEC = 'https://script.google.com/macros/s/AKfycbwR8BylWQUPSCn4SeTaqmNos7EBIyGoUhjiutBlzo7NGHrFgv0JeztKf9m_AgAXDrdi/exec', DAYS = 14;
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function days() { var o = [], n = new Date(); n.setHours(12, 0, 0, 0); for (var i = 0; i < DAYS; i++) { var x = new Date(n); x.setDate(n.getDate() - i); o.push(x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2)); } return o; }
  window.MANA_ADDONS = window.MANA_ADDONS || [];
  window.MANA_ADDONS.push({ id: 'gymsync', ver: 'gymsync-1.0 (2026-12-22)', views: {}, init: function (M) {
    var S = M.S, E0 = S.edits, far = {}, last = 0;
    function ready() { return S.edits && S.edits !== E0 && typeof S.edits === 'object'; } // never save before his real data has loaded
    function merge() {
      if (!ready()) return;
      var off = get('gymOff', {}), seen = get('manaGymSeen', {}), D = days(), rt = S.edits.rt, add = 0;
      if (!rt || typeof rt !== 'object' || Array.isArray(rt)) rt = S.edits.rt = {};
      var keep = {}; D.forEach(function (d) { var k = d.replace(/-/g, ''), here = false; try { here = localStorage.getItem('gym' + k) === '1'; } catch (e) {}
        if (seen[k]) keep[k] = 1; if (!(here || far[k]) || off[k]) return;
        if (!(rt[d] && rt[d].gym === 'd') && !seen[k]) { if (!rt[d] || typeof rt[d] !== 'object') rt[d] = {}; rt[d].gym = 'd'; add++; }
        keep[k] = 1; });
      try { localStorage.setItem('manaGymSeen', JSON.stringify(keep)); } catch (e) {}
      if (add) { M.save(); M.draw(); }
    }
    function ask() { var k = null; try { k = localStorage.getItem('fitKey'); } catch (e) {} if (!k || Date.now() - last < 15000) return; last = Date.now();
      fetch(EXEC, { method: 'POST', body: JSON.stringify({ fn: 'fit', k: k, a: {} }) }).then(function (r) { return r.json(); }).then(function (j) { var L = j && j.ok && j.ok.gym; if (Array.isArray(L)) { far = {}; L.forEach(function (x) { far[x] = 1; }); merge(); } }).catch(function () {}); }
    function go() { try { merge(); ask(); } catch (e) { console.log('Mana gymsync', e); } }
    var n = 0, t = setInterval(function () { if (ready()) { clearInterval(t); go(); } else if (++n > 240) clearInterval(t); }, 250);
    addEventListener('pageshow', function (e) { if (e.persisted) go(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
  } });
})();
