// Rootword rules. Pure logic, no DOM: shared by the game, the level builder and the tests.
//
// The board is a row of stacks. cols[c][0] is the lowest tile. A pip (seed) always sits on top
// of its stack, and rolls into a neighbouring stack whenever that one is lower.

export const ROWS = 9;                       // rows visible (and playable) at once
export const DIGRAPHS = ['qu','th','er','in','st','an','re','ing','ed','ch'];
export const VAL = {a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10};

// tile types: '' plain, d dew, r rock(n hits), i ice, a amber, p popper, t taproot, h thorn,
// k key, l lock, s shifter(alt), e ember(n), w wild, u rune (5+ letters), c clay
const BLOCKED = 'rhlc';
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

/* ---------- root words: one bonus word per level ---------- */
export const KEY_WORDS=2, KEY_DEW=10;
// picks a word that can be spelled on the board right now, as long as possible up to `len`
export function rootWord(s,lex,len,f){ const by={}; search(s,lex,w=>{ if(!/^(gimme|gonna|gotta|wanna)$/.test(w)) (by[w.length]??=new Set).add(w); },{max:len});
  for(let n=len;n>2;n--) if(by[n]){ const all=[...by[n]].sort(), plain=all.filter(w=>!/(s|ed|er|ing|est|ly)$/.test(w)); return f.pick(plain.length?plain:all); } return ''; }
// false once the letters left in the ground can no longer make it
export function keyPossible(s){ let pool='',wild=0; for(const c of s.cols) for(const t of c){ if(t.t==='w') wild++; else pool+=t.t==='s'?t.alt[0]:t.ch; } const n={}; for(const c of pool) n[c]=(n[c]||0)+1; for(const c of s.key) if(!n[c]||n[c]--<=0){ if(s.cols.some(q=>q.some(t=>t.t==='s'&&t.alt.includes(c)))) continue; if(wild-->0) continue; return false; } return true; }
export function findPath(s,lex,word){ let p=null; const one=new Lex(word); search(s,one,(w,path)=>{ p=path.map(x=>x.slice()); return true; },{max:word.length}); return p; }

/* ---------- level text format ---------- */
const enc=ch=>{ const i=DIGRAPHS.indexOf(ch); return i<0?ch:String(i); };
const dec=c=>c>='0'&&c<='9'?DIGRAPHS[+c]:c;
export function encodeCols(cols){ return cols.map(c=>c.map(t=>{
  if(t.t==='') return enc(t.ch);
  const T=t.t.toUpperCase();
  if(t.t==='r') return T+t.n; if(t.t==='w') return T; if(t.t==='s') return T+t.alt; if(t.t==='e') return T+t.n.toString(36)+enc(t.ch);
  return T+enc(t.ch); }).join('')).join('/'); }
export function decodeCols(s){ return s.split('/').map(c=>{ const out=[]; let i=0; while(i<c.length){ const x=c[i++];
  if(x<'A'||x>'Z'){ out.push({t:'',ch:dec(x)}); continue; }
  const t=x.toLowerCase();
  if(t==='r') out.push({t,ch:'',n:+c[i++]}); else if(t==='w') out.push({t,ch:'?'});
  else if(t==='s'){ const alt=c.slice(i,i+3); i+=3; out.push({t,ch:alt[0],alt}); }
  else if(t==='e'){ const n=parseInt(c[i++],36); out.push({t,ch:dec(c[i++]),n}); }
  else out.push({t,ch:dec(c[i++])}); } return out; }); }

export function newState(level, seed=1){
  let id=1; const cols=decodeCols(level.b).map(c=>c.map(t=>({...t,id:id++})));
  return { cols, w:cols.length, pips:level.p.map(c=>({c,done:false,dir:1})), left:level.m, used:0, need:cols.flat().filter(t=>t.t==='a').length, got:0,
    creep:!!level.c, key:level.k||'', keyDone:false, score:0, dew:0, seed, id, added:0, best:'' };
}
export const clone=s=>({...s,cols:s.cols.map(c=>c.map(t=>({...t}))),pips:s.pips.map(p=>({...p}))});
export const active=s=>s.pips.filter(p=>!p.done);
export const won=s=>s.pips.every(p=>p.done)&&s.got>=s.need;
export function base(s){ // lowest visible row; row -1 is the spring
  const a=active(s); const top=a.length?Math.max(...a.map(p=>s.cols[p.c].length)):Math.max(...s.cols.map(c=>c.length))-1;
  return Math.max(-1, top+2-ROWS); }
