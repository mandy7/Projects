/* Small helpers shared by the four pricing tools (rival log, page check, price-rise check, bundle check). */
(function () {
  'use strict';
  var TU = {};
  TU.$ = function (id) { return document.getElementById(id); };
  TU.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  TU.num = function (v) { var x = parseFloat(v); return isFinite(x) ? x : 0; };
  TU.has = function (v) { return v !== '' && v != null && isFinite(parseFloat(v)); };
  /* Money: Indian grouping for the rupee symbol, US grouping otherwise. Small amounts keep two decimals. */
  TU.fmt = function (cur, v) {
    var a = Math.abs(v), loc = cur === '₹' ? 'en-IN' : 'en-US';
    var o = a < 100 && a !== Math.round(a) ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 };
    return (v < 0 ? '-' : '') + cur + a.toLocaleString(loc, o);
  };
  TU.pct = function (v, dp) { var d = dp == null ? 0 : dp; return (Math.round(v * 100 * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('en-US') + '%'; };
  TU.store = {
    get: function (k) { try { return JSON.parse(window.localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage can be blocked; the page still works */ } }
  };
  TU.download = function (name, text, type) {
    try {
      var b = new Blob([text], { type: type || 'text/plain' }), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      return true;
    } catch (e) { return false; }
  };
  window.TU = TU;
})();
