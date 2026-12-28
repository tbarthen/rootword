// Level construction and the simulated players that tune it.
import {rng,letter,newState,clone,playWord,search,won,cost,breeze,crumble,encodeCols,DIGRAPHS,hasWord,bestWord} from './engine.js';
import {REGIONS,PER} from './regions.js';

const SHAPES={ flat:()=>0, hill:(x)=>-Math.abs(x)*1.0, ridge:(x)=>-Math.abs(x)*2, slope:(x)=>-x, slopeL:(x)=>x, bowl:(x)=>Math.abs(x)-1, steps:(x)=>-Math.floor((x+4)/2), peaks:(x,f)=>-(Math.abs(Math.round(x))%2)*2, rough:(x,f)=>-f.int(3) };
export function terrain(f,w,d,twin){ const name=twin?f.pick(['flat','rough','peaks']):f.pick(Object.keys(SHAPES)); const m=(w-1)/2; let h=[];
  for(let c=0;c<w;c++) h.push(Math.max(2,Math.round(d+SHAPES[name](c-m,f)))); 
  const mx=Math.max(...h); return h.map(x=>Math.max(2,x+d-mx)); }

// letters: weighted bag, then common words threaded through the soil so there is always something to find
export function fillLetters(f,cols,words,plant){ const w=cols.length; for(const c of cols) for(const t of c) if(t.t!=='r'&&t.t!=='w') t.ch=letter(f);
  for(let k=0;k<plant;k++){ const word=f.pick(words); for(let a=0;a<12;a++){ let c=f.int(w), r=f.int(cols[c].length); const path=[]; const used=new Set; let ok=true;
      for(const ch of word){ if(!cols[c]?.[r]||used.has(c*99+r)||cols[c][r].planted&&f()<.7||'rw'.includes(cols[c][r].t||' ')){ ok=false; break; } path.push([c,r,ch]); used.add(c*99+r); const v=f(); if(v<.38) r--; else if(v<.5) r++; else { c+=f()<.5?1:-1; r+=f.int(3)-1; } }
      if(ok){ for(const [x,y,ch] of path){ cols[x][y].ch=ch; cols[x][y].planted=1; } break; } } } }

export function build(seed,o){ const f=rng(seed); const {w,d,twin,creep,mix,dens,words}=o; const h=o.flat?Array(w).fill(d):terrain(f,w,d,twin); const cols=h.map(n=>Array.from({length:n},()=>({t:'',ch:''})));
  const cells=[]; cols.forEach((c,x)=>c.forEach((t,y)=>cells.push([x,y,t]))); const N=cells.length;
  const place=(t,n,ok=()=>true)=>{ for(let g=0;n>0&&g<400;g++){ const [x,y,q]=f.pick(cells); if(q.t||q.dg||!ok(x,y)) continue; q.t=t; n--; if(t==='r') q.n=1; } };
  const has=c=>mix.includes(c); const cnt=(p,lo=1)=>Math.max(lo,Math.round(N*p*dens*(.7+f()*.6)));
  const under=(x,y)=>y<cols[x].length-1;
  if(has('a')) place('a',Math.min(5,cnt(.05,1)),(x,y)=>y<cols[x].length-1);
  if(has('r')) place('r',cnt(.12),under);
  if(has('R')){ const b=cells.length; place('r',cnt(.1),under); cells.forEach(([, ,q])=>{ if(q.t==='r'&&f()<.7) q.n=2; }); }
  if(has('i')) place('i',cnt(.14)); if(has('h')) place('h',cnt(.1),under); if(has('c')) place('c',cnt(.14),under);
  if(has('l')&&has('k')){ place('l',cnt(.1),(x,y)=>y<cols[x].length-2); place('k',1,(x,y)=>y>=cols[x].length-3); }
  if(has('s')) place('s',cnt(.1)); if(has('e')) place('e',cnt(.08),(x,y)=>y>=cols[x].length-6); if(has('u')) place('u',cnt(.07));
  if(has('w')) place('w',Math.min(3,cnt(.03))); if(has('p')) place('p',Math.min(4,cnt(.035))); if(has('t')) place('t',Math.min(3,cnt(.03))); if(has('d')) place('d',1+f.int(3));
  fillLetters(f,cols,words,Math.round(N/4.2));
  if(has('2')) for(const [, ,q] of cells) if(q.t===''&&f()<.09*dens+.03) q.ch=f.pick(DIGRAPHS);
  for(const [,y,q] of cells){ if(q.t==='s'){ const v='aeiou', c='rtnsldcm'; q.alt=f()<.5?pick3(f,v):pick3(f,c); q.ch=q.alt[0]; } if(q.t==='e') q.n=5+f.int(4)+Math.floor((cols[0].length-y)/3); if(q.t==='w') q.ch='?'; delete q.planted; }
  // pips start on a high column so there is somewhere to go
  const order=h.map((n,c)=>[n+f()*.9,c]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]); let p=[order[0]]; if(twin){ const far=order.find(c=>Math.abs(c-p[0])>=2&&h[c]>=h[p[0]]-1)??((p[0]+3)%w); p.push(far); }
  return { b:encodeCols(cols), p, m:99, ...(creep?{c:1}:{}) }; }
