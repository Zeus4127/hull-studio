/* The brief: picks up the size, level and add-ons chosen in the price builder. Prices come from levels.js. */
(function(){var d=document,B=d.getElementById('brief');if(!B||!window.LV)return;
var P=new URLSearchParams(location.search),carried=false;
/* came here another way, for example the menu: pick up the price builder choices saved on this device */
if(!P.get('level')&&!P.get('size')){try{var K=localStorage.getItem('sh_price_builder_v1');if(K){new URLSearchParams(K).forEach(function(v,k){if(!P.get(k))P.set(k,v)});carried=true}}catch(e){}}
var E=B.elements,Z=LV.z,A=LV.A,list=function(k){return (P.get(k)||'').split('.').filter(Boolean)},
L0=/^[1-5]$/.test(P.get('level')||'')?+P.get('level'):0,was=P.get('size')||'',size0=Z.indexOf(was)>=0?was:was?'':'2-5',asked=list('more'),
more=LV.x.filter(function(x){return !x.off&&asked.indexOf(x.k)>=0}).map(function(x){return x.k}),gone=!!P.get('add')||asked.length>more.length,up=P.get('upkeep'),
T={"accommodation":"Motel and accommodation","accounting-firm":"Accounting firm","ag-contractor":"Agricultural contractor","aged-care":"Aged care and home care","architect":"Architect and building designer","brewery-distillery":"Brewery and distillery","caravan-park":"Caravan and holiday park","caravan-rv":"Caravan and RV dealer","childcare":"Childcare and early learning","civil-contractor":"Civil contractor","commercial-builder":"Commercial builder","commercial-cleaning":"Commercial cleaning","concreting":"Concreting and formwork","crane-plant-hire":"Crane and plant hire","dental-practice":"Dental practice","electrical-contractor":"Electrical contractor","engineering-surveying":"Engineering and surveying","engineering-workshop":"Engineering workshop","facilities-maintenance":"Facilities and maintenance","factory-manufacturer":"Factory and manufacturer","financial-planner":"Financial planner","fruit-grower":"Fruit grower and packer","function-venue":"Function and wedding venue","irrigation-pumps":"Irrigation and pumps","it-services":"IT services","landscaping":"Landscaping and grounds","law-firm":"Law firm","mechanical-hvac":"Mechanical and air conditioning","medical-centre":"Medical centre","mining-services":"Mining services","optometrist":"Optometrist","painting-decorating":"Painting and decorating","pharmacy":"Pharmacy","physio-allied":"Physio and allied health","plumbing-fire":"Plumbing and fire services","pool-builder":"Pool and spa builder","printing-signage":"Printing and signage","real-estate":"Real estate agency","recruitment":"Recruitment and labour hire","restaurant-pub":"Restaurant and pub","roofing-cladding":"Roofing and cladding","scaffolding":"Scaffolding and access","shopfitting-joinery":"Shopfitting and joinery","smash-repairs":"Smash repairs and panel shop","solar-installer":"Solar and batteries","switchboard-builder":"Switchboard builder","tour-operator":"Tour operator","transport-company":"Transport company","truck-diesel":"Truck and diesel workshop","vehicle-dealer":"Vehicle and machinery dealer","vet-clinic":"Veterinary clinic","warehouse-logistics":"Warehouse and logistics","winery":"Winery and cellar door"},Y={"b":"Big photo, light","f":"Warm and friendly","q":"Split and book","l":"One bold line","p":"Proof wall","d":"Your work first","m":"Stock first","j":"Find it fast","v":"Call us first","z":"Licence first","aa":"Tender room"},
m=/^([a-z-]+)-([a-z]{1,2})$/.exec(P.get('design')||''),design=m&&T.hasOwnProperty(m[1])&&Y.hasOwnProperty(m[2])?m[0]:'',back=B.querySelector('.b-lv a[href^="price-builder"]'),
box=d.getElementById('bsum'),
pick=function(n){var r=B.querySelector('[name='+n+']:checked');return r?r.value:''};
if(L0)B.querySelector('[name=tier][value=level-'+L0+']').checked=true;
[].forEach.call(B.querySelectorAll('[name=size]'),function(r){r.checked=r.value===size0});
var w0=(P.get('Website')||'').trim();if(w0&&E.domain&&!E.domain.value)E.domain.value=w0;
function now(){var l=+pick('tier').slice(-1),s=pick('size'),t=LV.sum(l,s,more),u=s?LV.care(l,s):null,o={size:s?LV.zn[s]:'',code:s,addons:LV.x.filter(function(x){return more.indexOf(x.k)>=0}).map(function(x){return x.n}),ask:!LV.sale(l)};if(l&&LV.sale(l))o.soon=LV.soon(l)+'. '+LV.OFF;if(design)o.design={code:design,name:T[m[1]]+', '+Y[m[2]]};
if(t)o.estimate={build:t.text,upkeep:up==='no'?'not included':(up==='yes'?'':'optional, ')+(u===null?'quoted for your size':A(u)+' a year')};return o}
function line(t,v){var p=d.createElement('p'),b=d.createElement('b');b.textContent=t+' ';p.append(b,v);return p}
function draw(){var l=+pick('tier').slice(-1),o=now();box.textContent='';
if(was&&!size0&&!o.size)box.appendChild(line('Please pick again:','the business sizes have changed, so pick your number of staff above.'));
if(gone)box.appendChild(line('Left out:','something you picked before is not sold that way now.'));
if(carried)box.appendChild(line('Carried over:','your earlier choices, saved on this device. Change anything you like.'));if(o.design)box.appendChild(line('Design you picked:',o.design.name));if(o.addons.length)box.appendChild(line('Add-ons:',o.addons.join(', ')));
if(o.ask){var ap=line('Price:','Level 5 is not for sale yet: I want one real 4K shoot and 3D scan to show you first. '),aa=d.createElement('a');aa.href='contact.html';aa.textContent='Ask me';ap.appendChild(aa);box.appendChild(ap)}
else box.appendChild(o.estimate?line('Price:',o.estimate.build+', nothing added for GST. Upkeep '+o.estimate.upkeep+'.'):line('Price:',!l&&o.code?'pick a level to see it.':l?'pick a size to see it.':'pick a size and a level to see it.'));
if(o.estimate)box.appendChild(line(LV.SOON,LV.soon(l)+'.'));
if(l===1)box.appendChild(line('Good to know:','three designs to choose from start at Level 2.'));
var bp=[];if(l)bp.push('level='+l);if(o.code)bp.push('size='+o.code);if(more.length)bp.push('more='+more.join('.'));if(up==='yes'||up==='no')bp.push('upkeep='+up);if(design)bp.push('design='+design);var domNow=E.domain&&E.domain.value.trim();if(domNow)bp.push('Website='+encodeURIComponent(domNow));if(back)back.href='price-builder.html'+(bp.length?'?'+bp.join('&'):'')}
B.addEventListener('change',function(e){if(/^(tier|size)$/.test(e.target.name))draw()});
window.briefWants=now;draw();addEventListener('pageshow',draw);
/* Keep start.html concise on phones (<=3.2 screens) while opening all brief steps on desktop */
var stFolds=[].slice.call(B.querySelectorAll('details.st-fold[data-wide-open]'));
if(stFolds.length&&matchMedia('(min-width:960px)').matches){stFolds.forEach(function(f){f.open=true})}
var saveBtn=d.getElementById('briefsave');
if(saveBtn){saveBtn.addEventListener('click',function(){stFolds.forEach(function(f){var bad=f.querySelector(':invalid');if(bad)f.open=true})},true)}})();