export function visible(s,r){ const b=base(s); return r>=b&&r<b+ROWS; }
export function find(s,id){ for(let c=0;c<s.w;c++){ const r=s.cols[c].findIndex(t=>t.id===id); if(r>=0) return [c,r]; } return null; }
export const pattern=(s,path)=>path.map(([c,r])=>s.cols[c][r].ch).join('');
export function legalPath(s,path){ const seen=new Set; return path.every(([c,r],i)=>{ const t=s.cols[c]?.[r]; if(!t||!selectable(t)||!visible(s,r)||seen.has(c*100+r)) return false; seen.add(c*100+r);
  if(!i) return true; const [a,b]=path[i-1]; return Math.max(Math.abs(a-c),Math.abs(b-r))===1; }); }
// returns {word} or {why}
export function judge(s,path,lex,prefer){ if(!legalPath(s,path)) return {why:'path'}; const p=pattern(s,path); if(p.length<3) return {why:'short',p};
  const word=p.includes('?')?prefer?.match(p)||lex.match(p):(lex.has(p)?p:null); if(!word) return {why:'unknown',p};
  if(p.length<5&&path.some(([c,r])=>s.cols[c][r].t==='u')) return {why:'rune',p}; return {word,p}; }

const rnd=s=>{ const f=rng(s.seed); const v=f(); s.seed=f.state()>>>0; return v; };
const wordScore=(s,path,word)=>{ let v=0; for(const ch of word) v+=VAL[ch]; return v*word.length; };

function settle(s,ev){ for(let guard=0;guard<60;guard++){ let moved=false;
    for(let i=0;i<s.pips.length;i++){ const p=s.pips[i]; if(p.done) continue; const h=s.cols[p.c].length;
      if(h===0){ p.done=true; ev&&ev.push({k:'home',pip:i,c:p.c}); moved=true; continue; }
      let best=null; for(const d of [p.dir,-p.dir]){ const c=p.c+d; if(c<0||c>=s.w||s.pips.some(q=>q!==p&&!q.done&&q.c===c)) continue; const nh=s.cols[c].length; if(nh<h&&(best===null||nh<s.cols[best].length)) best=c; }
      if(best!==null){ p.dir=Math.sign(best-p.c); p.c=best; ev&&ev.push({k:'roll',pip:i,c:best}); moved=true; } }
    if(!moved) break; } }

// Removes the given cells plus whatever they set off. Mutates s, returns events.
function clearCells(s,path,ev,{byWord=true}={}){
  const cell=(c,r)=>c>=0&&c<s.w&&r>=0?s.cols[c][r]:undefined;
  const gone=new Map, q=[]; const kill=(c,r,why)=>{ const t=cell(c,r); if(!t||gone.has(t.id)) return; gone.set(t.id,{c,r,t,why}); q.push([c,r,t]); };
  for(const [c,r] of path){ const t=cell(c,r); if(byWord&&t.t==='i'){ t.t=''; ev.push({k:'thaw',id:t.id,c,r}); } else kill(c,r,'word'); }
  while(q.length){ const [c,r,t]=q.shift();
    if(t.t==='p'){ ev.push({k:'pop',c,r}); for(let x=-1;x<2;x++) for(let y=-1;y<2;y++) kill(c+x,r+y,'blast'); }
    if(t.t==='t'){ ev.push({k:'root',c,r}); for(let y=1;y<5;y++) kill(c,r-y,'blast'); } }
  const hit=new Set; let thorns=0;
  for(const {c,r,t} of [...gone.values()]){ if(t.t==='h') thorns++;
    for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){ const n=cell(c+x,r+y); if(!n||gone.has(n.id)||hit.has(n.id)) continue; const at={id:n.id,c:c+x,r:r+y};
      if(n.t==='r'){ hit.add(n.id); if(--n.n<=0) gone.set(n.id,{c:c+x,r:r+y,t:n,why:'crack'}); else ev.push({k:'crack',...at}); }
      else if(n.t==='h'){ hit.add(n.id); n.t=''; thorns++; ev.push({k:'free',...at}); }
      else if(n.t==='c'){ hit.add(n.id); n.t=''; ev.push({k:'reveal',...at}); } } }
  let key=false; for(const g of gone.values()){ if(g.t.t==='k') key=true; if(g.t.t==='a') s.got++; if(g.t.t==='d') s.dew+=3; ev.push({k:'gone',...g}); }
  s.cols=s.cols.map(col=>col.filter(t=>!gone.has(t.id)));
  if(key) for(const col of s.cols) for(const t of col) if(t.t==='l'){ t.t=''; ev.push({k:'unlock',id:t.id}); }
  settle(s,ev); return {thorns,n:gone.size};
}

