import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {STYLES,WANTS,TYPES,OPT,PRODUCTS} from './catalogue.js';
import {design,layout,active,like,dislike,leaveOut,allow,restore,quantity,setBeds,plantPoints,DEFAULT_BRIEF} from './design.js';
import {build,soil,house,plant,manual} from './build.js';
const $=id=>document.getElementById(id),msg=t=>{$('msg').textContent=t;$('msg').hidden=!t;},phone=matchMedia('(pointer:coarse)').matches,seed=()=>Math.random()*4294967295>>>0;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e;};
const LAWNS={real:'Real turf',syn:'Synthetic',none:'No lawn'};
let st=null,hist=[],sel=null,mode='walk',adding=null,items=[];

// Scene
const stage=$('stage'),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.05,200);
const rend=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
rend.setPixelRatio(Math.min(devicePixelRatio,2));rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;rend.toneMapping=THREE.ACESFilmicToneMapping;rend.toneMappingExposure=1.12;rend.xr.enabled=true;
rend.domElement.setAttribute('aria-label','3D view of your backyard design');stage.prepend(rend.domElement);
const sky=(()=>{const c=document.createElement('canvas');c.width=2;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#7fb2cf');g.addColorStop(.6,'#d3e4e6');g.addColorStop(1,'#e8ead9');x.fillStyle=g;x.fillRect(0,0,2,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
scene.add(new THREE.HemisphereLight('#e6f1f6','#7b7458',1.5));const sun=new THREE.DirectionalLight('#fff0d6',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
const root=new THREE.Group(),yard=new THREE.Group(),extras=new THREE.Group(),pins=new THREE.Group(),world=new THREE.Group();yard.name='design';extras.name='added';root.add(yard,extras,pins,world,sun,sun.target);scene.add(root);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(160,160).rotateX(-Math.PI/2).translate(0,-.05,0),new THREE.MeshStandardMaterial({color:'#a9ad83',roughness:1}));ground.receiveShadow=true;world.add(ground);
const box=new THREE.Box3Helper(new THREE.Box3(),'#E07B2E');box.visible=false;root.add(box);
const pinTex=l=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.beginPath();x.arc(32,32,25,0,7);x.fillStyle=l?'#0F4D5C':'#FBF7F0';x.fill();x.lineWidth=5;x.strokeStyle=l?'#FBF7F0':'#E07B2E';x.stroke();if(l){x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(20,33);x.lineTo(29,42);x.lineTo(45,23);x.stroke();}else{x.beginPath();x.arc(32,32,8,0,7);x.fillStyle='#E07B2E';x.fill();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.SpriteMaterial({map:t,sizeAttenuation:false,depthTest:false,transparent:true});};
const PIN=[pinTex(0),pinTex(1)],ctl=new OrbitControls(cam,rend.domElement);ctl.maxPolarAngle=1.5;ctl.enableDamping=true;

// Draw the design, rebuilding only what changed
const made=new Map();let bedKey='';
const free=g=>g.traverse(o=>{if(o.geometry)o.geometry.dispose();});
function draw(){
 items=active(st);const L=layout(st.b,st.p);setBeds(L.beds);const seen=new Set();
 for(const s of items){const key=JSON.stringify({...s,liked:0,opt:s.opt.id}),m=made.get(s.k);seen.add(s.k);if(m?.key===key){m.g.userData.s=s;continue;}
  if(m){yard.remove(m.g);free(m.g);}const g=build(s);g.userData={s,layer:TYPES[s.type].layer,pid:s.opt.id};yard.add(g);made.set(s.k,{key,g});}
 for(const[k,m]of made)if(!seen.has(k)){yard.remove(m.g);free(m.g);made.delete(k);}
 const bk=JSON.stringify([L.beds,st.b.w,st.b.d]);if(bk!==bedKey){bedKey=bk;for(const n of['soil','house']){const o=root.getObjectByName(n);if(o){o.removeFromParent();free(o);}}
  const so=soil(L.beds);so.name='soil';yard.add(so);const h=house(st.b.w);h.name='house';h.material=h.material.clone();h.material.side=THREE.FrontSide;world.add(h);
  const R=Math.max(st.b.w,st.b.d)*.75+3;sun.position.set(R*.55,R*1.1,-st.b.d/2+R*.35);sun.target.position.set(0,0,-st.b.d/2);Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:.5,far:R*3});sun.shadow.camera.updateProjectionMatrix();}
 extras.children.slice().forEach(c=>{extras.remove(c);free(c);});st.x.forEach((i,n)=>{const p=PRODUCTS.find(q=>q.id===i.id),m=manual(p);m.position.set(i.x,i.y,i.z);m.rotation.y=i.rot;m.name=p.name;m.userData.x=n;extras.add(m);});
 pins.clear();for(const s of items){const b=new THREE.Box3().setFromObject(made.get(s.k).g),q=root.worldToLocal(b.getCenter(new THREE.Vector3())),p=new THREE.Sprite(PIN[+s.liked]);
  const flat=['lawn','paving','path','edge','fence'].includes(s.type),h=s.type==='roof'?2:s.type==='fence'?1.3:Math.min(b.max.y-b.min.y+.2,2.4);
  p.position.set(s.type==='lawn'?0:s.type==='fence'||s.type==='edge'||s.type==='path'||s.type==='light'?s.x:q.x,flat&&s.type!=='fence'?.35:h,s.type==='paving'?s.z+s.d*.38:['fence','edge','path','light'].includes(s.type)?s.z:s.type==='lawn'?-(st.b.d*.32)-.6:q.z);
  p.scale.setScalar(['plant','shrub'].includes(s.type)&&!s.liked?.023:.031);p.userData.k=s.k;p.renderOrder=9;pins.add(p);}
 fenceVis();if(sel&&!items.some(s=>s.k===sel))sel=null;mark();picks();}
