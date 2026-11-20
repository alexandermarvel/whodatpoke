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
const recovered = artwork.window.CARD_ARTWORK_DATA.cards.en;
const products = new Map(bulk.products.map(product => [product.productId,product]));
const groups = new Map(bulk.sets.map(set => [set.setId,set.name]));
const finishes = ['normal','holofoil','reverseholofoil','unlimited','unlimitedholofoil','1stedition','1steditionnormal','1steditionholofoil'];
const aliases = {
  miscp:[2374], basep:[1418], ecard1:[1375], bog:[1455], exu:[1398], dpp:[1421],
  np:[1423], ru1:[1433], hgssp:[1453], bwp:[1407], bw11:[1465], xyp:[1451], xya:[1938],
  xy1:[1387], g1:[1729], '2021swsh':[2782], svp:[22872], sve:[24382],
  'sv03.5':[23237], swshp:[2545], fut2020:[2374], mee:[24461], mep:[24451],
  '30th-c':[24837], smp:[1861], sm1:[1863]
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
const number = value => String(value ?? '').split('/')[0].trim().toLowerCase().replace(/\d+/g, digits => String(Number(digits)));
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

function sameCard(card, product) {
  const catalogNumber = number(card.localId);
  if (!catalogNumber || catalogNumber !== number(product.collectorNumber)) return false;
  const productName = product.name.replace(/\s+\(Delta Species(?: - (?:Attack|Defense|Normal|Speed) Forme)?\)$/i,' δ')
    .replace(/\s+\((?:Full Art|Alternate Full Art|Alternate Art|Rainbow Rare|Secret Rare|Team Plasma|Team Aqua|Team Magma)\)$/i,'');
  const compareName = name => norm(name.replace(/δ/g,' delta species'));
  if (compareName(card.name) === compareName(productName)) return true;
  // Some product names repeat their own already verified collector number.
  const suffix = productName.match(/^(.*?)\s+-\s+([a-z]*\d+[a-z]?(?:\/\d+)?)$/i);
  if (suffix && number(suffix[2]) === catalogNumber && compareName(suffix[1]) === compareName(card.name)) return true;
  const tag = productName.match(/^(.*?)\s+\(([a-z]*\d+[a-z]?)\)$/i);
  return !!tag && number(tag[2]) === catalogNumber && compareName(tag[1]) === compareName(card.name);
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

const cards = {};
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
    const candidate = crosswalk[card.id];
    const reviewed = manual[card.id];
    const [group,id] = candidate || [];
    const gameArtwork = set.id === 'mfb' && recovered[card.id];
    const product = products.get(reviewed?.productId || (gameArtwork && Number(gameArtwork.sourceId)) || id);
    if (!product) continue;
    if (reviewed) {
      if (reviewed.name !== card.name || reviewed.number !== card.localId) continue;
    } else if (gameArtwork) {
      if (product.setId !== 23330 || norm(product.name.replace(/^Basic /i,'')) !== norm(card.name)) continue;
    } else if (set.id === '30th-c' && recovered[card.id]?.sourceNumber) {
      if (group !== 24837 || product.setId !== group || !sameCard({...card,localId:recovered[card.id].sourceNumber},product)) continue;
    } else if (product.setId !== group || !sameSet(set,group) || !sameCard(card,product)) continue;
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
  defaultQuotes:Object.values(cards).filter(([,finish])=>finish).length,coverage};
const output = path.join(root,'data');
fs.writeFileSync(path.join(output,'market-fallback-data.js'),`// Dated TCGplayer USD market snapshots via TCGCSV. See docs/market-coverage.json.\nwindow.CARD_MARKET_FALLBACK_DATA=${JSON.stringify({latest,cards})};\n`);
fs.writeFileSync(path.join(root,'docs/market-coverage.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,coverage:undefined}));
