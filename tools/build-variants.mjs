// Finds scrambles of every campaign level that are as fair as the original, for playing it again. Run after build-levels; adds them to data/levels.json (uses every core).
import fs from 'node:fs'; import os from 'node:os'; import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {Lex} from '../js/engine.js'; import {scramble,fair} from '../js/levelgen.js';
const read=f=>fs.readFileSync(new URL('../data/'+f,import.meta.url),'utf8'), EACH=10, levels=JSON.parse(read('levels.json'));
if(isMainThread){ const N=+process.argv[2]||levels.length, out=[], n0=Date.now(); let next=0, tried=0, done=0;
  await Promise.all(Array.from({length:os.cpus().length},()=>new Promise((ok,no)=>{ const w=new Worker(new URL(import.meta.url)); const give=()=>next<N?w.postMessage(next++):(w.terminate(),ok()); w.on('message',m=>{ out[m.n]=m.v; tried+=m.tried; if(++done%100===0) console.log(done,Math.round((Date.now()-n0)/1e3)+'s'); if(m.v.length<EACH) console.log('level',m.n+1,'has only',m.v.length); give(); }); w.on('error',no); give(); })));
  out.forEach((v,n)=>levels[n].v=v); if(N===levels.length) fs.writeFileSync('data/levels.json','[\n'+levels.map(l=>JSON.stringify(l)).join(',\n')+'\n]'); console.log(N,'levels in',Math.round((Date.now()-n0)/1e3),'s; share of scrambles that were fair:',(N*EACH/tried).toFixed(2),'fewest:',Math.min(...out.map(v=>v.length)),'highest seed',Math.max(...out.flat()));
} else { const words=new Lex(read('common.txt')).a.filter(w=>w.length>=3&&w.length<=6);
  parentPort.on('message',n=>{ const l=levels[n], v=[], had=new Set([l.b]); let k=0; while(v.length<EACH&&k<60){ k++; const q=scramble(l,k); if(had.has(q.b)) continue; had.add(q.b); if(fair(q,words,n*31+k*101)) v.push(k); } parentPort.postMessage({n,v,tried:k}); }); }
