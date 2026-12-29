/* The website address box. Free check: fills both forms and carries the address to the Price Builder.
   Price Builder: keeps the address on this device and adds it to the Start a project link. */
(function () {
  'use strict';
  var d = document, KEY = 'sh_url_estimator_v1', q = new URLSearchParams(location.search);
  function clean(v) { return String(v || '').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '').replace(/\s+/g, '').slice(0, 80); }
  function kept() { try { return clean((JSON.parse(localStorage.getItem(KEY) || '{}') || {}).url); } catch (e) { return ''; } }
  function keep(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify({ url: v })); else localStorage.removeItem(KEY); } catch (e) {} }
  var given = clean(q.get('Website') || q.get('url')), site = given || kept();
  if (given) keep(given);
  if (matchMedia('(min-width:861px)').matches) [].forEach.call(d.querySelectorAll('details.chk-fold[data-wide-open]'), function (x) { x.open = true; });

  var now = d.querySelector('#kNow input[name="url"]'), hand = d.querySelector('#quote input[name="Website"]'), price = d.getElementById('kPrice');
  function link(a, page, v) { if (a) a.href = page + (v ? '?Website=' + encodeURIComponent(v) : ''); }
  if (now && hand) {
    if (site) { if (!now.value) now.value = site; if (!hand.value) hand.value = site; link(price, 'price-builder.html', site); if (given) { var f = d.getElementById('chkNowFold'); if (f) f.open = true; } }
    [[now, hand], [hand, now]].forEach(function (p) {
      p[0].addEventListener('input', function () { var v = clean(p[0].value); p[1].value = p[0].value; keep(v); link(price, 'price-builder.html', v); });
    });
  }

  var box = d.getElementById('ueUrl'), check = d.getElementById('pbCheck');
  if (box) {
    var tell = function () { var v = clean(box.value); window.SHSite = v; keep(v); link(check, 'check.html', v); if (window.SHStart) window.SHStart(); };
    box.value = site;
    if (given) { var x = d.getElementById('from-url'); if (x) x.open = true; }
    box.addEventListener('input', tell);
    d.addEventListener('sh:reset', function () { box.value = ''; tell(); });
    tell();
  }
})();
