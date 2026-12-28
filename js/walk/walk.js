import {TYPES,ORDER,SOILS,ACCESS,SLOPES} from './types.js';
import {itemise,blank,qty,missing} from './parse.js';
import {shop,full,index,candidates,estimate} from './price.js';
import {L,makeMap,search,planImage,dist,lengthOf,areaOf,place,turn} from './map.js';
import {Recorder,Player,transcribe,phone} from './audio.js';
import * as DB from './store.js';
import {printEstimate,csv,arLink,quoteText,save as saveFile} from './out.js';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),money=v=>'$'+Math.round(v).toLocaleString('en-AU'),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fresh=()=>({id:uid(),at:Date.now(),name:'',addr:'',base:{kind:'sat'},start:null,anchor:null,rot:0,site:{soil:'unknown',access:'easy',slope:'flat'},path:[],segs:[],said:[],items:[],gone:[],no:[],keep:[],shapes:[],trade:false,len:0});
let S,map,url,G,cat=null,catInfo='',openItem=null,mode=null,draw=[],fix=null,fixes=[],watch=null,geoErr='',busy='',lock,hidAt=0,tab='site',jobs=[],now=-1;
const say=m=>{$('msg').textContent=m;};
let sv;const save=()=>{clearTimeout(sv);sv=setTimeout(flush,300);},flush=()=>DB.put('jobs',S.id,S).catch(()=>say('This browser could not save the walk. Check free space or private browsing.'));
const load=s=>DB.get('blobs',S.id+'/'+s.id);

// ---- Location
function startGPS(){if(watch!=null)return;if(!navigator.geolocation){geoErr='This device has no location. Tap the map to mark where you are.';return;}
 watch=navigator.geolocation.watchPosition(p=>{geoErr='';const g=[p.coords.latitude,p.coords.longitude],a=p.coords.accuracy;fixes.push({g,a,at:Date.now()});fixes=fixes.slice(-12);if(a>30&&S.anchor?.g){geoErr=`Weak GPS, about ${Math.round(a)} m. Tap the map to correct it.`;}
  const k=!fix||Date.now()-fix.at>8000?1:Math.min(1,Math.max(.3,6/a));fix={g:fix?[fix.g[0]+(g[0]-fix.g[0])*k,fix.g[1]+(g[1]-fix.g[1])*k]:g,a,at:Date.now()};here();},
 e=>{geoErr=e.code===1?'Location is turned off. Tap the map as you walk to mark where you are.':'No GPS yet. Tap the map to mark where you are.';if(rec.on&&(!fix||e.code===1))say(geoErr);if(e.code===1){navigator.geolocation.clearWatch(watch);watch=null;}},{enableHighAccuracy:true,maximumAge:1000,timeout:20000});}
const steady=()=>{const f=fixes.filter(x=>Date.now()-x.at<9000&&x.a<=30);if(!f.length)return null;const w=f.map(x=>1/x.a**2),s=w.reduce((a,b)=>a+b,0);return[0,1].map(i=>f.reduce((a,x,k)=>a+x.g[i]*w[k],0)/s);};
let meM,noGps=0;
function mark(p){if(!p)return;if(meM&&meM._map)meM.setLatLng(p);else meM=L.marker(p,{icon:L.divIcon({className:'pin',html:'<div class="me"></div>',iconSize:[22,22]}),interactive:false,zIndexOffset:900}).addTo(map);if((rec.on||player.playing)&&!map.getBounds().pad(-.15).contains(p))map.panTo(p);}
function step(p){const l=S.path.at(-1),t=rec.t;if(!l||dist(S.base.kind,l.p,p)>.7||t-l.t>5){S.path.push({t,p});line?.addLatLng(p);}}
function here(){if(player.playing)return;const p=place(S.base.kind,S.anchor,S.rot,fix.g);if(!p)return;if(fix.a<=30||!S.anchor?.g){mark(p);if(rec.on&&fix.a<=30&&Date.now()>noGps)step(p);}}
const at=t=>{const q=S.path;if(!q.length)return S.start?w(S.start):null;let i=q.findIndex(x=>x.t>=t);if(i<0)return w(q.at(-1).p);if(!i)return w(q[0].p);const a=q[i-1],b=q[i],k=(t-a.t)/(b.t-a.t||1);return w([0,1].map(j=>a.p[j]+(b.p[j]-a.p[j])*k));};
const w=p=>({p,d:q=>dist(S.base.kind,p,q)});

// ---- Map
let line;
async function drawMap(){map?.remove();meM=null;URL.revokeObjectURL(url);url=null;if(S.base.kind==='plan'){const b=await DB.get('blobs',S.id+'/plan');if(b)url=URL.createObjectURL(b);else{S.base={kind:'sat'};say('The plan image is missing. Upload it again.');}}
 map=makeMap('map',S.base,url);map.on('nogoogle',()=>say('Google Maps is not answering, so this is a backup satellite photo.'));map.on('click',e=>tapMap([e.latlng.lat,e.latlng.lng]));map.on('moveend',()=>{if(S.base.kind==='sat'){const c=map.getCenter();S.base.c=[c.lat,c.lng];S.base.z=map.getZoom();save();}});G=L.layerGroup().addTo(map);paint();window.__map=map;}
