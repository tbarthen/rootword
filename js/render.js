// Canvas board: tiles, Pip, soil, spring, particles.
import {ROWS,base} from './engine.js';
import {REGIONS} from './regions.js';
export const COATS=[
 {n:'Acorn',body:'#b9702f',belly:'#f3c98b',leaf:'#5fb345',price:0},{n:'Garden pea',body:'#58a83c',belly:'#c9ee9d',leaf:'#2f8a3e',price:120},
 {n:'Strawberry',body:'#e2394b',belly:'#ffc9b8',leaf:'#4caf50',price:200,dots:'#ffe27a'},{n:'Coffee bean',body:'#5a3321',belly:'#b98058',leaf:'#7fb24a',price:280},
 {n:'Sunflower',body:'#3b3b44',belly:'#f1ead8',leaf:'#f6b51e',price:360,stripes:'#f1ead8'},{n:'Pumpkin',body:'#ef7d1a',belly:'#ffd08a',leaf:'#3f8f3a',price:450,stripes:'#cf5f0c'},
 {n:'Blueberry',body:'#4560c9',belly:'#c4d2ff',leaf:'#53b06a',price:550},{n:'Dragonfruit',body:'#e2358f',belly:'#fff0f6',leaf:'#7ed957',price:700,dots:'#45203a'},
 {n:'Moonseed',body:'#7a6bd6',belly:'#ece8ff',leaf:'#9fe3e0',price:900,dots:'#fff3b0'},{n:'Golden',body:'#f2b61c',belly:'#fff3bf',leaf:'#ffdf5e',price:0,stars:1500}];