export function playWord(s,path,word,{rewards=true}={}){
  const ev=[]; const last=path[path.length-1]; const hadRune=path.some(([c,r])=>s.cols[c][r].t==='u');
  const pts=wordScore(s,path,word); s.score+=pts; s.used++; s.left--; if(word.length>s.best.length) s.best=word;
  ev.push({k:'word',word,pts,c:last[0],r:last[1]});
  if(s.key&&!s.keyDone&&word===s.key){ s.keyDone=true; s.left+=KEY_WORDS; s.dew+=KEY_DEW; ev.push({k:'key'},{k:'extra',n:KEY_WORDS}); }
  const {thorns}=clearCells(s,path,ev);
  // end of turn: embers, shifters, creeping thorns
  for(const col of s.cols) for(const t of col){
    if(t.t==='e'&&--t.n<=0){ t.t='r'; t.n=2; t.ch=''; ev.push({k:'burn',id:t.id}); }
    if(t.t==='s'){ t.alt=t.alt.slice(1)+t.alt[0]; t.ch=t.alt[0]; ev.push({k:'shift',id:t.id}); } }
  if(s.creep&&!thorns&&!won(s)){ const opts=[]; s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(t.t==='h') for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){ const n=s.cols[c+x]?.[r+y]; if(n&&n.t==='') opts.push(n); } }));
    if(opts.length){ const n=opts[Math.floor(rnd(s)*opts.length)]; n.t='h'; ev.push({k:'creep',id:n.id}); } }
  // long words plant a helper on a plain tile close to a pip
  const len=word.length; if(rewards&&len>=5&&!won(s)){ const a=active(s)[0]; const c0=a?a.c:last[0], r0=a?s.cols[c0].length-1:last[1]; const o=[];
    s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(t.t===''&&visible(s,r)) o.push([Math.abs(c-c0)+Math.abs(r-r0)+rnd(s)*1.5,t]); })); o.sort((x,y)=>x[0]-y[0]);
    if(o.length){ const t=o[Math.min(1,o.length-1)][1]; const kind=len>=7?'w':len===6?'t':'p'; t.t=kind; if(kind==='w') t.ch='?'; ev.push({k:'gift',id:t.id,kind}); }
    if(len>=7){ s.left++; ev.push({k:'extra',n:1}); } }
  return ev;
}
export function dig(s,c,r){ const ev=[]; clearCells(s,[[c,r]],ev,{byWord:false}); return ev; }

/* ---------- word search ---------- */
// calls visit(word,path) for every word from lex on the visible board; return true from visit to stop
export function search(s,lex,visit,{max=9}={}){
  const b=base(s), used=new Set, path=[]; let stop=false;
  const go=(c,r,lo,hi,d,str)=>{ const t=s.cols[c]?.[r]; if(stop||!t||r<b||r>=b+ROWS||used.has(t.id)||!selectable(t)||d+t.ch.length>max) return;
    const tryStr=ch=>{ let l=lo,h=hi; for(let i=0;i<ch.length;i++){ [l,h]=lex.step(l,h,d+i,ch.charCodeAt(i)); if(l>=h) return; }
      const D=d+ch.length, w=str+ch; used.add(t.id); path.push([c,r]);
      if(D>=3&&lex.a[l].length===D&&(D>=5||!path.some(([x,y])=>s.cols[x][y].t==='u'))) stop=visit(w,path)===true||stop;
      for(let x=-1;x<2&&!stop;x++) for(let y=-1;y<2;y++) if(x||y) go(c+x,r+y,l,h,D,w);
      path.pop(); used.delete(t.id); };
    if(t.ch==='?') for(let k=97;k<123;k++) tryStr(String.fromCharCode(k)); else tryStr(t.ch); };
  for(let c=0;c<s.w&&!stop;c++) for(let r=b<0?0:b;r<s.cols[c].length&&!stop;r++) go(c,r,0,lex.a.length,0,'');
}
export function hasWord(s,lex){ let f=false; search(s,lex,()=>f=true); return f; }
// how good a position is (lower is better): distance still to dig, plus goals left
export function cost(s){ let v=0; for(const p of active(s)) v+=s.cols[p.c].length*3+Math.min(s.cols[p.c-1]?.length??99,s.cols[p.c+1]?.length??99)*.6;
  v+=(s.need-s.got)*9; if(s.need>s.got){ s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(t.t==='a') v+=(col.length-r)*.3; })); }
  for(const col of s.cols) for(const t of col){ if(t.t==='h'||t.t==='l') v+=.5; else if(t.t==='r') v+=.35*t.n; else if(t.t==='i'||t.t==='c') v+=.3; } return v; }
