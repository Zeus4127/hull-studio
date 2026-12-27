/* Home fold-away drawers: keep swipe arrows in sync and auto-open #designs on anchor navigation */
(function () {
  var folds = [].slice.call(document.querySelectorAll('.hm-fold'));
  if (!folds.length) return;
  folds.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) {
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      }
    });
  });
  function openDesigns() {
    var wh = document.getElementById('wh-fold');
    if (wh && !wh.open) {
      wh.open = true;
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
  }
  if (location.hash === '#designs') openDesigns();
  window.addEventListener('hashchange', function () {
    if (location.hash === '#designs') openDesigns();
  });
  [].forEach.call(document.querySelectorAll('a[href$="#designs"]'), function (a) {
    a.addEventListener('click', openDesigns);
  });
})();