function paint(){if(!G)return;G.clearLayers();line=L.polyline(S.path.map(x=>x.p),{color:'#E07B2E',weight:4,opacity:.9,interactive:false}).addTo(G);
 if(S.start)L.marker(S.start,{icon:L.divIcon({className:'pin',html:'<div class="st"></div>',iconSize:[22,22]}),title:'Start',interactive:false}).addTo(G);
 const shape=(p,c)=>(p.length>2&&c?L.polygon(p,{color:'#0F4D5C',weight:3,fillOpacity:.2,interactive:false}):L.polyline(p,{color:'#0F4D5C',weight:4,interactive:false})).addTo(G);
 S.items.forEach((it,i)=>{if(it.pts)shape(it.pts,TYPES[it.k].u==='m²'&&!TYPES[it.k].face);if(it.p)L.marker(it.p,{icon:L.divIcon({className:'pin',html:`<div class="no${missing(it)?' open':''}">${i+1}</div>`,iconSize:[28,28]}),title:name(it),keyboard:false}).addTo(G).on('click',()=>{if(mode)return;openItem=it.id;show('items');});});
 if(draw.length){const c=mode?.area;shape(draw,c);draw.forEach(p=>L.circleMarker(p,{radius:6,color:'#fff',weight:2,fillColor:'#E07B2E',fillOpacity:1,interactive:false}).addTo(G));}}
function tapMap(p){if(player.playing)return;
 if(mode?.k==='start'){S.start=p;const g=steady();S.anchor=g?{g,p}:null;S.rot=0;setMode(null);save();paint();site();say(g?'Start marker set and lined up with GPS. Ready to record.':S.base.kind==='plan'?'Start marker set. No GPS yet, so tap the plan as you walk.':'Start marker set. Ready to record.');return;}
 if(mode?.k==='pin'){mode.it.p=p;mode.it.touched=1;setMode(null);save();paint();items();return;}
 if(mode){draw.push(p);if(mode.k==='scale'&&draw.length>2)draw=draw.slice(-1);drawn();paint();return;}
 if(rec.on){const g=steady();if(g){const n={g,p};if(S.base.kind==='plan'&&S.anchor?.g){const r=turn(S.anchor,n);if(r!=null)S.rot=r;}S.anchor=n;}else noGps=Date.now()+4000;mark(p);S.path.push({t:rec.t,p});line?.addLatLng(p);say('Position corrected.');save();}}
function setMode(m){mode=m;draw=[];$('draw').hidden=!m;$('bar').hidden=!!m;$('dUndo').hidden=!m||m.k==='start'||m.k==='pin';$('dOK').hidden=$('dUndo').hidden;if(m){sheet(false);drawn();}paint();}
function drawn(){const k=S.base.kind,l=lengthOf(k,draw),a=areaOf(k,draw);$('dv').textContent=mode.k==='start'?'Stand at the start point, then tap it':mode.k==='pin'?'Tap where it goes':!draw.length?(mode.k==='scale'?'Tap both ends of a length you know':'Tap each corner'):mode.k==='scale'?`${draw.length} of 2 points`:mode.area===false?l.toFixed(1)+' m':a?`${a.toFixed(1)} m² inside, ${l.toFixed(1)} m along`:l.toFixed(1)+' m';$('dOK').disabled=draw.length<2||(mode.area===true&&draw.length<3);}
$('dUndo').onclick=()=>{draw.pop();drawn();paint();};$('dX').onclick=()=>setMode(null);
$('dOK').onclick=()=>{const k=S.base.kind,l=lengthOf(k,draw),a=areaOf(k,draw),r=v=>Math.round(v*100)/100,pts=draw,m=mode,mid=[0,1].map(i=>pts.reduce((s,p)=>s+p[i],0)/pts.length);
 if(m.k==='scale'){setMode(null);const v=parseFloat((prompt('How long is that in metres?')||'').replace(',','.'));if(!(v>0)||!(l>0)){say('Scale not changed.');return;}const f=v/l,sc=p=>p&&p.map(x=>x*f);S.base.mpp*=f;S.base.scaled=1;S.start=sc(S.start);if(S.anchor)S.anchor.p=sc(S.anchor.p);S.path.forEach(x=>x.p=sc(x.p));S.items.forEach(i=>{i.p=sc(i.p);if(i.pts){i.pts=i.pts.map(sc);measured(i);}});S.shapes=[];save();drawMap();site();say('Scale set. Now place the start marker.');return;}
 setMode(null);
 if(m.it){m.it.pts=pts;m.it.p??=mid;measured(m.it);m.it.touched=1;save();render();return;}
 if(rec.on){S.shapes.push({t:rec.t,pts});save();say('Measured. It will be matched to what is being talked about now.');return;}
 const it=blank(pts.length>2?'paving':'edge',{p:mid,pts,touched:1,t:null,ask:1});measured(it);S.items.push(it);openItem=it.id;save();show('items');say(`${pts.length>2?r(a)+' m²':r(l)+' m'} measured. Choose what it is.`);};
