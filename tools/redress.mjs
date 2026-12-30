// Gives every existing level a new bonus word (and some a ledge) without changing the rest of its board, and times it again. Then run build-variants.
import fs from 'node:fs'; import os from 'node:os'; import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {Lex} from '../js/engine.js'; import {plan,tune} from '../js/levelgen.js'; import {dress} from './keys.mjs';
const levels=JSON.parse(fs.readFileSync('data/levels.json'));
if(isMainThread){ const out=[]; let next=0; await Promise.all(Array.from({length:os.cpus().length},()=>new Promise((ok,no)=>{ const w=new Worker(new URL(import.meta.url)); const give=()=>next<levels.length?w.postMessage(next++):(w.terminate(),ok()); w.on('message',({n,l})=>{ out[n]=l; give(); }); w.on('error',no); give(); })));
  const bad=out.map((l,n)=>l?0:n+1).filter(Boolean); console.log('not done:',bad.join()||'none','| ledges on',out.filter(l=>l?.b.includes('G')).length,'levels | words avg',out.reduce((a,l)=>a+(l?.m||0),0)/out.length,'was',levels.reduce((a,l)=>a+l.m,0)/levels.length); if(!bad.length) fs.writeFileSync('data/levels.json','[\n'+out.map(l=>JSON.stringify(l)).join(',\n')+'\n]');
} else { const lex=new Lex(fs.readFileSync('data/common.txt','utf8')), words=lex.a.filter(w=>w.length>=3&&w.length<=6);
  parentPort.on('message',n=>{ const o=levels[n]; let l=null; for(let go=0;go<120;go++){ const d=dress(n,o,lex,go), t=d&&tune(d,words,n+1,plan(n).secs); if(t&&t.m<=o.m*(1.35+go/100)+1){ l=t; break; } } parentPort.postMessage({n,l}); }); }
