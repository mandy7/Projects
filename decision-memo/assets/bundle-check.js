/* Bundle check: would two products earn more as a bundle than sold apart? Runs in the browser; nothing is sent or stored. */
(function () {
  'use strict';
  var TU = window.TU, $ = TU.$, num = TU.num, fmt = TU.fmt, esc = TU.esc;
  var MAXSEG = 6, EPS = 1e-9;
  var PRE = {
    opp: { note: 'Example, invented: two groups with opposite tastes, as in the textbook cable-TV case. One group would pay 10 for the first product and 3 for the second. The other would pay 3 and 10. It costs nothing to serve either.', na: 'Product A', nb: 'Product B', ca: 0, cb: 0, segs: [{ name: 'Mostly want A', n: 50, a: 10, b: 3 }, { name: 'Mostly want B', n: 50, a: 3, b: 10 }] },
    same: { note: 'Example, invented: valuations that move together. One group values both products highly and the other values both lowly. It costs nothing to serve either.', na: 'Product A', nb: 'Product B', ca: 0, cb: 0, segs: [{ name: 'Heavy users', n: 50, a: 10, b: 10 }, { name: 'Light users', n: 50, a: 3, b: 3 }] },
    cost: { note: 'Example, invented: the second product is an add-on that buyers value at 1 but that costs 2 to serve. Putting it in a bundle sells it to everyone.', na: 'Core product', nb: 'Add-on', ca: 0, cb: 2, segs: [{ name: 'Core buyers', n: 60, a: 10, b: 1 }, { name: 'Price-sensitive', n: 40, a: 8, b: 1 }] }
  };
  var state = { na: 'Product A', nb: 'Product B', ca: 0, cb: 0, rv: '', segs: [] };
  var box = $('bd-rows');

  function pick(s, o) {
    var best = null, bs = -1, wa = s.a, wb = s.b;
    function t(kind, surplus, paid) { if (surplus < -EPS) return; if (surplus > bs + EPS) { bs = surplus; best = { kind: kind, paid: paid }; } }
    if (o.pU != null) t('bundle', wa + wb - o.pU, o.pU);
    if (o.pA != null && o.pB != null) t('both', wa + wb - o.pA - o.pB, o.pA + o.pB);
    if (o.pA != null) t('A', wa - o.pA, o.pA);
    if (o.pB != null) t('B', wb - o.pB, o.pB);
    return best;
  }
  function evalOffer(segs, o, cA, cB) {
    var rev = 0, profit = 0, buyers = { bundle: 0, both: 0, A: 0, B: 0 }, per = [];
    segs.forEach(function (s) {
      var c = pick(s, o); per.push(c); if (!c) return;
      var cost = c.kind === 'A' ? cA : c.kind === 'B' ? cB : cA + cB;
      rev += s.n * c.paid; profit += s.n * (c.paid - cost); buyers[c.kind] += s.n;
    });
    return { o: o, rev: rev, profit: profit, buyers: buyers, per: per };
  }
  function uniq(a) { var m = {}; return a.filter(function (x) { var k = String(x); if (m[k]) return false; m[k] = 1; return true; }).sort(function (x, y) { return x - y; }); }
  function better(x, y) { return !y || x.profit > y.profit + EPS || (Math.abs(x.profit - y.profit) <= EPS && x.rev > y.rev + EPS); }

  function solve(segs, cA, cB) {
    var candA = uniq(segs.map(function (s) { return s.a; }).filter(function (x) { return x > 0; })).concat([null]);
    var candB = uniq(segs.map(function (s) { return s.b; }).filter(function (x) { return x > 0; })).concat([null]);
    var sums = []; segs.forEach(function (s) { segs.forEach(function (t) { sums.push(s.a + t.b); }); });
    var candU = uniq(sums.filter(function (x) { return x > 0; }));
    var sep = null, bun = null, mix = null, i, j, k, r;
    for (i = 0; i < candA.length; i++) for (j = 0; j < candB.length; j++) { r = evalOffer(segs, { pA: candA[i], pB: candB[j] }, cA, cB); if (better(r, sep)) sep = r; }
    for (k = 0; k < candU.length; k++) { r = evalOffer(segs, { pU: candU[k] }, cA, cB); if (better(r, bun)) bun = r; }
    for (i = 0; i < candA.length; i++) for (j = 0; j < candB.length; j++) for (k = 0; k < candU.length; k++) { r = evalOffer(segs, { pA: candA[i], pB: candB[j], pU: candU[k] }, cA, cB); if (better(r, mix)) mix = r; }
    if (!bun) bun = { o: { pU: null }, rev: 0, profit: 0, buyers: { bundle: 0, both: 0, A: 0, B: 0 }, per: segs.map(function () { return null; }) };
    var win = 'sep', best = sep;
    if (bun.profit > best.profit * 1.005 + EPS) { win = 'bundle'; best = bun; }
    if (mix.profit > best.profit * 1.005 + EPS) { win = 'mixed'; best = mix; }
    return { sep: sep, bundle: bun, mixed: mix, win: win };
  }
  function corr(segs) {
    var N = 0, ma = 0, mb = 0; segs.forEach(function (s) { N += s.n; ma += s.n * s.a; mb += s.n * s.b; });
    if (N <= 0) return null; ma /= N; mb /= N;
    var va = 0, vb = 0, cv = 0; segs.forEach(function (s) { va += s.n * Math.pow(s.a - ma, 2); vb += s.n * Math.pow(s.b - mb, 2); cv += s.n * (s.a - ma) * (s.b - mb); });
    if (va < EPS || vb < EPS) return null; return cv / Math.sqrt(va * vb);
  }
  function payLess(segs, from, to) {
    var cnt = 0, give = 0;
    segs.forEach(function (s, i) { var a = from.per[i], b = to.per[i]; if (a && b && b.paid < a.paid - EPS) { cnt += s.n; give += s.n * (a.paid - b.paid); } });
    return { n: cnt, give: give };
  }

  function segsClean() { return state.segs.map(function (s) { return { name: s.name, n: Math.max(0, num(s.n)), a: Math.max(0, num(s.a)), b: Math.max(0, num(s.b)) }; }).filter(function (s) { return s.n > 0; }); }

  function build() {
    box.innerHTML = '';
    state.segs.forEach(function (s, i) {
      var d = document.createElement('div'); d.className = 'tl-seg';
      d.innerHTML = '<label>Group<input class="inp" type="text" data-f="name" maxlength="30"></label><label>Customers<input class="inp" type="number" inputmode="numeric" min="0" step="1" data-f="n"></label><label><span data-lab="a"></span><input class="inp" type="number" inputmode="decimal" min="0" step="any" data-f="a"></label><label><span data-lab="b"></span><input class="inp" type="number" inputmode="decimal" min="0" step="any" data-f="b"></label><button type="button" class="pcrm" aria-label="Remove this group">&times;</button>';
      box.appendChild(d);
      d.querySelectorAll('[data-f]').forEach(function (el) { var f = el.getAttribute('data-f'); el.value = s[f]; el.addEventListener('input', function () { s[f] = el.value; update(); }); });
      d.querySelector('.pcrm').addEventListener('click', function () { state.segs.splice(i, 1); build(); update(); });
    });
    $('bd-add').disabled = state.segs.length >= MAXSEG;
  }

  function card(title, r, cur, win, kind) {
    var o = r.o, b = r.buyers, rows = [];
    function price(label, v) { rows.push([label, v == null ? 'Not offered' : fmt(cur, v)]); }
    if (kind === 'bundle') price('Bundle price', o.pU);
    else { price(state.na + ' price', o.pA); price(state.nb + ' price', o.pB); if (kind === 'mixed') price('Bundle price', o.pU); }
    rows.push(['Revenue', fmt(cur, r.rev)]); rows.push(['Profit', fmt(cur, r.profit)]);
    var bs = []; if (b.bundle) bs.push('bundle ' + b.bundle); if (b.both) bs.push('both ' + b.both); if (b.A) bs.push(esc(state.na) + ' only ' + b.A); if (b.B) bs.push(esc(state.nb) + ' only ' + b.B);
    rows.push(['Buyers', bs.length ? bs.join(', ') : 'None']);
    return '<div class="tl-card' + (win ? ' win' : '') + '"><h3>' + title + (win ? ' &middot; best' : '') + '</h3><dl>' + rows.map(function (x) { return '<dt>' + x[0].replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl></div>';
  }

  function update() {
    state.na = $('bd-na').value || 'Product A'; state.nb = $('bd-nb').value || 'Product B';
    state.ca = num($('bd-ca').value); state.cb = num($('bd-cb').value); state.rv = $('bd-rv').value;
    document.querySelectorAll('[data-lab=a]').forEach(function (e) { e.textContent = 'Would pay for ' + state.na; });
    document.querySelectorAll('[data-lab=b]').forEach(function (e) { e.textContent = 'Would pay for ' + state.nb; });
    var cur = $('bd-cur').value, segs = segsClean(), vd = $('bd-verdict'), dt = $('bd-detail'), cards = $('bd-cards');
    if (!segs.length) { vd.textContent = 'Add a group with at least one customer.'; dt.textContent = ''; cards.innerHTML = ''; return; }
    var R = solve(segs, state.ca, state.cb), c = corr(segs), parts = [];
    var base = R.sep.profit, win = R.win, bestR = R[win === 'sep' ? 'sep' : win === 'bundle' ? 'bundle' : 'mixed'];
    function gain(x) { return base > EPS ? (x.profit - base) / base : null; }
    if (base <= EPS && bestR.profit <= EPS) { vd.innerHTML = '<mark>No offer earns a profit</mark> on these numbers.'; }
    else if (win === 'sep') { vd.innerHTML = 'On these numbers, <mark>sell them apart</mark>. A bundle adds no more than a small amount.'; }
    else {
      var g = gain(bestR), gt = g == null ? '' : ' It earns ' + TU.pct(g, 0) + ' more profit than the best separate prices.';
      vd.innerHTML = win === 'bundle' ? '<mark>Sell them only as a bundle</mark>.' + gt : '<mark>Sell each alone and as a bundle</mark>.' + gt;
    }
    if (c != null) parts.push('Across your groups, what buyers would pay for the two products moves ' + (c < -0.2 ? 'in opposite directions' : c > 0.2 ? 'together' : 'only loosely together') + ' (correlation ' + (Math.round(c * 100) / 100).toFixed(2) + '). ' + (c < -0.2 ? 'That is the case where a bundle tends to help.' : c > 0.2 ? 'That is the case where a bundle tends to add little.' : ''));
    else parts.push('The groups do not differ enough on one product to compute a correlation.');
    var pl = payLess(segs, R.sep, R[win === 'sep' ? 'bundle' : win === 'bundle' ? 'bundle' : 'mixed']);
    if (win !== 'sep' && pl.n > 0) parts.push(Math.round(pl.n) + ' customers would pay less than under separate prices, which gives up ' + fmt(cur, pl.give) + '. The offer still comes out ahead because of the customers it adds or the higher price it can set for them.');
    if (state.cb > 0 || state.ca > 0) { var low = segs.some(function (s) { return s.a < state.ca || s.b < state.cb; }); if (low) parts.push('At least one group would pay less for a product than it costs to serve. Check whether the bundle forces you to serve that product to everyone.'); }
    if (num(state.rv) > 0) {
      var bp = R.bundle.o.pU != null ? R.bundle.o.pU : (R.mixed.o.pU != null ? R.mixed.o.pU : null);
      if (bp != null) { var d = (bp - num(state.rv)) / num(state.rv); parts.push('Your best bundle price is ' + TU.pct(Math.abs(d), 0) + (d < 0 ? ' below' : d > 0 ? ' above' : ' equal to') + ' the rival’s ' + fmt(cur, num(state.rv)) + (d === 0 ? '.' : '. Whether that matters depends on whether the rival’s bundle holds the same things.')); }
    }
    dt.textContent = parts.join(' ');
    cards.innerHTML = card('Separate', R.sep, cur, win === 'sep', 'sep') + card('Bundle only', R.bundle, cur, win === 'bundle', 'bundle') + card('Mixed', R.mixed, cur, win === 'mixed', 'mixed');
  }

  function preset(k) {
    var p = PRE[k]; state.segs = p.segs.map(function (s) { return { name: s.name, n: s.n, a: s.a, b: s.b }; });
    $('bd-na').value = p.na; $('bd-nb').value = p.nb; $('bd-ca').value = p.ca; $('bd-cb').value = p.cb; $('bd-rv').value = '';
    $('bd-pnote').textContent = p.note; build(); update();
  }
  document.querySelectorAll('[data-pre]').forEach(function (b) { b.addEventListener('click', function () { preset(b.getAttribute('data-pre')); }); });
  $('bd-add').addEventListener('click', function () { if (state.segs.length < MAXSEG) { state.segs.push({ name: 'Group ' + (state.segs.length + 1), n: 10, a: 5, b: 5 }); build(); update(); } });
  ['bd-cur', 'bd-na', 'bd-nb', 'bd-ca', 'bd-cb', 'bd-rv'].forEach(function (id) { var el = $(id); el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', update); });
  preset('opp');
  window.__bundle = { solve: solve, corr: corr, preset: preset, segs: segsClean, pick: pick };
})();
