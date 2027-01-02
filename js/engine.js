// Rootword rules. Pure logic, no DOM: shared by the game, the level builder and the tests.
//
// The board is a block of ground: cols[c][r], row 0 at the bottom, null where it has been dug out.
// Any letters on screen can make a word: they need not touch. Used tiles vanish and the tiles above drop
// to fill the gap, so a column is packed, except under a rock ledge: that stays put and carries what is above it. The worm rides on top of its column, walks along level
// ground and falls into any drop it comes to; it never climbs. A buried worm holds up the tiles above it.
// Below row 0 is the treasure; row `height` is the surface.

export const DIGRAPHS = ['qu','th','er','in','st','an','re','ing','ed','ch'];
export const VAL = {a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10};

// tile types: '' plain, d dew, r rock(n hits), i ice, a amber, p popper, t taproot, h thorn,
// g rock ledge with a home under it, k key, l lock, s shifter(alt), e ember(n), w wild, u rune (5+ letters), c clay
const BLOCKED = 'rhlcg';
export const selectable = t => t.t==='' || !BLOCKED.includes(t.t);

export function rng(seed){ let a=seed>>>0; const f=()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; f.int=n=>Math.floor(f()*n); f.pick=x=>x[f.int(x.length)]; f.state=()=>a; return f; }
export function hash(s){ let h=2166136261; for(const c of s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619);} return h>>>0; }

export class Lex{
  constructor(text){ this.a=text.split('\n'); }
  // first index in [lo,hi) whose char at depth d is >= c
  low(lo,hi,d,c){ const a=this.a; while(lo<hi){ const m=lo+hi>>1, w=a[m]; if((w.length>d?w.charCodeAt(d):0)<c) lo=m+1; else hi=m; } return lo; }
  step(lo,hi,d,c){ const l=this.low(lo,hi,d,c); return [l,this.low(l,hi,d,c+1)]; }
  has(w){ return this.match(w)===w; }
  // resolves a pattern where '?' is any letter; returns the word or null
  match(p){ const go=(d,lo,hi)=>{ if(lo>=hi) return null; if(d===p.length) return this.a[lo].length===d?this.a[lo]:null;
      if(p[d]!=='?'){ const [l,h]=this.step(lo,hi,d,p.charCodeAt(d)); return go(d+1,l,h); }
      for(let c=97;c<123;c++){ const [l,h]=this.step(lo,hi,d,c); const r=l<h&&go(d+1,l,h); if(r) return r; } return null; };
    return go(0,0,this.a.length); }
}

/* ---------- the bonus word: one per level ---------- */
export const KEY_COINS=10, KEY_SECS=20;
export function rootWord(s,words,len,f){ let any=''; for(let n=len;n>3;n--) for(let k=0;k<400;k++){ const w=f.pick(words); if(w.length!==n||/^(gimme|gonna|gotta|wanna)$/.test(w)||!assign(s,w)) continue; any=any||w; if(!/(s|ed|er|ing|est|ly)$/.test(w)) return w; } return any||'worm'; }
// false once the letters still ahead can no longer make it (blocked letters may yet come free)
export const keyPossible=s=>!!assign(s,s.key,{rows:[0,view(s)[1]],loose:true});

/* ---------- level text format ---------- */
const enc=ch=>{ const i=DIGRAPHS.indexOf(ch); return i<0?ch:String(i); };
const dec=c=>c>='0'&&c<='9'?DIGRAPHS[+c]:c;
export function encodeCols(cols){ return cols.map(c=>c.map(t=>{ if(!t) return '.';
  if(t.t==='') return enc(t.ch);
  const T=t.t.toUpperCase();
  if(t.t==='r') return T+t.n; if(t.t==='w'||t.t==='g') return T; if(t.t==='s') return T+t.alt; if(t.t==='e') return T+t.n.toString(36)+enc(t.ch);
  return T+enc(t.ch); }).join('')).join('/'); }