const pick3=(f,s)=>{ const a=[...s]; let o=''; while(o.length<3) o+=a.splice(f.int(a.length),1)[0]; return o; };

// A stand-in for a person: notices `see` words a turn and plays the most useful one.
export function simulate(level,lex,seed,{see=8,cap=60}={}){ const s=newState(level,seed); s.left=999; const f=rng(seed);
  while(!won(s)&&s.used<cap){ let pool=[],n=0; search(s,lex,(w,path)=>{ if(w.length>7) return; const p=w.length===3?1:w.length===4?.8:w.length===5?.45:.2; if(f()>p) return; n++; const it=[w,path.map(q=>q.slice())]; if(pool.length<see) pool.push(it); else { const j=f.int(n); if(j<see) pool[j]=it; } });
    if(!pool.length){ if(!hasWord(s,lex)&&!breeze(s,lex)) crumble(s); s.used+=.01; continue; }
    let best=null; for(const [w,path] of pool){ const q=clone(s); playWord(q,path,w,{rewards:false}); const v=won(q)?-1e3:cost(q); if(!best||v<best.v) best={v,w,path}; }
    playWord(s,best.path,best.w); }
  return won(s)?Math.floor(s.used):Infinity; }
export function tune(level,lex,seed,slack,runs=9,see=8){ const r=Array.from({length:runs},(_,i)=>simulate(level,lex,seed+i*7919,{see})).sort((a,b)=>a-b);
  const med=r[runs>>1]; if(!isFinite(r[runs-1])) return null; const m=Math.max(med+2,Math.ceil(med*slack)); return {...level,m,s:[Math.min(m-1,Math.max(r[runs>>2],r[0]+1)),Math.min(m,Math.ceil((r[runs>>2]+m)/2))],med}; }

export function plan(n){ // difficulty for campaign level n (0-based): climbs across the game, breathes inside each layer
  const r=Math.floor(n/PER), i=n%PER, R=REGIONS[r], f=rng(n*31+7); const big=(i+1)%10===0, rest=(i+1)%10===1; const g=n/(20*PER);
  let w=r===0&&i<12?5:f.pick(r<3?[5,6,6]:[5,6,6,7,7]); let d=n<3?5:n<8?5+(n>4):Math.round(7.5+Math.min(1,i/40)*3+r*.45+(big?4:0)-(rest?1.5:0)+f()*2); d=Math.min(d,22);
  let mix=R.mix; // after its opening levels a layer borrows from the ones above it
  if(n<4) mix=''; else if(r>1&&i>=12&&f()<.65){ const pool=[...new Set(REGIONS.slice(1,r).map(x=>x.mix).join(''))].filter(c=>!mix.includes(c)&&!'dkl'.includes(c)); for(let k=0;k<(i>30?2:1)&&pool.length;k++) mix+=pool.splice(f.int(pool.length),1)[0]; }
  if(r===19){ const all=[...'aehiRscuwpt2'].sort(()=>f()-.5).slice(0,4+(i>25)); mix='d'+all.join('')+(f()<.3?'kl':''); }
  const twin=R.twin?(r===8||f()<.5):r>9&&f()<.12; if(twin) { d=Math.min(7,5+Math.floor(i/20)+(r>8?1:0)); w=Math.max(6,w); }
  return {w,d,mix,twin,creep:!!R.creep&&mix.includes('h')||(r>13&&mix.includes('h')&&f()<.4),dens:.6+.4*Math.min(1,i/35)+g*.35,slack:(n<50?1.75-.004*n:1.55-g*.3)+(rest?.12:0)-(big?.05:0)}; }