const fenceVis=()=>{const real=mode==='xr'||mode==='cam',f=made.get('fence');if(f)f.g.visible=!real;world.visible=!real;pins.children.forEach(p=>{if(p.userData.k==='fence')p.visible=!real;});scene.background=real?null:sky;};
function mark(){box.visible=!!sel;if(sel){root.updateMatrixWorld(true);const b=new THREE.Box3(),inv=root.matrixWorld.clone().invert();made.get(sel).g.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)));}});box.box.copy(b.expandByScalar(.05));}}
function commit(n){hist.push(st);if(hist.length>60)hist.shift();st=n;draw();}

// Rating
function show(k,note=''){sel=k;mark();const s=items.find(i=>i.k===k);if(!s){$('card').hidden=true;$('next').hidden=false;$('joy').hidden=!walking();return;}
 $('card').hidden=false;$('next').hidden=$('joy').hidden=true;closeSheet();$('cType').textContent=TYPES[s.type].label+(['plant','shrub'].includes(s.type)?', '+plantPoints(s).length+' here':'');$('cName').textContent=s.opt.name;$('cDesc').textContent=s.opt.desc;$('cNote').textContent=note;
 $('cLike').setAttribute('aria-pressed',s.liked);$('cLike').textContent=s.liked?'Liked':'Like it';$('cOut').hidden=['lawn','paving'].includes(s.type);}
const walking=()=>mode==='walk'||mode==='cam';
$('cLike').onclick=()=>{const was=st.like.includes(sel);commit(like(st,sel));show(sel,was?'':'Kept in your design.');};
$('cNo').onclick=()=>{const k=sel,t=st.opt[k],n=OPT[t].name,type=OPT[t].type;commit(dislike(st,k,seed()));
 if(st.opt[k])show(k,'Swapped from '+n+'. How is this one?');else{show(null);msg('That was the last '+TYPES[type].label.toLowerCase()+' option, so it has been taken out.');}};
$('cOut').onclick=()=>{const n=TYPES[OPT[st.opt[sel]].type].label;commit(leaveOut(st,sel));show(null);msg(n+' left out of the design.');};
$('cX').onclick=()=>show(null);
const ORDER=['paving','roof','dining','cook','lawn','pool','fire','play','veg','water','path','wall','shrub','tree','plant','edge','light','fence'];
let visited=new Set();
function next(){const c=items.filter(s=>!s.liked&&!(s.type==='fence'&&(mode==='xr'||mode==='cam'))).sort((a,b)=>ORDER.indexOf(a.type)-ORDER.indexOf(b.type));
 if(!c.length){show(null);msg("You've liked everything. Share your choices when you're ready.");tab('picks');return;}
 let s=c.find(i=>!visited.has(i.k));if(!s){visited.clear();s=c[0];}visited.add(s.k);show(s.k);if(mode==='walk')goTo(s);}
$('next').onclick=$('cNext').onclick=next;

