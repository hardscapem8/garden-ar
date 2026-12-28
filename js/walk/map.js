// The map or plan underneath, and turning GPS fixes into a place on it.
import * as L from '../../vendor/leaflet/leaflet-src.esm.js';
export {L};
const R=6378137,rad=Math.PI/180;
export const enu=(g,o)=>[(g[1]-o[1])*rad*R*Math.cos(o[0]*rad),(g[0]-o[0])*rad*R]; // east, north in metres
const back=(e,o)=>[o[0]+e[1]/R/rad,o[1]+e[0]/(R*Math.cos(o[0]*rad))/rad];
export function dist(kind,a,b){const[x,y]=kind==='plan'?[b[1]-a[1],b[0]-a[0]]:enu(b,a);return Math.hypot(x,y);}
export const lengthOf=(kind,pts)=>pts.slice(1).reduce((s,p,i)=>s+dist(kind,pts[i],p),0);
export function areaOf(kind,pts){if(pts.length<3)return 0;const q=pts.map(p=>kind==='plan'?[p[1],p[0]]:enu(p,pts[0]));return Math.abs(q.reduce((s,a,i)=>{const b=q[(i+1)%q.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;}
// anchor = {g: GPS fix, p: the true spot on the map}. rot turns true north to plan north.
export function place(kind,anchor,rot,g){if(!anchor?.g)return kind==='plan'?null:g;const e=enu(g,anchor.g);if(kind!=='plan')return back(e,anchor.p);const c=Math.cos(rot),s=Math.sin(rot);return[anchor.p[0]+e[0]*s+e[1]*c,anchor.p[1]+e[0]*c-e[1]*s];}
export function turn(a,b){const e=enu(b.g,a.g),d=[b.p[1]-a.p[1],b.p[0]-a.p[0]];if(Math.hypot(...e)<8||Math.hypot(...d)<8)return null;return Math.atan2(d[1],d[0])-Math.atan2(e[1],e[0]);}
// Google satellite, through Google's Map Tiles API. The key only works on hardscapem8.com.au and stays on that server.
const KEYS=['../api/measure.php?a=gmkey'];let ses;
async function session(){if(ses&&ses.until>Date.now())return ses;const j=async(u,o)=>{const r=await fetch(u,{...o,signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('answer '+r.status);return r.json();};
 const k=(await j(new URL(KEYS[0],location.href))).key;if(!k)throw Error('no key');const s=await j('https://tile.googleapis.com/v1/createSession?key='+encodeURIComponent(k),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mapType:'satellite',language:'en-AU',region:'AU'})});
 return ses={q:'session='+encodeURIComponent(s.session)+'&key='+encodeURIComponent(k),size:s.tileWidth||256,until:Date.now()+36e5*12};}
async function google(m){const{q,size}=await session();if(!m._container)return;const A=m.attributionControl;let last='';
 const T=L.tileLayer('https://tile.googleapis.com/v1/2dtiles/{z}/{x}/{y}?'+q,{maxNativeZoom:21,maxZoom:22,tileSize:size,attribution:'Search © OpenStreetMap'}).addTo(m);
 const logo=L.control({position:'bottomleft'});logo.onAdd=()=>{const i=L.DomUtil.create('img','glogo');i.src='https://maps.gstatic.com/mapfiles/api-3/images/google_white5.png';i.alt='Google';return i;};logo.addTo(m);
 // Google asks for the photo owners to be named for the area on screen.
 const credit=async()=>{if(!m._container)return;const b=m.getBounds();try{const v=await(await fetch(`https://tile.googleapis.com/tile/v1/viewport?${q}&zoom=${Math.min(21,Math.round(m.getZoom()))}&north=${b.getNorth()}&south=${b.getSouth()}&east=${b.getEast()}&west=${b.getWest()}`)).json();if(!m._container)return;const p=m.getCenter(),top=Math.max(0,...(v.maxZoomRects||[]).filter(r=>p.lat<=r.north&&p.lat>=r.south&&p.lng<=r.east&&p.lng>=r.west).map(r=>r.maxZoom));if(top&&Math.min(top,22)!==T.options.maxNativeZoom){T.options.maxNativeZoom=Math.min(top,22);T.redraw();}const c=document.createElement('i');c.textContent='Map data ©'+new Date().getFullYear()+' Google'+(v.copyright?', '+v.copyright:'');if(last)A.removeAttribution(last);last=c.innerHTML;A.addAttribution(last);}catch{}};
 m.on('moveend',credit);credit();}
// Only used when Google does not answer.
function esri(m){const E='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/',lay=z=>L.tileLayer(E+'tile/{z}/{y}/{x}',{maxNativeZoom:z,maxZoom:22,attribution:'Imagery © Esri, Maxar, Earthstar Geographics. Search © OpenStreetMap'}).addTo(m);let top=18,cur=lay(18),last='';
  // Country areas have no close-up photos, so use the sharpest level that exists where the map is.
  const best=async()=>{if(m.getZoom()<17)return;const c=m.getCenter(),k=m.project(c,14).divideBy(256).floor();if(last===k+'')return;last=k+'';try{for(const z of[20,19,18,17]){const t=m.project(c,z).divideBy(256).floor(),j=await(await fetch(`${E}tilemap/${z}/${t.y}/${t.x}/1/1`)).json();if(j.data?.[0]){if(z!==top&&m._container){const o=cur;top=z;cur=lay(z);o.remove();}return;}}}catch{last='';}};m.on('moveend',best);best();}
export function makeMap(el,base,url){const plan=base.kind==='plan';
 const m=L.map(el,{crs:plan?L.CRS.Simple:L.CRS.EPSG3857,zoomControl:false,attributionControl:true,minZoom:plan?-3:3,maxZoom:plan?9:22,zoomSnap:plan?.25:1,doubleClickZoom:false});
 m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');L.control.zoom({position:'topright'}).addTo(m);
 if(plan){const b=[[0,0],[base.h*base.mpp,base.w*base.mpp]];L.imageOverlay(url,b).addTo(m);m.fitBounds(b);m.setMaxBounds(L.latLngBounds(b).pad(.6));}
 else{m.setView(base.c||[-37.8284,140.7804],base.z||(base.c?20:14));google(m).catch(e=>{console.warn('Google Maps',e.message);if(m._container){esri(m);m.fire('nogoogle');}});}
 return m;}
export async function search(q){const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=au&q='+encodeURIComponent(q));if(!r.ok)throw Error();return(await r.json()).map(x=>({n:x.display_name,c:[+x.lat,+x.lon]}));}
export async function planImage(file){let c=document.createElement('canvas');
 if(/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name)){const v='https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/',pdf=await import(v+'pdf.min.mjs');const w=new Blob([`import '${v}pdf.worker.min.mjs'`],{type:'text/javascript'});pdf.GlobalWorkerOptions.workerPort=new Worker(URL.createObjectURL(w),{type:'module'});
  const doc=await pdf.getDocument({data:await file.arrayBuffer()}).promise,pg=await doc.getPage(1),v1=pg.getViewport({scale:1}),vp=pg.getViewport({scale:2400/Math.max(v1.width,v1.height)});c.width=vp.width;c.height=vp.height;await pg.render({canvas:c,canvasContext:c.getContext('2d'),viewport:vp}).promise;}
 else{const i=await createImageBitmap(file),k=Math.min(1,2800/Math.max(i.width,i.height));c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);}
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));if(!blob)throw Error('empty');return{blob,w:c.width,h:c.height};}
