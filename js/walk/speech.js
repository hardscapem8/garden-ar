// Runs Whisper inside the browser. The audio is never sent anywhere.
let pipe;
onmessage=async({data:d})=>{try{
 if(d.load){if(pipe?.m!==d.load){const{pipeline}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2');const f={};pipe=await pipeline('automatic-speech-recognition','onnx-community/whisper-'+d.load,{dtype:'q8',device:'wasm',progress_callback:p=>{if(p.status==='progress'&&p.total){f[p.file]=[p.loaded,p.total];const v=Object.values(f);postMessage({id:d.id,p:v.reduce((a,b)=>a+b[0],0)/v.reduce((a,b)=>a+b[1],0)});}}});pipe.m=d.load;}postMessage({id:d.id,out:1});return;}
 const r=await pipe(d.audio,{return_timestamps:true});postMessage({id:d.id,out:r.chunks?.length?r.chunks:r.text?[{text:r.text,timestamp:[0]}]:[]});
}catch(e){postMessage({id:d.id,err:e.message||'failed'});}};
