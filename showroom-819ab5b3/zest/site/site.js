/* ZEST Pastries prototype: shared behaviour */
(function(){
  var doc=document.documentElement,KEY='zest-design';
  var MIXES=[{id:'lemon',name:'Espresso and Lemon',c:['#3A2A22','#E4C34B','#C99A62','#F5EBD3']},{id:'rind',name:'Crust and Marigold',c:['#4A2E1D','#E0A82E','#B98550','#F6ECD6']},{id:'teal',name:'Deco Teal and Lemon',c:['#1F4A48','#E4C34B','#C99A62','#F3EBD5']},{id:'honey',name:'Slate and Honey',c:['#3F4448','#DDAE3C','#B79A78','#F4EBDA']}];
  var FONTS=[{id:'josefin',name:'Josefin Sans',f:'Josefin Sans'},{id:'gelasio',name:'Gelasio',f:'Gelasio'}];
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function apply(s){
    if(s.mix&&s.mix!=='lemon')doc.setAttribute('data-mix',s.mix);else doc.removeAttribute('data-mix');
    if(s.font==='gelasio')doc.setAttribute('data-font','gelasio');else doc.removeAttribute('data-font');
    doc.classList.toggle('still',s.motion===false);
  }
  var state=load();apply(state);
  function ready(f){if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    var top=document.querySelector('.top'),mb=document.querySelector('.menubtn');
    if(mb){mb.addEventListener('click',function(){var o=top.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu')});
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&top.classList.contains('open')){top.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}})}
    var toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);
    var tt;function say(m){toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},6000)}
    function closedDay(hid){var m=/^(\d{2})\/(\d{2})$/.exec(hid&&hid.value||'');if(!m)return false;var n=new Date();var d=new Date(n.getFullYear(),+m[2]-1,+m[1]);if(d<new Date(n.getFullYear(),n.getMonth(),n.getDate()))d.setFullYear(d.getFullYear()+1);return d.getDay()===0||d.getDay()===1}
    document.querySelectorAll('form[data-proto]').forEach(function(f){
      f.addEventListener('submit',function(e){
        e.preventDefault();
        if(!f.checkValidity()){f.reportValidity();return}
        var pk=f.querySelector('input[name=pickup]');
        if(pk&&closedDay(pk)){say('We are closed on Sundays and Mondays. Please pick a day from Tuesday to Saturday.');return}
        var n=((f.querySelector('[name=name]')||{}).value||'').split(' ')[0];
        say(f.getAttribute('data-proto')+(n?' Thanks, '+n+'.':''));
      });
    });
    var rv=document.querySelectorAll('.rv');
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});rv.forEach(function(el){io.observe(el)})}else rv.forEach(function(el){el.classList.add('in')});
    /* highlight today's hours (Tue-Fri, Sat; Sun and Mon closed) */
    var d=new Date().getDay(),key=(d===0)?'sun':(d===1)?'mon':(d===6)?'sat':'tuefri';
    var row=document.querySelector('[data-day="'+key+'"]');if(row)row.classList.add('today');
    document.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});
    /* design options */
    var btns=[].slice.call(document.querySelectorAll('.dz-btn')),p=document.createElement('div');p.className='dz';p.id='dz';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','Design options');
    var h='<button type="button" class="dz-x" aria-label="Close design options"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Design options</h2><p>Try a different look. Your pick is saved on this device.</p><h3>Colour mix</h3><div class="opts">';
    MIXES.forEach(function(x){h+='<button type="button" class="o" data-mix="'+x.id+'"><span class="sw">'+x.c.map(function(c){return '<i style="background:'+c+'"></i>'}).join('')+'</span>'+x.name+'</button>'});
    h+='</div><h3>Heading font</h3><div class="opts">';
    FONTS.forEach(function(x){h+='<button type="button" class="o" data-font="'+x.id+'" style="font-family:\''+x.f+'\',serif;font-weight:700">'+x.name+'</button>'});
    h+='</div><h3>Photo motion</h3><div class="opts"><button type="button" class="o" data-motion="on">Slow drift on</button><button type="button" class="o" data-motion="off">Motion off</button></div><button type="button" class="reset">Back to standard</button>';
    p.innerHTML=h;document.body.appendChild(p);
    function sync(){p.querySelectorAll('[data-mix]').forEach(function(b){b.setAttribute('aria-pressed',String((state.mix||'lemon')===b.dataset.mix))});p.querySelectorAll('[data-font]').forEach(function(b){b.setAttribute('aria-pressed',String((state.font||'josefin')===b.dataset.font))});p.querySelectorAll('[data-motion]').forEach(function(b){b.setAttribute('aria-pressed',String((state.motion===false?'off':'on')===b.dataset.motion))})}
    sync();var last=null;
    function setX(){btns.forEach(function(b){b.setAttribute('aria-expanded',String(!p.hidden))})}
    btns.forEach(function(b){b.addEventListener('click',function(){last=b;p.hidden=!p.hidden;setX();if(!p.hidden)p.querySelector('button').focus()})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){p.hidden=true;setX();if(last)last.focus()}});
    p.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('dz-x')){p.hidden=true;setX();if(last)last.focus();return}
      if(b.dataset.mix)state.mix=b.dataset.mix;if(b.dataset.font)state.font=b.dataset.font;if(b.dataset.motion)state.motion=b.dataset.motion==='on';if(b.classList.contains('reset'))state={};
      save(state);apply(state);sync()});
  });
})();
