/* Owner console: compare range, saved views, filters, sorting, the details panel and level prices in the quote builder. Sample data, nothing is sent. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const aud = n => '$' + n.toLocaleString('en-AU');
  /* Today: change over 7, 30 or 90 days */
  const range = r => {
    $$('[data-r]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.r === r)));
    $$('[data-c]').forEach(c => { const v = JSON.parse(c.dataset.c)[r]; c.textContent = v === 'same' ? 'No change' : v; c.classList.toggle('flat', v === 'same'); });
    $('[data-rt]').textContent = `compared with ${r} days ago`;
  };
  if ($('[data-r]')) { $$('[data-r]').forEach(b => b.addEventListener('click', () => range(b.dataset.r))); range('30'); }
  /* Prices: each level button shows its price for the size picked. On a phone the long add-on list starts closed. */
  if ($('[data-lp]') && window.SH_PRICES) {
    const show = z => $$('[data-lp]').forEach(x => { x.textContent = aud(SH_PRICES.build[z][x.dataset.lp - 1]); });
    show('Small'); $$('[data-qsize]').forEach(b => b.addEventListener('click', () => show(b.dataset.qsize)));
    if (matchMedia('(max-width:989px)').matches) $$('.ad').forEach(d => { d.open = !d.previousElementSibling; });
  }
  /* Clients */
  const D = window.SH_CL, dt = $('[data-dt]');
  if (!D || !dt) return;
  const body = $('.ct tbody'), all = $$('tr', body), st = { v: 'all', q: '', lvl: '', size: '', s: 'need', dir: 1 };
  const test = { all: () => 1, need: r => r.dataset.need === '1', going: r => r.dataset.live === '0', live: r => r.dataset.live === '1', due: r => r.dataset.due === '1' };
  const num = k => k !== 'name';
  const draw = () => {
    let on = all.filter(r => test[st.v](r) && (!st.lvl || r.dataset.lvl === st.lvl) && (!st.size || r.dataset.size === st.size) && (!st.q || r.textContent.toLowerCase().includes(st.q)));
    on.sort((a, b) => st.dir * (st.s === 'need' ? b.dataset.need - a.dataset.need || a.dataset.i - b.dataset.i : num(st.s) ? a.dataset[st.s] - b.dataset[st.s] : a.dataset.name.localeCompare(b.dataset.name)));
    all.forEach(r => r.remove()); on.forEach(r => body.append(r));
    $('[data-count]').textContent = `${on.length} client${on.length === 1 ? '' : 's'}`;
    $('[data-tb]').textContent = aud(on.reduce((t, r) => t + +r.dataset.build, 0)); $('[data-tu]').textContent = aud(on.reduce((t, r) => t + +r.dataset.up, 0));
    $('[data-none]').hidden = !!on.length; $('.ct').hidden = !on.length;
    $$('[data-v]', $('.vw')).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === st.v)));
    $$('[data-s]').forEach(b => { const o = b.dataset.s === st.s; b.closest('th').setAttribute('aria-sort', o ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'); });
    $('[data-sort]').value = st.s;
    const n = !!st.lvl + !!st.size + (st.s !== 'need'); $('[data-fn]').hidden = !n; $('[data-fn]').textContent = n;
    return on;
  };
  const wide = matchMedia('(min-width:1425px)');
  const open = (i, user) => {
    const c = D[i]; if (!c) return;
    all.forEach(r => r.classList.toggle('on', r.dataset.i === String(i)));
    const chk = v => v == null ? '<span class="mut">Not done yet</span>' : v >= 80 ? '<span class="st live">Pass</span>' : '<span class="st need">Fail</span>';
    dt.innerHTML = `<div class="dt-h"><span class="av2 lg">${esc(c.ini)}</span><div><h2>${esc(c.n)}</h2><p>${esc(c.kind)}, ${c.size}</p></div><button class="ib dt-x" type="button" data-x aria-label="Close details">${SH_IC.x}</button></div>` +
      (c.why ? `<p class="dt-n">${SH_IC.alert}<span><b>Needs you: ${esc(c.why.toLowerCase())}</b>${esc(c.nxt)}</span></p>` : '') +
      `<div class="dt-a">${c.panel ? `<button class="btn pr" type="button" data-panel="${c.panel[0]}" data-who="${esc(c.n)}">${c.panel[1]}</button>` : c.n === 'Sample B&B F' ? '<a class="btn pr" href="prices.html?size=Medium&amp;from=1&amp;to=2">See the prices</a>' : ''}<a class="btn" href="builds.html?who=${encodeURIComponent(c.n)}">Open the build</a></div>` +
      `<h3>Progress <span class="st ${c.s[0]}">${c.s[1]}</span></h3><ol class="dt-s">${SH_STAGES.map((s, k) => `<li class="${k < c.st ? 'done' : k === c.st ? 'now ' + c.s[0] : ''}">${s}</li>`).join('')}</ol>` +
      `<h3>Checks</h3><dl class="dl"><div><dt>Quick check</dt><dd>${c.fl == null ? chk(null) : chk(c.fl) + ` <small>${esc(c.fd)}</small>`}</dd></div><div><dt>Quality check, 80 passes</dt><dd>${c.sc == null ? chk(null) : `<b>${c.sc}</b> ${chk(c.sc)}`}</dd></div></dl>` +
      `<h3>Money <small>draft prices</small></h3><dl class="dl"><div><dt>Level ${c.lvl}: ${esc(c.lvm)}</dt><dd><b>${c.build}</b></dd></div><div><dt>Upkeep a year${c.due ? ', due ' + c.due : ''}</dt><dd><b>${c.up}</b></dd></div>${c.upg ? `<div><dt>Move up to Level ${c.lvl + 1}</dt><dd><b>+${c.upg}</b></dd></div>` : ''}</dl>` +
      `<h3>Next step</h3><p class="tx">${esc(c.nxt)}</p>`;
    dt.classList.add('has');
    if (user && !wide.matches) { document.documentElement.classList.add('dt-open'); $('[data-x]', dt).focus({ preventScroll: true }); }
  };
  const shut = () => { document.documentElement.classList.remove('dt-open'); const r = $('.ct tr.on .nm'); r && r.focus({ preventScroll: true }); };
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { open(o.dataset.open, 1); if (wide.matches && o.classList.contains('cp')) $('.ld').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (e.target.closest('[data-x]')) return shut();
    const fb = e.target.closest('[data-fb]'); if (fb) { fb.setAttribute('aria-expanded', String($('.flx').classList.toggle('open'))); return; }
    const tr = e.target.closest('.ct tbody tr'); if (tr) return open(tr.dataset.i, 1);
    const v = e.target.closest('.vw [data-v]'); if (v) { st.v = v.dataset.v; return draw(); }
    const s = e.target.closest('[data-s]'); if (s) { st.dir = st.s === s.dataset.s ? -st.dir : 1; st.s = s.dataset.s; return draw(); }
    if (e.target.closest('[data-clear]')) { Object.assign(st, { v: 'all', q: '', lvl: '', size: '' }); $('[data-find]').value = ''; $$('[data-f]').forEach(x => x.value = ''); return draw(); }
    if (e.target.closest('[data-csv]')) {
      const rows = [['Client', 'Type', 'Size', 'Level', 'Stage', 'Next step', 'Build (draft)', 'Upkeep a year (draft)']].concat($$('tr', body).map(r => { const c = D[r.dataset.i]; return [c.n, c.kind, c.size, c.lvl, c.s[1], c.nxt, c.build, c.up]; }));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'sample-clients.csv'; a.click();
    }
    if (e.target.matches('.scrim')) shut();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('dt-open') && !$('dialog[open]')) shut(); });
  $('[data-find]').addEventListener('input', e => { st.q = e.target.value.trim().toLowerCase(); draw(); });
  $$('[data-f]').forEach(x => x.addEventListener('change', () => { st[x.dataset.f] = x.value; draw(); }));
  $('[data-sort]').addEventListener('change', e => { st.s = e.target.value; st.dir = 1; draw(); });
  const who = new URLSearchParams(location.search).get('who'), hit = who && all.find(r => who.split('|').includes(r.dataset.name));
  const first = draw()[0]; open((hit || first).dataset.i);
})();