// Walking
let yaw=0,pitch=-.08,fly=null;const pos=new THREE.Vector3(0,1.6,-.7),keys={},joy=[0,0];
function start(){pos.set(0,1.6,-Math.min(5,Math.max(2.4,st.b.d*.32))+.2);yaw=0;pitch=-.14;fly=null;}
function goTo(s){const c=pins.children.find(p=>p.userData.k===s.k).position,big=['roof','paving'].includes(s.type),D=st.b.d,W=st.b.w,far=big?Math.min(D*.6,6.5):s.type==='tree'?4.5:Math.max(2.6,Math.max(s.w<8?s.w:3,s.d<8?s.d:3)*.75+1.5);
 let dx=big?-s.x*.3:-c.x*.8,dz=big?-1:Math.abs(c.z)<D*.28?-1:1;if(/^(left|right)/.test(s.k)){dx=-Math.sign(s.x);dz=.45;}if(s.type==='edge'||s.type==='lawn'){dx*=.2;dz=1;}
 const l=Math.hypot(dx,dz)||1,to=new THREE.Vector3(THREE.MathUtils.clamp(c.x+dx/l*far,-W/2+.5,W/2-.5),1.6,THREE.MathUtils.clamp(c.z+dz/l*far,-D+.6,-.35));
 const ty=['roof','tree'].includes(s.type)?1.5:.45,vx=c.x-to.x,vz=c.z-to.z;let y=Math.atan2(-vx,-vz);while(y-yaw>Math.PI)y-=6.28318;while(y-yaw<-Math.PI)y+=6.28318;
 fly={t:0,a:pos.clone(),b:to,y0:yaw,y1:y,p0:pitch,p1:Math.atan2(ty-1.6,Math.hypot(vx,vz))-(innerWidth<800?.16:.06)};if(matchMedia('(prefers-reduced-motion:reduce)').matches)fly.t=.999;}
const inside=(s,x,z)=>Math.abs(x-s.x)<s.w/2+.12&&Math.abs(z-s.z)<s.d/2+.12;
function walk(dt){if(fly&&mode==='walk'){fly.t=Math.min(1,fly.t+dt/1.3);const e=fly.t*fly.t*(3-2*fly.t);pos.lerpVectors(fly.a,fly.b,e);yaw=fly.y0+(fly.y1-fly.y0)*e;pitch=fly.p0+(fly.p1-fly.p0)*e;if(fly.t===1)fly=null;}
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy[1],r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy[0];
 if(f||r){fly=null;const h=mode==='cam'?heading():yaw,l=Math.max(1,Math.hypot(f,r)),v=2.1*dt/l,nx=pos.x+(-Math.sin(h)*f+Math.cos(h)*r)*v,nz=pos.z+(-Math.cos(h)*f-Math.sin(h)*r)*v;
  const hit=(x,z)=>items.some(s=>['dining','cook','fire','pool','play','veg','water'].includes(s.type)&&inside(s,x,z)&&!inside(s,pos.x,pos.z)),W=st.b.w/2-.35,D=st.b.d-.35,X=THREE.MathUtils.clamp(nx,-W,W),Z=THREE.MathUtils.clamp(nz,-D,-.25);
  if(!hit(X,Z)){pos.x=X;pos.z=Z;}else if(!hit(X,pos.z))pos.x=X;else if(!hit(pos.x,Z))pos.z=Z;}
 cam.position.copy(pos);if(mode==='cam'&&gyro)cam.quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),yaw).multiply(gyro);else cam.rotation.set(pitch,yaw,0,'YXZ');}
const heading=()=>{const d=cam.getWorldDirection(new THREE.Vector3());return Math.atan2(-d.x,-d.z);};
addEventListener('keydown',e=>{if(!e.target.matches?.('input')&&walking()&&/^(w|a|s|d|arrow\w+)$/i.test(e.key)){keys[e.key.toLowerCase()]=1;if(e.key.startsWith('Arrow'))e.preventDefault();}if(e.key==='Escape')show(null);});
addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in keys)delete keys[k];});
const J=$('joy');let jid=null;const jm=e=>{const b=J.getBoundingClientRect();let x=(e.clientX-b.x-52)/42,y=(e.clientY-b.y-52)/42;const l=Math.max(1,Math.hypot(x,y));joy[0]=x/l;joy[1]=y/l;J.firstElementChild.style.transform=`translate(${joy[0]*30}px,${joy[1]*30}px)`;};
J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);jm(e);};J.onpointermove=e=>{if(e.pointerId===jid)jm(e);};J.onpointerup=J.onpointercancel=()=>{jid=null;joy[0]=joy[1]=0;J.firstElementChild.style.transform='';};

