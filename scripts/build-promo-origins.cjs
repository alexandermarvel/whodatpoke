// Build reviewed records. No website traffic or source matching happens in the browser.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'.promo-research'),{products,cards}=require('./promo-source-records.cjs');
const legacy=require('./legacy-extra-promo-records.cjs');
for(const [key,value] of Object.entries(legacy.products)){assert(!products[key],'Duplicate product '+key);products[key]=value;}
for(const [key,value] of Object.entries(legacy.cards)){assert(!cards[key],'Duplicate card '+key);cards[key]=value;}
const swsh=require('./swsh-final-promo-source-records.cjs');
for(const [key,value] of Object.entries(swsh.products)){assert(!products[key],'Duplicate product '+key);products[key]=value;}
for(const [key,value] of Object.entries(swsh.cards)){
 const existing=cards[key];cards[key]=existing?{...existing,...value,routes:[...existing.routes,...value.routes]}:value;
}
for(const [key,printings] of Object.entries(swsh.restrictions))for(const route of cards[key].routes)route.printings=printings;
const catalog=new Map();for(const set of ['svp','mep','swshp','smp','basep','np','hgssp','dpp','bwp','P-A'])for(const c of JSON.parse(fs.readFileSync(path.join(cache,'catalog-'+set+'.json'),'utf8')).cards)catalog.set(c.id,c);
const sourceProducts=JSON.parse(fs.readFileSync(path.join(cache,'products.json'),'utf8'));
for(const p of Object.values(products)){if(!p.photoId)continue;const original=sourceProducts.find(x=>x.id===p.photoId&&x.language==='ENGLISH'&&x.tcg==='Pokemon');assert(original,'Missing exact product photo '+p.photoId);p.photoSource=original.img_url;p.photoName=p.photoName||original.name;p.photoAttribution='Product identification photo · PokéData catalog';}
for(const [id,record] of Object.entries(cards)){assert(catalog.has(id),'Unknown card '+id);record.name=catalog.get(id).name;record.edition='en';record.identifierSource='https://api.tcgdex.net/v2/en/cards/'+id;}
// More detailed Pocket event/mission records are curated separately after source cross-checks.
const pocketFile=path.join(root,'scripts/pocket-source-records.cjs');if(fs.existsSync(pocketFile)){
  const pocket=require(pocketFile);Object.assign(products,pocket.products);
  for(const [id,record] of Object.entries(pocket.cards)){assert(catalog.has(id),'Unknown Pocket card '+id);cards[id]={...record,name:catalog.get(id).name,edition:'en',identifierSource:'https://api.tcgdex.net/v2/en/cards/'+id};}
}
const data={version:1,researched:'2026-11-17',products,cards};
fs.writeFileSync(path.join(root,'promo-origin-data.js'),'// Generated from reviewed source records by scripts/build-promo-origins.cjs.\nwindow.PROMO_ORIGIN_DATA='+JSON.stringify(data,null,2)+';\n');
console.log(JSON.stringify({products:Object.keys(products).length,cards:Object.keys(cards).length,sets:[...new Set(Object.keys(cards).map(id=>catalog.get(id).id.slice(0,-catalog.get(id).localId.length-1)))],photos:Object.values(products).filter(p=>p.photoId).length}));
