(function(){
  var r=document.querySelector('.sc');if(!r)return;var q=function(s){return [].slice.call(r.querySelectorAll(s))};
  var L=q('.sc-l'),S=q('.sc-s'),T=q('.sc-tabs button'),open=r.querySelector('.sc-open'),pause=r.querySelector('.sc-pause'),now=r.querySelector('.sc-now'),go=r.querySelector('.sc-go');
  /* the screens and the link sit in one frame that lines up with the photo */
  var f=document.createElement('div');f.className='sc-frame';r.querySelector('.sc-stage').appendChild(f);S.forEach(function(s){f.appendChild(s)});f.appendChild(open);
  [].forEach.call(f.children,function(e){e.style.top='14.8148%'});
  var U=["https://zeus4127.github.io/mega-electrics/","https://zeus4127.github.io/granite-belt-3d/","https://zeus4127.github.io/hillview-refuge/","https://zeus4127.github.io/quiet-flights/travel-hull/","https://zeus4127.github.io/acreage-finder/"];
  var cur=0,t=0,last=0,HOLD=6000,stop=matchMedia('(prefers-reduced-motion:reduce)').matches,over=false;
  function load(i){[L[i].firstChild,S[i]].forEach(function(m){if(m.dataset.src){if(m.dataset.srcset)m.srcset=m.dataset.srcset;m.src=m.dataset.src;delete m.dataset.src}});return Promise.all([L[i].firstChild,S[i]].map(function(m){return m.decode?m.decode().catch(function(){}):0}))}
  function show(i){i=(i+T.length)%T.length;cur=i;t=0;T.forEach(function(b,n){b.setAttribute('aria-pressed',n===i);b.firstChild.style.transform='scaleX(0)'});
    var n=T[i].querySelector('b').textContent;now.querySelector('b').textContent=n;now.querySelector('span').textContent=T[i].querySelector('span').textContent;open.href=U[i];go.href=U[i];var pr=/^Prototype/.test(T[i].querySelector('span').textContent),w=n+(pr?' prototype':' site');go.firstElementChild.textContent=w;open.setAttribute('aria-label',pr?'Open our '+w:'Open the live '+w);
    load(i).then(function(){if(cur!==i)return;L.forEach(function(e,k){e.classList.toggle('on',k===i)});S.forEach(function(e,k){e.classList.toggle('on',k===i);e.alt=k===i?e.dataset.alt:''});load((i+1)%T.length)})}
  function mark(){pause.classList.toggle('off',stop);pause.setAttribute('aria-label',stop?'Play':'Pause')}
  T.forEach(function(b,i){b.addEventListener('click',function(){show(i)})});
  q('.sc-ar').forEach(function(b){b.addEventListener('click',function(){show(cur+ +b.dataset.d)})});
  pause.addEventListener('click',function(){stop=!stop;mark()});
  f.addEventListener('mouseenter',function(){over=true});f.addEventListener('mouseleave',function(){over=false});
  var x0=null,st=r.querySelector('.sc-stage');st.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});st.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>45)show(cur+(d<0?1:-1))},{passive:true});
  (function tick(ts){var d=Math.min(100,ts-last||0);last=ts;if(!stop&&!over&&!document.hidden){t+=d;if(t>HOLD)show(cur+1);else T[cur].firstChild.style.transform='scaleX('+t/HOLD+')'}requestAnimationFrame(tick)})(0);
  var head=document.querySelector('.hd');function hh(){document.body.style.setProperty('--hdh',head.offsetHeight+'px')}hh();addEventListener('resize',hh);
  var form=r.querySelector('.qq');function bar(){document.body.classList.toggle('at-top',form.getBoundingClientRect().bottom>0)}bar();addEventListener('scroll',bar,{passive:true});
  mark();show(0);
})();
