(function(){
  var root=document.querySelector('.fs');if(!root)return;
  var vids=[].slice.call(root.querySelectorAll('.fs-view video')),tabs=[].slice.call(root.querySelectorAll('.fs-tabs button'));
  var open=root.querySelector('.fs-open'),pause=root.querySelector('.fs-pause');
  var phone=matchMedia('(max-width:860px)'),cur=0,stopped=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function load(i){
    var v=vids[i],k=v.dataset.k+(phone.matches?'-p':'-l');
    if(v.dataset.has===k)return;
    v.dataset.has=k;v.poster='videos/real/'+k+'.jpg?v=8';v.src='videos/real/'+k+'.mp4?v=9';
  }
  function mark(){root.classList.toggle('still',stopped);pause.classList.toggle('off',stopped);pause.setAttribute('aria-label',stopped?'Play the film':'Pause the film');}
  function show(i){
    if(i!==cur)root.classList.add('go');
    cur=i;load(i);
    vids.forEach(function(v,n){v.classList.toggle('on',n===i);if(n!==i)v.pause();});
    tabs.forEach(function(t,n){t.setAttribute('aria-pressed',n===i);t.querySelector('i').style.transform='scaleX(0)';});
    root.querySelector('.fs-name').textContent=': '+tabs[i].querySelector('b').textContent;open.href=tabs[i].dataset.url;var go=root.querySelector('.fs-go');go.href=open.href;go.setAttribute('aria-label','Open the live '+tabs[i].querySelector('b').textContent+' site');root.querySelector('.fs-kind').textContent=tabs[i].querySelector('span').textContent;open.setAttribute('aria-label','Open the live '+tabs[i].querySelector('b').textContent+' site');
    try{vids[i].currentTime=0;}catch(e){}
    if(!stopped){var p=vids[i].play();if(p)p.catch(function(){});}
    setTimeout(function(){load((i+1)%vids.length);},1200);
  }
  vids.forEach(function(v,i){v.addEventListener('ended',function(){if(i===cur&&!stopped)show((i+1)%vids.length);});});
  tabs.forEach(function(t,i){t.addEventListener('click',function(){stopped=false;mark();show(i);});});
  pause.addEventListener('click',function(){stopped=!stopped;mark();if(stopped)vids[cur].pause();else if(vids[cur].ended)show((cur+1)%vids.length);else vids[cur].play();});
  phone.addEventListener('change',function(){show(cur);});
  (function tick(){var v=vids[cur];if(v.duration)tabs[cur].querySelector('i').style.transform='scaleX('+v.currentTime/v.duration+')';requestAnimationFrame(tick);})();
  var head=document.querySelector('.hd');
  function clear(){document.body.classList.toggle('hd-clear',scrollY<12);}
  function hh(){document.body.style.setProperty('--hdh',head.offsetHeight+'px');}
  hh();addEventListener('resize',hh);clear();addEventListener('scroll',clear,{passive:true});
  function top(){root.style.setProperty('--fs-top',Math.round(root.getBoundingClientRect().top+scrollY)+'px');}
  top();addEventListener('resize',top);
  var form=root.querySelector('.qq');function bar(){document.body.classList.toggle('at-top',form.getBoundingClientRect().bottom>0);}
  bar();addEventListener('scroll',bar,{passive:true});
  mark();show(0);
})();

(function(){
  var rows=[].slice.call(document.querySelectorAll('.hm-list li a')),pics=[].slice.call(document.querySelectorAll('.hm-pic img'));
  rows.forEach(function(a,i){function on(){pics.forEach(function(p,n){p.classList.toggle('on',n===i);});}a.addEventListener('mouseenter',on);a.addEventListener('focus',on);});
})();