function measured(it){const T=TYPES[it.k],k=S.base.kind,r=v=>Math.round(v*100)/100;if(!it.pts)return;if(T.u==='m²'&&!T.face&&it.pts.length>2)it.area=r(areaOf(k,it.pts));else if(T.u==='m'||T.u==='m²'){it.l=r(lengthOf(k,it.pts));it.area=null;}}
$('meas').onclick=()=>setMode({k:'measure'});

// ---- Record and play
const rec=new Recorder(async(s,b)=>{const id='s'+Math.round(s.t0*1000);try{await DB.put('blobs',S.id+'/'+id,b);S.segs.push({id,...s});await flush();}catch{say('Recording could not be saved. Free up space on this device.');}},async()=>{say('The microphone was taken by another app. The walk so far is saved.');await stopRec();});
const player=new Player(load,t=>{const p=at(t);if(p)mark(p.p);const q=S.said.filter(x=>x.t<=t+.05).sort((a,b)=>a.t-b.t).at(-1);$('clock').textContent=mmss(t);if(q&&q.id!==now){now=q.id;say(q.x);document.querySelectorAll('.said li').forEach(li=>li.classList.toggle('now',li.dataset.id===now));}},()=>{$('play').textContent='Play';now=-1;$('clock').textContent=mmss(S.len);say('');});
const wake=async()=>{try{lock=await navigator.wakeLock?.request('screen');}catch{}};
$('rec').onclick=async()=>{if(rec.on)return stopRec();if(busy)return;if(!S.ok){show('walk');say('Tick that the customer agrees to be recorded first.');$('ok')?.focus();return;}if(!S.start){show('site');say('Set the start marker first.');return;}
 player.stop();$('play').textContent='Play';$('rec').disabled=true;try{await rec.start(S.len);startGPS();wake();S.path.push({t:rec.t,p:S.path.length&&S.len?S.path.at(-1).p:S.start});$('rec').textContent='Stop';$('rec').classList.add('on');$('play').hidden=true;sheet(false);say('Recording. Tap the map if the blue dot is in the wrong spot.');tick();walk();}
 catch(e){say(e.message==='unsupported'?'This browser cannot record. Type notes instead.':e.name==='NotAllowedError'?'The microphone is blocked. Allow it in the browser settings, or type notes instead.':'No microphone found. Type notes instead.');}$('rec').disabled=false;};
async function stopRec(){$('rec').disabled=true;const t=await rec.stop();S.len=t;S.path.push({t,p:S.path.at(-1)?.p||S.start});lock?.release?.().catch(()=>{});$('rec').disabled=false;$('rec').textContent='Record more';$('rec').classList.remove('on');$('play').hidden=!S.segs.length;$('lvl').value=0;await flush();build();show('walk');say(S.segs.length?'Walk saved on this device. Turn the speech into text when ready.':'Nothing was recorded.');}
function tick(){if(!rec.on)return;$('clock').textContent=mmss(rec.t);$('lvl').value=rec.level;setTimeout(tick,120);}
$('play').onclick=()=>player.playing?(player.stop(),$('play').textContent='Play',$('clock').textContent=mmss(S.len),say('')):playAt(0);
async function playAt(t){if(!S.segs.length||rec.on)return;$('play').textContent='Pause';try{await player.play(S.segs,t);}catch{player.stop();$('play').textContent='Play';say('This piece would not play.');}}
document.addEventListener('visibilitychange',()=>{if(!rec.on)return;if(document.hidden)hidAt=rec.t;else{wake();if(rec.t-hidAt>3)say(`The screen was off or another app was open from ${mmss(hidAt)}. Some of that may be missing.`);}});
addEventListener('pagehide',()=>{if(S)flush();});addEventListener('beforeunload',e=>{if(rec.on)e.preventDefault();});

// ---- Items
function build(){const r=itemise(S.said,at),kept=S.items.filter(i=>i.touched||!i.said?.length),has=new Set(kept.flatMap(i=>i.said.map(q=>(i.k0||i.k)+q)));
 r.items=r.items.filter(i=>!i.said.some(q=>has.has(i.k+q)||S.gone.includes(i.k+q)));S.items=[...kept,...r.items].sort((a,b)=>(a.t??1e9)-(b.t??1e9));S.no=r.no;S.keep=r.keep;
 S.shapes.forEach(s=>{if(s.used)return;const c=S.items.filter(i=>i.t!=null&&!i.pts&&missing(i)&&Math.abs(i.t-s.t)<40).sort((a,b)=>Math.abs(a.t-s.t)-Math.abs(b.t-s.t))[0];if(c){c.pts=s.pts;measured(c);}});save();render();}
