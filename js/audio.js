// All sound is synthesised here: no audio files. Cartoon noises, a squeaky little worm voice, and one original
// tune (whistle, kazoo, marimba, ukulele and tuba) that changes key and speed from place to place.
let ctx,master,mus,sfxG,timer,step=0,next=0,on={sfx:true,music:true}; let song={root:60,bpm:112,seed:1};
const MAJ=[0,2,4,5,7,9,11], PENT=[0,2,4,7,9,12,14,16,19,21,24,26,28], hz=m=>440*2**((m-69)/12), rand=(a,b)=>a+Math.random()*(b-a);
export function setup(c){ ctx=c; master=c.createGain(); master.gain.value=1.4; const k=c.createDynamicsCompressor(); k.threshold.value=-14; k.ratio.value=5; master.connect(k); k.connect(c.destination); sfxG=c.createGain(); sfxG.connect(master); mus=c.createGain(); mus.gain.value=.34; mus.connect(master); }
export function unlock(){ if(!ctx){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; try{ setup(new A); }catch{ return; } } if(ctx.state!=='running') ctx.resume().catch(()=>{}); if(!timer) timer=setInterval(tick,100); }
export function configure(s){ on={...on,...s}; }
export function region(r){ song={root:[60,62,58,57,59,64,65,60,55,61,63,67][r%12],bpm:106+(r*7%6)*5,seed:r+1}; }
export function hush(h){ if(!ctx) return; if(h) ctx.suspend().catch(()=>{}); else ctx.resume().catch(()=>{}); }
/* instruments */
function tone(f,t,d,g,{type='sine',to,bend=d,out=sfxG,att=.004,vib,dep=.035}={}){ const o=ctx.createOscillator(),a=ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+bend); if(vib){ const l=ctx.createOscillator(),q=ctx.createGain(); l.frequency.value=vib; q.gain.value=f*dep; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(t+d*1.8+.05); } a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+att); a.gain.setTargetAtTime(0,t+att,d/3.2); o.connect(a); a.connect(out); o.start(t); o.stop(t+d*1.8+.05); }
function hiss(t,d,g,f,{q=.8,to,type='bandpass',out=sfxG}={}){ const n=Math.max(1,Math.floor(ctx.sampleRate*d)),b=ctx.createBuffer(1,n,ctx.sampleRate),x=b.getChannelData(0); for(let i=0;i<n;i++) x[i]=(Math.random()*2-1)*(1-i/n)**1.6; const s=ctx.createBufferSource(),l=ctx.createBiquadFilter(),a=ctx.createGain(); s.buffer=b; l.type=type; l.Q.value=q; l.frequency.setValueAtTime(f,t); if(to) l.frequency.exponentialRampToValueAtTime(to,t+d); a.gain.value=g; s.connect(l); l.connect(a); a.connect(out); s.start(t); }
const marimba=(m,t,g=.3,out=sfxG,d=.32)=>{ tone(hz(m),t,d,g,{out}); tone(hz(m)*3.93,t,.06,g*.35,{out}); };
const bubble=(m,t,g=.26)=>tone(hz(m)*.72,t,.1,g,{to:hz(m)*1.35,bend:.07});
const mouthPop=(f,t,g=.5)=>{ tone(f*.55,t,.075,g,{to:f*1.6,bend:.05}); hiss(t,.018,g*.5,f*2.2,{q:2}); }; // finger out of the cheek
const boing=(t,f=170,g=.3)=>{ tone(f,t,.42,g,{to:f*1.8,bend:.34,type:'triangle',vib:21,dep:.12}); tone(f*2,t,.2,g*.3,{to:f*3.4,vib:21,dep:.12}); }; // rubber spring
const slide=(t,a,b,d,g=.2)=>{ tone(a,t,d*1.6,g,{to:b,bend:d,vib:7,dep:.02,att:.02}); tone(a*2,t,d*1.4,g*.18,{to:b*2,bend:d,att:.02}); }; // slide whistle
const pluck=(m,t,g,out=sfxG,d=.2)=>{ tone(hz(m),t,d,g,{type:'triangle',out}); tone(hz(m)*2,t,.07,g*.4,{type:'square',out}); };
const whistle=(m,t,d,g,out=sfxG)=>{ tone(hz(m)*.94,t,d*1.5,g,{to:hz(m),bend:.05,att:.03,vib:6,dep:.012,out}); hiss(t,Math.min(.12,d),g*.12,hz(m)*2,{q:5,out}); };
function reed(m,t,d,g,out=sfxG){ const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1250; f.Q.value=1.1; f.connect(out); for(const k of [1,1.008]) tone(hz(m)*.97*k,t,d*1.6,g,{to:hz(m)*k,bend:.06,type:'sawtooth',att:.02,vib:5.5,dep:.02,out:f}); } // kazoo
const tuba=(m,t,d,g,out=sfxG)=>{ tone(hz(m)*.96,t,d,g,{to:hz(m),bend:.04,type:'triangle',att:.015,out}); tone(hz(m)*2,t,d*.6,g*.22,{type:'sawtooth',att:.02,out}); };
const crunch=(t,g=.4)=>{ hiss(t,.06,g,rand(1300,2400),{q:1.6}); tone(rand(190,260),t,.07,g*.6,{to:80}); };
const horn=(m,t,d,g=.1,to)=>{ for(const k of [1,1.006]) tone(hz(m)*k,t,d,g,{type:'sawtooth',att:.02,to:to&&hz(to)*k}); };
// the worm's voice: a buzzy note shaped by two vowel resonances. pitch: [[time,hz],...]  mouth: [[time,vowel],...]
const VOW={a:[1000,1500],e:[620,2300],i:[380,2900],o:[560,1050],u:[400,900],m:[260,700]};
function say(t,d,g,pitch,mouth,wob=0){ const o=ctx.createOscillator(),a=ctx.createGain(); o.type='sawtooth'; pitch.forEach(([u,f],i)=>i?o.frequency.exponentialRampToValueAtTime(f,t+u):o.frequency.setValueAtTime(f,t)); if(wob){ const l=ctx.createOscillator(),q=ctx.createGain(); l.frequency.value=wob; q.gain.value=pitch[0][1]*.06; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(t+d+.1); }
  for(const n of [0,1]){ const b=ctx.createBiquadFilter(),v=ctx.createGain(); b.type='bandpass'; b.Q.value=n?7:4; v.gain.value=n?1.1:1.8; mouth.forEach(([u,w],i)=>i?b.frequency.linearRampToValueAtTime(VOW[w][n],t+u):b.frequency.setValueAtTime(VOW[w][n],t)); o.connect(b); b.connect(v); v.connect(a); }
  a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+.02); a.gain.setValueAtTime(g,t+Math.max(.03,d-.07)); a.gain.linearRampToValueAtTime(0,t+d); a.connect(sfxG); o.start(t); o.stop(t+d+.05); }
