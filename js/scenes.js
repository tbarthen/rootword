// The twelve places. Their pictures are in art/: t/ the surface, w/ the wall you dig through, k/ letter tiles, s/ things.
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function mix(a,b,t){ const x=hx(a),y=hx(b); return '#'+x.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*t))).toString(16).padStart(2,'0')).join(''); }
export const rgba=(h,a)=>`rgba(${hx(h).join()},${a})`;
export const seeded=n=>{ const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); };
// g: colours of the ground, top to bottom (behind the pictures, and on the menu pages); deep: what the dark is made of;
// ink: colour of the carved letters; p: [find, from, to, size] by share of depth; big: one large piece [thing, depth, width in cells];
// c: creatures likewise [who, from, to]; air: what drifts about
export const SCENES=[
 {id:'garden',n:'The Secret Garden',icon:'pot',sky:['#33461f','#c9b978'],g:['#7a5128','#5c3a1e','#432a18','#2a1a12'],deep:'#150b05',tiles:['#d8b483','#c9a06c','#b98c58'],ink:'#2b1507',air:'mote',
  p:[['tuber',0,.4,1],['spud',0,.45,.8],['pot',.05,1,1],['spade',0,.6,1.5],['goblets',.2,1,1],['dagger',.3,1,1.3],['urn',.15,1,1.15],['vase1',.2,1,1],['lantern',.1,.9,1.1]],big:[['sword',.36,1.5],['door',.7,3]],c:[['ladybug',0,1],['butterfly',0,.6],['snail',0,1],['bee',0,.7],['mouse',.2,1]]},
 {id:'bones',n:'The Bone Hills',icon:'ammonite',sky:['#39424a','#d9b071'],g:['#a8723f','#8a5a34','#664028','#3d261a'],deep:'#1c0e06',tiles:['#dcb185','#cfa878','#c09468'],ink:'#351a08',air:'mote',
  p:[['spade',0,.5,1.5],['compass',.3,1,1],['ammonite',0,1,1.1],['megalodon',.1,1,1],['nest',.4,1,1.4],['vase3',0,.4,1],['hammer',0,.4,1.6]],big:[['trike',.42,4.6],['nest',.8,2.6]],c:[['snail',0,1],['ladybug',0,1],['mouse',.1,1]]},
 {id:'reef',n:'The Coral Deep',icon:'lambis',water:1,sky:['#5b7f96','#f0c9a0'],g:['#2f8f94','#1f6f80','#17536c','#0f3752'],deep:'#04202f',tiles:['#c9bfa2','#bdb294','#b8c0b4'],ink:"#0a1f26",air:'bubble',
  p:[['starfish',.1,1,1],['kelp',.1,1,2],['kelp2',.2,1,1.9],['murex',.2,1,1],['lambis',.1,1,1.1],['compass',.4,1,1]],big:[['wreck2',.55,5]],c:[['fish1',0,1],['crab',0,1],['fish2',0,1],['turtle',.1,1],['fish3',0,1],['puffer',.1,1],['seadragon',.2,1],['jelly1',.3,1]]},
 {id:'crystals',n:'The Crystal Caverns',icon:'crystal3',sky:['#6d5f86','#f0b9b0'],g:['#6a4a72','#50375f','#38284a','#211731'],deep:'#0e0718',tiles:['#c3b2d6','#d2b4c8','#a996c4'],ink:'#221036',air:'glint',
  p:[['crystal1',0,1,1.6],['crystal2',0,1,1.6],['crystal3',0,1,1.6],['emerald',.2,1,1.3],['lantern',0,.8,1.1],['hammer',.1,.9,1.6]],big:[['bigcrystal',.5,4.4]],c:[['bat',0,1],['snail',0,1],['butterfly',0,1]]},
 {id:'wreck',n:'The Sunken Galleon',icon:'anchor',water:1,sky:['#4c6f8c','#e0cda0'],g:['#23707a','#195567','#123f56','#0b2940'],deep:'#031522',tiles:['#b9b29e','#b59b74','#a8a596'],ink:'#12232a',air:'bubble',
  p:[['starfish',.2,1,1],['barrel',.1,1,1.2],['cannon',.3,1,1.7],['anchor',.1,1,1.5],['compass',.2,1,1],['chestlet',.5,1,1.4],['goblets',.4,1,1],['kelp',.2,1,2]],big:[['galleon',.5,6]],c:[['turtle',.05,1],['ray',.2,1],['fish1',0,1],['crab',.1,1],['fish3',0,1],['jelly2',.3,1]]},
 {id:'shroom',n:'The Mushroom Wood',icon:'shroom1',sky:['#5d6b5c','#c8cdb8'],g:['#5f3f3a','#4a3034','#36232c','#21151d'],deep:'#0f070c',tiles:['#cfa592','#c3a3b0','#b98f86'],ink:'#2e0f16',air:'spore',
  p:[['shroom1',0,1,1.5],['shroom2',0,1,1.6],['shroom3',0,1,1.5],['fern',0,1,1.6],['tuber',0,.6,1],['lantern',.1,.9,1.1]],big:[['grove',.5,4.4]],c:[['ladybug',0,1],['butterfly2',0,.8],['snail',0,1],['bee',0,.6],['bat',.4,1]]},
 {id:'ice',n:'The Frozen Hollow',icon:'icecrystal',sky:['#93a9c4','#e4ecf5'],g:['#7f9cb8','#567795','#39546f','#20344a'],deep:'#071322',tiles:['#cfdbe8','#c4d6e6','#b6c6da'],ink:'#12304e',air:'snow',
  p:[['icicles',0,1,1.6],['icecrystal',0,1,1.6],['tusk',.2,1,1.6],['shield',.1,1,1.3],['lantern',0,.9,1.1],['dagger',.2,1,1.3]],big:[['mammoth',.5,4.8]],c:[['bat',.1,1],['mouse',.2,1]]},
 {id:'city',n:'The Lost City',icon:'lion',sky:['#4c5637','#cbbf86'],g:['#7a5a3a','#5e4630','#443326','#2a1f18'],deep:'#120b06',tiles:['#d8c39a','#cdb48a','#c2a87c'],ink:'#33200d',air:'mote',
  p:[['column',0,1,2],['bust',.1,1,1.5],['lion',.2,1,1.5],['horse',.2,1,1.5],['taotie',.4,1,1.3],['vase1',0,1,1],['urn',0,1,1.1],['candle',.1,1,1.2]],big:[['gothic',.4,3],['door',.76,3]],c:[['mouse',0,1],['butterfly',0,.6],['bat',.2,1],['ladybug',0,1]]},
 {id:'trench',n:'The Black Trench',icon:'jelly2',water:1,sky:['#5b646c','#a9b0b2'],g:['#1f4a63','#15344f','#0d213a','#070f22'],deep:'#010612',tiles:['#a9b8c4','#a0b2b4','#92a4b8'],ink:'#081a30',air:'bubble',glow:1,
  p:[['starfish',.2,1,1],['vent',.4,1,2],['tubes',.35,1,1.8],['anchor',.1,.8,1.5],['barrel',.1,.7,1.2],['ammonite',.2,1,1]],big:[['pinnace',.42,5],['vent',.8,3]],c:[['whale',.05,.8],['turtle',0,.6],['ray',.1,.9],['jelly1',.3,1],['jelly2',.3,1],['crab',.3,1],['jelly3',.4,1]]},
 {id:'sewer',n:'The Catacombs',icon:'candle',sky:['#2c3440','#6c6a62'],g:['#6a5a46','#4f4437','#38312a','#211d1a'],deep:'#0b0907',tiles:['#b7ae92','#aca58a','#a59c7e'],ink:'#1c1a10',air:'mote',
  p:[['candle',0,1,1.2],['mirror',.1,1,1.4],['urn',0,1,1.2],['goblets',.2,1,1],['mace',.1,1,1.5],['shield',.1,1,1.3]],big:[['gate',.32,3.4],['gothic',.72,3]],c:[['mouse',0,1],['bat',0,1],['snail',.1,1]]},
 {id:'lava',n:'The Fire Mountain',icon:'dragoneggs',sky:['#7a5c5c','#e09a52'],g:['#5a2c1c','#451f16','#301410','#1a0a09'],deep:'#0c0302',tiles:['#c59a7e','#b98a70','#ab8068'],ink:'#300b05',air:'ember',glow:1,
  p:[['obsidian',0,1,1.6],['dragoneggs',.3,1,1.6],['mace',0,.7,1.5],['hammer',0,.9,1.6],['lantern',0,.7,1.1],['vent',.3,1,1.9]],big:[['dragoneggs',.5,3.2]],c:[['bat',0,1],['butterfly2',0,1],['ladybug',0,1]]},
 {id:'moon',n:'The Far Moon',icon:'moonrock1',sky:['#2b1a44','#4a3668'],g:['#77706a','#5a5450','#3f3a3c','#25222a'],deep:'#0a0812',tiles:['#c4beb4','#bab1a6','#adabb2'],ink:'#1d1826',air:'glint',
  p:[['moonrock1',0,1,1.3],['moonrock2',0,1,1.3],['crystal3',.1,1,1.6],['icecrystal',.2,1,1.5],['shield',.3,1,1.3],['lantern',.1,.9,1.1]],big:[['horse',.34,2.4],['bigcrystal',.68,4.4]],c:[['jelly3',0,1],['jelly2',.2,1]]}];
