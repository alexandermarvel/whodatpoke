// Verify catalog identities against product metadata before joining dated TCGCSV quotes.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const cache = path.join(root,'.artwork-research');
const history = path.join(root,'.history-cache');
const read = name => JSON.parse(fs.readFileSync(path.join(cache,name),'utf8'));
const bulk = read('market-products.json');
const crosswalk = read('price-crosswalk.json').cards;
const audit = read('audit-en.json');
const manual = require('../data/artwork-manual-matches.json');
const artwork = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'card-artwork-data.js'),'utf8'),artwork);
vm.runInNewContext(fs.readFileSync(path.join(root,'promo-origin-data.js'),'utf8'),artwork);
const recovered = artwork.window.CARD_ARTWORK_DATA.cards.en;
const promoRecords = artwork.window.PROMO_ORIGIN_DATA.cards;
const products = new Map(bulk.products.map(product => [product.productId,product]));
const groups = new Map(bulk.sets.map(set => [set.setId,set.name]));
const finishes = ['normal','holofoil','reverseholofoil','unlimited','unlimitedholofoil','1stedition','1steditionnormal','1steditionholofoil'];
const aliases = {
  miscp:[2374], basep:[1418], ecard1:[1375], bog:[1455], exu:[1398], dpp:[1421],
  np:[1423], ru1:[1433], hgssp:[1453], bwp:[1407], bw11:[1465], xyp:[1451], xya:[1938],
  xy1:[1387], g1:[1729], '2021swsh':[2782], svp:[22872], sve:[24382],
  'sv03.5':[23237], swshp:[2545], fut2020:[2374], mee:[24461], mep:[24451],
  '30th-c':[24837], cel25cc:[2931], smp:[1861], sm1:[1863],
  'tk-ex-latia':[1543], 'tk-ex-latio':[1543], 'tk-ex-m':[1542], 'tk-ex-p':[1542],
  'tk-dp-m':[1541], 'tk-dp-l':[1541], 'tk-hs-g':[1540], 'tk-hs-r':[1540],
  'tk-bw-e':[1538], 'tk-bw-z':[1538], 'tk-xy-n':[1532], 'tk-xy-sy':[1532],
  'tk-xy-w':[1533], 'tk-xy-b':[1533], 'tk-xy-latia':[1536], 'tk-xy-latio':[1536],
  'tk-xy-p':[1796], 'tk-xy-su':[1796], 'tk-sm-r':[2069], 'tk-sm-l':[2069]
};

for (const file of fs.readdirSync(cache).filter(name => /^tcgcsv-\d+\.json$/.test(name))) {
  for (const product of read(file).results || []) {
    const original = products.get(product.productId);
    const number = product.extendedData?.find(field => field.name === 'Number')?.value;
    products.set(product.productId,{...original,productId:product.productId,name:product.name,setId:product.groupId,collectorNumber:number || original?.collectorNumber});
  }
}

const norm = value => String(value ?? '').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
  .replaceAll('♀','f').replaceAll('♂','m').replaceAll('&',' and ').replace(/[^a-z0-9!?]/g,'');
const number = value => String(value ?? '').replace(/%3f/gi,'?').split('/')[0].trim().toLowerCase().replace(/\d+/g, digits => String(Number(digits)));
const setName = value => norm(String(value ?? '').replace(/^(?:sv|swsh|sm|xy|mee|sve|me)\d*\s*[:-]\s*/i,'')
  .replace(/\bbase set$/i, (match, offset) => offset === 0 ? match : '').replace(/\benergies\b/i,'energy'));

function sameSet(set, group) {
  if (aliases[set.id]?.includes(group)) return true;
  const name = groups.get(group);
  if (!name) return false;
  if (setName(name) === setName(set.name)) return true;
  if (/^20\d\d/i.test(set.id) && /mcdonald/i.test(set.name) && /mcdonald/i.test(name)) return name.includes(set.id.slice(0,4));
  if (set.id.startsWith('tk-') && /trainer kit/i.test(name)) {
    const deck = set.name.match(/\(([^)]+)\)/)?.[1];
    return !!deck && norm(name).includes(norm(deck));
  }
  return false;
}

