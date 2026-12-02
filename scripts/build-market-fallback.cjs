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

const marketplaceSpelling = {
  'base1-73':'Imposter Professor Oak','base4-102':'Imposter Professor Oak','neo4-33':'Dark Exeggcutor',
  'ex1-56':'Makuhita - 56109','ex6-32':'Drowsee','ex11-68':'Eevee - 068/113',
  'pl2-95':"Team Galactic's Invention G-107 Technical Mach. G",
  'bw6-117':'Blend Energy GFPD','bw6-118':'Blend Energy WLFM',
  'swsh2-172':'Horror P Energy','swsh2-173':'Speed L Energy',
  'swsh3-174':'Heat R Energy','swsh3-175':'Hiding D Energy','swsh3-176':'Powerful C Energy',
  'me04-084':'Bubbly W Energy','me04-086':'Nitro R Energy',
  'xy4-92':'Battle Compressor','xy4-97':'Head Ringer','xy4-98':'Jamming Net',
  'xy4-102':'Robo Substitute','xy4-106':'Target Whistle'
};
const deckLabel=set=>set.name.match(/\(([^)]+)\)$/)?.[1];
function kitListing(productName,set,catalogNumber){
  const trailing=productName.match(/^(.*?)\s+\(([^()]+)\)$/);
  if(!trailing)return {name:productName};
  const [,name,details]=trailing;
  const numbered=details.match(/^#?(\d+)\s*(?:-\s*)?(.*)$/);
  if(numbered&&number(numbered[1])!==catalogNumber)return {name:productName};
  const label=(numbered?numbered[2]:details).replace(/\s+(?:half-)?deck$/i,'').trim();
  if(label&&norm(label)===norm(deckLabel(set)))return {name,deckVerified:true};
  if(numbered&&(!label||/^(?:non[- ]?holo|holo(?:foil)?)$/i.test(label)))return {name};
  return {name:productName};
}
function sameCard(card, product, set) {
  const catalogNumber = number(card.localId);
  if (!catalogNumber || catalogNumber !== number(product.collectorNumber)) return false;
  const delta=/\s+\(Delta Species(?: - (?:Attack|Defense|Normal|Speed) Forme)?\)$/i;
  let productName=product.name;
  if(marketplaceSpelling[card.id]===productName)return true;
  // Remove a printed number repeated in the display title, never a conflicting one.
  const repeated=productName.match(/^(.*?)\s*(?:-\s*|\s+)([a-z]*\d+[a-z]?(?:\/\d+)?)$/i);
  if(repeated&&number(repeated[2])===catalogNumber)productName=repeated[1].trimEnd();
  // The catalog name may omit multiple stacked marketplace annotations.
  // Collector number and expansion were already checked independently.
  let previous;
  do{
    previous=productName;
    productName=productName.replace(/\s+\((?:Full Art|Alternate Full Art|Alternate Art(?: Secret)?|Rainbow Rare|Secret(?: Rare)?|Team Plasma|Team Aqua|Team Magma)\)$/i,'');
    const numbered=productName.match(/^(.*?)\s+\((?:(?:Alpha|Omega)\s*-\s*)?([a-z]*\d+[a-z]?)\s*(?:Full Art(?: Secret Rare)?|Secret Full Art|Secret Rare|Delta|Alpha|Omega)?\)$/i);
    if(numbered&&number(numbered[2])===catalogNumber)productName=numbered[1];
  }while(previous!==productName);
  if(delta.test(productName))productName=productName.replace(delta,'').replace(/\s+-\s+[a-z]*\d+[a-z]?(?:\/\d+)?$/i,'')+' δ';
  if(set.id==='xy5')productName=productName.replace(/\s+\((?:Alpha|Omega)\)$/i,'');
  if(/^dp[1-7]$/.test(set.id)||set.id==='dpp')productName=productName.replace(/\s+lv\.x$/i,'');
  if(/^hgss[1-4]$/.test(set.id)||set.id==='hgssp')productName=productName.replace(/\s+\(Prime\)$/i,'');
  if(/^hgss[1-4]$/.test(set.id)&&/ LEGEND$/i.test(card.name))productName=productName.replace(/\s+\((Top|Bottom)\)$/i,'');
  if((/^ex\d+$/.test(set.id)&&/^Deoxys\b/i.test(card.name))||card.id==='pl1-126'||card.id==='pl1-127')
    productName=productName.replace(/\s+\((?:Normal|Attack|Defense|Speed|Land|Sky) Forme\)$/i,'');
  if(/^[Ss][HhLl]\d+$/.test(catalogNumber)||set.id==='xyp')productName=productName.replace(/\s+\(Shiny\)$/i,'');
  if(/^sm\d/.test(set.id)&&card.name.includes('◇'))productName=productName.replace(/ Prism Star$/i,'');
  if(/^ex\d+$/.test(set.id)&&card.name.includes('☆'))
    productName=productName.replace(/ Star(?=\s+δ$|$)/i,'');
  if(/^δ\s+Rainbow Energy$/i.test(card.name)&&productName==='Delta Rainbow Energy')productName='δ Rainbow Energy';
  if(/^(?:Darkness|Metal) Energy$/i.test(card.name)&&/^(?:ex\d+|pl\d+|hgss[1-4]|col1|bw1|xy1)$/.test(set.id))
    productName=productName.replace(/\s+\((?:Basic|Special)\)$/i,'');
  if(card.name==='N')productName=productName.replace(/\s+\(Supporter\)$/i,'');
  if(/^Professor.s Research$/i.test(card.name)||/^Boss.s Orders$/i.test(card.name))
    productName=productName.replace(/ \[(?:Professor [A-Za-z]+|Ghetsis|Corbeau)\]$/i,'');
  if(productName==="Boss's Orders"&&((card.name==="Boss's Orders (Giovanni)"&&set.id==='swsh2')||
    (card.name==="Boss's Orders (Lysandre)"&&set.id==='swsh4.5')))productName=card.name;
  if(set.id==='swsh12.5'&&/^\w+ Energy$/.test(card.name))productName=productName.replace(/\s+\(Texture Full Art\)$/i,'');
  if(set.id==='xy2'&&card.name==='M Charizard EX')productName=productName.replace(/\s+\([XY]\)$/i,'');
  if(set.id==='xy7')productName=productName.replace(/\s+\(Shiny Full Art\)$/i,'');
  if(set.id==='sm3.5'&&catalogNumber==='78')productName=productName.replace(/\s+\(Secret Shining\)$/i,'');
  if(set.id==='det1')productName=productName.replace(/\s+\(Holo (?:Common|Rare)\)$/i,'');
  if(set.id==='me06'){
    const joined=productName.match(/^(Legendary (?:Pyroduct|Summit|Trench)) - (\d+\/\d+) \((Left|Right)\)$/i);
    if(joined&&number(joined[2])===catalogNumber&&
      (Number(catalogNumber)%2===0?'left':'right')===joined[3].toLowerCase())productName=joined[1];
    const energies={132:['Bubbly W Energy','Bubbly Water Energy'],133:['Growing G Energy','Growing Grass Energy'],134:['Nitro R Energy','Nitro Fire Energy']};
    const pair=energies[catalogNumber];
    if(pair&&productName===pair[0])productName=pair[1];
  }
  if(set.id==='ex11'&&/^Ditto(?:\s+-\s+\d+\/113)?\s+\((?:Bulbasaur|Charmander|Geodude|Mr\. Mime|Pikachu|Squirtle)\)$/i.test(productName)&&/^(36|37|38|39|40|61|62|63|64)$/.test(catalogNumber))productName='Ditto';
  if (set.id==='exu' && /^Unown \([A-Z!?]\)$/i.test(productName)) productName='Unown';
  if (set.id==='cel25cc' && /^Donphan \(Prime\)$/i.test(productName)) productName='Donphan';
  if (set.id==='fut2020') productName=productName.replace(/\s+\(Pokemon Futsal\)$/i,'');
  if (set.id==='np') {
    // The product's parenthesis identifies the release. Bracketed copies have
    // a separate stamp or placement and need their own reviewed mapping.
    if (/\[[^\]]+\]/.test(productName)) return false;
    productName=productName.replace(/(\s+-\s+\d+) \([^()]+\)$/,'$1');
  }
  if(set.id.startsWith('tk-'))productName=kitListing(productName,set,catalogNumber).name;
  const greek={α:'Alpha',β:'Beta',γ:'Gamma',δ:'Delta'};
  const compareName = name => norm((set.id==='ecard3'&&/^(?:Miracle Sphere|Mystery Plate)\b/i.test(name)?name.replace(/[αβγδ]/g,letter=>greek[letter]):name.replace(/δ/g,' delta species'))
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
  // A shared number/name in both halves needs the marketplace's explicit deck label.
  const possibleKitDuplicate=set.id.startsWith('tk-')&&kitCards.get((aliases[set.id]||[])[0]+':'+number(card.localId)+':'+norm(card.name))>1;
  const verifiedGroups=knownGroups.filter(groupId=>sameSet(set,groupId));
  const candidates=verifiedGroups.flatMap(groupId=>groupCards.get(groupId+':'+number(printed.localId))||[])
    .filter(product=>(!possibleKitDuplicate||kitListing(product.name,set,number(card.localId)).deckVerified)&&sameCard(printed,product,set));
  if(candidates.length===1)return candidates[0];
  // Preserve the already checked crosswalk for releases that have multiple
  // equally named products, without extending that rule to new matches.
  const mapped=products.get(mappedId);
  if(!possibleKitDuplicate&&!['np','sve','mee'].includes(set.id)&&mapped?.setId===group&&sameSet(set,group)&&sameCard(printed,mapped,set))return mapped;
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
