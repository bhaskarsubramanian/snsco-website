(function (root) {
  'use strict';
  var DAY = 86400000;
  function d(s) { var p = s.split('-'); var x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return isNaN(x) ? null : x; }
  function addDays(x, n) { return new Date(x.getTime() + n * DAY); }
  function addMonths(x, n) {
    var y = x.getUTCFullYear(), m = x.getUTCMonth() + n, day = x.getUTCDate();
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(day, last)));
  }
  function days(a, b) { return Math.round((b - a) / DAY); }
  function fmtDate(x) { return x.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); }
  function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }

  function msme(principal, accepted, agreedDays, paid, bankRate) {
    var credit = agreedDays === null ? 15 : Math.min(agreedDays, 45);
    var due = addDays(accepted, credit);
    var annual = 3 * bankRate / 100;
    var late = Math.max(0, days(due, paid));
    var months = 0;
    while (addMonths(due, months + 1) <= paid) months++;
    var amount = principal * Math.pow(1 + annual / 12, months);
    var rest = Math.max(0, days(addMonths(due, months), paid));
    amount += amount * annual * rest / 365;
    return { credit: credit, due: due, late: late, months: months, rest: late ? rest : 0, rate: annual * 100, interest: late ? amount - principal : 0 };
  }
  function rera(principal, from, to, mclr, margin) {
    var n = Math.max(0, days(from, to)), rate = mclr + margin;
    return { days: n, rate: rate, interest: principal * rate / 100 * n / 365 };
  }
  function limitation(start, years, months, dayCount) {
    var end = dayCount ? addDays(start, dayCount) : addMonths(start, years * 12 + months);
    var wd = end.getUTCDay();
    return { end: end, weekend: wd === 0 || wd === 6 };
  }
  function consumerFee(v) {
    var t = [[500000, 0], [1000000, 200], [2000000, 400], [5000000, 1000], [10000000, 2000], [20000000, 2500], [40000000, 3000], [60000000, 4000], [80000000, 5000], [100000000, 6000]];
    for (var i = 0; i < t.length; i++) if (v <= t[i][0]) return t[i][1];
    return 7500;
  }
  function consumerForum(v) { return v <= 5000000 ? 'District Commission' : v <= 20000000 ? 'State Commission' : 'National Commission'; }
  function drtFee(debt) {
    if (debt <= 1000000) return 12000;
    return Math.min(150000, 12000 + 1000 * Math.ceil((debt - 1000000) / 100000));
  }
  var api = { d: d, msme: msme, rera: rera, limitation: limitation, consumerFee: consumerFee, consumerForum: consumerForum, drtFee: drtFee, addMonths: addMonths };
  if (typeof module !== 'undefined') { module.exports = api; return; }

  function $(id) { return document.getElementById(id); }
  function num(id) { var v = parseFloat($(id).value); return isFinite(v) ? v : null; }
  function date(id) { var v = $(id).value; return v ? d(v) : null; }
  function show(rows) {
    var out = $('calc-out'); out.textContent = '';
    rows.forEach(function (r) {
      var p = document.createElement('p'); var b = document.createElement('strong');
      b.textContent = r[0] + ': '; p.appendChild(b); p.appendChild(document.createTextNode(r[1])); out.appendChild(p);
    });
    var note = document.createElement('p'); note.className = 'calc-mini';
    note.textContent = 'Estimate only, for general information. Not legal advice and not to be relied on. Verify against the current law, notified rates and the court or authority concerned.';
    out.appendChild(note);
  }
  function fail(msg) { show([['Please check', msg]]); }

  var runners = {
    msme: function () {
      var P = num('p'), a = date('acc'), paid = date('paid'), br = num('br');
      var ag = $('agreed').value === '' ? null : num('agreed');
      if (!(P > 0) || !a || !paid || !(br > 0)) return fail('Enter the amount, both dates and the Bank Rate.');
      if (ag !== null && ag < 0) return fail('The agreed credit period cannot be negative.');
      var r = msme(P, a, ag, paid, br);
      show([['Payment was due by', fmtDate(r.due) + ' (' + r.credit + ' days from acceptance)'], ['Days of delay', String(r.late)],
        ['Rate applied', r.rate.toFixed(2) + '% a year (three times the Bank Rate), compounded monthly'],
        ['Estimated interest', inr(r.interest)], ['Principal plus interest', inr(P + r.interest)]]);
    },
    rera: function () {
      var P = num('p'), f = date('from'), t = date('to'), m = num('mclr'), mg = num('margin');
      if (!(P > 0) || !f || !t || !(m > 0) || mg === null) return fail('Enter the amount, both dates and the rate.');
      if (t < f) return fail('The end date is before the start date.');
      var r = rera(P, f, t, m, mg);
      show([['Days counted', String(r.days)], ['Rate applied', r.rate.toFixed(2) + '% a year, simple interest'],
        ['Estimated interest', inr(r.interest)], ['Estimated interest a month', inr(P * r.rate / 1200)]]);
    },
    limitation: function () {
      var s = date('start'), o = $('type').selectedOptions[0];
      if (!s) return fail('Enter the date from which time runs.');
      var r = limitation(s, +o.dataset.y || 0, +o.dataset.m || 0, +o.dataset.d || 0);
      var rows = [['Period', o.dataset.label], ['Indicative last day', fmtDate(r.end)], ['Provision', o.dataset.src], ['Time runs from', o.dataset.from]];
      if (r.weekend) rows.push(['Note', 'That day falls on a weekend. If the court is closed, Section 4 of the Limitation Act allows filing on the day it reopens. Holidays and vacations are not checked by this tool.']);
      if (o.dataset.ext) rows.push(['Extension', o.dataset.ext]);
      show(rows);
    },
    fee: function () {
      var v = num('val'); if (!(v > 0)) return fail('Enter an amount.');
      if ($('forum').value === 'consumer') show([['Fee payable with the complaint', inr(consumerFee(v))], ['Commission by value', consumerForum(v)], ['Basis', 'Value of goods or services paid as consideration; Rule 7, Consumer Disputes Redressal Commissions Rules, 2020, as amended in 2023']]);
      else show([['Application fee', inr(drtFee(v))], ['Basis', 'Amount of debt due; Rule 7, Debts Recovery Tribunal (Procedure) Rules, 1993']]);
    }
  };
  var q = $('bns-q');
  if (q) {
    var rows = Array.prototype.slice.call(document.querySelectorAll('#bns-table tbody tr'));
    q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase().replace(/^(ipc|bns)\s*/, ''), n = 0;
      var isSec = /^\d/.test(v);
      rows.forEach(function (tr) {
        var base = function (x) { return x.toLowerCase().split('(')[0]; };
        var hit = !v || (isSec ? (tr.dataset.i.toLowerCase() === v || tr.dataset.b.toLowerCase() === v || base(tr.dataset.b) === v) : tr.cells[0].textContent.toLowerCase().indexOf(v) > -1);
        tr.hidden = !hit; if (hit) n++;
      });
      $('bns-n').textContent = v ? (n ? n + ' match' + (n > 1 ? 'es' : '') : 'No match in this list. It covers commonly cited sections only.') : '';
    });
  }
  var form = $('calc-form');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); runners[form.dataset.calc](); });
})(this);
