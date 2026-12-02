/* Price-rise check: how many customers can you lose before a price rise stops paying? Runs in the browser; nothing is sent or stored. */
(function () {
  'use strict';
  var TU = window.TU, $ = TU.$, num = TU.num, fmt = TU.fmt;
  var REF = [30, 50, 70, 90];
  var NS = 'http://www.w3.org/2000/svg';

  /* The sums. p is the rise as a share of today's price, m is what you keep from each sale as a share of today's price. */
  function breakEven(p, m) { return m + p > 0 ? p / (m + p) : 0; }
  function revenueBreakEven(p) { return p / (1 + p); }
  function outcome(price, n, s, p, m, L) {
    var before = n * price * m, rev0 = n * price;
    var after = n * price * ((1 - s) * m + s * (1 - L) * (m + p));
    var rev1 = n * price * ((1 - s) + s * (1 - L) * (1 + p));
    return { profit0: before, profit1: after, dProfit: after - before, rev0: rev0, rev1: rev1, dRev: rev1 - rev0 };
  }

  function read() {
    return { cur: $('pr-cur').value, price: num($('pr-price').value), p: num($('pr-inc').value) / 100, m: num($('pr-m').value) / 100, n: num($('pr-n').value), s: Math.min(1, Math.max(0, num($('pr-s').value) / 100)), L: num($('pr-l').value) / 100 };
  }

  function svgEl(name, attrs, txt) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (txt != null) e.textContent = txt;
    return e;
  }

  function chart(v) {
    var svg = $('pr-chart'); while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = 520, H = 344, L = 66, R = 100, T = 14, B = 54, pw = W - L - R, ph = H - T - B;
    var mUser = Math.round(v.m * 100), lines = REF.filter(function (x) { return x !== mUser; }).concat([mUser]).sort(function (a, b) { return a - b; });
    var xmax = Math.max(40, Math.ceil(v.p * 100 / 10) * 10);
    function be(x, mm) { return x / (mm + x); }
    var ymax = 0; lines.forEach(function (mm) { ymax = Math.max(ymax, be(xmax / 100, mm / 100)); });
    ymax = Math.min(1, Math.ceil(ymax * 10) / 10);
    function X(x) { return L + (x / xmax) * pw; }
    function Y(y) { return T + ph - (y / ymax) * ph; }
    svg.appendChild(svgEl('title', { id: 'pr-ct' }, 'Largest customer loss that leaves profit unchanged, by size of price rise, for different margins.'));
    for (var gy = 0; gy <= ymax + 1e-9; gy += ymax > 0.5 ? 0.2 : 0.1) {
      svg.appendChild(svgEl('line', { x1: L, x2: L + pw, y1: Y(gy), y2: Y(gy), stroke: '#DCE1E4', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: L - 8, y: Y(gy) + 5, 'text-anchor': 'end', 'font-size': 16 }, Math.round(gy * 100) + '%'));
    }
    for (var gx = 0; gx <= xmax; gx += 10) {
      svg.appendChild(svgEl('text', { x: X(gx), y: H - B + 22, 'text-anchor': 'middle', 'font-size': 16 }, gx + '%'));
    }
    svg.appendChild(svgEl('text', { x: L + pw / 2, y: H - 10, 'text-anchor': 'middle', 'font-size': 16 }, 'Price rise'));
    svg.appendChild(svgEl('text', { x: 14, y: T + ph / 2, 'text-anchor': 'middle', 'font-size': 16, transform: 'rotate(-90 14 ' + (T + ph / 2) + ')' }, 'Customers you can lose'));
    var ends = [];
    lines.forEach(function (mm) {
      var pts = [], user = mm === mUser;
      for (var x = 0; x <= xmax; x += 1) pts.push(X(x).toFixed(1) + ',' + Y(be(x / 100, mm / 100)).toFixed(1));
      svg.appendChild(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: user ? '#B8761A' : '#8A97A1', 'stroke-width': user ? 3.5 : 1.8, 'stroke-linejoin': 'round' }));
      ends.push({ y: Y(be(xmax / 100, mm / 100)), label: mm + '% kept', user: user });
    });
    ends.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 17) ends[i].y = ends[i - 1].y + 17;
    ends.forEach(function (e) { svg.appendChild(svgEl('text', { x: L + pw + 8, y: e.y + 5, 'font-size': 16, 'font-weight': e.user ? 700 : 400, fill: '#172B3A', style: 'fill:#172B3A' }, e.label)); });
    if (v.p > 0 && v.m > 0 && v.p * 100 <= xmax) {
      var by = be(v.p, v.m);
      svg.appendChild(svgEl('line', { x1: X(v.p * 100), x2: X(v.p * 100), y1: Y(by), y2: T + ph, stroke: '#172B3A', 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }));
      svg.appendChild(svgEl('circle', { cx: X(v.p * 100), cy: Y(by), r: 6, fill: '#172B3A' }));
    }
  }

  function table(v) {
    var rises = [5, 10, 15, 20, 25, 30], h = '<thead><tr><th scope="col">Price rise</th>' + REF.map(function (m) { return '<th scope="col">Keep ' + m + '%</th>'; }).join('') + '</tr></thead><tbody>';
    rises.forEach(function (r) { h += '<tr><th scope="row" style="font-weight:600">' + r + '%</th>' + REF.map(function (m) { return '<td>' + TU.pct(breakEven(r / 100, m / 100), 0) + '</td>'; }).join('') + '</tr>'; });
    if (v.p > 0) h += '<tr><th scope="row" style="font-weight:700">Your rise, ' + TU.pct(v.p, 1) + '</th>' + REF.map(function (m) { return '<td class="hl">' + TU.pct(breakEven(v.p, m / 100), 0) + '</td>'; }).join('') + '</tr>';
    $('pr-tab').innerHTML = h + '</tbody>';
  }

  function update() {
    var v = read(), vd = $('pr-verdict'), dt = $('pr-detail');
    $('pr-lout').textContent = Math.round(v.L * 100) + '% of the customers who get the rise leave.';
    if (!(v.price > 0) || !(v.m > 0) || v.m > 1) { vd.textContent = 'Enter a price and a margin between 1% and 100%.'; dt.textContent = ''; $('pr-cap').textContent = ''; chart({ p: 0, m: 0.6 }); table({ p: 0 }); return; }
    if (!(v.p > 0)) { vd.textContent = 'Enter a price rise above zero.'; dt.textContent = 'To test a price cut, use the price check on this site.'; chart({ p: 0, m: v.m }); table({ p: 0 }); $('pr-cap').textContent = ''; return; }
    var be = breakEven(v.p, v.m), rbe = revenueBreakEven(v.p), affected = v.n * v.s, o = outcome(v.price, v.n, v.s, v.p, v.m, v.L);
    vd.innerHTML = 'You can lose up to <mark>' + TU.pct(be, be < 0.1 ? 1 : 0) + '</mark> of the customers who get the rise before profit falls.';
    var parts = [];
    if (affected > 0) {
      parts.push('That is about ' + Math.round(affected * be).toLocaleString('en-US') + ' of the ' + Math.round(affected).toLocaleString('en-US') + ' customers who would get it.');
      var dp = o.profit0 > 0 ? o.dProfit / o.profit0 : 0;
      parts.push('At your estimate of ' + Math.round(v.L * 100) + '% lost, profit moves by ' + (o.dProfit >= 0 ? '+' : '') + fmt(v.cur, o.dProfit) + ' a period (' + (dp >= 0 ? '+' : '') + TU.pct(dp, 1) + ').');
      parts.push(v.L > be ? 'Your estimate is above the break-even, so on these numbers the rise loses money.' : 'Your estimate is below the break-even, so on these numbers the rise earns more.');
      parts.push('Revenue alone would give a stricter signal: it stays level only if you lose less than ' + TU.pct(rbe, rbe < 0.1 ? 1 : 0) + ', and it changes by ' + (o.dRev >= 0 ? '+' : '') + fmt(v.cur, o.dRev) + ' at your estimate.');
    } else parts.push('No customers get the rise on these inputs, so nothing changes.');
    dt.textContent = parts.join(' ');
    $('pr-cap').textContent = 'The line for your margin is the amber one, and the marker is your rise. Each line shows the largest customer loss that leaves profit unchanged. A higher margin means each lost customer costs you more, so the allowance is smaller.';
    chart(v); table(v);
  }

  ['pr-cur', 'pr-price', 'pr-inc', 'pr-m', 'pr-n', 'pr-s', 'pr-l'].forEach(function (id) { var el = $(id); el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', update); });
  update();
  window.__priceRise = { breakEven: breakEven, revenueBreakEven: revenueBreakEven, outcome: outcome };
})();
