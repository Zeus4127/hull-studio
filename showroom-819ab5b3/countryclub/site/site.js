/* Country Club Hotel Motel prototype: shared behaviour */
(function(){
  var doc=document.documentElement,KEY='ccl-design';
  var MIXES=[
    {id:'petrol',name:'Petrol and oxblood',c:['#1F4A4F','#6B1E22','#B88A3E']},
    {id:'claret',name:'Slate and claret',c:['#2F4550','#7A2133','#B88A3E']},
    {id:'cellar',name:'Bottle green and oxblood',c:['#2B4B3C','#6E2328','#B88A3E']},
    {id:'saddle',name:'Saddle brown and teal',c:['#3E2D24','#1F5A5E','#B88A3E']}
  ];
  var FONTS=[{id:'bricolage',name:'Bricolage Grotesque',f:'Bricolage Grotesque'},{id:'serif',name:'DM Serif Display',f:'DM Serif Display'}];
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function apply(s){
    if(s.mix&&s.mix!=='petrol')doc.setAttribute('data-mix',s.mix);else doc.removeAttribute('data-mix');
    if(s.font==='serif')doc.setAttribute('data-font','serif');else doc.removeAttribute('data-font');
    doc.classList.toggle('still',s.motion===false);
  }
  var state=load();apply(state);
  function ready(f){if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    /* phone menu */
    var side=document.querySelector('.side'),mb=document.querySelector('.menubtn');
    function setMenu(o){side.classList.toggle('open',o);mb.setAttribute('aria-expanded',String(o));mb.setAttribute('aria-label',o?'Close site menu':'Open site menu')}
    if(mb&&side){
      mb.addEventListener('click',function(){setMenu(!side.classList.contains('open'))});
      document.querySelectorAll('[data-openmenu]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();window.scrollTo(0,0);setMenu(true)})});
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&side.classList.contains('open')){setMenu(false);mb.focus()}});
    }
    /* toast */
    var toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);
    var tt;function say(m){toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},5200)}
    document.querySelectorAll('[data-toast]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();say(b.getAttribute('data-toast'))})});
    document.querySelectorAll('form[data-proto]').forEach(function(f){
      f.addEventListener('submit',function(e){e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}
        var n=(f.querySelector('[name=name]')||{}).value||'';
        say('Prototype: this would send your '+f.getAttribute('data-proto')+' to the Country Club'+(n?' for '+n.split(' ')[0]:'')+'. They would reply by phone.');
        f.reset();});
    });
    /* menu tabs */
    var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
    function pick(t,focus){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;var p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on});if(focus)t.focus()}
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){pick(t)});
      t.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowRight')n=tabs[(i+1)%tabs.length];if(k==='ArrowLeft')n=tabs[(i+tabs.length-1)%tabs.length];if(n){e.preventDefault();pick(n,true)}});
    });
    if(location.hash){var h=tabs.filter(function(t){return '#'+t.getAttribute('aria-controls')===location.hash})[0];if(h)pick(h)}
    /* open now + today (Brisbane time) */
    var parts={};try{new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Brisbane',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date()).forEach(function(p){parts[p.type]=p.value})}catch(e){}
    var dn={Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6,Sun:7}[parts.weekday],hr=(+parts.hour%24)+(+parts.minute)/60;
    if(dn){
      var opens=dn===7?8:10,isOpen=hr>=opens,txt=isOpen?'Open now until midnight':'Opens today at '+opens+'am';
      document.querySelectorAll('[data-open]').forEach(function(el){el.textContent=txt;var d=el.parentNode.querySelector('.dot');if(d)d.classList.toggle('shut',!isOpen)});
      document.querySelectorAll('.day[data-dow]').forEach(function(d){if(+d.getAttribute('data-dow')===dn)d.classList.add('today')});
    }
    /* reveal */
    var rv=document.querySelectorAll('.rv');
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});rv.forEach(function(el){io.observe(el)})}else rv.forEach(function(el){el.classList.add('in')});
    document.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});
    /* design options */
    var btns=[].slice.call(document.querySelectorAll('.dzb'));
    var p=document.createElement('div');p.className='dz';p.id='dz';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','Design options');
    var h='<button type="button" class="x" aria-label="Close design options"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Design options</h2><p>Try another look. Your pick is saved on this device.</p><h3>Colour mix</h3><div class="opts">';
    MIXES.forEach(function(x){h+='<button type="button" class="o" data-mix="'+x.id+'"><span class="sw">'+x.c.map(function(c){return '<i style="background:'+c+'"></i>'}).join('')+'</span>'+x.name+'</button>'});
    h+='</div><h3>Heading font</h3><div class="opts">';
    FONTS.forEach(function(x){h+='<button type="button" class="o" data-font="'+x.id+'" style="font-family:\''+x.f+'\',serif;font-size:.95rem">'+x.name+'</button>'});
    h+='</div><h3>Photo motion</h3><div class="opts"><button type="button" class="o" data-motion="on">On</button><button type="button" class="o" data-motion="off">Off</button></div><button type="button" class="reset">Back to standard</button>';
    p.innerHTML=h;document.body.appendChild(p);
    function sync(){
      p.querySelectorAll('[data-mix]').forEach(function(b){b.setAttribute('aria-pressed',String((state.mix||'petrol')===b.dataset.mix))});
      p.querySelectorAll('[data-font]').forEach(function(b){b.setAttribute('aria-pressed',String((state.font||'bricolage')===b.dataset.font))});
      p.querySelectorAll('[data-motion]').forEach(function(b){b.setAttribute('aria-pressed',String((state.motion===false?'off':'on')===b.dataset.motion))});
    }
    sync();var last=null;
    function setX(){btns.forEach(function(b){b.setAttribute('aria-expanded',String(!p.hidden))})}
    btns.forEach(function(b){b.addEventListener('click',function(){last=b;p.hidden=!p.hidden;setX();if(!p.hidden)p.querySelector('.o').focus()})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){p.hidden=true;setX();if(last)last.focus()}});
    p.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('x')){p.hidden=true;setX();if(last)last.focus();return}
      if(b.dataset.mix)state.mix=b.dataset.mix;if(b.dataset.font)state.font=b.dataset.font;if(b.dataset.motion)state.motion=b.dataset.motion==='on';
      if(b.classList.contains('reset'))state={};save(state);apply(state);sync()});
  });
})();
