/* Studio Hull forms.
   THE ONE SETTING. Leave it empty and nothing is ever sent: visitors save their answers as a PDF.
   To switch sending on, paste the Web3Forms access key between the quotes. Every form, and the wording around it, follows. */
var SH_SEND='';
(function(){var d=document,ON=!!SH_SEND,f=d.getElementById('quote'),B=d.getElementById('brief');
if(ON){[].forEach.call(d.querySelectorAll('[data-on]'),function(x){x.textContent=x.dataset.on});[].forEach.call(d.querySelectorAll('[data-req-on]'),function(x){x.required=true});[].forEach.call(d.querySelectorAll('.gf'),function(x){x.remove()})}

/* ---------- a small PDF writer: A4, Helvetica, selectable text ---------- */
var W0=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
W1=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584],
CP={'\u20ac':128,'\u2026':133,'\u2018':145,'\u2019':146,'\u201c':147,'\u201d':148,'\u2022':149,'\u2013':150,'\u2014':151,'\u2122':153},
code=function(c){var n=c.charCodeAt(0);return CP[c]||((n>=32&&n<127)||(n>=160&&n<256)?n:0)},
plain=function(s){return String(s).normalize('NFC').replace(/\t/g,' ').replace(/[\u2010\u2011\u2212]/g,'-')},
fits=function(s){return plain(s).split('').every(function(c){return c==='\n'||code(c)})},
wide=function(s,b,z){var t=0;s.split('').forEach(function(c){var n=code(c);t+=n>=32&&n<127?(b?W1:W0)[n-32]:n===150||n===145||n===146?556:n===151||n===133||n===153?1000:667});return t*z/1000},
wrap=function(s,b,z,w){var o=[];plain(s).split('\n').forEach(function(p){var l='';p.split(' ').forEach(function(k){while(wide(k,b,z)>w){var i=1;while(wide(k.slice(0,i+1),b,z)<=w)i++;if(l){o.push(l);l=''}o.push(k.slice(0,i));k=k.slice(i)}var t=l?l+' '+k:k;if(wide(t,b,z)>w){o.push(l);l=k}else l=t});o.push(l)});return o},
esc=function(s){return s.split('').map(function(c){var n=code(c)||63;return n===40||n===41||n===92?'\\'+c:String.fromCharCode(n)}).join('')};
/* S: [['Heading',[['Label','Answer'],...]],...] */
function pdf(title,sub,S){var P=[],o,y,L=56,R=539,T=170,ink='0.09 0.13 0.15',grey='0.33 0.39 0.42',teal='0.03 0.33 0.36',
put=function(s,x,b,z,c){o.push('BT /'+(b?'B':'H')+' '+z+' Tf '+c+' rg '+x+' '+y.toFixed(1)+' Td ('+esc(s)+') Tj ET')},
rule=function(c,w,at){o.push(c+' RG '+w+' w '+L+' '+at.toFixed(1)+' m '+R+' '+at.toFixed(1)+' l S')},
page=function(){o=[];P.push(o);y=786};
page();o.push(teal+' rg 0 806 595 36 re f 0.98 0.78 0.16 rg 0 802 595 4 re f');y=819;put('Studio Hull',L,1,13,'1 1 1');
y=760;wrap(title,1,23,R-L).forEach(function(l){put(l,L,1,23,ink);y-=28});wrap(sub,0,11,R-L).forEach(function(l){put(l,L,0,11,grey);y-=16});y-=12;
S.forEach(function(s){var rows=s[1].filter(function(r){return r[1]!==''&&r[1]!=null});if(!rows.length)return;if(y<130)page();
y-=6;put(s[0],L,1,14,teal);y-=9;rule('0.03 0.33 0.36',1,y);y-=19;
rows.forEach(function(r){var a=wrap(r[0],1,10.5,T-L-12),v=wrap(r[1],0,11,R-T),n=Math.max(a.length,v.length);if(y-Math.min(n,3)*15<60)page();
for(var i=0;i<n;i++){if(y<60)page();if(a[i])put(a[i],L,1,10.5,grey);if(v[i])put(v[i],T,0,11,ink);y-=15}y+=4;rule('0.86 0.89 0.89',.5,y);y-=17});y-=8});
var N=[],add=function(s){N.push(s);return N.length};add('<</Type/Catalog/Pages 2 0 R/Lang(en-AU)>>');add('');add('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');add('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>');add('<</Title('+esc(plain(title).replace(/\n/g,' '))+')/Author(Studio Hull)>>');
var K=P.map(function(q,i){o=q;y=34;put('Page '+(i+1)+' of '+P.length,L,0,9,grey);var s=q.join('\n'),c=add('<</Length '+s.length+'>>stream\n'+s+'\nendstream');return add('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</H 3 0 R/B 4 0 R>>>>/Contents '+c+' 0 R>>')});
N[1]='<</Type/Pages/Count '+K.length+'/Kids['+K.map(function(k){return k+' 0 R'}).join(' ')+']>>';
var out='%PDF-1.4\n',X=[];N.forEach(function(s,i){X.push(out.length);out+=(i+1)+' 0 obj\n'+s+'\nendobj\n'});var at=out.length;
out+='xref\n0 '+(N.length+1)+'\n0000000000 65535 f \n'+X.map(function(n){return ('000000000'+n).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<</Size '+(N.length+1)+'/Root 1 0 R/Info 5 0 R>>\nstartxref\n'+at+'\n%%EOF';
var U=new Uint8Array(out.length);for(var i=0;i<out.length;i++)U[i]=out.charCodeAt(i);return U}
function words(title,sub,S){return title+'\n'+sub+'\n'+S.map(function(s){var r=s[1].filter(function(x){return x[1]!==''&&x[1]!=null});return r.length?'\n'+s[0].toUpperCase()+'\n'+r.map(function(x){return x[0]+': '+(String(x[1]).indexOf('\n')<0?'':'\n')+x[1]}).join('\n')+'\n':''}).join('')}
/* Letters a plain PDF cannot hold (for example Chinese) go in a text document, so no answer is lost. */
function save(name,title,sub,S){var t=words(title,sub,S),ok=fits(t),a=d.createElement('a'),u=URL.createObjectURL(ok?new Blob([pdf(title,sub,S)],{type:'application/pdf'}):new Blob(['\ufeff'+t.replace(/\n/g,'\r\n')],{type:'text/plain;charset=utf-8'}));
a.href=u;a.download=name+(ok?'.pdf':'.txt');d.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);return a.download}
function slug(s){return s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'my'}
function today(){return new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'})}

/* ---------- checking the answers ---------- */
function fault(x,m){var P=x.closest('label')||x.parentNode,E=P.querySelector('.ferr');if(m){if(!E){E=d.createElement('span');E.className='ferr';E.setAttribute('role','alert');E.id='err-'+x.name;P.appendChild(E)}E.textContent=m;x.setAttribute('aria-invalid','true');x.setAttribute('aria-describedby',E.id)}else{if(E)E.remove();x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')}}
function valid(F){var bad=null;[].forEach.call(F.elements,function(x){if(!x.name||x.name==='botcheck'||/^(radio|checkbox|hidden|submit|button)$/.test(x.type))return;var t=(x.value||'').trim(),m='';
if(x.required&&!t)m=(x.dataset.l||x.closest('label').firstChild.textContent.trim())+' is required.';
else if(t&&x.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t))m='Please check the email address.';
fault(x,m);if(m&&!bad)bad=x});
var ph=F.elements.Phone||F.elements.phone,em=F.elements.Email||F.elements.email;
/* once sending is on, a request with no way to answer it is no use to anyone */
if(ON&&!bad&&ph&&em&&!ph.value.trim()&&!em.value.trim()){bad=ph;fault(ph,'Please give a phone number or an email address, so we can answer you.')}
if(bad){var D=bad.closest('details');if(D)D.open=true;bad.focus()}return !bad}
d.addEventListener('input',function(e){var x=e.target;if(x.getAttribute&&x.getAttribute('aria-invalid')&&(x.value||'').trim())fault(x,'')});

/* ---------- the written-up copy, shown on the page ---------- */
function show(m,head,note,file,title,sub,S){var b=d.createElement('div'),h=d.createElement('h3'),n=d.createElement('p'),p=d.createElement('pre'),r=d.createElement('p'),t=words(title,sub,S);
b.className='kept';b.tabIndex=-1;h.textContent=head;n.textContent=note;p.textContent=t;r.className='acts';
[['Save as a PDF',function(x){var g=save(file,title,sub,S);x.textContent='Saved';n.textContent=note+' Saved to your downloads as '+g+'.'}],
['Copy it',function(x){var no=function(){var g=getSelection(),q=d.createRange();q.selectNodeContents(p);g.removeAllRanges();g.addRange(q);x.textContent='Selected, now copy'};if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){x.textContent='Copied'},no);else no()}]].forEach(function(z,i){var x=d.createElement('button');x.type='button';x.className=i?'btn ghost':'btn';x.textContent=z[0];x.addEventListener('click',function(){z[1](x)});r.appendChild(x)});
b.append(h,n,r,p);m.textContent='';m.appendChild(b);b.focus()}
function send(o,subject){o.access_key=SH_SEND;o.subject=subject;return fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(o)}).then(function(r){return r.json()}).then(function(j){if(!j.success)throw 0})}
var NOT='It has not been sent to us. Save it or copy it to keep it.',FAIL='Sorry, it could not be sent just now. Your answers are safe below: save or copy them, then try again later.';

