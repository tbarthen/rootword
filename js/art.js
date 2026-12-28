// The pictures. Everything is loaded when it is first needed; whatever has not been used for longest is let go,
// so the decoded pictures never take more than about BUDGET bytes.
const BUDGET=44e6, all=new Map, subs=new Set; let bytes=0, tick=0;
export const onart=f=>{ subs.add(f); return ()=>subs.delete(f); };
function load(k){ const e={im:null,n:0,at:++tick}; all.set(k,e); const im=new Image; im.src=`art/${k}.webp`;
  e.p=im.decode().then(()=>{ if(all.get(k)!==e) return; e.im=im; e.n=im.naturalWidth*im.naturalHeight*4; bytes+=e.n; trim(k); subs.forEach(f=>f(k)); },()=>{ setTimeout(()=>{ if(all.get(k)===e) all.delete(k); },4000); }); return e; }
function trim(not){ if(bytes<=BUDGET) return; for(const [k,e] of [...all].sort((a,b)=>a[1].at-b[1].at)){ if(bytes<=BUDGET) return; if(k===not||!e.im||k.startsWith('k/')||k.startsWith('c/')) continue; bytes-=e.n; all.delete(k); } }
// the picture if it is ready, otherwise null (and it starts loading)
export function art(k){ const e=all.get(k)||load(k); e.at=++tick; return e.im; }
export const ready=ks=>Promise.all(ks.map(k=>(all.get(k)||load(k)).p));
export const held=()=>bytes;
