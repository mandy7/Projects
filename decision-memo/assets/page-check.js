/* Pricing page check: sixteen yes or no lines about one pricing page, listing or checkout step. Runs in the browser; nothing is sent or stored. */
(function () {
  'use strict';
  var TU = window.TU, $ = TU.$, esc = TU.esc;
  var BASIS = { rule: 'Rule', evid: 'Evidence', judg: 'Judgment' };
  var G = [
    { t: 'What the buyer pays', d: 'The number the buyer finally pays is the one they should see first.', items: [
      { id: 'total', b: 'rule', q: 'The first price a buyer sees is the total, including mandatory fees.', why: 'In the US, the Federal Trade Commission’s 2025 rule requires this for live-event tickets and short-term lodging. The UK bans drip pricing, so the total including mandatory fees must be shown up front. Other markets have similar rules.', fix: 'Show the total including mandatory fees on the first price a buyer sees.' },
      { id: 'fees', b: 'rule', q: 'Each fee is named for what it covers, not as a “service fee” or a “convenience fee”.', why: 'The FTC rule asks for plain descriptions of fees for the products it covers. Where it does not apply, vague fee names still read as hidden charges.', fix: 'Rename each fee for what it pays for, and show what it is.' },
      { id: 'tax', b: 'judg', q: 'The page says whether taxes are included or added at checkout.', why: 'A buyer comparing two pages needs to know whether the numbers are on the same basis.', fix: 'State whether taxes are included, next to the price.' },
      { id: 'jump', b: 'judg', q: 'The price at checkout matches the price shown earlier for the same options.', why: 'A jump late in the journey costs trust, and buyers who have invested time often finish anyway and remember it.', fix: 'Find where the price changes between the listing and checkout and remove or explain the change.' }
    ] },
    { t: 'Offers and savings claims', d: 'What the page says about discounts, and whether most buyers can get them.', items: [
      { id: 'cond', b: 'rule', q: 'A price that needs a card, membership, app or code is labelled beside the price, and the headline price is one most buyers can get.', why: 'A price few buyers can get looks like a bait price. Consumer-protection law in many markets covers misleading price claims.', fix: 'Label the condition beside the price, and lead with the price most buyers can get.' },
      { id: 'was', b: 'rule', q: 'A “was” or strike-through price is a price you actually charged.', why: 'Consumer-protection guidance in many markets covers former-price and reference-price claims.', fix: 'Remove any strike-through price that you did not actually charge, or show the real earlier price and dates.' },
      { id: 'unit', b: 'judg', q: 'Savings use one unit across the page, all percent or all currency.', why: 'Mixed units make offers hard to compare, and the larger-looking number can win the glance rather than the better offer.', fix: 'Pick one unit for savings and use it on every listing.' },
      { id: 'cue', b: 'judg', q: 'Sale badges and coupon cues sit on a minority of options.', why: 'A cue on every listing stops separating deals from the rest. This is practitioner judgment, so test it on your own page.', fix: 'Cut cues back to the options that are really on offer.' }
    ] },
    { t: 'Options and order', d: 'How many choices there are, and how they are arranged.', items: [
      { id: 'few', b: 'judg', q: 'There are three or fewer main options, each described in one line.', why: 'Each added option adds a comparison the buyer has to make.', fix: 'Reduce the main options or describe each in one line.' },
      { id: 'rec', b: 'judg', q: 'The option you most want buyers to pick is marked, with the reason.', why: 'A buyer who cannot tell the options apart often picks on price alone.', fix: 'Mark the recommended option and say who it suits.' },
      { id: 'decoy', b: 'evid', q: 'Any option placed beside another to make it look better is a real choice a buyer could take.', why: 'Research on decoy effects is mixed. One set of realistic experiments, by Frederick, Lee and Baskin in 2014, found no effect, and the authors of the earlier studies dispute that. An option no one could sensibly choose risks looking like a trick.', fix: 'Test the option against a version without it, and make sure it is a real offer.' },
      { id: 'nine', b: 'evid', q: 'If you use prices ending in 9 or in odd cents, you tested them against round prices on this page.', why: 'Anderson and Simester found in three field experiments that $9 endings raised demand, with a weaker effect where sale cues were also used. Results differ by product and page.', fix: 'Run a test of the price ending on this page before relying on it.' }
    ] },
    { t: 'Trust and value', d: 'Whether the page gives the buyer reasons to believe the price.', items: [
      { id: 'incl', b: 'judg', q: 'The page says what is included and what is not.', why: 'Most price complaints are about something the buyer assumed was included.', fix: 'Add a line for what is included and what costs extra.' },
      { id: 'terms', b: 'judg', q: 'Cancellation, refund and renewal terms are visible without leaving the page.', why: 'In some markets this is also required. Either way, it removes a reason to hesitate.', fix: 'Show cancellation, refund and renewal terms where the price is.' },
      { id: 'value', b: 'judg', q: 'The page ties the price to something the buyer can measure, such as time saved or cost avoided.', why: 'A number the buyer can check against their own situation does more than a feature list.', fix: 'Add one measurable statement of what the price buys.' },
      { id: 'show', b: 'judg', q: 'A price or a starting range is stated. “Contact sales” is used only where the price truly depends on scope.', why: 'A hidden price can read as a high price or a negotiated one. In business-to-business sales a range is often enough.', fix: 'Show a price or a starting range.' }
    ] }
  ];
  var ALL = []; G.forEach(function (g) { g.items.forEach(function (it) { ALL.push(it); }); });
  var ans = {};
  var box = $('pp-groups');

  function build() {
    var h = '';
    G.forEach(function (g, gi) {
      h += '<div class="tl-grp"><h3>' + esc(g.t) + '</h3><p class="pcn">' + esc(g.d) + '</p>';
      g.items.forEach(function (it) {
        h += '<div class="tl-item" data-id="' + it.id + '"><p class="tl-q"><span>' + esc(it.q) + '</span><span class="tl-basis ' + it.b + '">' + BASIS[it.b] + '</span></p>' +
          '<div class="tl-ans" role="radiogroup" aria-label="' + esc(it.q) + '">' +
          ['y|Yes', 'n|No', 'u|Not sure', 'na|Does not apply'].map(function (o) {
            var p = o.split('|'); return '<label><input type="radio" name="pp-' + it.id + '" value="' + p[0] + '"><span>' + p[1] + '</span></label>';
          }).join('') + '</div>' +
          '<details class="tl-why"><summary>Why it matters</summary><p>' + esc(it.why) + '</p></details></div>';
      });
      h += '</div>';
    });
    box.innerHTML = h;
    box.addEventListener('change', function (e) {
      var t = e.target; if (t && t.type === 'radio') { ans[t.name.replace('pp-', '')] = t.value; update(); }
    });
  }

  function lists() {
    var rule = [], other = [], check = [], pass = 0, asked = 0, answered = 0;
    ALL.forEach(function (it) {
      var a = ans[it.id]; if (a) answered++;
      if (a === 'na') return; asked++;
      if (a === 'y') pass++;
      else if (a === 'n') (it.b === 'rule' ? rule : other).push(it);
      else if (a === 'u') check.push(it);
    });
    return { rule: rule, other: other, check: check, pass: pass, asked: asked, answered: answered };
  }

  function textOut(L) {
    var name = $('pp-name').value.trim(), out = ['Pricing page check' + (name ? ': ' + name : ''), ''];
    function sec(h, arr, f) { if (arr.length) { out.push(h); arr.forEach(function (it, i) { out.push((i + 1) + '. ' + f(it)); }); out.push(''); } }
    sec('Fix first (rule lines)', L.rule, function (it) { return it.fix; });
    sec('Then improve', L.other, function (it) { return it.fix; });
    sec('Check (not sure)', L.check, function (it) { return it.q; });
    out.push('Answered ' + L.answered + ' of ' + ALL.length + '. Passed ' + L.pass + ' of ' + L.asked + ' that apply.');
    return out.join('\n');
  }

  function update() {
    var L = lists(), v = $('pp-verdict'), fx = $('pp-fix');
    $('pp-prog').textContent = 'Answered ' + L.answered + ' of ' + ALL.length;
    if (!L.answered) { v.textContent = 'Answer the lines above to see what to fix first.'; fx.innerHTML = ''; return; }
    if (L.rule.length) v.innerHTML = 'Fix <mark>' + L.rule.length + ' rule line' + (L.rule.length > 1 ? 's' : '') + '</mark> first.';
    else if (L.other.length) v.innerHTML = 'No rule gaps so far. <mark>' + L.other.length + ' line' + (L.other.length > 1 ? 's' : '') + '</mark> to improve.';
    else if (L.check.length) v.innerHTML = 'Nothing failed. <mark>' + L.check.length + '</mark> to check.';
    else v.innerHTML = 'Every line you answered passes.';
    var h = '';
    function sec(title, arr, cls) { if (arr.length) { h += '<h3 style="margin:16px 0 8px;font-size:17px">' + title + '</h3><ul class="tl-fix">' + arr.map(function (it) { return '<li class="' + cls + '"><b>' + esc(it.fix || it.q) + '</b></li>'; }).join('') + '</ul>'; } }
    sec('Fix first', L.rule, 'rule');
    sec('Then improve', L.other, '');
    if (L.check.length) { h += '<h3 style="margin:16px 0 8px;font-size:17px">Check, because you were not sure</h3><ul class="tl-fix">' + L.check.map(function (it) { return '<li><b>' + esc(it.q) + '</b></li>'; }).join('') + '</ul>'; }
    h += '<p class="pcn" style="margin-top:14px">Passed ' + L.pass + ' of ' + L.asked + ' lines that apply. A page can pass every line and still be priced wrong.</p>';
    fx.innerHTML = h;
  }

  $('pp-reset').addEventListener('click', function () { ans = {}; box.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = false; }); $('pp-copied').textContent = ''; update(); });
  $('pp-copy').addEventListener('click', function () {
    var t = textOut(lists()), m = $('pp-copied');
    function ok() { m.textContent = 'Copied.'; }
    function no() { m.textContent = 'Copying is blocked in this browser. Select the list above and copy it by hand.'; }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, no); else no(); } catch (e) { no(); }
  });
  build(); update();
  window.__pageCheck = { items: ALL, answer: function (id, v) { ans[id] = v; update(); }, lists: lists, text: function () { return textOut(lists()); } };
})();
