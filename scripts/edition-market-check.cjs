const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),report=require('../docs/edition-market-coverage.json');
const ctx=vm.createContext({window:{COLLECTOR_LOCALE:{edition:'en'}}});
const read=file=>vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const research=path.join(root,'.artwork-research','editions'),cachedMarket=path.join(research,'market');
const batches=new Map(),links=new Map();
const readJSON=file=>JSON.parse(fs.readFileSync(file,'utf8'));
let cachedVerified=0;
if(fs.existsSync(cachedMarket)){
  for(const file of fs.readdirSync(cachedMarket).filter(file=>/^prices-\d+\.json$/.test(file))){
    const batch=readJSON(path.join(cachedMarket,file));
    for(const [set,cards] of Object.entries(batch.sets))batches.set(set,{cards,tcgplayer:batch.tcgplayer,cardmarket:batch.cardmarket});
  }
}
for(const [edition,stats] of Object.entries(report.editions)){
  read('data/edition-market/'+edition+'.js');
  const records=ctx.window.CARD_EDITION_MARKETS[edition],prices=Object.values(records);
  assert.equal(prices.length,stats.priced);
  assert.equal(prices.flatMap(row=>Object.values(row)).length,stats.variants);
  const cache=path.join(research,'price-targets-'+edition+'.json');
  const targets=fs.existsSync(cache)?readJSON(cache):null;
  for(const [id,quotes] of Object.entries(records)){
    if(targets)assert(Object.hasOwn(targets,id));
    const [set,card]=targets?.[id]||[];
    const batch=batches.get(set);
    if(batch&&!links.has(set)){
      const file=path.join(cachedMarket,'links-'+set.replaceAll('/','~')+'.json');
      if(fs.existsSync(file))links.set(set,readJSON(file));
    }
    for(const [variant,[currency,cents,day,product]] of Object.entries(quotes)){
      assert.equal(currency,edition==='ja'?'USD':'EUR');
      assert(Number.isSafeInteger(cents)&&cents>0&&Number.isSafeInteger(product)&&product>0);
      const provider=currency==='USD'?'tcgplayer':'cardmarket';
      assert(report.day[provider].includes(day));
      if(batch&&links.has(set)){
        assert.equal(batch[provider].day,day);
        assert.equal(Math.round(batch.cards[card][variant][provider].price*100),cents);
        assert.equal(links.get(set).cards[card].variants[variant][provider].product,product);
        cachedVerified++;
      }
    }
  }
}
read('data/market-fallback-data.js');
read('card-market.js');
const M=ctx.window.CARD_MARKET;
const chinese={id:'cc-30th-celebration-100',editionScan:{edition:'zh-cn'}};
const q=M.rawQuote(M.priceInfo(chinese,0,'zh-cn'));
assert.equal(q.currency,'EUR');
assert.equal(q.product,908278);
assert.equal(q.variant,'holo-30th-anniversary-stamp');
assert(report.day.cardmarket.includes(q.day));
for(const edition of ['en','ja','zh-tw','ko'])assert.equal(M.rawQuote(M.priceInfo(chinese,0,edition)),null);
const jp={id:'PMCG1-004',variants_detailed:[
  {type:'normal',size:'standard',subtype:'unlimited'},
  {type:'normal',size:'standard',subtype:'unlimited',stamp:['winner']},
  {type:'normal',size:'jumbo',subtype:'unlimited'},
  {type:'reverse',size:'standard',subtype:'unlimited'}
]};
assert.equal(M.rawQuote(M.priceInfo(jp,0,'ja')).product,575600);
for(const i of [1,2,3,4])assert.equal(M.rawQuote(M.priceInfo(jp,i,'ja')),null);
assert.equal(M.localizedQuotes(jp,'ja').length,2,'Other named printings should remain independently available');
assert.equal(M.rawQuote(M.priceInfo({id:'base1-4'},0,'nl')),null);
assert(M.rawQuote(M.priceInfo({id:'base1-4'},0,'en')).amount>0);
console.log(JSON.stringify({result:'PASS',quotedCardRecords:Object.values(report.editions).reduce((a,r)=>a+r.priced,0),cachedVerified,
  exactPricing:'edition isolation, non-holo and alternate printing boundaries, independent currency and source dates'}));
