// Generates and tunes all campaign levels into data/levels.json (uses every core).
import fs from 'node:fs'; import os from 'node:os'; import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {Lex,newState,bestWord,playWord,won} from '../js/engine.js'; import {keyFor} from './keys.mjs'; import {plan,build,tune} from '../js/levelgen.js'; import {TOTAL} from '../js/regions.js';
const text=fs.readFileSync(new URL('../data/common.txt',import.meta.url),'utf8');
if(isMainThread){ const N=+process.argv[2]||TOTAL, out=[]; let next=0, done=0;
  await Promise.all(Array.from({length:os.cpus().length},()=>new Promise((ok,no)=>{ const w=new Worker(new URL(import.meta.url)); const give=()=>next<N?w.postMessage(next++):(w.terminate(),ok()); w.on('message',({n,l})=>{ out[n]=l; if(++done%100===0) console.log(done); give(); }); w.on('error',no); give(); })));
  fs.writeFileSync('data/levels.json','[\n'+out.map(l=>JSON.stringify(l)).join(',\n')+'\n]'); const m=out.map(l=>l.m); console.log('budget avg',m.reduce((a,b)=>a+b)/N,'max',Math.max(...m)); for(let r=0;r<N/50;r++){ const x=out.slice(r*50,r*50+50); console.log(r+1,'words',(x.reduce((a,l)=>a+l.m,0)/50).toFixed(1),'3star',(x.reduce((a,l)=>a+l.s[0],0)/50).toFixed(1)); }
} else { // words a perfect player needs: keeps out levels that fall over at once
  const greedy=(l,cap)=>{ const s=newState(l); let k=0; while(!won(s)&&k<cap){ const b=bestWord(s,lex,{limit:4000}); if(!b) return cap; playWord(s,b.path,b.word,{rewards:false}); k++; } return k; };
  const lex=new Lex(text), words=lex.a.filter(w=>w.length>=3&&w.length<=6);
  parentPort.on('message',n=>{ const p=plan(n); for(let k=0;;k++){ const l=build(n*1009+k*97+5,{...p,words}); const t=tune(l,lex,n+1,p.slack); const lim=n<3?5:30; const need=n<3?2:n<20?3:n<100?4:5; if(t&&(k>45||greedy(t,need)>=need)&&t.med<=lim&&t.med>=(n<3?2:n<8?3:n<20?4:5)||(k>45&&t)){ delete t.med; t.k=keyFor(n,t,lex); parentPort.postMessage({n,l:t}); return; } } }); }