/* ---------- contact, and the website check ---------- */
if(f)new URLSearchParams(location.search).forEach(function(v,k){if(k!=='botcheck'&&f.elements[k])f.elements[k].value=v});
if(f)f.addEventListener('submit',function(e){e.preventDefault();var m=d.getElementById('qmsg'),o={},rows=[],bt=f.querySelector('[type=submit]');if(f.botcheck.value)return;
if(!valid(f)){m.textContent='Please check the fields marked above.';return}
[].forEach.call(f.elements,function(x){if(x.name&&x.name!=='botcheck'&&x.value.trim()){o[x.name]=x.value.trim();rows.push([x.dataset.t||x.dataset.l||x.closest('label').firstChild.textContent.trim(),x.value.trim()])}});
var chk=f.dataset.subj,title=chk?'Website check request':'Quote request',S=[['Your request',rows]],sub='Written up '+today(),file=slug(o.Name||o.Company||'studio-hull')+(chk?'-website-check':'-quote-request'),
keep=function(n){show(m,'Your request is written up.',n,file,title,sub,S)};
if(!ON){keep(NOT);return}
m.textContent='Sending...';bt.disabled=true;send(o,title+(o.Name?': '+o.Name:'')).then(function(){m.textContent='Thank you. Your request has been sent.';f.reset()},function(){keep(FAIL)}).then(function(){bt.disabled=false})});

