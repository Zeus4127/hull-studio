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
  function money(p) { return p.text.charAt(0).toUpperCase() + p.text.slice(1); }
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
    var next = p.level < 5 && LV.sale(p.level + 1) ? LV.b[p.size][p.level] - LV.b[p.size][p.level - 1] : 0;
    var mine = (window.SHFeatures || []).filter(function (f) { return f.tier <= p.level && !(p.level >= 2 && f.name === LV.f[0][1]); });
    var got = mine.filter(function (f) { return f.ready; }), later = mine.filter(function (f) { return !f.ready; });
    got.push({ name: 'Up to 5 small tweaks before launch, sent as one list' });
    var care = p.upkeep === null ? 'quoted for your size' : A(p.upkeep) + ' a year';
    var day = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    var fee = retainerFee();
    return { p: p, next: next, got: got, later: later, care: p.care ? care.charAt(0).toUpperCase() + care.slice(1) : 'Optional, ' + care, day: day, fee: fee, feeYr: fee * 12, h: halves(p.build) };
  }

  /* the same list on the print sheet and the preview */
  function later(data) { return data.later.map(function (f) { return esc(f.name); }).join('; ') + '. ' + LV.OFF; }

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
      ? 'Example monthly fee (A$250/mo, example only, not a quote)'
      : 'Your entered monthly fee (' + A(fee) + '/mo, 12 mo)';
    sheet.innerHTML =
      '<header><div class="ss-logo"><img src="brand/hull-mark.png" alt="" width="40" height="40"><b>Studio Hull</b></div><p>1-Page Scope Summary<br>' + day + '</p></header>' +
      '<div class="ss-top"><div><small>For</small><p>' + (window.SHSite ? esc(window.SHSite) : '<span class="ss-blank"></span>') + '</p></div>' +
        '<div><small>Package</small><p>Level ' + p.level + ' ' + esc(p.name) + ', ' + p.who.toLowerCase() + '</p></div>' +
        '<div class="ss-price"><small>Whole-level price (AUD)</small><p>' + money(p) + '</p></div></div>' +
      '<div class="ss-cols"><div><h2>What is included</h2><ul>' + got.map(function (f) { return '<li>' + esc(f.name) + '</li>'; }).join('') + '</ul>' + (data.later.length ? '<p class="ss-next"><b>Not available yet. ' + LV.SOON + '</b> ' + later(data) + '</p>' : '') + '</div>' +
      '<div><h2>Price &amp; 12-Month Hosting</h2><table>' + row('Level ' + p.level + ' ' + esc(p.name), A(p.base)) +
        p.extras.map(function (x) { return row('Add-on: ' + esc(x.n), (x.from ? 'from ' : '') + A(x.b)); }).join('') +
        row('Total to build (nothing added for GST)', money(p), 'ss-t') + row('Half to start', A(h[0])) + row('Half at launch', A(h[1])) +
        row('Studio Hull static hosting (free plan)', 'A$0 a month') + row(feeRowLabel, A(feeYr) + ' / yr') + row('Yearly upkeep', data.care) + '</table>' +
        (next ? '<p class="ss-next"><b>Pay only the difference later:</b> Level ' + (p.level + 1) + ' ' + LV.n[p.level] + ' is ' + A(next) + ' more than Level ' + p.level + '. You pay the new price, at the size you are then, minus what you have already paid.</p>' : '<p class="ss-next"><b>Level 5 is not for sale yet.</b> Ask me about it.</p>') +
      '</div></div>' +
      '<footer><p><b>An estimate only, not a quote or tax invoice.</b> Australian dollars, with nothing added for GST. Fixed in writing before work starts. You own your site, words, photos and web address. You pay the yearly fee for your web address yourself. A lot of video can add a running cost, and I tell you before you choose.</p>' +
      '<p>Generated on your device via Studio Hull Price Builder. Preview only — nothing sent.</p></footer>';

    if (prevPanel && !prevPanel.hidden) renderPreview(data);
    return true;
  }

  function renderPreview(data) {
    if (!prevPanel) return;
    var p = data.p, h = data.h, fee = data.fee, feeYr = data.feeYr;
    var feeText = fee === 250
      ? 'Example A$250 monthly fee (example only, not a quote): ' + A(feeYr) + '/yr'
      : 'Your entered ' + A(fee) + '/mo fee (12 mo): ' + A(feeYr) + '/yr';
    prevPanel.innerHTML =
      '<h3>1-Page Scope Summary · Level ' + p.level + ' ' + esc(p.name) + ', ' + esc(p.who) + '</h3>' +
      '<dl>' +
        '<dt>Whole-level price (AUD, nothing added for GST)</dt><dd>' + money(p) + '</dd>' +
        '<dt>Half to start / Half at launch</dt><dd>' + A(h[0]) + ' / ' + A(h[1]) + '</dd>' +
        '<dt>Studio Hull static hosting (free plan)</dt><dd>A$0 / mo</dd>' +
        '<dt>Compared 12-month fee</dt><dd>' + esc(feeText) + '</dd>' +
        '<dt>Yearly upkeep</dt><dd>' + data.care + '</dd>' +
      '</dl>' +
      '<ul>' + data.got.slice(0, 6).map(function (f) { return '<li>' + esc(f.name) + '</li>'; }).join('') + (data.got.length > 6 ? '<li>… plus ' + (data.got.length - 6) + ' more on the full A4 print sheet</li>' : '') + '</ul>' +
      (data.later.length ? '<p class="sp-soon"><b>Not available yet. ' + LV.SOON + '</b> ' + later(data) + '</p>' : '') +
      '<small>You pay the yearly fee for your web address yourself. A lot of video can add a running cost, and I tell you before you choose. Ready for A4 PDF via browser Print (zero external tools). Preview only — nothing sent.</small>';
  }

  function stop(what, pick) {
    msg.textContent = window.SHAsk ? 'Level 5 is not for sale yet, so there is no price to ' + what + '. ' : pick;
    if (window.SHAsk) { var a = d.createElement('a'); a.href = 'contact.html'; a.textContent = 'Ask me'; msg.appendChild(a); }
  }

  addEventListener('beforeprint', fill);
  btn.addEventListener('click', function () {
    if (!fill()) {
      stop('print', 'Pick a size and a level first, then print.');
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
        stop('show', 'Pick a size and a level first to preview your 1-page scope.');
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
