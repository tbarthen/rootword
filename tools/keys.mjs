// Root (bonus) words. `node tools/keys.mjs` adds one to every campaign level without touching the boards.
import fs from 'node:fs'; import {Lex,newState,rootWord,rng} from '../js/engine.js';
export const keyFor=(n,l,lex)=>rootWord(newState(l),lex,n<3?4:n<50?5:n<400?6:7,rng(n*53+11));
if(process.argv[1]?.endsWith('keys.mjs')){ const lex=new Lex(fs.readFileSync('data/common.txt','utf8')), L=JSON.parse(fs.readFileSync('data/levels.json')); L.forEach((l,n)=>l.k=keyFor(n,l,lex)); fs.writeFileSync('data/levels.json','[\n'+L.map(l=>JSON.stringify(l)).join(',\n')+'\n]'); const c={}; L.forEach(l=>c[l.k.length]=(c[l.k.length]||0)+1); console.log('root word lengths',c,L.slice(0,12).map(l=>l.k).join(' '),'...',L.slice(-6).map(l=>l.k).join(' ')); }
