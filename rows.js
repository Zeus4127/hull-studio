/* Arrows for the swipe rows, shown only when a row is wider than the screen */
(function(){[].forEach.call(document.querySelectorAll('.rw'),function(r){
  var w=r.closest('.wrap'),h=w.querySelector('.rw-h,.lv-h'),b=document.createElement('div');b.className='rw-b';
  b.innerHTML='<button type="button" aria-label="Back">\u2039</button><button type="button" aria-label="More">\u203A</button>';h.appendChild(b);
  var p=b.firstChild,n=b.lastChild;
  function set(){var m=r.scrollWidth-r.clientWidth;b.classList.toggle('on',m>8);p.disabled=r.scrollLeft<4;n.disabled=r.scrollLeft>m-4}
  function go(d){r.scrollBy({left:d*r.clientWidth*.66,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  p.addEventListener('click',function(){go(-1)});n.addEventListener('click',function(){go(1)});r.addEventListener('scroll',set,{passive:true});addEventListener('resize',set);set();
})})();
