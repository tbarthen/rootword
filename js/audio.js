// All sound is synthesised here: no audio files. Soft, round sounds: water drops, wooden bars, little bells,
// crumbly earth and a small humming worm. While you dig, a slow quiet accompaniment; none on the title screen.
let ctx,master,mus,sfxG,timer,step=0,next=0,on={sfx:true,music:true}; let song=null;
const MAJ=[0,2,4,5,7,9,11], PENT=[0,2,4,7,9,12,14,16,19,21,24,26,28], hz=m=>440*2**((m-69)/12), rand=(a,b)=>a+Math.random()*(b-a);
export function setup(c){ ctx=c; master=c.createGain(); master.gain.value=1.25; const k=c.createDynamicsCompressor(); k.threshold.value=-14; k.ratio.value=5; master.connect(k); k.connect(c.destination); sfxG=c.createGain(); sfxG.gain.value=1.3; sfxG.connect(master); mus=c.createGain(); mus.gain.value=.5; mus.connect(master);
  // a small warm room, so nothing sounds bare
  const n=Math.floor(c.sampleRate*1.1),b=c.createBuffer(2,n,c.sampleRate); for(let h=0;h<2;h++){ const x=b.getChannelData(h); let l=0; for(let i=0;i<n;i++){ l+=((Math.random()*2-1)-l)*.32; x[i]=l*(1-i/n)**3.2; } } const v=c.createConvolver(),w=c.createGain(); v.buffer=b; w.gain.value=.34; sfxG.connect(v); mus.connect(v); v.connect(w); w.connect(master); }
export function unlock(){ if(!ctx){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; try{ setup(new A); configure({}); }catch{ return; } } if(ctx.state!=='running') ctx.resume().catch(()=>{}); if(!timer) timer=setInterval(tick,100); }
export function configure(s){ on={...on,...s}; if(ctx&&!ctx.offline) master.gain.setTargetAtTime(on.sfx||on.music?1.25:0,ctx.currentTime,.03); } // silence cuts off whatever is still ringing
// r: the place being dug, or null for silence (menus)
export function region(r){ const was=song?.r; if(r==null){ song=null; if(ctx) mus.gain.setTargetAtTime(0,ctx.currentTime,.15); return; } song={r,root:[60,57,62,64,59,65,62,58,57,55,60,64][r%12],e:.42+(r*5%4)*.02,min:[8,9,10].includes(r%12)}; if(r!==was){ step=0; next=0; } if(ctx) mus.gain.setTargetAtTime(.5,ctx.currentTime,.4); }
export function hush(h){ if(!ctx) return; if(h) ctx.suspend().catch(()=>{}); else ctx.resume().catch(()=>{}); }
/* instruments */
function tone(f,t,d,g,{type='sine',to,bend=d,out=sfxG,att=.004,vib,dep=.01}={}){ const o=ctx.createOscillator(),a=ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+bend); if(vib){ const l=ctx.createOscillator(),q=ctx.createGain(); l.frequency.value=vib; q.gain.value=f*dep; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(t+d*1.8+.05); } a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+att); a.gain.setTargetAtTime(0,t+att,d/3.2); o.connect(a); a.connect(out); o.start(t); o.stop(t+d*1.8+.05); }
function hiss(t,d,g,f,{q=.8,to,type='bandpass',out=sfxG,att=.002}={}){ const n=Math.max(1,Math.floor(ctx.sampleRate*d)),b=ctx.createBuffer(1,n,ctx.sampleRate),x=b.getChannelData(0); for(let i=0;i<n;i++) x[i]=(Math.random()*2-1)*Math.min(1,i/(att*ctx.sampleRate))*(1-i/n)**1.8; const s=ctx.createBufferSource(),l=ctx.createBiquadFilter(),a=ctx.createGain(); s.buffer=b; l.type=type; l.Q.value=q; l.frequency.setValueAtTime(f,t); if(to) l.frequency.exponentialRampToValueAtTime(to,t+d); a.gain.value=g; s.connect(l); l.connect(a); a.connect(out); s.start(t); }
const wood=(m,t,g=.3,out=sfxG,d=.34)=>{ tone(hz(m),t,d,g,{out}); tone(hz(m)*3.98,t,.05,g*.22,{out}); }; // a wooden bar, soft mallet
const bell=(m,t,g=.14,out=sfxG,d=.9)=>{ tone(hz(m),t,d,g,{out}); tone(hz(m)*2.76,t,d*.3,g*.22,{out}); tone(hz(m)*2,t,d*.6,g*.18,{out}); }; // a music-box tine
const drop=(m,t,g=.4)=>tone(hz(m)*.62,t,.11,g,{to:hz(m),bend:.045,att:.003}); // a drop of water
const earth=(t,g=.3)=>{ for(let i=0;i<4;i++) hiss(t+i*.022+rand(0,.012),.05,g*rand(.5,1),rand(500,1300),{q:1.1}); tone(rand(110,140),t,.09,g*.8,{to:62}); }; // soil giving way
// the worm's voice: a small round "oo" or "ee" that slides from one pitch to another
const voice=(t,a,b,d,g,ee=0)=>{ const o=ctx.createOscillator(),w=ctx.createOscillator(),wg=ctx.createGain(),out=ctx.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(hz(a),t); o.frequency.exponentialRampToValueAtTime(hz(b),t+d*.6); w.frequency.value=7; wg.gain.value=hz(b)*.018; w.connect(wg); wg.connect(o.frequency); out.gain.setValueAtTime(0,t); out.gain.linearRampToValueAtTime(g,t+.03); out.gain.setValueAtTime(g,t+d*.65); out.gain.linearRampToValueAtTime(0,t+d);
  for(const [f0,f1,q,k] of ee?[[420,360,5,1],[2100,2500,8,.42]]:[[330,430,5,1.1],[820,1050,6,.5]]){ const f=ctx.createBiquadFilter(),v=ctx.createGain(); f.type='bandpass'; f.Q.value=q; f.frequency.setValueAtTime(f0,t); f.frequency.linearRampToValueAtTime(f1,t+d); v.gain.value=k*2.2; o.connect(f); f.connect(v); v.connect(out); } out.connect(sfxG); for(const x of [o,w]){ x.start(t); x.stop(t+d+.05); } tone(hz(a),t,d*.8,g*.35,{to:hz(b),bend:d*.6,att:.03}); };