const name=it=>it.name||(TYPES[it.k].n);
const est=()=>estimate(S.items,S.site,cat,S.trade);
function items(){const e=est();$('n').textContent=S.items.length||'';
 $('t-items').innerHTML=`${S.items.length?'':'<h2>No items yet</h2><p class="help">Record a walk, type a note, or measure something on the map.</p>'}${e.rows.map((r,i)=>{const it=r.it,T=TYPES[it.k],m=r.q!=null?"":missing(it),o=openItem===it.id;return`<div class="it" data-id="${it.id}"><button aria-expanded="${o}" data-a="open"><span class="no${m||r.none?' open':''}">${i+1}</span><span><b>${esc(name(it))}</b><small>${r.pr?.why==='mid'?'Suggested: ':''}${esc(r.pr?.label||T.o[it.opt]?.n||'')}${r.q!=null?`, ${r.q} ${T.u==='ea'?'off':T.u}`:''}</small>${m||r.flags.length?`<small class="warn">${esc([m,...r.flags].filter(Boolean).join('. '))}</small>`:''}</span><span class="amt">${r.total?money(r.total[1]):''}</span></button>${o?editor(r):''}</div>`;}).join('')}
 <div class="btns" style="margin-top:14px"><button id="addI">Add item</button></div>
 ${S.keep.length?`<h2>Keep</h2><ul class="notes">${S.keep.map(x=>`<li>${esc(x.n)}: ${esc(x.x)}</li>`).join('')}</ul>`:''}${S.no.length?`<h2>Not wanted</h2><ul class="notes">${S.no.map(x=>`<li>${esc(x.n)}: ${esc(x.x)}</li>`).join('')}</ul>`:''}`;
 $('addI').onclick=()=>{const it=blank('other',{touched:1,p:null});S.items.push(it);openItem=it.id;save();items();};}
function editor(r){const it=r.it,T=TYPES[it.k],c=candidates(it,cat),said=S.said.filter(x=>it.said.includes(x.id)),num=(k,l)=>`<label>${l}<input type="number" inputmode="decimal" min="0" step="any" data-n="${k}" value="${it[k]??''}"></label>`,o=T.o[it.opt];
 return`<div class="ed f">${said.length?`<p class="quote">${esc(said.map(x=>x.x).join(' '))}</p>`:''}
 <div class="two"><label>What it is<select data-f="k">${[...ORDER,...Object.keys(TYPES).filter(k=>!ORDER.includes(k))].map(k=>`<option value="${k}"${k===it.k?' selected':''}>${esc(TYPES[k].n)}</option>`).join('')}</select></label>${T.o.length>1?`<label>Kind<select data-f="opt">${T.o.map((q,i)=>`<option value="${i}"${i===it.opt?' selected':''}>${esc(q.n)}</option>`).join('')}</select></label>`:`<label>Name<input data-f="name" value="${esc(it.name)}" placeholder="${esc(T.n)}"></label>`}</div>
 ${T.face?`<div class="two">${num('l','Length (m)')}${num('h','Height (m)')}</div>${it.n>1?num('n','How many'):''}`:T.u==='m²'?`<div class="three">${num('l','Length (m)')}${num('w','Width (m)')}${num('area','Or area (m²)')}</div>${it.n>1?num('n','How many'):''}`:T.u==='m'?num('l','Length (m)')+(it.n>1?num('n','How many'):''):num('n','How many')}
 ${c.length?`<label>Product from Stock Book<select data-f="sb"><option value="">${r.pr&&!it.sb?'Suggested: '+esc(r.pr.label):'Suggest one'}</option>${o.sup||o.all?`<option value="avg"${it.sb==='avg'?' selected':''}>Use the Australian average</option>`:''}${[...c].sort((a,b)=>a.label.localeCompare(b.label)).map(p=>`<option value="${esc(p.id)}"${it.sb===p.id?' selected':''}>${esc(p.label)}, $${p.rate} per ${p.ru==='ea'?'item':p.ru}</option>`).join('')}</select></label>`:''}
 <div class="two"><label>Product, $ per ${T.u}<input type="number" inputmode="decimal" min="0" step="any" data-n="ovS" value="${it.ovS??''}" placeholder="${r.rate&&!r.both&&r.rate.sup[1]?r.rate.sup[1].toFixed(2):r.both?'In total rate':'Not set'}"></label><label>Installation, $ per ${T.u}<input type="number" inputmode="decimal" min="0" step="any" data-n="ovI" value="${it.ovI??''}" placeholder="${r.rate?.inst[1]?r.rate.inst[1].toFixed(2)+(r.both?' with product':''):'Not set'}"></label></div>
 <label>Note<textarea data-f="note">${esc(it.note)}</textarea></label>
 <div class="btns"><button data-a="${T.u==='m²'||T.u==='m'?'meas':'pin'}">${T.u==='m²'||T.u==='m'?'Measure on map':'Place on map'}</button>${it.t!=null&&S.segs.length?`<button data-a="hear">Hear it</button>`:''}<button data-a="del" class="del">Delete item</button></div></div>`;}
