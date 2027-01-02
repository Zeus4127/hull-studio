/* Studio Hull prices: the ONE place for every price on the site. AUD, one-off unless it says a year. Nothing is added for GST.
   Size = people in the business. Approved 2 Jan 2027. Change a number here and every page, the brief and the print page follow.
   (The cards on Home and Packages, and the hidden price data on Home, repeat some of these for people with no JavaScript: change those too.) */
var LV={
n:["Refresh","Remake","Premium","Signature","Flagship"],
z:["just-you","2-5","6-10","11-20","21-50"],
zn:{"just-you":"Just you","2-5":"2 to 5 staff","6-10":"6 to 10 staff","11-20":"11 to 20 staff","21-50":"21 to 50 staff"},
/* website, one-off, levels 1 to 5. null = not for sale yet, so no figure is kept in this file */
b:{"just-you":[400,850,1700,3000,null],"2-5":[450,1000,1950,3450,null],"6-10":[550,1200,2400,4200,null],"11-20":[700,1550,3050,5400,null],"21-50":[950,2050,4100,7200,null]},
/* website upkeep, a year, optional. null for a size = quoted one by one; null for level 5 = not for sale yet */
u:{"just-you":[120,180,250,350,null],"2-5":[140,210,290,410,null],"6-10":[170,250,350,490,null],"11-20":[210,310,440,620,null],"21-50":null},
/* Staff Hub, one-off, and its upkeep a year. NOT FOR SALE until a working one exists */
h:{"just-you":[400,700,1200,2000,3200],"2-5":[500,900,1500,2500,4000],"6-10":[650,1150,1950,3250,5200],"11-20":[850,1550,2550,4250,6800],"21-50":[1150,2050,3450,5750,9200]},
hu:{"just-you":[100,140,200,280,400],"2-5":[140,200,280,400,560],"6-10":[200,280,400,560,800],"11-20":[300,420,600,840,1200],"21-50":null},
/* website levels shown as "ask me", not for sale yet */
ask:[5],
/* what each level adds: [level, words, 1 = works today, 0 = not available yet] */
f:[[1,"Your current site, brought up to date",1],[1,"Simple Owner area with the Action Inbox",0],
[2,"New design and page layout (5 pages to start)",1],[2,"Three designs of your own site",1],[2,"Your own real reviews, work and people",1],[2,"Built to load fast on phones",1],[2,"Quote or booking request form",0],
[3,"Your own photos or film",1],[3,"More pages (up to 15)",1],[3,"Live booking",0],[3,"Bookings in your Owner area, and you edit your own pages",0],
[4,"One tool made for your business, such as a quote calculator",1],[4,"2 to 3 simpler tools, such as a suburb checker",1],[4,"Video and movement through the site",1],[4,"Your tools in your Owner area",0],
[5,"Professional 4K shoot of your place",0],[5,"Customer App for your customers\u2019 phones",0],[5,"3D scan or walk-through of your place",0],[5,"3D opening scene",0]],
/* parts of each level that are still being built. Shown right beside every price. Take a part out here only once it works and has been checked */
s:["simple Owner area with the Action Inbox","quote or booking request form, Owner area","live booking, page editing, quote form, Owner area","live booking, page editing, quote form, Owner area and your tools in it",""],
t:["about 1 week","2 to 3 weeks","3 to 5 weeks","5 to 7 weeks","8 to 12 weeks"],
/* add-ons, same price for every size. off = why it can't be picked yet */
x:[{k:"page",n:"Extra page, using your words and photos",p:280,from:1},{k:"words",n:"Words written for one page, after a short call",p:140},{k:"photos",n:"Up to 10 of your own photos tidied",p:70},{k:"google",n:"Google Business Profile set up or tidied",p:140},{k:"address",n:"Your web address pointed at the new site",p:140},{k:"video-call",n:"Extra how-to video call",p:140},
{k:"list",n:"Your staff, customer or job list loaded in",p:140,off:"Not available yet: it needs the Staff Hub"},{k:"texts",n:"Text message reminders switched on",p:140,plus:"plus the cost of each text",off:"Not available yet: not built or tested"}],
/* changes after the 5 free tweaks, and call-outs: first hour, then each half hour */
c:{small:45,medium:140,big:280},o:{day:140,dayHalf:70,late:210,lateHalf:105},
A:function(n){return "A$"+Math.round(n).toLocaleString("en-AU")},
sale:function(l){return LV.ask.indexOf(+l)<0},
soon:function(l){return LV.s[l-1]||""},
SOON:"Still being built, so no orders and no charge:",
OFF:"Anything still being built comes off your written quote before you pay.",
care:function(l,z){return LV.u[z]?LV.u[z][l-1]:null},
/* one sum for the builder, the brief and the print page */
sum:function(l,z,more){if(!(l&&LV.b[z])||!LV.sale(l))return null;var n=LV.b[z][l-1],from=false,ex=LV.x.filter(function(x){return !x.off&&(more||[]).indexOf(x.k)>=0});ex.forEach(function(x){n+=x.p;if(x.from)from=true});return {n:n,from:from,extras:ex,text:(from?"from ":"")+LV.A(n)}}};
(function(){var d=document,q=function(s){return [].slice.call(d.querySelectorAll(s))},Z=LV.z,A=LV.A,SHOW='2-5',size='',ready=false,last='',design='',cap=function(t){return t.charAt(0).toUpperCase()+t.slice(1)};
/* everyone starts at 2 to 5 staff (SHOW), on every page */
var K=d.getElementById('lvSum'),box=d.getElementById('lvAdds'),moreBox=d.getElementById('lvMore'),moved=d.getElementById('lvMoved'),KEY='sh_price_builder_v1';
/* Persist selections across Back navigation, reloads, and deep links via localStorage + URL query + URL hash */
function keep(s){if(!ready)return;try{if(s)localStorage.setItem(KEY,s);else localStorage.removeItem(KEY)}catch(e){}}
/* a size picked on Home or Packages goes with the visitor to the price builder and the brief */
function carry(z){try{var P=new URLSearchParams(kept());P.set('size',z);localStorage.setItem(KEY,P.toString())}catch(e){}}
function kept(){try{return localStorage.getItem(KEY)||''}catch(e){return ''}}
function hashState(){var m=/^#pb=(.+)$/.exec(location.hash||'');return m?m[1]:''}
function syncUrl(s){if(!ready)return;try{var keepHash=location.hash&&!/^#pb=/.test(location.hash)?location.hash:(s?'#pb='+s:'');history.replaceState(history.state,'',(s?'?'+s:location.pathname)+keepHash)}catch(e){}}
function start(s){var w=window.SHSite;s=[s,w?'Website='+encodeURIComponent(w):''].filter(Boolean).join('&');var btn=d.querySelector('.k-total .btn');if(btn){btn.textContent=window.SHAsk?'Ask me':'Start a project';btn.href=window.SHAsk?'contact.html':'start.html'+(s?'?'+s:'')}}
function tell(p){window.SHPick=p;try{d.dispatchEvent(new CustomEvent('sh:pick',{detail:p}))}catch(e){}}
function lvl(){var r=d.querySelector('input[name=kl]:checked');return r?+r.value:0}
function extras(){return q('.k-more input:checked').filter(function(x){return x.dataset.x}).map(function(x){return x.dataset.x})}
function qs(l,mo,up){var p=[];if(l)p.push('level='+l);if(size)p.push('size='+size);if(mo.length)p.push('more='+mo.join('.'));if(up)p.push('upkeep=yes');else if(p.length||design)p.push('upkeep=no');if(design)p.push('design='+design);return p.join('&')}
function put(id,t){d.getElementById(id).textContent=t}
/* the parts still being built, right under the price */
function soon(l){var e=d.getElementById('lvSoon');if(!e)return;e.textContent='';e.hidden=!l;d.getElementById('lvSoonAll').classList.toggle('is-picked',!!l);if(!l)return;var b=d.createElement('b');b.textContent=LV.SOON+' ';e.append(b,LV.soon(l)+'. '+LV.OFF)}
function done(s,any){start(s);last=s;keep(any?s:'');syncUrl(any?s:'')}
/* what the next level adds: no longer sold one part at a time */
function next(l){if(!box)return;var p=d.createElement('p');p.className='lv-top';box.textContent='';
if(!l)p.textContent='Pick a level to see what the next one adds.';
else if(l===5)p.textContent='Level 5 is the top level.';
else{var b=d.createElement('b'),names=LV.f.filter(function(f){return f[0]===l+1}).map(function(f){return f[1]+(f[2]?'':' (not available yet)')});
b.textContent='Level '+(l+1)+' '+LV.n[l]+': ';p.appendChild(b);p.appendChild(d.createTextNode(names.join('. ')+'. '+(!LV.sale(l+1)?'Level '+(l+1)+' is not for sale yet. Ask me.':size?'That is '+A(LV.b[size][l]-LV.b[size][l-1])+' more at your size.':'Pick a size to see the price.')))}
box.appendChild(p);
/* four or more extra pages can cost more than moving up */
if(l===2&&size&&extras().indexOf('page')>=0){var gap=LV.b[size][2]-LV.b[size][1],pg=LV.x[0].p,n=Math.floor(gap/pg)+1,e=d.createElement('p');e.className='lv-top';e.textContent='Need '+n+' or more extra pages? At your size that costs more than moving up to Level 3.';box.appendChild(e)}}
function total(){if(!K)return;var l=lvl(),mo=extras(),c=d.getElementById('lvUp'),s=qs(l,mo,c.checked);window.SHAsk=false;next(l);
if(!(l&&size)){var w=l?'a size':size?'a level':'a size and a level';K.textContent='Pick '+w;['lvHalf1','lvHalf2','lvYear','lvUpP'].forEach(function(i){put(i,'\u2013')});put('lvWhat','Your price shows here.');soon(0);done(s,l||size);tell(null);return}
var who=LV.zn[size],u=LV.care(l,size);
if(!LV.sale(l)){window.SHAsk=true;K.textContent='Ask me';['lvHalf1','lvHalf2','lvYear','lvUpP'].forEach(function(i){put(i,'\u2013')});put('lvWhat',who+', Website level '+l+' '+LV.n[l-1]+'. Not for sale yet: I want one real 4K shoot and 3D scan to show you first. Ask me about it.');soon(0);done(s,true);tell(null);return}
var t=LV.sum(l,size,mo),h1=Math.floor(t.n/2),h2=t.n-h1;
K.textContent=cap(t.text);soon(l);put('lvHalf1',A(h1));put('lvHalf2',A(h2));
put('lvUpP',u===null?'quoted for your size':A(u)+' a year');put('lvYear',!c.checked?'Not included':u===null?'Quoted in writing first':A(u)+' a year');
done(s,true);
tell({level:l,size:size,who:who,name:LV.n[l-1],base:LV.b[size][l-1],extras:t.extras.map(function(x){return {n:x.n,b:x.p,from:!!x.from}}),build:t.n,from:t.from,text:t.text,upkeep:u,care:c.checked});
put('lvWhat',who+', Website level '+l+' '+LV.n[l-1]+(t.extras.length?' plus '+t.extras.length+' add-on'+(t.extras.length>1?'s':''):'')+'. Takes '+LV.t[l-1]+' once I have your words and photos.')}
function go(){if(size)q('.lv-go a[href^="start"]').forEach(function(a){a.href=a.getAttribute('href').replace(/&size=[\w-]+|$/,'&size='+size)})}
function paint(){var z=size||SHOW;
q('.lvs [data-b]').forEach(function(e){var i=+e.getAttribute('data-b');e.textContent=LV.sale(i+1)?A(LV.b[z][i]):'Ask me'});
q('.lvs [data-u]').forEach(function(e){var i=+e.getAttribute('data-u'),u=LV.care(i+1,z);e.textContent=!LV.sale(i+1)?'Not for sale yet':u===null?'Upkeep optional, quoted for your size':'Upkeep optional, '+A(u)+' a year'});
q('[data-kp]').forEach(function(e){var i=+e.getAttribute('data-kp');e.textContent=!LV.sale(i+1)?'Ask me':size?A(LV.b[z][i]):'Pick a size'})}
function set(z){size=z;go();q('.lv-z button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.z===(K?z:z||SHOW)))});paint();if(z&&moved&&ready)moved.hidden=true;total()}
if(moreBox)moreBox.innerHTML=LV.x.filter(function(x){return !x.off}).map(function(x){return '<label class="k-add"><input type="checkbox" data-x="'+x.k+'"><span>'+x.n+'</span><em>'+(x.from?'from ':'+ ')+A(x.p)+'</em></label>'}).join('');
q('.lv-z button').forEach(function(b){b.addEventListener('click',function(e){set(b.dataset.z);if(!K&&e.isTrusted)carry(b.dataset.z)})});
if(K)d.querySelector('.k-build').addEventListener('change',total);
function load(){var P=new URLSearchParams(location.search);if(!P.get('level')&&!P.get('size')){var h=hashState(),k=kept(),src=h||k;if(src){var D=P.get('design');P=new URLSearchParams(src);if(D)P.set('design',D)}}
var L=/^[1-5]$/.test(P.get('level')||'')?P.get('level'):'',was=P.get('size')||'',z=Z.indexOf(was)>=0?was:was?'':SHOW,mo=(P.get('more')||'').split('.').filter(Boolean),known=LV.x.filter(function(x){return !x.off}).map(function(x){return x.k}),gone=!!P.get('add')||mo.some(function(k){return known.indexOf(k)<0});
design=/^[a-z-]{3,40}$/.test(P.get('design')||'')?P.get('design'):'';
q('input[name=kl]').forEach(function(r){r.checked=r.value===L});q('.k-more input').forEach(function(x){x.checked=x.id==='lvUp'?P.get('upkeep')==='yes':mo.indexOf(x.dataset.x)>=0});window.SHSized=Z.indexOf(was)>=0?was:'';window.SHMoved=!!was&&!z;set(z);
/* the add-on list is folded on phones, unless something in it is picked */
var F=d.getElementById('lvMoreFold');if(F&&(matchMedia('(min-width:960px)').matches||extras().length))F.open=true;
/* old saved choices and shared links: never guess the new size */
if(moved){var m=[];if(was&&!z)m.push('The business sizes have changed. Please pick your number of staff again.');if(gone)m.push('Something you picked before is not sold that way now, so I left it out.');moved.textContent=m.join(' ');moved.hidden=!m.length}}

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
window.SHApplyPick=function(z,l){var r=d.querySelector('input[name=kl][value="'+l+'"]');if(r)r.checked=true;q('.k-more input').forEach(function(c){c.checked=false});set(Z.indexOf(z)>=0?z:size)};
var R=d.getElementById('lvReset');if(R)R.addEventListener('click',function(){ready=true;keep('');try{localStorage.removeItem('sh_compare_v1');localStorage.removeItem('sh_url_estimator_v1');localStorage.removeItem('sh_matcher_v1')}catch(e){}window.SHSite='';var W=d.getElementById('ueUrl');if(W)W.value='';try{history.replaceState(history.state,'',location.pathname)}catch(e){}ready=false;load();ready=true;try{d.dispatchEvent(new CustomEvent('sh:reset'))}catch(e){}d.querySelector('.in-build .lv-z [aria-pressed=true]').focus()})}else set('')})();
