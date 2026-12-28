// 200 garden plants, drawn from a seed. Each has its own name and shape.
import {rng} from './engine.js';
const A=['Moon','Velvet','Thimble','Copper','Whisper','Lantern','Button','Marble','Tinker','Sugar','Raven','Honey','Comet','Paper','Ginger','Silver','Puddle','Bramble','Feather','Ember'];
const B=['bell','crown','daisy','fern','poppy','star','cup','brush','pea','lily'];
export const plantName=i=>`${A[Math.floor(i/10)%20]} ${B[i%10]}`;
export function plant(i,gold){ const f=rng(i*977+13), hue=f.int(360), h2=(hue+40+f.int(120))%360, kind=i%10; const P=gold?'#ffc928':`hsl(${hue} 78% 60%)`, Q=gold?'#fff0a8':`hsl(${h2} 85% 72%)`, G=`hsl(${95+f.int(50)} 48% ${34+f.int(12)}%)`, D=`hsl(${100+f.int(40)} 50% 26%)`;
  const top=22+f.int(14), lean=f.int(13)-6, tx=50+lean; const pet=(n,rx,ry,off,c,cx=tx,cy=top)=>Array.from({length:n},(_,k)=>`<ellipse cx="${cx}" cy="${cy-off}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${k*360/n} ${cx} ${cy})"/>`).join('');
  const leaf=(y,s,l=20)=>`<path d="M50 ${y}q${s*l*.4} ${-l*.75} ${s*l} ${-l*.35}q${-s*l*.35} ${l*.55} ${-s*l} ${l*.35}" fill="${s<0?G:D}"/>`; const stem=`<path d="M50 92Q50 ${60} ${tx} ${top}" stroke="${G}" stroke-width="4" fill="none" stroke-linecap="round"/>`; const n=5+f.int(4); let head='', extra=leaf(80,-1)+leaf(70,1,17);
  if(kind===0) head=[-1,0,1].map(s=>`<path d="M${tx} ${top+4}q${s*14} -8 ${s*18} 6" stroke="${G}" stroke-width="3" fill="none"/><path d="M${tx+s*18-9} ${top+22}q1 -16 9 -16t9 16q-4 -4 -9 0q-5 -4 -9 0" fill="${s?P:Q}"/>`).join('');
  if(kind===1) head=`<path d="M${tx-19} ${top+12}l-3 -24 11 10 8 -15 9 15 11 -10 -3 24z" fill="${P}" stroke="${P}" stroke-width="4" stroke-linejoin="round"/><circle cx="${tx}" cy="${top+4}" r="6" fill="${Q}"/>`;
  if(kind===2) head=pet(n+5,4.6,12,11,P)+`<circle cx="${tx}" cy="${top}" r="8" fill="${Q}"/>`;
  if(kind===3){ extra=''; head=Array.from({length:5},(_,k)=>{ const a=(k-2)*24+lean; return `<g transform="rotate(${a} 50 92)"><path d="M50 92V${top-6}" stroke="${k%2?G:D}" stroke-width="3"/>${Array.from({length:7},(_,j)=>`<ellipse cx="50" cy="${80-j*9}" rx="${12-j*1.3}" ry="3.2" fill="${gold?P:k%2?G:`hsl(${hue} 45% 45%)`}"/>`).join('')}</g>`; }).join(''); }
  if(kind===4) head=pet(5,11,12,9,P)+pet(5,5,6,5,Q)+`<circle cx="${tx}" cy="${top}" r="5" fill="#3a1b2e"/>`;
  if(kind===5) head=pet(5,6.5,17,12,P)+pet(5,3,9,9,Q)+`<circle cx="${tx}" cy="${top}" r="5" fill="${P}"/>`;
  if(kind===6) head=`<path d="M${tx-17} ${top-12}q-3 32 17 32t17 -32q-6 9 -11 1q-6 9 -12 0q-6 8 -11 -1" fill="${P}"/><path d="M${tx-7} ${top+2}q0 12 7 13" stroke="${Q}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if(kind===7) head=Array.from({length:19},(_,k)=>`<path d="M${tx} ${top+12}L${tx+Math.cos(Math.PI+k*Math.PI/18)*26} ${top+8+Math.sin(Math.PI+k*Math.PI/18)*28}" stroke="${k%2?P:Q}" stroke-width="3.4" stroke-linecap="round"/>`).join('')+`<ellipse cx="${tx}" cy="${top+14}" rx="10" ry="8" fill="${D}"/>`;
  if(kind===8) head=[[-14,14],[13,4],[-9,-8],[8,24]].map(([x,y],k)=>`<path d="M${tx} ${top+y+6}q${x*.6} -8 ${x} -2" stroke="${G}" stroke-width="2.5" fill="none"/><circle cx="${tx+x-3}" cy="${top+y}" r="8" fill="${k%2?Q:P}"/><circle cx="${tx+x+4}" cy="${top+y+3}" r="6" fill="${P}"/>`).join('');
  if(kind===9) head=[-52,-27,0,27,52].map((a,k)=>`<path d="M${tx} ${top+18}q-13 -16 0 -36q13 20 0 36" fill="${k%2?Q:P}" transform="rotate(${a} ${tx} ${top+18})"/>`).join('');
  return `<svg viewBox="0 0 100 116" aria-hidden="true">${kind===3?'':stem}${extra}${head}<path d="M30 90h40l-5 23q-1 3 -4 3H39q-3 0-4-3z" fill="${gold?'#c98a12':'#c8623a'}"/><rect x="27" y="86" width="46" height="9" rx="3" fill="${gold?'#e8ab2a':'#e07b4e'}"/></svg>`; }
export const sprout=`<svg viewBox="0 0 100 116" aria-hidden="true"><path d="M30 90h40l-5 23q-1 3 -4 3H39q-3 0-4-3z" fill="#0004"/><rect x="27" y="86" width="46" height="9" rx="3" fill="#0004"/></svg>`;
