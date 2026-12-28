// Recording in short pieces, playing them back in order, and turning them into text on the device.
const mime=()=>['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].find(m=>window.MediaRecorder?.isTypeSupported(m))||'';
export class Recorder{
 constructor(onSeg,onState){this.onSeg=onSeg;this.onState=onState;this.base=0;this.on=false;this.level=0;}
 get t(){return this.on?this.base+(performance.now()-this.t0)/1000:this.base;}
 async start(base){if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('unsupported');this.base=base;
  this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}});
  this.ac=new(window.AudioContext||window.webkitAudioContext)();this.ac.resume?.();this.an=this.ac.createAnalyser();this.an.fftSize=1024;this.ac.createMediaStreamSource(this.stream).connect(this.an);
  this.buf=new Uint8Array(1024);this.t0=performance.now();this.on=true;this.waits=[];this.quiet=0;this.piece();
  this.stream.getAudioTracks()[0].onended=()=>this.on&&this.onState('lost');
  this.tick=setInterval(()=>{this.an.getByteTimeDomainData(this.buf);let s=0;for(const v of this.buf)s+=(v-128)**2;this.level=Math.sqrt(s/1024)/128;this.quiet=this.level<.015?this.quiet+1:0;const d=this.t-this.cur.t0;if(d>27||(d>16&&this.quiet>=3))this.piece();},100);}
 // The next piece starts before the last one stops, so no words are lost at the join.
 piece(){const old=this.cur,m=mime(),r=new MediaRecorder(this.stream,{...(m?{mimeType:m}:{}),audioBitsPerSecond:48000}),p={r,t0:this.t,parts:[]};
  r.ondataavailable=e=>e.data.size&&p.parts.push(e.data);p.done=new Promise(ok=>r.onstop=async()=>{const b=new Blob(p.parts,{type:r.mimeType||m});if(b.size)await this.onSeg({t0:p.t0,dur:p.t1-p.t0},b);ok();});
  r.start();this.cur=p;this.waits.push(p.done);if(old)this.end(old);}
 end(p){p.t1=this.t;if(p.r.state!=='inactive')p.r.stop();else p.done=null;}
 async stop(){if(!this.on)return this.base;clearInterval(this.tick);const t=this.t;this.end(this.cur);this.on=false;this.base=t;this.cur=null;this.level=0;const w=this.waits;await Promise.race([Promise.all(w),new Promise(r=>setTimeout(r,4000))]);this.stream.getTracks().forEach(x=>x.stop());this.ac.close();return t;}}
export class Player{
 constructor(load,onTime,onEnd){this.load=load;this.a=new Audio();this.a.preload='auto';this.onTime=onTime;this.onEnd=onEnd;this.i=0;this.playing=false;
  this.a.onended=()=>this.next();this.a.onerror=()=>this.playing&&this.next();const f=()=>{if(this.playing){this.onTime(this.t);requestAnimationFrame(f);}};this.loop=f;}
 get t(){const s=this.segs?.[this.i];return s?s.t0+Math.min(this.a.currentTime,s.dur||1e9):0;}
 async next(){if(!this.playing)return;if(this.i+1<this.segs.length)await this.go(this.i+1,0);else{this.stop();this.onEnd();}}
 async go(i,off){this.i=i;const b=await this.load(this.segs[i]);if(!b)return this.next();URL.revokeObjectURL(this.url);this.a.src=this.url=URL.createObjectURL(b);if(off>.1)await new Promise(r=>{this.a.onloadedmetadata=r;setTimeout(r,1500);}).then(()=>{this.a.currentTime=off;});if(this.playing)await this.a.play();}
 async play(segs,t=0){this.segs=[...segs].sort((a,b)=>a.t0-b.t0);let i=this.segs.findIndex(s=>t<s.t0+s.dur);if(i<0)i=0,t=0;const was=this.playing;this.playing=true;await this.go(i,Math.max(0,t-this.segs[i].t0));if(!was)this.loop();}
 stop(){this.playing=false;this.a.pause();}}
async function pcm(blob){const o=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,16000,16000),b=await o.decodeAudioData(await blob.arrayBuffer());
 const n=Math.ceil(b.duration*16000),c=new OfflineAudioContext(1,n,16000),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start();return(await c.startRendering()).getChannelData(0);}
let worker,wid=0;
const ask=(msg,tr,onP)=>new Promise((ok,no)=>{worker??=new Worker(new URL('./speech.js',import.meta.url),{type:'module'});const id=++wid,h=e=>{if(e.data.id!==id)return;if(e.data.p!=null)return onP?.(e.data.p);off();e.data.err?no(Error(e.data.err)):ok(e.data.out);},x=()=>{off();worker?.terminate();worker=null;no(Error('worker'));},off=()=>{worker?.removeEventListener('message',h);worker?.removeEventListener('error',x);};worker.addEventListener('message',h);worker.addEventListener('error',x);worker.postMessage({id,...msg},tr);});
export const phone=/iPhone|iPad|Android/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const NOISE=/^[\s\W]*$|^\W*(\[|\()|^\W*(thank you|thanks for watching|you|bye)\W*$/i;
// Each piece is done alone, so one bad piece never loses the rest.
export async function transcribe(segs,load,model,onP,onDone){await ask({load:model},[],p=>onP('model',p));let bad=0;
 for(let i=0;i<segs.length;i++){onP('piece',i,segs.length);const s=segs[i];try{const b=await load(s);if(!b)throw Error('missing');const a=await pcm(b);let peak=0;for(let k=0;k<a.length;k+=8)peak=Math.max(peak,Math.abs(a[k]));
   const out=peak<.01?[]:await ask({audio:a},[a.buffer]);await onDone(s,out.filter(c=>!NOISE.test(c.text)).map(c=>({t:s.t0+(c.timestamp?.[0]||0),x:c.text.trim()})));}
  catch(e){console.warn('speech piece',i,e);if(e.message==='worker')throw e;bad++;}}
 return bad;}
