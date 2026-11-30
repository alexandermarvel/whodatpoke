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
const numbered=require('./numbered-promo-releases.cjs');
const special=require('./special-release-records.cjs');
Object.assign(products,special.products);
Object.assign(cards,special.cards);
const numberedSources={
 xyp:'XY_Black_Star_Promos_(TCG)',smp:'SM_Black_Star_Promos_(TCG)',
 svp:'SVP_Black_Star_Promos_(TCG)',mep:'MEP_Black_Star_Promos_(TCG)'
};
const catalog=new Map();
for(const set of ['svp','mep','swshp','smp','basep','np','hgssp','dpp','bwp','P-A','xyp','bog','fut2020','xya','miscp','sve','mee']){
 const previous=path.join(cache,'catalog-'+set+'.json');
 const file=fs.existsSync(previous)?previous:path.join(root,'.artwork-research','sets','en',set+'.json');
 for(const c of JSON.parse(fs.readFileSync(file,'utf8')).cards)catalog.set(c.id,c);
}
const sourceProducts=JSON.parse(fs.readFileSync(path.join(cache,'products.json'),'utf8'));
const normalize=name=>name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replaceAll('&','and').replace(/[^a-z0-9]/g,'');
const promoName=(name,set)=>normalize(name.replace(set==='xyp'?/^M\s+|\s+BREAK$/gi:/^$/,'')
 .replace(/\s*(?:[- ](?:ex|gx|vmax|vstar|v)|\u2605)$/i,''));
const sourcePhotos=new Map();
for(const p of sourceProducts){
 if(p.language!=='ENGLISH'||p.tcg!=='Pokemon')continue;
 if(!fs.existsSync(path.join(root,'assets','products','cutouts',p.id+'-cutout.webp'))&&
    !fs.existsSync(path.join(root,'assets','promo-products',p.id+'.webp')))continue;
 const key=normalize(p.name.replace(/^Pokémon TCG:\s*/i,''));
 const matches=sourcePhotos.get(key)||[];
 matches.push(p.id);
 sourcePhotos.set(key,matches);
}
const mismatches=[], numberedCount={};
function distributionKind(title){
 if(/Prerelease|World Championships|Championship|Illustration Contest/i.test(title))return 'tournament';
 if(/Pokémon League/i.test(title))return 'league';
 if(/theatrical|cinema/i.test(title))return 'movie-giveaway';
 if(/reward|purchase|giveaway|launch event|campaign|midnight launch/i.test(title))return 'store-event';
 return 'retail-product';
}
for(const [set,rows] of Object.entries(numbered)){
 const source='https://bulbapedia.bulbagarden.net/wiki/'+numberedSources[set]+'#Card_list';
 numberedCount[set]=0;
 function route(title, stamps){
  const slug=encodeURIComponent(title.toLowerCase().replace(/\s+/g,'-'));
  const product='numbered-'+set+'-'+slug;
  if(!products[product]){
   const kind=distributionKind(title),photos=sourcePhotos.get(normalize(title));
   const channel={league:'Pokémon League',tournament:'Organized play', 'movie-giveaway':'Participating cinemas',
    'store-event':'Participating promotion locations','retail-product':'Retail product'}[kind];
   products[product]={name:title,kind,source,channel,historical:true,...(photos?.length===1?{photoId:photos[0]}:{})};
  }
  const kind=products[product].kind;
  const detail=kind==='retail-product'?'Distributed with this retail product.':
    stamps.includes('staff')?'Staff promotional printing distributed at the prerelease.':'Distributed through this promotion or event.';
  return {product,stamps:[stamps],printings:[{size:'standard'}],detail};
 }
 for(const [num,sourceName,title,extra] of rows){
  const id=set+'-'+num,card=catalog.get(id);
  if(!card||cards[id])continue;
  if(promoName(card.name,set)!==promoName(sourceName,set)){mismatches.push([id,card.name,sourceName]);continue;}
  const prerelease=/\b(?:Prerelease participation promo|Build & Battle Box)\b/i.test(title);
  const routes=title.split(' / ').map(product=>route(product,prerelease?['set-logo']:[]));
  if(extra)routes.push(route(extra[1],extra[0]==='staff'&&prerelease?['set-logo','staff']:[extra[0]]));
  cards[id]={routes,...(prerelease&&['xyp','smp'].includes(set)?{
   printingOptions:[{type:'holo',size:'standard',stamp:['set-logo']},
    ...(extra?.[0]==='staff'?[{type:'holo',size:'standard',stamp:['set-logo','staff']}]:[])]
  }:{})};
  numberedCount[set]++;
 }
}
for(const p of Object.values(products)){if(!p.photoId)continue;const original=sourceProducts.find(x=>x.id===p.photoId&&x.language==='ENGLISH'&&x.tcg==='Pokemon');assert(original,'Missing exact product photo '+p.photoId);p.photoSource=original.img_url;p.photoName=p.photoName||original.name;p.photoAttribution='Product identification photo · PokéData catalog';}
for(const [id,record] of Object.entries(cards)){assert(catalog.has(id),'Unknown card '+id);record.name=catalog.get(id).name;record.edition='en';record.identifierSource='https://api.tcgdex.net/v2/en/cards/'+id;}
// More detailed Pocket event/mission records are curated separately after source cross-checks.
const pocketFile=path.join(root,'scripts/pocket-source-records.cjs');if(fs.existsSync(pocketFile)){
  const pocket=require(pocketFile);Object.assign(products,pocket.products);
  for(const [id,record] of Object.entries(pocket.cards)){assert(catalog.has(id),'Unknown Pocket card '+id);cards[id]={...record,name:catalog.get(id).name,edition:'en',identifierSource:'https://api.tcgdex.net/v2/en/cards/'+id};}
}
const data={version:1,researched:'2026-11-22',products,cards};
fs.writeFileSync(path.join(root,'promo-origin-data.js'),'// Generated from reviewed source records by scripts/build-promo-origins.cjs.\nwindow.PROMO_ORIGIN_DATA='+JSON.stringify(data,null,2)+';\n');
console.log(JSON.stringify({products:Object.keys(products).length,cards:Object.keys(cards).length,numberedCount,mismatches,
 photos:Object.values(products).filter(p=>p.photoId).length}));
