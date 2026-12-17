/* High Street Motor Inn prototype — shared behaviour */
(function(){
  var doc=document.documentElement;
  var KEY='hsmi-design';
  var MIXES=[
    {id:'ember',name:'Ember & Saddle',c:['#9B2F1F','#7A4B2A','#F4EBDD']},
    {id:'redgum',name:'Red Gum & Granite',c:['#8A2C24','#5E5A52','#F1ECE4']},
    {id:'shiraz',name:'Shiraz & Oak',c:['#7E2330','#BF9469','#F3E9DF']},
    {id:'iron',name:'Branding Iron',c:['#A3471F','#3A2418','#F2E6D3']}
  ];
  var FONTS=[{id:'barlow',name:'Barlow Condensed'},{id:'oswald',name:'Oswald'}];

  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function apply(s){
    if(s.mix&&s.mix!=='ember')doc.setAttribute('data-mix',s.mix);else doc.removeAttribute('data-mix');
    if(s.font==='oswald')doc.setAttribute('data-font','oswald');else doc.removeAttribute('data-font');
    doc.classList.toggle('still',s.motion===false);
  }
  var state=load(); apply(state);

  function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}

  ready(function(){
    /* Mobile menu */
    var side=document.querySelector('.side'), mb=document.querySelector('.menubtn');
    if(mb&&side){
      mb.addEventListener('click',function(){var o=side.classList.toggle('open');mb.setAttribute('aria-expanded',o?'true':'false');mb.setAttribute('aria-label',o?'Close menu':'Open menu')});
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&side.classList.contains('open')){side.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});
      side.querySelectorAll('.drawer a').forEach(function(a){a.addEventListener('click',function(){side.classList.remove('open');mb.setAttribute('aria-expanded','false')})});
    }

    /* Toast */
    var toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);
    var tt;function say(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},5200)}
    window.hsSay=say;

    /* Forms (prototype) */
    document.querySelectorAll('form[data-proto]').forEach(function(f){
      f.addEventListener('submit',function(e){
        e.preventDefault();
        if(!f.checkValidity()){f.reportValidity();return}
        var n=(f.querySelector('[name=name]')||{}).value||'';
        say('Prototype: this would send your '+f.getAttribute('data-proto')+' to the front desk'+(n?' for '+n.split(' ')[0]:'')+'. We would reply by phone or email.');
        f.reset(); setDates();
      });
    });
    /* Date fields: no past dates */
    function setDates(){
      var d=new Date(); var iso=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
      document.querySelectorAll('input[type=date]').forEach(function(i){i.min=iso});
    }
    setDates();
    /* Check-in day/month: add the slash as people type */
    var fin=document.getElementById('f-in');
    if(fin){fin.addEventListener('input',function(e){var v=fin.value.replace(/[^0-9]/g,'').slice(0,4);if(e.inputType&&e.inputType.indexOf('delete')===0)return;fin.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v;});}
    /* Pre-select room from ?room= */
    var m=location.search.match(/[?&]room=([a-z-]+)/), sel=document.getElementById('f-room');
    if(m&&sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].value===m[1]){sel.selectedIndex=i}}}

    /* Scroll strips with buttons */
    document.querySelectorAll('[data-strip]').forEach(function(w){
      var s=w.querySelector('.strip,.belt,.ways');
      w.querySelectorAll('[data-dir]').forEach(function(b){
        b.addEventListener('click',function(){
          var first=s.children[0], gap=parseFloat(getComputedStyle(s).columnGap)||12, one=first?first.getBoundingClientRect().width+gap:300, step=Math.max(one,Math.round((s.clientWidth+gap)/one)*one);
          s.scrollBy({left:step*(+b.getAttribute('data-dir')),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        });
      });
    });

    /* Reveal on scroll */
    var rv=document.querySelectorAll('.rv');
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
      rv.forEach(function(el){io.observe(el)});
    } else rv.forEach(function(el){el.classList.add('in')});

    /* Year */
    document.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});

    /* Design options panel */
    var btns=[].slice.call(document.querySelectorAll('.dz-btn'));
    var p=document.createElement('div');p.className='dz';p.id='dz';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','Design options');
    var h='<button type="button" class="dz-x" aria-label="Close design options"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Design options</h2><p>Try a different look. Your choice is saved on this device.</p><h3>Colour mix</h3><div class="opts">';
    MIXES.forEach(function(x){h+='<button type="button" class="o" data-mix="'+x.id+'"><span class="sw">'+x.c.map(function(c){return '<i style="background:'+c+'"></i>'}).join('')+'</span>'+x.name+'</button>'});
    h+='</div><h3>Heading font</h3><div class="opts">';
    FONTS.forEach(function(x){h+='<button type="button" class="o" data-font="'+x.id+'" style="font-family:'+(x.id==='oswald'?'Oswald':'Barlow Condensed')+';font-size:1.05rem;text-transform:uppercase;font-weight:700">'+x.name+'</button>'});
    h+='</div><h3>Photo motion</h3><div class="opts"><button type="button" class="o" data-motion="on">On</button><button type="button" class="o" data-motion="off">Off</button></div><button type="button" class="reset">Back to standard</button>';
    p.innerHTML=h; document.body.appendChild(p);
    function sync(){
      p.querySelectorAll('[data-mix]').forEach(function(b){b.setAttribute('aria-pressed',String((state.mix||'ember')===b.getAttribute('data-mix')))});
      p.querySelectorAll('[data-font]').forEach(function(b){b.setAttribute('aria-pressed',String((state.font||'barlow')===b.getAttribute('data-font')))});
      p.querySelectorAll('[data-motion]').forEach(function(b){b.setAttribute('aria-pressed',String((state.motion===false?'off':'on')===b.getAttribute('data-motion')))});
    }
    sync();
    var last=null;
    function setX(){btns.forEach(function(b){b.setAttribute('aria-expanded',String(!p.hidden))})}
    btns.forEach(function(b){b.addEventListener('click',function(){last=b;p.hidden=!p.hidden;setX();if(!p.hidden){var f=p.querySelector('button');if(f)f.focus()}})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){p.hidden=true;setX();if(last)last.focus()}});
    p.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b)return;
      if(b.classList.contains('dz-x')){p.hidden=true;setX();if(last)last.focus();return}
      if(b.dataset.mix)state.mix=b.dataset.mix;
      if(b.dataset.font)state.font=b.dataset.font;
      if(b.dataset.motion)state.motion=b.dataset.motion==='on';
      if(b.classList.contains('reset'))state={};
      save(state);apply(state);sync();
    });
  });
})();
