/* The Vines prototype: small, dependency-free behaviour. */
(function(){
  var d=document, root=d.documentElement;
  root.classList.add('js');

  /* Menu */
  var mb=d.querySelector('.menu-btn'), nav=d.getElementById('nav');
  if(mb&&nav){
    mb.addEventListener('click',function(){
      var open=mb.getAttribute('aria-expanded')==='true';
      mb.setAttribute('aria-expanded',String(!open)); nav.classList.toggle('open',!open);
    });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&nav.classList.contains('open')){ mb.click(); mb.focus(); } });
  }

  /* Toast */
  var tEl;
  function toast(msg){
    if(!tEl){ tEl=d.createElement('div'); tEl.className='toast'; tEl.setAttribute('role','status'); tEl.setAttribute('aria-live','polite'); d.body.appendChild(tEl); }
    tEl.innerHTML='<svg class="i" aria-hidden="true"><use href="#i-check"/></svg><span></span>';
    tEl.querySelector('span').textContent=msg;
    requestAnimationFrame(function(){ tEl.classList.add('show'); });
    clearTimeout(tEl._t); tEl._t=setTimeout(function(){ tEl.classList.remove('show'); },4200);
  }
  window.vinesToast=toast;

  /* Dates: no past dates, check-out after check-in */
  function iso(dt){ return dt.toISOString().slice(0,10); }
  var today=new Date(); today.setHours(12);
  d.querySelectorAll('input[type="date"]').forEach(function(i){ i.min=iso(today); });
  /* Date boxes show "e.g. 24/01" until tapped, then open the date picker (shown day/month/year) */
  function asDate(i){ if(i.type!=='date'){ i.type='date'; if(!i.min) i.min=iso(today); } }
  d.querySelectorAll('input[data-date]').forEach(function(i){
    i.addEventListener('focus',function(){ asDate(i); try{ if(i.showPicker) i.showPicker(); }catch(e){} });
    i.addEventListener('blur',function(){ if(!i.value) i.type='text'; });
  });
  function pair(form){
    var a=form.querySelector('[name="checkin"]'), b=form.querySelector('[name="checkout"]');
    if(!a||!b) return;
    a.addEventListener('change',function(){
      if(!a.value) return;
      var n=new Date(a.value+'T12:00:00'); n.setDate(n.getDate()+1);
      asDate(b); b.min=iso(n); if(!b.value||b.value<=a.value) b.value=iso(n);
    });
  }
  d.querySelectorAll('form').forEach(pair);

  /* Prefill book form from the home booking strip */
  var bf=d.getElementById('bookform');
  if(bf){
    var q=new URLSearchParams(location.search);
    ['checkin','checkout','guests'].forEach(function(k){ var v=q.get(k), el=bf.querySelector('[name="'+k+'"]'); if(v&&el){ if(el.hasAttribute('data-date')) asDate(el); el.value=v; } });
    var st=q.get('stay'); if(st){ var r=bf.querySelector('input[name="stay"][value="'+st+'"]'); if(r) r.checked=true; }
    var rm=q.get('room'); if(rm){ var s=bf.querySelector('[name="room"]'); if(s) s.value=rm; }
    function syncStay(){
      var cot=bf.querySelector('input[name="stay"][value="cottage"]').checked;
      var s=bf.querySelector('[name="room"]');
      s.querySelectorAll('option').forEach(function(o){ var isC=o.value==='cottage'; o.hidden=cot?!isC:isC; });
      if(cot) s.value='cottage'; else if(s.value==='cottage') s.value='queen';
      var dog=d.getElementById('dogrow'); if(dog) dog.style.display=cot?'':'none';
    }
    bf.querySelectorAll('input[name="stay"]').forEach(function(r){ r.addEventListener('change',syncStay); });
    syncStay();
  }

  /* Prototype forms */
  d.querySelectorAll('form[data-proto]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(!f.checkValidity()){ f.reportValidity(); return; }
      toast(f.getAttribute('data-proto'));
    });
  });

  /* Tabs (any .tabs[role=tablist]) */
  d.querySelectorAll('[role="tablist"]').forEach(function(list){
    var tabs=[].slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(t,focus){
      tabs.forEach(function(x){
        var on=x===t; x.setAttribute('aria-selected',String(on)); x.tabIndex=on?0:-1;
        var p=d.getElementById(x.getAttribute('aria-controls')); if(p) p.hidden=!on;
      });
      if(focus) t.focus();
      var ev=new CustomEvent('tabchange',{detail:t}); list.dispatchEvent(ev);
    }
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){ pick(t); });
      t.addEventListener('keydown',function(e){
        var k=e.key, j=i;
        if(k==='ArrowRight') j=(i+1)%tabs.length; else if(k==='ArrowLeft') j=(i-1+tabs.length)%tabs.length; else if(k==='Home') j=0; else if(k==='End') j=tabs.length-1; else return;
        e.preventDefault(); pick(tabs[j],true);
      });
    });
  });

  /* Rails + slides: prev/next buttons */
  d.querySelectorAll('[data-rail]').forEach(function(ctrl){
    var rail=d.getElementById(ctrl.getAttribute('data-rail')); if(!rail) return;
    var prev=ctrl.querySelector('[data-dir="-1"]'), next=ctrl.querySelector('[data-dir="1"]'), cnt=ctrl.querySelector('.rv-count');
    function items(){ var sl=rail.querySelectorAll('.slide'); return sl.length?sl:rail.children; }
    function step(){ var c=items()[0]; if(!c) return rail.clientWidth; var gap=parseFloat(getComputedStyle(rail).columnGap)||0; return c.getBoundingClientRect().width+gap; }
    function upd(){
      var max=rail.scrollWidth-rail.clientWidth-2;
      if(prev) prev.disabled=rail.scrollLeft<=2; if(next) next.disabled=rail.scrollLeft>=max;
      if(cnt){ var i=Math.round(rail.scrollLeft/step())+1; var n=items().length, lb=cnt.getAttribute('data-label')||'Photo'; cnt.textContent=lb+' '+Math.min(i,n)+' of '+n; }
    }
    [prev,next].forEach(function(b){ if(b) b.addEventListener('click',function(){ rail.scrollBy({left:step()*+b.getAttribute('data-dir'),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }); });
    rail.addEventListener('scroll',function(){ clearTimeout(rail._t); rail._t=setTimeout(upd,60); },{passive:true});
    addEventListener('resize',upd); upd();
  });

  /* Cottage estimate */
  var calc=d.getElementById('calc');
  if(calc){
    var g=calc.querySelector('[name="guests"]'), n=calc.querySelector('[name="cnights"]'), out=calc.querySelector('output'), note=d.getElementById('calcnote');
    function money(v){ return '$'+v.toLocaleString('en-AU'); }
    function run(){
      var guests=+g.value, nights=+n.value, total, msg, nightly=250+50*(guests-2);
      if(guests===2&&nights>=7){ var w=Math.floor(nights/7), r=nights%7; total=w*1475+r*250; msg=r===0?'Weekly rate for two, '+money(1475)+' a week.':'Weekly rate for two, plus extra nights.'; }
      else { total=nightly*nights; msg=money(nightly)+' a night for '+guests+' guests, '+nights+' nights.'; }
      out.textContent=money(total);
      note.textContent=msg+' Estimate only: holidays and events cost more.';
    }
    g.addEventListener('change',run); n.addEventListener('change',run); run();
  }

  /* Folds that start closed on phones */
  if(matchMedia('(max-width:900px)').matches) d.querySelectorAll('details[data-fold-phone]').forEach(function(x){ x.open=false; });
  else d.querySelectorAll('details[data-fold-phone] summary').forEach(function(sm){ sm.addEventListener('click',function(e){ e.preventDefault(); }); sm.tabIndex=-1; });

  /* Reveal on scroll */
  var rvs=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    rvs.forEach(function(el){ io.observe(el); });
  } else rvs.forEach(function(el){ el.classList.add('in'); });

  /* Design options */
  var KEY='vines-design', btns=[].slice.call(d.querySelectorAll('.dz-btn')), btn=btns[0], pan=d.getElementById('dz');
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ return {}; } }
  function save(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} }
  function apply(o){
    if(o.theme&&o.theme!=='vine') root.setAttribute('data-theme',o.theme); else root.removeAttribute('data-theme');
    if(o.font==='young') root.setAttribute('data-font','young'); else root.removeAttribute('data-font');
    if(o.motion==='off') root.setAttribute('data-motion','off'); else root.removeAttribute('data-motion');
  }
  function sync(o){
    if(!pan) return;
    pan.querySelectorAll('input[name="dz-theme"]').forEach(function(i){ i.checked=i.value===(o.theme||'vine'); });
    pan.querySelectorAll('input[name="dz-font"]').forEach(function(i){ i.checked=i.value===(o.font||'fraunces'); });
    var m=pan.querySelector('input[name="dz-motion"]'); if(m) m.checked=o.motion!=='off';
  }
  var state=load(); apply(state); sync(state);
  if(btn&&pan){
    function close(){ pan.hidden=true; btns.forEach(function(b){ b.setAttribute('aria-expanded','false'); }); }
    btns.forEach(function(b){ b.addEventListener('click',function(){ btn=b; var o=pan.hidden; pan.hidden=!o; btns.forEach(function(x){ x.setAttribute('aria-expanded',String(o)); }); if(o) pan.querySelector('input').focus(); }); });
    pan.querySelector('.dz-close').addEventListener('click',function(){ close(); btn.focus(); });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!pan.hidden){ close(); btn.focus(); } });
    pan.addEventListener('change',function(e){
      var t=e.target;
      if(t.name==='dz-theme') state.theme=t.value;
      if(t.name==='dz-font') state.font=t.value;
      if(t.name==='dz-motion') state.motion=t.checked?'on':'off';
      apply(state); save(state);
    });
    pan.querySelector('[data-reset]').addEventListener('click',function(){ state={}; save(state); apply(state); sync(state); toast('Back to the standard design.'); });
  }
})();
