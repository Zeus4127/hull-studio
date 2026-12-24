/* Quote builder, saved quotes and Upgrade ideas. Everything is saved on this device only; nothing is sent. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const aud = n => '$' + n.toLocaleString('en-AU');
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const today = () => new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });

  /* ---------- prices ---------- */
  let D = null, st = null;
  const calc = () => {
    const picked = (D.addons[st.level] || []).filter((a, i) => st.on.has(i));
    return { picked, build: D.build[st.size][st.level - 1] + picked.reduce((t, a) => t + a.b[st.size], 0), up: D.upkeep[st.size][st.level - 1] + picked.reduce((t, a) => t + a.u[st.size], 0) };
  };
  const drawQuote = () => {
    $$('[data-qsize]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.qsize === st.size)));
    $$('[data-qlevel]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.qlevel === st.level)));
    const list = D.addons[st.level] || [];
    $('[data-qadd]').innerHTML = list.length ? list.map((a, i) => `<label><input type="checkbox" data-qon="${i}"${st.on.has(i) ? ' checked' : ''}><span>${esc(a.n)}</span><b>+${aud(a.b[st.size])}<small>+${aud(a.u[st.size])} a year</small></b></label>`).join('') : '<p>Level 5 is the top level, so there are no add-ons.</p>';
    drawTotal();
  };
  const drawTotal = () => {
    const c = calc();
    $('[data-qbuild]').textContent = aud(c.build); $('[data-qup]').textContent = aud(c.up);
    $('[data-qnote]').textContent = `${st.size}, Level ${st.level}${c.picked.length ? ` plus ${c.picked.length} add-on${c.picked.length > 1 ? 's' : ''}` : ''}.` + (c.picked.length === 4 ? ` All four is the same as Level ${st.level + 1}.` : '') + (st.level > 3 ? ' This level is on request.' : '') + ' DRAFT, not final.';
    $('[data-qmsg]').textContent = '';
  };
  const drawSaved = () => {
    const list = read('sh-quotes', []), box = $('[data-saved]');
    if (!box) return;
    $('[data-scount]').textContent = list.length;
    box.innerHTML = list.length ? list.map(q => `<li class="${q.done ? 'done' : ''}"><div><span class="sv-t"><b>${esc(q.name || q.size + ' Level ' + q.level)}</b>${esc(q.size)}, Level ${q.level}: ${aud(q.build)} build, ${aud(q.up)} a year (draft)</span><br><small>${q.addons.length ? 'Add-ons: ' + q.addons.map(esc).join('; ') : 'No add-ons'}. Saved ${esc(q.date)}</small>${q.done ? `<br><span class="tag">Done/paid ${esc(q.doneDate || '')}</span>` : ''}</div><button class="xb" type="button" data-done="${q.id}" aria-pressed="${!!q.done}">${q.done ? 'Done/paid: tap to undo' : 'Mark as done/paid'}</button></li>`).join('') : '<li>No saved quotes yet. Build one and press Save quote.</li>';
  };
  const showPane = name => { $$('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== name); $$('[data-ptab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ptab === name))); };
  const listSize = s => { $$('[data-lsize]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lsize === s))); $$('[data-lbody]').forEach(x => x.hidden = x.dataset.lbody !== s); };
  const initPrices = () => {
    const src = $('#view #qdata');
    if (!src) return;
    D = JSON.parse(src.textContent); st = { size: 'Small', level: 1, on: new Set() };
    drawQuote(); drawSaved(); listSize('Small');
    const qs = new URLSearchParams(location.search);
    showPane(qs.get('from') || location.hash === '#upgrade-rule' ? 'upgrade' : qs.get('level') || qs.get('show') ? 'list' : 'quote');
    const hit = $$('#view .picked').find(x => x.getClientRects().length);
    if (hit) setTimeout(() => hit.scrollIntoView({ block: 'center' }), 90);
    if (location.hash === '#upgrade-rule') setTimeout(() => $('#upgrade-rule').scrollIntoView(), 90);
  };

  /* ---------- upgrade ideas ---------- */
  let IDEAS = [];
  const SITES = ['Studio Hull', 'Mega Electrics', 'Granite Belt 3D', 'Travel Hull', 'Acreage Finder'];
  const nice = d => new Date(d + 'T12:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
  const card = x => {
    const c = read('sh-ideas', {})[x.id] || {}, site = c.site || x.site || SITES[0];
    const cls = x.status === 'won' ? 'won' : x.status === 'lost' ? 'lost' : 'not';
    const label = { won: 'Won', lost: 'Lost', not: 'Not tested' }[cls];
    const msg = c.choice === 'try' ? `Test copy requested, live site unchanged. ${c.site}, ${c.date}.` : c.choice === 'no' ? `No thanks, noted ${c.date}.` : '';
    return `<article class="card idea" data-id="${esc(x.id)}"><img src="${esc(x.image)}" alt="${esc(x.title)}" width="800" height="450"><small>${esc(x.image_note || '')}</small><div><span class="st-tag st-${cls}">${label}</span> <small>Found ${nice(x.found_date)}</small></div><h2>${esc(x.title)}</h2><p><b>Why:</b> ${esc(x.why)}</p><p><b>Suits:</b> ${esc(x.suits)}</p>${x.link ? `<a class="src" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">See the source page</a>` : ''}<label><span class="vhid">Site to try it on</span><select data-site>${SITES.map(s => `<option${s === site ? ' selected' : ''}>${s}</option>`).join('')}</select></label><div class="acts"><button class="xb" type="button" data-act="try" aria-pressed="${c.choice === 'try'}">Try it on ${esc(site)}</button><button class="xb" type="button" data-act="no" aria-pressed="${c.choice === 'no'}">No thanks</button></div><p class="q-msg" role="status">${esc(msg)}</p></article>`;
  };
  const initIdeas = () => {
    const box = $('#view [data-ideas]');
    if (!box) return;
    fetch('ideas.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => {
      IDEAS = j.ideas; box.innerHTML = IDEAS.map(card).join('');
      $('#view [data-updated]').textContent = 'Last updated ' + nice(j.updated);
      $('#view .i-more').textContent = `Show all ${IDEAS.length} ideas`;
    }).catch(() => { box.innerHTML = '<p>The ideas list could not be read. Open this page through the local server.</p>'; });
  };
  const redraw = (el, focus) => { const id = el.dataset.id; el.outerHTML = card(IDEAS.find(x => x.id === id)); const n = $(`.idea[data-id="${id}"] ${focus}`); n && n.focus({ preventScroll: true }); };

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.ptab) showPane(d.ptab);
    else if (d.qsize) { st.size = d.qsize; drawQuote(); }
    else if (d.qlevel) { st.level = +d.qlevel; st.on.clear(); drawQuote(); }
    else if (d.lsize) listSize(d.lsize);
    else if ('qsave' in d) {
      const c = calc(), list = read('sh-quotes', []);
      list.unshift({ id: Date.now() + '' + list.length, name: $('[data-qname]').value.trim(), size: st.size, level: st.level, addons: c.picked.map(a => a.n), build: c.build, up: c.up, date: today(), done: false });
      const ok = write('sh-quotes', list); drawSaved();
      $('[data-qmsg]').textContent = ok ? `Saved on this device: ${aud(c.build)} build, ${aud(c.up)} a year.` : 'This browser would not save it.';
      if (ok) $('[data-qname]').value = '';
    } else if (d.done) {
      const list = read('sh-quotes', []), q = list.find(x => x.id === d.done);
      if (q) { q.done = !q.done; q.doneDate = q.done ? today() : ''; write('sh-quotes', list); drawSaved(); const n = $(`[data-done="${d.done}"]`); n && n.focus({ preventScroll: true }); }
    } else if (d.act) {
      const el = t.closest('.idea'), all = read('sh-ideas', {}), id = el.dataset.id;
      if (all[id] && all[id].choice === d.act) delete all[id]; else all[id] = { choice: d.act, site: $('[data-site]', el).value, date: today() };
      write('sh-ideas', all); redraw(el, `[data-act="${d.act}"]`);
    } else if (t.classList.contains('i-more')) {
      const box = $('[data-ideas]'), open = box.classList.toggle('all');
      t.textContent = open ? 'Show fewer' : `Show all ${IDEAS.length} ideas`; t.setAttribute('aria-expanded', String(open));
    }
  });
  document.addEventListener('change', e => {
    if (e.target.matches('[data-qon]')) { const i = +e.target.dataset.qon; if (e.target.checked) st.on.add(i); else st.on.delete(i); drawTotal(); }
    if (e.target.matches('[data-site]')) {
      /* a different site is a new choice: clear the old one for this card */
      const el = e.target.closest('.idea'), id = el.dataset.id, site = e.target.value, x = IDEAS.find(i => i.id === id), all = read('sh-ideas', {});
      all[id] = { site }; write('sh-ideas', all); redraw(el, '[data-site]');
    }
  });
  const init = () => { initPrices(); initIdeas(); };
  const base = window.shInit; window.shInit = () => { base && base(); init(); };
  init();
})();
