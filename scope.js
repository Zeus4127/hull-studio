/* Studio Hull: the one-page scope summary. Fills a hidden A4 sheet from the price builder, then opens the browser's own print window. */
(function () {
  'use strict';
  var d = document, btn = d.getElementById('scopePrint'), msg = d.getElementById('scopeMsg');
  if (!btn || !window.LV) return;
  var LV = window.LV, sheet = d.createElement('section');
  sheet.className = 'scope-sheet'; sheet.setAttribute('aria-hidden', 'true');
  d.body.appendChild(sheet);
  function A(n) { return 'A$' + Math.round(n).toLocaleString('en-AU'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function row(a, b, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row">' + a + '</th><td>' + b + '</td></tr>'; }

  function fill() {
    var p = window.SHPick;
    d.body.classList.toggle('has-scope', !!p);
    if (!p) { sheet.innerHTML = ''; return false; }
    var next = p.level < 5 ? LV.b[p.size][p.level] - LV.b[p.size][p.level - 1] : 0;
    var got = (window.SHFeatures || []).filter(function (f) { return f.tier <= p.level && !(p.level >= 3 && f.name === 'Quote or booking request tool') && !(p.level >= 2 && f.name === 'Your current site, refreshed'); });
    var day = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    sheet.innerHTML =
      '<header><div class="ss-logo"><img src="brand/hull-mark.png" alt="" width="40" height="40"><b>Studio Hull</b></div><p>Scope summary<br>' + day + '</p></header>' +
      '<div class="ss-top"><div><small>For</small><p>' + (window.SHSite ? esc(window.SHSite) : '<span class="ss-blank"></span>') + '</p></div>' +
        '<div><small>Package</small><p>Level ' + p.level + ' ' + esc(p.name) + ', ' + p.size.toLowerCase() + ' business</p></div>' +
        '<div class="ss-price"><small>Starting price</small><p>' + A(p.build) + '</p></div></div>' +
      '<div class="ss-cols"><div><h2>What is included</h2><ul>' + got.map(function (f) { return '<li>' + esc(f.name) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h2>Price</h2><table>' + row('Level ' + p.level + ' ' + esc(p.name), A(p.base)) +
        p.adds.map(function (x) { return row('Add-on: ' + esc(x.n), A(x.b)); }).join('') + p.extras.map(function (x) { return row('Extra: ' + esc(x.n), A(x.b)); }).join('') +
        row('Total to build', A(p.build), 'ss-t') + row('Half to start', A(p.build / 2)) + row('Half at launch', A(p.build / 2)) +
        row('Website hosting, free plan', 'A$0 a month') + row('Yearly upkeep', p.care ? 'from ' + A(p.upkeep) : 'Not picked (from ' + A(p.upkeep) + ')') + '</table>' +
        (next ? '<p class="ss-next"><b>Move up later:</b> ' + 'Level ' + (p.level + 1) + ' ' + LV.n[p.level] + ' is ' + A(next) + ' more than Level ' + p.level + '. You pay the new price minus what you have already paid.</p>' : '<p class="ss-next"><b>Level 5 is the top level.</b> There is nothing above it to pay for later.</p>') +
      '</div></div>' +
      '<footer><p><b>This is a starting estimate, not a quote or an invoice.</b> Australian dollars, with nothing added for GST. Your price is fixed in writing before work starts. You own your site, words, photos and web address. A web address is a separate yearly fee. Live booking, a lot of video or a staff back end can add a running cost, and we tell you before you choose.</p>' +
      '<p>Made on your own device with the Studio Hull price builder. Nothing was sent.</p></footer>';
    return true;
  }
  addEventListener('beforeprint', fill);
  btn.addEventListener('click', function () {
    if (!fill()) {
      msg.textContent = 'Pick a size and a level first, then print.';
      d.querySelector('.in-build').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    msg.textContent = '';
    var im = sheet.querySelector('img');
    (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { window.print(); });
  });
  d.addEventListener('sh:pick', function () { msg.textContent = ''; });
})();