$('t-items').addEventListener('click',e=>{const b=e.target.closest('[data-a]'),it=S.items.find(i=>i.id===e.target.closest('.it')?.dataset.id);if(!b||!it)return;const a=b.dataset.a,T=TYPES[it.k];
 if(a==='open'){openItem=openItem===it.id?null:it.id;items();document.querySelector(`.it[data-id="${it.id}"]>button`)?.focus({preventScroll:true});if(it.p&&openItem)map.panTo(it.p);}
 if(a==='meas')setMode({k:'measure',it,area:T.u==='m²'&&!T.face});if(a==='pin')setMode({k:'pin',it});if(a==='hear')playAt(Math.max(0,it.t-1));
 if(a==='del'){S.gone.push(...it.said.map(q=>(it.k0||it.k)+q));S.items=S.items.filter(i=>i!==it);save();render();}});
$('t-items').addEventListener('change',e=>{const it=S.items.find(i=>i.id===e.target.closest('.it')?.dataset.id),f=e.target.dataset.f,n=e.target.dataset.n;if(!it||!(f||n))return;it.touched=1;
 if(n){const v=e.target.value===''?null:Math.max(0,+e.target.value);it[n]=v;if((n==='l'||n==='w')&&!TYPES[it.k].face)it.area=null;if(n==='area'&&v!=null)it.l=it.w=null;}
 else if(f==='k'){it.k0??=it.k;it.k=e.target.value;it.opt=0;it.sb='';it.ovS=it.ovI=null;const T=TYPES[it.k];if(T.u!=='m²'&&T.u!=='m')it.n??=1;measured(it);}
 else if(f==='opt'){it.opt=+e.target.value;it.sb='';}else it[f]=e.target.value;
 const id=e.target.getAttribute(f?'data-f':'data-n');save();setTimeout(()=>{const g=document.activeElement?.getAttribute?.('data-n')||document.activeElement?.getAttribute?.('data-f')||id;render();document.querySelector(`.it[data-id="${it.id}"] [data-n="${g}"],.it[data-id="${it.id}"] [data-f="${g}"]`)?.focus({preventScroll:true});},0);});

// ---- Site tab
const chips=(n,o,v)=>`<div class="chips">${Object.entries(o).map(([k,x])=>`<label><input type="radio" name="${n}" value="${k}"${k===v?' checked':''}><span>${esc(x.n)}</span></label>`).join('')}</div>`;
function site(){const plan=S.base.kind==='plan';$('t-site').innerHTML=`<h2>Map or plan</h2>
 <form id="find"><div class="row"><label>Address<input id="q" value="${esc(S.addr)}" autocomplete="street-address" required></label><button type="submit">Find</button></div></form><ul class="hits" id="hits"></ul>
 <div class="btns"><button id="loc">Use my location</button><label class="file">Upload a plan<input id="plan" type="file" accept="image/*,application/pdf"></label>${plan?`<button id="scale"${S.base.scaled?'':' class="primary"'}>${S.base.scaled?'Set scale again':'Set the plan scale'}</button><button id="sat">Back to map</button>`:''}</div>
 ${plan&&!S.base.scaled?'<p class="help">Sizes are wrong until the scale is set. Tap both ends of a length you know, such as a wall or boundary.</p>':''}
 <h2>Start marker</h2><p class="help">${S.start?(S.anchor?.g?'Set and lined up with GPS.':'Set. GPS was not ready, so tap the map as you walk, or set it again outside.'):'Stand at the point where the walk begins, then tap that spot.'}${plan&&S.anchor?.g?' While recording, walk at least 8 m away and tap where you are. That turns the plan to match north.':''}</p>
 <button id="setS" class="wide${S.start?'':' primary'}">${S.start?'Move start marker':'Set start marker'}</button>
 <p class="help" style="margin-top:8px">Maps by Google. Google's <a href="https://maps.google.com/help/terms_maps/">map terms</a> and <a href="https://policies.google.com/privacy">privacy policy</a> apply. Mark new work on the map; don't trace existing buildings from the photo.</p>
 <h2>Soil</h2>${chips('soil',SOILS,S.site.soil)}<p class="help" style="margin-top:8px">${esc(SOILS[S.site.soil].note)}</p>
 <h2>Access</h2>${chips('access',ACCESS,S.site.access)}<h2>Slope</h2>${chips('slope',SLOPES,S.site.slope)}
 <h2>Customer</h2><div class="f"><label>Name or job<input id="jn" value="${esc(S.name)}"></label></div>
 <h2>Saved walks</h2><div class="f"><label>Open a walk<select id="job">${jobs.map(j=>`<option value="${j.id}"${j.id===S.id?' selected':''}>${esc(j.name||j.addr||'Walk')}, ${new Date(j.at).toLocaleDateString('en-AU')}</option>`).join('')}</select></label></div><div class="btns"><button id="newJ">New walk</button><button id="delJ" class="del">Delete this walk</button></div>`;
 $('find').onsubmit=async e=>{e.preventDefault();S.addr=$('q').value.trim();save();$('hits').innerHTML='<li>Searching</li>';try{const h=await search(S.addr);$('hits').innerHTML=h.length?h.map((x,i)=>`<li><button data-i="${i}">${esc(x.n)}</button></li>`).join(''):'<li>No match. Try the street and town.</li>';$('hits').onclick=ev=>{const b=ev.target.closest('button');if(b){const x=h[b.dataset.i];S.addr=x.n;goto(x.c);}};}catch{$('hits').innerHTML='<li>Address search is not answering. Move the map by hand.</li>';}};
 $('loc').onclick=()=>{startGPS();say('Finding you.');const n=Date.now(),f=()=>{if(fix)goto(fix.g);else if(geoErr||Date.now()-n>20000)say(geoErr||'No GPS yet. Search the address instead.');else setTimeout(f,300);};f();};
 $('plan').onchange=async e=>{const f=e.target.files[0];if(!f||!okClear())return;say('Opening the plan.');try{const p=await planImage(f);await DB.put('blobs',S.id+'/plan',p.blob);clearPos();S.base={kind:'plan',w:p.w,h:p.h,mpp:20/p.w};save();await drawMap();site();say('Set the plan scale next.');}catch(x){console.warn(x);say('That file would not open. Use a PDF, JPG or PNG.');}};
 if(plan){$('scale').onclick=()=>setMode({k:'scale',area:false});$('sat').onclick=()=>{if(okClear()){clearPos();S.base={kind:'sat'};save();drawMap();site();}};}
 $('setS').onclick=()=>{startGPS();setMode({k:'start'});};
 ['soil','access','slope'].forEach(k=>document.querySelectorAll(`[name=${k}]`).forEach(i=>i.onchange=()=>{S.site[k]=i.value;save();render();document.querySelector(`[name=${k}][value=${i.value}]`).focus({preventScroll:true});}));
 $('jn').onchange=e=>{S.name=e.target.value.trim();save();};$('job').onchange=async e=>{if(stopFirst())return site();await flush();await use(await DB.get('jobs',e.target.value));};
 $('newJ').onclick=async()=>{if(stopFirst())return;await flush();await use(fresh());};$('delJ').onclick=async()=>{if(stopFirst()||!confirm('Delete this walk and its recording from this device?'))return;clearTimeout(sv);await DB.delJob(S.id);jobs=(await DB.all('jobs')).sort((a,b)=>b.at-a.at);await use(jobs[0]||fresh());};}