export function decodeCols(s){ return s.split('/').map(c=>{ const out=[]; let i=0; while(i<c.length){ const x=c[i++]; if(x==='.'){ out.push(null); continue; }
  if(x<'A'||x>'Z'){ out.push({t:'',ch:dec(x)}); continue; }
  const t=x.toLowerCase();
  if(t==='r') out.push({t,ch:'',n:+c[i++]}); else if(t==='w') out.push({t,ch:'?'}); else if(t==='g') out.push({t,ch:''});
  else if(t==='s'){ const alt=c.slice(i,i+3); i+=3; out.push({t,ch:alt[0],alt}); }
  else if(t==='e'){ const n=parseInt(c[i++],36); out.push({t,ch:dec(c[i++]),n}); }
  else out.push({t,ch:dec(c[i++])}); } return out; }); }

export function newState(level, seed=1){
  let id=1; const cols=decodeCols(level.b).map(c=>c.map(t=>t&&({...t,id:id++}))), H=cols[0].length;
  return { v:2, cols, w:cols.length, pips:level.p.map(p=>Array.isArray(p)?{c:p[0],r:p[1],done:false}:{c:p,r:H,done:false}), short:level.h??5, used:0, need:cols.flat().filter(t=>t?.t==='a').length, got:0,
    creep:!!level.c, key:level.k||'', keyDone:false, score:0, dew:0, seed, id, h0:H, best:'', all:cols.flat().filter(isLetter).length, out:0 };
}
// the aim: use up the letters. all: how many the board began with; out: how many words and bombs have cleared. Rocks and ledges are not letters
const isLetter=t=>!!t&&t.t!=='r'&&t.t!=='g';
export const share=s=>s.all?Math.floor(100*s.out/s.all):100;
export const HALF=50, MOST=75, SWEEP=90; // per cent used for two and for three stars; one star for reaching the treasure
export const starsFor=s=>!won(s)?0:share(s)>=MOST?3:share(s)>=HALF?2:1;
export const height=s=>s.cols[0].length;
export const clone=s=>({...s,cols:s.cols.map(c=>c.map(t=>t&&({...t}))),pips:s.pips.map(p=>({...p}))});
export const active=s=>s.pips.filter(p=>!p.done);
export const won=s=>s.pips.every(p=>p.done); // the worm is at the treasure: the level is over
export const GEM=3, GEMS=10; // coins for a gem, and for finding them all
// the row the screen follows: the worm that is furthest behind
export function focus(s){ const a=active(s); if(a.length) return Math.max(...a.map(p=>p.r)); return 0; }
export const VIEW=9; // rows a small screen shows; the game widens this to whatever the real screen shows
export const view=s=>{ const f=Math.max(focus(s),VIEW-2); return [f-VIEW+1,f+1]; };
export function find(s,id){ for(let c=0;c<s.w;c++){ const r=s.cols[c].findIndex(t=>t?.id===id); if(r>=0) return [c,r]; } return null; }
export const pattern=(s,path)=>path.map(([c,r])=>s.cols[c][r].ch).join('');
export function legalPath(s,path){ const seen=new Set; return path.every(([c,r])=>{ const t=s.cols[c]?.[r]; if(!t||!selectable(t)||seen.has(t.id)) return false; seen.add(t.id); return true; }); }
// returns {word} or {why}
export function judge(s,path,lex,prefer){ if(!legalPath(s,path)) return {why:'path'}; const p=pattern(s,path); if(p.length<3) return {why:'short',p};
  const word=p.includes('?')?prefer?.match(p)||lex.match(p):(lex.has(p)?p:null); if(!word) return {why:'unknown',p};
  if(p.length<5&&path.some(([c,r])=>s.cols[c][r].t==='u')) return {why:'rune',p}; if(p.length===3&&s.short<=0) return {why:'three',p}; return {word,p}; }

const rnd=s=>{ const f=rng(s.seed); const v=f(); s.seed=f.state()>>>0; return v; };
const wordScore=(s,path,word)=>{ let v=0; for(const ch of word) v+=VAL[ch]; return v*word.length; };

