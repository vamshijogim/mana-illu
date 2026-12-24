/* Mana Illu add-on: FSA figures (Duet optimize, 2026-12-22).
   The Money FSA card and the Home FSA tile were built from the old receipt list only, so they showed money "ready to claim"
   after the plan year's election was already used. This add-on reads the FSA figures at run time from the master notes the app
   already loads (MASTER INBOX lines, newest first, then MASTER SNAPSHOT) and shows election, used and left.
   No family figures are kept in this file. If no FSA figures are found, the page stays exactly as it was. */
(function () {
  'use strict';
  var VER = 'fsa-2026-12-24a';
  var NUM = '\\$\\s?([\\d,]+(?:\\.\\d{1,2})?)';
  function n(s) { return Math.round(parseFloat(String(s).replace(/,/g, '')) * 100) / 100; }
  function money(v) { return '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function text(x) { return x && typeof x.text === 'string' ? x.text : ''; }
  // Each source is a list of { t: clause text, d: 'YYYY-MM-DD' or '' }, newest first.
  function sources(J) {
    var out = [], inbox = text(J && J.inbox), snap = text(J && J.snap);
    var lines = (inbox.split('--- LINES TO MERGE ---')[1] || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).reverse();
    lines.forEach(function (l) { var m = l.match(/^(\d{4}-\d{2}-\d{2})\s*\|/); if (m) out.push({ t: l, d: m[1], src: 'MASTER INBOX' }); });
    var sd = (snap.split('\n')[0].match(/cloud-merged (\d{4}-\d{2}-\d{2})/) || ['', ''])[1];
    snap.split('\n').forEach(function (l) { if (/\bFSA\b/.test(l)) out.push({ t: l, d: sd, src: 'MASTER SNAPSHOT' }); });
    return out;
  }
  function clauses(t) { return t.split(/;\s|\.\s(?=[A-Z(])|\s\|\s/).filter(function (c, i, A) { return /\bFSA\b/.test(c) || i > 0 && /\bFSA\b/.test(A[i - 1]) && /^(?:used|left|spent|paid) \$/i.test(c.trim()); }); }
  function read(c) {
    if (/\bvs\.?\b|\?|UNCONFIRMED|ASK-FIRST/i.test(c)) return null;
    var f = {}, m;
    if ((m = c.match(new RegExp('election (?:of )?' + NUM, 'i')))) f.election = n(m[1]);
    if ((m = c.match(new RegExp('(?:used|paid|spent) ' + NUM, 'i')))) f.used = n(m[1]);
    if ((m = c.match(new RegExp('\\bleft ' + NUM, 'i'))) || (m = c.match(new RegExp(NUM + ' left\\b', 'i')))) f.left = n(m[1]);
    if (f.used == null && (/uses (?:up )?the whole\b[^.]*\belection/i.test(c) || /\b(?:all|fully|completely) (?:used|spent|gone)\b|\bused up\b|\bnothing left\b/i.test(c) && !/\bnot (?:all|fully|yet)\b/i.test(c))) f.whole = true;
    return Object.keys(f).length ? f : null;
  }
  // Newest value of each figure wins; older lines only fill what is missing.
  function facts(J) {
    var R = {}, when = {};
    sources(J).forEach(function (s) {
      clauses(s.t).forEach(function (c) {
        var f = read(c); if (!f) return;
        ['election', 'used', 'left', 'whole'].forEach(function (k) { if (f[k] != null && R[k] == null) { R[k] = f[k]; when[k] = s; } });
      });
    });
    if (R.used == null && R.whole && R.election != null) { R.used = R.election; when.used = when.whole; }
    if (R.left == null && R.election != null && R.used != null) R.left = Math.max(0, Math.round((R.election - R.used) * 100) / 100);
    if (R.used == null && R.election != null && R.left != null) R.used = Math.round((R.election - R.left) * 100) / 100;
    if (R.election == null && R.whole) { R.election = 0; R.used = 0; R.left = 0; R.bare = 1; } // "used up" without an amount
    if (R.election == null || R.used == null || R.left == null) return null;
    var w = when.used || when.left || when.election || when.whole;
    R.d = w.d; R.src = w.src;
    return R;
  }
  function nice(d) { var p = d.split('-'); return p.length === 3 ? (+p[1]) + '/' + (+p[2]) : d; }
  function walk(nodes, f) { (nodes || []).forEach(function (x) { if (x && x.nodeType === 1) f(x); }); }
  function fixMoney(nodes, F) {
    walk(nodes, function (card) {
      if (!card.classList.contains('card') || card.dataset.fsa) return;
      var lab = card.firstElementChild;
      if (!lab || lab.tagName !== 'SPAN' || lab.textContent !== 'Ready to claim') return;
      var amt = card.querySelector('.amt.big'), p = card.querySelector('p.mu');
      if (!amt || !p) return;
      card.dataset.fsa = '1';
      lab.textContent = 'Left in the FSA this plan year';
      amt.textContent = money(F.left);
      var s = document.createElement('p'); s.className = 'mu fsa-fig';
      s.textContent = F.bare ? 'All used, says ' + F.src + (F.d ? ' ' + nice(F.d) : '') + '.' : 'Election ' + money(F.election) + ' · used ' + money(F.used) + ' · left ' + money(F.left) + '. From ' + F.src + (F.d ? ' ' + nice(F.d) : '') + '.';
      card.insertBefore(s, p);
      if (F.left <= 0) p.textContent = 'The election is used up, so the receipts below can\u2019t be paid back this plan year. They stay here as a record.';
    });
  }
  function fixHome(nodes, F) {
    walk(nodes, function (box) {
      [].slice.call(box.querySelectorAll ? box.querySelectorAll('button.tile') : []).forEach(function (t) {
        var s = t.querySelector('span:last-child'), b = t.querySelector('b');
        if (!s || !b || !/FSA receipts ready to claim/.test(s.textContent)) return;
        b.textContent = money(F.left);
        s.textContent = F.left > 0 ? 'left in the FSA this plan year' : 'left in the FSA, all used this plan year';
      });
    });
  }
  /* No figure could be read: never show the old receipt list as money to claim (12/24, it said $593.94 while another tab said $0). */
  function unsure(nodes) {
    walk(nodes, function (box) { [].slice.call(box.querySelectorAll ? box.querySelectorAll('button.tile') : []).forEach(function (t) { var s = t.querySelector('span:last-child'), b = t.querySelector('b'); if (s && b && /FSA receipts ready to claim/.test(s.textContent)) { b.textContent = 'FSA'; s.textContent = 'balance not read yet. Check Inspira'; } });
      var lab = box.classList.contains('card') && box.firstElementChild; if (lab && lab.tagName === 'SPAN' && lab.textContent === 'Ready to claim') { var a = box.querySelector('.amt.big'), p = box.querySelector('p.mu'); if (a && p) { lab.textContent = 'FSA balance not read yet'; a.textContent = 'Check Inspira'; p.textContent = 'The receipts below are a record. Claim only if Inspira shows money left.'; } } }); }
  var LS = 'mana.fsa.last'; function keep(f) { try { if (f) localStorage.setItem(LS, JSON.stringify(f)); else return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) {} return f; }
  window.MANA_FSA = { facts: facts, ver: VER };
  (window.MANA_ADDONS = window.MANA_ADDONS || []).push({ id: 'fsa', title: VER, init: function (M) {
    var asked = false;
    function F() {
      if (!M.S.jobs && M.cloud && !asked) { asked = true; M.api('jobs', undefined, function (j) { if (j && !j.err) { M.S.jobs = j; if (/^(home|money)$/.test(M.view())) { var y = scrollY; M.draw(); scrollTo(0, y); } } }, function () {}); }
      try { return keep(facts(M.S.jobs)); } catch (e) { console.log('Mana FSA', e); return keep(null); }
    }
    ['money', 'home'].forEach(function (k) {
      var o = M.V[k]; if (typeof o !== 'function') return;
      M.V[k] = function () { var r = o.apply(this, arguments); try { var f = F(); if (f) (k === 'money' ? fixMoney : fixHome)(r, f); else unsure(r); } catch (e) { console.log('Mana FSA ' + k, e); } return r; };
    });
  } });
})();
