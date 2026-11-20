// Build the English showcase from cached product metadata and verified distribution records.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
global.window = {};
for (const file of ['archive-data','expansion-product-data','promo-origin-data','promo-product-artwork','data/card-acquisition','card-artwork-data']) {
  require(path.join(root, file + '.js'));
}
const read = name => fs.readFileSync(path.join(root,'.artwork-research',name),'utf8');
const products = JSON.parse(read('booster-pokedata-products.json')).filter(p => p.tcg === 'Pokemon' && p.language === 'ENGLISH');
const sourceSets = JSON.parse(read('booster-pokedata-sets.html').match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1])
  .props.pageProps.setInfoArr.filter(s => s.tcg === 'Pokemon' && s.language === 'ENGLISH');
const byId = new Map(products.map(p => [p.id,p]));
const johtoBox = byId.get(3365);
johtoBox.source = 'https://www.pokemon.com/uk/pokemon-tcg/product-gallery/legends-of-johto-gx-collection/';
// The original catalog image for this SKU is an explicit no-photo placeholder.
johtoBox.img_url = 'https://img.ricardostatic.ch/images/d7c8be1f-e2f3-4a90-a120-e4d783f98fe8/t_1000x750/pokemon-legends-of-johto-gx-collection-sealed';
const rumbleBox = {id:1000001,name:'Pokémon TCG: Rumble Game',source:'https://loosepacks.com/products/tcg-rumble-game-box',
  img_url:'https://loosepacks.com/cdn/shop/files/Untitled-1_-_2025-09-05T185954.163.png?v=1757113218&width=700'};
const existing = window.EXPANSION_PRODUCT_DATA;
const origins = window.PROMO_ORIGIN_DATA;
const acquisition = window.CARD_ACQUISITION_DATA;
const unavailable = new Set([8873,2953]);
const exclusionsFile = path.join(root,'.artwork-research','expansion-photo-exclusions.json');
if (fs.existsSync(exclusionsFile)) JSON.parse(fs.readFileSync(exclusionsFile)).forEach(id => unavailable.add(id));
const normalize = s => s.toLowerCase().normalize('NFKD').replaceAll('&',' and ').replace(/[^a-z0-9]/g,'');
const aliases = {base1:'Base Set Unlimited',ecard1:'Expedition',ex1:'Ruby and Sapphire',bw1:'Black and White',xy1:'XY Base',sv01:'Scarlet & Violet Base','sv03.5':'Pokemon Card 151'};
const parentSets = {
  exu:'ex10','swsh4.5sv':'swsh4.5',cel25cc:'cel25',swsh9tg:'swsh9',swsh10tg:'swsh10',swsh11tg:'swsh11',
  swsh12tg:'swsh12','swsh12.5gg':'swsh12.5',sma:'sm115',rc:'bw11',sve:'sv01',mee:'me01'
};
const priority = ['etb','pin-collection','premium-collection','upc','spc','collection-box','tin','blister','deck',
  'enhanced-box','booster-bundle','booster-box','booster-pack'];
