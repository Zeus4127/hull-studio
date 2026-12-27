/* Studio Hull — Interactive "Compare Any 2 Levels" Pay-the-Difference Matrix.
   Reads live prices directly from window.LV (levels.js): AUD, nothing added for GST. */
(function () {
  var root = document.getElementById('cmpApp');
  if (!root || !window.LV) return;

  var LV = window.LV;
  var SIZES = ['Small', 'Medium', 'Large'];
  var META = [
    { level: 1, name: 'Refresh', tag: 'Level 1', desc: 'Your current site, brought up to date.' },
    { level: 2, name: 'Remake', tag: 'Level 2', badge: 'Best pick', desc: 'A new site that brings in enquiries.' },
    { level: 3, name: 'Premium', tag: 'Level 3', desc: 'Your own photos, with live booking.' },
    { level: 4, name: 'Signature', tag: 'Level 4', desc: 'Tools nobody else in your trade has.' },
    { level: 5, name: 'Flagship', tag: 'Level 5', desc: 'The lot, from 4K film to a phone app.' }
  ];

  /* Exact verified Studio Hull deliverables from packages.html & levels.js */
  var FEATURES = [
    { tier: 1, name: 'Your current site, refreshed' },
    { tier: 1, name: 'A simple owner area' },
    { tier: 2, name: 'New design and page layout (5 pages to start)' },
    { tier: 2, name: 'Quote or booking request tool' },
    { tier: 2, name: 'Real reviews, numbers, work and people' },
    { tier: 2, name: 'Speed, easy-access, phone-ready & offline-ready tune-up' },
    { tier: 3, name: 'Own photos or film' },
    { tier: 3, name: 'More pages (up to 15 pages)' },
    { tier: 3, name: 'Live booking (replaces the Level 2 request tool)' },
    { tier: 3, name: 'You manage bookings and edit your own pages' },
    { tier: 4, name: 'A tool made only for you' },
    { tier: 4, name: '2 to 3 more working tools (e.g. finished-jobs map by suburb)' },
    { tier: 4, name: 'Video and movement through the site' },
    { tier: 4, name: 'You edit the new tools and video' },
    { tier: 5, name: 'Professional 4K shoot of your place' },
    { tier: 5, name: 'Phone app (Android app + iPhone home screen page)' },
    { tier: 5, name: '3D scan or walk-through of your place' },
    { tier: 5, name: '3D animated opening scene' }
  ];

  var state = { size: 'Small', a: 2, b: 3, filter: 'all' };

  var selA = document.getElementById('cmpA');
  var selB = document.getElementById('cmpB');
  var swapBtn = document.getElementById('cmpSwap');
  var diffBox = document.getElementById('cmpDiff');
  var cardsBox = document.getElementById('cmpCards');
  var thA = document.getElementById('cmpThA');
  var thB = document.getElementById('cmpThB');
  var tbody = document.getElementById('cmpTbody');
  var fold = document.getElementById('compare-fold');

  function fmt(n) {
    return 'A$' + Math.round(n).toLocaleString('en-AU');
  }

  function activePageSize() {
    var btn = document.querySelector('#levels .lv-z button[aria-pressed="true"]');
    var z = btn && btn.dataset.z;
    return SIZES.indexOf(z) >= 0 ? z : 'Small';
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updatePresetButtons() {
    [].forEach.call(root.querySelectorAll('.cmp-chip[data-pair]'), function (btn) {
      var parts = btn.dataset.pair.split('-');
      var on = (+parts[0] === state.a && +parts[1] === state.b);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function updateFilterButtons() {
    [].forEach.call(root.querySelectorAll('.cmp-filter button[data-f]'), function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.f === state.filter));
    });
  }

  function render() {
    var a = state.a;
    var b = state.b;
    var z = state.size;
    var mA = META[a - 1];
    var mB = META[b - 1];
    var pA = LV.b[z][a - 1];
    var pB = LV.b[z][b - 1];
    var uA = LV.u[z][a - 1];
    var uB = LV.u[z][b - 1];
    var diffP = pB - pA;
    var diffU = uB - uA;
    var hi = Math.max(a, b);
    var lo = Math.min(a, b);
    var gained = FEATURES.filter(function (f) { return f.tier > lo && f.tier <= hi; }).length;

    selA.value = String(a);
    selB.value = String(b);
    updatePresetButtons();
    updateFilterButtons();

    /* 1. Pay-the-difference summary banner */
    if (a === b) {
      diffBox.innerHTML =
        '<div class="cmp-diff-main">' +
          '<span class="cmp-diff-kicker">Same level selected</span>' +
          '<p class="cmp-diff-title">Level ' + a + ' ' + esc(mA.name) + ' (' + esc(z) + ' business)</p>' +
          '<p class="cmp-diff-note">Pick two different levels above to see the exact pay-the-difference upgrade cost and extra deliverables.</p>' +
        '</div>' +
        '<div class="cmp-stat"><small>Starting price</small><b>' + fmt(pA) + '</b><span>Nothing added for GST</span></div>' +
        '<div class="cmp-stat"><small>Optional upkeep</small><b>' + fmt(uA) + '/yr</b><span>Cancel with 30 days notice</span></div>';
    } else if (diffP > 0) {
      diffBox.innerHTML =
        '<div class="cmp-diff-main">' +
          '<span class="cmp-diff-kicker">Pay-the-difference upgrade · ' + esc(z) + ' business</span>' +
          '<p class="cmp-diff-title">Step up from Level ' + a + ' ' + esc(mA.name) + ' to Level ' + b + ' ' + esc(mB.name) + '</p>' +
          '<p class="cmp-diff-note">Start at Level ' + a + ' (' + fmt(pA) + ') now and upgrade to Level ' + b + ' later for <strong>' + fmt(diffP) + '</strong> — you only pay the difference, with nothing added for GST.</p>' +
        '</div>' +
        '<div class="cmp-stat"><small>Pay the difference</small><b>+' + fmt(diffP) + '</b><span>' + fmt(pA) + ' → ' + fmt(pB) + ' · no GST added</span></div>' +
        '<div class="cmp-stat"><small>What you unlock</small><b>+' + gained + ' upgrades</b><span>Upkeep +' + fmt(diffU) + '/yr (optional)</span></div>';
    } else {
      var absP = Math.abs(diffP);
      var absU = Math.abs(diffU);
      diffBox.innerHTML =
        '<div class="cmp-diff-main">' +
          '<span class="cmp-diff-kicker">Lower starting cost · ' + esc(z) + ' business</span>' +
          '<p class="cmp-diff-title">Start at Level ' + b + ' ' + esc(mB.name) + ' instead of Level ' + a + ' ' + esc(mA.name) + '</p>' +
          '<p class="cmp-diff-note">Save <strong>' + fmt(absP) + '</strong> up front (nothing added for GST). You can still move up to Level ' + a + ' later and only pay that ' + fmt(absP) + ' difference.</p>' +
        '</div>' +
        '<div class="cmp-stat"><small>Up-front difference</small><b>Save ' + fmt(absP) + '</b><span>' + fmt(pB) + ' vs ' + fmt(pA) + ' · no GST added</span></div>' +
        '<div class="cmp-stat"><small>Upgrade path open</small><b>' + gained + ' extras later</b><span>Upkeep ' + fmt(absU) + '/yr less (optional)</span></div>';
    }

    /* 2. Side-by-side level summary cards with 1-click Price Builder prefill */
    function cardHtml(m, price, upkeep, roleLabel, isTarget) {
      var half = fmt(price / 2);
      var url = 'price-builder.html?level=' + m.level + '&size=' + encodeURIComponent(z);
      return (
        '<article class="cmp-card' + (isTarget ? ' is-target' : '') + '">' +
          '<div class="cmp-card-top">' +
            '<span class="cmp-card-tag">' + esc(m.tag) + ' · ' + esc(z) + '</span>' +
            '<span class="cmp-card-badge">' + esc(roleLabel) + '</span>' +
          '</div>' +
          '<h3>' + esc(m.name) + '</h3>' +
          '<p class="cmp-card-price">from <b>' + fmt(price) + '</b></p>' +
          '<p class="cmp-card-meta">' + half + ' to start · ' + half + ' at launch · nothing added for GST<br>' + fmt(upkeep) + ' a year upkeep (optional)</p>' +
          '<p class="cmp-card-desc">' + esc(m.desc) + '</p>' +
          '<div class="cmp-card-cta"><a class="btn" href="' + url + '">Start with Level ' + m.level + ' in Price Builder &#8594;</a></div>' +
        '</article>'
      );
    }

    var roleA = a === b ? 'Selected level' : (a < b ? 'Starting level' : 'Higher level');
    var roleB = a === b ? 'Selected level' : (b > a ? 'Target upgrade' : 'Lower start');
    cardsBox.innerHTML =
      cardHtml(mA, pA, uA, roleA, a > b) +
      cardHtml(mB, pB, uB, roleB, b >= a);

    /* 3. Deliverables matrix */
    var colLabelA = 'Level ' + a + ' ' + mA.name;
    var colLabelB = 'Level ' + b + ' ' + mB.name;
    thA.textContent = colLabelA;
    thB.textContent = colLabelB;

    var rows = FEATURES.filter(function (f) {
      if (f.tier > hi) return false;
      if (state.filter === 'diff') return f.tier > lo && f.tier <= hi;
      return true;
    });

    if (!rows.length) {
      tbody.innerHTML = '<tr class="cmp-empty-row"><td colspan="3">Both pickers are on Level ' + a + ' — choose two different levels to compare differences.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map(function (f) {
      var inA = f.tier <= a;
      var inB = f.tier <= b;
      var isGain = inA !== inB;
      var badgeA = inA
        ? (inB ? '<span class="cmp-pill yes">&#10003; Included</span>' : '<span class="cmp-pill new">&#9733; Added in Lv ' + f.tier + '</span>')
        : '<span class="cmp-pill no">&#8212; Not in Lv ' + a + '</span>';
      var badgeB = inB
        ? (inA ? '<span class="cmp-pill yes">&#10003; Included</span>' : '<span class="cmp-pill new">&#9733; Added in Lv ' + f.tier + '</span>')
        : '<span class="cmp-pill no">&#8212; Not in Lv ' + b + '</span>';

      return (
        '<tr' + (isGain ? ' class="is-gain"' : '') + '>' +
          '<td><span class="cmp-feat-name">' + esc(f.name) + '</span><span class="cmp-feat-tier">Introduced at Level ' + f.tier + ' (' + esc(META[f.tier - 1].name) + ')</span></td>' +
          '<td data-col="' + esc(colLabelA) + '">' + badgeA + '</td>' +
          '<td data-col="' + esc(colLabelB) + '">' + badgeB + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  /* Bind controls */
  selA.addEventListener('change', function () {
    state.a = +selA.value;
    render();
  });
  selB.addEventListener('change', function () {
    state.b = +selB.value;
    render();
  });
  swapBtn.addEventListener('click', function () {
    var tmp = state.a;
    state.a = state.b;
    state.b = tmp;
    render();
  });

  [].forEach.call(root.querySelectorAll('.cmp-chip[data-pair]'), function (btn) {
    btn.addEventListener('click', function () {
      var parts = btn.dataset.pair.split('-');
      state.a = +parts[0];
      state.b = +parts[1];
      render();
    });
  });

  [].forEach.call(root.querySelectorAll('.cmp-filter button[data-f]'), function (btn) {
    btn.addEventListener('click', function () {
      state.filter = btn.dataset.f;
      render();
    });
  });

  /* Two-way sync with ALL .lv-z size buttons on packages.html */
  [].forEach.call(document.querySelectorAll('.lv-z button[data-z]'), function (btn) {
    btn.addEventListener('click', function () {
      var z = btn.dataset.z;
      if (SIZES.indexOf(z) >= 0) {
        state.size = z;
        render();
      }
    });
  });

  /* Open #compare-fold automatically when arriving via #compare or clicking anchor */
  function openCompare(scrollToIt) {
    if (fold && !fold.open) fold.open = true;
    if (scrollToIt) {
      var sec = document.getElementById('compare');
      if (sec) sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  if (location.hash === '#compare') openCompare(false);
  window.addEventListener('hashchange', function () {
    if (location.hash === '#compare') openCompare(false);
  });
  [].forEach.call(document.querySelectorAll('a[href$="#compare"]'), function (a) {
    a.addEventListener('click', function () { openCompare(true); });
  });

  /* Support optional query params ?a=2&b=4&size=Medium on packages.html#compare */
  var P = new URLSearchParams(location.search);
  var qA = P.get('a');
  var qB = P.get('b');
  var qZ = P.get('size');
  if (/^[1-5]$/.test(qA || '')) state.a = +qA;
  if (/^[1-5]$/.test(qB || '')) state.b = +qB;
  if (SIZES.indexOf(qZ) >= 0) {
    state.size = qZ;
    var matchBtn = document.querySelector('#levels .lv-z button[data-z="' + qZ + '"]');
    if (matchBtn) matchBtn.click();
  } else {
    state.size = activePageSize();
  }

  render();
})();
