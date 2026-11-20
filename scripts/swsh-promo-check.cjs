// Independent captured catalog printings exercise acquisition boundaries.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),ctx={window:{COLLECTOR_LOCALE:{edition:'en'}},document:{addEventListener(){}},URL};vm.createContext(ctx);
for(const file of ['promo-origin-data.js','promo-product-artwork.js','promo-origins.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const api=ctx.window.PROMO_ORIGINS,data=ctx.window.PROMO_ORIGIN_DATA,fixtures=require('./fixtures/swsh-promo-records.json').records;
const id=n=>'swshp-SWSH'+String(n).padStart(3,'0'),load=n=>structuredClone(fixtures['en/cards/'+id(n)]),info=(n,i=0)=>api.lookup(load(n),i),names=(n,i=0)=>Array.from(info(n,i).routes,r=>r.product);
assert(names(10,0).includes('swsh-blister-10'));assert.deepEqual(names(10,1),['swsh-cereal']);
assert.deepEqual(names(13,1),['swsh-cereal-ponyta']);assert.match(info(13,1).routes[0].channel,/Walmart.*family-size/);
assert.deepEqual(names(39,1),['swsh-cereal-pikachu']);assert.match(info(39,1).routes[0].detail,/guaranteed.*three-card/);
assert.deepEqual(names(1,1),['swsh-galar-first-partner']);assert(!names(1).includes('swsh-galar-first-partner'));
assert(names(28,1).includes('swsh-duraludon-eb-games'));assert(names(28,2).includes('swsh-duraludon-gamestop'));
assert(names(88,0).includes('swsh-build-battle-styles'));assert(!info(88,1).known);assert.equal(info(88,1).printingNote.status,'unissued');
assert.equal(info(112,1).printingNote.status,'distribution-exception');assert.match(info(112,1).reason,/accidentally/);
assert(!names(122,1).includes('swsh-build-evolving-skies'));assert.match(info(122,1).routes[0].period,/May 2023.*European/);
assert(names(65,0).includes('swsh-v-powers-65'));assert.deepEqual(names(65,1),['swsh-battle-academy']);
const original=load(65);original.variants_detailed[0].pricing={sentinel:999};const prepared=api.prepare(original);
assert.equal(original.variants_detailed.length,1);assert.equal(prepared.variants_detailed.length,2);assert.equal(prepared.variants_detailed[0].pricing.sentinel,999);assert(!prepared.variants_detailed[1].pricing);assert.equal(api.prepare(prepared),prepared,'Appending researched printings must be idempotent');
assert(!names(193,0).includes('swsh-battle-academy'));assert.deepEqual(names(193,1),['swsh-battle-academy']);
assert(names(167,0).includes('swsh-v-union-155'));assert(!names(167,0).includes('swsh-v-union-pikachu'));
assert(names(167,1).includes('swsh-v-union-pikachu'));assert(!names(167,1).includes('swsh-v-union-155'));
assert(!info(167,2).known);assert.equal(info(167,2).printingNote.status,'research-pending');assert.deepEqual(names(167,3),['swsh-worlds-burnet']);
assert.deepEqual(names(154,2),['swsh-worlds-dragonite']);assert.deepEqual(names(178,0),['swsh-willow-code']);assert.deepEqual(names(178,1),['swsh-willow-decks']);
assert(names(220,0).includes('swsh-spring-chest'));assert.deepEqual(names(220,1),['swsh-spring-chest-reissue']);assert.match(info(220,1).routes[0].period,/2023/);
assert.deepEqual(names(225,1),['swsh-go-exeggutor']);
for(const n of [226,227,228,230,292,293]){assert(info(n).known);assert(!info(n,1).known);assert.equal(info(n,1).printingNote.status,'edition-exception');}
assert(names(298,1).includes('swsh-zoroark'));const invented=load(297);invented.variants_detailed=[{type:'holo',size:'jumbo'}];assert(!api.lookup(invented).known,'Do not repeat the mistaken Zoroark V jumbo checklist row');
assert(!names(296,0).includes('swsh-worlds-2022-staff'));assert.deepEqual(names(296,5),['swsh-worlds-2022-staff']);
assert(names(111,2).includes('swsh-prize-pack-1'));assert(names(111,2).includes('swsh-prize-pack-2'));assert.deepEqual(names(195,2),['swsh-prize-pack-2']);
assert.equal(info(75).routes[0].date,undefined);assert.match(info(75).routes[0].period,/2022/);
assert.deepEqual(names(303),['swsh-illustration-2022']);assert.match(info(303).routes[0].detail,/Julie Hang/);
let known=0,exceptions=0,pending=0;const rows=[];
for(const {id:cardId} of fixtures['en/sets/swshp'].cards){assert(data.cards[cardId],'Missing numbered origin '+cardId);const card=api.prepare(structuredClone(fixtures['en/cards/'+cardId]));let matched=0;const gaps=[];
 for(const [i,v] of card.variants_detailed.entries()){const r=api.lookup(card,i);if(r.known){known++;matched++;}else{assert(r.printingNote,'Unexplained printing gap '+cardId+' '+i);if(r.printingNote.status==='research-pending')pending++;else exceptions++;gaps.push({variant:i,status:r.printingNote.status,reason:r.reason});}}
 assert(matched,'Every numbered SWSH card must have at least one documented printing');rows.push({id:cardId,matched,variants:card.variants_detailed.length,gaps});
}
ctx.window.COLLECTOR_LOCALE.edition='de';assert(!api.lookup(load(65),1).known);assert.equal(api.prepare(original),original,'English deck printing must not leak to another edition');
fs.writeFileSync(path.join(root,'.promo-research/swsh-coverage-report.json'),JSON.stringify(rows,null,2));
console.log(JSON.stringify({result:'PASS',numberedCards:rows.length,matchedPrintings:known,printingExceptions:exceptions,pendingPrintings:pending,checks:'Cereal foils and Walmart; withheld STAFF and accidental Cinderace; later League waves; deck marks with isolated quotes; V-UNION and composite jumbos; Willow codes; chest reprints; language-only jumbos; World deck replicas; Prize Packs'}));