// Tapping
const ray=new THREE.Raycaster();let down=null;ray.params.Line.threshold=0;
function hitAt(){const ph=pins.visible?ray.intersectObjects(pins.children.filter(p=>p.visible)):[];if(ph.length)return{k:ph.sort((a,b)=>a.distance-b.distance)[0].object.userData.k};
 const h=ray.intersectObjects([yard,extras],true).find(q=>{for(let o=q.object;o;o=o.parent)if(!o.visible)return false;return true;});if(!h)return null;for(let o=h.object;o;o=o.parent){if(o.userData.s)return{k:o.userData.s.k};if(o.userData.x!==undefined)return{x:o.userData.x};}return null;}
function tap(){if(adding){const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-root.position.y),p=ray.ray.intersectPlane(plane,new THREE.Vector3());if(p)put(p);return;}
 const h=hitAt();if(h?.k)show(h.k);else if(h){const i=h.x;const n=PRODUCTS.find(p=>p.id===st.x[i].id).name;commit({...st,x:st.x.filter((_,j)=>j!==i)});msg(n+' removed. Tap Undo in Tools to put it back.');}else show(null);}
function put(p){const q=root.worldToLocal(p.clone());commit({...st,x:[...st.x,{id:adding.id,x:+q.x.toFixed(3),y:Math.max(0,+q.y.toFixed(3)),z:+q.z.toFixed(3),rot:0}]});msg(adding.name+' added. Tap again for another, or tap it in Tools to stop.');}
const cv=rend.domElement;cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,id:e.pointerId,m:0};if(walking())cv.setPointerCapture(e.pointerId);};
cv.onpointermove=e=>{if(!down||e.pointerId!==down.id)return;down.m=Math.max(down.m,Math.hypot(e.clientX-down.x,e.clientY-down.y));if(walking()&&down.m>6){fly=null;yaw+=(e.clientX-down.lx)*.0045;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-down.ly)*.0035,-1.3,1.1);}down.lx=e.clientX;down.ly=e.clientY;};
cv.onpointerup=e=>{if(down&&down.m<=7&&mode!=='xr'){const b=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.x)/b.width*2-1,1-(e.clientY-b.y)/b.height*2),cam);tap();}down=null;};cv.onpointercancel=()=>down=null;

