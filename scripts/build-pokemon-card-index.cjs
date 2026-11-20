// Build from the cached English checklists used by audit-catalog-artwork.cjs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const cache = path.resolve(__dirname, '../.artwork-research');
const output = path.resolve(__dirname, '../data/by-pokemon');
const csvRoot = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
const languages = { 2:'ja-roma', 3:'ko', 4:'zh-Hant', 5:'fr', 6:'de', 7:'es', 8:'it', 9:'en', 11:'ja', 12:'zh-Hans', 13:'pt-BR' };
const tagTeamSets = new Set(['sm9','sm10','sm11','sm115','sm12','smp']);

async function csv(name) {
  const file = path.join(cache, `pokedex-${name}.csv`);
  if (!fs.existsSync(file)) {
    const response = await fetch(`${csvRoot}${name}.csv`);
    if (!response.ok) throw Error(`${name}: HTTP ${response.status}`);
    fs.writeFileSync(file, await response.text());
  }
  return fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1).map(line =>
    [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(match => (match[1] ?? match[2]).replaceAll('""', '"')));
}

function tokens(text) {
  return text.normalize('NFKD').toLowerCase().replace(/\p{M}+/gu, '')
    .replace(/['’]/g, '').replaceAll('♀', ' female ').replaceAll('♂', ' male ')
    .match(/[a-z0-9]+/g) || [];
}

async function build() {
  const [species, names, types, assignments, typeNames] = await Promise.all(
    ['pokemon_species','pokemon_species_names','types','pokemon_types','type_names'].map(csv));
  const dex = new Map(species.map(row => {
    const [id, slug, generation, , family] = row;
    return [+id, {id:+id, slug, generation:+generation, family:+family,
      legendary:row[16] === '1', mythical:row[17] === '1', names:{}, types:[], cards:[], partners:new Set()}];
  }));
  const elements = Object.fromEntries(types.filter(([id]) => Number(id) <= 18).map(([id, name]) => [id, {name, labels:{}}]));
  for (const [id, language, name] of names) {
    if (dex.has(+id) && languages[language]) dex.get(+id).names[languages[language]] = name;
  }
  for (const [id, type, slot] of assignments) {
    if (dex.has(+id) && elements[type]) dex.get(+id).types[slot - 1] = +type;
  }
  for (const [type, language, name] of typeNames) {
    if (elements[type] && languages[language]) elements[type].labels[languages[language]] = name;
  }
  const namesByFirstToken = new Map();
  for (const pokemon of dex.values()) {
    for (const name of new Set([pokemon.names.en, pokemon.slug, ...(pokemon.id === 83 || pokemon.id === 865 ? [pokemon.names.en?.replace('’','').replace("'",'')] : [])])) {
      if (!name) continue;
      const parts = tokens(name);
      const entries = namesByFirstToken.get(parts[0]) || [];
      entries.push([pokemon, parts]);
      namesByFirstToken.set(parts[0], entries);
    }
  }
  const sets = {};
  const indexed = new Set();
  const seen = new Set();
  const directory = path.join(cache,'sets/en');
  for (const file of fs.readdirSync(directory).filter(file => file.endsWith('.json'))) {
    const set = JSON.parse(fs.readFileSync(path.join(directory,file),'utf8'));
    sets[set.id] = [set.name, set.releaseDate || ''];
    for (const card of set.cards) {
      if (seen.has(card.id)) continue;
      seen.add(card.id);
      const words = tokens(card.name);
      const matches = new Set();
      for (let i = 0; i < words.length; i++) {
        for (const [pokemon, parts] of namesByFirstToken.get(words[i]) || []) {
          if (parts.every((word, j) => word === words[i + j]) && words[i + parts.length] !== 's') matches.add(pokemon);
        }
      }
      for (const pokemon of matches) {
        pokemon.cards.push([card.id, card.name, card.localId, set.id, card.image?.replace(/^https:\/\/assets\.tcgdex\.net\/en\//,'') || '']);
        indexed.add(card.id);
      }
      if (tagTeamSets.has(set.id) && /&.*\bGX$/i.test(card.name)) {
        for (const pokemon of matches) {
          for (const partner of matches) {
            if (partner !== pokemon) pokemon.partners.add(partner.id);
          }
        }
      }
    }
  }
  fs.mkdirSync(output,{recursive:true});
  const shards = {};
  const entries = [...dex.values()].filter(p => p.names.en && p.types.length);
  for (const pokemon of entries) {
    const shard = Math.floor((pokemon.id - 1) / 128);
    (shards[shard] ||= {})[pokemon.id] = pokemon.cards;
  }
  for (const [shard, cards] of Object.entries(shards)) {
    fs.writeFileSync(path.join(output,`cards-${shard}.js`), `window.POKEMON_CARD_INDEX[${shard}]=${JSON.stringify(cards)};\n`);
  }
  const data = { indexed: indexed.size, sets, types:elements,
    species:entries.map(({cards,partners,...pokemon}) => ({
      ...pokemon, count:cards.length, ...(partners.size ? {partners:[...partners].sort((a,b) => a - b)} : {})
    })) };
  assert(data.species.length >= 1025 && indexed.size > 15000);
  fs.writeFileSync(path.join(output,'pokedex.js'), `// PokéAPI species and types; cards indexed by name from TCGdex English set checklists.\nwindow.POKEMON_CARD_INDEX={};\nwindow.POKEMON_CARD_DEX=${JSON.stringify(data)};\n`);
  console.log(`${data.species.length} Pokémon, ${indexed.size} unique matching cards from ${Object.keys(sets).length} checklists.`);
}

build().catch(error => { console.error(error); process.exitCode = 1; });
