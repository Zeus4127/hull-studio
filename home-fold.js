/* Fold-away sections: keep swipe arrows in step, and open the right one when a link points at it */
(function () {
  var d = document;
  [].forEach.call(d.querySelectorAll('main details'), function (x) {
    x.addEventListener('toggle', function () { if (x.open) try { window.dispatchEvent(new Event('resize')); } catch (e) {} });
  });
  /* folded on phones, open from the given width up */
  [].forEach.call(d.querySelectorAll('details[data-open-from]'), function (x) {
    var m = matchMedia('(min-width:' + x.getAttribute('data-open-from') + 'px)'), s = x.querySelector('summary');
    function fit() { x.open = m.matches; if (m.matches) s.tabIndex = -1; else s.removeAttribute('tabindex'); }
    fit(); m.addEventListener('change', fit);
  });
  function openAt(hash) {
    var id = (/^#([\w-]+)$/.exec(hash) || [])[1], el = id && d.getElementById(id);
    if (!el) return;
    var x = el.tagName === 'DETAILS' ? el : el.querySelector('details');
    if (!x || x.open) return;
    x.open = true;
    el.scrollIntoView();
  }
  openAt(location.hash);
  window.addEventListener('hashchange', function () { openAt(location.hash); });
  [].forEach.call(d.querySelectorAll('a[href*="#"]'), function (a) {
    a.addEventListener('click', function () { if (a.pathname === location.pathname) openAt(a.hash); });
  });
})();
