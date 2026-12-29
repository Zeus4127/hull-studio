/* The five levels: one place for every price on Home and Packages. AUD, the full price: nothing is added for GST. */
var LV={"b":{"Small":[500,1200,2600,5000,9800],"Medium":[700,1700,3700,7200,14000],"Large":[1100,2700,5900,11500,22300]},"u":{"Small":[200,300,500,700,1000],"Medium":[280,420,700,980,1400],"Large":[440,680,1120,1560,2240]},"a":{"1":[{"n":"New design and page layout","b":[175,250,400],"u":[25,35,60]},{"n":"Quote or booking request tool","b":[175,250,400],"u":[25,35,60]},{"n":"Real reviews, numbers, work and people","b":[175,250,400],"u":[25,35,60]},{"n":"Speed and easy-access tune-up","b":[175,250,400],"u":[25,35,60]}],"2":[{"n":"Own photos or film","b":[350,500,800],"u":[50,70,110]},{"n":"More pages","b":[350,500,800],"u":[50,70,110]},{"n":"Live booking (replaces the Level 2 request tool)","b":[350,500,800],"u":[50,70,110]},{"n":"You manage bookings and edit your own pages","b":[350,500,800],"u":[50,70,110]}],"3":[{"n":"A tool made just for your business","b":[600,875,1400],"u":[50,70,110]},{"n":"You edit the new tools and video","b":[600,875,1400],"u":[50,70,110]},{"n":"2 to 3 more working tools, e.g. a finished-jobs map by suburb","b":[600,875,1400],"u":[50,70,110]},{"n":"Video and movement through the site","b":[600,875,1400],"u":[50,70,110]}],"4":[{"n":"Professional 4K shoot of the place","b":[1200,1700,2700],"u":[75,105,170]},{"n":"Phone app","b":[1200,1700,2700],"u":[75,105,170]},{"n":"3D scan or walk-through of the place","b":[1200,1700,2700],"u":[75,105,170]},{"n":"3D animated opening scene","b":[1200,1700,2700],"u":[75,105,170]}]},"n":["Refresh","Remake","Premium","Signature","Flagship"]};
(function(){var d=document,q=function(s){return [].slice.call(d.querySelectorAll(s))},Z=['Small','Medium','Large'],size='Small',ready=false,last='',design='',num=function(n){return n.toLocaleString('en-AU')},A=function(n){return 'A$'+num(Math.round(n))};
var K=d.getElementById('lvSum'),box=d.getElementById('lvAdds'),KEY='sh_price_builder_v1';
/* Persist selections across Back navigation, reloads, and deep links via localStorage + URL query + URL hash */
function keep(s){if(!ready)return;try{if(s)localStorage.setItem(KEY,s);else localStorage.removeItem(KEY)}catch(e){}}
function kept(){try{return localStorage.getItem(KEY)||''}catch(e){return ''}}
function hashState(){var m=/^#pb=(.+)$/.exec(location.hash||'');return m?m[1]:''}
function syncUrl(s){if(!ready)return;try{var keepHash=location.hash&&!/^#pb=/.test(location.hash)?location.hash:(s?'#pb='+s:'');history.replaceState(history.state,'',(s?'?'+s:location.pathname)+keepHash)}catch(e){}}
function start(s){var w=window.SHSite;s=[s,w?'Website='+encodeURIComponent(w):''].filter(Boolean).join('&');var btn=d.querySelector('.k-total .btn');if(btn)btn.href='start.html'+(s?'?'+s:'')}
function tell(p){window.SHPick=p;try{d.dispatchEvent(new CustomEvent('sh:pick',{detail:p}))}catch(e){}}
function lvl(){var r=d.querySelector('input[name=kl]:checked');return r?+r.value:0}
function qs(l,ad,mo,up){var p=[];if(l)p.push('level='+l);if(size)p.push('size='+size);if(ad.length)p.push('add='+ad.join('.'));if(mo.length)p.push('more='+mo.join('.'));if(up)p.push('upkeep=yes');else if(p.length||design)p.push('upkeep=no');if(design)p.push('design='+design);return p.join('&')}
function total(){if(!K)return;var l=lvl();if(!(l&&size)){blank();return}var z=Z.indexOf(size),b=LV.b[size][l-1],u=LV.u[size][l-1],n=0;
(LV.a[l]||[]).forEach(function(a,i){var c=box.querySelector('[data-i="'+i+'"]');if(c&&c.checked){b+=a.b[z];u+=a.u[z];n++}});
q('.k-more input').forEach(function(c){if(c.checked&&c.id!=='lvUp')b+=+c.value});
var h1=Math.floor(b/2),h2=b-h1;
K.textContent='From '+A(b);d.getElementById('lvHalf1').textContent=A(h1);d.getElementById('lvHalf2').textContent=A(h2);
var c=d.getElementById('lvUp');d.getElementById('lvUpP').textContent='from '+A(u)+' a year';d.getElementById('lvYear').textContent=c.checked?'from '+A(u)+' a year':'Not included';
var ad=[],mo=[];if(box)[].forEach.call(box.querySelectorAll('input:checked'),function(x){ad.push(x.dataset.i)});q('.k-more input:checked').forEach(function(x){if(x.dataset.x)mo.push(x.dataset.x)});var s=qs(l,ad,mo,c.checked);start(s);last=s;keep(s);syncUrl(s);
tell({level:l,size:size,name:LV.n[l-1],base:LV.b[size][l-1],adds:ad.map(function(i){var x=LV.a[l][+i];return {n:x.n,b:x.b[z],u:x.u[z]}}),extras:q('.k-more input:checked').filter(function(x){return x.dataset.x}).map(function(x){return {n:x.parentNode.querySelector('span').textContent,b:+x.value}}),build:b,upkeep:u,care:c.checked});
d.getElementById('lvWhat').textContent=size+' business, Level '+l+' '+LV.n[l-1]+(n===4?'. All four add-ons is the same as Level '+(l+1):n?' plus '+n+' add-on'+(n>1?'s':''):'')+'.'}
function blank(){var l=lvl(),mo=q('.k-more input:checked').filter(function(x){return x.dataset.x}).map(function(x){return x.dataset.x}),up=d.getElementById('lvUp').checked,s=qs(l,[],mo,up),w=l?'a size':size?'a level':'a size and a level';K.textContent='Pick '+w;d.getElementById('lvHalf1').textContent=d.getElementById('lvHalf2').textContent=d.getElementById('lvYear').textContent=d.getElementById('lvUpP').textContent='\u2013';d.getElementById('lvWhat').textContent='Your starting price shows here.';if(box)box.innerHTML='<p class="lv-top">Pick '+w+' to see the add-ons.</p>';start(s);last=s;keep(l||size?s:'');syncUrl(l||size?s:'');tell(null)}
function adds(){if(!box)return;var l=lvl();if(!(l&&size)){blank();return}var z=Z.indexOf(size),a=LV.a[l],keepAdds=[];if(box.dataset.lvl===String(l))[].forEach.call(box.querySelectorAll('input:checked'),function(x){keepAdds.push(x.dataset.i)});box.dataset.lvl=String(l);box.innerHTML=a?a.map(function(x,i){return '<label class="k-add"><input type="checkbox" data-i="'+i+'"'+(keepAdds.indexOf(String(i))>=0?' checked':'')+'><span>'+x.n+'</span><em>+ '+A(x.b[z])+'<small>+ '+A(x.u[z])+' a year</small></em></label>'}).join(''):'<p class="lv-top">Level 5 is the top level, so it already has everything.</p>';total()}
function go(){if(size)q('.lv-go a').forEach(function(a){a.href=a.getAttribute('href').replace(/&size=\w+|$/,'&size='+size)})}
function set(z){size=z;go();q('.lv-z button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.z===z))});
['b','u'].forEach(function(k){q('.lvs [data-'+k+']').forEach(function(e){e.textContent=A(LV[k][z||'Small'][+e.getAttribute('data-'+k)])})});
q('[data-kp]').forEach(function(e){e.textContent='from '+A(LV.b[z||'Small'][+e.getAttribute('data-kp')])});adds()}
q('.lv-z button').forEach(function(b){b.addEventListener('click',function(){set(b.dataset.z)})});
q('input[name=kl]').forEach(function(r){r.addEventListener('change',adds)});
if(K)d.querySelector('.k-build').addEventListener('change',function(e){if(e.target.name!=='kl')total()});
function load(){var P=new URLSearchParams(location.search);if(!P.get('level')&&!P.get('size')){var h=hashState(),k=kept(),src=h||k;if(src){var D=P.get('design');P=new URLSearchParams(src);if(D)P.set('design',D)}}var L=/^[1-5]$/.test(P.get('level')||'')?P.get('level'):'',z=Z.indexOf(P.get('size'))>=0?P.get('size'):'',has=function(k,v){return (P.get(k)||'').split('.').indexOf(v)>=0};
design=/^[a-z-]{3,40}$/.test(P.get('design')||'')?P.get('design'):'';if(box)box.dataset.lvl='';
q('input[name=kl]').forEach(function(r){r.checked=r.value===L});set(z);
q('#lvAdds input').forEach(function(x){x.checked=has('add',x.dataset.i)});q('.k-more input').forEach(function(x){x.checked=x.id==='lvUp'?P.get('upkeep')==='yes':has('more',x.dataset.x)});total()}

/* Mobile/tablet swipe dots & right-edge peek cue for the 5-level rail */
function initLevelRail(){
  var rail=d.querySelector('.lv-g.rw');
  if(!rail||rail.dataset.railWired)return;
  rail.dataset.railWired='1';
  var cards=q('.lv-g.rw > .lv');
  if(cards.length<2)return;
  var wrap=d.createElement('div');
  wrap.className='lv-rail-wrap';
  rail.parentNode.insertBefore(wrap,rail);
  wrap.appendChild(rail);
  var cue=d.createElement('div');
  cue.className='lv-swipe-cue';
  cue.setAttribute('aria-label','Swipe through all 5 levels');
  var dots=d.createElement('div');
  dots.className='lv-dots';
  cards.forEach(function(card,i){
    var b=d.createElement('button');
    b.type='button';
    b.setAttribute('aria-label','Show Level '+(i+1)+' '+LV.n[i]);
    if(i===0)b.setAttribute('aria-current','true');
    b.addEventListener('click',function(){
      var left=card.offsetLeft-rail.offsetLeft;
      rail.scrollTo({left:left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    dots.appendChild(b);
  });
  var lbl=d.createElement('span');
  lbl.className='lv-swipe-lbl';
  lbl.textContent='Level 1 of '+cards.length+' · Swipe \u2192';
  cue.appendChild(dots);
  cue.appendChild(lbl);
  wrap.appendChild(cue);
  var dotBtns=[].slice.call(dots.querySelectorAll('button'));
  function onScroll(){
    var sl=rail.scrollLeft,best=0,bestD=1e9;
    cards.forEach(function(c,i){
      var dist=Math.abs((c.offsetLeft-rail.offsetLeft)-sl);
      if(dist<bestD){bestD=dist;best=i}
    });
    dotBtns.forEach(function(b,i){if(i===best)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    lbl.textContent='Level '+(best+1)+' of '+cards.length+(best<cards.length-1?' · Swipe \u2192':' · Top level');
    var atEnd=rail.scrollWidth-rail.clientWidth-sl<=12;
    wrap.classList.toggle('at-end',atEnd);
  }
  rail.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  onScroll();
}
initLevelRail();

if(K){q('.k-build input').forEach(function(x){x.autocomplete='off'});load();ready=true;addEventListener('pageshow',function(){ready=false;load();ready=true});
window.SHStart=function(){start(last)};
window.SHApplyPick=function(z,l,extras){if(box){box.dataset.lvl='';q('#lvAdds input').forEach(function(x){x.checked=false})}if(Z.indexOf(z)>=0)set(z);var r=d.querySelector('input[name=kl][value="'+l+'"]');if(r){r.checked=true;if(box)box.dataset.lvl='';adds()}q('.k-more input[data-x]').forEach(function(c){c.checked=(extras||[]).indexOf(c.dataset.x)>=0});var up=d.getElementById('lvUp');if(up)up.checked=false;total()};
var R=d.getElementById('lvReset');if(R)R.addEventListener('click',function(){ready=true;keep('');try{localStorage.removeItem('sh_compare_v1');localStorage.removeItem('sh_url_estimator_v1');localStorage.removeItem('sh_matcher_v1')}catch(e){}window.SHSite='';var W=d.getElementById('ueUrl');if(W)W.value='';try{history.replaceState(history.state,'',location.pathname)}catch(e){}ready=false;load();ready=true;try{d.dispatchEvent(new CustomEvent('sh:reset'))}catch(e){}d.querySelector('.in-build .lv-z button').focus()})}else{adds();go()}})();