const TAU=Math.PI*2, FONT='Grandstander, "Trebuchet MS", sans-serif';
export function mix(a,b,t){ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); const x=p(a),y=p(b); return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join(''); }
const rr=(g,x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
const text=(g,s,x,y,px,color,w=700)=>{ g.font=`${w} ${px}px ${FONT}`; g.textAlign='center'; g.textBaseline='alphabetic'; g.fillStyle=color; const m=g.measureText('H'); g.fillText(s,x,y+(m.actualBoundingBoxAscent||px*.7)/2); };

// Draws one tile in a z-by-z box at the origin.
export function drawTile(g,z,t,R,sel){
  const p=z*.045,w=z-p*2,rad=z*.22,lip=z*.09; let face=R.tile,ink=R.ink,edge;
  const looks={a:['#ffb01f','#5c2a00'],p:['#ff6f7d','#4d0713'],t:['#6fcf5b','#0e3d12'],k:['#ffd84a','#4f3500'],s:['#f3d089','#5a3a08'],e:['#ff8a3a','#4a1400'],u:['#a78bfa','#22104f'],i:['#d5f1ff','#0f4468'],l:['#a9b0bb','#4a515c'],h:['#b9c79e','#4b5a37'],c:['#c9704a','#7a3518']};
  if(looks[t.t]) [face,ink]=looks[t.t]; if(sel){ face=R.acc; ink='#fff'; if(lum(R.acc)>.62) ink='#2a1604'; } edge=mix(face,'#1a0d08',.38);
  if(t.t==='r'){ const b=t.n>1?'#59606e':mix('#8d8379',R.s1,.25); g.fillStyle=mix(b,'#000000',.35); blob(g,z,p,lip); g.fillStyle=b; blob(g,z,p,0,lip); g.fillStyle=mix(b,'#ffffff',.22); g.beginPath(); g.ellipse(z*.36,z*.27,z*.17,z*.075,-.35,0,TAU); g.fill();
    g.strokeStyle=mix(b,'#000000',.4); g.lineWidth=z*.035; g.lineCap='round'; g.lineJoin='round';
    if(t.n>1){ g.fillStyle=mix(b,'#ffffff',.4); for(const [x,y] of [[.3,.45],[.68,.36],[.5,.66],[.74,.64],[.26,.68]]){ g.beginPath(); g.arc(z*x,z*y,z*.035,0,TAU); g.fill(); } }
    else { g.beginPath(); g.moveTo(z*.56,z*.2); g.lineTo(z*.47,z*.4); g.lineTo(z*.6,z*.52); g.lineTo(z*.45,z*.74); g.moveTo(z*.6,z*.52); g.lineTo(z*.76,z*.58); g.stroke(); } return; }
  if(t.t==='w'){ const c=sel?R.acc:'#ffcf2e'; rr(g,p,p,w,w,rad); g.fillStyle=mix('#3a2a6b',R.s2,.3); g.fill(); star(g,z/2,z*.53+lip*.3,z*.4,mix(c,'#5a2a00',.45)); star(g,z/2,z*.5,z*.4,c); star(g,z*.46,z*.46,z*.14,'#fff6c9'); return; }
  rr(g,p,p,w,w,rad); g.fillStyle=edge; g.fill(); rr(g,p,p,w,w-lip,rad); const gr=g.createLinearGradient(0,p,0,z); gr.addColorStop(0,mix(face,'#ffffff',.35)); gr.addColorStop(.45,face); gr.addColorStop(1,mix(face,edge,.16)); g.fillStyle=gr; g.fill();
  const cy=z*.475; let L=(t.ch||'').toUpperCase(), size=L.length>1?z*.42:z*.56;
  if(t.t==='a'&&!sel){ g.fillStyle='#ffd873'; hex(g,z/2,cy,z*.35); g.fillStyle='#fff0b8'; g.beginPath(); g.moveTo(z*.5,cy-z*.35); g.lineTo(z*.8,cy-z*.175); g.lineTo(z*.5,cy); g.closePath(); g.globalAlpha=.6; g.fill(); g.globalAlpha=1; }
  if(t.t==='c'){ g.fillStyle=mix(face,'#000000',.15); for(const [x,y,r] of [[.25,.3,.05],[.75,.26,.04],[.7,.7,.06],[.28,.68,.035]]){ g.beginPath(); g.arc(z*x,z*y,z*r,0,TAU); g.fill(); } L='?'; ink=mix(face,'#2a0d02',.45); }
  if(t.t==='p'&&!sel){ g.fillStyle='#ffe3e0'; for(const [x,y,r] of [[.2,.22,.075],[.8,.24,.06],[.8,.72,.085],[.2,.72,.055]]){ g.beginPath(); g.arc(z*x,z*y,z*r,0,TAU); g.fill(); } }
  if(t.t==='u'){ g.strokeStyle=mix(face,'#ffffff',.55); g.lineWidth=z*.03; rr(g,z*.14,z*.13,z*.72,z*.67,z*.14); g.stroke(); }
  if(t.t==='l'){ g.strokeStyle=mix(face,'#20242c',.5); g.lineWidth=z*.05; for(const x of [.22,.5,.78]){ g.beginPath(); g.moveTo(z*x,z*.1); g.lineTo(z*x,z*.84); g.stroke(); } }
  if(t.t!=='h') text(g,L,z/2,cy,size,ink);
  g.lineCap='round'; g.lineJoin='round';
  if(t.t==='i'){ g.fillStyle='rgba(150,215,250,.25)'; rr(g,p,p,w,w-lip,rad); g.fill(); g.strokeStyle='#ffffff'; g.lineWidth=z*.05; g.stroke(); g.lineWidth=z*.03; g.beginPath(); g.moveTo(z*.16,z*.36); g.lineTo(z*.36,z*.16); g.moveTo(z*.66,z*.8); g.lineTo(z*.84,z*.6); g.moveTo(z*.18,z*.52); g.lineTo(z*.26,z*.44); g.stroke(); }
  if(t.t==='h'){ for(const [c,lw] of [['#17301b',.1],['#3f7d3c',.055]]){ g.strokeStyle=c; g.lineWidth=z*lw; g.beginPath(); g.moveTo(z*.08,z*.2); g.bezierCurveTo(z*.4,z*.1,z*.5,z*.85,z*.92,z*.72); g.moveTo(z*.9,z*.14); g.bezierCurveTo(z*.7,z*.5,z*.3,z*.4,z*.1,z*.84); g.stroke(); }
    g.fillStyle='#17301b'; for(const [x,y,a] of [[.25,.24,-.6],[.47,.5,.7],[.72,.7,2.6],[.76,.36,-.4],[.3,.56,2.4]]){ g.save(); g.translate(z*x,z*y); g.rotate(a); g.beginPath(); g.moveTo(-z*.045,0); g.lineTo(0,-z*.13); g.lineTo(z*.045,0); g.fill(); g.restore(); }
    g.lineWidth=z*.13; g.strokeStyle=face; g.font=`700 ${size}px ${FONT}`; g.textAlign='center'; { const m=g.measureText('H'); g.strokeText(L,z/2,cy+(m.actualBoundingBoxAscent||size*.7)/2); } text(g,L,z/2,cy,size,'#22331a'); }
  const badge=(x,y,s,bg,fg)=>{ g.fillStyle=bg; const bw=Math.max(z*.27,z*.15*s.length+z*.1); rr(g,z*x-bw/2,z*y-z*.135,bw,z*.27,z*.13); g.fill(); text(g,s,z*x,z*y,z*.22,fg,800); };
  if(t.t==='e') badge(.8,.2,String(t.n),t.n<3?'#b3001b':'#4a1400','#fff'); if(t.t==='u') badge(.79,.8,'5+','#22104f','#fff');
  if(t.t==='s') badge(.8,.8,t.alt[1].toUpperCase(),'#5a3a08','#ffe9b5');
  if(t.t==='d'){ drop(g,z*.8,z*.74,z*.13,'#1c86d1'); }
  if(t.t==='t'){ g.strokeStyle=ink; g.lineWidth=z*.045; g.beginPath(); g.moveTo(z*.82,z*.58); g.lineTo(z*.82,z*.8); g.moveTo(z*.74,z*.72); g.lineTo(z*.82,z*.81); g.lineTo(z*.9,z*.72); g.stroke(); }
  if(t.t==='k'){ g.strokeStyle=ink; g.lineWidth=z*.04; g.beginPath(); g.arc(z*.72,z*.76,z*.055,0,TAU); g.moveTo(z*.775,z*.76); g.lineTo(z*.91,z*.76); g.lineTo(z*.91,z*.82); g.moveTo(z*.85,z*.76); g.lineTo(z*.85,z*.81); g.stroke(); }
  if(t.t==='l'){ g.fillStyle='#2c323c'; rr(g,z*.66,z*.66,z*.26,z*.2,z*.04); g.fill(); g.strokeStyle='#2c323c'; g.lineWidth=z*.045; g.beginPath(); g.arc(z*.79,z*.66,z*.075,Math.PI,0); g.stroke(); }
}
const lum=h=>{ const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255); return v[0]*.3+v[1]*.59+v[2]*.11; };
function blob(g,z,p,dy,cut=0){ const q=z-p; g.beginPath(); g.moveTo(z*.26,p+dy*.3); g.lineTo(z*.7,p+dy*.3); g.quadraticCurveTo(z*.9,p+z*.02,q,z*.34); g.lineTo(q,z*.68-cut*.4); g.quadraticCurveTo(q-z*.03,q-cut,z*.7,q-cut); g.lineTo(z*.24,q-cut); g.quadraticCurveTo(p,q-cut-z*.02,p,z*.7-cut*.4); g.lineTo(p,z*.32); g.quadraticCurveTo(p+z*.04,p+z*.03,z*.26,p+dy*.3); g.fill(); }
function star(g,x,y,r,c){ g.fillStyle=c; g.strokeStyle=c; g.lineJoin='round'; g.lineWidth=r*.18; g.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*.5:r*.9; g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } g.closePath(); g.fill(); g.stroke(); }
function hex(g,x,y,r){ g.beginPath(); for(let i=0;i<6;i++) g.lineTo(x+Math.cos(-Math.PI/2+i*TAU/6)*r,y+Math.sin(-Math.PI/2+i*TAU/6)*r); g.closePath(); g.fill(); }
export function drop(g,x,y,r,c){ g.fillStyle=c; g.beginPath(); g.moveTo(x,y-r*1.35); g.bezierCurveTo(x+r*.5,y-r*.6,x+r,y-r*.2,x+r,y+r*.25); g.arc(x,y+r*.25,r,0,Math.PI); g.bezierCurveTo(x-r,y-r*.2,x-r*.5,y-r*.6,x,y-r*1.35); g.fill(); g.fillStyle='rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x-r*.35,y+r*.2,r*.18,r*.32,.3,0,TAU); g.fill(); }

// Pip. x,y is the point where the seed touches the ground; z the cell size.
export function drawPip(g,x,y,z,o={}){ const C=COATS[o.coat||0], t=o.t||0, sq=o.squash||0, look=o.look||[0,0], blink=o.still?0:(t%4.1<.13||t%9.7<.1); const H=z*.7*(1-sq*.3), W=z*.31*(1+sq*.35);
  g.save(); g.translate(x,y); g.rotate(o.tilt||0); g.fillStyle='rgba(20,8,0,.22)'; g.beginPath(); g.ellipse(0,0,W*.95,z*.05,0,0,TAU); g.fill();
  const sway=o.still?0:Math.sin(t*2.3)*.12+(o.happy?Math.sin(t*14)*.18:0); g.save(); g.translate(0,-H+z*.03); g.rotate(sway); g.strokeStyle=mix(C.leaf,'#123008',.35); g.lineWidth=z*.045; g.lineCap='round'; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(z*.03,-z*.09,0,-z*.16); g.stroke();
  for(const s of [-1,1]){ g.save(); g.translate(0,-z*.15); g.rotate(s*(o.happy?.05:.35)); g.fillStyle=s<0?C.leaf:mix(C.leaf,'#ffffff',.18); g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(s*z*.05,-z*.17,s*z*.24,-z*.17,s*z*.27,-z*.05); g.bezierCurveTo(s*z*.18,z*.03,s*z*.06,z*.03,0,0); g.fill(); g.restore(); } g.restore();
  const shape=()=>{ g.beginPath(); g.moveTo(0,-H); g.bezierCurveTo(W*.75,-H*.95,W*1.12,-H*.5,W*.98,-H*.27); g.bezierCurveTo(W*.85,0,-W*.85,0,-W*.98,-H*.27); g.bezierCurveTo(-W*1.12,-H*.5,-W*.75,-H*.95,0,-H); };
  shape(); g.fillStyle=C.body; g.fill(); g.save(); shape(); g.clip();
  if(C.stripes){ g.strokeStyle=C.stripes; g.lineWidth=z*.035; for(const s of [-.62,0,.62]){ g.beginPath(); g.moveTo(0,-H); g.quadraticCurveTo(W*s*1.9,-H*.55,W*s,0); g.stroke(); } }
  if(C.dots){ g.fillStyle=C.dots; for(const [a,b] of [[-.55,.72],[.5,.78],[.75,.42],[-.78,.38],[0,.88],[.1,.08],[-.4,.12],[.5,.14]]){ g.beginPath(); g.ellipse(W*a,-H*b,z*.014,z*.024,0,0,TAU); g.fill(); } }
  g.fillStyle=C.belly; g.beginPath(); g.ellipse(0,-H*.36,W*.76,H*.3,0,0,TAU); g.fill(); g.fillStyle='rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(0,z*.02,W*1.1,H*.13,0,0,TAU); g.fill(); g.fillStyle='rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-W*.45,-H*.8,W*.13,H*.07,-.7,0,TAU); g.fill(); g.restore();
  const ex=W*.36, ey=-H*.44; g.fillStyle='#24120a'; g.strokeStyle='#24120a'; g.lineWidth=z*.032;
  for(const s of [-1,1]){ if(blink||o.happy){ g.beginPath(); g.arc(s*ex,ey+(o.happy?z*.02:0),z*.045,o.happy?Math.PI:0,o.happy?0:Math.PI); g.stroke(); } else { g.beginPath(); g.ellipse(s*ex+look[0]*z*.022,ey+look[1]*z*.022,z*.05,z*.064,0,0,TAU); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(s*ex+look[0]*z*.022+z*.017,ey+look[1]*z*.022-z*.024,z*.018,0,TAU); g.fill(); g.fillStyle='#24120a'; } }
  g.fillStyle='rgba(255,110,90,.5)'; for(const s of [-1,1]){ g.beginPath(); g.ellipse(s*W*.62,-H*.31,z*.04,z*.024,0,0,TAU); g.fill(); }
  g.strokeStyle='#24120a'; g.lineWidth=z*.026; g.beginPath(); if(o.worry) g.arc(0,-H*.25,z*.035,Math.PI*1.15,-.15*Math.PI); else if(o.happy){ g.fillStyle='#7d1f1f'; g.arc(0,-H*.34,z*.055,0,Math.PI); g.closePath(); g.fill(); } else g.arc(0,-H*.36,z*.04,.15*Math.PI,.85*Math.PI); g.stroke(); g.restore(); }