// whoever lives in the gap under a ledge fills one square, the lowest of the gap. The worm cannot share it, only go past or over
export function lodger(s,c,r){ const col=s.cols[c]; if(!col||r<0||r>=col.length||col[r]||r>0&&!col[r-1]) return false; let k=r+1; while(k<col.length&&!col[k]) k++; return col[k]?.t==='g'; }
const open=(s,c,r)=>c>=0&&c<s.w&&(r===height(s)?!s.trim:r>=0&&r<height(s)&&!s.cols[c][r]&&!lodger(s,c,r));
// where the worm can go from where it stands: along level ground and down every drop on the way. null if nowhere lower
export function route(s,p){ const from=new Map([[p.c*1e4+p.r,null]]), q=[[p.c,p.r]]; let best=q[0];
  for(let i=0;i<q.length;i++){ const [c,r]=q[i]; if(r<best[1]) best=q[i]; const ways=r>0&&open(s,c,r-1)?[[c,r-1]]:[[c-1,r],[c+1,r]]; for(const [C,R] of ways){ const k=C*1e4+R; if(!open(s,C,R)||from.has(k)) continue; from.set(k,[c,r]); q.push([C,R]); } }
  if(best[1]>=p.r) return null; const out=[]; for(let b=best;b;b=from.get(b[0]*1e4+b[1])) out.unshift(b); return out; }
// the level stretch a worm can pace along: open cells either side of it with ground beneath. [first, last column]
export function ledge(s,p){ const ok=c=>open(s,c,p.r)&&!open(s,c,p.r-1); let a=p.c,b=p.c; while(ok(a-1)) a--; while(ok(b+1)) b++; return [a,b]; }
// the tiles that shut a worm in: clear one and it goes lower, or has further to walk. [c, r, from c, from r]
export function walls(s,p){ const [a,b]=ledge(s,p),out=[],r=p.r; if(r>0) for(let c=a;c<=b;c++) if(s.cols[c][r-1]) out.push([c,r-1,c,r]); for(const [c,f] of [[a-1,a],[b+1,b]]) if(s.cols[c]?.[r]&&!s.cols[c][r+1]) out.push([c,r,f,r]); return out; }
// where the worms would go if these tiles were used, without using them
export function peek(s,path){ const n=clone(s),ev=[]; clearCells(n,path,ev); const m=ev.filter(e=>e.k==='move'); m.end=won(n)?share(n):null; return m; }
// rock ledges, and the lowest open row of the home under one
export const HOME_COINS=5, ledges=s=>s.cols.flatMap((col,c)=>col.map((t,r)=>t?.t==='g'?[c,r,t]:null).filter(Boolean));
export const floor=(s,c,r)=>{ while(r>0&&!s.cols[c][r-1]) r--; return r; };
// tiles drop into the gaps below them and the worms go as low as they can, until everything is at rest
function settle(s,ev=[]){ const H=height(s), was=new Map, start=s.pips.map(p=>[[p.c,p.r]]); s.cols.forEach(col=>col.forEach((t,r)=>t&&was.set(t.id,r)));
  for(let more=true;more;){ more=false;
    s.cols.forEach((col,c)=>{ const all=[], cuts=[]; col.forEach((t,r)=>{ if(t?.t==='g') cuts.push(r); }); cuts.push(H); let lo=0; // each stretch between ledges packs down by itself
      for(const hi of cuts){ const out=[], mine=s.pips.map((p,i)=>[p,i]).filter(([p])=>!p.done&&p.c===c&&p.r>=lo&&(p.r<hi||hi===H)), to=(p,i,r)=>{ while(p.r>r) start[i].push([c,--p.r]); }; let top=-1; for(let r=lo;r<hi;r++) if(col[r]) top=r;
        const held=mine.filter(([p])=>p.r<top), rows=held.map(([p])=>p.r); for(let r=lo;r<hi;r++){ if(col[r]) out.push(col[r]); else if(rows.includes(r)){ held.forEach(([p,i],k)=>{ if(rows[k]===r) to(p,i,lo+out.length); }); out.push(null); } }
        for(const [p,i] of mine) if(!held.some(([q])=>q===p)) to(p,i,lo+out.length+(hi<H?1:0)); /* above whoever lives under this ledge */ while(out.length<hi-lo) out.push(null); all.push(...out); if(hi<H) all.push(col[hi]); lo=hi+1; } s.cols[c]=all; });
    s.pips.forEach((p,i)=>{ if(p.done) return; const path=route(s,p); if(path){ start[i].push(...path.slice(1)); [p.c,p.r]=path.at(-1); more=true; } if(p.r===0){ p.done=true; start[i].push([p.c,-1]); more=true; } }); }
  s.pips.forEach((p,i)=>{ const path=start[i]; if(path.length>1) ev.push({k:'move',pip:i,path,home:p.done,drop:path[0][1]-Math.max(0,path.at(-1)[1])}); });
  for(const [c,r,g] of ledges(s)) if(!g.met&&s.pips.some((p,i)=>{ const at=[...start[i]]; if(!p.done){ const [a,b]=ledge(s,p); for(let x=a;x<=b;x++) at.push([x,p.r]); } const f=floor(s,c,r); return f<r&&at.some(([x,y])=>x===c?y===f+1&&y<r:Math.abs(x-c)===1&&y===f); })){ g.met=1; s.dew+=HOME_COINS; ev.push({k:'meet',id:g.id,c,r:r-1}); }
  s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(t&&was.get(t.id)!==r) ev.push({k:'fall',id:t.id,c,from:was.get(t.id),to:r}); })); return ev; }
