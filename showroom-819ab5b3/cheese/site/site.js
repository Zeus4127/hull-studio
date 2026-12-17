/* Stanthorpe Cheese pitch prototype: shared behaviour */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- toast ---- */
  var toastEl = document.querySelector('.toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3800);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-toast]');
    if (t) { e.preventDefault(); toast(t.getAttribute('data-toast')); }
  });

  /* ---- phone menu ---- */
  var rail = document.querySelector('.rail'), menuBtn = document.querySelector('.menu-btn');
  if (rail && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = rail.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.querySelector('span').textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && rail.classList.contains('open')) { menuBtn.click(); menuBtn.focus(); }
    });
  }

  /* ---- live open/closed status (Queensland time, UTC+10, no daylight saving) ---- */
  function easterSunday(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(y, month - 1, day));
  }
  function closedDay(d) {
    var mo = d.getUTCMonth() + 1, da = d.getUTCDate(), y = d.getUTCFullYear();
    if ((mo === 12 && (da === 25 || da === 26)) || (mo === 4 && da === 25)) return true;
    var gf = easterSunday(y); gf.setUTCDate(gf.getUTCDate() - 2);
    return gf.getUTCMonth() + 1 === mo && gf.getUTCDate() === da;
  }
  function updateStatus() {
    var now = new Date(Date.now() + 10 * 3600 * 1000); // read with getUTC* = Queensland local
    var mins = now.getUTCHours() * 60 + now.getUTCMinutes();
    var hol = closedDay(now);
    document.querySelectorAll('[data-status]').forEach(function (el) {
      var close = el.getAttribute('data-status') === 'cafe' ? 900 : 960, open = false, text;
      if (hol) text = 'closed today';
      else if (mins < 570) text = 'opens 9:30am';
      else if (mins < close) { open = true; text = 'open now'; }
      else text = 'closed now';
      el.classList.toggle('is-closed', !open);
      var live = el.querySelector('.status-live');
      if (live) live.textContent = text;
    });
  }
  updateStatus(); setInterval(updateStatus, 60000);

  /* ---- reveal on scroll ---- */
  var rev = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window) || doc.classList.contains('no-motion')) {
    rev.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(function (el) { io.observe(el); });
  }

  /* ---- tasting list ---- */
  var rows = document.querySelectorAll('.ch');
  if (rows.length) {
    var KEY = 'sc-flight', tasted = [];
    try { tasted = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { tasted = []; }
    var countEl = document.querySelector('[data-tasted]');
    var sync = function () {
      rows.forEach(function (r) {
        var on = tasted.indexOf(r.dataset.cheese) > -1;
        r.classList.toggle('is-tasted', on);
        r.querySelector('.ch-tick').setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (countEl) countEl.textContent = tasted.length;
      try { localStorage.setItem(KEY, JSON.stringify(tasted)); } catch (e) {}
    };
    rows.forEach(function (r) {
      r.querySelector('.ch-tick').addEventListener('click', function () {
        var n = r.dataset.cheese, i = tasted.indexOf(n);
        if (i > -1) tasted.splice(i, 1); else tasted.push(n);
        sync();
        if (tasted.length === rows.length) toast('That’s all 12 tasted. Time to choose your wedge.');
      });
    });
    var rs = document.querySelector('[data-reset-flight]');
    if (rs) rs.addEventListener('click', function () { tasted = []; sync(); });
    sync();
  }

  /* ---- cafe menu board tabs (phone) ---- */
  var board = document.querySelector('[data-board]');
  if (board) {
    var tabs = board.querySelectorAll('[role="tab"]');
    var pick = function (t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).classList.toggle('is-active', on);
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); }
      });
    });
    board.classList.add('tabbed');
  }

  /* ---- contact form ---- */
  var form = document.querySelector('[data-form]');
  if (form) {
    var topic = new URLSearchParams(location.search).get('topic');
    var sel = form.querySelector('select[name="topic"]');
    if (topic && sel && sel.querySelector('option[value="' + topic + '"]')) sel.value = topic;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var ok = f.value.trim() !== '' && (f.type !== 'email' || /.+@.+\..+/.test(f.value));
        f.closest('.field').classList.toggle('bad', !ok);
        f.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = f;
      });
      if (bad) { bad.focus(); toast('Please fill in your name, email and message.'); return; }
      toast('Prototype: this would send your message to the team at Stanthorpe Cheese.');
      form.reset(); if (topic && sel) sel.value = topic;
    });
  }

  /* ---- design options ---- */
  var STORE = 'sc-design';
  var state = {};
  try { state = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { state = {}; }
  var MIXES = [
    { id: '', name: 'Highland', c: ['#F3EDE1', '#1F4537', '#566E7A', '#E2B24A'] },
    { id: 'hoarfrost', name: 'Hoar frost', c: ['#EEF0EA', '#34505B', '#536E62', '#E6BC5C'] },
    { id: 'granite', name: 'Granite', c: ['#EFEBE4', '#3A4243', '#556A75', '#D9A845'] },
    { id: 'curd', name: 'Golden curd', c: ['#F5ECD6', '#2D4A2F', '#556A74', '#E9BE52'] }
  ];
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
  function apply() {
    if (state.mix) doc.dataset.mix = state.mix; else delete doc.dataset.mix;
    if (state.font) doc.dataset.font = state.font; else delete doc.dataset.font;
    doc.classList.toggle('no-motion', state.motion === false);
    if (panel) {
      panel.querySelectorAll('[data-mix-id]').forEach(function (b) { b.setAttribute('aria-pressed', (state.mix || '') === b.dataset.mixId ? 'true' : 'false'); });
      panel.querySelectorAll('[data-font-id]').forEach(function (b) { b.setAttribute('aria-pressed', (state.font || '') === b.dataset.fontId ? 'true' : 'false'); });
      panel.querySelectorAll('[data-motion]').forEach(function (b) { b.setAttribute('aria-pressed', String(state.motion !== false) === b.dataset.motion ? 'true' : 'false'); });
    }
  }
  var openers = document.querySelectorAll('[data-dopt]'), lastOpener = null;
  var panel = document.createElement('div');
  panel.className = 'dopt'; panel.id = 'dopt'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Design options');
  panel.innerHTML = '<h2>Design options</h2>' +
    '<fieldset><legend>Colour mix</legend><div class="dopt-mixes">' + MIXES.map(function (m) {
      return '<button type="button" data-mix-id="' + m.id + '"><span class="sw">' + m.c.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>' + m.name + '</button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset><legend>Heading font</legend><div class="dopt-fonts"><button type="button" data-font-id="" style="font-family:Gloock,serif">Gloock</button><button type="button" data-font-id="serif" style="font-family:\'Instrument Serif\',serif">Instrument Serif</button></div></fieldset>' +
    '<fieldset><legend>Photo motion</legend><div class="dopt-row"><button type="button" data-motion="true">On</button><button type="button" data-motion="false">Off</button></div></fieldset>' +
    '<button type="button" class="dopt-reset">Back to standard</button>';
  document.body.appendChild(panel);
  panel.insertAdjacentHTML('afterbegin', '<button type="button" class="dopt-close" aria-label="Close design options">&times;</button>');
  function setPanel(open, from) {
    panel.hidden = !open;
    openers.forEach(function (o) { o.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (open) { lastOpener = from || lastOpener; if (rail && rail.classList.contains('open') && menuBtn) menuBtn.click(); panel.querySelector('button[data-mix-id]').focus(); }
  }
  openers.forEach(function (o) { o.addEventListener('click', function () { setPanel(panel.hidden, o); }); });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('dopt-close')) { setPanel(false); if (lastOpener) lastOpener.focus(); return; }
    if (b.hasAttribute('data-mix-id')) state.mix = b.dataset.mixId || undefined;
    else if (b.hasAttribute('data-font-id')) state.font = b.dataset.fontId || undefined;
    else if (b.hasAttribute('data-motion')) state.motion = b.dataset.motion === 'true';
    else if (b.classList.contains('dopt-reset')) state = {};
    save(); apply();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setPanel(false); if (lastOpener) lastOpener.focus(); } });
  apply();
})();
