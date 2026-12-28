// All sound is synthesised here: no audio files. Bouncy, percussive, major-key; the music is generated, not a tune.
let ctx,master,mus,sfxG,timer,step=0,next=0,on={sfx:true,music:true}; let song={root:60,bpm:104,seed:1};
const MAJ=[0,2,4,5,7,9,11], PENT=[0,2,4,7,9,12,14,16,19,21,24,26,28], hz=m=>440*2**((m-69)/12), rand=(a,b)=>a+Math.random()*(b-a);
export function setup(c){ ctx=c; master=c.createGain(); master.gain.value=1.4; const k=c.createDynamicsCompressor(); k.threshold.value=-14; k.ratio.value=5; master.connect(k); k.connect(c.destination); sfxG=c.createGain(); sfxG.connect(master); mus=c.createGain(); mus.gain.value=.36; mus.connect(master); }
export function unlock(){ if(!ctx){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; try{ setup(new A); }catch{ return; } } if(ctx.state!=='running') ctx.resume().catch(()=>{}); if(!timer) timer=setInterval(tick,100); }
export function configure(s){ on={...on,...s}; }
export function region(r){ song={root:[60,62,57,65,64,59,58,60,63,67][r%10],bpm:98+(r*7%6)*4,seed:r+1}; }
export function hush(h){ if(!ctx) return; if(h) ctx.suspend().catch(()=>{}); else ctx.resume().catch(()=>{}); }
/* instruments */
function tone(f,t,d,g,{type='sine',to,bend=d,out=sfxG,att=.004,vib}={}){ const o=ctx.createOscillator(),a=ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+bend); if(vib){ const l=ctx.createOscillator(),q=ctx.createGain(); l.frequency.value=vib; q.gain.value=f*.035; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(t+d*1.8+.05); } a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+att); a.gain.setTargetAtTime(0,t+att,d/3.2); o.connect(a); a.connect(out); o.start(t); o.stop(t+d*1.8+.05); }
function hiss(t,d,g,f,{q=.8,to,type='bandpass',out=sfxG}={}){ const n=Math.max(1,Math.floor(ctx.sampleRate*d)),b=ctx.createBuffer(1,n,ctx.sampleRate),x=b.getChannelData(0); for(let i=0;i<n;i++) x[i]=(Math.random()*2-1)*(1-i/n)**1.6; const s=ctx.createBufferSource(),l=ctx.createBiquadFilter(),a=ctx.createGain(); s.buffer=b; l.type=type; l.Q.value=q; l.frequency.setValueAtTime(f,t); if(to) l.frequency.exponentialRampToValueAtTime(to,t+d); a.gain.value=g; s.connect(l); l.connect(a); a.connect(out); s.start(t); }
const marimba=(m,t,g=.3,out=sfxG,d=.32)=>{ tone(hz(m),t,d,g,{out}); tone(hz(m)*3.93,t,.06,g*.35,{out}); }; // wooden bar
const bubble=(m,t,g=.26)=>tone(hz(m)*.72,t,.1,g,{to:hz(m)*1.35,bend:.07}); // blip that curls upward
const boing=(t,f=170,g=.3)=>{ tone(f,t,.34,g,{to:f*1.9,bend:.3,type:'triangle',vib:24}); }; // rubber spring
const pluck=(m,t,g,out=sfxG)=>{ tone(hz(m),t,.22,g,{type:'triangle',out}); tone(hz(m)*2,t,.09,g*.35,{type:'square',out}); };
const crunch=(t,g=.4)=>{ hiss(t,.07,g,rand(1500,2600),{q:1.4}); tone(rand(190,260),t,.07,g*.6,{to:80}); };
const horn=(m,t,d,g=.1,to)=>{ for(const k of [1,1.006]) tone(hz(m)*k,t,d,g,{type:'sawtooth',att:.02,to:to&&hz(to)*k}); };
/* music: light swing with a walking bass, off-beat plucks and a marimba that improvises on the chord */
function tick(){ if(!ctx||ctx.state!=='running'||!on.music) return; const now=ctx.currentTime; if(next<now) next=now+.06; while(next<now+.3) beat(); }
export function beat(){ const {root,bpm,seed}=song, e=30/bpm, i=step%64, bar=i>>3, k=i%8, t=next, chord=[0,5,3,4,0,5,1,4][bar], tone3=n=>{ const d=chord+n; return root+MAJ[d%7]+12*Math.floor(d/7); }; const r=n=>{ const x=Math.sin((n+seed*17.3)*78.233)*43758.5; return x-Math.floor(x); };
  if(k===0||k===4) tone(hz(tone3(k?4:0)-24),t,.3,.34,{type:'triangle',out:mus}); if(k===7&&r(bar)>.5) tone(hz(tone3(2)-24),t,.16,.24,{type:'triangle',out:mus});
  if(k===2||k===6) for(const n of [0,2,4]) pluck(tone3(n),t+n*.006,.07,mus); hiss(t,.04,k%2?.09:.04,7000,{type:'highpass',out:mus}); if(k===4) hiss(t,.08,.12,1900,{out:mus});
  const phrase=(step>>6)%2?i:i%32; if(r(phrase)>(k%2?.68:.42)&&!(bar%4===3&&k>4)) marimba(tone3([0,2,4,7,9][Math.floor(r(phrase+90)*5)])+12,t,.17,mus,.28);
  next+=e*(step%2?.84:1.16); step++; }
