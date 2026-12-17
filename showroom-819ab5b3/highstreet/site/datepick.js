/* Studio Hull shared day/month date picker (master, 17 Dec 2026).
   Turns every input[data-date] into a calendar button: shows "Fri 18 Dec", opens a month grid (Mon first, en-AU).
   The form still sends the field's name as dd/mm. A pair (check-in, check-out) keeps check-out after check-in. */
(function(){
  var D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function day0(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
  function add(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x;}
  function pretty(d){return D[d.getDay()]+' '+d.getDate()+' '+M[d.getMonth()];}
  function ddmm(d){return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2);}
  function parse(v,today){var m=/^(\d{1,2})\/(\d{1,2})/.exec(v||'');if(!m)return null;var d=new Date(today.getFullYear(),+m[2]-1,+m[1]);if(d<today)d.setFullYear(d.getFullYear()+1);return d;}
  var icon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  var open=null;
  function close(){if(open){open.pop.hidden=true;open.btn.setAttribute('aria-expanded','false');open=null;}}
  document.addEventListener('click',function(e){if(open&&!open.wrap.contains(e.target))close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  function init(){
    var today=day0(new Date()), all=[].slice.call(document.querySelectorAll('input[data-date]'));
    var forms=all.map(function(x){return x.form||x.closest('form')||document.body;});
    var pickers=all.map(function(inp,i){
      var name=inp.name, ph=inp.getAttribute('placeholder')||'', idx=all.filter(function(x,j){return forms[j]===forms[i];}).indexOf(inp);
      var start=parse(inp.value,today)||add(today,idx*2);
      var wrap=document.createElement('span'); wrap.className='dp';
      var btn=document.createElement('button'); btn.type='button'; btn.className='dp-btn'; btn.setAttribute('aria-haspopup','dialog'); btn.setAttribute('aria-expanded','false');
      if(inp.id){btn.id=inp.id;}
      var hid=document.createElement('input'); hid.type='hidden'; hid.name=name;
      var pop=document.createElement('div'); pop.className='dp-pop'; pop.hidden=true; pop.setAttribute('role','dialog'); pop.setAttribute('aria-label','Choose a date');
      wrap.appendChild(btn); wrap.appendChild(hid); wrap.appendChild(pop);
      inp.parentNode.replaceChild(wrap,inp);
      var p={wrap:wrap,btn:btn,hid:hid,pop:pop,form:forms[i],idx:idx,val:start,view:new Date(start.getFullYear(),start.getMonth(),1),min:today};
      function set(d){p.val=d;btn.innerHTML='<span class="dp-v">'+pretty(d)+'</span>'+icon;btn.setAttribute('aria-label',(ph?'':'')+'Date: '+pretty(d)+'. Change');hid.value=ddmm(d);}
      p.set=set; set(start);
      function draw(){
        var y=p.view.getFullYear(),m=p.view.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
        var h='<div class="dp-h"><button type="button" class="dp-nav" data-n="-1" aria-label="Previous month">&lsaquo;</button><b>'+ML[m]+' '+y+'</b><button type="button" class="dp-nav" data-n="1" aria-label="Next month">&rsaquo;</button></div><div class="dp-g">';
        ['Mo','Tu','We','Th','Fr','Sa','Su'].forEach(function(w){h+='<span class="dp-w">'+w+'</span>';});
        for(var k=0;k<first;k++)h+='<span></span>';
        for(var d=1;d<=n;d++){var dt=new Date(y,m,d),off=dt<p.min,sel=+dt===+p.val;
          h+='<button type="button" class="dp-d'+(sel?' on':'')+'" data-d="'+d+'"'+(off?' disabled':'')+' aria-label="'+pretty(dt)+'">'+d+'</button>';}
        pop.innerHTML=h+'</div>';
      }
      pop.addEventListener('click',function(e){e.stopPropagation();var b=e.target.closest('button');if(!b)return;
        if(b.dataset.n){p.view=new Date(p.view.getFullYear(),p.view.getMonth()+(+b.dataset.n),1);draw();return;}
        if(b.dataset.d){set(new Date(p.view.getFullYear(),p.view.getMonth(),+b.dataset.d));close();btn.focus();
          var out=pickers.filter(function(q){return q.form===p.form&&q.idx===p.idx+1;})[0];
          if(out){out.min=add(p.val,1);if(out.val<=p.val)out.set(add(p.val,2));}}});
      btn.addEventListener('click',function(e){e.stopPropagation();if(open===p){close();return;}close();p.view=new Date(p.val.getFullYear(),p.val.getMonth(),1);draw();pop.hidden=false;btn.setAttribute('aria-expanded','true');open=p;});
      return p;
    });
    var q=new URLSearchParams(location.search);
    pickers.forEach(function(p){var v=q.get(p.hid.name);var d=v&&parse(v,today);if(d)p.set(d);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
