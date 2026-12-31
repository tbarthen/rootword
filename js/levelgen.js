// Level construction and the simulated players that tune it.
import {rng,letter,view,decodeCols,newState,clone,playWord,won,worthOf,starsFor,breeze,crumble,encodeCols,DIGRAPHS,assign,height,rootWord} from './engine.js';
import {REGIONS,PER} from './regions.js';

export function build(seed,o){ const f=rng(seed); const {w,d,twin,creep,mix,dens}=o; const cols=Array.from({length:w},()=>Array.from({length:d},()=>({t:'',ch:''}))); let p=[w>>1];
  if(twin){ const x=f.int(w),y=Math.round(d*(.3+f()*.35)); for(let a=-1;a<2;a++) for(let b=-1;b<2;b++) if(cols[x+a]&&!cols[x+a][y+b]) cols[x+a][y+b]={t:'',ch:''}; cols[x][y]=null; p.push([x,y]); }
  const cells=[]; cols.forEach((c,x)=>c.forEach((t,y)=>t&&cells.push([x,y,t]))); const N=cells.length;
  const place=(t,n,ok=()=>true)=>{ for(let g=0;n>0&&g<400;g++){ const [x,y,q]=f.pick(cells); if(q.t||q.dg||!ok(x,y)) continue; q.t=t; n--; if(t==='r') q.n=1; } };
  const has=c=>mix.includes(c); const cnt=(p,lo=1)=>Math.max(lo,Math.round(N*p*dens*(.7+f()*.6)));
  const under=(x,y)=>y<cols[x].length-1;
  if(has('a')) place('a',Math.min(5,cnt(.05,1)),(x,y)=>y<cols[x].length-1);
  if(has('r')) place('r',cnt(.12),under);
  if(has('R')){ const b=cells.length; place('r',cnt(.1),under); cells.forEach(([, ,q])=>{ if(q.t==='r'&&f()<.7) q.n=2; }); }
  if(has('i')) place('i',cnt(.14)); if(has('h')) place('h',cnt(.1),under); if(has('c')) place('c',cnt(.14),under);
  if(has('l')&&has('k')){ place('l',cnt(.1),(x,y)=>y<cols[x].length-2); place('k',1,(x,y)=>y>=cols[x].length-5); }
  if(has('s')) place('s',cnt(.1)); if(has('e')) place('e',cnt(.08),(x,y)=>y>=cols[x].length-9); if(has('u')) place('u',cnt(.07));
  if(has('w')) place('w',Math.min(3,cnt(.03))); if(has('p')) place('p',Math.min(4,cnt(.035))); if(has('d')) place('d',3+f.int(4));
  for(const [, ,q] of cells) if(q.t!=='r'&&q.t!=='w') q.ch=letter(f);
  if(has('2')) for(const [, ,q] of cells) if(q.t===''&&f()<.09*dens+.03) q.ch=f.pick(DIGRAPHS);
  for(const [,y,q] of cells){ if(q.t==='s'){ const v='aeiou', c='rtnsldcm'; q.alt=f()<.5?pick3(f,v):pick3(f,c); q.ch=q.alt[0]; } if(q.t==='e') q.n=5+f.int(4)+Math.floor((d-y)/2.5); if(q.t==='w') q.ch='?'; }
  return { b:encodeCols(cols), p, ...(o.short!==undefined?{h:o.short}:{}), ...(creep?{c:1}:{}) }; }
// Now and then: a rock ledge that carries the bricks above it, with a gap below where somebody lives. Sometimes two side by side.
export function hollow(cols,f,pips=[]){ const H=cols[0].length, plain=(c,r)=>cols[c]?.[r]?.t===''; for(let k=0;k<60;k++){ const c=f.int(cols.length), r=3+f.int(Math.max(1,H-5)), wide=f()<.25?[c,c+1]:[c];
    if(!wide.every(x=>plain(x,r)&&plain(x,r-1)&&!pips.some(p=>Array.isArray(p)&&Math.abs(p[0]-x)<3&&Math.abs(p[1]-r)<4))||cols.some((col,x)=>Math.abs(x-c)<3&&col.some((t,y)=>t?.t==='g'&&Math.abs(y-r)<4))) continue; for(const x of wide){ cols[x][r]={...cols[x][r],t:'g',ch:''}; cols[x][r-1]=null; } return true; } return false; }

