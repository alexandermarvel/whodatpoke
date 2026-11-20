// Behavioral checks for the historical boundaries most likely to mislead a collector.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),ctx={window:{COLLECTOR_LOCALE:{edition:'en'}},document:{addEventListener(){}},URL};vm.createContext(ctx);
for(const file of ['promo-origin-data.js','promo-product-artwork.js','promo-origins.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const {lookup,prepare}=ctx.window.PROMO_ORIGINS,data=ctx.window.PROMO_ORIGIN_DATA;
const fixtures=require('./fixtures/legacy-promo-records.json').records,printings=require('./fixtures/legacy-promo-printings.json').records;
const load=id=>structuredClone(fixtures['en/cards/'+id]||printings[id]);
const names=(id,v=0)=>lookup(load(id),v).routes.map(r=>r.product).join(',');
assert.equal(names('basep-51',0),'wotc-np-2002');assert.equal(names('basep-51',1),'wotc-pcny-2002');
assert.equal(names('basep-24',0),'wotc-world-2000');assert.equal(names('basep-24',1),'wotc-create-card');
assert.equal(names('basep-1',1),'wotc-jungle-pikachu');assert.equal(names('basep-1',3),'wotc-grey-star');assert.equal(names('basep-1',2),'','Do not assign the Portuguese World Collection Pikachu to the English League');
assert.equal(names('np-1',0),'np-power-2003');assert.equal(names('np-1',1),'np-ruby-challenge');assert.equal(names('np-1',2),'np-kzone');
assert.equal(names('hgssp-HGSS10',0),'hg-col-knockout');assert.equal(names('hgssp-HGSS10',1),'hg-unleashed-lati');
assert.equal(names('dpp-DP24',0),'dp-darkrai-box');assert.equal(names('dpp-DP24',1),'dp-darkrai-box');assert.equal(names('dpp-DP24',2),'dp-darkrai-dvd');
assert.equal(names('dpp-DP40',2),'dp-regigigas-dvd');
assert.equal(names('dpp-DP16',1),'dp-countdown');assert.equal(names('basep-8',1),'wotc-gotta-mew');assert.equal(names('basep-11',0),'wotc-eevee-rally');
assert.equal(names('bwp-BW33',0),'bw-next-destinies');assert.equal(names('bwp-BW33',1),'bw-dark-stage1');
assert.equal(names('bwp-BW34',1),'bw-dark-stage2');assert.equal(names('bwp-BW60',1),'bw-keldeo-dvd');assert.equal(names('bwp-BW80',1),'bw-druddigon-deoxys');
const injected=load('bwp-BW33');injected.variants_detailed[0].pricing={tcgplayer:{normal:{marketPrice:999}}};const prepared=prepare(injected);
assert.equal(prepared.variants_detailed.length,2);assert(!prepared.variants_detailed.some(v=>v.pricing),'Placeholder price must never migrate to a different foil');assert.equal(injected.variants_detailed.length,1,'Original catalog must remain intact');
const realVariant=load('np-1');assert.equal(prepare(realVariant),realVariant,'Do not overwrite a real catalog variant');
assert(!lookup(load('np-36')).known);assert.match(lookup(load('np-36')).reason,/2006.*2010/);
for(const id of ['bwp-BW77','bwp-BW78','dpp-DP54','dpp-DP55']){const info=lookup(load(id));assert(!info.known);assert.equal(info.routes.length,0);assert(info.reason);}
ctx.window.COLLECTOR_LOCALE.edition='fr';assert(!lookup(load('basep-1')).known);assert.equal(prepare(injected),injected);ctx.window.COLLECTOR_LOCALE.edition='en';
const coverage=[];for(const set of ['basep','np','hgssp','dpp','bwp']){
 const catalog=fixtures['en/sets/'+set],row={set,reviewed:0,issuedOrigins:0,exceptions:0,variantGaps:[]};
 for(const {id} of catalog.cards){assert(data.cards[id],'Missing reviewed card '+id);row.reviewed++;if(data.cards[id].status){row.exceptions++;continue;}row.issuedOrigins++;const card=prepare(load(id));card.variants_detailed.forEach((v,i)=>{if(!lookup(card,i).known)row.variantGaps.push({id,variant:i,stamp:v.stamp||[],subtype:v.subtype||null});});}
 coverage.push(row);
}
const reportDir=path.join(root,'.promo-research');fs.mkdirSync(reportDir,{recursive:true});fs.writeFileSync(path.join(reportDir,'legacy-coverage-report.json'),JSON.stringify(coverage,null,2));
console.log(JSON.stringify({result:'PASS',coverage,checks:'Exact stamp/finish/size origins; placeholder quote isolation; regional-language boundaries; cancelled cards; catalog year conflict'}));
