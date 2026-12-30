// Generates and tunes all campaign levels into data/levels.json (uses every core).
import fs from 'node:fs'; import os from 'node:os'; import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {Lex} from '../js/engine.js'; import {dress} from './keys.mjs'; import {plan,build,tune} from '../js/levelgen.js'; import {TOTAL} from '../js/regions.js';
const text=fs.readFileSync(new URL('../data/common.txt',import.meta.url),'utf8');
if(isMainThread){ const N=+process.argv[2]||TOTAL, out=[]; let next=0, done=0;
  await Promise.all(Array.from({length:os.cpus().length},()=>new Promise((ok,no)=>{ const w=new Worker(new URL(import.meta.url)); const give=()=>next<N?w.postMessage(next++):(w.terminate(),ok()); w.on('message',({n,l})=>{ out[n]=l; if(++done%100===0) console.log(done); give(); }); w.on('error',no); give(); })));
  fs.writeFileSync('data/levels.json','[\n'+out.map(l=>JSON.stringify(l)).join(',\n')+'\n]'); const m=out.map(l=>l.m); console.log('words avg',m.reduce((a,b)=>a+b)/N,'max',Math.max(...m)); for(let r=0;r<N/50;r++){ const x=out.slice(r*50,r*50+50); console.log(r+1,'deep',(x.reduce((a,l)=>a+l.b.split('/')[0].replace(/[A-Z]./g,'x').length,0)/50).toFixed(0),'secs',(x.reduce((a,l)=>a+l.t,0)/50).toFixed(0),'words',(x.reduce((a,l)=>a+l.m,0)/50).toFixed(1),'3star',(x.reduce((a,l)=>a+l.s[0],0)/50).toFixed(1)); }
} else {
  const lex=new Lex(text), words=lex.a.filter(w=>w.length>=3&&w.length<=6);
  parentPort.on('message',n=>{ const p=plan(n); for(let k=0;;k++){ const l=dress(n,build(n*1009+k*97+5,p),lex,k); if(!l) continue; const t=tune(l,words,n+1,p.secs); if(t&&(k>30||t.m>=p.d*.2&&t.m<=p.d*.8)){ parentPort.postMessage({n,l:t}); return; } } }); }
