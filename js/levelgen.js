// Level construction and the simulated players that tune it.
import {rng,letter,view,decodeCols,newState,clone,playWord,won,cost,breeze,crumble,encodeCols,DIGRAPHS,assign} from './engine.js';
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
  if(has('w')) place('w',Math.min(3,cnt(.03))); if(has('p')) place('p',Math.min(4,cnt(.035))); if(has('t')) place('t',Math.min(3,cnt(.03))); if(has('d')) place('d',3+f.int(4));
  for(const [, ,q] of cells) if(q.t!=='r'&&q.t!=='w') q.ch=letter(f);
  if(has('2')) for(const [, ,q] of cells) if(q.t===''&&f()<.09*dens+.03) q.ch=f.pick(DIGRAPHS);
  for(const [,y,q] of cells){ if(q.t==='s'){ const v='aeiou', c='rtnsldcm'; q.alt=f()<.5?pick3(f,v):pick3(f,c); q.ch=q.alt[0]; } if(q.t==='e') q.n=5+f.int(4)+Math.floor((d-y)/2.5); if(q.t==='w') q.ch='?'; }
  return { b:encodeCols(cols), p, ...(o.short!==undefined?{h:o.short}:{}), ...(creep?{c:1}:{}) }; }
const pick3=(f,s)=>{ const a=[...s]; let o=''; while(o.length<3) o+=a.splice(f.int(a.length),1)[0]; return o; };

// A stand-in for a person: thinks of `see` words a turn that the letters on screen can make, plays the most useful one.
export function simulate(level,words,seed,{see=8,cap=90}={}){ const s=newState(level,seed), f=rng(seed); let dry=0;
  while(!won(s)&&s.used<cap){ let best=null,n=0; for(let k=0;k<see*14&&n<see;k++){ const w=f.pick(words); if(w.length>6||w.length===3&&s.short<=0||w.length>4&&f()<(w.length-4)*.33) continue; const path=assign(s,w); if(!path) continue; n++; const q=clone(s); playWord(q,path,w,{rewards:false}); const v=won(q)?-1e3:cost(q); if(!best||v<best.v) best={v,w,path}; }
    if(!best){ if(++dry>3){ crumble(s); dry=0; } else breeze(s,{a:words}); s.used++; continue; } dry=0; playWord(s,best.path,best.w); }
  return won(s)?s.used:Infinity; }
// m: words an ordinary player needs; s: words for three and two stars; t: seconds until the bird arrives
export function tune(level,words,seed,secs,runs=7,see=8){ const r=Array.from({length:runs},(_,i)=>simulate(level,words,seed+i*7919,{see})).sort((a,b)=>a-b); const med=r[runs>>1]; if(!isFinite(r[runs-1])) return null; const a=Math.max(r[1],r[0]+1); return {...level,m:med,s:[a,Math.max(a+2,Math.ceil(med*1.3))],t:Math.round((med*secs+20)/5)*5}; }

// The same level with its letters somewhere else, for playing it again. Whole columns trade places, then the letters do: those of the first
// screen among themselves, so that the bonus word can still be spelled there, and those below among themselves.
export function scramble(level,seed){ const f=rng(seed*7919+13), mix=a=>{ for(let i=a.length-1;i>0;i--){ const j=f.int(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }, src=decodeCols(level.b), w=src.length, lo=view(newState(level))[0];
  for(let k=0;k<200;k++){ const at=[...src.keys()]; if(level.p.length>1){ if(f()<.5) at.reverse(); } else mix(at); const cols=at.map(c=>src[c].map(t=>t&&{...t})), p=level.p.map((q,i)=>Array.isArray(q)?[at.indexOf(q[0]),q[1]]:q);
    const all=cols.flatMap(c=>c.map((t,r)=>({t,r}))).filter(q=>q.t?.ch&&q.t.t!=='s'&&q.t.t!=='w');
    for(const band of [all.filter(q=>q.r>=lo),all.filter(q=>q.r<lo)]) for(const set of [band.filter(q=>q.t.t===''),band.filter(q=>q.t.ch.length===1)]){ const ch=mix(set.map(q=>q.t.ch)); set.forEach((q,i)=>{ q.t.ch=ch[i]; }); }
    const l={...level,b:encodeCols(cols),p}; if(l.b!==level.b&&(!l.k||assign(newState(l),l.k))) return l; }
  return level; }
// Is this layout as fair as the one the level was tuned on? Three stars within reach, and an ordinary player gets there in time.
export function fair(l,words,seed,runs=7,see=8){ const r=Array.from({length:runs},(_,i)=>simulate(l,words,seed+i*7919,{see})).sort((a,b)=>a-b); return isFinite(r[runs-1])&&r[0]<=l.s[0]&&r[runs>>1]<=Math.max(l.m+1,l.m*1.25)&&r[runs>>1]*14<=l.t; }

// how deep each level goes: always taller than the screen, and deeper as the game goes on
export function plan(n){ // difficulty for campaign level n (0-based): climbs across the game, breathes inside each layer
  const r=Math.floor(n/PER), i=n%PER, R=REGIONS[r], f=rng(n*31+7); const big=(i+1)%10===0, rest=(i+1)%10===1; const g=n/(20*PER);
  let w=r===0&&i<12?5:f.pick(r<3?[5,6,6]:[5,6,6,7,7]); let d=n<10?14+Math.round(n*.6):Math.round(20+Math.min(1,i/40)*4+r*.75+(big?6:0)-(rest?2:0)+f()*3);
  let mix=R.mix; // after its opening levels a layer borrows from the ones above it
  if(n<4) mix=''; else if(r>1&&i>=12&&f()<.65){ const pool=[...new Set(REGIONS.slice(1,r).map(x=>x.mix).join(''))].filter(c=>!mix.includes(c)&&!'dkl'.includes(c)); for(let k=0;k<(i>30?2:1)&&pool.length;k++) mix+=pool.splice(f.int(pool.length),1)[0]; }
  if(r===19){ const all=[...'aehiRscuwpt2'].sort(()=>f()-.5).slice(0,4+(i>25)); mix='d'+all.join('')+(f()<.3?'kl':''); }
  const twin=R.twin?(r===8||f()<.5):r>9&&f()<.12;
  return {w,d,mix,twin,creep:!!R.creep&&mix.includes('h')||(r>13&&mix.includes('h')&&f()<.4),dens:.6+.4*Math.min(1,i/35)+g*.35,short:n<5?6:Math.max(2,5-Math.floor(g*2.5)-(big?1:0)),secs:(n<10?28:22-g*7)+(rest?2:0)-(big?1:0)}; }