// digs saved before tiles fell: close the gaps
export function steady(s){ if(!won(s)) settle(s); return s; }

// the squares the bombs in this word would take with them, chains included
export function blast(s,path){ const at=(c,r)=>r>=0?s.cols[c]?.[r]:null, seen=new Set(path.map(p=>p+'')), q=[...path], out=[]; while(q.length){ const [c,r]=q.shift(), t=at(c,r)?.t, hit=t==='p'?[-1,0,1].flatMap(x=>[-1,0,1].map(y=>[c+x,r+y])):[]; for(const p of hit) if(at(...p)&&!seen.has(p+'')){ seen.add(p+''); q.push(p); out.push(p); } } return out; }

// Removes the given cells plus whatever they set off. Mutates s, returns events.
function clearCells(s,path,ev,{byWord=true}={}){
  const cell=(c,r)=>c>=0&&c<s.w&&r>=0?s.cols[c][r]||undefined:undefined;
  const gone=new Map, q=[]; const kill=(c,r,why)=>{ const t=cell(c,r); if(!t||gone.has(t.id)) return; gone.set(t.id,{c,r,t,why}); q.push([c,r,t]); };
  for(const [c,r] of path){ const t=cell(c,r); if(byWord&&t.t==='i'){ t.t=''; ev.push({k:'thaw',id:t.id,c,r}); } else kill(c,r,'word'); }
  while(q.length){ const [c,r,t]=q.shift();
    if(t.t==='p'){ ev.push({k:'pop',c,r}); for(let x=-1;x<2;x++) for(let y=-1;y<2;y++) kill(c+x,r+y,'blast'); } }
  const hit=new Set; let thorns=0;
  for(const {c,r,t} of [...gone.values()]){ if(t.t==='h') thorns++;
    for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){ const n=cell(c+x,r+y); if(!n||gone.has(n.id)||hit.has(n.id)) continue; const at={id:n.id,c:c+x,r:r+y};
      if(n.t==='r'){ hit.add(n.id); if(--n.n<=0) gone.set(n.id,{c:c+x,r:r+y,t:n,why:'crack'}); else ev.push({k:'crack',...at}); }
      else if(n.t==='h'){ hit.add(n.id); n.t=''; thorns++; ev.push({k:'free',...at}); }
      else if(n.t==='c'){ hit.add(n.id); n.t=''; ev.push({k:'reveal',...at}); } } }
  let key=false; for(const g of gone.values()){ if(g.t.t==='k') key=true; if(g.t.t==='a'){ s.dew+=GEM; if(++s.got===s.need){ s.dew+=GEMS; ev.push({k:'gems'}); } } if(g.t.t==='d') s.dew+=3; if(isLetter(g.t)) s.out++; ev.push({k:'gone',...g}); }
  for(const g of gone.values()) s.cols[g.c][g.r]=null;
  if(key) for(const col of s.cols) for(const t of col) if(t?.t==='l'){ t.t=''; ev.push({k:'unlock',id:t.id}); }
  settle(s,ev); return {thorns,n:gone.size};
}