// Views
let stream=null,gyro=null,xs=null,hits=null,placed=false;
const reticle=new THREE.Mesh(new THREE.RingGeometry(.14,.18,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#E07B2E'}));reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);
function view(m){if(mode==='cam'&&m!=='cam')stopCam();mode=m;ctl.enabled=m==='top';$('vWalk').setAttribute('aria-pressed',m==='walk');$('vTop').setAttribute('aria-pressed',m==='top');$('vAR').setAttribute('aria-pressed',m==='xr'||m==='cam');
 $('joy').hidden=!walking()||!$('card').hidden;fenceVis();size();
 if(m==='top'){const D=st.b.d,W=st.b.w,R=Math.max(D,W/Math.min(1.2,cam.aspect));ctl.target.set(0,0,-D/2);cam.position.set(W*.12,R*1.02,-D/2+R*.62);ctl.update();}}
$('vWalk').onclick=()=>{start();view('walk');hint();};$('vTop').onclick=()=>{view('top');msg('Drag to turn, pinch or scroll to zoom. Tap anything to rate it.');};
const hint=()=>msg(phone?'Drag to look, use the pad to walk. Tap anything to rate it.':'Drag to look, use W A S D or arrow keys to walk. Click anything to rate it.');
$('vAR').onclick=async()=>{let ok=false;try{ok=!!navigator.xr&&await navigator.xr.isSessionSupported('immersive-ar');}catch{}if(ok)return startXR();if(phone)return startCam();msg('AR needs a phone. Use Share link in Tools, then open it on your phone.');};
async function startXR(){try{xs=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay','light-estimation'],domOverlay:{root:$('app')}});
 rend.xr.setReferenceSpaceType('local');await rend.xr.setSession(xs);hits=await xs.requestHitTestSource({space:await xs.requestReferenceSpace('viewer')});}
 catch(e){console.warn('AR start failed:',e);if(xs)try{await xs.end();}catch{}xs=null;msg(e.name==='NotAllowedError'||e.name==='SecurityError'?'AR was blocked. Allow the camera for this page, then try again.':'AR could not start on this phone. Walk view still works.');return;}
 document.body.classList.add('xr');show(null);view('xr');arPlace();$('arbar').hidden=false;
 xs.addEventListener('end',()=>{xs=hits=null;placed=false;reticle.visible=false;root.visible=true;root.position.set(0,0,0);root.rotation.set(0,0,0);document.body.classList.remove('xr');$('arbar').hidden=true;start();view('walk');show(null);hint();});}
function arPlace(){placed=false;root.visible=false;show(null);$('next').hidden=true;msg('Stand at your back door and face the yard. Point at the ground, then tap to lay out the design.');}
$('app').addEventListener('beforexrselect',e=>{if(e.target.closest('button,#card'))e.preventDefault();});
const con=rend.xr.getController(0);scene.add(con);con.addEventListener('select',()=>{if(!placed){if(!reticle.visible)return;root.position.setFromMatrixPosition(reticle.matrix);const d=rend.xr.getCamera().getWorldDirection(new THREE.Vector3());root.rotation.y=Math.atan2(-d.x,-d.z);root.visible=placed=true;reticle.visible=false;$('next').hidden=false;mark();msg('Walk through it. Tap anything to say if you like it.');return;}
 con.updateMatrixWorld();ray.ray.origin.setFromMatrixPosition(con.matrixWorld);ray.ray.direction.set(0,0,-1).transformDirection(con.matrixWorld);ray.camera=rend.xr.getCamera();tap();});
$('arL').onclick=()=>{root.rotation.y+=.087;};$('arR').onclick=()=>{root.rotation.y-=.087;};$('arMove').onclick=()=>mode==='xr'?arPlace():(start(),root.rotation.y=0,orient0=null);$('arEnd').onclick=()=>xs?xs.end():(view('walk'),hint());
// iPhone and iPad: the browser can't track steps, so use the camera with the motion sensor and the walk pad.
let orient0=null;function onTilt(e){if(e.beta===null)return;const r=THREE.MathUtils.degToRad,q=new THREE.Quaternion().setFromEuler(new THREE.Euler(r(e.beta),r(e.alpha),-r(e.gamma),'YXZ')).multiply(new THREE.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),-r(screen.orientation?.angle??window.orientation??0)));
 if(orient0===null){const d=new THREE.Vector3(0,0,-1).applyQuaternion(q);orient0=Math.atan2(-d.x,-d.z);yaw=-orient0;}gyro=q;}
async function startCam(){const D=window.DeviceOrientationEvent,mot=D?.requestPermission?D.requestPermission().catch(()=>'denied'):Promise.resolve(D?'granted':'none');
 const vid=navigator.mediaDevices?.getUserMedia?navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false}):Promise.reject(Error('none'));
 let s;try{s=await vid;}catch{msg('The camera is blocked here. Allow the camera for this page, then try again. Walk view still works.');return;}
 stream=s;$('cam').srcObject=s;$('cam').hidden=false;await $('cam').play().catch(()=>{});const m=await mot;show(null);start();orient0=null;gyro=null;closeSheet();if(m==='granted')addEventListener('deviceorientation',onTilt);view('cam');$('arbar').hidden=false;
 msg(m==='granted'?'Turn your phone to look around and use the pad to walk. Tap anything to rate it.':'Drag to look around and use the pad to walk. Tap anything to rate it.');}
function stopCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;$('cam').srcObject=null;$('cam').hidden=true;removeEventListener('deviceorientation',onTilt);gyro=null;root.rotation.y=0;$('arbar').hidden=true;start();}

function size(){if(rend.xr.isPresenting)return;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;cam.aspect=w/h;cam.fov=cam.aspect<1?70:58;cam.updateProjectionMatrix();rend.setSize(w,h,false);}
new ResizeObserver(size).observe(stage);let last=0;
rend.setAnimationLoop((t,f)=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!st)return;
 if(f&&hits&&!placed){const h=f.getHitTestResults(hits),p=h[0]?.getPose(rend.xr.getReferenceSpace());reticle.visible=!!p;if(p)reticle.matrix.fromArray(p.transform.matrix);}
 if(mode==='top')ctl.update();else if(walking())walk(dt);rend.render(scene,cam);});

