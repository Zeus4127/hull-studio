/* Studio Hull: the one-page scope summary. Fills a hidden A4 print sheet AND optional inline preview drawer from the price builder, then opens the browser's own print window ($0 SaaS). */
(function () {
  'use strict';
  var d = document, btn = d.getElementById('scopePrint'), prevBtn = d.getElementById('scopePreviewBtn'), prevPanel = d.getElementById('scopePreviewPanel'), msg = d.getElementById('scopeMsg');
  if (!btn || !window.LV) return;
  var LV = window.LV, sheet = d.createElement('section');
  sheet.className = 'scope-sheet'; sheet.setAttribute('aria-hidden', 'true');
  d.body.appendChild(sheet);
  function A(n) { return 'A$' + Math.round(n).toLocaleString('en-AU'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function row(a, b, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row">' + a + '</th><td>' + b + '</td></tr>'; }
  function halves(b) { var h1 = Math.floor(b / 2); return [h1, b - h1]; }
  function retainerFee() {
    var inp = d.getElementById('costFee');
    var n = inp ? parseInt(inp.value, 10) : NaN;
    if (!(n >= 0 && n <= 5000)) {
      try { n = parseInt(localStorage.getItem('sh_retainer_v1') || '', 10); } catch (e) { n = NaN; }
    }
    return (n >= 0 && n <= 5000) ? n : 250;
  }

  function buildData() {
    var p = window.SHPick;
    if (!p) return null;
    var next = p.level < 5 ? LV.b[p.size][p.level] - LV.b[p.size][p.level - 1] : 0;
    var got = (window.SHFeatures || []).filter(function (f) { return f.tier <= p.level && !(p.level >= 3 && f.name === 'Quote or booking request tool') && !(p.level >= 2 && f.name === 'Your current site, refreshed'); });
    var day = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    var fee = retainerFee();
    return { p: p, next: next, got: got, day: day, fee: fee, feeYr: fee * 12, h: halves(p.build) };
  }

  function fill() {
    var data = buildData();
    d.body.classList.toggle('has-scope', !!data);
    if (!data) {
      sheet.innerHTML = '';
      if (prevPanel) { prevPanel.innerHTML = ''; prevPanel.hidden = true; }
      if (prevBtn) { prevBtn.setAttribute('aria-expanded', 'false'); prevBtn.textContent = 'Preview 1-Page Scope'; }
      return false;
    }
    var p = data.p, next = data.next, got = data.got, day = data.day, fee = data.fee, feeYr = data.feeYr, h = data.h;
    var feeRowLabel = fee === 250
      ? 'Example agency retainer (A$250/mo, example only, not a quote)'
      : 'Your entered monthly fee (' + A(fee) + '/mo, 12 mo)';
    sheet.innerHTML =
      '<header><div class="ss-logo"><img src="brand/hull-mark.png" alt="" width="40" height="40"><b>Studio Hull</b></div><p>1-Page Scope Summary<br>' + day + '</p></header>' +
      '<div class="ss-top"><div><small>For</small><p>' + (window.SHSite ? esc(window.SHSite) : '<span class="ss-blank"></span>') + '</p></div>' +
        '<div><small>Package</small><p>Level ' + p.level + ' ' + esc(p.name) + ', ' + p.size.toLowerCase() + ' business</p></div>' +
        '<div class="ss-price"><small>Starting price (AUD)</small><p>' + A(p.build) + '</p></div></div>' +
      '<div class="ss-cols"><div><h2>What is included</h2><ul>' + got.map(function (f) { return '<li>' + esc(f.name) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h2>Price &amp; 12-Month Hosting</h2><table>' + row('Level ' + p.level + ' ' + esc(p.name), A(p.base)) +
        p.adds.map(function (x) { return row('Add-on: ' + esc(x.n), A(x.b)); }).join('') + p.extras.map(function (x) { return row('Extra: ' + esc(x.n), A(x.b)); }).join('') +
        row('Total to build (no GST added)', A(p.build), 'ss-t') + row('Half to start', A(h[0])) + row('Half at launch', A(h[1])) +
        row('Studio Hull static hosting (free plan)', 'A$0 a month') + row(feeRowLabel, A(feeYr) + ' / yr') + row('Yearly upkeep', p.care ? 'from ' + A(p.upkeep) : 'Optional (from ' + A(p.upkeep) + ')') + '</table>' +
        (next ? '<p class="ss-next"><b>Pay only the difference later:</b> Level ' + (p.level + 1) + ' ' + LV.n[p.level] + ' is ' + A(next) + ' more than Level ' + p.level + '. You pay the new price minus what you have already paid.</p>' : '<p class="ss-next"><b>Level 5 is the top level.</b> There is nothing above it to pay for later.</p>') +
      '</div></div>' +
      '<footer><p><b>Starting estimate only — not a quote or tax invoice.</b> Australian dollars, with nothing added for GST. Fixed in writing before work starts. You own your site, words, photos and web address. A web address is a separate yearly fee. Live booking, a lot of video or a staff back end can add a running cost, and we tell you before you choose.</p>' +
      '<p>Generated on your device via Studio Hull Price Builder. Preview only — nothing sent.</p></footer>';

    if (prevPanel && !prevPanel.hidden) renderPreview(data);
    return true;
  }

  function renderPreview(data) {
    if (!prevPanel) return;
    var p = data.p, h = data.h, fee = data.fee, feeYr = data.feeYr;
    var feeText = fee === 250
      ? 'Example A$250/mo agency retainer (example only, not a quote): ' + A(feeYr) + '/yr'
      : 'Your entered ' + A(fee) + '/mo fee (12 mo): ' + A(feeYr) + '/yr';
    prevPanel.innerHTML =
      '<h3>1-Page Scope Summary · Level ' + p.level + ' ' + esc(p.name) + ' (' + esc(p.size) + ')</h3>' +
      '<dl>' +
        '<dt>Build estimate (AUD, no GST added)</dt><dd>' + A(p.build) + '</dd>' +
        '<dt>Half to start / Half at launch</dt><dd>' + A(h[0]) + ' / ' + A(h[1]) + '</dd>' +
        '<dt>Studio Hull static hosting (free plan)</dt><dd>A$0 / mo</dd>' +
        '<dt>Compared 12-month fee</dt><dd>' + esc(feeText) + '</dd>' +
        '<dt>Yearly upkeep</dt><dd>' + (p.care ? 'from ' + A(p.upkeep) + '/yr' : 'Optional') + '</dd>' +
      '</dl>' +
      '<ul>' + data.got.slice(0, 6).map(function (f) { return '<li>' + esc(f.name) + '</li>'; }).join('') + (data.got.length > 6 ? '<li>… plus ' + (data.got.length - 6) + ' more included items on the full A4 print sheet</li>' : '') + '</ul>' +
      '<small>A web address is a separate yearly fee. Live booking, a lot of video or a staff back end can add a running cost, and we tell you before you choose. Ready for A4 PDF via browser Print (zero external tools). Preview only — nothing sent.</small>';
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
    (im && im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { window.print(); });
  });
  if (prevBtn && prevPanel) {
    prevBtn.addEventListener('click', function () {
      var data = buildData();
      if (!data) {
        msg.textContent = 'Pick a size and a level first to preview your 1-page scope.';
        return;
      }
      msg.textContent = '';
      fill();
      var show = prevPanel.hidden;
      prevPanel.hidden = !show;
      prevBtn.setAttribute('aria-expanded', String(show));
      prevBtn.textContent = show ? 'Hide Scope Preview' : 'Preview 1-Page Scope';
      if (show) renderPreview(data);
    });
  }
  d.addEventListener('sh:pick', function (e) {
    msg.textContent = '';
    if (!e.detail || (prevPanel && !prevPanel.hidden)) fill();
  });
  d.addEventListener('sh:retainer', function () {
    if (window.SHPick) fill();
  });
})();