export const LONG={5:1,6:2,7:4}; // coins for long words. Each also gives a 3-letter word back
export function playWord(s,path,word,{rewards=true}={}){
  const ev=[]; const last=path[path.length-1]; const hadRune=path.some(([c,r])=>s.cols[c][r].t==='u');
  const pts=wordScore(s,path,word); s.score+=pts; s.used++; if(word.length===3) s.short--; if(word.length>s.best.length) s.best=word;
  ev.push({k:'word',word,pts,c:last[0],r:last[1]});
  if(s.key&&!s.keyDone&&word===s.key){ s.keyDone=true; s.dew+=KEY_COINS; s.short++; ev.push({k:'key'},{k:'extra',n:1}); }
  const {thorns}=clearCells(s,path,ev);
  // end of turn: embers, shifters, creeping thorns
  for(const col of s.cols) for(const t of col){ if(!t) continue;
    if(t.t==='e'&&--t.n<=0){ t.t='r'; t.n=2; t.ch=''; ev.push({k:'burn',id:t.id}); }
    if(t.t==='s'){ t.alt=t.alt.slice(1)+t.alt[0]; t.ch=t.alt[0]; ev.push({k:'shift',id:t.id}); } }
  if(s.creep&&!thorns&&!won(s)){ const opts=[]; s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(t?.t==='h') for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){ const n=s.cols[c+x]?.[r+y]; if(n&&n.t==='') opts.push(n); } }));
    if(opts.length){ const n=opts[Math.floor(rnd(s)*opts.length)]; n.t='h'; ev.push({k:'creep',id:n.id}); } }
  // long words plant a helper on a plain tile close to a pip
  const len=word.length; if(rewards&&len>=5){ s.dew+=LONG[Math.min(7,len)]; const a=active(s)[0], [c0,r0]=a?[a.c,a.r-2]:last; const o=[];
    s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(t&&t.t==='') o.push([Math.abs(c-c0)+Math.abs(r-r0)+rnd(s)*1.5,t]); })); o.sort((x,y)=>x[0]-y[0]);
    if(o.length){ const t=o[Math.min(1,o.length-1)][1]; const kind=len>=7?'w':'p'; t.t=kind; if(kind==='w') t.ch='?'; ev.push({k:'gift',id:t.id,kind}); }
    s.short++; ev.push({k:'extra',n:1}); }
  return ev;
}
export function dig(s,c,r){ const ev=[]; clearCells(s,[[c,r]],ev,{byWord:false}); return ev; }
export function boom(s,c,r){ const ev=[{k:'pop',c,r}],o=[]; for(let x=-1;x<2;x++) for(let y=-1;y<2;y++) o.push([c+x,r+y]); clearCells(s,o,ev,{byWord:false}); return ev; }

