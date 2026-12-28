// The twenty layers of the dig. Colours: sky (air), s1/s2 (soil), tile + ink (stone and its carving).
// mech: what the layer teaches; mix: tile types that may appear.
export const REGIONS=[
 {n:'Meadow Topsoil', sky:'#a8b0a2', s1:'#4a3626', s2:'#1f1610', tile:'#d9cdb4', ink:'#2a2118', mix:'d', teach:'Fresh loam, easy digging.'},
 {n:'Clover Beds', sky:'#a3ad8a', s1:'#3a3f26', s2:'#171a10', tile:'#d3d3b6', ink:'#22240f', mix:'d2', teach:'Some tiles carry two letters.'},
 {n:'Pebble Bank', sky:'#b5a797', s1:'#57493e', s2:'#241d19', tile:'#d8d0c6', ink:'#2b231e', mix:'dr', teach:'Rocks crack when a word clears beside them.'},
 {n:'Amber Hollow', sky:'#c79f62', s1:'#5b3b1c', s2:'#24150a', tile:'#dcc9a0', ink:'#2e1e0c', mix:'da', teach:'Gather every amber before you finish.'},
 {n:'Frostroot', sky:'#a9bcc6', s1:'#3b4f5c', s2:'#141d24', tile:'#d5dde0', ink:'#17242c', mix:'dir', teach:'Frozen letters take one word to thaw.'},
 {n:'Mushroom Cellar', sky:'#a68f95', s1:'#463038', s2:'#1b1216', tile:'#d8c9c6', ink:'#2b191e', mix:'dpt2', teach:'Puffballs burst. Taproots bore straight down.'},
 {n:'Bramble Tangle', sky:'#8c9c88', s1:'#2f3d32', s2:'#111812', tile:'#ccd2c2', ink:'#18211a', mix:'dhp', teach:'Cut thorns by clearing beside them.'},
 {n:'Old Gate Ruins', sky:'#a3a19a', s1:'#4b4a46', s2:'#1b1b1a', tile:'#cfccc4', ink:'#232220', mix:'dklr', teach:'Use the key tile to open every lock.'},
 {n:'Twin Burrows', sky:'#b99584', s1:'#5a3a2f', s2:'#221411', tile:'#dccabb', ink:'#2d1a14', mix:'dt', twin:1, teach:'Two seeds. Both must reach the spring.'},
 {n:'Shifting Sands', sky:'#cfb27c', s1:'#7a5c35', s2:'#33240f', tile:'#e2d2ab', ink:'#33240f', mix:'dsr', teach:'Sand letters change after every word.'},
 {n:'Ember Vents', sky:'#9d6350', s1:'#43231d', s2:'#170b09', tile:'#d2c2b6', ink:'#28120d', mix:'der', teach:'Spend embers before they burn to rock.'},
 {n:'Granite Vault', sky:'#929aa5', s1:'#454b54', s2:'#181b20', tile:'#cdd0d4', ink:'#1c2026', mix:'dRpt', teach:'Granite needs two hits.'},
 {n:'Nettle Wilds', sky:'#9aa36f', s1:'#3c4426', s2:'#15190c', tile:'#d4d5ba', ink:'#1f240f', mix:'dhp2', creep:1, teach:'Nettles spread every word you leave them alone.'},
 {n:'Clay Pits', sky:'#b98a72', s1:'#6b4130', s2:'#281611', tile:'#decabb', ink:'#301a12', mix:'dcr', teach:'Clay hides a letter. Clear beside it to look.'},
 {n:'Rune Caverns', sky:'#7f789c', s1:'#37324e', s2:'#13111e', tile:'#d0cddb', ink:'#1d1930', mix:'dut2', teach:'Rune tiles only work in words of five or more.'},
 {n:'Geode Garden', sky:'#7ba19e', s1:'#24474a', s2:'#0c1b1d', tile:'#cbd9d5', ink:'#0f2527', mix:'dwRa', teach:'Star tiles stand for any letter.'},
 {n:'Sunken Orchard', sky:'#a97d83', s1:'#4b2b38', s2:'#1b0e14', tile:'#dccbc9', ink:'#2c151d', mix:'daihc', teach:'Amber under ice, thorns and clay.'},
 {n:'Storm Drains', sky:'#6f8297', s1:'#2b3a4e', s2:'#0d141d', tile:'#c9d0d8', ink:'#131d29', mix:'dskli', twin:1, teach:'Twin seeds among shifting locks.'},
 {n:'Magma Shelf', sky:'#a2543c', s1:'#4c1d1a', s2:'#160707', tile:'#d6c2b4', ink:'#2a0f0c', mix:'deRpu', teach:'Embers, granite and runes together.'},
 {n:'The Deep Spring', sky:'#6ba0ae', s1:'#17404f', s2:'#07161d', tile:'#cadadd', ink:'#0b2129', mix:'daehikRlscuwpt2', creep:1, teach:'Everything the ground has left.'},
];
export const PER=50, TOTAL=REGIONS.length*PER;
