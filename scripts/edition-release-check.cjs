const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),coverage=require('../docs/edition-release-coverage.json');
const locale={edition:'en',language:'en',t:v=>v,api:'https://api.tcgdex.net/v2/en'};
const ctx=vm.createContext({window:{COLLECTOR_LOCALE:locale,CARD_VIEW:{esc:String}},document:{addEventListener(){}},URL});
const read=name=>vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx);
for(const f of ['data/card-acquisition.js','promo-origin-data.js','promo-product-artwork.js','promo-origins.js','card-context.js'])read(f);
let localCount=0;
const photo=info=>{
  assert.match(info.source,/^https:\/\//);
  if(info.image.startsWith('assets/')){
    const header=fs.readFileSync(path.join(root,info.image)).subarray(0,12).toString('latin1');
    assert.match(header,/^RIFF....WEBP/s);
    localCount++;
  }else assert.match(info.image,/^https:\/\//);
};
for(const [edition,stat] of Object.entries(coverage)){
  read('data/edition-releases/'+edition+'.js');
  const {sets,cards}=ctx.window.CARD_EDITION_RELEASES[edition];
  const setData=Object.values(sets);
  assert.equal(setData.filter(s=>s.products?.length).length,stat.productSets);
  assert.equal(setData.filter(s=>s.origin).length,stat.standardRoutes);
  assert.equal(Object.keys(cards).length,stat.numberedPromos);
  for(const [id,{products=[],origin}] of Object.entries(sets)){
    assert(products.length<=4,edition+'/'+id);
    for(const p of products)photo(p);
    if(origin?.photo)photo(origin.photo);
  }
  for(const rows of Object.values(cards))for(const r of rows){
    assert.match(r.source,/^https:\/\//);
    if(r.photo)photo(r.photo);
  }
}
const context=(edition,id,set,variant,extra={})=>{
  locale.edition=edition;
  return ctx.window.CARD_CONTEXT.context({id,set:{id:set,name:set},variants_detailed:variant?[variant]:[],...extra});
};
const jp=context('ja','SV-P-060','SV-P').origin;
assert.equal(jp.kind,'promotion');
assert.equal(jp.alternatives.length,1);
assert.equal(jp.date,'2023-06-16');
assert.equal(context('ja','SV-P-060','SV-P',{stamp:['staff']}).origin.kind,'unknown');
assert.equal(context('ja','SV2a-004','SV2a').origin.packSize,7);
assert.equal(context('ko','SV2a-004','SV2a').origin.date,'2023-07-28');
assert.equal(context('zh-tw','SV2a-004','SV2a').origin.date,'2023-06-30');
assert.equal(context('ja','SV2a-004','SV2a',{stamp:['deck']}).origin.kind,'unknown');
assert.equal(context('ja','SV2a-004','SV2a',null,{editionScan:{edition:'ko'}}).origin.kind,'unknown');
assert.equal(context('de','base1-8','base1').origin.kind,'unknown','Never guess a booster origin for Base Set Machamp');
assert.equal(context('nl','base1-8','base1',{stamp:['1st-edition']}).origin.kind,'deck');
assert.equal(context('pt','svp-050','svp',{size:'jumbo'}).origin.kind,'promotion');
assert.equal(context('pt','sv03.5-063','sv03.5',{foil:'cosmos'}).origin.kind,'promotion');
assert.equal(context('pt','sv03.5-063','sv03.5',{type:'normal'}).origin.kind,'booster');
assert.equal(context('fr','svp-050','svp',{size:'jumbo'}).origin.kind,'unknown');
assert.equal(context('fr','P-A-014','P-A').promo.known,true);
assert.equal(context('zh-cn','cc-sv-chinese-promos-067','cc-sv-chinese-promos').origin.date,'2025-08-22');
assert.equal(context('zh-cn','cc-30th-celebration-100','cc-30th-celebration').origin.artwork.id,'cn-30-pack');
assert.equal(context('zh-cn','not-real','no-verified-set').origin.kind,'unknown');
console.log(JSON.stringify({result:'PASS',editions:Object.keys(coverage).length,localPhotoReferences:localCount}));
