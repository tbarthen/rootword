// Builds data/words.txt (accepted) and data/common.txt (hints, level checks) from the SCOWL lists.
// Usage: node tools/build-words.mjs <node_modules dir>
import fs from 'node:fs';
const nm=process.argv[2]||'node_modules';
const rd=(d,n)=>JSON.parse(fs.readFileSync(`${nm}/wordlist-english/${d}-words-${n}.json`));
const clean=fs.readFileSync(`${nm}/word-list/words.txt`,'utf8').split('\n'); const cleanSet=new Set(clean);
const ok=w=>/^[a-z]{3,14}$/.test(w);
// slurs are never accepted; crude words are accepted when typed but never suggested
const banned=/^(nigg.*|fag|fags|faggot.*|kike.*|spic|spics|chink|chinks|wetback.*|dyke.*|coon|coons|gook.*|tranny|trannies|retard|retards|darky|darkies|darkie.*|raghead.*|honky|honkies|honkie.*|wog|wogs|paki|pakis|jap|japs|dago|dagos|dagoes|wop|wops|polack.*|cunt.*|rape|raped|raper.*|rapes|raping|rapist.*)$/;
const crude=/^(sex.*|porn.*|slut.*|whore.*|penis.*|vagina.*|anus.*|anal|tit|tits|boob.*|orgasm.*|semen|piss.*|crap.*|damn.*|hell|bastard.*|bitch.*|shit.*|fuck.*|arse.*|ass|asses|turd.*|fart.*|dick|dicks|cock|cocks|kill.*|murder.*|suicid.*|nazi.*|heroin|cocaine|drug.*|rectum.*|erotic.*|nude.*|naked|breast.*|bra|bras|poop.*|pee|pees|peed|corpse.*|dead|death.*|die|died|dies|torture.*|slave.*|abuse.*|incest|lust.*|horny|hooker.*|prostitut.*|god|gods|jew.*|terror.*|hiv|aids|std)$/;
const all=new Set, common=new Set;
for(const n of [10,20,35,40,50,55,60,70]) for(const d of ['english','american','british']) for(const w of rd(d,n)) if(ok(w)&&!banned.test(w)){ all.add(w); if(n<=35&&d!=='british'&&w.length<=8&&cleanSet.has(w)&&!crude.test(w)) common.add(w);}
// SCOWL size 80 (Debian/Ubuntu packages wamerican-huge, wbritish-huge) widens what is accepted
for(const f of ['american-english-huge','british-english-huge']) if(fs.existsSync('/usr/share/dict/'+f)) for(const w of fs.readFileSync('/usr/share/dict/'+f,'utf8').split('\n')) if(ok(w)&&!banned.test(w)) all.add(w);
// months and days count too, though the lists leave out words with a capital
for(const w of 'january february march april may june july august september october november december'.split(' ')) all.add(w); for(const w of 'monday tuesday wednesday thursday friday saturday sunday'.split(' ')) all.add(w).add(w+'s');
fs.writeFileSync('data/words.txt',[...all].sort().join('\n'));
fs.writeFileSync('data/common.txt',[...common].sort().join('\n'));
console.log(all.size,common.size);
