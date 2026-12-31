// Self-playing boards for the title screen and How to play. They run on the real rules.
import {newState,playWord,rng} from './engine.js';
// each word digs straight on from the last: [word, columns]; the other tiles are filler
const make=(w,h,start,words,seed,extra=0)=>{ const f=rng(seed),L='bdghlmnprstwyaeiou',g=Array.from({length:h},()=>Array.from({length:w},()=>L[f.int(L.length)])); let r=0; const W=words.map(([word,cols,say,after])=>{ const path=[...word].map((ch,i)=>{ const [c,dy]=Array.isArray(cols[i])?cols[i]:[cols[i],1]; const row=r; g[row][c]=ch; r+=dy; return [c,h-1-row]; }); return {w:word,path,say,after}; }); const b=Array.from({length:w},(_,c)=>Array.from({length:h},(_,k)=>g[h-1-k][c]).join('')).join('/'); return {b,p:[start],words:W}; };
export const DEMOS={
 home:make(5,25,2,[['tunnel',[2,2,2,2,2,2],'Tap letters to spell a word','Each word digs a tunnel'],['fossil',[2,2,2,2,2,2],'Any letters you can see','Down goes the worm'],['jewel',[2,2,2,2,2],'Longer words earn more','Deeper and deeper'],['whale',[2,2,2,2,2],'Use up all the letters you can','Keep digging'],['sea',[2,2,2],'Nearly there','Treasure!']],5),
 spell:make(5,7,2,[['worm',[2,2,2,2]]],3), dig:{b:'rpalgtdi/tieosbna/dkucamns/hoelptar/yngidsoe',p:[2],words:[{w:'snack',path:[[2,7],[2,6],[2,4],[2,3],[2,1]]},{w:'mud',path:[[2,2],[2,1],[2,0]]}]}, bird:make(5,5,2,[['early',[2,2,2,2,2]]],4), key:{...make(5,6,2,[['lucky',[2,2,2,2,2]]],6),key:'lucky'} };
const TOUR={list:[0,1,3,2,4],span:5};
// the letters of a word can be anywhere, so the demo mixes a few from the side in with the ones below the worm
export function runDemo(bd,D,{calm,scene=0,tour,say=()=>{}}={}){ let t,off=false; const later=(f,ms)=>{ t=setTimeout(()=>!off&&f(),ms); };
  const reset=()=>{ const s=newState({b:D.b,p:D.p,h:9,k:D.key}); bd.start(s,tour?TOUR:{list:[scene],span:0}); if(calm){ bd.path=D.words[0].path; say(D.words[0].say||''); return; } later(()=>go(s,0),1000); };
  const go=(s,i)=>{ const W=D.words[i]; if(!W){ bd.won=true; later(reset,2600); return; } say(W.say||''); let k=0; const pick=()=>{ if(k<W.path.length){ bd.finger=bd.center(...W.path[k]); later(()=>{ k++; bd.path=W.path.slice(0,k); later(pick,k===W.path.length?420:120); },170); } else { bd.path=[]; bd.finger=null; say(W.after||''); bd.apply(s,playWord(s,W.path,W.w,{rewards:false})); bd.cheer(1); later(()=>go(s,i+1),2100); } }; later(pick,i?150:500); };
  reset(); return ()=>{ off=true; clearTimeout(t); }; }
// a half-dug stretch of ground for looking at a place: used for the full-screen view and for its pictures. Deep shafts at the sides show what is there
export function sight(h=26){ const f=rng(23),L='bdghlmnprstwyaeiou',H=[7,h,h-1,h,12],b=H.map(n=>Array.from({length:h},(_,r)=>r<n?L[f.int(L.length)]:'.').join('')).join('/'); return newState({b,p:[[2,h-1]],h:9}); }
