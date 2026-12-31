// The twenty chapters. Colours are for their pages: s1/s2 (background), tile + ink (level buttons).
// mech: what the layer teaches; mix: tile types that may appear.
export const REGIONS=[
 {n:'Fresh Start', sky:'#8fd0dd', s1:'#8a5a35', s2:'#4a2c1c', tile:'#fbe8c0', ink:'#43260f', mix:'d', teach:'Easy digging, soft dirt.'},
 {n:'Double Trouble', sky:'#b9dc8a', s1:'#5f7a35', s2:'#30431f', tile:'#f1f3c4', ink:'#2c3a12', mix:'d2', teach:'Some tiles carry two letters.'},
 {n:'Rock On', sky:'#f6cf9c', s1:'#a0735a', s2:'#5c3b31', tile:'#fbe9d6', ink:'#46281b', mix:'dr', teach:'Rocks crack when you spell right beside them.'},
 {n:'Gem Fever', sky:'#ffc76a', s1:'#a8622a', s2:'#5c3115', tile:'#ffe6b0', ink:'#4c2808', mix:'da', teach:'Grab every gem before you finish.'},
 {n:'Cold Snap', sky:'#bfe3f2', s1:'#4f86a8', s2:'#254c68', tile:'#e8f5fb', ink:'#153b54', mix:'dir', teach:'Frozen letters take one word to thaw.'},
 {n:'Boom and Zoom', sky:'#edb9c0', s1:'#8a4a62', s2:'#4b2538', tile:'#fde3e2', ink:'#4a1a2b', mix:'dp2', teach:'Use a bomb’s letter and it clears every square around it.'},
 {n:'Prickly Business', sky:'#b4d6a0', s1:'#4c7356', s2:'#27402f', tile:'#e6f1d5', ink:'#1f3a24', mix:'dhp', teach:'Snip brambles by spelling beside them.'},
 {n:'Locked In', sky:'#dccfb6', s1:'#7f776b', s2:'#474139', tile:'#f2eada', ink:'#37302a', mix:'dklr', teach:'Spell with the key to open every lock.'},
 {n:'Buddy System', sky:'#ffc3a0', s1:'#b3614a', s2:'#682f2a', tile:'#ffe5d3', ink:'#551f17', mix:'dp', twin:1, teach:'A buddy is stuck below. Get both worms to the treasure.'},
 {n:'Shifty Letters', sky:'#ffdd8c', s1:'#cc9548', s2:'#82551f', tile:'#fff0c6', ink:'#553408', mix:'dsr', teach:'These letters change after every word.'},
 {n:'Playing with Fire', sky:'#ffa273', s1:'#8f3c2c', s2:'#4a1a17', tile:'#ffe0c8', ink:'#4e170d', mix:'der', teach:'Use them before they burn to rock.'},
 {n:'Tough Nuts', sky:'#c3cfdf', s1:'#64708a', s2:'#363e54', tile:'#e9eef6', ink:'#262f43', mix:'dRp', teach:'Tough rocks need two hits.'},
 {n:'Creepy Creepers', sky:'#d3e480', s1:'#637f33', s2:'#33481c', tile:'#f4f5c6', ink:'#2b3d0e', mix:'dhp2', creep:1, teach:'These brambles grow if you ignore them.'},
 {n:'Mystery Boxes', sky:'#f7b590', s1:'#bd6847', s2:'#71352a', tile:'#ffe3cf', ink:'#5a2315', mix:'dcr', teach:'Spell beside a crate to see what is inside.'},
 {n:'Long Story', sky:'#c9b8f0', s1:'#6450a0', s2:'#352a63', tile:'#eee6ff', ink:'#30205f', mix:'dup2', teach:'Purple tiles want five letters or more.'},
 {n:'Wild Cards', sky:'#a2ead8', s1:'#2c857c', s2:'#164c4b', tile:'#dcf8ee', ink:'#0d4340', mix:'dwRa', teach:'Star tiles stand for any letter.'},
 {n:'Mixed Nuts', sky:'#ffb5a8', s1:'#97485f', s2:'#55233a', tile:'#ffe4e0', ink:'#54182f', mix:'daihc', teach:'Gems under ice, brambles and crates.'},
 {n:'Buddies Behind Bars', sky:'#a8c6e4', s1:'#436590', s2:'#22385a', tile:'#e3eefa', ink:'#17304f', mix:'dskli', twin:1, teach:'Two worms, shifty letters and locks.'},
 {n:'Slow Burn', sky:'#ffb25c', s1:'#a02f32', s2:'#521320', tile:'#ffe3c2', ink:'#531019', mix:'deRpu', teach:'Embers, tough rocks and long words.'},
 {n:'The Whole Enchilada', sky:'#94e4f0', s1:'#1f7391', s2:'#0d3c56', tile:'#dcf6fc', ink:'#08374d', mix:'daehikRlscuwp2', creep:1, teach:'Everything the ground has left.'},
];
export const PER=50, TOTAL=REGIONS.length*PER;
