const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const locale={edition:'en',language:'en',t:s=>s,editions:{ja:{language:'ja'},fr:{language:'fr'},en:{language:'en'}}};
const ctx=vm.createContext({window:{COLLECTOR_LOCALE:locale},document:{addEventListener(){}},URL});
const read=f=>vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
for(const f of ['data/by-pokemon/pokedex.js','data/by-pokemon/products.js','data/card-acquisition.js',
  'data/card-pull-studies.js','data/card-rarity-en.js','card-rarity.js','promo-origin-data.js','promo-origins.js','card-context.js',
  'data/edition-releases/ja.js','data/edition-releases/fr.js','pokemon-product-spotlight.js'])read(f);
const W=ctx.window,dex=W.POKEMON_CARD_DEX,app=W.POKEMON_SPOTLIGHT;
for(let i=0;i<Math.ceil(dex.species.length/128);i++)read(`data/by-pokemon/cards-${i}.js`);
const coverage={total:dex.species.length,featured:0,boosterOnly:0,unverified:[]};
function cardsByPokemon(id){
  return (W.POKEMON_CARD_INDEX[Math.floor((id-1)/128)]?.[id]||[]).map(([id,name,localId,key])=>{
    const [set,date]=dex.sets[key]||[];
    return {id,name,localId,set:{id:key,name:set,date}};
  });
}
for(const pokemon of dex.species){
  const rows=app.itemsFor(pokemon,cardsByPokemon(pokemon.id));
  assert(rows.length<=5);
  assert.equal(new Set(rows.map(p=>p.id)).size,rows.length);
  for(const row of rows){
    if(row.image.startsWith('assets/'))assert(fs.existsSync(path.join(root,row.image)),row.image);
    else assert.equal(new URL(row.image).protocol,'https:');
    assert.equal(new URL(row.source).protocol,'https:');
    if(row.relation==='pack')assert.equal(row.type,'pack');
  }
  if(!rows.length)coverage.unverified.push(pokemon.names.en);
  else if(rows.every(r=>r.relation==='pack'))coverage.boosterOnly++;
  else coverage.featured++;
}
const species=id=>dex.species.find(p=>p.id===id);
const charizard=app.itemsFor(species(6));
assert.deepEqual(Array.from(charizard,p=>p.id),['en-2154','en-1951','en-1370','en-1523','en-27']);
assert.equal(charizard[1].buy,'https://www.tcgplayer.com/product/560625');
assert(app.itemsFor(species(4)).some(p=>p.id==='en-1951'&&p.relation==='included'),'The fixed Charmander card is included');
assert(!app.itemsFor(species(151)).some(p=>/mewtwo/i.test(p.title)&&p.relation==='featured'&&!/\bmew\b/i.test(p.title)));
const randomOnly=dex.species.find(p=>!W.POKEMON_PRODUCT_SPOTLIGHT.data.en[p.id]&&app.itemsFor(p,cardsByPokemon(p.id)).length);
assert(randomOnly);
assert(app.itemsFor(randomOnly,cardsByPokemon(randomOnly.id)).every(p=>p.relation==='pack'));
locale.edition='ja';
assert(app.itemsFor(species(6)).every(p=>p.id.startsWith('ja-')));
assert(app.itemsFor(species(4),[{id:'SV-P-060'}]).some(p=>p.id==='ja-151-poke-ball'&&p.relation==='included'));
assert(!app.itemsFor(species(68),[{id:'base1-8',set:{id:'base1'}}]).some(p=>p.relation==='pack'));
locale.edition='fr';
assert(app.itemsFor(species(143),[{id:'svp-051'}]).some(p=>p.relation==='included'));
assert(!app.itemsFor(species(6)).some(p=>p.id.startsWith('en-')));
console.log(JSON.stringify({result:'PASS',...coverage}));