const seeded=n=>{ const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); };
export class Board{
  constructor(canvas){ this.cv=canvas; this.g=canvas.getContext('2d'); this.cache=new Map; this.vis=new Map; this.parts=[]; this.floats=[]; this.pips=[]; this.path=[]; this.hint=null; this.look=[0,0]; this.time=0; this.last=0; this.running=false; this.coat=0; this.reduced=false; this.shake=0; }
  start(s,R,top){ this.s=s; this.R=REGIONS[R]; this.ri=R; this.cache.clear(); this.vis.clear(); this.parts=[]; this.floats=[]; this.path=[]; this.hint=null; this.cam=base(s); this.top=top; this.won=false; this.adds=s.added;
    s.cols.forEach((c,x)=>c.forEach((t,y)=>this.vis.set(t.id,{x,y,vy:0,s:this.reduced?1:0,wait:.02*(s.cols[x].length-y)+.03*x}))); this.pips=s.pips.map(p=>({x:p.c,y:s.cols[p.c].length+(this.reduced?0:3),vy:0,q:[],done:p.done,squash:0})); this.resize(); }
  resize(){ const d=Math.min(window.devicePixelRatio||1,2.5), W=innerWidth,H=innerHeight; if(this.W!==W||this.H!==H||this.d!==d){ this.cv.width=Math.round(W*d); this.cv.height=Math.round(H*d); this.cv.style.width=W+'px'; this.cv.style.height=H+'px'; } this.W=W; this.H=H; this.d=d; this.cache.clear(); this.bg=null;
    if(this.slot&&this.s){ const b=this.slot.getBoundingClientRect(); const z=Math.floor(Math.min((b.width-8)/this.s.w,b.height/(ROWS+.1),88)); this.z=Math.max(24,z); this.x0=Math.round(b.left+(b.width-this.z*this.s.w)/2); this.y0=Math.round(b.top+(b.height-this.z*ROWS)/2); } }
  sx(c){ return this.x0+c*this.z; } sy(r){ return this.y0+(ROWS-1-(r-this.cam))*this.z; }
  cellAt(px,py,loose){ const s=this.s; if(!s) return null; const c=Math.floor((px-this.x0)/this.z), r=base(s)+ROWS-1-Math.floor((py-this.y0)/this.z); if(!s.cols[c]?.[r]) return null; if(!loose){ const cx=this.x0+(c+.5)*this.z, cy=this.y0+(ROWS-1-(r-base(s))+.5)*this.z; if(Math.hypot(px-cx,py-cy)>this.z*.43) return null; } return [c,r]; }
  center(c,r){ return [this.sx(c)+this.z/2,this.sy(r)+this.z/2]; }
  burst(c,r,color,n=8,pow=1){ if(this.reduced) n=Math.min(n,3); const [x,y]=this.center(c,r); for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=(60+Math.random()*160)*pow; this.parts.push({x:x+Math.cos(a)*this.z*.2,y:y+Math.sin(a)*this.z*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,r:this.z*(.04+Math.random()*.08),life:.5+Math.random()*.4,a:Math.random()*6,c:color}); } if(this.parts.length>420) this.parts.splice(0,this.parts.length-420); }
  float(txt,c,r,color,big){ const [x,y]=this.center(c,r); this.floats.push({txt,x:Math.max(60,Math.min(this.W-60,x)),y,t:0,color,big}); }
  // apply engine events; the state has already changed
  apply(s,ev){ const old=this.adds; this.s=s; const now=new Set; let k=0, rise=s.added-old; this.adds=s.added; if(rise){ this.cam+=rise; for(const v of this.vis.values()) v.y+=rise; for(const p of this.pips){ p.y+=rise; } }
    const moves=this.pips.map(()=>[]);
    for(const e of ev){ const col=e.t?(e.t.t==='r'?'#8d8379':e.t.t==='a'?'#ffb01f':this.R.tile):0;
      if(e.k==='gone'){ this.burst(e.c,e.r+rise,col,e.why==='word'?7:10,e.why==='blast'?1.5:1); if(e.t.t==='d') this.float('+3',e.c,e.r+rise,'#1c86d1'); if(e.t.t==='a') this.float('Amber!',e.c,e.r+rise,'#ff9d00',1); k++; }
      if(e.k==='pop'){ this.ring(e.c,e.r+rise,1.9); this.shake=.35; } if(e.k==='root'){ this.ring(e.c,e.r+rise,1); this.shake=.25; }
      if(e.k==='word') this.float('+'+e.pts,e.c,e.r+rise,'#fff',1);
      if(e.k==='roll') moves[e.pip].push({c:e.c}); if(e.k==='home') moves[e.pip].push({home:1});
      if(['crack','thaw','free','reveal','burn'].includes(e.k)&&e.c!==undefined) this.burst(e.c,e.r+rise,e.k==='thaw'?'#d5f1ff':e.k==='free'?'#3f7d3c':'#8d8379',5,.8); if(e.k==='extra') this.float('+1 word',s.w/2-.5,base(s)+5,'#ffe27a',1); }
    s.cols.forEach((c,x)=>c.forEach((t,y)=>{ now.add(t.id); if(!this.vis.has(t.id)) this.vis.set(t.id,{x,y:Math.min(y,y-0),vy:0,s:1,wait:0}); }));
    for(const id of [...this.vis.keys()]) if(!now.has(id)) this.vis.delete(id);
    for(const e of ev) if(e.id&&this.vis.has(e.id)&&['gift','unlock','creep','shift','burn','free','reveal','thaw'].includes(e.k)){ this.vis.get(e.id).pop=1; }
    this.pips.forEach((p,i)=>p.q.push(...moves[i])); this.hold=.1; }
  ring(c,r,size){ const [x,y]=this.center(c,r); this.parts.push({ring:1,x,y,r:this.z*size,life:.4,max:.4}); }
  loop(on){ if(on&&!this.running){ this.running=true; this.last=performance.now(); const f=n=>{ if(!this.running) return; const dt=Math.min(.05,(n-this.last)/1000); this.last=n; this.step(dt); this.draw(); requestAnimationFrame(f); }; requestAnimationFrame(f); } else if(!on) this.running=false; }
  step(dt){ this.time+=dt; const s=this.s; if(!s) return; if(this.hold>0){ this.hold-=dt; } const b=base(s); this.cam+=(b-this.cam)*(this.reduced?1:1-Math.exp(-dt*7)); this.shake=Math.max(0,this.shake-dt);
    if(!(this.hold>0)){ s.cols.forEach((c,x)=>c.forEach((t,y)=>{ const v=this.vis.get(t.id); if(!v) return; v.x=x; if(v.wait>0){ v.wait-=dt; } else if(v.s<1) v.s=Math.min(1,v.s+dt*6); if(v.y>y){ v.vy+=dt*42; v.y-=v.vy*dt; if(v.y<=y||this.reduced){ v.y=y; if(v.vy>7) v.sq=.5; v.vy=0; } } else v.y=y; if(v.sq) v.sq=Math.max(0,v.sq-dt*4); if(v.pop) v.pop=Math.max(0,v.pop-dt*2.5); }));
      this.pips.forEach((p,i)=>{ if(p.gone) return; const m=p.q[0]; const h=s.cols[Math.round(p.x)]?.length??0; const airborne=p.y>h+.01;
        if(p.done) return; p.squash=Math.max(0,p.squash-dt*4);
        if(airborne){ p.vy+=dt*34; p.y-=p.vy*dt; if(p.y<=h){ p.y=h; p.squash=Math.min(1,p.vy/12); if(p.vy>4&&this.onland) this.onland(); p.vy=0; } if(!m||m.home||p.y>s.cols[m.c].length+.6) return; }
        if(m){ if(m.home){ p.vy+=dt*26; p.y-=p.vy*dt; if(p.y<-.55){ p.done=true; p.q.shift(); this.splash(p.x); this.onhome&&this.onhome(i); } }
          else { const d=m.c-p.x, st=Math.sign(d)*dt*(this.reduced?60:6.5); p.tilt=Math.sign(d)*.35; if(Math.abs(st)>=Math.abs(d)){ p.x=m.c; p.q.shift(); p.tilt=0; } else p.x+=st; } }
        else { p.tilt=(p.tilt||0)*.8; if(p.y<h) p.y=h; } }); }
    for(const p of this.parts){ p.life-=dt; if(!p.ring){ p.vy+=dt*620; p.x+=p.vx*dt; p.y+=p.vy*dt; p.a+=dt*5; } } this.parts=this.parts.filter(p=>p.life>0); for(const f of this.floats) f.t+=dt; this.floats=this.floats.filter(f=>f.t<1.1); }
  splash(c){ const [x]=this.center(c,-1), y=this.sy(-1)+this.z*.35; for(let i=0;i<(this.reduced?5:26);i++){ const a=-Math.PI/2+(Math.random()-.5)*1.5,v=160+Math.random()*240; this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:this.z*(.04+Math.random()*.06),life:.9,a:0,c:Math.random()<.5?'#8fe6f5':'#ffffff',round:1}); } }
  sprite(t,sel){ const k=t.t+t.ch+(t.n||'')+(t.alt||'')+(sel?1:0); let c=this.cache.get(k); if(!c){ c=document.createElement('canvas'); c.width=c.height=Math.ceil(this.z*this.d); const g=c.getContext('2d'); g.scale(c.width/this.z,c.width/this.z); drawTile(g,this.z,t,this.R,sel); this.cache.set(k,c); } return c; }
  busy(){ return this.hold>0||this.pips.some(p=>p.q.length); }
  draw(){ const g=this.g,d=this.d,{W,H,z,R,s}=this; if(!s) return; g.setTransform(d,0,0,d,0,0); const jx=this.reduced?0:Math.sin(this.time*70)*this.shake*14; g.translate(jx,0);
    const horizon=this.sy(this.top+s.added)+z*.92, floor=this.sy(-1)+z*.28; // screen y of the grass line and of the spring
    // sky, hills and soil only change when the camera moves, so they are kept as one picture
    const x0=this.x0-5,x1=this.x0+z*s.w+5, key=[horizon.toFixed(1),floor.toFixed(1),x0,x1,z,W,H,d,this.ri].join();
    if(!this.bg){ this.bg=document.createElement('canvas'); this.bg.width=this.cv.width; this.bg.height=this.cv.height; this.bgKey=''; }
    if(this.bgKey!==key){ this.bgKey=key; const q=this.bg.getContext('2d'); q.setTransform(d,0,0,d,0,0); this.scene(q,horizon,floor,x0,x1); }
    g.drawImage(this.bg,0,0,W,H);
    // tiles
    const inPath=new Map(this.path.map(([c,r],i)=>[s.cols[c]?.[r]?.id,i])), lo=Math.floor(this.cam)-2, hi=this.cam+ROWS+1.5;
    g.save(); g.beginPath(); g.rect(x0-8,this.y0-z*.7,x1-x0+16,H+z*2); g.clip();
    s.cols.forEach((col,c)=>col.forEach((t,r)=>{ const v=this.vis.get(t.id); if(!v||v.s<=0||v.y<lo||v.y>hi) return; const sel=inPath.has(t.id); const cx=this.sx(v.x)+z/2, cy=this.sy(v.y)+z/2; let k=v.s; k*=1+(v.pop?Math.sin(v.pop*Math.PI)*.22:0)+(sel?.05:0); const sq=v.sq||0; const im=this.sprite(t,sel); g.globalAlpha=r<base(s)?.32:1; g.drawImage(im,cx-z/2*k*(1+sq*.1),cy-z/2*k*(1-sq*.14)+sq*z*.07,z*k*(1+sq*.1),z*k*(1-sq*.14)); }));
    g.globalAlpha=1; this.trail(g,this.path,R.acc,.9);
    if(this.hint){ this.hintT=(this.hintT||0)+.016; const n=this.hint.length, q=(this.hintT*2.4)%(n+1.2); g.lineWidth=z*.07; g.strokeStyle='#fff'; for(const [c,r] of this.hint){ rr(g,this.sx(c)+z*.05,this.sy(r)+z*.05,z*.9,z*.9,z*.2); g.stroke(); } const i=Math.min(n-1,Math.floor(q)), f=Math.min(1,q-i), a=this.hint[i], b=this.hint[Math.min(n-1,i+1)]; const [ax,ay]=this.center(...a),[bx,by]=this.center(...b); const X=ax+(bx-ax)*f,Y=ay+(by-ay)*f; this.trail(g,this.hint.slice(0,i+1),'#ffffff',.55); hand(g,X,Y,z); }
    g.restore();
    this.water(g,floor);
    this.pips.forEach((p,i)=>{ if(p.done&&!this.won) return; const x=this.sx(p.x)+z/2; if(p.done){ const by=floor+z*.2+Math.sin(this.time*2+i)*z*.05; drawPip(g,x,by,z*1.05,{t:this.time,happy:1,coat:this.coat}); return; } const low=s.left<=2&&s.left<900; drawPip(g,x,this.sy(p.y)+z*.985,z*.98,{t:this.time+i*1.3,squash:p.squash,tilt:p.tilt,look:this.look,happy:this.cheer>this.time,worry:low,coat:(this.coat+i*(this.coat===0?1:0))%COATS.length,still:this.reduced}); });
    for(const p of this.parts){ if(p.ring){ g.globalAlpha=p.life/p.max; g.strokeStyle='#fff'; g.lineWidth=z*.14*p.life/p.max; g.beginPath(); g.arc(p.x,p.y,p.r*(1-p.life/p.max*.7),0,TAU); g.stroke(); } else { g.globalAlpha=Math.min(1,p.life*3); g.fillStyle=p.c; if(p.round){ g.beginPath(); g.arc(p.x,p.y,p.r,0,TAU); g.fill(); } else { g.save(); g.translate(p.x,p.y); g.rotate(p.a); g.fillRect(-p.r,-p.r,p.r*2,p.r*1.6); g.restore(); } } }
    for(const f of this.floats){ g.globalAlpha=Math.min(1,(1.1-f.t)*3); const px=z*(f.big?.5:.36)*(f.t<.12?.6+f.t*3.4:1); g.lineJoin='round'; g.lineWidth=px*.24; g.strokeStyle='rgba(30,12,4,.85)'; g.font=`800 ${px}px ${FONT}`; g.textAlign='center'; const y=f.y-z*.2-f.t*z*.9; g.strokeText(f.txt,f.x,y); g.fillStyle=f.color; g.fillText(f.txt,f.x,y); } g.globalAlpha=1; }
  scene(g,horizon,floor,x0,x1){ const {W,H,z,R,s}=this;
    const sky=g.createLinearGradient(0,horizon-H*.7,0,horizon+z*7); sky.addColorStop(0,mix(R.sky,'#ffffff',.35)); sky.addColorStop(.5,R.sky); sky.addColorStop(1,mix(R.s2,R.sky,.22)); g.fillStyle=sky; g.fillRect(-20,0,W+40,H);
    if(horizon>0){ g.fillStyle=mix(R.sky,R.s1,.22); for(let k=0;k<2;k++){ g.beginPath(); g.moveTo(-20,horizon+z); for(let x=-20;x<=W+20;x+=24) g.lineTo(x,horizon-z*(.7+k*-.35)-Math.sin(x*.006*(k+1)+this.ri+k*2)*z*.5); g.lineTo(W+20,horizon+z); g.fill(); g.fillStyle=mix(R.sky,R.s1,.4); } }
    // shaft behind the tiles
    g.fillStyle=mix(R.s2,'#000000',.32); g.globalAlpha=.62; g.fillRect(x0,Math.max(0,horizon),x1-x0,Math.max(0,floor-horizon)); g.globalAlpha=1;
    this.walls(g,-20,x0,horizon); this.walls(g,x1,W+20,horizon); }
  trail(g,path,color,al){ if(path.length<2) return; g.globalAlpha=al; g.strokeStyle=color; g.lineWidth=this.z*.1; g.lineCap='round'; g.lineJoin='round'; // short links between tiles so letters stay readable
    for(let i=1;i<path.length;i++){ const [ax,ay]=this.center(...path[i-1]),[bx,by]=this.center(...path[i]); const m=.36; g.beginPath(); g.moveTo(ax+(bx-ax)*m,ay+(by-ay)*m); g.lineTo(bx-(bx-ax)*m,by-(by-ay)*m); g.stroke(); } g.globalAlpha=1; }
  walls(g,a,b,horizon){ if(b<=a) return; const {R,z,H}=this; const y0=Math.max(-30,horizon); g.save(); g.beginPath(); g.rect(a,-40,b-a,H+80); g.clip(); const gr=g.createLinearGradient(0,horizon,0,horizon+z*16); gr.addColorStop(0,R.s1); gr.addColorStop(1,R.s2); g.fillStyle=gr; g.fillRect(a,y0,b-a,H-y0+40);
    const off=horizon; // strata bands, stones and roots move with the camera
    for(let k=0;k<26;k++){ const y=off+k*z*1.7+z*.9; if(y<-z*2||y>H+z) continue; g.fillStyle=k%2?mix(R.s1,'#ffffff',.1):mix(R.s2,'#000000',.12); g.globalAlpha=.45; g.beginPath(); g.moveTo(a,y); for(let x=a;x<=b+16;x+=16) g.lineTo(x,y+Math.sin(x*.012+k*2.1)*z*.22); for(let x=b+16;x>=a;x-=16) g.lineTo(x,y+z*(.32+.2*seeded(k))+Math.sin(x*.015+k*1.3)*z*.2); g.fill(); g.globalAlpha=1;
      for(let j=0;j<Math.ceil((b-a)/120)+1;j++){ const v=seeded(k*17+j*5+a*.01), x=a+((j+v)*120), yy=y+z*(seeded(k+j*9)-.2), r=z*(.09+.16*seeded(k*3+j)); g.fillStyle=mix(R.s1,j%3?'#ffffff':R.sky,.22); g.beginPath(); g.ellipse(x,yy,r*1.35,r,v*3,0,TAU); g.fill(); g.fillStyle='rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(x-r*.3,yy-r*.3,r*.5,r*.25,v*3,0,TAU); g.fill(); } }
    if(horizon>-z){ const leaf=mix(R.sky,'#3f8f2f',.72); g.fillStyle=leaf; g.fillRect(a,horizon-z*.06,b-a,z*.2); for(let x=a;x<b;x+=z*.17){ const h=z*(.12+.22*seeded(x|0)); const w=Math.sin(x*.03)*z*.04; g.beginPath(); g.moveTo(x,horizon); g.lineTo(x+z*.05+w,horizon-h); g.lineTo(x+z*.12,horizon); g.fill(); } }
    g.restore(); }
  water(g,y){ const {W,H,z}=this; if(y>H+z) return; const t=this.reduced?0:this.time; for(const [k,c] of [[0,'rgba(120,225,245,.75)'],[1,'rgba(40,160,205,.88)'],[2,'#12739f']]){ g.fillStyle=c; g.beginPath(); g.moveTo(-20,H+20); for(let x=-20;x<=W+30;x+=14) g.lineTo(x,y+k*z*.17+Math.sin(x*.02+t*(1.4+k*.5)+k*2)*z*.055); g.lineTo(W+30,H+20); g.fill(); } g.fillStyle='rgba(255,255,255,.5)'; for(let k=0;k<Math.ceil(W/90);k++){ const u=(t*.25+seeded(k))%1; g.globalAlpha=1-u; g.beginPath(); g.arc(seeded(k*3)*W,y+z*1.6-u*z*1.4,z*.035,0,TAU); g.fill(); } g.globalAlpha=1; }
}
function hand(g,x,y,z){ g.save(); g.translate(x,y); g.fillStyle='#fff'; g.strokeStyle='#2a1405'; g.lineWidth=z*.045; g.lineJoin='round'; rr(g,-z*.08,-z*.04,z*.17,z*.5,z*.085); g.fill(); g.stroke(); rr(g,-z*.2,z*.28,z*.45,z*.38,z*.14); g.fill(); g.stroke(); g.fillRect(-z*.055,z*.2,z*.12,z*.2); g.restore(); }

// Title scene: sky, hills, and the game's name as tiles sunk in the soil.
export function drawHome(g,W,H,t,o){ const R=REGIONS[0]; const wide=W>H*1.05; const sky=g.createLinearGradient(0,0,0,H*.45); sky.addColorStop(0,'#58b7dd'); sky.addColorStop(1,'#d9f3ee'); g.fillStyle=sky; g.fillRect(0,0,W,H);
  const area=wide?W*.56:W, z=Math.min(area*.86/4.3,H*(wide?.23:.135),150), gy=wide?H*.4:Math.max(H*.235,z*1.75), cx=wide?area/2+W*.01:W/2;
  g.fillStyle='#fff3a8'; g.beginPath(); g.arc(cx+z*2.1,gy-z*1.25,z*.42,0,TAU); g.fill(); g.fillStyle='rgba(255,255,255,.85)'; for(const [x,y,k] of [[.12,.35,.9],[.62,.16,.7],[.88,.5,1.1]]){ const X=((x*W+t*5)%(W+200))-100,Y=gy*y; for(const [a,b,r] of [[0,0,.3],[.3,-.1,.36],[.62,0,.28],[.3,.08,.3]]){ g.beginPath(); g.ellipse(X+a*z*k,Y+b*z*k,r*z*k,r*z*k*.72,0,0,TAU); g.fill(); } }
  for(const [c,a,f,p] of [['#8fce9b',.62,.0052,1],['#5db36a',.3,.0078,3]]){ g.fillStyle=c; g.beginPath(); g.moveTo(0,H); for(let x=0;x<=W+20;x+=20) g.lineTo(x,gy-z*a-Math.sin(x*f+p)*z*.3); g.lineTo(W+20,H); g.fill(); }
  let y=gy; const bands=[0,3,8,6,4,15,10,14,19]; const bh=(H-gy)/6.2; bands.forEach((b,i)=>{ const q=REGIONS[b]; g.fillStyle=q.s1; g.beginPath(); g.moveTo(0,H); const yy=y+(i?0:0); for(let x=0;x<=W+20;x+=16) g.lineTo(x,yy+(i?Math.sin(x*.009+i*1.9)*bh*.13:0)); g.lineTo(W+20,H); g.fill(); for(let j=0;j<W/70;j++){ const v=seeded(i*13+j*7),r=z*(.05+.09*seeded(i+j*3)); g.fillStyle=mix(q.s1,q.sky,.35); g.beginPath(); g.ellipse((j+v)*70,yy+bh*(.3+.5*seeded(j+i*31)),r*1.4,r,v*3,0,TAU); g.fill(); } y+=i?bh*.72:bh*1.9; });
  g.fillStyle='#4a9c3c'; g.fillRect(0,gy-z*.05,W,z*.13); for(let x=0;x<W;x+=z*.12){ const h=z*(.1+.2*seeded(x|0)); g.beginPath(); g.moveTo(x,gy); g.lineTo(x+z*.05+Math.sin(t*1.5+x*.02)*z*.03,gy-h); g.lineTo(x+z*.1,gy); g.fill(); }
  const word=['ROOT','WORD']; word.forEach((w,row)=>[...w].forEach((ch,i)=>{ const X=cx+(i-2)*z*1.06+(row?z*.0:0), Y=gy+z*(.12+row*1.06); const bob=o.still?0:Math.sin(t*1.3+i*.8+row*1.7)*.018; g.save(); g.translate(X+z/2,Y+z/2); g.rotate(bob+(row?-.02:.02)*(i%2?1:-1)); g.translate(-z/2,-z/2); drawTile(g,z,{t:'',ch:ch.toLowerCase()},{...R,tile:row?'#ffd35c':'#fff1cc'},0); g.restore(); }));
  const px=cx+z*(-1.55), hop=o.still?0:Math.max(0,Math.sin(t*2.2))*.0; drawPip(g,px,gy+z*.12-hop*z,z*1.35,{t,coat:o.coat,look:o.look,happy:o.happy,still:o.still});
  return {bottom:gy+z*2.35,z,cx,wide}; }