/* ---------- finding words ---------- */
const weight=t=>!t?0:t.t==='r'?2+t.n:t.t==='i'||!selectable(t)?3:2;
// what it takes to get a worm home by way of each column: the tiles in the way, plus the tiles under it once there
function dist(s,p){ const N=s.cols.map((col,c)=>{ const w=[]; col.forEach((t,r)=>{ if(t&&(c!==p.c||r<p.r)) w.push(weight(t)); }); w.sort((a,b)=>a-b); return w; }), sum=(a,n=a.length)=>{ let v=0; for(let i=0;i<n;i++) v+=a[i]; return v; }, T=[]; T[p.c]=sum(N[p.c]);
  for(const d of [-1,1]) for(let c=p.c+d,r=p.r,v=0;c>=0&&c<s.w;c+=d){ const n=N[c].length,k=Math.max(0,n-r); T[c]=v+sum(N[c]); v+=sum(N[c],k); r=Math.min(r,n); } s.cols.forEach((col,c)=>{ if(col.some(t=>t?.t==='g')) T[c]+=60; }); return T; } // no way down past a ledge or the one living under it
// How good a position is (lower is better). Reaching the treasure ends the level, so until enough letters are used for three stars the aim is to
// use letters and keep the worm up; after that, to get it home
export const saving=s=>share(s)<MOST;
export const worthOf=s=>won(s)?(saving(s)?1e3:-1e3)-s.out:(saving(s)?-s.out-cost(s)*.5:cost(s)-500)-s.got*2;
// ground still to dig
export function cost(s){ let v=0; for(const p of active(s)){ const T=dist(s,p); v+=Math.min(...T)*1.5+T.reduce((a,b)=>a+b)/s.w*.15; } return v; }
// how much each tile helps: 0 is right under the worm, or in the column that is its best way down
function worth(s){ const w=s.w,P=new Float32Array(w*height(s)).fill(99); for(const p of active(s)){ const T=dist(s,p),best=Math.min(...T); s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(!t) return; const n=c+r*w; P[n]=Math.min(P[n],c===p.c&&r>p.r?20:(T[c]-best)*.6+Math.abs(c-p.c)*.3+Math.abs(p.r-1-r)*.03); })); }
  s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(!t) return; const n=c+r*w; if(t.t==='a') P[n]=Math.min(P[n],1); if(t.t==='k') P[n]=Math.min(P[n],3); if(t.t==='p') P[n]=Math.min(P[n]*.6,P[n]); if(t.t==='w') P[n]+=5; })); return P; }
// while saving: letters from the tallest columns first, so that the worm finds no way down
function tall(s){ const P=new Float32Array(s.w*height(s)), n=s.cols.map(c=>c.filter(Boolean).length), m=Math.max(...n), own=new Set(active(s).map(p=>p.c)); s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(t) P[c+r*s.w]=(m-n[c])*.5+(own.has(c)?3:0)+(t.t==='w'?5:0); })); return P; }
function pool(s,{rows=view(s),loose}={}){ const P=saving(s)?tall(s):worth(s),by={}; s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(!t||r<rows[0]||r>rows[1]&&!rows[2]?.(c,r)||!(selectable(t)||loose&&t.t!=='r'&&t.t!=='g')) return; (by[t.ch]??=[]).push({c,r,u:t.t==='u',v:P[c+r*s.w]}); })); for(const k in by) by[k].sort((a,b)=>a.v-b.v); return by; }
const DG=new Set(DIGRAPHS);
function take(by,word,partial){ const used={}, out=[]; const go=i=>{ if(i>=word.length) return true; const o=[]; const add=(k,n)=>{ const q=by[k]?.[used[k]||0]; if(q&&(!q.u||word.length>4||partial)) o.push([q.v+(k==='?'?8:0)-(n>1?1:0),k,n,q]); }; add(word[i],1); for(const n of [2,3]){ const k=word.substr(i,n); if(k.length===n&&DG.has(k)) add(k,n); } add('?',1);
    if(!o.length&&partial){ const rest=word.slice(i); for(const k of DIGRAPHS) if(k.length>rest.length&&k.startsWith(rest)) add(k,rest.length); }
    o.sort((a,b)=>a[0]-b[0]); for(const [,k,n,q] of o){ used[k]=(used[k]||0)+1; out.push(q); if(go(i+n)) return true; out.pop(); used[k]--; } return false; }; return go(0)?out:null; }
