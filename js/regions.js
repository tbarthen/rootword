// The twenty layers of the dig. Colours: sky (air), s1/s2 (soil), tile + ink, acc (highlight).
// mech: what the layer teaches; mix: tile types that may appear.
export const REGIONS=[
 {n:'Meadow Topsoil', sky:'#9fd8e8', s1:'#7a4a2b', s2:'#4d2c1b', tile:'#f7e3b5', ink:'#472711', acc:'#ff7b3d', mix:'d', teach:'Fresh loam, easy digging.'},
 {n:'Clover Beds', sky:'#c6e88f', s1:'#4f6b2c', s2:'#2c421c', tile:'#eef6c8', ink:'#26380f', acc:'#ff5f86', mix:'d2', teach:'Some tiles carry two letters.'},
 {n:'Pebble Bank', sky:'#ffd9a6', s1:'#94694d', s2:'#5b3d30', tile:'#fff0dc', ink:'#4a2a1c', acc:'#1fa7a0', mix:'dr', teach:'Rocks crack when a word clears beside them.'},
 {n:'Amber Hollow', sky:'#ffcb6b', s1:'#a35a1c', s2:'#5e2d10', tile:'#ffe9b8', ink:'#532706', acc:'#e0325c', mix:'da', teach:'Gather every amber before you finish.'},
 {n:'Frostroot', sky:'#d8f2ff', s1:'#4a7fa5', s2:'#234a6b', tile:'#eefaff', ink:'#123a57', acc:'#ff6a4d', mix:'dir', teach:'Frozen letters take one word to thaw.'},
 {n:'Mushroom Cellar', sky:'#e6b7c9', s1:'#6e3553', s2:'#3d1b32', tile:'#ffe6ec', ink:'#4a1530', acc:'#27b7a4', mix:'dpt2', teach:'Puffballs burst. Taproots bore straight down.'},
 {n:'Bramble Tangle', sky:'#b5d6a4', s1:'#3d5a45', s2:'#1f3429', tile:'#e5f2d8', ink:'#1c3520', acc:'#f04e7c', mix:'dhp', teach:'Cut thorns by clearing beside them.'},
 {n:'Old Gate Ruins', sky:'#d9cfc0', s1:'#6f6a63', s2:'#403c3a', tile:'#f2ede2', ink:'#33302c', acc:'#d6582a', mix:'dklr', teach:'Use the key tile to open every lock.'},
 {n:'Twin Burrows', sky:'#ffc9ad', s1:'#a8503f', s2:'#642a28', tile:'#ffeadd', ink:'#561c18', acc:'#2f86d6', mix:'dt', twin:1, teach:'Two seeds. Both must reach the spring.'},
 {n:'Shifting Sands', sky:'#ffe08a', s1:'#c98f3f', s2:'#87561f', tile:'#fff4cf', ink:'#5a3509', acc:'#d53f72', mix:'dsr', teach:'Sand letters change after every word.'},
 {n:'Ember Vents', sky:'#ff9d6e', s1:'#7d2a22', s2:'#3f1216', tile:'#ffe1cc', ink:'#4f120c', acc:'#ffbf1f', mix:'der', teach:'Spend embers before they burn to rock.'},
 {n:'Granite Vault', sky:'#c7ccd6', s1:'#5c6372', s2:'#343947', tile:'#edf0f5', ink:'#262b38', acc:'#ff7a2f', mix:'dRpt', teach:'Granite needs two hits.'},
 {n:'Nettle Wilds', sky:'#cfe37a', s1:'#50702a', s2:'#294018', tile:'#f1f7c9', ink:'#243a0c', acc:'#c93bb0', mix:'dhp2', creep:1, teach:'Nettles spread every word you leave them alone.'},
 {n:'Clay Pits', sky:'#f3b79a', s1:'#b05a3c', s2:'#6e3022', tile:'#ffe7d8', ink:'#5b2012', acc:'#1b98b5', mix:'dcr', teach:'Clay hides a letter. Clear beside it to look.'},
 {n:'Rune Caverns', sky:'#c3b4f2', s1:'#574493', s2:'#2f2459', tile:'#efe9ff', ink:'#2c1c5c', acc:'#ff8a3c', mix:'dut2', teach:'Rune tiles only work in words of five or more.'},
 {n:'Geode Garden', sky:'#a9f0dd', s1:'#22796f', s2:'#114641', tile:'#dcfbf1', ink:'#0b3d37', acc:'#ff5d8f', mix:'dwRa', teach:'Star tiles stand for any letter.'},
 {n:'Sunken Orchard', sky:'#ffb3a0', s1:'#8b3a52', s2:'#4d1c33', tile:'#ffe8e2', ink:'#54152c', acc:'#4fae3a', mix:'daihc', teach:'Amber under ice, thorns and clay.'},
 {n:'Storm Drains', sky:'#a5bfd9', s1:'#38557a', s2:'#1b2e49', tile:'#e2eefa', ink:'#132743', acc:'#ffc02e', mix:'dskli', twin:1, teach:'Twin seeds among shifting locks.'},
 {n:'Magma Shelf', sky:'#ffb04a', s1:'#8f1f2b', s2:'#450b1d', tile:'#ffe6c4', ink:'#500a14', acc:'#39c3e0', mix:'deRpu', teach:'Embers, granite and runes together.'},
 {n:'The Deep Spring', sky:'#8fe6f5', s1:'#17617f', s2:'#0a3049', tile:'#dcf7ff', ink:'#06324a', acc:'#ff6f91', mix:'daehikRlscuwpt2', creep:1, teach:'Everything the ground has left.'},
];
export const PER=50, TOTAL=REGIONS.length*PER;
