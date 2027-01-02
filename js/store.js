// Progress lives in this browser only. A backup code moves it between devices.
import {TOTAL} from './regions.js';
const KEY='rootword.save.v1';
const fresh=()=>({v:1,rules:2,looks:2,stars:'0'.repeat(TOTAL),best:{},coats:[0],coat:0,seen:{},fails:{},tries:{},ach:{},roots:{},st:{words:0,letters:0,longest:'',len5:0,len6:0,len7:0,tiles:0,amber:0,rocks:0,wins:0,plays:0,time:0,pops:0,bestWord:0},set:{sfx:true,music:true,haptics:true,calm:false,relaxed:false}});
export let S=load();
function merge(d){ const f=fresh(); const o={...f,...d}; for(const k of ['st','set','best','seen','fails','tries','ach','roots']) o[k]={...f[k],...(d[k]&&typeof d[k]==='object'?d[k]:{})}; o.stars=String(d.stars||'').replace(/[^0-3]/g,'0').padEnd(TOTAL,'0').slice(0,TOTAL); if(d.looks!==2){ o.looks=2; for(const k of 'aipt') delete o.seen[k]; } if(d.rules!==2){ o.rules=2; o.seen={}; } delete o.cur; delete o.dew; delete o.tools; return o; } // rules 2: tap any letters. Stars carry over; half-played boards (cur, in older versions) do not
function load(){ try{ const d=JSON.parse(localStorage.getItem(KEY)); if(d&&d.v===1) return merge(d); }catch{} return fresh(); }
export function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); return true; }catch{ return false; } }
export function reset(){ S=fresh(); save(); }
export const starOf=n=>+S.stars[n]||0;
// the stars are those of one game, the one that got furthest. The latest run over a board counts, better or worse (see RUN in main.js)
export function setStar(n,v){ S.stars=S.stars.slice(0,n)+v+S.stars.slice(n+1); }
export const totalStars=()=>{ let t=0; for(const c of S.stars) t+=+c; return t; };
export const cleared=()=>{ let t=0; for(const c of S.stars) if(c!=='0') t++; return t; };
// how far that game got: the number of its furthest level. It goes on with the one after, and a new game may start anywhere up to there
export const top=()=>S.stars.replace(/0+$/,'').length;
export const openTo=()=>Math.min(top(),TOTAL-1), nextLevel=()=>top()%TOTAL;
const sum=s=>{ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h.toString(36); };
export function backup(){ const {cur,...d}=S; const b=btoa(unescape(encodeURIComponent(JSON.stringify(d)))); return `RW1.${sum(b)}.${b}`; }
export function restore(code){ const [m,c,b]=code.replace(/\s+/g,'').split('.'); if(m!=='RW1'||!b||sum(b)!==c) return false; try{ const d=JSON.parse(decodeURIComponent(escape(atob(b)))); if(d.v!==1) return false; S=merge(d); save(); return true; }catch{ return false; } }