// Panels
const openTab=()=>['brief','picks','tools'].find(t=>!$('t-'+t).hidden);
function tab(t,open=true){for(const k of['brief','picks','tools']){$('t-'+k).hidden=k!==t;$('tb-'+k).setAttribute('aria-selected',k===t);}$('sheet').classList.toggle('open',open);}
const closeSheet=()=>$('sheet').classList.remove('open');
for(const k of['brief','picks','tools'])$('tb-'+k).onclick=()=>{const o=$('sheet').classList.contains('open')&&openTab()===k&&innerWidth<=800;if(innerWidth<=800&&!o)show(null);tab(k,!o);};
const chips=(id,o,type)=>Object.entries(o).forEach(([v,l])=>$(id).append(el('label',{},el('input',{type,name:id,value:v}),el('span',{textContent:l}))));
chips('bstyle',STYLES,'radio');chips('bwants',WANTS,'checkbox');chips('blawn',LAWNS,'radio');
function fill(b){$('bw').value=b.w;$('bd').value=b.d;$('bcare').checked=b.care==='low';document.querySelectorAll('#bstyle input').forEach(i=>i.checked=i.value===b.style);document.querySelectorAll('#blawn input').forEach(i=>i.checked=i.value===b.lawn);document.querySelectorAll('#bwants input').forEach(i=>i.checked=b.wants.includes(i.value));}
function made1(n,first){visited.clear();commit(n);show(null);const sk=layout(st.b,st.p).skipped;if(mode!=='top'){start();view('walk');}else view('top');closeSheet();
 if(sk.length)msg('No room for: '+sk.map(k=>WANTS[k].toLowerCase()).join(', ')+'. A bigger yard or fewer items will help.');else first?hint():msg('Here is your design. Tap anything to rate it, or tap Next item.');}
$('brief').onsubmit=e=>{e.preventDefault();const v=s=>document.querySelector(s+' input:checked')?.value,b={w:+$('bw').value,d:+$('bd').value,style:v('#bstyle'),lawn:v('#blawn'),care:$('bcare').checked?'low':'any',wants:[...document.querySelectorAll('#bwants input:checked')].map(i=>i.value)};made1(design(b,{...st,gone:[]},seed()));};
function picks(){const P=$('t-picks'),lk=items.filter(s=>s.liked),out=st.gone.filter(k=>st.opt[k]);$('n').textContent=lk.length+st.no.length||'';P.replaceChildren();
 const list=(h,rows)=>{if(rows.length)P.append(el('h2',{textContent:h}),el('ul',{className:'picks'},...rows));};
 if(!lk.length&&!st.no.length&&!out.length)P.append(el('p',{className:'help',textContent:'Nothing rated yet. Tap Next item to be taken to each part of the garden, then say if you like it.'}));
 list('Likes',lk.map(s=>el('li',{},el('button',{className:'go',onclick:()=>{if(mode==='walk')goTo(s);show(s.k);}},el('b',{textContent:s.opt.name}),el('small',{textContent:TYPES[s.type].label})),el('button',{textContent:'Unlike',onclick:()=>commit(like(st,s.k))}))));
 list("Doesn't like",st.no.map(id=>el('li',{},el('span',{},el('b',{textContent:OPT[id].name}),el('small',{textContent:TYPES[OPT[id].type].label})),el('button',{textContent:'Allow again',onclick:()=>commit(allow(st,id,seed()))}))));
 list('Left out',out.map(k=>el('li',{},el('b',{textContent:TYPES[OPT[st.opt[k]].type].label+': '+OPT[st.opt[k]].name}),el('button',{textContent:'Put back',onclick:()=>commit({...st,gone:st.gone.filter(x=>x!==k)})}))));
 P.append(el('div',{className:'btns',style:'margin-top:16px'},el('button',{className:'primary wide',textContent:lk.length||st.no.length?'Redesign around my choices':'Show me another design',onclick:()=>made1(design(st.b,st,seed()))}),el('button',{textContent:'Next item',onclick:next}),el('button',{textContent:'Share my choices',onclick:()=>share(true)})));}

// Add by hand
PRODUCTS.forEach(p=>$('tray').append(el('button',{textContent:p.name,ariaPressed:'false',onclick:e=>{const on=adding!==p;adding=on?p:null;[...$('tray').children].forEach(b=>b.setAttribute('aria-pressed',b===e.target&&on));if(on){show(null);closeSheet();}msg(on?'Tap the ground to add: '+p.name:'Stopped adding.');}})));
$('undo').onclick=()=>{if(!hist.length)return msg('Nothing to undo.');st=hist.pop();draw();fill(st.b);show(null);if(mode==='top')view('top');msg('Undone.');};
$('reset').onclick=()=>{fill(DEFAULT_BRIEF);made1(design(DEFAULT_BRIEF,null,seed()));tab('brief');msg('Started again. Undo in Tools brings the last design back.');};

