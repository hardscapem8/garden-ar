// Keeps walks and recordings on this device.
let db;const open=()=>db??=new Promise((ok,no)=>{const r=indexedDB.open('hm8-walk',1);r.onupgradeneeded=()=>{r.result.createObjectStore('jobs');r.result.createObjectStore('blobs');};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const run=async(s,mode,f)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction(s,mode),q=f(t.objectStore(s));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error);});};
export const get=(s,k)=>run(s,'readonly',o=>o.get(k)),put=(s,k,v)=>run(s,'readwrite',o=>o.put(v,k)),del=(s,k)=>run(s,'readwrite',o=>o.delete(k)),all=s=>run(s,'readonly',o=>o.getAll());
export const delJob=id=>run('blobs','readwrite',o=>o.delete(IDBKeyRange.bound(id+'/',id+'/\uffff'))).then(()=>del('jobs',id));
