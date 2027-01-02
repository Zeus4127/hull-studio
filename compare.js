/* Studio Hull: "Compare any 2 levels" and "12-month cost", on Packages and the price builder.
   Every price is read from levels.js (LV). Australian dollars, nothing added for GST. */
(function () {
  'use strict';
  var d = document, LV = window.LV;
  var root = d.getElementById('cmpApp'), cost = d.getElementById('costApp');
  if (!LV || !(root || cost)) return;

  var SIZES = LV.z;
  /* What each level adds comes from levels.js. "ready: false" is shown as "not available yet". */
  var FEATURES = LV.f.map(function (f) { return { tier: f[0], name: f[1], ready: !!f[2] }; });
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
    var state = { a: 2, b: 3, size: '2-5', diff: false }, moved = false;
    var fold = root.closest('details');
    var line = d.getElementById('cmpLine');

    /* "2-4-6-10" is level 2, level 4, 6 to 10 staff. Used in the address and saved on this device.
       An old size name is never guessed: the visitor is asked to pick again. */
    function parse(s) {
      var m = /^([1-5])-([1-5])-([\w-]+)$/.exec(s || '');
      if (!m) return false;
      state.a = +m[1]; state.b = +m[2]; state.size = SIZES.indexOf(m[3]) >= 0 ? m[3] : ''; moved = !state.size;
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
      '</div><div class="cmp-size-wrap"><span class="cmp-size-label" id="cmpSizeLab">People in your business</span>' +
        '<div class="cmp-size" role="group" aria-labelledby="cmpSizeLab">' + SIZES.map(function (z) { return '<button type="button" data-size="' + z + '">' + LV.zn[z].replace(' staff', '') + '</button>'; }).join('') + '</div>' +
      '</div></div>' +
      '<div class="cmp-diff" id="cmpDiff" aria-live="polite"></div>' +
      '<div class="cmp-matrix-wrap"><div class="cmp-matrix-head"><h3>What you get, side by side</h3>' +
        '<label class="cmp-only"><input type="checkbox" id="cmpOnly"> Differences only</label></div>' +
        '<table class="cmp-table"><thead id="cmpHead"></thead><tbody id="cmpBody"></tbody></table></div>' +
      '<p class="cmp-foot-note">Australian dollars, with nothing added for GST. Move up any time: you pay the new level price, at the size you are then, minus what you have already paid. Half to start, half at launch. Website upkeep is yearly and optional. Anything marked "not available yet" cannot be ordered today.</p>';

    var selA = d.getElementById('cmpA'), selB = d.getElementById('cmpB'), diff = d.getElementById('cmpDiff');

    /* what is still being built in the dearer level, right under the price */
    function soon(n) { return '<p class="cmp-soon"><b>Level ' + n + '. ' + LV.SOON + '</b> ' + esc(LV.soon(n)) + '. ' + LV.OFF + '</p>'; }

    function render() {
      var a = state.a, b = state.b, z = state.size, lo = Math.min(a, b), hi = Math.max(a, b);
      var ok = z && LV.sale(lo) && LV.sale(hi), pLo = z ? LV.b[z][lo - 1] : 0, pHi = z ? LV.b[z][hi - 1] : 0, gap = pHi - pLo;
      var cost = function (n) { return !LV.sale(n) ? 'Ask me' : z ? A(LV.b[z][n - 1]) : 'Pick a size'; };
      var more = FEATURES.filter(function (f) { return f.ready && f.tier > lo && f.tier <= hi; }).length;
      selA.value = a; selB.value = b;
      [].forEach.call(root.querySelectorAll('[data-size]'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.size === z)); });

      if (!z) {
        diff.innerHTML = '<div class="cmp-sum1"><small>' + (moved ? 'The business sizes have changed' : 'One more tap') + '</small><p class="cmp-big">Pick a size</p><p>Please pick your number of staff' + (moved ? ' again' : '') + ' to see the prices.</p></div>';
      } else if (!ok) {
        diff.innerHTML = '<div class="cmp-sum1"><small>Not for sale yet</small><p class="cmp-big">Ask me</p><p>Level 5 has no price here until I have one real 4K shoot and 3D scan to show you.</p></div>';
      } else if (a === b) {
        var s1 = Math.floor(pLo / 2), s2 = pLo - s1;
        diff.innerHTML = '<div class="cmp-sum1"><small>Same level picked twice</small><p class="cmp-big">' + A(pLo) + '</p><p>Pick two different levels to see what it costs to move up. Half to start: ' + A(s1) + ' · Half at launch: ' + A(s2) + '.</p>' + soon(a) + '</div>';
      } else {
        var g1 = Math.floor(gap / 2), g2 = gap - g1;
        diff.innerHTML =
          '<div class="cmp-sum1"><small>' + (b > a ? 'Pay only the difference' : 'Start lower and save now') + '</small>' +
            '<p class="cmp-big">' + A(gap) + '</p>' +
            '<p>' + (b > a ? 'To move from ' + level(a) + ' up to ' + level(b) + ' later.' : 'Less to start at ' + level(b) + ' instead of ' + level(a) + '. Move up later for the same ' + A(gap) + '.') + '</p>' + soon(hi) + '</div>' +
          '<dl class="cmp-eq"><div><dt>' + level(hi) + '</dt><dd>' + A(pHi) + '</dd></div>' +
            '<div><dt>Less ' + level(lo) + ', already paid</dt><dd>&minus; ' + A(pLo) + '</dd></div>' +
            '<div class="cmp-eq-t"><dt>The difference</dt><dd>' + A(gap) + '</dd></div>' +
            '<div><dt>Upgrade split (start / launch)</dt><dd>' + A(g1) + ' / ' + A(g2) + '</dd></div></dl>' +
          '<div class="cmp-next"><p><b>' + more + ' more thing' + (more === 1 ? '' : 's') + '</b> in ' + level(hi) + '. ' + (LV.u[z] ? 'Optional upkeep goes from ' + A(LV.care(lo, z)) + ' to ' + A(LV.care(hi, z)) + ' a year.' : 'Upkeep is optional and quoted for your size.') + '</p></div>';
      }

      d.getElementById('cmpHead').innerHTML = '<tr><th scope="col">What you get</th>' + [a, b].map(function (n) {
        return '<th scope="col"><span>' + level(n) + '</span><b>' + cost(n) + '</b></th>';
      }).join('') + '</tr>';
      d.getElementById('cmpBody').innerHTML = FEATURES.filter(function (f) { return f.tier <= hi && (!state.diff || f.tier > lo); }).map(function (f) {
        return '<tr' + (f.tier > lo ? ' class="is-gain"' : '') + '><th scope="row">' + esc(f.name) + (f.ready ? '' : ' <small>(not available yet)</small>') + '</th>' + [a, b].map(function (n) {
          return f.tier <= n && !f.ready ? '<td class="no">Not yet</td>' : f.tier <= n ? '<td class="yes"><i aria-hidden="true">&#10003;</i><span class="vh">Yes</span></td>' : '<td class="no"><i aria-hidden="true">&ndash;</i><span class="vh">No</span></td>';
        }).join('') + '</tr>';
      }).join('') + '<tr class="cmp-use"><th scope="row"><span class="vh">Choose a level</span></th>' + (a === b ? [a] : [a, b]).map(function (n) {
        return '<td' + (a === b ? ' colspan="2"' : '') + '>' + (LV.sale(n) ? '<a class="btn" data-use="' + n + '" href="price-builder.html?level=' + n + (z ? '&amp;size=' + z : '') + '">Pick Level ' + n + '</a>' : '<a class="btn" href="contact.html">Ask me</a>') + '</td>';
      }).join('') + '</tr>';

      if (line) line.innerHTML = !z ? 'Pick your number of staff' : !ok ? 'Level 5: ask me' : a === b ? level(a) + ': <b>' + A(pLo) + '</b>' : 'Level ' + lo + ' to ' + hi + ': pay <b>' + A(gap) + '</b> more';
    }

    /* a choice made here: keep it in the address and on this device */
    function chose() {
      write(KEY, code());
      try { history.replaceState(history.state, '', location.pathname + location.search + '#compare=' + code()); } catch (e) {}
      render();
    }
    /* one business has one size: the big size buttons on the page follow */
    function pageSize(z) {
      if (!z) return;
      var x = d.querySelector('.lv-z button[data-z="' + z + '"]');
      if (x && x.getAttribute('aria-pressed') !== 'true') x.click();
    }

    selA.addEventListener('change', function () { state.a = +selA.value; chose(); });
    selB.addEventListener('change', function () { state.b = +selB.value; chose(); });
    d.getElementById('cmpSwap').addEventListener('click', function () { var t = state.a; state.a = state.b; state.b = t; chose(); });
    d.getElementById('cmpOnly').addEventListener('change', function (e) { state.diff = e.target.checked; render(); });
    root.addEventListener('click', function (e) {
      var s = e.target.closest('[data-size]'), u = e.target.closest('[data-use]');
      if (s) { state.size = s.dataset.size; moved = false; pageSize(state.size); chose(); }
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
      x.addEventListener('click', function () { if (state.size !== x.dataset.z) { state.size = x.dataset.z; moved = false; write(KEY, code()); render(); } });
    });

    function open(scroll) {
      if (fold) fold.open = true;
      if (scroll) (d.getElementById('compare') || root).scrollIntoView({ behavior: smooth() });
    }
    addEventListener('hashchange', function () { if (fromHash()) { render(); pageSize(state.size); } if (/^#compare/.test(location.hash)) open(true); });
    [].forEach.call(d.querySelectorAll('a[href$="#compare"]'), function (a) {
      a.addEventListener('click', function (e) { if (a.pathname === location.pathname) { e.preventDefault(); open(true); } });
    });

    /* start: links (?a=2&b=4&size=6-10), then the address, then this device, then the level picked in the builder */
    var P = new URLSearchParams(location.search), pick = window.SHPick, lastPick = pick ? pick.level + pick.size : '';
    if (!parse(P.get('a') + '-' + P.get('b') + '-' + (P.get('size') || '2-5')) && !fromHash() && !parse(read(KEY)) && pick) { state.a = Math.min(4, pick.level); state.b = state.a + 1; }
    if (pick) { state.size = pick.size; moved = false; }
    else if (builder && window.SHSized && state.size) state.size = window.SHSized;
    else if (!window.SHMoved) pageSize(state.size); /* an old size in the builder is asked for again, never filled in from here */
    render();
    if (/^#compare/.test(location.hash)) { open(false); setTimeout(function () { open(true); }, 60); }
    /* a new pick in the builder becomes the "start with" side */
    d.addEventListener('sh:pick', function (e) {
      var p = e.detail, k = p ? p.level + p.size : '';
      if (!p || k === lastPick) return;
      lastPick = k; state.size = p.size; moved = false;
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
        '<p>A$250 is only an example of a monthly website fee, not a quote from anyone. Type in what you pay now.</p></div>' +
      '<table class="cost-t"><caption id="costCap"></caption><thead><tr><th scope="col">First 12 months</th><th scope="col" id="costCompHead">Example monthly fee</th><th scope="col">Studio Hull</th></tr></thead><tbody id="costBody"></tbody></table>' +
      '<p class="cmp-foot-note">Both sides use the same build price, to keep it fair. A monthly fee may include work that my price does not, so check what yours covers. A$0 is for hosting a plain website on a free plan, in your own account. You pay the yearly fee for your web address yourself either way. A lot of video can add a running cost: I tell you before you choose.</p>';
    var input = d.getElementById('costFee');
    function render() {
      var p = window.SHPick, ex = p || { level: 2, size: '2-5', who: LV.zn['2-5'], build: LV.b['2-5'][1], upkeep: LV.care(2, '2-5'), care: false };
      var quoted = ex.upkeep === null, them = fee * 12, mine = ex.care && !quoted ? ex.upkeep : 0, gap = them - mine;
      d.getElementById('costCap').textContent = (p ? 'Your pick: ' : 'Example: ') + level(ex.level) + ', ' + ex.who.toLowerCase() + (p ? '' : '. Pick a size and level above to see yours.');
      d.getElementById('costBody').innerHTML = [
        ['Build', A(ex.build), A(ex.build)],
        ['Hosting or monthly fee, 12 months', A(them), A(0)],
        ['Yearly upkeep' + (ex.care ? '' : quoted ? ' (optional, quoted for your size)' : ' (optional, ' + A(ex.upkeep) + ')'), 'In the fee', !ex.care ? 'Not picked' : quoted ? 'Quoted, not in this total' : A(ex.upkeep)]
      ].map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
        '<tr class="cost-total"><th scope="row">12-month total</th><td>' + A(ex.build + them) + '</td><td>' + A(ex.build + mine) + '</td></tr>' +
        '<tr class="cost-gap"><th scope="row">The difference</th><td colspan="2">' + (gap === 0 ? 'The same' : A(Math.abs(gap)) + (gap > 0 ? ' less' : ' more') + (fee === 250 ? ' than the example' : ' than you pay now')) + '</td></tr>';
      if (line) line.innerHTML = 'Static hosting: <b>A$0</b> a month vs ' + (fee === 250 ? 'an example <b>A$250</b> monthly fee (example only, not a quote)' : 'your entered <b>' + A(fee) + '</b>/mo fee');
      var compHead = d.getElementById('costCompHead');
      if (compHead) compHead.textContent = fee === 250 ? 'Example monthly fee' : 'Your entered monthly fee';
      var hostNote = d.getElementById('pbHostNote');
      if (hostNote) hostNote.innerHTML = '<strong>12-month static hosting: A$0/mo</strong>, on a free plan in your own account. ' + (fee === 250 ? 'Some web designers charge a monthly fee instead' : 'You entered ' + A(fee) + ' a month, or ' + A(them) + ' a year') + '. <a href="#cost" style="color:#f3c02f;font-weight:700">See 12-month comparison</a>';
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
