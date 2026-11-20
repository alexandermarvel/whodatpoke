// Precompute USD rankings from the same catalog and snapshots used by the explorer.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const context = vm.createContext({window:{}});
const load = file => vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
load('data/by-pokemon/pokedex.js');
load('data/market-fallback-data.js');
load('card-artwork-data.js');
const {POKEMON_CARD_DEX:dex, CARD_MARKET_FALLBACK_DATA:market, POKEMON_CARD_INDEX:index} = context.window;
const shards = new Set(dex.species.map(pokemon => Math.floor((pokemon.id-1)/128)));
for (const shard of shards) load(`data/by-pokemon/cards-${shard}.js`);

const quotes = new Map();
let newest = market.latest;
for (const [id,[,defaultFinish,prices]] of Object.entries(market.cards)) {
  let chase = null;
  for (const [finish,[cents,day]] of Object.entries(prices)) {
    if (!chase || cents > chase.cents || (cents === chase.cents && finish === defaultFinish)) chase = {cents,finish,day};
    if (day > newest) newest = day;
  }
  if (chase) quotes.set(id,{base:prices[defaultFinish]?.[0] || 0,chase});
}

const species = {};
const picks = {};
for (const pokemon of dex.species) {
  const cards = index[Math.floor((pokemon.id-1)/128)][pokemon.id];
  let totalCents = 0, pricedCount = 0;
  const chases = [];
  const seen = new Set();
  for (const [id,name,number,set,image] of cards) {
    if (seen.has(id)) continue;
    seen.add(id);
    const quote = quotes.get(id);
    if (!quote) continue;
    if (quote.base > 0) { totalCents += quote.base; pricedCount++; }
    chases.push({id,name,number,set,image,...quote.chase});
  }
  chases.sort((a,b)=>b.cents-a.cents);
  if (chases.length) {
    species[pokemon.id] = {totalCents,pricedCount,chase:chases[0]};
    picks[pokemon.id] = chases.slice(0,4).map(({id,name,number,set,image,cents,finish,day})=>{
      const artwork=context.window.CARD_ARTWORK_DATA.cards?.en?.[id];
      return {id,name,number,set,image,cents,finish,day,thumb:artwork?.thumb||artwork?.image||''};
    });
  }
}
assert(species[6]?.totalCents > 0 && species[25]?.chase?.id, 'Expected Charizard and Pikachu coverage');
fs.writeFileSync(path.join(root,'data/by-pokemon/rankings.js'),
  `// English raw TCGplayer snapshots via TCGCSV. Totals count a single default price per indexed card.\nwindow.POKEMON_CARD_RANKINGS=${JSON.stringify({asOf:newest,species})};\n`);
fs.writeFileSync(path.join(root,'data/by-pokemon/chase-cards.js'),
  `// Highest archived English raw TCGplayer quote per card identity, via TCGCSV.\nwindow.POKEMON_CHASE_CARDS={\n${Object.entries(picks).map(([id,cards])=>'  '+id+':'+JSON.stringify(cards)).join(',\n')}\n};\n`);
console.log(`Built value rankings for ${Object.keys(species).length} Pokémon through ${newest}.`);