const hum=(t,notes,g=.16)=>notes.forEach(([m,u,d])=>{ tone(hz(m)*.95,t+u,d,g,{to:hz(m),bend:.05,att:.025,vib:6,dep:.008}); tone(hz(m)*2,t+u,d*.8,g*.16,{att:.03}); }); // the worm, humming
/* music: slow broken chords on wood and a few bell notes, with long rests; the notes are chosen as it goes */
const CHORDS=[[0,4,2,5],[0,2,3,4],[0,5,3,4],[0,3,1,4]], MIN=[0,2,3,5,7,8,10];
function tick(){ if(!song||!ctx||ctx.state!=='running'||!on.music) return; const now=ctx.currentTime; if(next<now) next=now+.1; while(next<now+.35) beat(); }
export function beat(){ const {r,root,e,min}=song, i=step%128, k=i%8, bar=i>>3, t=next, S=min?MIN:MAJ, n=q=>root+S[((q%7)+7)%7]+12*Math.floor(q/7), c=CHORDS[r%4][bar%4], x=Math.abs(Math.sin((step>>3)*7.3+r*3.1+k*1.7)*997)%1;
  if(k===0){ tone(hz(n(c)-12),t,2.4,.20,{out:mus,att:.09}); tone(hz(n(c+4)-12),t,2.2,.09,{out:mus,att:.2}); }
  const a=[0,null,2,null,4,null,2,null][k]; if(a!==null) wood(n(c+a),t+rand(0,.012),.10-.012*k/2,mus,.55);
  if(bar%4!==3&&(k===2||k===4||k===7)&&x>.5) bell(n(c+[4,7,9,2][Math.floor(x*40)%4])+12,t,.045,mus,1.6);
  next+=e*(k%2?.96:1.04); step++; }