// Save, share and export
$('save').onclick=()=>{try{localStorage.setItem('garden',JSON.stringify(st));msg('Saved on this device.');}catch{msg('This browser will not save here. Use Share link instead.');}};
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
const link=()=>location.href.split('#')[0]+'#'+enc(st);
function summary(){const l=items.filter(s=>s.liked).map(s=>'- '+TYPES[s.type].label+': '+s.opt.name);return`My backyard, ${st.b.w} x ${st.b.d} m, ${STYLES[st.b.style]} style\n\nLikes:\n${[...new Set(l)].join('\n')||'- None yet'}\n\nDoesn't like:\n${st.no.map(i=>'- '+TYPES[OPT[i].type].label+': '+OPT[i].name).join('\n')||'- None'}`;}
async function share(full){const u=link(),d={title:'My backyard design',url:u};if(full)d.text=summary();try{if(navigator.share&&phone){await navigator.share(d);return;}}catch(e){if(e.name==='AbortError')return;}
 const t=full?d.text+'\n\n'+u:u;try{await navigator.clipboard.writeText(t);msg(full?'Choices and link copied. Paste them into a message.':'Link copied.');}catch{dl('my-backyard.txt',new Blob([t]));msg('Copying is blocked here, so your choices were downloaded.');}}
$('share').onclick=()=>share(false);
function dl(n,b){const a=el('a',{href:URL.createObjectURL(b),download:n});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9000);}
const flat=()=>[...items.flatMap(s=>{const L=TYPES[s.type].layer,b={id:s.opt.id,name:s.opt.name,layer:L,slot:s.k,liked:s.liked};if(s.type==='plant'||s.type==='shrub')return plantPoints(s).map(([x,z,k])=>({...b,x:s.x+x,y:s.y,z:s.z+z,r:s.opt.r*k}));if(s.type==='tree')return[{...b,x:s.x,y:s.y,z:s.z,r:s.opt.r}];if(s.pts)return s.pts.map(([x,z])=>({...b,x,y:0,z,w:s.w,d:s.d}));if(s.segs)return s.segs.map(g=>({...b,line:g}));if(s.type==='fence')return[[-s.W/2,0,-s.W/2,-s.D],[-s.W/2,-s.D,s.W/2,-s.D],[s.W/2,-s.D,s.W/2,0]].map(g=>({...b,line:g}));return[{...b,x:s.x,y:s.y||0,z:s.z,w:s.w,d:s.d}];}),
 ...st.x.map(i=>{const p=PRODUCTS.find(q=>q.id===i.id);return{...i,name:p.name,layer:p.layer,w:p.w,d:p.d,r:p.r,added:true};})];
$('exJSON').onclick=()=>dl('garden.json',new Blob([JSON.stringify({units:'m',brief:st.b,items:flat(),design:st},null,2)],{type:'application/json'}));
$('exDXF').onclick=()=>{const F=flat(),n=v=>(+v).toFixed(3),Ls=[...new Set([...F.map(i=>i.layer),'G-ANNO'])];let s='0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n'+Ls.length+'\n';Ls.forEach((l,i)=>s+='0\nLAYER\n2\n'+l+'\n70\n0\n62\n'+(i%6+1)+'\n6\nCONTINUOUS\n');s+='0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n';
 const line=(l,a,b,c,d)=>s+=`0\nLINE\n8\n${l}\n10\n${n(a)}\n20\n${n(b)}\n30\n0\n11\n${n(c)}\n21\n${n(d)}\n31\n0\n`,txt=(x,y,t)=>s+=`0\nTEXT\n8\nG-ANNO\n10\n${n(x)}\n20\n${n(y)}\n30\n0\n40\n0.15\n1\n${t}\n`;
 F.forEach(i=>{const y=-i.z;if(i.line)line(i.layer,i.line[0],-i.line[1],i.line[2],-i.line[3]);else if(i.w){const c=Math.cos(i.rot||0),q=Math.sin(i.rot||0),P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*i.w/2,b*i.d/2]).map(([a,b])=>[i.x+a*c+b*q,y+a*q-b*c]);P.forEach((p,j)=>line(i.layer,...p,...P[(j+1)%4]));}else s+=`0\nCIRCLE\n8\n${i.layer}\n10\n${n(i.x)}\n20\n${n(y)}\n30\n0\n40\n${n(i.r)}\n`;if(i.added)txt(i.x,y,i.name);});
 items.forEach(s0=>txt(s0.x,-s0.z,s0.opt.name.replace(/[^\x20-\x7e]/g,'')));dl('garden.dxf',new Blob([s+'0\nENDSEC\n0\nEOF\n'],{type:'application/dxf'}));msg('CAD plan downloaded, in metres and in layers.');};
