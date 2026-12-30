/* Mana Illu add-on: Notes and reminders on Home (12/26). The box itself, the sorting and the date reading are in /learn-hub/notes.js (shared with the girls' apps).
   This file only places it and keeps it the same on phone and laptop: each device holds a copy (mana.notes.v1), and the family's own save holds one (S.edits.notes).
   The newest change of each note wins, so an old open page cannot wipe a new note. No AI, no notes in this file. */
(function () {
  'use strict';
  var KEY = 'mana.notes.v1', M, NT = null, busy = false, again = false, tm = 0, E0;
  function arr(v) { return Array.isArray(v) ? v : []; }
  function local() { try { return arr(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return []; } }
  function ready() { return M.S.edits && (M.S.edits !== E0 || !M.cloud); } // never save before the real data has loaded
  function get() { return NOTES.merge(local(), M.S.edits && M.S.edits.notes); }
  function put(L) { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} if (M.S.edits) M.S.edits.notes = L; clearTimeout(tm); tm = setTimeout(go, 500); }
  function go() {
    if (!ready()) { clearTimeout(tm); tm = setTimeout(go, 1000); return; } if (busy) { again = true; return; } busy = true;
    var S = M.S, was = JSON.stringify(S.edits), end = function (far) { busy = false; far = arr(far); var L = NOTES.merge(get(), far), t = JSON.stringify(L); S.edits.notes = L; var changed = t !== JSON.stringify(local()); try { localStorage.setItem(KEY, t); } catch (e) {}
      if (t !== JSON.stringify(NOTES.merge(far, []))) M.save(); if (changed && NT && !NT.busy()) NT.paint(); if (again) { again = false; go(); } };
    if (!M.cloud) return end(S.edits.notes);
    M.api('load', undefined, function (r) { var far = {}, k; try { far = JSON.parse(r && r.edits || '{}') || {}; } catch (e) {} if (!far.done && !far.add) { busy = false; return; } // not a real answer: touch nothing
      if (JSON.stringify(S.edits) === was) for (k in far) if (k !== 'notes' && far[k] != null) S.edits[k] = far[k]; end(far.notes); }, function () { busy = false; clearTimeout(tm); tm = setTimeout(go, 30000); });
  }
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'notes', ver: 'notes-1.0 (2026-12-26)', init: function (m) {
    M = m; E0 = M.S.edits; if (!window.NOTES || typeof M.V.home !== 'function') return; var o = M.V.home;
    M.V.home = function () { var r = o.apply(this, arguments); try { r = r.slice(); var c = M.el('section', 'card pad'); c.id = 'notesCard'; c.style.marginBottom = '12px'; NT = NOTES.mount(c, { kind: 'home', get: get, put: put, talk: true });
      var i = r.findIndex(function (x) { return x && x.classList && x.classList.contains('apptop'); }); r.splice(i < 0 ? 1 : i, 0, c); } catch (e) { console.log('Mana notes', e); } return r; };
    var n = 0, t = setInterval(function () { if (ready()) { clearInterval(t); go(); } else if (++n > 240) clearInterval(t); }, 250);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); }); setInterval(function () { if (!document.hidden) go(); }, 3e5);
    if (M.BUILT) M.BUILT.splice(Math.max(0, M.BUILT.length - 1), 0, ['Notes and reminders: type or say it, sorted into groceries, bills, calls', 'Home, under Needs you now', 'home']);
  } });
})();