const stopFirst=()=>{if(rec.on||busy){say(rec.on?'Stop recording first.':'Wait for the speech to finish.');return true;}player.stop();return false;};
const okClear=()=>!rec.on&&(!(S.start||S.path.length||S.items.some(i=>i.p))||confirm('Changing the map clears the start marker, path and pins. The recording, text and sizes stay.'));
function clearPos(){S.start=S.anchor=null;S.rot=0;S.path=[];S.shapes=[];S.items.forEach(i=>{i.p=null;i.pts=null;});}
async function goto(c){if(S.base.kind==='plan'){if(!okClear())return;clearPos();S.base={kind:'sat',c,z:20};await drawMap();}else map.setView(c,20);save();site();sheet(false);say('Now set the start marker.');}

// ---- Walk tab
let model=phone?'tiny.en':'base.en',prog='';
function walk(){const left=S.segs.filter(s=>!s.done).length;$('t-walk').innerHTML=`<label class="tick"><input type="checkbox" id="ok"${S.ok?' checked':''}> The customer agrees to be recorded</label>
 ${S.segs.length?`<h2>Speech to text</h2>${busy?`<p class="help" id="prog" role="status">${esc(prog)}</p>`:`<button id="tx" class="wide${left?' primary':''}">${left?'Turn speech into text':'Do it again'}</button><label class="f" style="margin-top:12px">Quality<select id="mod"><option value="tiny.en"${model==='tiny.en'?' selected':''}>Faster, about 40 MB first time</option><option value="base.en"${model==='base.en'?' selected':''}>More accurate, about 80 MB first time</option></select></label><p class="help">This runs on your device. The recording is not uploaded.</p>`}`:'<p class="help">Keep this page open and the screen on while you walk. Ask the customer to say the item, the size and any product they like.</p>'}
 <h2>What was said</h2>${S.said.length?`<p class="help">Tap a time to hear it. Tap the words to fix them.</p><ul class="said">${[...S.said].sort((a,b)=>a.t-b.t).map(x=>`<li data-id="${x.id}"${x.id===now?' class="now"':''}><button aria-label="Play from ${mmss(x.t)}">${mmss(x.t)}</button><p contenteditable="plaintext-only" role="textbox" aria-label="What was said">${esc(x.x)}</p></li>`).join('')}</ul>`:'<p class="help">Nothing yet.</p>'}
 <form id="nf" style="margin-top:14px"><label>Type or paste a note<textarea id="note" placeholder="Paved area 5 by 4 metres near the back door"></textarea></label><button type="submit">Add note</button></form>`;
 $('ok').onchange=e=>{S.ok=e.target.checked;save();};
 $('nf').onsubmit=e=>{e.preventDefault();const v=$('note').value.trim();if(!v)return;const t=rec.on?rec.t:S.len;v.split(/\n+/).filter(x=>x.trim()).forEach((x,i)=>S.said.push({id:uid()+i,t:t+i*.01,x:x.trim(),typed:1}));if(!rec.on)S.len=t+.05;build();say('Note added.');};
 if($('tx'))$('tx').onclick=toText;if($('mod'))$('mod').onchange=e=>{model=e.target.value;};}
