/* Mega Electrics staff console demo: menu, design options, search on this page, demo buttons. No data leaves the page. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var html = document.documentElement, side = $('#side'), scrim = $('.scrim'), drawer = $('[data-drawer]'), toastEl = $('[data-toast]');
  try { var o = JSON.parse(localStorage.getItem('mega_demo_opts') || '{}'); if (o.side) html.dataset.side = o.side; if (o.corner) html.dataset.corner = o.corner; } catch (e) {}
  function save() { try { localStorage.setItem('mega_demo_opts', JSON.stringify({ side: html.dataset.side || 'left', corner: html.dataset.corner || 'round' })); } catch (e) {} }
  function closeAll() { side.classList.remove('open'); drawer.classList.remove('open'); scrim.classList.remove('open'); $$('[data-menu],[data-more]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
  function openSide() { side.classList.add('open'); scrim.classList.add('open'); $$('[data-menu],[data-more]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); }); }
  $$('[data-menu],[data-more]').forEach(function (b) { b.addEventListener('click', function () { side.classList.contains('open') ? closeAll() : openSide(); }); });
  scrim.addEventListener('click', closeAll);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  function paintOpts() { $$('[data-opt]', drawer).forEach(function (b) { var k = b.dataset.opt, v = b.dataset.v, cur = html.dataset[k] || (k === 'side' ? 'left' : 'round'); b.setAttribute('aria-pressed', String(cur === v)); }); }
  $$('[data-opt-open]').forEach(function (b) { b.addEventListener('click', function () { side.classList.remove('open'); drawer.classList.add('open'); scrim.classList.add('open'); paintOpts(); var f = $('button', drawer); if (f) f.focus(); }); });
  $$('[data-opt]', drawer).forEach(function (b) { b.addEventListener('click', function () { html.dataset[b.dataset.opt] = b.dataset.v; save(); paintOpts(); }); });
  $$('[data-close]', drawer).forEach(function (b) { b.addEventListener('click', closeAll); });

  var tt;
  function toast(t) { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(tt); tt = setTimeout(function () { toastEl.hidden = true; }, 2600); }
  $$('[data-demo]').forEach(function (b) { b.addEventListener('click', function () { toast(b.dataset.demo || 'Demo only. Nothing is sent or saved.'); }); });

  /* search: narrows the rows on this page */
  var q = $('#q');
  if (q) {
    if (matchMedia('(max-width:1299px)').matches && q.dataset.phShort) q.placeholder = q.dataset.phShort;
    q.addEventListener('input', function () {
      var t = q.value.trim().toLowerCase();
      document.documentElement.classList.toggle('q-on', !!t);
      if (t) $$('main details.fold').forEach(function (d) { d.open = true; });
      $$('main .ai-it, main table.tb tbody tr, main .feed li, main .ai-q li, main .due-l li, main .all16 li').forEach(function (r) { r.hidden = !!t && r.textContent.toLowerCase().indexOf(t) < 0; });
    });
  }
  /* r10: cards that fold away on small screens. Open from the width in data-open-from; a Show / Hide button below it. */
  var folds = $$('details.fold[data-open-from]');
  function setFolds() { folds.forEach(function (d) { var w = +d.dataset.openFrom, big = matchMedia('(min-width:' + w + 'px)').matches; d.open = big; d.classList.toggle('pinned', big); }); }
  setFolds();
  var lastW = innerWidth;
  addEventListener('resize', function () { if (Math.abs(innerWidth - lastW) > 40) { lastW = innerWidth; setFolds(); } });
  folds.forEach(function (d) { d.querySelector('summary').addEventListener('click', function (e) { if (d.classList.contains('pinned')) e.preventDefault(); }); });
  /* r10: Jobs list shows the first 8, with a button for all 18 */
  $$('[data-jmore]').forEach(function (b) { b.addEventListener('click', function () { var tb = document.getElementById(b.getAttribute('aria-controls')); var on = !tb.classList.contains('all'); tb.classList.toggle('all', on); b.setAttribute('aria-expanded', String(on)); }); });
  /* r10: a link to #every-job etc. opens what it points at */
  function openHash() { var h = location.hash && document.getElementById(location.hash.slice(1)); if (h && h.tagName === 'DETAILS') h.open = true; }
  openHash(); addEventListener('hashchange', openHash);
})();