function sameCard(card, product, set) {
  const catalogNumber = number(card.localId);
  if (!catalogNumber || catalogNumber !== number(product.collectorNumber)) return false;
  const delta=/\s+\(Delta Species(?: - (?:Attack|Defense|Normal|Speed) Forme)?\)$/i;
  let productName = product.name
    .replace(/\s+\((?:Full Art|Alternate Full Art|Alternate Art(?: Secret)?|Rainbow Rare|Secret(?: Rare)?|Team Plasma|Team Aqua|Team Magma)\)$/i,'');
  if(delta.test(productName))productName=productName.replace(delta,'').replace(/\s+-\s+[a-z]*\d+[a-z]?(?:\/\d+)?$/i,'')+' δ';
  if(set.id==='xy5')productName=productName.replace(/\s+\((?:Alpha|Omega)\)$/i,'');
  if(set.id==='ex11'&&/^Ditto(?:\s+-\s+\d+\/113)?\s+\((?:Bulbasaur|Charmander|Mr\. Mime|Pikachu|Squirtle)\)$/i.test(productName)&&/^(36|37|38|39|40)$/.test(catalogNumber))productName='Ditto';
  if (set.id==='exu' && /^Unown \([A-Z!?]\)$/i.test(productName)) productName='Unown';
  if (set.id==='cel25cc' && /^Donphan \(Prime\)$/i.test(productName)) productName='Donphan';
  if (set.id==='fut2020') productName=productName.replace(/\s+\(Pokemon Futsal\)$/i,'');
  if (set.id==='np') {
    // The product's parenthesis identifies the release. Bracketed copies have
    // a separate stamp or placement and need their own reviewed mapping.
    if (/\[[^\]]+\]/.test(productName)) return false;
    productName=productName.replace(/(\s+-\s+\d+) \([^()]+\)$/,'$1');
  }
  if (set.id.startsWith('tk-')) productName=productName.replace(/\s+\(#(\d+)\)$/,' ($1)');
  const compareName = name => norm(name.replace(/δ/g,' delta species')
    .replace(set.id==='sve'||set.id==='mee'?/^Basic /i:/^$/,''));
  if (compareName(card.name) === compareName(productName)) return true;
  // Some product names repeat their own already verified collector number.
  const suffix = productName.match(/^(.*?)\s+-\s+([a-z]*\d+[a-z]?(?:\/\d+)?)$/i);
  if (suffix && number(suffix[2]) === catalogNumber && compareName(suffix[1]) === compareName(card.name)) return true;
  const tag = productName.match(/^(.*?)\s+\(([a-z]*\d+[a-z]?)\)$/i);
  return !!tag && number(tag[2]) === catalogNumber && compareName(tag[1]) === compareName(card.name);
}

const groupCards=new Map();
for (const product of products.values()) {
  const key=product.setId+':'+number(product.collectorNumber);
  if(!groupCards.has(key))groupCards.set(key,[]);
  groupCards.get(key).push(product);
}
const knownGroups=[...groups.keys()];
function verifiedProduct(card,set,reviewed,gameArtwork) {
  const [group,mappedId]=crosswalk[card.id]||[];
  if (reviewed) return reviewed.name===card.name&&reviewed.number===card.localId?products.get(reviewed.productId):null;
  if (gameArtwork) {
    const product=products.get(Number(gameArtwork.sourceId));
    return product?.setId===23330&&norm(product.name.replace(/^Basic /i,''))===norm(card.name)?product:null;
  }
  const art=recovered[card.id];
  const printed=art?.sourceNumber&&['30th-c','cel25cc'].includes(set.id)?{...card,localId:art.sourceNumber}:card;
  if (set.id.startsWith('tk-')) {
    // The two halves share a marketplace group and numbering. A matching
    // name and number appearing in both halves cannot identify one SKU.
    const matches=kitCards.get((aliases[set.id]||[])[0]+':'+number(card.localId)+':'+norm(card.name));
    if (matches>1)return null;
  }
  const verifiedGroups=knownGroups.filter(groupId=>sameSet(set,groupId));
  const candidates=verifiedGroups.flatMap(groupId=>groupCards.get(groupId+':'+number(printed.localId))||[])
    .filter(product=>sameCard(printed,product,set));
  if(candidates.length===1)return candidates[0];
  // Preserve the already checked crosswalk for releases that have multiple
  // equally named products, without extending that rule to new matches.
  const mapped=products.get(mappedId);
  if(!['np','sve','mee'].includes(set.id)&&mapped?.setId===group&&sameSet(set,group)&&sameCard(printed,mapped,set))return mapped;
  return null;
}

global.window={};
require('../data/all-cards-en.js');
const kitCards=new Map();
for (const [,name,collector,set] of window.ALL_CARDS_EN.rows) {
  if(!set.startsWith('tk-'))continue;
  const key=aliases[set]?.[0]+':'+number(collector)+':'+norm(name);
  kitCards.set(key,(kitCards.get(key)||0)+1);
}

const archives = fs.readdirSync(history).filter(name => /^pokemon-prices-\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort().reverse();
assert(archives.length,'Import TCGCSV price archives first');
const latest = archives[0].slice(15,-5);
const archiveDays = archives.filter(file => (Date.parse(latest)-Date.parse(file.slice(15,-5)))/86400000 <= 30);
const quotes = new Map();
for (const file of archiveDays) {
  const day = file.slice(15,-5);
  const rows = JSON.parse(fs.readFileSync(path.join(history,file),'utf8'));
  for (const [product,finish,cents] of rows) {
    if (!finishes.includes(finish) || !Number.isSafeInteger(cents) || cents <= 0) continue;
    const byFinish = quotes.get(product) || {};
    byFinish[finish] ||= [cents,day];
    quotes.set(product,byFinish);
  }
}
let newest = latest;
for (const file of fs.readdirSync(cache).filter(name => /^tcgcsv-\d+-prices\.json$/.test(name))) {
  const {day,results} = read(file);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
  if (day > newest) newest = day;
  for (const row of results || []) {
    const finish = row.subTypeName?.toLowerCase().replace(/[^a-z0-9]/g,'');
    if (!finishes.includes(finish) || !Number.isFinite(row.marketPrice) || row.marketPrice <= 0) continue;
    const prices = quotes.get(row.productId) || {};
    if (!prices[finish] || day >= prices[finish][1]) prices[finish] = [Math.round(row.marketPrice*100),day];
    quotes.set(row.productId,prices);
  }
}

const cards = {}, pokemonCenter = {}, printingQuotes = {};
const promoGroups=new Set(['xyp','smp','swshp','svp','mep']);
const qualifiedPrintings=[
  ['holo:cosmos:', /\s+\(Cosmos Holo\)$/i, 'Cosmos holofoil'],
  ['holo::setlogo', /\s+\([^()]*\bPrerelease\)$/i, 'Prerelease · set logo'],
  ['holo::setlogo,staff', /\s+\([^()]*\bPrerelease\)\s+(?:\[Staff\]|\(Staff\))$/i, 'Prerelease · staff stamped'],
  ['holo::horizons', /\s+\(Pok[eé]mon Horizons Stamped\)$/i, 'Pokémon Horizons stamped holofoil']
];
function collectPrintingQuotes(card,set){
  const record=promoRecords[card.id];
  if(!promoGroups.has(set.id)||!record?.routes?.length)return;
  const [group]=aliases[set.id], candidates=groupCards.get(group+':'+number(card.localId))||[];
  for(const [key,suffix,label] of qualifiedPrintings){
    const [,foil,stamps]=key.split(':');
    const routeMatches=record.routes.some(route=>route.stamps?.some(mark=>mark.map(norm).sort().join(',')===stamps)
      &&route.printings?.some(printing=>printing.size==='standard')
      &&(foil!=='cosmos'||!route.printings.every(printing=>printing.foil===null)));
    if(!routeMatches)continue;
    const matches=candidates.filter(product=>suffix.test(product.name)&&sameCard(card,{...product,name:product.name.replace(suffix,'')},set));
    if(matches.length!==1)continue;
    const product=matches[0],snapshot=quotes.get(product.productId)?.holofoil;
    if(snapshot)(printingQuotes[card.id]??={})[key]=[product.productId,...snapshot,label];
  }
}
const coverage = [];
const seen = new Set();
let digitalEntries = 0;
for (const info of audit.details) {
  const set = read(`sets/en/${info.id}.json`);
  let entries = 0, identified = 0, archived = 0;
  for (const card of set.cards) {
    if (seen.has(card.id)) continue;
    seen.add(card.id); entries++;
    if (set.serie?.id === 'tcgp') { digitalEntries++; continue; }
    collectPrintingQuotes(card,set);
    const pcRoutes=promoRecords[card.id]?.routes?.some(route=>route.stamps?.some(stamps=>stamps.length===1&&stamps[0]==='pokemon-center'));
    if(pcRoutes&&['svp','mep'].includes(set.id)){
      const [group]=aliases[set.id];
      const matches=(groupCards.get(group+':'+number(card.localId))||[]).filter(product=>{
        const suffix=/\s+\(Pok[eé]mon Center(?: Exclusive| Stamp)?\)$/i;
        return suffix.test(product.name)&&sameCard(card,{...product,name:product.name.replace(suffix,'')},set);
      });
      if(matches.length===1){
        const product=matches[0],prices=quotes.get(product.productId);
        if(prices?.holofoil)pokemonCenter[card.id]=[product.productId,'holofoil',{holofoil:prices.holofoil},'Pokémon Center stamped holofoil'];
      }
    }
    const reviewed = manual[card.id];
    const gameArtwork = set.id === 'mfb' && recovered[card.id];
    const product = verifiedProduct(card,set,reviewed,gameArtwork);
    if (!product) continue;
    identified++;
    const prices = quotes.get(product.productId);
    if (!prices) continue;
    const regular = ['normal','holofoil','unlimited','unlimitedholofoil'].find(finish=>prices[finish]) || '';
    const deck = gameArtwork && ['Bulbasaur','Charmander','Pikachu','Squirtle'][Math.floor((Number(card.localId)-1)/8)];
    const printing = reviewed?.printing || (deck ? `${deck} mini deck` : '');
    cards[card.id] = [product.productId,regular,prices,...(printing?[printing]:[])];
    archived++;
  }
  coverage.push({id:set.id,name:set.name,entries,identified,archived});
}
assert(Object.keys(cards).length > 10000 && cards['base1-4']?.[0] === 42382);
assert.equal(cards['ecard2-50a'][0],85813);
assert.equal(cards['ecard2-50b'][0],85814);
assert(!cards['det1-25'] && !cards['A1-001']);
const report = {edition:'en',latestArchive:latest,latestSupplement:newest,windowDays:30,sets:coverage.length,catalogEntries:seen.size,digitalEntries,
  verifiedProducts:coverage.reduce((sum,set)=>sum+set.identified,0),archivedQuotes:Object.keys(cards).length,
  defaultQuotes:Object.values(cards).filter(([,finish])=>finish).length,pokemonCenterStampedQuotes:Object.keys(pokemonCenter).length,
  qualifiedPrintingQuotes:Object.values(printingQuotes).reduce((count,rows)=>count+Object.keys(rows).length,0),
  quotedCardEntries:new Set([...Object.keys(cards),...Object.keys(pokemonCenter),...Object.keys(printingQuotes)]).size,coverage};
const output = path.join(root,'data');
fs.writeFileSync(path.join(output,'market-fallback-data.js'),`// Dated TCGplayer USD market snapshots via TCGCSV. See docs/market-coverage.json.\nwindow.CARD_MARKET_FALLBACK_DATA=${JSON.stringify({latest,cards,pokemonCenter,printingQuotes})};\n`);
fs.writeFileSync(path.join(root,'docs/market-coverage.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,coverage:undefined}));