const nom=(t,g=.3,p=420)=>say(t,.12,g,[[0,p],[.12,p*.8]],[[0,'m'],[.04,'o'],[.12,'m']]);
const whee=(t,d=.5,g=.3)=>say(t,d,g,[[0,620],[d*.35,1050],[d,560]],[[0,'u'],[d*.25,'i'],[d,'i']],9);
const giggle=(t,g=.26)=>{ for(let i=0;i<5;i++) say(t+i*.095,.07,g*(1-i*.1),[[0,900-i*45],[.07,740-i*45]],[[0,'e'],[.07,'i']]); };
const woohoo=(t,g=.3)=>{ say(t,.2,g,[[0,480],[.2,900]],[[0,'u'],[.2,'u']]); say(t+.24,.4,g,[[0,700],[.12,1150],[.4,620]],[[0,'u'],[.1,'o'],[.4,'u']],7); };
/* music: eight slots a bar; letters are scale steps from the root (a = 1st, e = 5th, h = octave), - holds, . rests */
const A=['e.ceg-e.','f-e.c-..','f.hfj-h.','g-e.d---','e.ceg-e.','f-h.f-e.','d.efd.b.','a---..ab'],Bb=['c.c.cde.','c.c.a---','d.d.def.','d.d.b---','e.e.efg.','h-g.f-e.','d.f.e.d.','g---..ef'];
const TUNE=[...A,...A,...Bb,...A], CH=[...[0,0,3,4,0,5,1,0],...[0,0,3,4,0,5,4,0],...[0,5,1,4,0,3,1,4],...[0,0,3,4,0,5,4,0]];
function tick(){ if(!ctx||ctx.state!=='running'||!on.music) return; const now=ctx.currentTime; if(next<now) next=now+.06; while(next<now+.3) beat(); }
export function beat(){ const {root,bpm,seed}=song, e=30/bpm, i=step%256, bar=i>>3, k=i%8, t=next, lap=Math.floor(step/256)+seed, part=bar>>3, note=n=>root+MAJ[n%7]+12*Math.floor(n/7), ch=n=>note(CH[bar]+n);
  if(k===0||k===4) tuba(ch(k?4:0)-(ch(0)-root>7?36:24),t,.24,.42,mus); if(k===7&&bar%2) tuba(ch(2)-24,t,.12,.26,mus);
  if(k===2||k===6||k===7&&bar%4===1) [0,2,4,7].forEach((n,j)=>pluck(ch(n),t+j*.011,.075,mus,.13)); if(k===4) hiss(t,.05,.16,2100,{out:mus,q:2}); hiss(t,.03,k%2?.1:.05,6500,{type:'highpass',out:mus}); if(k===7&&bar%8===7) mouthPop(700,t,.3);
  const L=TUNE[bar][k]; if(L!=='-'&&L!=='.'){ let n=1; while(TUNE[bar][k+n]==='-') n++; const m=note(L.charCodeAt(0)-97)+12,d=n*e*.9,who=(part+lap)%3; who===0?whistle(m,t,d,.26,mus):who===1?reed(m-12,t,d,.17,mus):marimba(m,t,.36,mus,.3); }
  next+=e*(step%2?.8:1.2); step++; }