$('t-walk').addEventListener('click',e=>{const b=e.target.closest('.said button');if(b){const x=S.said.find(q=>q.id===b.parentNode.dataset.id);x.typed?at(x.t)&&map.panTo(at(x.t).p):playAt(x.t);}});
$('t-walk').addEventListener('focusout',e=>{const p=e.target.closest?.('.said p');if(!p)return;const x=S.said.find(q=>q.id===p.parentNode.dataset.id),v=p.textContent.trim();if(!x||v===x.x)return;if(v){x.x=v;x.fixed=1;}else S.said=S.said.filter(q=>q!==x);setTimeout(build,0);});
async function toText(){if(rec.on||busy)return;player.stop();$('play').textContent='Play';let todo=S.segs.filter(s=>!s.done);if(!todo.length){if(S.said.some(x=>x.fixed)&&!confirm('This replaces the text you corrected. Typed notes stay.'))return;todo=[...S.segs];}
 busy=1;prog='Getting the speech tool ready.';walk();const set=t=>{prog=t;if($('prog'))$('prog').textContent=t;};
 try{const bad=await transcribe(todo.sort((a,b)=>a.t0-b.t0),load,model,(k,a,n)=>set(k==='model'?`Downloading the speech tool, ${Math.round(a*100)}%. Only needed once.`:`Listening to part ${a+1} of ${n}.`),async(s,ph)=>{S.said=S.said.filter(x=>x.seg!==s.id);ph.forEach((x,i)=>S.said.push({id:s.id+'-'+i,seg:s.id,...x}));s.done=1;await flush();});
  busy='';build();show(S.items.length?'items':'walk');say(bad?`${bad} part${bad>1?'s':''} could not be read. Try again, or type a note.`:S.items.length?`${S.items.length} item${S.items.length>1?'s':''} found. Check the sizes.`:'No landscaping items were heard. Fix the text or type a note.');}
 catch(e){console.warn(e);busy='';build();say('The speech tool did not load. Check the internet connection, or type notes instead.');}}

