const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),report=require('../docs/edition-retail-coverage.json');
const ctx=vm.createContext({window:{COLLECTOR_LOCALE:{edition:'nl'}}});
const load=file=>vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const totals={cards:0,offers:0};
for(const [edition,counts] of Object.entries(report.editions)){
  load('data/edition-retail/'+edition+'.js');
  const index=ctx.window.CARD_EDITION_RETAIL[edition],entries=Object.entries(index);
  const crosswalk=path.join(root,'.artwork-research','editions','price-targets-'+edition+'.json');
  const targets=fs.existsSync(crosswalk)?JSON.parse(fs.readFileSync(crosswalk,'utf8')):null;
  assert.equal(entries.length,counts.cards);
  assert.equal(entries.flatMap(([,rows])=>rows).length,counts.offers);
  for(const [id,rows] of entries){
    if(targets)assert(Object.hasOwn(targets,id),edition+'/'+id);
    assert(rows.length>=1&&rows.length<=8);
    assert.equal(new Set(rows.map(row=>row[4])).size,rows.length);
    for(const [seller,currency,cents,day,url,condition,printing] of rows){
      assert(seller);
      assert.match(currency,/^(USD|EUR|BRL)$/);
      assert(Number.isSafeInteger(cents)&&cents>0);
      assert.equal(new Date(day).toISOString().slice(0,10),day);
      assert.equal(new URL(url).protocol,'https:');
      assert.equal(typeof condition,'string');
      assert(printing);
    }
  }
  totals.cards+=counts.cards;
  totals.offers+=counts.offers;
}
load('data/market-fallback-data.js');
load('card-market.js');
const M=ctx.window.CARD_MARKET;
for(const [edition,id,currency,amount] of [['nl','base3-50','EUR',2.5],['ru','xy2-2','USD',9.99],
  ['pt','sv03.5-025','BRL',28.75],['pt','mep-038','BRL',119],
  ['de','sv03.5-199','EUR',349.99],['ko','SV2a-003','EUR',0.9],
  ['pt','me06-106','BRL',35],['pt','30th-132','BRL',64.9],
  ['de','me02.5-224','EUR',7.59],['fr','30th-146','EUR',4],['nl','base3-33','EUR',4],
  ['pt','sv08-219','BRL',130],['de','sv08-237','EUR',132.09],['ko','cc-abyss-eye-117','USD',52.1]]){
  const card={id,editionScan:{edition}},market=M.priceInfo(card,0,edition),ask=M.displayQuote(card,market,edition);
  assert.equal(M.rawQuote(market),null,'Seller ask must not become a raw market quote');
  assert.equal(ask.basis,'seller-ask');
  assert.equal(ask.currency,currency);
  assert.equal(ask.amount,amount);
  assert.equal(M.retailAsks(card,'en').length,0);
  assert.equal(M.retailAsks({...card,editionScan:{edition:'zh-cn'}},edition).length,0);
  const verified={amount:100,currency};
  assert.equal(M.displayQuote(card,{localized:verified},edition),verified);
  for(const direction of ['price-desc','price-asc']){
    assert(M.compareQuotes(verified,ask,direction)<0,'Market quotes stay separate in both sorts');
    assert(M.compareQuotes(ask,null,direction)<0);
  }
}
console.log(JSON.stringify({result:'PASS',...totals,editions:Object.keys(report.editions).length}));
