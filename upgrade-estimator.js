/* Studio Hull — Interactive "Paste Your Website URL -> Upgrade Tier & Backend Estimator"
   + List of what each choice includes.
   Reads locked AUD prices from window.LV (levels.js): nothing added for GST, pay-the-difference upgrades.
   Zero fake guarantees, zero invented client stats, zero third-party/banned demo names. */
(function () {
  'use strict';

  var root = document.getElementById('ueRoot');
  if (!root) return;

  var LV = window.LV || {
    b: {
      Small: [500, 1200, 2600, 5000, 9800],
      Medium: [700, 1700, 3700, 7200, 14000],
      Large: [1100, 2700, 5900, 11500, 22300]
    },
    u: {
      Small: [200, 300, 500, 700, 1000],
      Medium: [280, 420, 700, 980, 1400],
      Large: [440, 680, 1120, 1560, 2240]
    },
    n: ['Refresh', 'Remake', 'Premium', 'Signature', 'Flagship']
  };

  var SIZES = ['Small', 'Medium', 'Large'];
  var TIERS = [
    {
      id: 'brochure',
      tag: 'Level 2',
      title: 'Simple site',
      level: 2,
      staffDefault: false,
      summary: 'A fast site for phones, with a quote form and A$0 a month hosting.'
    },
    {
      id: 'leadgen',
      tag: 'Level 4',
      title: 'Site that takes bookings',
      level: 4,
      staffDefault: false,
      summary: 'A page for each service, live booking, a tool made for you and the Action Inbox.'
    },
    {
      id: 'enterprise',
      tag: 'Level 5 + staff',
      title: 'Flagship plus staff back end',
      level: 5,
      staffDefault: true,
      summary: 'The lot, with a phone app and a private area for your team.'
    }
  ];

  var BLOCKS_PUBLIC = [
    { name: 'Clear first screen', desc: 'What you do, where you work and how to get a quote.', minLevel: 1 },
    { name: 'Services and quote form', desc: 'What you offer, with a form checked on phones.', minLevel: 2 },
    { name: 'More pages', desc: 'A page for each service, up to 15.', minLevel: 3 },
    { name: 'A tool made for you', desc: 'Such as a price estimator or a finished-jobs map.', minLevel: 4 },
    { name: '4K photos and phone app', desc: 'An Android app, and the home screen page for iPhone.', minLevel: 5 }
  ];

  var BLOCKS_BACKBONE = [
    { name: 'Simple owner area', desc: 'One private place to look after your site.', minLevel: 1 },
    { name: 'Works with no signal', desc: 'Pages already opened keep working offline.', minLevel: 2 },
    { name: 'Action Inbox', desc: 'See quotes and bookings, then reply and book.', minLevel: 3 },
    { name: 'Your own tools', desc: 'You edit the new tools and video yourself.', minLevel: 4 },
    { name: 'Staff back end', desc: 'A private area for your team. An extra on any level.', minLevel: 5, needsStaff: true }
  ];

  var mode = root.getAttribute('data-ue-mode') || 'full';
  var LS_KEY = 'sh_url_estimator_v1';

  var state = {
    url: '',
    size: 'Small',
    tier: 'leadgen',
    staff: false,
    exclusive: false,
    upkeep: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cleanDomain(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    s = s.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').replace(/\s+/g, '');
    return s.slice(0, 80);
  }

  function fmt(n) {
    return 'A$' + Math.round(n).toLocaleString('en-AU');
  }

  function currentTierObj() {
    for (var i = 0; i < TIERS.length; i++) {
      if (TIERS[i].id === state.tier) return TIERS[i];
    }
    return TIERS[1];
  }

  function calc() {
    var t = currentTierObj();
    var z = SIZES.indexOf(state.size) >= 0 ? state.size : 'Small';
    var base = LV.b[z][t.level - 1];
    var upkeepCost = LV.u[z][t.level - 1];
    var extras = 0;
    if (state.staff) extras += 5000;
    if (state.exclusive) extras += 1500;
    var total = base + extras;
    return {
      tier: t,
      size: z,
      level: t.level,
      levelName: LV.n[t.level - 1],
      base: base,
      extras: extras,
      total: total,
      half: total / 2,
      upkeep: upkeepCost
    };
  }

  function persist() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function hydrate() {
    try {
      var saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (saved && typeof saved === 'object') {
        if (typeof saved.url === 'string') state.url = saved.url;
        if (SIZES.indexOf(saved.size) >= 0) state.size = saved.size;
        if (TIERS.some(function (x) { return x.id === saved.tier; })) state.tier = saved.tier;
        if (typeof saved.staff === 'boolean') state.staff = saved.staff;
        if (typeof saved.exclusive === 'boolean') state.exclusive = saved.exclusive;
        if (typeof saved.upkeep === 'boolean') state.upkeep = saved.upkeep;
      }
    } catch (e) {}

    var P = new URLSearchParams(location.search);
    var qUrl = P.get('Website') || P.get('url') || '';
    if (qUrl) state.url = qUrl;
    var qSize = P.get('size');
    if (SIZES.indexOf(qSize) >= 0) state.size = qSize;
    var qLvl = P.get('level');
    if (/^[1-5]$/.test(qLvl || '')) {
      var n = +qLvl;
      state.tier = n <= 2 ? 'brochure' : n <= 4 ? 'leadgen' : 'enterprise';
    }
    var qMore = (P.get('more') || '').split('.');
    if (qMore.indexOf('staff') >= 0) state.staff = true;
    if (qMore.indexOf('exclusive') >= 0) state.exclusive = true;
    if (P.get('upkeep') === 'yes') state.upkeep = true;
  }

  function buildQuery(c) {
    var p = ['level=' + c.level, 'size=' + encodeURIComponent(c.size)];
    var more = [];
    if (state.staff) more.push('staff');
    if (state.exclusive) more.push('exclusive');
    if (more.length) p.push('more=' + more.join('.'));
    p.push('upkeep=' + (state.upkeep ? 'yes' : 'no'));
    var dom = cleanDomain(state.url);
    if (dom) p.push('Website=' + encodeURIComponent(dom));
    return p.join('&');
  }

  function renderBlocksHtml(c) {
    function itemHtml(b) {
      var included = b.needsStaff ? state.staff : (c.level >= b.minLevel);
      return (
        '<li class="ue-block-item ' + (included ? 'is-on' : 'is-opt') + '">' +
          '<div><b>' + esc(b.name) + '</b><small>' + esc(b.desc) + '</small></div>' +
          '<span class="ue-btag ' + (included ? 'inc' : 'upg') + '">' + (included ? 'Included' : b.needsStaff ? 'Extra' : 'Level ' + b.minLevel) + '</span>' +
        '</li>'
      );
    }
    return (
      '<details class="ue-fold" id="ueBlocks">' +
        '<summary class="ue-fold-sum">' +
          '<div><strong>What each choice includes</strong>' +
          '<span>Change the choice above and this list changes with it.</span></div>' +
          '<span class="ue-fold-pill">See the list</span>' +
        '</summary>' +
        '<div class="ue-blocks-cols">' +
          '<div class="ue-blocks-col"><h3>What customers see</h3><ul class="ue-block-list">' + BLOCKS_PUBLIC.map(itemHtml).join('') + '</ul></div>' +
          '<div class="ue-blocks-col"><h3>What you and your team see</h3><ul class="ue-block-list">' + BLOCKS_BACKBONE.map(itemHtml).join('') + '</ul></div>' +
        '</div>' +
      '</details>'
    );
  }

  function syncPriceBuilderControls(c) {
    if (mode !== 'compact') return;
    var sizeBtn = document.querySelector('.in-build .lv-z button[data-z="' + c.size + '"]');
    if (sizeBtn && sizeBtn.getAttribute('aria-pressed') !== 'true') sizeBtn.click();
    var radio = document.querySelector('input[name="kl"][value="' + c.level + '"]');
    if (radio && !radio.checked) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    var staffCb = document.querySelector('.k-more input[data-x="staff"]');
    if (staffCb && staffCb.checked !== state.staff) {
      staffCb.checked = state.staff;
      staffCb.dispatchEvent(new Event('change', { bubbles: true }));
    }
    shareSite();
  }

  /* levels.js adds this address to the Start a project link, whatever is picked afterwards */
  function shareSite() {
    window.SHSite = cleanDomain(state.url);
    if (window.SHStart) window.SHStart();
  }

  function injectPrintButtonInPriceBuilder() {
    if (document.getElementById('scopePrint')) return;
    var brk = document.querySelector('.k-breakdown');
    if (!brk || brk.querySelector('.ue-print-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ue-print-btn';
    btn.textContent = 'Print 1-Page Scope Summary (A4 PDF)';
    btn.addEventListener('click', function () { window.print(); });
    var cmpLink = brk.querySelector('.lv-cmp-aside');
    if (cmpLink) brk.insertBefore(btn, cmpLink.nextSibling);
    else brk.appendChild(btn);
  }

  function renderFull() {
    var c = calc();
    var dom = cleanDomain(state.url);
    var qs = buildQuery(c);
    var z = c.size;

    var hTag = document.body.classList.contains('p-check') ? 'h1' : 'h2';
    root.innerHTML =
      '<div class="ue-card">' +
        '<div class="ue-head">' +
          '<div>' +
            '<span class="ue-kicker">Already have a website?</span>' +
            '<' + hTag + '>Type your website address and <em>estimate your upgrade.</em></' + hTag + '>' +
            '<p>Move your current website up to any level, from a quick refresh to a staff back end.</p>' +
          '</div>' +
        '</div>' +
        '<div class="ue-grid">' +
          '<div class="ue-controls">' +
            '<div class="ue-step">' +
              '<label class="ue-lab" for="ueUrl">1. Your current website address</label>' +
              '<div class="ue-url-row">' +
                '<input id="ueUrl" class="ue-url-in" type="text" inputmode="url" autocomplete="url" value="' + esc(state.url) + '" placeholder="e.g. yourbusiness.com.au">' +
              '</div>' +
              '<p class="ue-url-note">Kept in this browser. It goes into your brief, and to Google only if you run the check below.</p>' +
            '</div>' +
            '<div class="ue-step">' +
              '<span class="ue-lab">2. Business size</span>' +
              '<div class="ue-sizes" role="group" aria-label="Business size">' +
                SIZES.map(function (sz) {
                  return '<button type="button" data-ue-size="' + sz + '" aria-pressed="' + (sz === z ? 'true' : 'false') + '">' + sz + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="ue-step">' +
              '<span class="ue-lab">3. Choose where to move up to</span>' +
              '<div class="ue-tiers" role="group" aria-label="Upgrade tier">' +
                TIERS.map(function (t) {
                  var p = LV.b[z][t.level - 1] + (t.staffDefault ? 5000 : 0);
                  var on = t.id === state.tier;
                  return (
                    '<button type="button" class="ue-tier" data-ue-tier="' + t.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                      '<span class="ue-tier-tag">' + esc(t.tag) + '</span>' +
                      '<b>' + esc(t.title) + '</b>' +
                      '<small>' + esc(t.summary) + '</small>' +
                      '<span class="ue-tier-price">from ' + fmt(p) + '</span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="ue-step">' +
              '<span class="ue-lab">4. Extras, only if you want them</span>' +
              '<div class="ue-extras">' +
                '<label class="ue-extra"><input type="checkbox" data-ue-opt="staff"' + (state.staff ? ' checked' : '') + '><span><strong>Staff Back End</strong><em>+ A$5,000 (private team area)</em></span></label>' +
                '<label class="ue-extra"><input type="checkbox" data-ue-opt="exclusive"' + (state.exclusive ? ' checked' : '') + '><span><strong>Design exclusive to your trade</strong><em>+ A$1,500</em></span></label>' +
                '<label class="ue-extra"><input type="checkbox" data-ue-opt="upkeep"' + (state.upkeep ? ' checked' : '') + '><span><strong>Optional Yearly Upkeep</strong><em>from ' + fmt(c.upkeep) + '/yr (30-day cancel)</em></span></label>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<aside class="ue-summary" aria-live="polite">' +
            (dom ? '<span class="ue-sum-domain">Estimate for ' + esc(dom) + '</span>' : '<span class="ue-sum-domain">Your starting price</span>') +
            '<span class="ue-sum-label">' + esc(z) + ' business &middot; ' + esc(c.tier.title) + ' (Level ' + c.level + ' ' + esc(c.levelName) + ')</span>' +
            '<div class="ue-sum-price">From ' + fmt(c.total) + '</div>' +
            '<p class="ue-sum-gst">Australian dollars &middot; nothing added for GST</p>' +
            '<dl class="ue-sum-dl">' +
              '<dt>Half to start</dt><dd>' + fmt(c.half) + '</dd>' +
              '<dt>Half at launch</dt><dd>' + fmt(c.half) + '</dd>' +
              '<dt>Website hosting</dt><dd>A$0 / month</dd>' +
              '<dt>Optional yearly upkeep</dt><dd>' + (state.upkeep ? 'from ' + fmt(c.upkeep) + '/yr' : 'Not included') + '</dd>' +
              '<dt>Upgrade credit</dt><dd>Pay only the difference</dd>' +
            '</dl>' +
            '<div class="ue-ownership"><b>No monthly hosting fee:</b> the website files sit on a free plan in your own account. You own your site, words, photos and web address.</div>' +
            '<div class="ue-acts">' +
              '<a class="btn" href="start.html?' + qs + '">Start the ten-minute brief &rarr;</a>' +
              '<a class="ue-btn-sec" href="price-builder.html?' + qs + '">See all five levels &rarr;</a>' +
              '<button type="button" class="ue-btn-sec" data-ue-print="1">Print this estimate</button>' +
            '</div>' +
            '<p class="ue-honest">This is a starting price, not a quote. Your price is fixed in writing before work starts.</p>' +
          '</aside>' +
        '</div>' +
        renderBlocksHtml(c) +
      '</div>';

    var kNowUrl = document.querySelector('#kNow input[name="url"]');
    if (kNowUrl && dom && !kNowUrl.value) kNowUrl.value = dom;
    var quoteUrl = document.querySelector('#quote input[name="Website"]');
    if (quoteUrl && dom && !quoteUrl.value) quoteUrl.value = dom;
  }

  function renderCompact() {
    var c = calc();
    var z = c.size;
    root.innerHTML =
      '<div class="ue-compact">' +
        '<div class="ue-compact-top">' +
          '<div>' +
            '<h3>Type your website address and pick an upgrade</h3>' +
            '<p>Fills in the price builder above for you. Starting prices, nothing added for GST.</p>' +
          '</div>' +
        '</div>' +
        '<div class="ue-compact-row">' +
          '<div class="ue-step">' +
            '<label class="ue-lab" for="ueUrl">Your website address (optional)</label>' +
            '<input id="ueUrl" class="ue-url-in" style="width:100%;box-sizing:border-box" type="text" inputmode="url" autocomplete="url" value="' + esc(state.url) + '" placeholder="yourbusiness.com.au">' +
            '<p class="ue-url-note">Carries into your saved project brief on this device.</p>' +
          '</div>' +
          TIERS.map(function (t) {
            var p = LV.b[z][t.level - 1] + (t.staffDefault ? 5000 : 0);
            var on = t.id === state.tier;
            return (
              '<button type="button" class="ue-tier" data-ue-tier="' + t.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                '<span class="ue-tier-tag">' + esc(t.tag) + '</span>' +
                '<b>' + esc(t.title) + '</b>' +
                '<small>' + esc(t.summary) + '</small>' +
                '<span class="ue-tier-price">from ' + fmt(p) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>' +
        renderBlocksHtml(c) +
      '</div>';

    injectPrintButtonInPriceBuilder();
  }

  function render() {
    if (mode === 'compact') renderCompact();
    else renderFull();
  }

  root.addEventListener('click', function (ev) {
    var szBtn = ev.target.closest && ev.target.closest('[data-ue-size]');
    if (szBtn) {
      state.size = szBtn.getAttribute('data-ue-size');
      persist();
      render();
      syncPriceBuilderControls(calc());
      return;
    }
    var tierBtn = ev.target.closest && ev.target.closest('[data-ue-tier]');
    if (tierBtn) {
      var id = tierBtn.getAttribute('data-ue-tier');
      state.tier = id;
      var tObj = currentTierObj();
      state.staff = !!tObj.staffDefault;
      persist();
      render();
      syncPriceBuilderControls(calc());
      return;
    }
    if (ev.target.closest && ev.target.closest('[data-ue-print]')) {
      window.print();
    }
  });

  root.addEventListener('change', function (ev) {
    var opt = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-ue-opt');
    if (opt) {
      state[opt] = !!ev.target.checked;
      persist();
      render();
      syncPriceBuilderControls(calc());
    }
  });

  root.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'ueUrl') {
      state.url = ev.target.value;
      persist();
      var dom = cleanDomain(state.url);
      if (mode === 'full') {
        var badge = root.querySelector('.ue-sum-domain');
        if (badge) badge.textContent = dom ? 'Estimate for ' + dom : 'Your starting price';
        var qs = buildQuery(calc());
        var briefLink = root.querySelector('.ue-acts a[href^="start.html"]');
        if (briefLink) briefLink.setAttribute('href', 'start.html?' + qs);
        var pbLink = root.querySelector('.ue-acts a[href^="price-builder.html"]');
        if (pbLink) pbLink.setAttribute('href', 'price-builder.html?' + qs);
        var kNowUrl = document.querySelector('#kNow input[name="url"]');
        if (kNowUrl) kNowUrl.value = dom;
        var quoteUrl = document.querySelector('#quote input[name="Website"]');
        if (quoteUrl) quoteUrl.value = dom;
      } else {
        syncPriceBuilderControls(calc());
      }
    }
  });

  /* Two-way sync when user clicks existing Price Builder size/level controls */
  if (mode === 'compact') {
    document.addEventListener('click', function (ev) {
      var zb = ev.target.closest && ev.target.closest('.in-build .lv-z button[data-z]');
      if (zb) {
        var z = zb.getAttribute('data-z');
        if (SIZES.indexOf(z) >= 0 && z !== state.size) {
          state.size = z;
          persist();
          renderCompact();
        }
      }
    });
    document.addEventListener('change', function (ev) {
      if (ev.target && ev.target.name === 'kl') {
        var lvl = +ev.target.value;
        state.tier = lvl <= 2 ? 'brochure' : lvl <= 4 ? 'leadgen' : 'enterprise';
        persist();
        renderCompact();
      }
    });
  }

  hydrate();
  if (mode === 'compact') shareSite();
  render();
})();
