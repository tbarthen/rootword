// The twenty layers of the dig. Colours: sky (air), s1/s2 (soil), tile + ink (stone and its carving).
// mech: what the layer teaches; mix: tile types that may appear.
export const REGIONS=[
 {n:'Meadow Topsoil', sky:'#8fd0dd', s1:'#8a5a35', s2:'#4a2c1c', tile:'#fbe8c0', ink:'#43260f', mix:'d', teach:'Fresh loam, easy digging.'},
 {n:'Clover Beds', sky:'#b9dc8a', s1:'#5f7a35', s2:'#30431f', tile:'#f1f3c4', ink:'#2c3a12', mix:'d2', teach:'Some tiles carry two letters.'},
 {n:'Pebble Bank', sky:'#f6cf9c', s1:'#a0735a', s2:'#5c3b31', tile:'#fbe9d6', ink:'#46281b', mix:'dr', teach:'Rocks crack when a word clears beside them.'},
 {n:'Amber Hollow', sky:'#ffc76a', s1:'#a8622a', s2:'#5c3115', tile:'#ffe6b0', ink:'#4c2808', mix:'da', teach:'Gather every amber before you finish.'},
 {n:'Frostroot', sky:'#bfe3f2', s1:'#4f86a8', s2:'#254c68', tile:'#e8f5fb', ink:'#153b54', mix:'dir', teach:'Frozen letters take one word to thaw.'},
 {n:'Mushroom Cellar', sky:'#edb9c0', s1:'#8a4a62', s2:'#4b2538', tile:'#fde3e2', ink:'#4a1a2b', mix:'dpt2', teach:'Puffballs burst. Taproots bore straight down.'},
 {n:'Bramble Tangle', sky:'#b4d6a0', s1:'#4c7356', s2:'#27402f', tile:'#e6f1d5', ink:'#1f3a24', mix:'dhp', teach:'Cut thorns by clearing beside them.'},
 {n:'Old Gate Ruins', sky:'#dccfb6', s1:'#7f776b', s2:'#474139', tile:'#f2eada', ink:'#37302a', mix:'dklr', teach:'Use the key tile to open every lock.'},
 {n:'Twin Burrows', sky:'#ffc3a0', s1:'#b3614a', s2:'#682f2a', tile:'#ffe5d3', ink:'#551f17', mix:'dt', twin:1, teach:'Two seeds. Both must reach the spring.'},
 {n:'Shifting Sands', sky:'#ffdd8c', s1:'#cc9548', s2:'#82551f', tile:'#fff0c6', ink:'#553408', mix:'dsr', teach:'Sand letters change after every word.'},
 {n:'Ember Vents', sky:'#ffa273', s1:'#8f3c2c', s2:'#4a1a17', tile:'#ffe0c8', ink:'#4e170d', mix:'der', teach:'Spend embers before they burn to rock.'},
 {n:'Granite Vault', sky:'#c3cfdf', s1:'#64708a', s2:'#363e54', tile:'#e9eef6', ink:'#262f43', mix:'dRpt', teach:'Granite needs two hits.'},
 {n:'Nettle Wilds', sky:'#d3e480', s1:'#637f33', s2:'#33481c', tile:'#f4f5c6', ink:'#2b3d0e', mix:'dhp2', creep:1, teach:'Nettles spread every word you leave them alone.'},
 {n:'Clay Pits', sky:'#f7b590', s1:'#bd6847', s2:'#71352a', tile:'#ffe3cf', ink:'#5a2315', mix:'dcr', teach:'Clay hides a letter. Clear beside it to look.'},
 {n:'Rune Caverns', sky:'#c9b8f0', s1:'#6450a0', s2:'#352a63', tile:'#eee6ff', ink:'#30205f', mix:'dut2', teach:'Rune tiles only work in words of five or more.'},
 {n:'Geode Garden', sky:'#a2ead8', s1:'#2c857c', s2:'#164c4b', tile:'#dcf8ee', ink:'#0d4340', mix:'dwRa', teach:'Star tiles stand for any letter.'},
 {n:'Sunken Orchard', sky:'#ffb5a8', s1:'#97485f', s2:'#55233a', tile:'#ffe4e0', ink:'#54182f', mix:'daihc', teach:'Amber under ice, thorns and clay.'},
 {n:'Storm Drains', sky:'#a8c6e4', s1:'#436590', s2:'#22385a', tile:'#e3eefa', ink:'#17304f', mix:'dskli', twin:1, teach:'Twin seeds among shifting locks.'},
 {n:'Magma Shelf', sky:'#ffb25c', s1:'#a02f32', s2:'#521320', tile:'#ffe3c2', ink:'#531019', mix:'deRpu', teach:'Embers, granite and runes together.'},
 {n:'The Deep Spring', sky:'#94e4f0', s1:'#1f7391', s2:'#0d3c56', tile:'#dcf6fc', ink:'#08374d', mix:'daehikRlscuwpt2', creep:1, teach:'Everything the ground has left.'},
];
export const PER=50, TOTAL=REGIONS.length*PER;
