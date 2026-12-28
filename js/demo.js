// Small self-playing boards for the title screen and How to play. They run on the real rules.
import {newState,playWord} from './engine.js';
const word=(w,path,say,after)=>({w,path,say,after});
export const DEMOS={
 home:{b:'eashi/lneRm/DROOW/isaOu/genTb',p:[2],words:[word('root',[[1,3],[2,3],[3,3],[4,3]],'Join touching letters to spell a word','The letters crumble and the seed drops'),word('word',[[2,3],[2,2],[2,1],[2,0]],'Clear the ground beneath it','Reach the water to win the level')]},
 spell:{b:'eash/ledS/aNTm/rEOu/gint',p:[2],words:[word('stone',[[1,3],[2,2],[3,2],[2,1],[3,1]])]},
 roll:{b:'easht/lnerm/eSSOM/isaou',p:[1],words:[word('moss',[[2,4],[2,3],[2,2],[2,1]])]},
 water:{b:'eash/lneR/DEES/isau',p:[2],words:[word('seed',[[2,3],[2,2],[2,1],[2,0]])]},
 key:{b:'eashi/laORt/tOTni/isSae',p:[1],key:'roots',words:[word('roots',[[1,3],[1,2],[2,1],[2,2],[3,2]])]} };
// Runs a demo in a loop on a Board; returns a function that stops it.
export function runDemo(bd,D,{calm,R=0,say=()=>{}}={}){ let t,off=false; const later=(f,ms)=>{ t=setTimeout(()=>!off&&f(),ms); }; const top=Math.max(...D.b.split('/').map(c=>c.length));
  const reset=()=>{ const s=newState({b:D.b.toLowerCase(),p:D.p,m:9,k:D.key}); bd.start(s,R,top-1,top+2); if(calm){ bd.path=D.words[0].path; say(D.words[0].say||''); return; } later(()=>go(s,0),1100); };
  const go=(s,i)=>{ const W=D.words[i]; if(!W){ bd.won=true; later(reset,2600); return; } say(W.say||''); let k=0; const pick=()=>{ if(k<W.path.length){ k++; bd.path=W.path.slice(0,k); bd.finger=bd.center(...W.path[k-1]); later(pick,k===W.path.length?620:340); } else { bd.path=[]; bd.finger=null; say(W.after||''); bd.apply(s,playWord(s,W.path,W.w,{rewards:false})); later(()=>go(s,i+1),2300); } }; later(pick,i?200:500); };
  reset(); return ()=>{ off=true; clearTimeout(t); }; }
