// Audit every catalog entry and exercise printing isolation through the shared view helpers.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const context=vm.createContext({window:{COLLECTOR_LOCALE:{edition:'en',language:'en',t:value=>value},
  CARD_VIEW:{esc:value=>String(value??'')}},document:{addEventListener(){}},URL});
for(const name of ['data/all-cards-en.js','data/card-acquisition.js','promo-origin-data.js','promo-product-artwork.js',
  'promo-origins.js','data/market-fallback-data.js','card-market.js']){
  vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context);
}
const {ALL_CARDS_EN:catalog,CARD_ACQUISITION_DATA:routes,PROMO_ORIGIN_DATA:origins,PROMO_ORIGINS:promo,
  CARD_MARKET_FALLBACK_DATA:market,CARD_MARKET:prices,COLLECTOR_LOCALE:locale}=context.window;
const exceptions=[], unresearched=[];
for(const [id,,,set] of catalog.rows){
  const record=origins.cards[id];
  if(routes.sets[set]||routes.digital[set]||routes.cards[id]||record?.routes.length)continue;
  if(record?.status&&record.evidence.length)exceptions.push(id);else unresearched.push(id);
}
assert.deepEqual(unresearched,[],'Missing catalog-level release histories');
assert.equal(origins.cards['bog-8'].status,'distribution-exception');
assert.equal(origins.cards['bwp-BW77'].status,'unissued');
assert.equal(origins.cards['dpp-DP54'].status,'edition-exception');
const printing=(stamp=[],more={})=>({type:'holo',size:'standard',stamp,...more});
const card=(id,...variants_detailed)=>({id,variants_detailed});
const charmander=card('svp-044',printing(),printing(['pokemon-center']),printing(['staff']));
const regular=prices.priceInfo(charmander,0);
const center=prices.priceInfo(charmander,1);
assert(regular.tcg.marketPrice>0 && center.tcg.marketPrice>0);
assert.notEqual(regular.tcg.productId,center.tcg.productId);
assert.equal(prices.priceInfo(charmander,2).tcg.marketPrice,undefined);
assert.equal(prices.priceInfo(charmander,1,'de').tcg.marketPrice,undefined);
assert(!promo.lookup(charmander,1).routes.some(route=>/regular etb/i.test(route.name)));

const prerelease=card('svp-134',printing(['set-logo']),printing(['staff','set-logo']),printing());
assert(promo.lookup(prerelease,0).routes.some(route=>route.name.includes('Build & Battle')));
assert.match(promo.render(prerelease,1),/Staff promotional printing/);
assert.equal(prices.priceInfo(prerelease,0).tcg.productId,576972);
assert.notEqual(prices.priceInfo(prerelease,1).tcg.productId,576972);
assert.equal(prices.priceInfo(prerelease,2).tcg.marketPrice,undefined);
const legacy=promo.prepare(card('smp-SM10',printing([],{variantId:'generated',type:'normal'})));
assert.equal(legacy.variants_detailed.length,2);
assert(promo.lookup(legacy,1).known);
assert.notEqual(prices.priceInfo(legacy,0).tcg.productId,prices.priceInfo(legacy,1).tcg.productId);
assert(prices.priceInfo(legacy,0).tcg.marketPrice>0);
const cosmos=card('svp-042',printing([],{foil:'cosmos'}),printing(),printing([],{foil:'cosmos',size:'jumbo'}));
assert.equal(prices.priceInfo(cosmos,0).tcg.productId,512914);
assert.equal(prices.priceInfo(cosmos,1).tcg.marketPrice,undefined);
assert.equal(prices.priceInfo(cosmos,2).tcg.marketPrice,undefined);
assert.equal(prices.priceInfo(card('svp-042',printing([],{foil:'cosmos',pricing:{
  tcgplayer:{holofoil:{productId:999999}}
}}))).tcg.marketPrice,undefined);
const horizons=card('svp-191',printing(['horizons']),printing());
assert.equal(prices.priceInfo(horizons,0).tcg.productId,595036);
assert.equal(prices.priceInfo(horizons,1).tcg.marketPrice,undefined);
assert.match(promo.render(horizons),/Grand Adventure Collection[\s\S]+Announced promotion window/);
assert(promo.lookup(card('svp-500',printing(['horizons'],{size:'jumbo'}))).known);
assert(!promo.lookup(card('svp-500',printing(['horizons']))).known);
assert(promo.lookup(card('mep-Museum',printing([],{size:'jumbo'}))).known);
assert(!promo.lookup(card('mep-Museum',printing())).known);
assert.match(promo.render(card('mee-009',printing(['30th-anniversary']))),/Basic Energy release/);
assert.match(promo.render(card('bog-8',printing())),/Distribution exception/);
locale.edition='de';
assert.equal(promo.lookup(card('mep-Museum',printing([],{size:'jumbo',}))),null);
locale.edition='en';
assert(market.cards['swsh6-201']?.[2].holofoil,'Alt-art secret rares retain their exact number');
assert(market.cards['ex11-37'],'Numbered Delta Species Ditto artwork remains its own card');
for(const [id,product] of Object.entries({
  'ecard3-129':87497,'dp1-120':85206,'hgss2-90':85277,'hgss2-91':85276,
  'tk-ex-latia-8':88335,'tk-ex-latio-8':88336,'tk-hs-g-1':90001,
  'bw6-123':88648,'xy2-13':91146,'xy2-69':91206,'xy6-98':98134,'sm7-97':170922,
  'me06-094':726550,'me06-095':726722,'me06-132':728057
})){
  assert.equal(market.cards[id]?.[0],product,id+' must use the exact marketplace product');
}
const ledger=require('../docs/market-coverage.json');
const priced=new Set([...Object.keys(market.cards),...Object.keys(market.pokemonCenter),...Object.keys(market.printingQuotes)]);
assert.equal(priced.size,ledger.quotedCardEntries);
assert.equal(Object.values(market.printingQuotes).reduce((a,rows)=>a+Object.keys(rows).length,0),ledger.qualifiedPrintingQuotes);
console.log(JSON.stringify({result:'PASS',catalogEntries:catalog.rows.length,exceptions,pricedCards:priced.size,
  tested:'End-to-end helpers: catalog origin coverage, variant prices, stale marketplace IDs, jumbo, and edition isolation'}));
