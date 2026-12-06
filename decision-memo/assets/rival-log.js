/* Rival price log: record what a rival charges so it can be compared with your own price, then check whether the change matters. Runs in the browser. Notes are kept in localStorage on this device and nothing is sent. */
(function () {
  'use strict';
  var TU = window.TU, $ = TU.$, esc = TU.esc, num = TU.num;
  var KEY = 'sa-rival-log-v1';
  var COND = [['none', 'None: anyone can get it'], ['card', 'Card or bank offer'], ['member', 'Member or login'], ['app', 'App only'], ['coupon', 'Coupon code'], ['region', 'Region or device'], ['unsure', 'Not sure']];
  var MQ = [
    ['over', 'Our customers also look at this rival'],
    ['plan', 'The change is on a plan or segment we compete on'],
    ['size', 'The price moved by more than the threshold'],
    ['conf', 'What you get at that price changed (features, limits, seats or usage)'],
    ['entry', 'It is a new entry plan, free tier or trial aimed at our buyers'],
    ['terms', 'Contract length, cancellation, payment terms or who can get it changed'],
    ['perm', 'It looks permanent, not a short promotion']
  ];
  var state = { tol: 2, mt: 5, ex: true, rows: [] };
  var box = $('rl-rows');

  function iso(off) { var d = new Date(); d.setDate(d.getDate() - (off || 0)); return d.toISOString().slice(0, 10); }
  function blankMat() { return { over: '', plan: '', size: '', conf: '', entry: '', terms: '', perm: '' }; }
  function blank() { return { rival: '', config: '', seen: iso(0), url: '', shown: '', cond: 'none', most: '', prev: '', ours: '', msg: '', cfg: false, tot: false, trm: false, evi: false, mat: blankMat() }; }
  function examples() {
    return [
      { rival: 'Rival A', config: 'Standard plan, monthly, 5 seats', seen: iso(2), url: 'https://example.com/pricing', shown: 49, cond: 'none', most: '', prev: 55, ours: 52, msg: 'Billed monthly, cancel any time', cfg: true, tot: true, trm: true, evi: true, mat: { over: 'y', plan: 'y', size: '', conf: 'n', entry: 'n', terms: 'n', perm: 'y' } },
      { rival: 'Rival B', config: 'Standard plan, monthly, 5 seats', seen: iso(0), url: 'https://example.org/plans', shown: 39, cond: 'card', most: '', prev: 39, ours: 52, msg: '25% off with a named card', cfg: true, tot: true, trm: true, evi: false, mat: { over: 'y', plan: 'y', size: '', conf: 'n', entry: 'n', terms: 'y', perm: 'n' } },
      { rival: 'Rival C', config: 'Larger plan, annual, 10 seats', seen: iso(21), url: '', shown: 80, cond: 'none', most: '', prev: 80, ours: 52, msg: 'Best price guaranteed', cfg: false, tot: true, trm: false, evi: false, mat: { over: 'n', plan: 'n', size: '', conf: 'n', entry: 'n', terms: 'n', perm: 'n' } }
    ];
  }
  function ageDays(s) { if (!s) return 0; var t = Date.parse(s + 'T00:00:00'); if (!isFinite(t)) return 0; return Math.floor((Date.now() - t) / 86400000); }

  function calc(r) {
    var shown = num(r.shown), ours = num(r.ours), most = num(r.most), prev = num(r.prev), tol = Math.max(0, num(state.tol)) / 100;
    var block = [], cav = [];
    if (!r.cfg) block.push('Not confirmed as the same configuration as yours');
    if (!r.tot) block.push('Not confirmed that the price includes mandatory fees and taxes');
    if (r.cond !== 'none' && !(most > 0)) block.push('The price has a condition. Enter the price most buyers would pay');
    if (!r.trm) cav.push('Terms not confirmed as the same (cancellation, contract length, what is included)');
    if (!r.evi) cav.push('No saved evidence yet (a screenshot or an archive link)');
    var age = ageDays(r.seen); if (age > 14) cav.push('Seen ' + age + ' days ago, so it may have changed');
    var rp = (r.cond !== 'none' && most > 0) ? most : shown;
    var chg = (prev > 0 && rp > 0) ? (rp - prev) / prev : null;
    if (!(shown > 0 && ours > 0)) return { status: 'enter', block: block, cav: cav, gap: 0, cmp: 0, chg: chg };
    var gap = (rp - ours) / ours;
    var status = block.length ? 'na' : (gap < -tol ? 'lose' : gap > tol ? 'beat' : 'meet');
    return { status: status, block: block, cav: cav, gap: gap, cmp: rp, chg: chg };
  }

  /* Materiality: does this change deserve management attention? */
  function materiality(r, c) {
    var m = r.mat || blankMat(), mt = Math.max(0, num(state.mt)) / 100, why = [];
    var size = m.size || (c.chg != null ? (Math.abs(c.chg) >= mt && mt > 0 ? 'y' : 'n') : '');
    if (m.over === 'u' || m.plan === 'u') return { v: 'find', why: ['Find out whether your customers consider this rival and whether the change is on a plan you compete on, before you spend more time on it.'], score: 0 };
    if (m.over === 'n') return { v: 'ignore', why: ['Few of your customers consider this rival.', 'Log it and move on. Look again if your customers start to mention this rival.'], score: 0 };
    if (!m.over || !m.plan) return { v: 'none', why: ['Answer the first two questions to assess this change.'], score: 0 };
    if (m.plan === 'n' && m.entry !== 'y') return { v: 'ignore', why: ['It is not on a plan or segment you compete on.', 'Log it and move on. Look again if your customers start to mention this rival.'], score: 0 };
    var score = 0, unsure = 0;
    function y(k, v) { if (v === 'y') { score++; return true; } if (v === 'u') unsure++; return false; }
    if (y('size', size)) why.push(c.chg != null ? 'The price moved ' + TU.pct(Math.abs(c.chg), 1) + ' ' + (c.chg < 0 ? 'down' : 'up') + ', which is more than your ' + TU.pct(mt, 1).replace('.0', '') + ' threshold.' : 'The price move is large enough to notice.');
    if (y('conf', m.conf)) why.push('What you get at that price changed. Compare like for like before you react.');
    if (y('entry', m.entry)) why.push('A new entry plan aimed at your buyers can reach them before they see your price.');
    if (y('terms', m.terms)) why.push('Terms or eligibility changed, so the headline price may not be the price most buyers pay.');
    if (y('perm', m.perm)) why.push('It looks permanent, so it will not fade by itself.');
    if (size === 'y' && m.conf === 'y') why.push('The price and the configuration moved together, so the real change may be smaller or larger than the headline.');
    if (size === 'n' && (m.conf === 'y' || m.terms === 'y')) why.push('The headline price barely moved, but what comes with it did.');
    var v;
    if (m.conf === 'y' || m.entry === 'y' || score >= 2) { v = 'material'; why.push('Bring it to the pricing decision.'); }
    else if (score === 1) { v = 'watch'; why.push('Check this rival again next week.'); }
    else if (unsure > 0) { v = 'find'; why.push('Find out the answers marked Not sure, then decide.'); }
    else { v = 'ignore'; why.push('Nothing about it calls for action. Log it.'); }
    return { v: v, why: why, score: score };
  }
  function chip(s) {
    return s === 'beat' ? '<span class="lvl low">Beat</span>' : s === 'meet' ? '<span class="lvl medium">Meet</span>' : s === 'lose' ? '<span class="lvl high">Lose</span>' : s === 'na' ? '<span class="lvl na">Not comparable</span>' : '<span class="lvl na">Enter prices</span>';
  }
  function matChip(v) {
    return v === 'material' ? '<span class="lvl high">Material</span>' : v === 'watch' ? '<span class="lvl medium">Watch</span>' : v === 'ignore' ? '<span class="lvl low">Ignore</span>' : v === 'find' ? '<span class="lvl na">Find out first</span>' : '<span class="lvl na">Not assessed</span>';
  }
  var MLABEL = { material: 'Material', watch: 'Watch', ignore: 'Ignore', find: 'Find out first', none: 'Not assessed' };
  function gapText(c) {
    if (c.status === 'enter') return '';
    if (c.status === 'na') return 'Not counted yet';
    var a = Math.abs(c.gap); if (a < 0.0005) return 'Same price';
    return TU.pct(a, 1) + (c.gap < 0 ? ' below yours' : ' above yours');
  }
  function chgText(c) {
    if (c.chg == null) return 'Enter a previous price';
    var a = Math.abs(c.chg); if (a < 0.0005) return 'No change';
    return TU.pct(a, 1) + (c.chg < 0 ? ' lower' : ' higher');
  }
  function validUrl(u) { return /^https?:\/\/[^\s]+$/i.test(u || ''); }

  function save() { TU.store.set(KEY, state); }
  function build() {
    box.innerHTML = '';
    state.rows.forEach(function (r, i) {
      var d = document.createElement('div'); d.className = 'tl-row'; d.setAttribute('data-i', i);
      var conds = COND.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('');
      var mq = MQ.map(function (q) { return '<label>' + esc(q[1]) + '<select class="inp" data-m="' + q[0] + '"><option value="">Choose</option><option value="y">Yes</option><option value="n">No</option><option value="u">Not sure</option></select></label>'; }).join('');
      d.innerHTML = '<div class="pctop"><input type="text" class="inp pcname" data-f="rival" aria-label="Rival name" placeholder="Rival name" maxlength="40"><button type="button" class="pcrm" aria-label="Remove this row">&times;</button></div>' +
        '<div class="tl-grid">' +
        '<label>Product or configuration seen<input class="inp" type="text" data-f="config" maxlength="120" placeholder="e.g. Deluxe king room, flexible rate"></label>' +
        '<label>Date seen<input class="inp" type="date" data-f="seen"></label>' +
        '<label>Page address<input class="inp" type="url" data-f="url" placeholder="https://"></label>' +
        '<label>Price shown<input class="inp" type="number" inputmode="decimal" min="0" step="any" data-f="shown"></label>' +
        '<label>Condition on that price<select class="inp" data-f="cond">' + conds + '</select></label>' +
        '<label>Price most buyers would pay<input class="inp" type="number" inputmode="decimal" min="0" step="any" data-f="most"></label>' +
        '<label>Rival’s previous price (same configuration)<input class="inp" type="number" inputmode="decimal" min="0" step="any" data-f="prev"></label>' +
        '<label>Your price for the same configuration<input class="inp" type="number" inputmode="decimal" min="0" step="any" data-f="ours"></label>' +
        '<label>Wording next to the price<input class="inp" type="text" data-f="msg" maxlength="120" placeholder="e.g. Best price guaranteed"></label>' +
        '</div>' +
        '<div class="tl-chk">' +
        '<label><input type="checkbox" data-f="cfg"><span>Same configuration as ours</span></label>' +
        '<label><input type="checkbox" data-f="tot"><span>Includes mandatory fees and taxes</span></label>' +
        '<label><input type="checkbox" data-f="trm"><span>Same terms (cancellation, length, inclusions)</span></label>' +
        '<label><input type="checkbox" data-f="evi"><span>Evidence saved</span></label>' +
        '</div>' +
        '<div class="tl-res"><span><i>Result</i><b data-o="chip"></b></span><span><i>Against your price</i><b data-o="gap"></b></span><span><i>Since last capture</i><b data-o="chg"></b></span><span><i>Does it matter?</i><b data-o="mat"></b></span><span class="tl-links" data-o="links"></span></div>' +
        '<ul class="tl-cav" data-o="cav"></ul>' +
        '<details class="tl-mat"><summary>Does this change matter? Seven questions</summary><div class="tl-mgrid">' + mq + '</div><ul class="tl-cav tl-why" data-o="matwhy"></ul></details>';
      box.appendChild(d);
      d.querySelectorAll('[data-f]').forEach(function (el) {
        var f = el.getAttribute('data-f');
        if (el.type === 'checkbox') el.checked = !!r[f]; else el.value = r[f] == null ? '' : r[f];
        el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', function () {
          r[f] = el.type === 'checkbox' ? el.checked : el.value; update(); save();
        });
      });
      d.querySelectorAll('[data-m]').forEach(function (el) {
        var k = el.getAttribute('data-m'); el.value = (r.mat && r.mat[k]) || '';
        el.addEventListener('change', function () { r.mat[k] = el.value; update(); save(); });
      });
      d.querySelector('.pcrm').addEventListener('click', function () { state.rows.splice(i, 1); build(); update(); save(); });
    });
  }

  function update() {
    var cards = box.children, counts = { beat: 0, meet: 0, lose: 0, na: 0, enter: 0 }, mc = { material: 0, watch: 0, ignore: 0, find: 0, none: 0 }, names = { material: [], watch: [] }, reasons = {};
    state.rows.forEach(function (r, i) {
      var c = calc(r), el = cards[i], mt = materiality(r, c); counts[c.status]++; mc[mt.v]++;
      if (names[mt.v]) names[mt.v].push(r.rival || 'a rival');
      c.block.forEach(function (b) { reasons[b] = (reasons[b] || 0) + 1; });
      if (!el) return;
      el.querySelector('[data-o=chip]').innerHTML = chip(c.status);
      el.querySelector('[data-o=gap]').textContent = gapText(c);
      el.querySelector('[data-o=chg]').textContent = chgText(c);
      el.querySelector('[data-o=mat]').innerHTML = matChip(mt.v);
      el.querySelector('[data-o=matwhy]').innerHTML = mt.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('');
      var links = '';
      if (validUrl(r.url)) {
        links = '<a href="https://web.archive.org/web/*/' + esc(r.url) + '" target="_blank" rel="noopener">Check page history</a><a href="https://web.archive.org/save/' + esc(r.url) + '" target="_blank" rel="noopener">Save a copy now</a>';
      }
      el.querySelector('[data-o=links]').innerHTML = links;
      el.querySelector('[data-o=cav]').innerHTML = c.block.map(function (b) { return '<li class="blk">' + esc(b) + '</li>'; }).join('') + c.cav.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
    });
    $('rl-ex').hidden = !state.ex || !state.rows.length;
    var n = state.rows.length, v = $('rl-verdict'), dt = $('rl-detail');
    if (!n) { v.textContent = 'Add an observation to begin.'; dt.textContent = ''; return; }
    var comp = counts.beat + counts.meet + counts.lose;
    if (counts.enter) { v.innerHTML = 'Enter both prices on <mark>' + counts.enter + '</mark> row' + (counts.enter > 1 ? 's' : '') + ' to see where you stand.'; }
    else if (counts.na) { v.innerHTML = '<mark>' + counts.na + ' of ' + n + '</mark> row' + (n > 1 ? 's are' : ' is') + ' not comparable yet.'; }
    else { v.innerHTML = 'All ' + n + ' rows are comparable: <mark>' + counts.beat + ' Beat, ' + counts.meet + ' Meet, ' + counts.lose + ' Lose</mark>.'; }
    var p = [];
    if (comp) p.push('Of the comparable rows, you beat ' + counts.beat + ', meet ' + counts.meet + ' and lose on ' + counts.lose + '.');
    if (counts.na) {
      var top = Object.keys(reasons).sort(function (a, b) { return reasons[b] - reasons[a]; })[0];
      p.push('Do not read the comparable rows as a market position until the other rows are fixed. The most common blocker: ' + top.charAt(0).toLowerCase() + top.slice(1) + '.');
    }
    if (counts.lose) p.push('Where you lose, check your margin and how the price is presented before you match. The price check on this site works the margin sum.');
    var assessed = n - mc.none;
    if (assessed) {
      var s = [];
      if (mc.material) s.push(mc.material + ' to bring to the decision (' + names.material.join(', ') + ')');
      if (mc.watch) s.push(mc.watch + ' to watch (' + names.watch.join(', ') + ')');
      if (mc.find) s.push(mc.find + ' to find out first');
      if (mc.ignore) s.push(mc.ignore + ' to ignore');
      p.push('Materiality: ' + s.join(', ') + '.');
    }
    dt.textContent = p.join(' ');
  }

  function csv() {
    var head = ['Rival', 'Configuration', 'Date seen', 'Page address', 'Price shown', 'Condition', 'Price most buyers would pay', 'Previous price', 'Our price', 'Same configuration', 'Includes fees and taxes', 'Same terms', 'Evidence saved', 'Wording', 'Result', 'Gap vs our price', 'Change vs previous', 'Materiality', 'Materiality reasons', 'Archive history'];
    var lines = [head];
    state.rows.forEach(function (r) {
      var c = calc(r), mt = materiality(r, c), label = { beat: 'Beat', meet: 'Meet', lose: 'Lose', na: 'Not comparable', enter: 'Enter prices' }[c.status];
      lines.push([r.rival, r.config, r.seen, r.url, r.shown, (COND.filter(function (x) { return x[0] === r.cond; })[0] || ['', ''])[1], r.most, r.prev, r.ours, r.cfg ? 'Yes' : 'No', r.tot ? 'Yes' : 'No', r.trm ? 'Yes' : 'No', r.evi ? 'Yes' : 'No', r.msg, label, c.status === 'enter' ? '' : Math.round(c.gap * 1000) / 10 + '%', c.chg == null ? '' : Math.round(c.chg * 1000) / 10 + '%', MLABEL[mt.v], mt.why.join(' '), validUrl(r.url) ? 'https://web.archive.org/web/*/' + r.url : '']);
    });
    return lines.map(function (l) { return l.map(function (x) { x = String(x == null ? '' : x); if (/^[=+\-@]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
  }

  function load() {
    var s = TU.store.get(KEY);
    if (s && s.rows) {
      state = { tol: s.tol == null ? 2 : s.tol, mt: s.mt == null ? 5 : s.mt, ex: !!s.ex, rows: s.rows };
      state.rows.forEach(function (r) { if (!r.mat) r.mat = blankMat(); if (r.prev == null) r.prev = ''; });
    } else state.rows = examples();
    $('rl-tol').value = state.tol; $('rl-mt').value = state.mt;
  }
  $('rl-tol').addEventListener('input', function () { state.tol = this.value; update(); save(); });
  $('rl-mt').addEventListener('input', function () { state.mt = this.value; update(); save(); });
  $('rl-add').addEventListener('click', function () { state.rows.push(blank()); build(); update(); save(); var last = box.lastElementChild; if (last) { var f = last.querySelector('[data-f=rival]'); if (f) f.focus(); } });
  $('rl-clear').addEventListener('click', function () { state.rows = []; state.ex = false; build(); update(); save(); });
  $('rl-csv').addEventListener('click', function () { TU.download('rival-price-log.csv', csv(), 'text/csv'); });
  load(); build(); update();
  window.__rivalLog = { state: function () { return state; }, calc: calc, csv: csv, materiality: materiality };
})();
