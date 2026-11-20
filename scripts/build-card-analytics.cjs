// Compile the local catalog and market archives into a single index for sorting and filtering.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
global.window = {};
const load = file => require(path.join(root, file));
load('data/market-fallback-data.js');
load('data/price-history/catalog.js');
load('data/price-history/auction-records.js');
load('data/psa-quiz-guide.js');

const {CARD_MARKET_FALLBACK_DATA: market, CARD_HISTORY_CATALOG: history,
  CARD_AUCTION_HISTORY: auctions, PSA_QUIZ_GUIDE: guide} = window;
const windows = [30, 90, 180, 365];
const dayMs = 86400000;
const day = iso => Math.round(Date.parse(iso) / dayMs);
const anchor = day(history.last);
const checklists = path.join(root, '.artwork-research/sets/en');
const sets = {};
const cards = new Map();
for (const file of fs.readdirSync(checklists).filter(file => file.endsWith('.json')).sort()) {
  const set = JSON.parse(fs.readFileSync(path.join(checklists, file), 'utf8'));
  if (set.serie?.id === 'tcgp') continue;
  sets[set.id] = [set.name, set.releaseDate || '', set.cardCount?.official || 0];
  for (const card of set.cards) cards.set(card.id, { ...card, set: set.id });
}

// Companion MT 9 observations from the same PSA guide tables as the existing GEM-MT 10 sample.
// List position equals collector number minus one. Each row below is explicitly first edition.
const psa9BySet = {
  base1: [1400,5600,1000,17700,6600,1200,1300,130,720,1900,940,1600,700,950,2600,1000],
  base2: [160,125,280,350,200,125,140,200,160,220,550,350,150,140,125,160],
  base3: [150,270,120,520,350,140,140,110,170,190,80,220,100,120,200,50,60,30,80]
};
const sources = ['https://tcgcsv.com/faq'];
function source(url) {
  if (!sources.includes(url)) sources.push(url);
  return sources.indexOf(url);
}

function asOf(series, cutoff, tolerance) {
  if (!series) return null;
  for (let i = series.length - 1; i >= 0; i--) {
    const point = series[i];
    if (point[0] <= cutoff) return cutoff - point[0] <= tolerance ? point : null;
  }
  return null;
}
function summarize(series) {
  const end = asOf(series, anchor, 7);
  if (!end) return [];
  return windows.map(span => {
    const start = asOf(series, anchor - span, 10);
    if (!start) return null;
    const prev = asOf(series, anchor - span * 2, span === 365 ? 36 : 10);
    // Exact endpoint dates and values let the browser display the inputs behind each calculation.
    return [end[0], end[1], start[0], start[1], ...(prev || [])];
  });
}

// Row schema: [card ID, name, collector number, set, artwork, default finish,
//               {finish: [raw quote, raw windows, guide quotes, auction quotes]}, TCGplayer product ID].
// Each quote is [USD cents, epoch day, source index, optional sale count].
const rows = new Map();
function row(id) {
  if (!rows.has(id) && cards.has(id)) {
    const {name,localId,set,image} = cards.get(id);
    rows.set(id, [id, name, localId, set, image?.replace('https://assets.tcgdex.net/en/','') || '', '', {}]);
  }
  return rows.get(id);
}
function finishRow(row, finish) { return row[6][finish] ||= [null, [], {}, {}]; }

const availableBuckets = new Set(history.buckets);
for (const [id,[product,primary,quotes,printing]] of Object.entries(market.cards)) {
  const card = row(id);
  if (!card) continue;
  card[5] = primary;
  card[7] = product;
  const bucketId = Math.floor(product / 100);
  if (availableBuckets.has(bucketId) && !window.CARD_HISTORY_BUCKETS?.[bucketId]) {
    load(`data/price-history/tcgplayer/${bucketId}.js`);
  }
  const series = window.CARD_HISTORY_BUCKETS?.[bucketId]?.[product];
  for (const [finish,[cents,date]] of Object.entries(quotes)) {
    const data = finishRow(card, finish);
    data[0] = [cents, day(date), 0];
    data[1] = summarize(series?.[finish]);
    if (printing) data[4] = printing;
  }
}

for (const {card,quote} of guide) {
  const cardRow = row(card.id);
  if (!cardRow || quote.currency !== 'USD') continue;
  const finish = {'1st Edition holo':'1steditionholofoil', '1st Edition non-holo':'1stedition'}[quote.printing];
  if (!finish) continue;
  const data = finishRow(cardRow, finish)[2];
  data.psa10 = [Math.round(quote.amount * 100), day(quote.updated), source(quote.source)];
  const amount9 = psa9BySet[card.set.id]?.[Number(card.localId) - 1];
  if (amount9) data.psa9 = [amount9 * 100, day('2026-11-18'), source(quote.source)];
}

const auctionSales = new Map();
for (const record of auctions.records) {
  if (record.edition !== 'en' || record.currency !== 'USD') continue;
  const finish = {'holo|unlimited|':'holofoil', 'holo|shadowless|1st-edition':'1steditionholofoil'}[record.printing];
  const card = row(record.cardId);
  if (!finish || !card) continue;
  const series = finishRow(card, finish)[3];
  const key = `${record.cardId}:${finish}:${record.grade}`;
  if (!auctionSales.has(key)) auctionSales.set(key, {series, grade:record.grade, sales:new Map()});
  for (const sale of record.sales) {
    const lot = `${record.source}:${sale.lot}`;
    if (sale.amount > 0) auctionSales.get(key).sales.set(lot, {sale, url:record.sourceUrl});
  }
}
for (const {series,grade,sales} of auctionSales.values()) {
  const ordered = [...sales.values()].sort((a,b) => a.sale.date.localeCompare(b.sale.date));
  const {sale,url} = ordered.at(-1);
  series[grade] = [Math.round(sale.amount * 100), day(sale.date), source(url), ordered.length];
}

const payload = {asOf:history.last, latest:market.latest, windows, sources, sets, rows:[...rows.values()]};
assert(payload.rows.length > 19000, 'Raw snapshot index unexpectedly small');
assert.equal(rows.get('base1-4')[6]['1steditionholofoil'][0], null, 'First-edition Base Set must never use the Unlimited price');
assert(rows.get('base2-11')[6]['1steditionholofoil'][2].psa9);
const coverage = {cards:rows.size, printings:0, raw:0, trends:0, rawToPsa10:0, psa9To10:0, auction:0};
for (const row of rows.values()) for (const [raw,trend,guide,sales] of Object.values(row[6])) {
  coverage.printings++;
  if (raw) coverage.raw++;
  if (trend[0]) coverage.trends++;
  if (raw && guide.psa10) coverage.rawToPsa10++;
  if (guide.psa9 && guide.psa10) coverage.psa9To10++;
  if (Object.keys(sales).length) coverage.auction++;
}
payload.coverage = coverage;
fs.writeFileSync(path.join(root, 'data/card-analytics.js'), `// Generated by scripts/build-card-analytics.cjs. See docs/card-analytics.md.\nwindow.CARD_ANALYTICS=${JSON.stringify(payload)};\n`);
console.log(JSON.stringify(coverage));