const go=f=>(...a)=>{ if(ctx&&(ctx.state==='running'||ctx.offline)&&on.sfx) f(ctx.currentTime,...a); };
export const sfx={
  tap:go(t=>{ bubble(76,t,.42); }),
  pick:go((t,i=0)=>{ const m=67+PENT[Math.min(i,12)]; marimba(m,t,.42); bubble(m+12,t+.012,.16); }), // climbs with every letter
  back:go(t=>tone(620,t,.1,.4,{to:330})),
  bad:go(t=>{ tone(210,t,.16,.2,{type:'triangle',to:165}); tone(165,t+.15,.3,.22,{type:'triangle',to:92,vib:13}); }), // uh-oh
  word:go((t,n=3)=>{ for(let i=0;i<Math.min(n,9);i++){ crunch(t+i*.038,.3); bubble(72+PENT[Math.min(i,12)],t+i*.038,.16); } const u=t+n*.038+.03; [0,4,7].slice(0,n>3?3:2).forEach((k,i)=>marimba(72+k,u+i*.045,.2)); if(n>=5){ tone(700,u+.1,.3,.13,{to:2100,bend:.24}); [12,16,19,24].forEach((k,i)=>marimba(72+k,u+.16+i*.06,.17)); } if(n>=7) [0,4,7,12].forEach(k=>horn(60+k,u+.45,.5,.05)); }),
  land:go((t,v=5)=>boing(t,150+Math.min(v,14)*9,Math.min(.6,.2+v*.035))),
  roll:go((t,n=1)=>{ for(let i=0;i<Math.min(5,2+n);i++) tone(330+i*34,t+i*.07,.06,.26,{type:'triangle',to:240+i*34}); }),
  pop:go(t=>{ tone(320,t,.3,.5,{to:46,bend:.2}); hiss(t,.28,.5,1400,{to:260}); for(let i=0;i<5;i++) bubble(rand(70,88),t+.08+i*.045,.12); }),
  crack:go(t=>{ crunch(t,.4); crunch(t+.05,.28); marimba(55,t,.12); }),
  ice:go(t=>[96,91,98].forEach((m,i)=>marimba(m,t+i*.05,.11))),
  unlock:go(t=>{ hiss(t,.03,.4,3200,{q:4}); hiss(t+.09,.04,.5,2300,{q:4}); marimba(84,t+.12,.16); marimba(91,t+.19,.16); }),
  splash:go(t=>{ tone(900,t,.13,.3,{to:210}); hiss(t+.06,.5,.42,2600,{to:700}); for(let i=0;i<7;i++) bubble(rand(66,86),t+.18+i*rand(.05,.075),.15); }), // plop
  gift:go(t=>[76,81,84,88].forEach((m,i)=>marimba(m,t+.12+i*.055,.17))),
  root:go(t=>{ [67,72,76,79,84].forEach((m,i)=>{ pluck(m,t+i*.07,.16); marimba(m+12,t+i*.07,.13); }); horn(72,t+.38,.42,.05); horn(76,t+.38,.42,.05); horn(79,t+.38,.42,.05); hiss(t+.38,.35,.13,7500,{type:'highpass'}); }),
  wind:go(t=>{ hiss(t,.7,.4,500,{to:2600,q:1.2}); for(let i=0;i<9;i++) marimba(72+PENT[(i*5)%11],t+.08+i*.055,.1); }),
  rain:go(t=>{ for(let i=0;i<12;i++) bubble(rand(74,96),t+i*.05+rand(0,.03),.13); }),
  win:go(t=>{ const b=.115; [[67,0],[67,1],[72,2],[76,3],[79,4],[76,5.5],[79,6.5]].forEach(([m,k])=>{ pluck(m,t+k*b,.18); horn(m,t+k*b,.16,.06); }); [72,76,79,84].forEach(m=>horn(m,t+8*b,.75,.05)); [84,88,91,96].forEach((m,i)=>marimba(m,t+8*b+i*.05,.16)); hiss(t+8*b,.7,.2,7000,{type:'highpass'}); [0,2,4,8].forEach(k=>tone(110,t+k*b,.14,.34,{to:55})); }),
  lose:go(t=>[[64,60],[62,58],[60,56]].forEach(([a,b],i)=>horn(a,t+i*.27,.25,.14)||(i===2&&horn(59,t+.8,.8,.1,49)))), // sad little trombone
  star:go((t,i=0)=>{ marimba(84+[0,4,7][i],t,.42); tone(1500+i*300,t,.18,.07,{to:2800+i*400}); boing(t,260+i*70,.1); })
};
