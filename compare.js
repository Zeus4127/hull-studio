/* Studio Hull: "Compare any 2 levels" and "12-month cost", on Packages and the price builder.
   Every price is read from levels.js (LV). Australian dollars, nothing added for GST. */
(function () {
  'use strict';
  var d = document, LV = window.LV;
  var root = d.getElementById('cmpApp'), cost = d.getElementById('costApp');
  if (!LV || !(root || cost)) return;

  var SIZES = ['Small', 'Medium', 'Large'];
  var DESC = ['Your current site, brought up to date.', 'A new site that brings in enquiries.', 'Your own photos, with live booking.',
    'Tools made just for your business.', 'The lot, from 4K film to a phone app.'];
  /* What each level adds: the same list as Packages and levels.js */
  var FEATURES = [
    [1, 'Your current site, refreshed'], [1, 'A simple owner area'],
    [2, 'New design and page layout (5 pages to start)'], [2, 'Quote or booking request tool'],
    [2, 'Real reviews, numbers, work and people'], [2, 'Speed and easy-access tune-up'],
    [3, 'Own photos or film'], [3, 'More pages (up to 15)'],
    [3, 'Live booking (replaces the Level 2 request tool)'], [3, 'You manage bookings and edit your own pages'],
    [4, 'A tool made only for you'], [4, '2 to 3 more working tools, such as a finished-jobs map'],
    [4, 'Video and movement through the site'], [4, 'You edit the new tools and video'],
    [5, 'Professional 4K shoot of your place'], [5, 'Phone app (Android, plus the iPhone home screen page)'],
    [5, '3D scan or walk-through of your place'], [5, '3D animated opening scene']
  ].map(function (f) { return { tier: f[0], name: f[1] }; });
  window.SHFeatures = FEATURES;

  function A(n) { return 'A$' + Math.round(n).toLocaleString('en-AU'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function read(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function smooth() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
  function level(n) { return 'Level ' + n + ' ' + LV.n[n - 1]; }
  var builder = !!d.getElementById('lvSum');

  /* ------------------------------------------------------------ Compare any 2 levels */
  if (root) (function () {
    var KEY = 'sh_compare_v1';
    var state = { a: 2, b: 3, size: 'Small', diff: false };
    var fold = root.closest('details');
    var line = d.getElementById('cmpLine');

    /* "2-4-Medium", used in the address (#compare=2-4-Medium) and saved on this device */
    function parse(s) {
      var m = /^([1-5])-([1-5])-(Small|Medium|Large)$/.exec(s || '');
      if (!m) return false;
      state.a = +m[1]; state.b = +m[2]; state.size = m[3];
      return true;
    }
    function code() { return state.a + '-' + state.b + '-' + state.size; }
    function fromHash() { var m = /^#compare=(.+)$/.exec(location.hash); return m ? parse(m[1]) : false; }

    function options(n) {
      return LV.n.map(function (name, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === n ? ' selected' : '') + '>Level ' + (i + 1) + ' ' + name + '</option>'; }).join('');
    }
    root.innerHTML =
      '<div class="cmp-controls"><div class="cmp-pickers">' +
        '<div class="cmp-field"><label for="cmpA">What you have, or start with</label><select id="cmpA">' + options(2) + '</select></div>' +
        '<button type="button" class="cmp-swap" id="cmpSwap" aria-label="Swap the two levels">&#8644;</button>' +
        '<div class="cmp-field"><label for="cmpB">What you would move to</label><select id="cmpB">' + options(3) + '</select></div>' +
      '</div><div class="cmp-size-wrap"><span class="cmp-size-label" id="cmpSizeLab">Size of your business</span>' +
        '<div class="cmp-size" role="group" aria-labelledby="cmpSizeLab">' + SIZES.map(function (z) { return '<button type="button" data-size="' + z + '">' + z + '</button>'; }).join('') + '</div>' +
      '</div></div>' +
      '<div class="cmp-diff" id="cmpDiff" aria-live="polite"></div>' +
      '<div class="cmp-matrix-wrap"><div class="cmp-matrix-head"><h3>What you get, side by side</h3>' +
        '<label class="cmp-only"><input type="checkbox" id="cmpOnly"> Differences only</label></div>' +
        '<table class="cmp-table"><thead id="cmpHead"></thead><tbody id="cmpBody"></tbody></table></div>' +
      '<p class="cmp-foot-note">Australian dollars, with nothing added for GST. Move up any time: you pay the new level price minus what you have already paid. Half to start, half at launch. Upkeep is yearly and optional.</p>';

    var selA = d.getElementById('cmpA'), selB = d.getElementById('cmpB'), diff = d.getElementById('cmpDiff');

    function render() {
      var a = state.a, b = state.b, z = state.size, lo = Math.min(a, b), hi = Math.max(a, b);
      var pLo = LV.b[z][lo - 1], pHi = LV.b[z][hi - 1], gap = pHi - pLo;
      var more = FEATURES.filter(function (f) { return f.tier > lo && f.tier <= hi; }).length;
      selA.value = a; selB.value = b;
      [].forEach.call(root.querySelectorAll('[data-size]'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.size === z)); });

      if (a === b) {
        var s1 = Math.floor(pLo / 2), s2 = pLo - s1;
        diff.innerHTML = '<div class="cmp-sum1"><small>Same level picked twice</small><p class="cmp-big">' + A(pLo) + '</p><p>Pick two different levels to see what it costs to move up. Half to start: ' + A(s1) + ' · Half at launch: ' + A(s2) + '.</p></div>';
      } else {
        var g1 = Math.floor(gap / 2), g2 = gap - g1;
        diff.innerHTML =
          '<div class="cmp-sum1"><small>' + (b > a ? 'Pay only the difference' : 'Start lower and save now') + '</small>' +
            '<p class="cmp-big">' + A(gap) + '</p>' +
            '<p>' + (b > a ? 'To move from ' + level(a) + ' up to ' + level(b) + ' later.' : 'Less to start at ' + level(b) + ' instead of ' + level(a) + '. Move up later for the same ' + A(gap) + '.') + '</p></div>' +
          '<dl class="cmp-eq"><div><dt>' + level(hi) + '</dt><dd>' + A(pHi) + '</dd></div>' +
            '<div><dt>Less ' + level(lo) + ', already paid</dt><dd>&minus; ' + A(pLo) + '</dd></div>' +
            '<div class="cmp-eq-t"><dt>The difference</dt><dd>' + A(gap) + '</dd></div>' +
            '<div><dt>Upgrade split (start / launch)</dt><dd>' + A(g1) + ' / ' + A(g2) + '</dd></div></dl>' +
          '<div class="cmp-next"><p><b>' + more + ' more things</b> in ' + level(hi) + '. Optional upkeep goes from ' + A(LV.u[z][lo - 1]) + ' to ' + A(LV.u[z][hi - 1]) + ' a year.</p></div>';
      }

      d.getElementById('cmpHead').innerHTML = '<tr><th scope="col">What you get</th>' + [a, b].map(function (n) {
        return '<th scope="col"><span>' + level(n) + '</span><b>' + A(LV.b[z][n - 1]) + '</b></th>';
      }).join('') + '</tr>';
      d.getElementById('cmpBody').innerHTML = FEATURES.filter(function (f) { return f.tier <= hi && (!state.diff || f.tier > lo); }).map(function (f) {
        return '<tr' + (f.tier > lo ? ' class="is-gain"' : '') + '><th scope="row">' + esc(f.name) + '</th>' + [a, b].map(function (n) {
          return f.tier <= n ? '<td class="yes"><i aria-hidden="true">&#10003;</i><span class="vh">Yes</span></td>' : '<td class="no"><i aria-hidden="true">&ndash;</i><span class="vh">No</span></td>';
        }).join('') + '</tr>';
      }).join('') + '<tr class="cmp-use"><th scope="row"><span class="vh">Choose a level</span></th>' + (a === b ? [a] : [a, b]).map(function (n) {
        return '<td' + (a === b ? ' colspan="2"' : '') + '><a class="btn" data-use="' + n + '" href="price-builder.html?level=' + n + '&amp;size=' + z + '">Pick Level ' + n + '</a></td>';
      }).join('') + '</tr>';

      if (line) line.innerHTML = a === b ? level(a) + ': <b>' + A(pLo) + '</b>' : 'Level ' + lo + ' to ' + hi + ': pay <b>' + A(gap) + '</b> more';
    }

    /* a choice made here: keep it in the address and on this device */
    function chose() {
      write(KEY, code());
      try { history.replaceState(history.state, '', location.pathname + location.search + '#compare=' + code()); } catch (e) {}
      render();
    }
    /* one business has one size: the big size buttons on the page follow */
    function pageSize(z) {
      var x = d.querySelector('.lv-z button[data-z="' + z + '"]');
      if (x && x.getAttribute('aria-pressed') !== 'true') x.click();
    }

    selA.addEventListener('change', function () { state.a = +selA.value; chose(); });
    selB.addEventListener('change', function () { state.b = +selB.value; chose(); });
    d.getElementById('cmpSwap').addEventListener('click', function () { var t = state.a; state.a = state.b; state.b = t; chose(); });
    d.getElementById('cmpOnly').addEventListener('change', function (e) { state.diff = e.target.checked; render(); });
    root.addEventListener('click', function (e) {
      var s = e.target.closest('[data-size]'), u = e.target.closest('[data-use]');
      if (s) { state.size = s.dataset.size; pageSize(state.size); chose(); }
      if (u && builder) {
        var r = d.querySelector('input[name=kl][value="' + u.dataset.use + '"]');
        e.preventDefault();
        pageSize(state.size);
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
        d.querySelector('.in-build').scrollIntoView({ behavior: smooth() });
        r.focus({ preventScroll: true });
      }
    });
    [].forEach.call(d.querySelectorAll('.lv-z button[data-z]'), function (x) {
      x.addEventListener('click', function () { if (state.size !== x.dataset.z) { state.size = x.dataset.z; write(KEY, code()); render(); } });
    });

    function open(scroll) {
      if (fold) fold.open = true;
      if (scroll) (d.getElementById('compare') || root).scrollIntoView({ behavior: smooth() });
    }
    addEventListener('hashchange', function () { if (fromHash()) { render(); pageSize(state.size); } if (/^#compare/.test(location.hash)) open(true); });
    [].forEach.call(d.querySelectorAll('a[href$="#compare"]'), function (a) {
      a.addEventListener('click', function (e) { if (a.pathname === location.pathname) { e.preventDefault(); open(true); } });
    });

    /* start: old links (?a=2&b=4&size=Medium), then the address, then this device, then the level picked in the builder */
    var P = new URLSearchParams(location.search), pick = window.SHPick, lastPick = pick ? pick.level + pick.size : '';
    if (!parse(P.get('a') + '-' + P.get('b') + '-' + (P.get('size') || 'Small')) && !fromHash() && !parse(read(KEY)) && pick) { state.a = Math.min(4, pick.level); state.b = state.a + 1; }
    if (pick) state.size = pick.size;
    else if (!builder) pageSize(state.size);
    render();
    if (/^#compare/.test(location.hash)) { open(false); setTimeout(function () { open(true); }, 60); }
    /* a new pick in the builder becomes the "start with" side */
    d.addEventListener('sh:pick', function (e) {
      var p = e.detail, k = p ? p.level + p.size : '';
      if (!p || k === lastPick) return;
      lastPick = k; state.size = p.size;
      if (p.level !== state.b || state.a >= state.b) { state.a = Math.min(4, p.level); if (state.b <= state.a) state.b = state.a + 1; }
      write(KEY, code());
      render();
    });
  })();

  /* ------------------------------------------------------------ 12-month cost */
  if (cost) (function () {
    var KEY = 'sh_retainer_v1', line = d.getElementById('costLine'), saved = parseInt(read(KEY), 10);
    var fee = saved >= 0 && saved <= 5000 ? saved : 250;
    cost.innerHTML =
      '<div class="cost-set"><label for="costFee">Monthly fee to compare with</label><span class="cost-in"><i aria-hidden="true">A$</i><input id="costFee" type="number" inputmode="numeric" min="0" max="5000" step="10" value="' + fee + '"><i>a month</i></span>' +
        '<p>A$250 is an example of a monthly website retainer, not a quote from any company. Type in what you pay now.</p></div>' +
      '<table class="cost-t"><caption id="costCap"></caption><thead><tr><th scope="col">First 12 months</th><th scope="col" id="costCompHead">Example agency retainer</th><th scope="col">Studio Hull</th></tr></thead><tbody id="costBody"></tbody></table>' +
      '<p class="cmp-foot-note">Both sides use the same build price, to keep it fair. A retainer may include work that ours does not, so check what yours covers. A$0 is for hosting the website files on a free plan, in your own account. Your web address is a separate yearly fee either way. Live booking, a lot of video or a staff back end can add a running cost: we tell you before you choose.</p>';
    var input = d.getElementById('costFee');
    function render() {
      var p = window.SHPick, ex = p || { level: 2, size: 'Small', build: LV.b.Small[1], upkeep: LV.u.Small[1], care: false };
      var them = fee * 12, us = ex.care ? ex.upkeep : 0, gap = them - us;
      d.getElementById('costCap').textContent = (p ? 'Your pick: ' : 'Example: ') + level(ex.level) + ', ' + ex.size.toLowerCase() + ' business' + (p ? '' : '. Pick a size and level above to see yours.');
      d.getElementById('costBody').innerHTML = [
        ['Build', A(ex.build), A(ex.build)],
        ['Hosting or retainer, 12 months', A(them), A(0)],
        ['Yearly upkeep' + (ex.care ? '' : ' (optional, from ' + A(ex.upkeep) + ')'), 'In the fee', ex.care ? A(ex.upkeep) : 'Not picked']
      ].map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
        '<tr class="cost-total"><th scope="row">12-month total</th><td>' + A(ex.build + them) + '</td><td>' + A(ex.build + us) + '</td></tr>' +
        '<tr class="cost-gap"><th scope="row">The difference</th><td colspan="2">' + (gap === 0 ? 'The same' : A(Math.abs(gap)) + (gap > 0 ? ' less' : ' more') + (fee === 250 ? ' than the example' : ' than you pay now')) + '</td></tr>';
      if (line) line.innerHTML = 'Static hosting: <b>A$0</b> a month vs ' + (fee === 250 ? 'example <b>A$250</b>/mo agency retainer (example only, not a quote)' : 'your entered <b>' + A(fee) + '</b>/mo fee');
      var compHead = d.getElementById('costCompHead');
      if (compHead) compHead.textContent = fee === 250 ? 'Example agency retainer' : 'Your entered monthly fee';
      var hostNote = d.getElementById('pbHostNote');
      if (hostNote) hostNote.innerHTML = '<strong>12-month static hosting: A$0/mo</strong>, on our plan. ' + (fee === 250 ? 'Some agencies charge a monthly retainer instead' : 'You entered ' + A(fee) + ' a month, or ' + A(them) + ' a year') + '. <a href="#cost" style="color:#f3c02f;font-weight:700">See 12-month comparison</a>';
    }
    input.addEventListener('input', function () {
      var n = parseInt(input.value, 10);
      if (!(n >= 0 && n <= 5000)) return;
      fee = n; write(KEY, String(n)); render();
      try { d.dispatchEvent(new CustomEvent('sh:retainer', { detail: fee })); } catch (e) {}
    });
    input.addEventListener('blur', function () { input.value = fee; });
    d.addEventListener('sh:pick', render);
    render();
    var costFold = cost.closest('details[data-wide-open]');
    if (costFold && matchMedia('(min-width:1000px)').matches) costFold.open = true;
  })();
})();
