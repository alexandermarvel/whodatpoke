const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),c={window:{}};vm.createContext(c);for(const file of ['promo-origin-data.js','promo-product-artwork.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c);
const data=c.window.PROMO_ORIGIN_DATA,images=c.window.PROMO_PRODUCT_ARTWORK;let routes=0,sourceMatched=0;
for(const [id,record] of Object.entries(data.cards)){
 assert(record.name&&record.edition==='en');assert(record.identifierSource.endsWith('/'+id));
 for(const note of record.printingNotes||[]){assert(['unissued','edition-exception','distribution-exception','research-pending'].includes(note.status));assert(note.reason&&note.stamps?.length&&note.printings?.length&&note.evidence?.length,'Unqualified printing note '+id);for(const e of note.evidence)assert(e.label&&e.url.startsWith('https://'));}
 for(const printing of record.additionalPrintings||[])assert(printing.type&&printing.size&&!printing.pricing&&!printing.thirdParty,'Editorial variants must not inherit prices or marketplace IDs');
 if(record.status){assert(['unissued','edition-exception','distribution-exception'].includes(record.status));assert(record.reason&&record.evidence?.length);assert.equal(record.routes.length,0,'Do not invent acquisition routes for an exception');continue;}
 assert(record.routes.length);
 const keys=new Set();for(const route of record.routes){routes++;const key=JSON.stringify([route.product,route.stamps,route.printings]);assert(!keys.has(key),'Duplicate route '+id);keys.add(key);const p=data.products[route.product];assert(p&&p.name&&p.kind&&p.source.startsWith('https://'));assert(route.detail&&route.stamps?.length);
  if(p.kind==='sealed-product'){assert(p.date?/^\d{4}-\d{2}-\d{2}$/.test(p.date):p.historical&&(p.period||p.launchDateUnverified),'Unqualified date gap: '+p.name);assert(!p.endDate,'Do not invent a retail end date');if(!p.historical)assert(p.photoId,'Missing modern product photo: '+p.name);}
  if(p.photoId){assert(images[p.photoId]?.image,'Missing original product photo: '+p.name);assert(fs.existsSync(path.join(root,images[p.photoId].image)));}
  if(p.image)assert(fs.existsSync(path.join(root,p.image)),'Missing archival reference image');
  for(const evidence of [...(p.evidence||[]),...(record.evidence||[])])assert(evidence.label&&evidence.url.startsWith('https://'));
  const sourceFile=path.join(root,'.promo-research','event-'+p.source.split('/').at(-1)+'.html');
  if(id.startsWith('P-A-')&&fs.existsSync(sourceFile)){const html=fs.readFileSync(sourceFile,'utf8'),numbers=[...html.matchAll(/Promo-A<\/a><br\s*\/?>\s*(\d+)\s*\/\s*P-A/g)].map(m=>Number(m[1]));assert(numbers.includes(Number(id.slice(4))),'Event source does not list '+id+' '+p.source);sourceMatched++;}
 }
}
assert.equal(Object.keys(data.cards).filter(k=>k.startsWith('P-A-')).length,100);
assert.equal(data.products['cynthia-garchomp'].date,'2025-06-13');assert.equal(data.cards['svp-204'].routes[0].product,'cynthia-garchomp');
assert(data.cards['svp-044'].routes.some(r=>r.stamps.some(s=>s.includes('pokemon-center'))));
assert.equal(data.cards['smp-SM211'].routes[0].product,'hidden-tin-Charizard');
assert.equal(data.cards['swshp-SWSH120'].routes[0].product,'marnie');
console.log(JSON.stringify({result:'PASS',cards:Object.keys(data.cards).length,products:Object.keys(data.products).length,routes,cachedSourceRoutesMatched:sourceMatched,physicalPhotos:Object.keys(images).length}));