// The bonus word has to be dug for: one or two of its letters are nowhere in the first TOP rows (no screen shows more), but wait in the rows
// just below. Changes a few letters down there, where they have not been seen yet, and sets s.key. False if there is no room for that.
export const TOP=10;
export function bury(s,words,len,f){ const lo=Math.max(...s.pips.map(p=>p.r))-TOP, H=height(s); if(lo<3) return false; const have={}; s.cols.forEach(col=>col.forEach((t,r)=>{ if(t&&r>=lo) for(const ch of t.ch) have[ch]=(have[ch]||0)+1; }));
  let spots=[]; for(const [deep,any] of [[6],[10],[10,1]]) if(spots.length<10) spots=s.cols.flatMap(col=>col.filter((t,r)=>t&&r<lo&&r>=lo-deep&&(any?t.ch&&(!t.t||!'swrg'.includes(t.t)):t.t===''&&t.ch.length===1)));
  for(let n=len;n>3;n--) for(let k=0;k<3000;k++){ const w=f.pick(words); if(w.length!==n||/(s|ed|er|ing|est|ly)$/.test(w)||/^(gimme|gonna|gotta|wanna)$/.test(w)) continue; const left={...have}, miss=[]; for(const ch of w) if(left[ch]>0) left[ch]--; else miss.push(ch);
    if(!miss.length||miss.length>Math.max(2,(have['?']||0)+1)||/[jxqz]/.test(miss.join(''))&&f()<.8||assign(s,w,{rows:[lo,H],loose:true})) continue; const free=spots.filter(t=>!w.includes(t.ch)), put=[...miss,...miss]; if(free.length<put.length+2) continue; const was=[];
    for(const ch of put){ const [t]=free.splice(f.int(free.length),1); was.push([t,t.ch]); t.ch=ch; } if(assign(s,w,{rows:[0,H]})){ s.key=w; s.keyDone=false; return true; } for(const [t,ch] of was) t.ch=ch; }
  return false; }
// the same for a level that is not in play yet
export function buried(l,words,len,f){ const s=newState(l); return bury(s,words,len,f)?{...l,b:encodeCols(s.cols),k:s.key}:null; }
export const deepWord=l=>!assign(newState(l),l.k,{rows:[newState(l).cols[0].length-TOP,99],loose:true});
const pick3=(f,s)=>{ const a=[...s]; let o=''; while(o.length<3) o+=a.splice(f.int(a.length),1)[0]; return o; };

// A stand-in for a person: thinks of `see` words a turn that the letters on screen can make and plays the most useful one. Goes for the treasure
// first, then uses up letters until three stars. Returns the words that took, and how many of them brought the worm home.
export function simulate(level,words,seed,{see=8,cap=90}={}){ const s=newState(level,seed), f=rng(seed); let home=0;
  for(;;){ if(won(s)&&!home) home=s.used; if(starsFor(s)===3) return {n:s.used,home}; if(s.used>=cap) break; let best=null,n=0;
    for(let k=0;k<see*14&&n<see;k++){ const w=f.pick(words); if(w.length>6||w.length===3&&s.short<=0||w.length>4&&f()<(w.length-4)*.33) continue; const path=assign(s,w); if(!path) continue; n++; const q=clone(s); playWord(q,path,w,{rewards:false}); const v=worthOf(q); if(!best||v<best.v) best={v,w,path}; }
    if(!best) for(const w of words) if(w.length>3||s.short>0){ const path=assign(s,w); if(path){ best={w,path}; break; } }
    if(best) playWord(s,best.path,best.w); else if(!breeze(s,{a:words})){ if(won(s)) break; crumble(s); s.used++; } }
  return {n:Infinity,home:home||Infinity}; }
const mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
const runs=(l,words,seed,n,see)=>Array.from({length:n},(_,i)=>simulate(l,words,seed+i*7919,{see}));
// m: words an ordinary player needs for three stars; t: seconds until the bird arrives, enough for that
export function tune(level,words,seed,secs,n=7,see=8){ const r=runs(level,words,seed,n,see); if(r.some(x=>!isFinite(x.n))) return null; const m=mid(r.map(x=>x.n)); return {...level,m,t:Math.max(120,Math.min(600,Math.round((m*secs+20)/5)*5))}; }