const go=f=>(...a)=>{ if(ctx&&(ctx.state==='running'||ctx.offline)&&on.sfx) f(ctx.currentTime,...a); };
let last=-1, cheer=0;
export const sfx={
  tap:go(t=>{ drop(72,t,.62); hiss(t,.014,.12,1800,{q:1}); }),
  pick:go((t,i=0)=>{ const m=67+PENT[Math.min(i,12)]; drop(m,t,.5); wood(m,t+.012,.24); }), // a drop that climbs with every letter
  back:go(t=>{ tone(520,t,.11,.6,{to:260,bend:.09}); }),
  bad:go(t=>{ wood(55,t,.3,sfxG,.16); wood(51,t+.12,.3,sfxG,.24); }), // a soft "nuh-uh"
  ready:go(t=>{ bell(84,t+.02,.09,sfxG,.4); bell(88,t+.08,.09,sfxG,.5); }), // the bar has gone green
  word:go((t,n=3)=>{ for(let i=0;i<Math.min(n,6);i++) earth(t+i*.055,.24); const c=[72,76,79,84,88,91]; for(let i=0;i<Math.min(6,n-1);i++) bell(c[i],t+.05+i*.06,.15); const u=t+.16+n*.05; if(n===4) hum(u,[[76,0,.1],[79,.11,.2]]); if(n===5) hum(u,[[72,0,.1],[76,.1,.1],[84,.2,.3]],.18); if(n>=6){ hum(u,[[72,0,.09],[76,.09,.09],[79,.18,.09],[84,.27,.4]],.2); [96,100,103,108].forEach((m,i)=>bell(m,u+.3+i*.05,.05)); } if(n>=7) [60,64,67,72].forEach(m=>tone(hz(m),u+.27,.9,.09,{type:'triangle',att:.03})); }),
  slide:go((t,big=1)=>{ const d=Math.min(.5,.14+big*.05); hiss(t+.1,d+.1,.2,700,{to:320,q:.9,att:.05}); tone(620,t+.12,d,.12,{to:Math.max(210,560-big*60),bend:d,att:.04}); }), // slithering down the tunnel
  land:go((t,v=5)=>{ if(t-last<.08) return; last=t; const g=Math.min(.8,.34+v*.03); tone(180,t,.13,g,{to:82,bend:.08}); hiss(t,.06,g*.35,600); if(v>13) hum(t+.14,[[79,0,.07],[76,.09,.1]],.12); }),
  // lower at last: the deeper the drop, the bigger the cheer
  happy:go((t,n=1)=>{ t+=.05; if(n<1) return voice(t,64,69,.17,.3); const k=cheer++%3, up=Math.min(5,n-1);
    if(n>=4||k===0){ voice(t,64+up,71+up,.2,.5); voice(t+.22,69+up,78+up,.36+Math.min(.25,n*.03),.55); } // woo-hoo!
    else if(k===1) voice(t,67+up,81+up,.42,.5,1); // whee!
    else { voice(t,72+up,74+up,.13,.42,1); voice(t+.15,76+up,83+up,.32,.5,1); } // yip-pee!
    for(let i=0;i<Math.min(6,n+1);i++) bell([84,88,91,96,100,103][i],t+.26+i*.06,.07); }),
  thud:go((t,n=1)=>{ for(let i=0;i<Math.min(4,n);i++){ const u=t+i*.045+rand(0,.012),m=[50,55,48,53][i]; wood(m,u,.62,sfxG,.14); hiss(u,.04,.3,700); } }), // loose tiles landing on the ones below
  knock:go(t=>{ for(let i=0;i<3;i++){ tone(210,t+i*.3,.07,.34,{to:150,bend:.04}); hiss(t+i*.3,.02,.16,900); } }), // tap tap tap: let me through
  pop:go(t=>{ tone(210,t,.4,.7,{to:42,bend:.25}); hiss(t,.45,.5,900,{to:180}); for(let i=0;i<6;i++) earth(t+.12+i*.06,.14); }),
  crack:go(t=>{ earth(t,.5); wood(48,t,.4,sfxG,.12); earth(t+.07,.35); }),
  ice:go(t=>[96,91,98,103].forEach((m,i)=>bell(m,t+i*.05,.08,sfxG,.6))),
  unlock:go(t=>{ wood(84,t,.2,sfxG,.06); wood(79,t+.08,.24,sfxG,.08); bell(91,t+.16,.12); }),
  coin:go((t,i=0)=>{ bell(88,t+i*.08,.14,sfxG,.22); bell(95,t+i*.08+.06,.15,sfxG,.6); }),
  chest:go(t=>{ tone(120,t,.25,.2,{to:170,att:.05}); [84,88,91,96,100,103].forEach((m,i)=>bell(m,t+.18+i*.06,.10)); hum(t+.5,[[76,0,.1],[79,.11,.1],[84,.22,.35]],.18); }),
  gift:go(t=>[76,81,84,88].forEach((m,i)=>bell(m,t+.1+i*.07,.12))),
  root:go(t=>{ [67,72,76,79,84].forEach((m,i)=>{ wood(m,t+i*.075,.2); bell(m+12,t+i*.075,.08); }); [72,76,79].forEach(m=>tone(hz(m),t+.4,.9,.08,{type:'triangle',att:.03})); hum(t+.46,[[79,0,.12],[84,.13,.4]],.18); }), // the bonus word
  wind:go(t=>{ hiss(t,.8,.34,420,{to:1500,q:.8,att:.25}); [79,84,88].forEach((m,i)=>bell(m,t+.15+i*.12,.06)); }),
  squawk:go((t,n=2)=>{ for(let i=0;i<Math.min(n,2);i++){ hiss(t+i*.24,.12,.8,1050,{q:3.5,to:760,att:.015}); tone(430,t+i*.24,.12,.22,{type:'triangle',to:300,att:.015}); } }), // a distant caw
  // the beak coming down through the ground: 0 a near miss, 1 got it, 2 pulled out like a cork
  peck:go((t,n=0)=>{ if(n<2){ tone(150,t,.22,.75,{to:52,bend:.12}); wood(n?43:47,t,.42,sfxG,.14); hiss(t,.07,.4,1100); for(let i=0;i<3;i++) earth(t+.04+i*.05,.26); if(n) voice(t+.12,76,84,.22,.42); } else { tone(260,t,.12,.5,{to:900,bend:.09}); hiss(t,.03,.3,1500); voice(t+.06,74,88,.55,.45,1); earth(t+.1,.2); } }),
  shoo:go(t=>{ for(let i=0;i<4;i++) hiss(t+i*.1,.1,.26-i*.05,700,{q:.8,to:380,att:.03}); tone(420,t+.1,.4,.16,{to:940,bend:.35,att:.04}); hum(t+.5,[[76,0,.1],[84,.11,.25]],.16); }), // wings flapping off
  tick:go(t=>wood(84,t,.55,sfxG,.08)),
  win:go(t=>{ const b=.13; [[67,0],[72,1],[76,2],[79,3],[84,4.5]].forEach(([m,k])=>{ wood(m,t+k*b,.28); bell(m+12,t+k*b,.10); }); [60,67,72,76].forEach(m=>tone(hz(m),t+4.5*b,1.3,.09,{type:'triangle',att:.03})); [91,96,100,103,108].forEach((m,i)=>bell(m,t+5.5*b+i*.07,.06)); hum(t+6*b,[[79,0,.1],[84,.12,.1],[88,.24,.45]],.18); }),
  lose:go(t=>{ [[67,0],[64,.24],[60,.48]].forEach(([m,u])=>wood(m,t+u,.3,sfxG,.4)); tone(hz(48),t+.48,1,.16,{att:.03}); hum(t+.9,[[69,0,.18],[65,.22,.45]],.15); }), // a small sigh
  star:go((t,i=0)=>{ bell(84+[0,4,7][i],t,.22); wood(72+[0,4,7][i],t,.22); })
};