const fallback = new Set(['booster-bundle','booster-box','booster-pack']);
const contents = 'https://bulbapedia.bulbagarden.net/wiki/Box_topper';
const promos = new Map();
function recordPromo(id,name,cardId,source,fields = {}) {
  const options = promos.get(id) || [];
  if (!options.some(item => item.cardId === cardId && item.name === name)) options.push({name,cardId,source,...fields});
  promos.set(id, options);
}
const physicalSets = window.CARD_ARCHIVE.eras.flatMap(era => era.sets).filter(set => !(set.id in acquisition.digital));
const localChecklists = new Map();
for (const set of physicalSets) {
  const file = path.join(root,'.artwork-research','sets','en',set.id + '.json');
  if (fs.existsSync(file)) localChecklists.set(set.id, JSON.parse(fs.readFileSync(file,'utf8')).cards);
}
const cardIndex = new Map([...localChecklists.values()].flat().map(card => [card.id,card]));
const setIds = [...localChecklists.keys()].sort((a,b) => b.length - a.length);
const promoSetProducts = new Map();
for (const [id,card] of Object.entries(origins.cards)) {
  const setId = setIds.find(setId => id.startsWith(setId + '-'));
  if (!setId) continue;
  for (const route of card.routes) {
    const product = origins.products[route.product];
    const p = byId.get(product?.photoId);
    if (!p || !['sealed-product','event-collection'].includes(product.kind)) continue;
    const stamped = route.stamps?.some(stamps => !stamps.length) ? false : !!route.stamps?.length;
    // A gallery photo of a regular card must not stand in for a stamped printing.
    if (stamped) continue;
    recordPromo(p.id,card.name || cardIndex.get(id)?.name,id,product.source,{
      image:card.artwork?.image || window.CARD_ARTWORK_DATA.cards.en[id]?.thumb ||
        (cardIndex.get(id)?.image ? cardIndex.get(id).image + '/low.webp' : '')
    });
    const ids = promoSetProducts.get(setId) || new Set();
    ids.add(p.id);
    promoSetProducts.set(setId, ids);
  }
}
const separateBoxPromos = [
  [2037,'N’s Reshiram','sv09-167','https://www.pokemon.com/uk/pokemon-news/pokemon-tcg-scarlet-violet-journey-together-product-showcase','stamped-reshiram'],
  [2125,'Bulbasaur','me01-133','https://bulbapedia.bulbagarden.net/wiki/Mega_Evolution_TCG_Series_merchandise#Mega_Evolution_Booster_Display_Boxes','stamped-bulbasaur'],
  [490,'Charizard',null,contents,'legendary-charizard'],
  [492,'Alakazam',null,contents,'expedition-alakazam'],
  [494,'Espeon',null,contents,'aquapolis-espeon'],
  [496,'Charizard',null,contents,'skyridge-charizard']
];
for (const [id,name,cardId,source,asset] of separateBoxPromos) {
  const file = 'assets/product-promos/' + asset + '.webp';
  recordPromo(id,name,cardId,source,{image:fs.existsSync(path.join(root,file)) ? file : '',boxTopper:true,
    sample:[490,492,494,496].includes(id)});
}
const verifiedRetailPromos = [
  [3115,'Regirock','xyp-XY49','https://bulbapedia.bulbagarden.net/wiki/Regirock_(XY_Promo_49)','assets/product-promos/roaring-regirock.webp'],
  [8932,'Zarude','mep-088','https://www.pokemon.com/uk/news/pokemon-tcg-mega-evolution-pitch-black-product-showcase','assets/card-artwork/en/mep-088-thumb.webp'],
  [9021,'Kyogre','mep-117','https://www.pokemon.com/us/news/pokemon-tcg-mega-evolution-delta-reign-product-showcase','assets/product-promos/delta-kyogre.webp'],
  [3365,'Raikou GX','smp-SM121',johtoBox.source,cardIndex.get('smp-SM121')?.image + '/low.webp'],
  [155,'Charizard GX','smp-SM195','https://www.pokemon.com/us/pokemon-tcg/detective-pikachu/card-availability/',cardIndex.get('smp-SM195')?.image + '/low.webp'],
  [156,'Greninja GX','smp-SM197','https://www.pokemon.com/us/pokemon-tcg/detective-pikachu/card-availability/',cardIndex.get('smp-SM197')?.image + '/low.webp'],
  [7281,'Machamp','base1-8',acquisition.cards['base1-8'].source,cardIndex.get('base1-8')?.image + '/low.webp']
];
for (const [id,name,cardId,source,image] of verifiedRetailPromos) {
  recordPromo(id,name,cardIndex.has(cardId) ? cardId : null,source,{image:/^https:\/\//.test(image) || fs.existsSync(path.join(root,image)) ? image : ''});
}
const vintage = {'ex4-96':'Absol','ex5-102':'Groudon','ex6-113':'Charmander','ex7-110':'Charmeleon','ex8-108':"Rocket’s Raikou ex",
  'ex9-107':"Farfetch’d",'ex10-116':"Rocket’s Persian ex",'ex11-114':'Azumarill','ex12-93':'Pikachu δ','ex13-111':'Mew'};

function family(p) {
  const n = p.name;
  if (/(?:\bcase\b(?!\s+file\b)|\bset of\b|art bundle|half booster|build\s*(?:&|and)\s*battle|prerelease kit|\bstadium\b|sleeved|loose|\bempty\b|\brevised base set reprint run\b)/i.test(n)) return '';
  if (p.type === 'BATTLEBOX' || p.type === 'DECK' || p.type === 'STARTERSET') return '';
  if (/enhanced booster (?:box|display)/i.test(n) && promos.has(p.id)) return 'enhanced-box';
  if (p.type === 'BOOSTERBOX' || /booster (?:box|display)/i.test(n)) return 'booster-box';
  if (/\bbooster bundle\b/i.test(n)) return 'booster-bundle';
  if (p.type === 'ELITETRAINERBOX' || /elite trainer box/i.test(n)) return 'etb';
  if (/ultra.?premium/i.test(n)) return 'upc';
  if (/super.?premium/i.test(n)) return 'spc';
  if (/pin collection|pin.*blister/i.test(n) || p.type === 'PINCOLLECTION') return 'pin-collection';
  if (/premium collection|premium box/i.test(n)) return 'premium-collection';
  if (p.type === 'COLLECTIONCHEST' || /collector chest/i.test(n)) return 'collection-box';
  if (p.type === 'TIN' && !/display|bundle/i.test(n)) return 'tin';
  if (/\bcase file\b/i.test(n) && p.type !== 'BLISTERPACK') return 'collection-box';
  if (p.type === 'COLLECTIONBOX' || (['SPECIALBOX','SPECIALPACK','SPECIALSET'].includes(p.type) && /collection|box|pack/i.test(n))) return 'collection-box';
  if (p.type === 'BLISTERPACK' && !/display|bundle/i.test(n)) return 'blister';
  if (p.type === 'BOOSTERPACK' && !/sample|fun pack|mini booster|partner pack|code card/i.test(n)) return 'booster-pack';
  return '';
}
const ranks = new Map(priority.map((type,index) => [type,index]));
function select(candidates) {
  candidates.sort((a,b) => {
    const score = p => (fallback.has(p.type) ? 100 : 0) + (p.promos?.length ? -35 : 0)
      + (p.promos?.some(promo => promo.boxTopper) ? -22 : 0) + ranks.get(p.type)
      + (/pokemon center/i.test(p.name) ? 3 : 0) + (/single|checklane|costco|assorted/i.test(p.name) ? 2 : 0);
    return score(a) - score(b) || a.name.localeCompare(b.name);
  });
  const groups = new Set();
  const first = [];
  const extra = [];
  for (const p of candidates) {
    const group = p.type === 'enhanced-box' ? 'topper-box' : p.type;
    if (groups.has(group)) extra.push(p);
    else { groups.add(group); first.push(p); }
  }
  const primary = first.filter(p => !fallback.has(p.type));
  const promoIds = new Set(primary.flatMap(p => (p.promos || []).map(promo => promo.cardId)));
  const additional = extra.filter(p => {
    if (fallback.has(p.type) || /pokemon center.*elite trainer box/i.test(p.name)) return false;
    const distinctPromo = p.promos?.some(promo => promo.cardId && !promoIds.has(promo.cardId));
    if (distinctPromo) p.promos.forEach(promo => promoIds.add(promo.cardId));
    return distinctPromo || ['pin-collection','premium-collection','collection-box','tin','deck'].includes(p.type);
  });
  return [...primary,...additional,
    ...first.filter(p => fallback.has(p.type))].slice(0,4);
}
function toProduct(p,type,contextualPromo) {
  if (!p || !(p.img_url?.startsWith('https://pokemonproductimages.pokedata.io/') || p === rumbleBox || p === johtoBox) || unavailable.has(p.id) || !type) return null;
  const known = promos.get(p.id) || [];
  const linked = contextualPromo ? known.filter(promo => promo.cardId?.startsWith(contextualPromo + '-')) : known;
  const local = window.PROMO_PRODUCT_ARTWORK[p.id]?.image;
  return {id:p.id,name:p.name,type,image:p.img_url,source:p.source || 'https://www.pokedata.io/product/'+encodeURIComponent(p.name),sourceSetId:p.set_id,
    ...(local ? {localImage:local} : {}), ...(linked.length ? {promos:linked.slice(0,4)} : {})};
}
const sets = {};
for (const set of physicalSets) {
  if (parentSets[set.id]) continue;
  const info = acquisition.sets[set.id];
  const pack = byId.get(info?.photo);
  const matched = sourceSets.filter(source => normalize(source.name) === normalize(aliases[set.id] || set.name));
  const old = existing.sets[set.id];
  const sourceSetId = matched.length === 1 ? matched[0].id : old?.sourceSetId || (info?.kind === 'booster' ? pack?.set_id : null);
  const local = localChecklists.get(set.id) || [];
  const special = local.find(card => Object.hasOwn(vintage,card.id));
  const candidates = [];
  const used = new Set();
  const add = (p,type,context) => {
    const entry = toProduct(p,type,context);
    if (entry && !used.has(entry.id)) { candidates.push(entry); used.add(entry.id); }
  };
  if (sourceSetId) {
    for (const p of products.filter(p => p.set_id === sourceSetId)) {
      const kind = family(p);
      if (special && kind === 'booster-box') {
        recordPromo(p.id,vintage[special.id],special.id,contents,{image:special.image ? special.image + '/low.webp' : '',boxTopper:true});
      }
      add(p,promos.get(p.id)?.some(promo => promo.boxTopper) && kind === 'booster-box' ? 'enhanced-box' : kind);
    }
  }
  // These are the original standalone products for these checklist releases.
  for (const [id,type] of ({xy0:[[7262,'deck'],[7263,'deck'],[7264,'deck']],
    '2022swsh':[[2048,'booster-pack']], '2023sv':[[2049,'booster-pack']],base1:[[7281,'deck']]}[set.id] || [])) add(byId.get(id),type);
  if (set.id === 'ru1') add(rumbleBox,'collection-box');
  if (set.id === 'svp' || set.id === 'sv10') add(byId.get(2076),'premium-collection');
  for (const id of promoSetProducts.get(set.id) || []) {
    const p = byId.get(id);
    add(p,family(p),set.id);
  }
  const packType = {deck:'deck',collection:'collection-box',promotion:'booster-pack',prize:'booster-pack',booster:'booster-pack'}[info?.kind];
  add(pack,packType);
  for (const id of new Set(Object.values(info?.deckPhotos || {}))) add(byId.get(id),'deck');
  if (candidates.length) {
    const shelf = select(candidates);
    sets[set.id] = {name:set.name,sourceSetId,products:shelf};
  }
}
for (const [id,parent] of Object.entries(parentSets)) {
  if (sets[parent] && physicalSets.some(set => set.id === id)) sets[id] = {parent};
}
const manifest = {retrieved:existing.retrieved,edition:'en',source:'https://www.pokedata.io/api/products',sets};
if (process.argv.includes('--write')) {
  fs.writeFileSync(path.join(root,'expansion-product-data.js'),
    '// Generated by scripts/refresh-expansion-products.cjs. Product identities and distribution sources.\nwindow.EXPANSION_PRODUCT_DATA = '+JSON.stringify(manifest)+';\n');
  const missing = physicalSets.filter(set => !sets[set.id]).map(set => [set.id,set.name]);
  const units = Object.values(sets).flatMap(set => set.products || []);
  console.log(JSON.stringify({sets:Object.keys(sets).length,products:units.length,unique:new Set(units.map(p => p.id)).size,
    newPhotos:new Set(units.filter(p => !p.localImage && !fs.existsSync(path.join(root,'assets/products/source',p.id+'.webp'))).map(p => p.id)).size,
    withPromo:units.filter(p => p.promos?.length).length,missing}));
} else console.log(JSON.stringify(manifest));