// ---- Price tab
let err='';
function price(){const e=est(),R=a=>`${money(a[0])} to ${money(a[2])}`,notes=[SOILS[S.site.soil].note,ACCESS[S.site.access].note,SLOPES[S.site.slope].note].filter(Boolean),row=(n,a,h)=>`<tr><td>${n}${h?`<small>${h}</small>`:''}</td><td>${money(a[0])}</td><td>${money(a[1])}</td><td>${money(a[2])}</td></tr>`;
 const q=quoteText(e,S);$('t-price').innerHTML=`<p class="help">Estimate including GST</p><p class="big">${money(e.total[1])}</p><p>Likely ${R(e.total)}</p>${e.open?`<p class="warn" style="margin-top:6px">${e.open} item${e.open>1?'s are':' is'} not fully priced. <button class="text" id="toI">Fix in Items</button></p>`:''}
 <table class="sum"><tr><th></th><th>Low</th><th>Typical</th><th>High</th></tr>${row('Products',e.sup)}${row('Installation',e.inst)}${e.both[2]?row('Products and installation',e.both,'Published as one price'):''}${row('Soil, access and slope',e.site)}${row('Total',e.total)}</table>
 <label class="tick"><input type="checkbox" id="trade"${S.trade?' checked':''}> Trade price, 10% off Stock Book products</label>
 <h2>Site notes</h2><ul class="notes">${notes.map(n=>`<li>${esc(n)}</li>`).join('')}<li>Delivery, approvals, engineering and moving services are not included.</li></ul>
 <h2>Stock Book prices</h2><p class="help">${esc(catInfo)}</p>${sessionStorage.hm8full?'<button id="outSB">Sign out of Stock Book</button>':`<details${err?' open':''}><summary>Sign in for pavers, wall blocks, mulch and gravel</summary><form id="sb"><label>Stock Book email<input id="se" type="email" autocomplete="username" required></label><label>Password<input id="sp" type="password" autocomplete="current-password" required></label>${err?`<p class="warn" role="alert">${esc(err)}</p>`:''}<button type="submit">Sign in</button></form></details>`}
 ${q?`<h2>Products to source</h2><p class="help">These have no Stock Book price. Send the list as a quote request.</p><div class="btns"><button id="qr">Share quote request</button></div>`:''}
 <h2>Send and save</h2><div class="btns"><button id="pr" class="primary">Print or save PDF</button><button id="cs">Spreadsheet (CSV)</button><button id="js">Walk data (JSON)</button>${S.segs.length?'<button id="au">Save audio</button>':''}<button id="ar">Open in Garden AR</button></div>
 <details><summary>Where the prices come from</summary><p class="help">Your Stock Book retail price is used where it lists the product. Everything else is a published Australian guide, checked December 2026. Guides vary by region, so confirm before you quote. Slope percentages and the soil volume are HardscapeM8 allowances.</p><ul class="notes">${srcs(e).map(s=>`<li><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul></details>`;
 if($('toI'))$('toI').onclick=()=>{const r=e.rows.find(r=>!r.total||r.flags.length);openItem=r?.it.id;show('items');};
 $('trade').onchange=x=>{S.trade=x.target.checked;save();price();$('trade').focus();};
 if($('sb'))$('sb').onsubmit=async x=>{x.preventDefault();const b=x.target.querySelector('button');b.disabled=true;b.textContent='Signing in';try{const l=await full($('se').value.trim(),$('sp').value);sessionStorage.hm8full=JSON.stringify(l);err='';await stock();}catch(z){err=z instanceof TypeError?'Stock Book could not be reached.':z.message;}render();};
 if($('outSB'))$('outSB').onclick=async()=>{sessionStorage.removeItem('hm8full');await stock();render();};
 if($('qr'))$('qr').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Quote request',text:q});else{await navigator.clipboard.writeText(q);say('Quote request copied.');}}catch(z){if(z.name!=='AbortError'){saveFile('quote-request.txt',q,'text/plain');}}};
 $('pr').onclick=()=>printEstimate(S,est(),srcs(e),notes);$('cs').onclick=()=>saveFile('site-walk.csv',csv(S,est()),'text/csv');$('js').onclick=()=>saveFile('site-walk.json',JSON.stringify(S,null,1),'application/json');
 if($('au'))$('au').onclick=async()=>{for(const[i,s]of S.segs.entries()){const b=await load(s);if(b){saveFile(`walk-${String(i+1).padStart(2,'0')}.${/mp4/.test(b.type)?'m4a':/ogg/.test(b.type)?'ogg':'webm'}`,b);await new Promise(r=>setTimeout(r,350));}}};
 $('ar').onclick=()=>{location.href=arLink(S);};}
import {SRC} from './types.js';
const srcs=e=>{const k=new Set(e.rows.flatMap(r=>r.src));if(S.site.soil!=='loam'&&e.site[2])k.add('dig');if(S.site.access!=='easy')k.add('access');return[...k].map(x=>SRC[x]);};
async function stock(){const f=sessionStorage.hm8full;if(f){cat=index(JSON.parse(f));catInfo=`Full Stock Book retail list, ${cat.length} matching products. It is forgotten when you close this page.`;return;}
 try{const l=await shop();localStorage.hm8shop=JSON.stringify({at:Date.now(),l});cat=index(l);catInfo=`Online shop prices, ${cat.length} matching products, read just now.`;}
 catch{try{const c=JSON.parse(localStorage.hm8shop);cat=index(c.l);catInfo=`Stock Book is not answering. Using prices saved ${new Date(c.at).toLocaleDateString('en-AU')}.`;}catch{cat=null;catInfo='Stock Book is not answering. Australian averages are used where there is one.';}}}

// ---- Frame
function sheet(o){$('sheet').classList.toggle('open',o);setTimeout(()=>map?.invalidateSize(),50);}
function show(t){tab=t;for(const k of['site','walk','items','price']){$('t-'+k).hidden=k!==t;$('tb-'+k).setAttribute('aria-selected',k===t);}sheet(true);render();$('t-'+t).scrollTop=0;if(t==='items'&&openItem)document.querySelector(`.it[data-id="${openItem}"]`)?.scrollIntoView({block:'start'});}
function render(){const y=$('t-'+tab).scrollTop;({site,walk,items,price})[tab]();if(tab!=='items')$('n').textContent=S.items.length||'';$('t-'+tab).scrollTop=y;paint();}
['site','walk','items','price'].forEach(k=>$('tb-'+k).onclick=()=>tab===k&&$('sheet').classList.contains('open')&&innerWidth<=800?sheet(false):show(k));
async function use(s){S=s;openItem=null;now=-1;err='';await flush();jobs=(await DB.all('jobs').catch(()=>[])).sort((a,b)=>b.at-a.at);$('play').hidden=!S.segs.length;$('rec').textContent=S.segs.length?'Record more':'Record walk';$('clock').textContent=mmss(S.len);setMode(null);await drawMap();show('site');say(S.start?'':'Find the property, then set the start marker.');}
const LIVE='https://hardscapem8.com.au/walkview/',old=/github\.io$/.test(location.hostname);
const first=(await DB.all('jobs').catch(()=>[])).sort((a,b)=>b.at-a.at)[0];if(old&&!first)location.replace(LIVE);await use(first||fresh());if(old)$('msg').innerHTML=`Walk View with Google Maps is now at <a style="color:inherit" href="${LIVE}">hardscapem8.com.au/walkview</a>. Walks saved here stay on this page.`;stock().then(render);window.__walk={get S(){return S;},est};