export const sceneOf=n=>Math.floor(n/10)%SCENES.length; // a new place every ten levels

// what each place is, for its full-screen view: [what it stands for, what to look out for]
export const ABOUT={
 garden:['An old walled garden at the edge of a sunny wood. Gardeners have lost and buried things under this lawn for hundreds of years.','a sword stuck in the ground, and a door that leads who knows where'],
 bones:['Dry golden hills that were once a sea, and then a land of giants. The deeper you dig, the older the bones.','a horned dinosaur skull and a nest of very old eggs'],
 reef:['A warm, shallow sea. You start at the surface with a ship on the horizon and sink past kelp and coral.','a little ship resting on the sea bed'],
 crystals:['A mountain that is hollow inside. Crystals have grown in the dark there for a million years.','crystals taller than the worm’s whole tunnel'],
 wreck:['A treasure ship went down here in a storm. Its cargo is scattered all the way to the bottom.','cannons, barrels and the galleon itself'],
 shroom:['A damp, quiet forest where the toadstools grow as big as trees, above the ground and below it.','one huge ring of toadstools, all grown together'],
 ice:['A snowy valley over frozen caves. Things that fall in here stay just as they were.','icicles, shields and a mammoth in the ice'],
 city:['A grand old city, with an even older one buried underneath. Every layer is somebody’s cellar.','statues, vases and a cathedral window'],
 trench:['The deepest part of the ocean, where sunlight never reaches and the animals make their own light.','a sunken ship, a whale and glowing jellyfish'],
 sewer:['Candlelit tunnels under an old church. A bit gloomy, but the locals are friendly.','mirrors, urns and an iron gate'],
 lava:['A volcano that is only half asleep. It gets warmer, and redder, the further down you go.','black glass and a nest of dragon eggs'],
 moon:['The far side of the moon. There is no air and hardly any gravity, so the jellyfish float.','a bronze horse nobody can explain, and giant crystals']};
const WHO={ladybug:'ladybugs',butterfly:'butterflies',butterfly2:'butterflies',snail:'snails',bee:'bees',mouse:'mice',crab:'crabs',turtle:'turtles',bat:'little bats',fish1:'fish',fish2:'fish',fish3:'fish',puffer:'pufferfish',seadragon:'sea dragons',jelly1:'jellyfish',jelly2:'jellyfish',jelly3:'jellyfish',ray:'rays',whale:'a whale'};
export const locals=S=>{ const a=[...new Set(S.c.map(c=>WHO[c[0]]))]; return a.length<2?a[0]:a.slice(0,-1).join(', ')+' and '+a.at(-1); };
