/* Studio Hull: draws the price tables and lists. Every number is read from levels.js, nothing is typed here. */
(function () {
  'use strict';
  var d = document, LV = window.LV;
  if (!LV) return;
  var A = LV.A, EX = '2-5';
  function num(n) { return n.toLocaleString('en-AU'); }
  /* five levels by five sizes. o.from = levels shown as "from"; o.ask = levels with no price on show */
  function table(t, cap, o) {
    o = o || {};
    return '<div class="pt-w" tabindex="0" role="region" aria-label="' + cap + '"><table class="pt" role="table"><caption>' + cap + '</caption><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Level</th>' +
      LV.z.map(function (z) { return '<th scope="col" role="columnheader">' + LV.zn[z].replace(' staff', '') + '</th>'; }).join('') + '</tr></thead><tbody role="rowgroup">' +
      LV.n.map(function (name, i) {
        var head = '<tr role="row"><th scope="row" role="rowheader"><span>' + (i + 1) + '</span> ' + name + '</th>';
        if ((o.ask || []).indexOf(i + 1) >= 0) return head + '<td colspan="5" role="cell" class="pt-ask">Ask me. Not for sale yet</td></tr>';
        return head + LV.z.map(function (z) { return '<td role="cell">' + (t[z] ? ((o.from || []).indexOf(i + 1) >= 0 ? '<i>from</i> ' : '') + num(t[z][i]) : 'Quoted') + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div><p class="pt-sw" hidden>Swipe the table sideways to see every size.</p>';
  }
  function list(rows) { return '<dl class="pt-l">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>'; }
  var web = LV.b[EX][1], hub = LV.h[EX][1], hubCare = LV.hu[EX][1], webCare = LV.u[EX][1];
  var draw = {
    web: function () { return table(LV.b, 'Website, one-off, in Australian dollars', { ask: LV.ask }) +
      '<div class="pt-soon"><p><b>' + LV.SOON + '</b> see the list for each level. ' + LV.OFF + '</p><ul>' +
      LV.n.map(function (n, i) { return LV.sale(i + 1) ? '<li><b>Level ' + (i + 1) + ':</b> ' + LV.soon(i + 1) + '</li>' : ''; }).join('') + '</ul></div>'; },
    care: function () { return table(LV.u, 'Website upkeep, a year, optional', { ask: LV.ask }); },
    year: function () {
      return '<h3>Example: a business with 5 staff</h3><p>These are whole-level prices. ' + LV.OFF + '</p>' + list(LV.n.map(function (n, i) {
        return LV.sale(i + 1) ? ['Website level ' + (i + 1) + ' ' + n, '<b>' + A(LV.b[EX][i]) + '</b> once. With upkeep, ' + A(LV.b[EX][i] + LV.u[EX][i]) + ' in the first year'] : null;
      }).filter(Boolean));
    },
    hub: function () { return table(LV.h, 'Staff Hub, planned one-off price', { from: [5] }) + table(LV.hu, 'Staff Hub upkeep, planned, a year'); },
    both: function () {
      return '<div class="pt-eg"><small>Planned example: 5 staff, Website level 2 and Staff Hub level 2</small><p><b>' + A(web + hub + hubCare) + '</b> in the first year</p><p><b>' + A(web + hub) + '</b> once</p>' +
        '<p>That is ' + A(web) + ' for the website and ' + A(hub) + ' for the Staff Hub, plus ' + A(hubCare) + ' Staff Hub upkeep. Website upkeep is optional, ' + A(webCare) + ' more a year, which makes ' + A(web + hub + hubCare + webCare) + '.</p></div>';
    },
    addons: function () {
      return list(LV.x.map(function (x) { return [x.n + (x.off ? '<small>' + x.off + '</small>' : ''), (x.from ? 'from ' : '') + A(x.p) + (x.plus ? '<small>' + x.plus + '</small>' : '')]; }));
    },
    changes: function () {
      return list([['Small: words, a photo, a price or your hours', A(LV.c.small)], ['Medium: a new section or a layout change', A(LV.c.medium)], ['Big: a new page or feature, quoted first', 'from ' + A(LV.c.big)]]);
    },
    callouts: function () {
      var o = LV.o;
      return list([['Urgent, same day, in normal hours', A(o.day) + '<small>first hour included, then ' + A(o.dayHalf) + ' each half hour</small>'], ['Night, weekend or public holiday', A(o.late) + '<small>first hour included, then ' + A(o.lateHalf) + ' each half hour</small>']]);
    }
  };
  [].forEach.call(d.querySelectorAll('[data-pt]'), function (e) { var f = draw[e.getAttribute('data-pt')]; if (f) e.innerHTML = f(); });
  /* narrow screens or big text: say so when a table runs off the side */
  function swipe() { [].forEach.call(d.querySelectorAll('.pt-w'), function (w) { var n = w.nextElementSibling; if (n && w.clientWidth) n.hidden = w.scrollWidth <= w.clientWidth + 1; }); }
  swipe(); window.addEventListener('resize', swipe); window.addEventListener('load', swipe); d.addEventListener('toggle', swipe, true);
})();