$('exGLB').onclick=async()=>{msg('Making the 3D model…');try{const{GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js'),g=new THREE.Group();g.add(yard.clone(),extras.clone());g.traverse(o=>o.userData={});dl('garden.glb',new Blob([await new GLTFExporter().parseAsync(g,{binary:true})],{type:'model/gltf-binary'}));msg('3D model downloaded.');}catch{msg('The 3D model could not be made on this device.');}};
$('exPDF').onclick=()=>{const E=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),R={};items.forEach(s=>{const q=quantity(s,items),k=s.opt.id,m=/^([\d.]+)(.*)$/.exec(q);R[k]??={t:TYPES[s.type].label,n:s.opt.name,q:0,u:m[2],l:0};R[k].q+=+m[1];R[k].l|=s.liked;});st.x.forEach(i=>{const p=PRODUCTS.find(q=>q.id===i.id),k='x'+i.id;R[k]??={t:'Added by hand',n:p.name,q:0,u:'',l:0};R[k].q++;});
 const h=`<!doctype html><meta charset="utf-8"><title>Backyard schedule</title><style>body{font:15px/1.4 sans-serif;margin:32px;color:#17262B}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ccc;padding:7px;text-align:left}</style><h1>Backyard schedule</h1><p>${st.b.w} x ${st.b.d} m, ${STYLES[st.b.style]} style</p><table><tr><th>Part</th><th>Product</th><th>Quantity</th><th>Customer</th></tr>${Object.values(R).map(r=>`<tr><td>${E(r.t)}</td><td>${E(r.n)}</td><td>${Math.round(r.q*10)/10}${E(r.u)}</td><td>${r.l?'Likes':''}</td></tr>`).join('')}</table><p>Doesn't like: ${E(st.no.map(i=>OPT[i].name).join(', ')||'none')}</p><p>Areas and lengths are net, with no waste allowance. Check on site before ordering.</p>`;
 let w=null;try{w=open('','_blank');}catch{}if(w){w.document.write(h);w.document.close();w.print();}else{dl('backyard-schedule.html',new Blob([h],{type:'text/html'}));msg('Schedule downloaded. Open it to print or save as PDF.');}};
let mr=null;$('rec').onclick=()=>{if(mr){mr.stop();return;}try{const type=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),c=[];mr=new MediaRecorder(rend.domElement.captureStream(30),{mimeType:type});mr.ondataavailable=e=>c.push(e.data);mr.onstop=()=>{dl('walkthrough.'+(type.includes('mp4')?'mp4':'webm'),new Blob(c,{type}));mr=null;$('rec').textContent='Record video';msg('Video downloaded.');};mr.start();$('rec').textContent='Stop recording';msg('Recording the 3D view. For AR, use your phone screen recorder.');}catch{mr=null;msg('Recording is not supported here.');}};

// Start
let d=null,from='';try{const h=location.hash.slice(1);if(h){d=restore(dec(h));from='link';}}catch{}
if(!d)try{const s=localStorage.getItem('garden');if(s){d=restore(JSON.parse(s));from='saved';}}catch{}
st=d?.v===2?d:{...design(DEFAULT_BRIEF,null,seed()),x:d?.x||[]};
if(d?.v===1)st.gone=layout(st.b,st.p).slots.map(s=>s.k).filter(k=>k!=='lawn');
fill(st.b);tab('brief');draw();if(d?.v===1)view('top');else{start();view('walk');}
if(from)closeSheet();if(from==='link'&&!d)msg('That link could not be read, so here is a fresh design.');else if(d)msg(from==='saved'?'Your saved design is open. Tap anything to rate it.':'Shared design open. Tap anything to rate it.');else hint();
window.__m8={get s(){return{st,mode,sel,items:items.length,pos:pos.toArray(),tris:rend.info.render.triangles,calls:rend.info.render.calls}},screen(k){const p=pins.children.find(p=>p.userData.k===k).getWorldPosition(new THREE.Vector3()).project(cam),b=cv.getBoundingClientRect();return[b.x+(p.x+1)/2*b.width,b.y+(1-p.y)/2*b.height,p.z]}};