const go=f=>(...a)=>{ if(ctx&&(ctx.state==='running'||ctx.offline)&&on.sfx) f(ctx.currentTime,...a); };
let last=-1;
export const sfx={
  tap:go(t=>{ mouthPop(620,t,1.1); }),
  pick:go((t,i=0)=>{ const m=67+PENT[Math.min(i,12)]; mouthPop(hz(m),t,.85); marimba(m,t+.02,.34); }), // a pop that climbs with every letter
  back:go(t=>{ tone(760,t,.1,.95,{to:280,bend:.09}); }),
  bad:go(t=>{ say(t,.15,.4,[[0,520],[.15,490]],[[0,'a'],[.15,'a']]); say(t+.21,.28,.4,[[0,400],[.28,300]],[[0,'o'],[.28,'u']]); }), // "uh-oh"
  ready:go(t=>{ marimba(84,t+.03,.2); marimba(88,t+.09,.2); }), // the bar has gone green
  word:go((t,n=3)=>{ const c=Math.min(n,7); for(let i=0;i<c;i++){ crunch(t+i*.075,.26); nom(t+i*.075,.24,470-i*18); } const u=t+c*.075+.04; if(n===4) say(u,.3,.26,[[0,560],[.12,760],[.3,520]],[[0,'i'],[.08,'a'],[.3,'m']]); if(n>=5){ [0,4,7,12,16].forEach((k,i)=>marimba(72+k,u+i*.045,.2)); woohoo(u+.1,.24); } if(n>=6) slide(u+.1,500,1900,.35,.1); if(n>=7) [0,4,7,12].forEach(k=>horn(60+k,u+.5,.5,.045)); }),
  slide:go((t,big=1)=>{ const d=Math.min(.75,.16+big*.075); slide(t+.18,1500,Math.max(280,1300-big*160),d,.2); if(big>3) whee(t+.2,d+.1,.24); }),
  land:go((t,v=5)=>{ if(t-last<.08) return; last=t; boing(t,130+Math.min(v,17)*7,Math.min(.5,.16+v*.024)); if(v>13) giggle(t+.25,.16); }),
  pop:go(t=>{ tone(340,t,.34,.5,{to:44,bend:.22}); hiss(t,.3,.5,1400,{to:240}); for(let i=0;i<6;i++) mouthPop(rand(400,1300),t+.1+i*.05,.2); }),
  crack:go(t=>{ crunch(t,.7); tone(240,t,.09,.5,{type:'square',to:110}); crunch(t+.06,.45); }),
  ice:go(t=>[96,91,98,103].forEach((m,i)=>marimba(m,t+i*.05,.13))),
  unlock:go(t=>{ hiss(t,.03,.4,3200,{q:4}); hiss(t+.09,.04,.5,2300,{q:4}); boing(t+.12,300,.22); }),
  coin:go((t,i=0)=>{ tone(1318,t+i*.07,.06,.4,{type:'square'}); tone(1760,t+i*.07+.05,.2,.34,{type:'square'}); }),
  chest:go(t=>{ tone(150,t,.4,.2,{type:'sawtooth',to:330,vib:18,dep:.1}); for(let i=0;i<10;i++) tone(rand(1500,3200),t+.3+i*.045,.12,.1,{type:'triangle'}); giggle(t+.35,.3); }),
  gift:go(t=>[76,81,84,88].forEach((m,i)=>marimba(m,t+.12+i*.055,.17))),
  root:go(t=>{ [67,72,76,79,84].forEach((m,i)=>{ pluck(m,t+i*.07,.16); reed(m,t+i*.07,.08,.12); }); [72,76,79].forEach(m=>reed(m,t+.38,.4,.1)); woohoo(t+.4,.28); }),
  wind:go(t=>{ hiss(t,.7,.4,500,{to:2600,q:1.2}); slide(t,400,1500,.3,.12); slide(t+.32,1500,500,.3,.12); }),
  squawk:go((t,n=2)=>{ for(let i=0;i<n;i++) say(t+i*.2,.15,.34,[[0,900],[.04,1500],[.15,800]],[[0,'e'],[.05,'a'],[.15,'e']],34); }), // the bird
  shoo:go(t=>{ hiss(t,.35,.4,3000,{to:5200}); for(let i=0;i<3;i++) say(t+.25+i*.14,.1,.26-i*.06,[[0,1400+i*120],[.1,900+i*120]],[[0,'e'],[.1,'a']],34); slide(t+.3,700,2200,.5,.12); }),
  tick:go(t=>tone(1250,t,.045,.6,{type:'square',to:900})),
  win:go(t=>{ const b=.115; [[67,0],[67,1],[72,2],[76,3],[79,4],[76,5.5],[79,6.5]].forEach(([m,k])=>{ reed(m,t+k*b,.13,.2); pluck(m,t+k*b,.14); }); [72,76,79,84].forEach(m=>reed(m,t+8*b,.7,.09)); [84,88,91,96].forEach((m,i)=>marimba(m,t+8*b+i*.05,.16)); woohoo(t+8.5*b,.3); [0,2,4,8].forEach(k=>tone(110,t+k*b,.14,.34,{to:55})); mouthPop(900,t+8*b+.75,.5); }),
  lose:go(t=>{ [[64,60],[62,58],[60,56]].forEach(([a,b],i)=>reed(a,t+i*.27,.22,.3)); tone(hz(59),t+.8,.9,.13,{type:'sawtooth',to:hz(48),vib:6,dep:.03}); say(t+.95,.6,.3,[[0,620],[.6,330]],[[0,'a'],[.6,'o']],6); }), // kazoo trombone and an "aww"
  star:go((t,i=0)=>{ marimba(84+[0,4,7][i],t,.4); mouthPop(700+i*250,t,.35); boing(t,260+i*80,.13); })
};
