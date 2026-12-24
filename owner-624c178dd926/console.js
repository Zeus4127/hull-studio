/* Studio Hull owner console demo: menu drawer, search, Design options, upgrade calculator. Static demo, nothing is sent. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* phone: "More" opens the side menu */
  const side = $('#side'), scrim = $('.scrim'), more = $('[data-more]');
  const closeAll = () => { side.classList.remove('open'); scrim.classList.remove('open'); more && more.setAttribute('aria-expanded', 'false'); more && more.classList.remove('on'); };
  more && more.addEventListener('click', () => { const o = !side.classList.contains('open'); side.classList.toggle('open', o); scrim.classList.toggle('open', o); more.setAttribute('aria-expanded', String(o)); more.classList.toggle('on', o); });
  scrim.addEventListener('click', closeAll);
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); hideRes(); } });
  /* any link in the menu, tab bar or search results closes what is open, even a link to this page */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.closest('#side, .tabs')) closeAll();
    if (a.closest('.sres')) { hideRes(); q.value = ''; q.blur(); }
  });

  /* search across the sample data */
  const q = $('#q'), res = $('[data-sres]'), idx = window.SH_SEARCH || [];
  const fit = () => { if (q) q.placeholder = innerWidth < 900 ? q.dataset.phShort : 'Search clients, builds, levels, prices'; };
  fit(); addEventListener('resize', fit);
  const hideRes = () => { if (res) res.hidden = true; };
  q && q.addEventListener('input', () => {
    const v = q.value.trim().toLowerCase();
    if (v.length < 2) return hideRes();
    const hits = idx.filter(r => (r.t + ' ' + r.s).toLowerCase().includes(v)).slice(0, 8);
    res.innerHTML = '<h3>Results</h3>' + (hits.length ? '<div class="list">' + hits.map(r => `<a class="li" href="${esc(r.h)}"><span class="dot"></span><div><b>${esc(r.t)}</b><span class="sm">${esc(r.s)}</span></div></a>`).join('') + '</div>' : '<p class="none">Nothing matches. Try a client name or a level.</p>');
    res.hidden = false;
  });
  document.addEventListener('click', e => { if (res && !e.target.closest('.search')) hideRes(); });
  q && q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const a = res && !res.hidden && $('a', res); if (a) a.click(); });
  q && q.addEventListener('focus', () => { if (q.value.trim().length >= 2) q.dispatchEvent(new Event('input')); });

  /* details panel: visit, notes, client and "needs you", from the sample data only */
  const pnl = $('[data-panel-dlg]'), sites = window.SH_SITES || [];
  const href = (page, n) => page + '.html?who=' + encodeURIComponent(n);
  const rows = list => '<dl class="pn-dl">' + list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>';
  const check = v => v == null ? 'Not done yet' : `${v} out of 100. ${v >= 80 ? 'Passed (80 passes)' : `80 passes, ${80 - v} points short`}`;
  const base = s => [['Business', `${s.kind}, ${s.size}`], ['Level', `Level ${s.lvl}: ${s.lvm}`], ['Stage', `${s.stage}, step ${s.step} of 5`], ['Quick check', s.fl == null ? 'Not done yet' : ((s.fl >= 80 ? 'Passed' : 'Failed') + ', ' + s.fd)], ['Quality check', check(s.sc)]];
  const money = s => [['Build', `${s.build} (draft price)`], ['Upkeep', `${s.up} a year (draft price)${s.due ? ', due ' + s.due : ''}`]];
  const pick = (key, label, list) => `<div class="pn-pick" role="group" aria-label="${label}"><span>${label}</span><div>` + list.map(v => `<button class="bt" type="button" data-pick="${key}" aria-pressed="false">${v}</button>`).join('') + '</div></div>';
  const PANELS = {
    visit: s => ['Visit: ' + s.n,
      `<p>Show the Level ${s.lvl} preview in person. Pick a day and a time.</p>` +
      pick('day', 'Day', ['Wed 16 Dec', 'Thu 17 Dec', 'Fri 18 Dec']) + pick('time', 'Time', ['9:30 am', '11:00 am', '2:00 pm']) +
      `<div class="opt-foot"><button class="bt pr" type="button" data-visit-go>Demo: confirm visit</button><a class="bt" href="${href('builds', s.n)}">Open the build</a></div><p class="pn-done" data-panel-msg role="status"></p>` +
      rows([...money(s), ['After the preview', 'Put the site live, 22 Dec']])],
    notes: s => ['Notes: ' + s.n,
      `<p><b>Needs fixes.</b> Quality check ${s.sc}, 80 passes.</p><p class="pn-tag">Sample checker notes, made up for this demo</p>` +
      '<ol class="pn-notes">' + ['The menu button on a phone is too small to tap easily.', 'Opening hours on the home page and the contact page do not match.', 'Two photos look soft on a laptop screen. Use sharper copies.', 'The order button does not say what happens next.'].map(t => `<li>${t}</li>`).join('') + '</ol>' +
      `<div class="opt-foot"><a class="bt pr" href="${href('builds', s.n)}">Open the build</a></div>`],
    client: s => ['Client: ' + s.n,
      rows([...base(s), ...money(s), ['Next', s.nxt]]) +
      `<div class="opt-foot"><a class="bt pr" href="${href('clients', s.n)}">Show in the client list</a><a class="bt" href="${href('builds', s.n)}">Open the build</a></div>`],
    needs: () => ['Needs you today',
      '<ul class="pn-list">' + [['Sample cafe A', 'Show the preview in person', 'visit', 'Book the visit'], ['Sample bakery B', 'Quality check 76, 80 needed', 'notes', 'See the notes'], ['Sample winery C', 'Yearly upkeep due 20 Dec', 'client', 'Open the client'], ['Sample B&B F', 'Upgrade check-in, Level 1 to 2', '', 'See the prices']]
        .map(([n, why, kind, btn]) => `<li><span><b>${esc(n)}</b>${esc(why)}</span>` + (kind ? `<button class="bt" type="button" data-panel="${kind}" data-who="${esc(n)}">${btn}</button>` : `<a class="bt" href="prices.html?size=Medium&amp;from=1&amp;to=2">${btn}</a>`) + '</li>').join('') + '</ul>'],
  };
  const openPanel = (kind, who) => {
    const s = sites.find(x => x.n === who);
    if (!pnl || !PANELS[kind] || (kind !== 'needs' && !s)) return false;
    const [title, body] = PANELS[kind](s);
    $('[data-panel-title]', pnl).textContent = title; $('[data-panel-body]', pnl).innerHTML = body;
    closeAll(); hideRes();
    if (!pnl.open) pnl.showModal();
    pnl.scrollTop = 0;
    return true;
  };
  document.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const o = e.target.closest('[data-panel]');
    if (o) { if (openPanel(o.dataset.panel, o.dataset.who)) e.preventDefault(); return; }
    if (!pnl || !pnl.open) return;
    const p = e.target.closest('[data-pick]');
    if (p) { $$(`[data-pick="${p.dataset.pick}"]`, pnl).forEach(x => x.setAttribute('aria-pressed', String(x === p))); $('[data-panel-msg]', pnl).textContent = ''; return; }
    if (e.target.closest('[data-visit-go]')) {
      const day = $('[data-pick=day][aria-pressed=true]', pnl), time = $('[data-pick=time][aria-pressed=true]', pnl), m = $('[data-panel-msg]', pnl);
      m.textContent = day && time ? `Demo: visit noted, nothing sent. ${day.textContent} at ${time.textContent}.` : 'Pick a day and a time first.';
      m.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.target === pnl || e.target.closest('[data-panel-close]') || e.target.closest('[data-panel-dlg] a[href]')) pnl.close();
  });
  addEventListener('popstate', () => { if (pnl && pnl.open) pnl.close(); });

  /* Design options */
  const dlg = $('[data-design-options]'), msg = $('[data-opt-msg]');
  const mark = () => $$('[data-opt]').forEach(row => { const k = row.dataset.opt, cur = root.dataset[k] || ''; $$('button', row).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === cur))); });
  $$('[data-opt-open]').forEach(b => b.addEventListener('click', () => { closeAll(); mark(); msg.textContent = ''; dlg.showModal(); }));
  $('[data-opt-close]').addEventListener('click', () => dlg.close());
  $$('[data-opt] button').forEach(b => b.addEventListener('click', () => { const k = b.closest('[data-opt]').dataset.opt; if (b.dataset.v) root.dataset[k] = b.dataset.v; else delete root.dataset[k]; mark(); msg.textContent = ''; }));
  $('[data-opt-save]').addEventListener('click', () => { try { localStorage.setItem('sh-look', JSON.stringify({ corner: root.dataset.corner || '', side: root.dataset.side || '' })); } catch (e) {} msg.textContent = 'Saved on this device.'; });
  $('[data-opt-reset]').addEventListener('click', () => { delete root.dataset.corner; delete root.dataset.side; try { localStorage.removeItem('sh-look'); } catch (e) {} mark(); msg.textContent = 'Back to the original look.'; });

  /* upgrade calculator (draft prices from the page data) */
  const initCalc = () => {
  const P = window.SH_PRICES, out = $('[data-calc-out]');
  if (P && out) {
    const aud = n => '$' + n.toLocaleString('en-AU');
    const run = () => {
      const s = $('[data-calc=size]').value, f = +$('[data-calc=from]').value, t = +$('[data-calc=to]').value;
      $$('td.mine').forEach(td => td.classList.remove('mine'));
      /* r12: the laptop grid and the phone tables both carry the keys, so mark every match */
      if (t > f) [`b-${s}-${f}`, `b-${s}-${t}`, `u-${s}-${t}`].forEach(k => $$(`td[data-k="${k}"]`).forEach(td => td.classList.add('mine')));
      /* r11: the "open upgrade task" line shows only while the calculator is on that task */
      const task = $('[data-calc-task]');
      if (task) task.classList.toggle('off', !(task.dataset.size === s && +task.dataset.from === f && +task.dataset.to === t));
      if (t <= f) { out.innerHTML = '<b>Pick a higher level</b><span>An upgrade moves up. Choose a "Move to" level above the one they are on now.</span>'; return; }
      const paid = P.build[s][f - 1], next = P.build[s][t - 1];
      out.innerHTML = `<b>${aud(next - paid)}</b><span>${aud(next)} Level ${t} build minus the ${aud(paid)} already paid. Upkeep moves to ${aud(P.upkeep[s][t - 1])} a year.</span>`;
    };
    /* r10: a link can open the calculator preset, e.g. prices.html?size=Medium&from=1&to=2 */
    const qs = new URLSearchParams(location.search);
    ['size', 'from', 'to'].forEach(k => {
      const v = qs.get(k), sel = $(`[data-calc=${k}]`);
      if (v && sel && [...sel.options].some(o => o.value === v)) sel.value = v;
    });
    $$('[data-calc]').forEach(x => x.addEventListener('change', run)); run();
  }
  };
  /* phone: "More for today" shows one whole card at a time */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mt]');
    if (!b) return;
    $$('[data-mt]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.ai-cols.t4 > .card').forEach((c, i) => c.classList.toggle('mt-on', i === +b.dataset.mt));
  });
  /* phone: the client list starts with the rows that need you; "Show all" opens the rest */
  const showAll = (box, open) => { const b = $('[data-showall]', box); if (!b) return; box.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Show fewer' : `Show all ${$$('tbody tr', box).length} clients`; };
  document.addEventListener('click', e => { const b = e.target.closest('[data-showall]'); if (b) { const box = b.closest('.clist'); showAll(box, !box.classList.contains('open')); } });
  /* a link can point at one thing: ?who=names, ?level=3 or ?show=upkeep marks it and scrolls to it */
  const initPick = () => {
    $$('.picked').forEach(x => x.classList.remove('picked'));
    const qs = new URLSearchParams(location.search);
    const who = (qs.get('who') || '').split('|').filter(Boolean), lvl = qs.get('level');
    const clean = t => t.replace(/\u00a0/g, ' ').trim();
    let hits = $$('#view table.tb tbody tr').filter(tr => who.includes(clean($('b', tr).textContent)));
    if (/^[1-5]$/.test(lvl || '')) hits = $$('#view td[data-k]').filter(td => td.dataset.k.endsWith('-' + lvl));
    if (qs.get('show') === 'upkeep') hits = [$$('#view table.pg tbody')[1], $$('#view table.pgp')[1]].filter(Boolean);
    if (!hits.length) return;
    hits.forEach(x => x.classList.add('picked'));
    /* phone: a picked row may be inside the collapsed client list, so open it first */
    const hid = hits.find(x => x.closest('.clist') && !x.getClientRects().length);
    if (hid) showAll(hid.closest('.clist'), true);
    const first = hits.find(x => x.getClientRects().length);
    if (first) setTimeout(() => first.scrollIntoView({ block: 'center' }), 60);
  };
  const init = () => { initCalc(); initPick(); };
  init(); window.shInit = init;

  /* r12: the phone stage board opens at step 1 (every needs-you step is marked), so no scroll jump */
})();
