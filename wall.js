/* The film wall. Films load only when close, play only while on screen (one at a time on phones),
   and never start by themselves for people who ask for less motion or less data. */
(function(){'use strict';
var d=document,wide=matchMedia('(min-width:1000px)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
if(wide.matches)[].forEach.call(d.querySelectorAll('.home details[data-wide-open]'),function(x){x.open=true});
/* Home: the levels start as a short price list */
var lv=d.querySelector('.home .lvs'),bar=lv&&lv.querySelector('.lv-c');
if(bar){var b=d.createElement('button');b.type='button';b.className='lv-tog';b.setAttribute('aria-expanded','false');b.textContent='What is included';lv.classList.add('short');bar.insertBefore(b,bar.querySelector('span'));
b.addEventListener('click',function(){var s=lv.classList.toggle('short');b.setAttribute('aria-expanded',String(!s));b.textContent=s?'What is included':'Show less'});
lv.addEventListener('click',function(e){if(calm.matches||!e.target.closest('.lv-z button'))return;[].forEach.call(lv.querySelectorAll('.lv-p b'),function(x,i){if(x.animate){x.style.display='inline-block';x.animate([{transform:'translateY(.5em)',opacity:0},{transform:'none',opacity:1}],{duration:260,delay:i*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}})})}
var g=d.querySelector('.ww-g');if(!g||!window.IntersectionObserver)return;
var V=[].slice.call(g.querySelectorAll('video')),P=d.querySelector('.ww-p'),phone=matchMedia('(max-width:700px)'),rail=matchMedia('(max-width:860px)'),seen=new Map(),stop=calm.matches||!!(navigator.connection&&navigator.connection.saveData);
function src(v){var s=phone.matches&&v.dataset.p||v.dataset.l;if(v.dataset.has!==s){v.dataset.has=s;v.classList.remove('on');v.src=s}}
function draw(){var best=null,m=.55;if(rail.matches)V.forEach(function(v){var r=seen.get(v)||0;if(r>m){m=r;best=v}});
V.forEach(function(v){var go=!stop&&(rail.matches?v===best:(seen.get(v)||0)>.3);if(go){src(v);if(v.paused){var p=v.play();if(p)p.catch(function(){})}}else if(!v.paused)v.pause()})}
V.forEach(function(v){v.muted=true;v.addEventListener('playing',function(){v.classList.add('on')})});
var io=new IntersectionObserver(function(E){E.forEach(function(e){seen.set(e.target.querySelector('video'),e.intersectionRatio)});draw()},{threshold:[0,.31,.56,.7,.85,.97]});
V.forEach(function(v){io.observe(v.closest('.ww-f').parentNode)});
function mark(){P.classList.toggle('off',stop);P.lastChild.textContent=stop?'Play the films':'Pause the films'}
if(P){P.hidden=false;mark();P.addEventListener('click',function(){stop=!stop;mark();draw()})}
calm.addEventListener('change',function(){stop=calm.matches;if(P)mark();draw()});
phone.addEventListener('change',draw);rail.addEventListener('change',draw);
})();