/* ---------- the project brief ---------- */
if(B){var bm=d.getElementById('bmsg'),sv=d.getElementById('briefsave'),colourWords=function(hex){if(!/^#[0-9a-f]{6}$/i.test(hex||''))return hex||'';var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),M=Math.max(r,g,b)/255,m=Math.min(r,g,b)/255,l=(M+m)/2,df=M-m,s=df?df/(1-Math.abs(2*l-1)):0,h=0;if(df){h=M===r/255?((g/255-b/255)/df+(g<b?6:0)):M===g/255?((b/255-r/255)/df+2):((r/255-g/255)/df+4);h*=60}var nm=l<0.16?'Charcoal / near black':l>0.88?'Off-white':s<0.12?(l<0.45?'Dark grey':l<0.7?'Grey':'Light grey'):(h<18||h>=342?'Red':h<42?'Orange':h<65?'Yellow / gold':h<162?'Green':h<202?'Teal':h<255?'Blue':h<295?'Indigo':'Berry');var shade=s>=0.12?(l<0.32?'Dark ':l>0.68?'Light ':''):'';return (shade+nm).replace(/^./,function(c){return c.toUpperCase()})+' ('+hex+')'},go=function(){if(B.elements.botcheck.value)return;if(!valid(B)){bm.textContent='Please check the fields marked above.';return}
var v=function(n){return B.elements[n].value.trim()},w=window.briefWants?briefWants():{},lv=B.querySelector('[name=tier]:checked'),list=function(a){return (a||[]).join('\n')},est=w.estimate||{},
S=[['Your business',[['Business name',v('name')],['What you do',v('tagline')],['Your headline',v('headline')],['About you',v('intro')],['Year you started',v('since')],['Areas you work in',v('areas')]]],
['How customers reach you',[['Phone',v('phone')],['Email',v('email')],['Website',v('domain')]]],
['Your colours',[['Main colour',colourWords(v('primary'))],['Highlight colour',colourWords(v('accent'))]]],
['Services, work and locations',[['Services',v('services')],['Past projects',v('projects')],['Branches or yards',v('branches')]]],
['Size, level and price',[['Business size',w.size||'Not picked yet'],['Level',lv?lv.parentNode.textContent.trim():''],['Phone app',B.elements.app.checked?'Yes':'No'],['Add-ons',list(w.addons)],['Extras',list(w.extras)],['Design you picked',w.design?w.design.name:''],['Starting price',est.build?est.build+', nothing added for GST':''],['Upkeep',est.upkeep||'']]],
['Next',[['Keep with this',"Your logo and your own photos. We will ask for both."]]]],
title='Project brief: '+v('name'),sub='Written up '+today()+' at the Studio Hull website',file=slug(v('name'))+'-project-brief';
if(!ON){var g=save(file,title,sub,S);show(bm,'Your brief is saved.','Look in your downloads for '+g+'. You can open it, read it and print it. It has not been sent to us.',file,title,sub,S);return}
bm.textContent='Sending...';sv.disabled=true;send({name:v('name'),email:v('email'),phone:v('phone'),message:words(title,sub,S)},title).then(function(){show(bm,'Thank you. Your brief has been sent.','Keep a copy for yourself.',file,title,sub,S)},function(){show(bm,'Your brief is written up.',FAIL,file,title,sub,S)}).then(function(){sv.disabled=false})};
B.addEventListener('submit',function(e){e.preventDefault();go()});sv.addEventListener('click',go)}
})();