// picks tiles that spell a word, choosing the ones that help the worm most; null if it cannot be made
export function assign(s,word,o={}){ return take(pool(s,o),word,o.partial)?.map(q=>[q.c,q.r])||null; }
// swaps letters for better-placed twins (the same letter elsewhere) as long as that gets the worm further
export function improve(s,path,word,rows){ const by=pool(s,{rows}), val=p=>{ const z=clone(s); playWord(z,p,word,{rewards:false}); return worthOf(z); }; let best=path,v=val(path); for(let n=0,more=true;more&&n<3;n++){ more=false; for(let i=0;i<path.length;i++) for(const q of (by[s.cols[best[i][0]][best[i][1]].ch]||[]).slice(0,6)){ if(q.u&&word.length<5||best.some(([c,r])=>c===q.c&&r===q.r)) continue; const p=best.slice(); p[i]=[q.c,q.r]; const w=val(p); if(w<v){ v=w; best=p; more=true; } } } return best; }
export function hasWord(s,lex,rows){ const by=pool(s,{rows}); return lex.a.some(w=>(w.length>3||s.short>0)&&take(by,w)); }
export function bestWord(s,lex,{rows,max=7,min=3,list=lex.a,keep=26}={}){ const by=pool(s,{rows}), top=[], save=saving(s); for(const w of list){ if(w.length>max||w.length<min||w.length===3&&s.short<=0) continue; const q=take(by,w); if(!q) continue; let v=0; if(save){ v=-w.length; for(const x of q) v+=x.v*.1; } else for(const x of q) v-=Math.max(0,6-x.v); if(top.length<keep||v<top.at(-1)[0]){ top.push([v,w,q]); top.sort((a,b)=>a[0]-b[0]); if(top.length>keep) top.pop(); } }
  let best=null; for(const [,w,q] of top){ const path=q.map(x=>[x.c,x.r]), z=clone(s); playWord(z,path,w,{rewards:false}); const v=worthOf(z); if(!best||v<best.v) best={v,word:w,path}; } if(best) best.path=improve(s,best.path,best.word,rows); return best; }

/* ---------- letters ---------- */
const BAG='eeeeeeeeeeeaaaaaaaaiiiiiiioooooouuuurrrrrrrttttttnnnnnnsssssslllllddddcccmmmpppggghhbbyyffwwkkv';
const RARE='jxz';
export function letter(f){ return f()<.015?f.pick(RARE):f.pick(BAG); }
// new letters for every plain tile in the given rows, with at least one word guaranteed when possible
export function breeze(s,lex,rows=view(s)){ const f=rng(Math.floor(rnd(s)*4294967295)), cells=[];
  for(const col of s.cols) col.forEach((t,r)=>{ if(t&&selectable(t)&&r>=rows[0]&&r<=rows[1]&&t.t!=='w'&&t.t!=='s') cells.push(t); });
  for(let k=0;k<40;k++){ for(const t of cells) t.ch=letter(f); if(hasWord(s,lex,rows)) return true; } return false; }
// the brick below the worm; if it stands on a neighbour, one beside it
const under=(s,p)=>{ if(s.cols[p.c][p.r-1]) return [p.c,p.r-1]; const n=c=>s.cols[c].filter(Boolean).length, side=[p.c+1,p.c-1].filter(c=>s.cols[c]?.[p.r]||s.cols[c]?.[p.r-1]).sort((a,b)=>n(a)-n(b))[0]; if(side!==undefined) return [side,s.cols[side][p.r]?p.r:p.r-1]; return [p.c,Math.max(0,p.r-2)]; };
// last resort when no word can be made at all: the ground gives way under the worm
export function crumble(s){ const a=active(s)[0]; const n=s.out, ev=a&&a.r>0?dig(s,...under(s,a)):[]; s.out=n; return ev; } // what falls away by itself has not been used