export function bestWord(s,lex,{limit=600}={}){ let best=null,n=0; const seen=new Set;
  search(s,lex,(w,path)=>{ const k=path.map(p=>p[0]*100+p[1]).sort().join(); if(seen.has(k)) return; seen.add(k); if(++n>limit) return true;
    const q=clone(s); playWord(q,path,w,{rewards:false}); const v=won(q)?-1e3:cost(q)-w.length*.4; if(!best||v<best.v) best={v,word:w,path:path.map(p=>p.slice())}; }); return best; }
// finds a path spelling what was typed; prefers the one that helps most
export function trace(s,typed){ let best=null,n=0; const b=base(s), used=new Set, path=[];
  const go=(c,r,i)=>{ const t=s.cols[c]?.[r]; if(n>300||!t||r<b||r>=b+ROWS||used.has(t.id)||!selectable(t)) return;
    if(t.ch!=='?'&&!typed.startsWith(t.ch,i)&&!(t.ch.startsWith(typed.slice(i))&&typed.length>i)) return; const e=i+(t.ch==='?'?1:t.ch.length);
    used.add(t.id); path.push([c,r]);
    if(e>=typed.length){ n++; const q=clone(s); playWord(q,path,typed.length>=3?typed:'aaa',{rewards:false}); const v=cost(q)+(path.some(([x,y])=>s.cols[x][y].ch==='?')?4:0)+(e>typed.length?6:0); if(!best||v<best.v) best={v,path:path.map(p=>p.slice())}; }
    else for(let x=-1;x<2;x++) for(let y=-1;y<2;y++) if(x||y) go(c+x,r+y,e);
    path.pop(); used.delete(t.id); };
  if(typed) for(let c=0;c<s.w;c++) for(let r=Math.max(0,b);r<s.cols[c].length;r++) go(c,r,0); return best&&best.path; }

/* ---------- letters ---------- */
const BAG='eeeeeeeeeeeaaaaaaaaiiiiiiioooooouuuurrrrrrrttttttnnnnnnsssssslllllddddcccmmmpppggghhbbyyffwwkkv';
const RARE='jxz';
export function letter(f){ return f()<.015?f.pick(RARE):f.pick(BAG); }
// new letters for every plain tile on screen, with at least one word guaranteed when possible
export function breeze(s,lex){ const f=rng(Math.floor(rnd(s)*4294967295)); const b=base(s); const cells=[];
  s.cols.forEach((col,c)=>col.forEach((t,r)=>{ if(selectable(t)&&r>=b&&r<b+ROWS&&t.t!=='w'&&t.t!=='s') cells.push(t); }));
  for(let k=0;k<40;k++){ for(const t of cells) t.ch=letter(f); if(hasWord(s,lex)) return true; } return false; }
// last resort when no word can be made at all: the ground gives way under the first pip
export function crumble(s){ const a=active(s)[0]; if(a) return dig(s,a.c,s.cols[a.c].length-1); // pips are home, amber is left
  for(let c=0;c<s.w;c++) for(let r=s.cols[c].length-1;r>=0;r--) if(s.cols[c][r].t==='a') return dig(s,c,r); return []; }
export function pushRows(s,rows){ // rows: tile rows, first is the lowest
  s.cols=s.cols.map((col,c)=>[...rows.map(row=>({...row[c],id:s.id++})),...col]); s.added+=rows.length; }
export const depth=s=>s.added+s.start0-(active(s).length?s.cols[active(s)[0].c].length:0);
