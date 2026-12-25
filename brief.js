/* The brief: picks up the size, level and extras chosen in the price builder. Prices come from levels.js. */
(function(){var d=document,B=d.getElementById('brief');if(!B||!window.LV)return;
var P=new URLSearchParams(location.search),E=B.elements,Z=['Small','Medium','Large'],X={staff:['Staff back end',5000],exclusive:['Design exclusive to your trade',1500]},
A=function(n){return 'A$'+Math.round(n).toLocaleString('en-AU')},list=function(k){return (P.get(k)||'').split('.').filter(Boolean)},
L0=/^[1-5]$/.test(P.get('level')||'')?+P.get('level'):0,size0=Z.indexOf(P.get('size'))>=0?P.get('size'):'',
adds=list('add').filter(function(i){return L0&&/^[0-3]$/.test(i)&&(LV.a[L0]||[])[+i]}).map(Number),more=list('more').filter(function(k){return X.hasOwnProperty(k)}),upkeep=P.get('upkeep')!=='no',
app=LV.a[4].map(function(x){return x.n}).indexOf('Phone app'),want=L0===4&&adds.indexOf(app)>=0,box=d.getElementById('bsum'),lab=d.getElementById('bapp'),
pick=function(n){var r=B.querySelector('[name='+n+']:checked');return r?r.value:''};
if(L0)B.querySelector('[name=tier][value=level-'+L0+']').checked=true;
if(size0)B.querySelector('[name=size][value='+size0+']').checked=true;
function now(){var l=+pick('tier').slice(-1),s=pick('size'),a=(l===L0?adds.filter(function(i){return !(l===4&&i===app)}):[]).map(function(i){return LV.a[l][i]}),z=Z.indexOf(s),o={size:s,addons:a.map(function(x){return x.n}),extras:more.map(function(k){return X[k][0]}),upkeep:upkeep};
if(l===4&&E.app.checked)a=a.concat(LV.a[4][app]);
if(z>=0){var b=LV.b[s][l-1],u=LV.u[s][l-1];a.forEach(function(x){b+=x.b[z];u+=x.u[z]});more.forEach(function(k){b+=X[k][1]});o.estimate={build:'from '+A(b),upkeep:upkeep?'from '+A(u)+' a year':'not included'}}return o}
function line(t,v){var p=d.createElement('p'),b=d.createElement('b');b.textContent=t+' ';p.append(b,v);return p}
function draw(){var l=+pick('tier').slice(-1),o;E.app.disabled=l!==4;E.app.checked=l===5||(l===4&&want);lab.textContent=l===5?'Phone app, included':l===4?'Add the phone app':'Phone app, from Level 4';
o=now();box.textContent='';if(o.addons.length)box.appendChild(line('Add-ons:',o.addons.join(', ')));if(o.extras.length)box.appendChild(line('Extras:',o.extras.join(', ')));
box.appendChild(o.estimate?line('Starting price:',o.estimate.build+', nothing added for GST. Upkeep '+o.estimate.upkeep+'.'):line('Starting price:','pick a size to see it.'));
if(L0&&l!==L0&&adds.filter(function(i){return !(L0===4&&i===app)}).length)box.appendChild(line('Note:','the add-ons you chose go with Level '+L0+', so they are left out here.'))}
B.addEventListener('change',function(e){if(e.target===E.app)want=E.app.checked;if(/^(app|tier|size)$/.test(e.target.name))draw()});
window.briefWants=now;draw()})();
