// Studio Hull private showroom: opens each kit's film in a pop-up player.
(function () {
  var d = document.getElementById('vd'), v = document.getElementById('vv');
  if (!d || !v) return;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]');
    if (!b) return;
    var id = b.getAttribute('data-v');
    d.className = /_phone$/.test(id) ? 'tall' : 'wide';
    v.src = 'videos/' + id + '.mp4';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });
  d.addEventListener('close', function () { v.pause(); v.removeAttribute('src'); v.load(); });
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
})();
