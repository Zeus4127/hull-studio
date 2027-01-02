/* Studio Hull: 10-Second 3-Tap Instant Level Matcher (Packages & Price Builder)
   Reads every price from window.LV (levels.js). Exact half-payment floor+remainder.
   Preserves keyboard focus across re-renders, syncs with Clear them, and restores card highlight on Back. */
(function () {
  'use strict';
  var d = document, root = d.getElementById('mtApp'), LV = window.LV;
  if (!root || !LV) return;

  var KEY = 'sh_matcher_v1';
  var DEFAULT_STATE = { size: '2-5', need: 'enquiries', goal: 'local' };
  var SIZES = LV.z.map(function (z) { return { id: z, label: LV.zn[z] }; });
  var NEEDS = [
    { id: 'refresh', lvl: 1, label: 'Refresh my current site' },
    { id: 'enquiries', lvl: 2, label: 'A new site, to win more enquiries' },
    { id: 'bookings', lvl: 3, label: 'More pages and my own photos' },
    { id: 'tools', lvl: 4, label: 'A tool made for my business' },
    { id: 'flagship', lvl: 5, label: '4K film, 3D tour & an app (ask me)' }
  ];
  var GOALS = [
    { id: 'fast', label: 'Fast launch, lowest upfront cost', minLvl: 1 },
    { id: 'local', label: 'Beat local competitors on clarity', minLvl: 2 }
  ];
  var REASONS = [
    'Brings your current site up to date. Move up later and pay only the difference.',
    'A new design, built to load fast on phones. You choose from three designs of your own site.',
    'Adds your own photos or film, and up to 15 pages.',
    'Adds one tool made for your business, 2 to 3 simpler ones, and video.',
    'Not for sale yet. I want one real 4K shoot and 3D scan to show you first. Ask me about it.'
  ];

  var state = { size: DEFAULT_STATE.size, need: DEFAULT_STATE.need, goal: DEFAULT_STATE.goal };
  var hasSaved = false, moved = false;
  var builder = !!d.getElementById('lvSum');

  function A(n) { return 'A$' + Math.round(n).toLocaleString('en-AU'); }

  function loadState() {
    hasSaved = moved = false;
    state = { size: DEFAULT_STATE.size, need: DEFAULT_STATE.need, goal: DEFAULT_STATE.goal };
    try {
      var rawStr = localStorage.getItem(KEY);
      if (!rawStr) return;
      var raw = JSON.parse(rawStr);
      if (raw && typeof raw === 'object') {
        var valid = false;
        if (SIZES.some(function (x) { return x.id === raw.size; })) { state.size = raw.size; valid = true; }
        else if (raw.size) { state.size = ''; moved = true; } /* an old size: ask again, never guess */
        if (NEEDS.some(function (x) { return x.id === raw.need; })) { state.need = raw.need; valid = true; }
        if (GOALS.some(function (x) { return x.id === raw.goal; })) { state.goal = raw.goal; valid = true; }
        hasSaved = valid;
      }
    } catch (e) {}
  }

  function saveState() {
    hasSaved = true;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function compute() {
    var needObj = NEEDS.filter(function (x) { return x.id === state.need; })[0] || NEEDS[1];
    var goalObj = GOALS.filter(function (x) { return x.id === state.goal; })[0] || GOALS[1];
    var lvl = Math.max(needObj.lvl, goalObj.minLvl);
    var sum = LV.sum(lvl, state.size, []), h1 = sum ? Math.floor(sum.n / 2) : 0;
    var qs = 'level=' + lvl + (state.size ? '&size=' + state.size : '') + '&upkeep=no';
    return { size: state.size, level: lvl, name: LV.n[lvl - 1], sum: sum, sale: LV.sale(lvl), h1: h1, h2: sum ? sum.n - h1 : 0, qs: qs };
  }

  function clearPackageHighlight() {
    [].slice.call(d.querySelectorAll('.lvs .lv-g > .lv')).forEach(function (card) {
      card.classList.remove('is-matched');
      var pill = card.querySelector('.lv-match-pill');
      if (pill) pill.remove();
    });
  }

  function highlightPackageCard(res) {
    var cards = [].slice.call(d.querySelectorAll('.lvs .lv-g > .lv'));
    if (!cards.length) return;
    var szBtn = res.size && d.querySelector('.lvs .lv-z button[data-z="' + res.size + '"]');
    if (szBtn && szBtn.getAttribute('aria-pressed') !== 'true') szBtn.click();
    cards.forEach(function (card, i) {
      var on = (i + 1) === res.level;
      card.classList.toggle('is-matched', on);
      var pill = card.querySelector('.lv-match-pill');
      if (on && !pill) {
        pill = d.createElement('span');
        pill.className = 'lv-match-pill';
        pill.textContent = 'Matched for you';
        var head = card.querySelector('.lv-n');
        if (head) card.insertBefore(pill, head);
      } else if (!on && pill) {
        pill.remove();
      }
    });
  }

  /* Bring the matched card into the swipe rail. withPage also scrolls the page to it (Back, or "Highlight below"). */
  function revealCard(res, withPage, smooth) {
    var card = d.querySelector('.lvs .lv-g > .lv:nth-child(' + res.level + ')'), rail = card && card.parentNode;
    if (!card) return;
    var how = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto';
    if (rail.scrollWidth - rail.clientWidth > 4) {
      var left = rail.scrollLeft + card.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - card.offsetWidth) / 2;
      rail.scrollTo({ left: Math.max(0, left), behavior: how });
    }
    if (!withPage) return;
    var hd = d.querySelector('.hd'), head = hd && /sticky|fixed/.test(getComputedStyle(hd).position) ? hd.offsetHeight : 0;
    var r = card.getBoundingClientRect(), room = innerHeight - head;
    if (r.top >= head && r.bottom <= innerHeight) return;
    window.scrollBy({ top: r.top - head - Math.max(12, (room - r.height) / 2), behavior: how });
  }

  function applyToBuilder(res, openScope) {
    if (typeof window.SHApplyPick === 'function') {
      window.SHApplyPick(res.size, res.level);
    } else {
      var szBtn = d.querySelector('.in-build .lv-z button[data-z="' + res.size + '"]');
      if (szBtn) szBtn.click();
      var radio = d.querySelector('input[name="kl"][value="' + res.level + '"]');
      if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    var target = openScope ? d.getElementById('scopePreviewBtn') : d.querySelector('.in-build');
    if (openScope && target) {
      if (target.getAttribute('aria-expanded') !== 'true') target.click();
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    } else if (target) {
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function render(focusSel) {
    var r = compute();
    root.innerHTML =
      '<div class="mt-body">' +
        '<div class="mt-steps">' +
          '<div><span class="mt-q-label">01 · People in your business</span><div class="mt-opts" role="group" aria-label="Business size">' +
            SIZES.map(function (x) { return '<button type="button" data-mt-size="' + x.id + '" aria-pressed="' + (state.size === x.id) + '">' + x.label + '</button>'; }).join('') +
          '</div></div>' +
          '<div><span class="mt-q-label">02 · What you need most</span><div class="mt-opts" role="group" aria-label="What you need">' +
            NEEDS.map(function (x) { return '<button type="button" data-mt-need="' + x.id + '" aria-pressed="' + (state.need === x.id) + '">' + x.label + '</button>'; }).join('') +
          '</div></div>' +
          '<div><span class="mt-q-label">03 · Main goal</span><div class="mt-opts" role="group" aria-label="Main goal">' +
            GOALS.map(function (x) { return '<button type="button" data-mt-goal="' + x.id + '" aria-pressed="' + (state.goal === x.id) + '">' + x.label + '</button>'; }).join('') +
          '</div></div>' +
        '</div>' +
        '<aside class="mt-res" aria-live="polite">' +
          '<span class="mt-kicker">Recommended match' + (r.size ? ' · ' + LV.zn[r.size] : '') + '</span>' +
          '<h3>Level ' + r.level + ' ' + r.name + '</h3>' +
          '<p class="mt-price">' + (!r.sale ? 'Ask me' : r.sum ? A(r.sum.n) : 'Pick your size') + '</p>' +
          (r.sum ? '<p class="mt-soon"><b>' + LV.SOON + '</b> ' + LV.soon(r.level) + '. ' + LV.OFF + '</p>' : '') +
          (moved ? '<p class="mt-sub"><b>The business sizes have changed. Please pick your number of staff again.</b></p>' : '') +
          '<p class="mt-sub">' + REASONS[r.level - 1] + '</p>' +
          '<dl class="mt-split">' +
            (r.sum ? '<dt>Half to start / Half at launch</dt><dd>' + A(r.h1) + ' / ' + A(r.h2) + '</dd>' : '') +
            '<dt>Static website hosting</dt><dd>A$0 / mo</dd>' +
            '<dt>Upgrade later</dt><dd>Pay only the difference</dd>' +
          '</dl>' +
          '<div class="mt-acts">' +
            (builder
              ? '<button type="button" class="btn" data-mt-apply="1">Apply to Price Builder</button>' +
                '<button type="button" class="mt-sec-btn" data-mt-scope="1">Apply &amp; Preview A4 Scope</button>'
              : !r.sale ? '<a class="btn" href="contact.html">Ask me</a>' +
                '<button type="button" class="mt-sec-btn" data-mt-jump="1">Highlight Level ' + r.level + ' below</button>'
              : '<a class="btn" data-mt-go="1" href="price-builder.html?' + r.qs + '">Open in Price Builder &amp; A4 Scope &rarr;</a>' +
                '<button type="button" class="mt-sec-btn" data-mt-jump="1">Highlight Level ' + r.level + ' below</button>') +
          '</div>' +
          '<p class="mt-note">Australian dollars, with nothing added for GST. Saved on this device when you press Back.</p>' +
        '</aside>' +
      '</div>';

    if (focusSel) {
      var nextFocus = root.querySelector(focusSel);
      if (nextFocus) nextFocus.focus({ preventScroll: true });
    }
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button, a');
    if (!b) return;
    if (b.dataset.mtSize) {
      state.size = b.dataset.mtSize;
      moved = false;
      saveState();
      render('[data-mt-size="' + state.size + '"]');
      if (!builder) { highlightPackageCard(compute()); revealCard(compute(), false, true); }
    } else if (b.dataset.mtNeed) {
      state.need = b.dataset.mtNeed;
      saveState();
      render('[data-mt-need="' + state.need + '"]');
      if (!builder) { highlightPackageCard(compute()); revealCard(compute(), false, true); }
    } else if (b.dataset.mtGoal) {
      state.goal = b.dataset.mtGoal;
      saveState();
      render('[data-mt-goal="' + state.goal + '"]');
      if (!builder) { highlightPackageCard(compute()); revealCard(compute(), false, true); }
    } else if (b.dataset.mtApply) {
      saveState();
      applyToBuilder(compute(), false);
    } else if (b.dataset.mtScope) {
      saveState();
      applyToBuilder(compute(), true);
    } else if (b.dataset.mtGo) {
      saveState();
      var r = compute();
      try { localStorage.setItem('sh_price_builder_v1', r.qs); } catch (err) {}
    } else if (b.dataset.mtJump) {
      saveState();
      var res = compute();
      highlightPackageCard(res);
      revealCard(res, true, true);
    }
  });

  d.addEventListener('sh:reset', function () {
    hasSaved = moved = false;
    state = { size: DEFAULT_STATE.size, need: DEFAULT_STATE.need, goal: DEFAULT_STATE.goal };
    render();
    if (!builder) clearPackageHighlight();
  });

  function syncFromStorage() {
    loadState();
    render();
    if (!builder) {
      if (hasSaved) highlightPackageCard(compute());
      else clearPackageHighlight();
    }
  }

  syncFromStorage();
  /* Back to Packages: show the matched card straight away. A normal visit only lines up the rail. */
  window.addEventListener('pageshow', function (e) {
    syncFromStorage();
    if (builder || !hasSaved) return;
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var back = e.persisted || (nav && nav.type === 'back_forward'), moved = false;
    ['touchstart', 'wheel', 'keydown'].forEach(function (n) { window.addEventListener(n, function () { moved = true; }, { once: true, passive: true }); });
    revealCard(compute(), false, false);
    if (back) setTimeout(function () { if (!moved) revealCard(compute(), true, true); }, 120);
  });

  var fold = root.closest('details[data-wide-open]');
  if (fold && matchMedia('(min-width:1040px)').matches) fold.open = true;
})();
