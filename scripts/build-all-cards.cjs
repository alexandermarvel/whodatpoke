// Rebuild after refreshing the cached English set checklists and Cards by Pokémon index.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
global.window = {};
require('../data/by-pokemon/pokedex.js');
const matches = new Map();
for (let shard=0; shard<Math.ceil(window.POKEMON_CARD_DEX.species.length/128); shard++) {
  require(`../data/by-pokemon/cards-${shard}.js`);
  for (const [species,cards] of Object.entries(window.POKEMON_CARD_INDEX[shard])) {
    for (const [id] of cards) {
      if (!matches.has(id)) matches.set(id,[]);
      matches.get(id).push(Number(species));
    }
  }
}
const directory = path.join(root,'.artwork-research','sets','en');
const records = new Map(), sets = {};
for (const file of fs.readdirSync(directory).filter(file=>file.endsWith('.json')).sort()) {
  const set = JSON.parse(fs.readFileSync(path.join(directory,file),'utf8'));
  sets[set.id] = [set.name,set.releaseDate || ''];
  for (const card of set.cards) {
    records.set(card.id,[card.id,card.name,String(card.localId),set.id,
      card.image?.replace(/^https:\/\/assets\.tcgdex\.net\/en\//,'') || '',matches.get(card.id) || []]);
  }
}
if (records.size<15000) throw Error('Incomplete English checklist cache');
fs.writeFileSync(path.join(root,'data','all-cards-en.js'),
  '// TCGdex English set checklists and Pokémon species matches. See scripts/build-all-cards.cjs.\nwindow.ALL_CARDS_EN='+JSON.stringify({sets,rows:[...records.values()]})+';\n');
console.log(`${records.size} cards across ${Object.keys(sets).length} sets`);
