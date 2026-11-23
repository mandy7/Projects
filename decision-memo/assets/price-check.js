/* Price check: should you match a rival's price cut? Runs in the browser. Nothing is sent unless the visitor presses "Send my numbers". */
(function () {
  'use strict';
  var rows = [
    { name: 'Anchor, 3-year contracts', n: 20, price: 900, cost: 600, exp: 5 },
    { name: 'Mid-size, annual', n: 50, price: 950, cost: 600, exp: 20 },
    { name: 'Small, monthly', n: 30, price: 1000, cost: 600, exp: 50 }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var cutEl = $('pc-cut'), stressEl = $('pc-stress'), curEl = $('pc-cur'), box = $('pc-rows');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(v) { var x = parseFloat(v); return isFinite(x) ? x : 0; }
  function cur() { return curEl.value; }
  function fmt(v) { return cur() + Math.round(v).toLocaleString(cur() === '\u20B9' ? 'en-IN' : 'en-US'); }
  function pct(v) { return Math.round(v * 100) + '%'; }

  function calc(r, cut, k) {
    var contrib = r.price - r.cost, cutAmt = r.price * cut, margin = r.price > 0 ? contrib / r.price : 0;
    var line = contrib > 0 ? cutAmt / contrib : Infinity, exp = Math.min(1, Math.max(0, (r.exp / 100) * k));
    var risk = exp * r.n * Math.max(contrib, 0), cost = cutAmt * r.n, call = 'hold';
    if (contrib <= 0 || cutAmt >= contrib) call = 'never'; else if (exp > line) call = 'act';
    return { contrib: contrib, margin: margin, line: line, exp: exp, risk: risk, cost: cost, call: call };
  }
  function chip(c) { return c === 'act' ? '<span class="lvl high">Act</span>' : c === 'never' ? '<span class="lvl medium">Never match</span>' : '<span class="lvl low">Hold</span>'; }

  function build() {
    box.innerHTML = '';
    rows.forEach(function (r, i) {
      var d = document.createElement('div'); d.className = 'pcrow';
      d.innerHTML = '<div class="pctop"><input type="text" class="inp pcname" data-f="name" aria-label="Group name" maxlength="40"><button type="button" class="pcrm" aria-label="Remove this group">&times;</button></div>' +
        '<div class="pcin"><label>Clients<input type="number" class="inp" data-f="n" min="0" step="1" inputmode="numeric"></label><label>Price paid a month<input type="number" class="inp" data-f="price" min="0" step="any" inputmode="decimal"></label><label>Cost to serve a month<input type="number" class="inp" data-f="cost" min="0" step="any" inputmode="decimal"></label><label>Exposed share (%)<input type="number" class="inp" data-f="exp" min="0" max="100" step="1" inputmode="decimal"></label></div>' +
        '<div class="pcout"><span><i>Margin</i><b data-o="margin"></b></span><span><i>Line</i><b data-o="line"></b></span><span><i>At risk a month</i><b data-o="risk"></b></span><span><i>Cost to match a month</i><b data-o="cost"></b></span><span class="pcc" data-o="call"></span></div>';
      box.appendChild(d);
      d.querySelectorAll('[data-f]').forEach(function (el) { var f = el.getAttribute('data-f'); el.value = r[f]; el.addEventListener('input', function () { r[f] = f === 'name' ? el.value : num(el.value); update(); }); });
      d.querySelector('.pcrm').addEventListener('click', function () { rows.splice(i, 1); build(); update(); });
    });
  }
  function update() {
    var cut = num(cutEl.value) / 100, k = num(stressEl.value) / 100;
    $('pc-stressout').textContent = k === 1 ? 'Using your estimates as typed.' : 'Every exposed share is scaled to ' + Math.round(k * 100) + '% of what you typed.';
    var cards = box.children, tn = 0, tr = 0, tc = 0, acts = [], nevers = [], res = [];
    rows.forEach(function (r, i) {
      var o = calc(r, cut, k); res.push(o); var c = cards[i]; if (!c) return;
      c.querySelector('[data-o=margin]').textContent = r.price > 0 ? pct(o.margin) : '';
      c.querySelector('[data-o=line]').textContent = o.line === Infinity ? 'none' : pct(o.line);
      c.querySelector('[data-o=risk]').textContent = fmt(o.risk);
      c.querySelector('[data-o=cost]').textContent = fmt(o.cost);
      c.querySelector('[data-o=call]').innerHTML = chip(o.call);
      tn += r.n; tr += o.risk; tc += o.cost; if (o.call === 'act') acts.push({ r: r, o: o }); if (o.call === 'never') nevers.push(r);
    });
    $('pc-tot').innerHTML = '<b>All clients</b> ' + Math.round(tn).toLocaleString('en-US') + ' &middot; at risk a month <b>' + fmt(tr) + '</b> &middot; cost to match everyone a month <b>' + fmt(tc) + '</b>';
    var v = $('pc-verdict'), dt = $('pc-detail'), cutPct = Math.round(num(cutEl.value) * 10) / 10;
    if (!rows.length) { v.textContent = 'Add a group to begin.'; dt.textContent = ''; return; }
    if (!acts.length && !nevers.length) v.innerHTML = 'On these numbers, <mark>hold</mark> in every group.';
    else if (acts.length) v.innerHTML = 'Look at acting on <mark>' + acts.map(function (a) { return esc(a.r.name || 'a group'); }).join(', ') + '</mark> first.';
    else v.innerHTML = 'A cut of ' + cutPct + '% is as big as the margin in some groups. <mark>Matching there never pays.</mark>';
    var p = ['Matching everyone would cost ' + fmt(tc) + ' a month. Holding everywhere puts up to ' + fmt(tr) + ' a month at risk, if every exposed client left.'];
    if (acts.length) { var ac = 0, ar = 0; acts.forEach(function (a) { ac += a.o.cost; ar += a.o.risk; }); p.push('Acting on the flagged group' + (acts.length > 1 ? 's' : '') + ' alone costs at most ' + fmt(ac) + ' a month against ' + fmt(ar) + ' at risk. Check selective matching, targeted offers, repositioning and retention before any broad cut.'); }
    if (nevers.length) p.push('Where the cut equals or exceeds the margin, each sale would earn nothing or less, so holding and changing what surrounds the price is the only sensible move.');
    if (res.some(function (o, i) { return o.call === 'hold' && o.line !== Infinity && rows[i].n > 0 && o.exp > o.line - 0.1; })) p.push('At least one Hold sits within 10 points of its line. Test that estimate first, because a small error flips the call.');
    dt.textContent = p.join(' ');
  }
  $('pc-add').addEventListener('click', function () { rows.push({ name: 'New group', n: 10, price: 1000, cost: 600, exp: 20 }); build(); update(); });
  cutEl.addEventListener('input', update); stressEl.addEventListener('input', update); curEl.addEventListener('change', update);

  /* Optional: send the scenario. Uses the same Google Form as the enquiry form. */
  var f = $('pc-form'), msg = $('pc-msg'), keep = msg.innerHTML;
  f.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (f._gotcha && f._gotcha.value) return;
    var cfg = window.SITE || {}, email = f.email.value.trim(), b = f.querySelector('button');
    var say = function (t, k) { msg.className = 'pcn ' + (k || ''); msg.textContent = t; };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Please give an email address.', 'err'); return; }
    var google = cfg.googleForm && cfg.googleForm.action && cfg.googleForm.entries && cfg.googleForm.entries.pain && cfg.googleForm.entries.contact;
    if (!google && !cfg.formEndpoint) { say('This is not connected yet, so nothing was sent.', 'err'); return; }
    var cut = num(cutEl.value) / 100, k = num(stressEl.value) / 100;
    var text = 'Price check scenario. Rival cut ' + cutEl.value + '%. Stress ' + stressEl.value + '%. Currency ' + cur() + '.\n' + rows.map(function (r) { var o = calc(r, cut, k); return r.name + ': ' + r.n + ' clients, price ' + r.price + ', cost ' + r.cost + ', exposed ' + r.exp + '%, call ' + o.call; }).join('\n');
    b.disabled = true; say('Sending.');
    var ok = function () { f.reset(); b.disabled = false; say('Thank you. I will read it and reply by email.', 'ok'); };
    var bad = function () { b.disabled = false; say('That did not go through. Please check your connection and try again.', 'err'); };
    if (google) { var e = cfg.googleForm.entries, body = new URLSearchParams(); body.append(e.pain, text); if (e.industry) body.append(e.industry, ''); body.append(e.contact, email); fetch(cfg.googleForm.action, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() }).then(ok).catch(bad); }
    else { var fd = new FormData(); fd.set('email', email); fd.set('message', text); fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd }).then(function (r) { if (r.ok) ok(); else bad(); }).catch(bad); }
  });
  build(); update();
})();