// The same level with its letters somewhere else, for playing it again. Whole columns trade places, then the letters do, but only within
// the first screen, the rows just below it, and the rest: so the bonus word stays as far down as it was.
export function scramble(level,seed){ const f=rng(seed*7919+13), mix=a=>{ for(let i=a.length-1;i>0;i--){ const j=f.int(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }, src=decodeCols(level.b), w=src.length, lo=src[0].length-TOP, deep=level.k&&deepWord(level);
  for(let k=0;k<200;k++){ const at=[...src.keys()]; if(level.p.length>1){ if(f()<.5) at.reverse(); } else mix(at); const cols=at.map(c=>src[c].map(t=>t&&{...t})), p=level.p.map((q,i)=>Array.isArray(q)?[at.indexOf(q[0]),q[1]]:q);
    const all=cols.flatMap(c=>c.map((t,r)=>({t,r}))).filter(q=>q.t?.ch&&q.t.t!=='s'&&q.t.t!=='w');
    for(const band of [all.filter(q=>q.r>=lo),all.filter(q=>q.r<lo&&q.r>=lo-6),all.filter(q=>q.r<lo-6)]) for(const set of [band.filter(q=>q.t.t===''),band.filter(q=>q.t.ch.length===1)]){ const ch=mix(set.map(q=>q.t.ch)); set.forEach((q,i)=>{ q.t.ch=ch[i]; }); }
    const l={...level,b:encodeCols(cols),p}; if(l.b!==level.b&&(!l.k||(deep?deepWord(l)&&assign(newState(l),l.k,{rows:[0,99]}):assign(newState(l),l.k)))) return l; }
  return level; }
// Is this layout as fair as the one the level was tuned on? An ordinary player always gets three stars, and in time.
export function fair(l,words,seed,n=7,see=8){ const r=runs(l,words,seed,n,see); if(r.some(x=>!isFinite(x.n))) return false; const m=mid(r.map(x=>x.n)); return m<=Math.max(l.m+1,l.m*1.25)&&m*14<=l.t; }

// how deep each level goes: always taller than the screen, and deeper as the game goes on. The very first is an introduction: a screenful and a short scroll
export function plan(n){ // difficulty for campaign level n (0-based): climbs across the game, breathes inside each layer
  const r=Math.floor(n/PER), i=n%PER, R=REGIONS[r], f=rng(n*31+7); const big=(i+1)%10===0, rest=(i+1)%10===1; const g=n/(20*PER);
  let w=r===0&&i<12?5:f.pick(r<3?[5,6,6]:[5,6,6,7,7]); let d=!n?11:n<10?14+Math.round(n*.3):Math.round(17+Math.min(1,i/40)*3+r*.35+(big?4:0)-(rest?1:0)+f()*2);
  let mix=R.mix; // after its opening levels a layer borrows from the ones above it
  if(n<4) mix=''; else if(r>1&&i>=12&&f()<.65){ const pool=[...new Set(REGIONS.slice(1,r).map(x=>x.mix).join(''))].filter(c=>!mix.includes(c)&&!'dkl'.includes(c)); for(let k=0;k<(i>30?2:1)&&pool.length;k++) mix+=pool.splice(f.int(pool.length),1)[0]; }
  if(r===19){ const all=[...'aehiRscuwp2'].sort(()=>f()-.5).slice(0,4+(i>25)); mix='d'+all.join('')+(f()<.3?'kl':''); }
  const twin=R.twin?(r===8||f()<.5):r>9&&f()<.12;
  return {w,d,mix,twin,creep:!!R.creep&&mix.includes('h')||(r>13&&mix.includes('h')&&f()<.4),dens:.6+.4*Math.min(1,i/35)+g*.35,short:n<5?6:Math.max(2,5-Math.floor(g*2.5)-(big?1:0)),secs:(n<10?28:22-g*7)+(rest?2:0)-(big?1:0)}; }
