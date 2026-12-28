// Photographs every place with the game's own renderer, for the level pages: art/v/<id>.webp (wide) and <id>-t.webp (tall).
// Run it again after changing the scenery: node tools/serve.mjs 8080 & node tools/build-views.mjs
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch(); fs.mkdirSync('art/v',{recursive:true});
const one=async i=>{ const p=await(await b.newContext({viewport:{width:1100,height:600},serviceWorkers:'block'})).newPage(); await p.goto('http://localhost:8080/tools/blank.html');
 const out=await p.evaluate(async i=>{ const {Board}=await import('/js/render.js'),{sight}=await import('/js/demo.js'),{SCENES}=await import('/js/scenes.js'); const r=[SCENES[i].id]; await document.fonts.load('900 40px Cinzel'); for(const [W,H,rows,up] of [[1100,480,6.6,.40],[300,430,10.8,.36]]){ const cv=document.createElement('canvas'); document.body.append(cv); const B=new Board(cv,[W,H,rows]); B.coat=0; B.look=0; B.start(sight(),{list:[i],span:0}); B.look=B.cam=-H*up; B.loop(true); await new Promise(f=>setTimeout(f,3200)); B.time=9; B.drop(); B.draw(); r.push(cv.toDataURL('image/webp',.8)); B.loop(false); cv.remove(); } return r; },i);
 ['','-t'].forEach((x,k)=>fs.writeFileSync(`art/v/${out[0]}${x}.webp`,Buffer.from(out[k+1].split(',')[1],'base64'))); await p.context().close(); };
for(let i=0;i<12;i+=4) await Promise.all([0,1,2,3].map(k=>one(i+k))); await b.close(); console.log(fs.readdirSync('art/v').map(f=>f+' '+(fs.statSync('art/v/'+f).size>>10)+'k').join(', '));
