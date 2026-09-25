const GENERATIONS = [
  { id: 1, roman: 'I', region: 'Kanto', games: 'Red & Blue', start: 1, end: 151, art: [6, 9], accent: '#ef6b55' },
  { id: 2, roman: 'II', region: 'Johto', games: 'Gold & Silver', start: 152, end: 251, art: [250, 249], accent: '#e9b94d' },
  { id: 3, roman: 'III', region: 'Hoenn', games: 'Ruby & Sapphire', start: 252, end: 386, art: [383, 382], accent: '#57a9d8' },
  { id: 4, roman: 'IV', region: 'Sinnoh', games: 'Diamond & Pearl', start: 387, end: 493, art: [483, 484], accent: '#aa87db' },
  { id: 5, roman: 'V', region: 'Unova', games: 'Black & White', start: 494, end: 649, art: [643, 644], accent: '#9daab6' },
  { id: 6, roman: 'VI', region: 'Kalos', games: 'X & Y', start: 650, end: 721, art: [716, 717], accent: '#6eb7e4' },
  { id: 7, roman: 'VII', region: 'Alola', games: 'Sun & Moon', start: 722, end: 809, art: [791, 792], accent: '#f19b55' },
  { id: 8, roman: 'VIII', region: 'Galar', games: 'Sword & Shield', start: 810, end: 905, art: [888, 889], accent: '#5fc7cc' },
  { id: 9, roman: 'IX', region: 'Paldea', games: 'Scarlet & Violet', start: 906, end: 1025, art: [1007, 1008], accent: '#d78bdf' },
];

const { languages: LANGUAGES, copy: TRANSLATIONS } = window.WHODATPOKE_I18N;
const MODE_KEYS = {
  classic: ['classic', 'classicDesc'], choice: ['choice', 'choiceDesc'], recall: ['recall', 'recallDesc'],
  'image-recall': ['imageRecall', 'imageRecallDesc'], flashcard: ['flashcard', 'flashcardDesc'],
};

const DISPLAY_NAMES = {
  'nidoran-f': 'Nidoran♀', 'nidoran-m': 'Nidoran♂', farfetchd: 'Farfetch’d', sirfetchd: 'Sirfetch’d',
  'mr-mime': 'Mr. Mime', 'mime-jr': 'Mime Jr.', 'mr-rime': 'Mr. Rime', 'type-null': 'Type: Null',
  flabebe: 'Flabébé', 'jangmo-o': 'Jangmo-o', 'hakamo-o': 'Hakamo-o', 'kommo-o': 'Kommo-o',
  'wo-chien': 'Wo-Chien', 'chien-pao': 'Chien-Pao', 'ting-lu': 'Ting-Lu', 'chi-yu': 'Chi-Yu',
  'great-tusk': 'Great Tusk', 'scream-tail': 'Scream Tail', 'brute-bonnet': 'Brute Bonnet',
  'flutter-mane': 'Flutter Mane', 'slither-wing': 'Slither Wing', 'sandy-shocks': 'Sandy Shocks',
  'iron-treads': 'Iron Treads', 'iron-bundle': 'Iron Bundle', 'iron-hands': 'Iron Hands',
  'iron-jugulis': 'Iron Jugulis', 'iron-moth': 'Iron Moth', 'iron-thorns': 'Iron Thorns',
  'roaring-moon': 'Roaring Moon', 'iron-valiant': 'Iron Valiant', 'walking-wake': 'Walking Wake',
  'iron-leaves': 'Iron Leaves', 'gouging-fire': 'Gouging Fire', 'raging-bolt': 'Raging Bolt',
  'iron-boulder': 'Iron Boulder', 'iron-crown': 'Iron Crown',
};

const TYPE_NAMES = {
  1: 'normal', 2: 'fighting', 3: 'flying', 4: 'poison', 5: 'ground', 6: 'rock', 7: 'bug', 8: 'ghost', 9: 'steel',
  10: 'fire', 11: 'water', 12: 'grass', 13: 'electric', 14: 'psychic', 15: 'ice', 16: 'dragon', 17: 'dark', 18: 'fairy',
};
const TYPE_IDS_BY_NAME = Object.fromEntries(Object.entries(TYPE_NAMES).map(([id, name]) => [name, id]));
const DEEP_LINK_SCOPES = {
  '/kanto': { kind: 'generation', value: '1' },
  '/johto': { kind: 'generation', value: '2' },
  '/hoenn': { kind: 'generation', value: '3' },
  '/most-popular-pokemon': { kind: 'collection', value: 'most-popular' },
  '/popular-pokemon': { kind: 'collection', value: 'popular' },
  '/cute-pokemon': { kind: 'collection', value: 'cute' },
  '/legendary-pokemon': { kind: 'collection', value: 'legendary' },
};

const UI_TYPE_LABELS = {
  ru: { normal:'обычный',fighting:'боевой',flying:'летающий',poison:'ядовитый',ground:'земляной',rock:'каменный',bug:'насекомый',ghost:'призрачный',steel:'стальной',fire:'огненный',water:'водный',grass:'травяной',electric:'электрический',psychic:'психический',ice:'ледяной',dragon:'драконий',dark:'тёмный',fairy:'волшебный' },
  nl: { normal:'normaal',fighting:'vecht',flying:'vliegend',poison:'gif',ground:'grond',rock:'steen',bug:'insect',ghost:'geest',steel:'staal',fire:'vuur',water:'water',grass:'gras',electric:'elektrisch',psychic:'psychisch',ice:'ijs',dragon:'draak',dark:'duister',fairy:'fee' },
  af: { normal:'normaal',fighting:'veg',flying:'vlieg',poison:'gif',ground:'grond',rock:'rots',bug:'insek',ghost:'spook',steel:'staal',fire:'vuur',water:'water',grass:'gras',electric:'elektries',psychic:'psigies',ice:'ys',dragon:'draak',dark:'donker',fairy:'feetjie' },
};

const TYPE_COLORS = {
  normal: '#9fa19f', fighting: '#ff8000', flying: '#81b9ef', poison: '#9141cb', ground: '#915121', rock: '#afa981',
  bug: '#91a119', ghost: '#704170', steel: '#60a1b8', fire: '#e62829', water: '#2980ef', grass: '#3fa129',
  electric: '#fac000', psychic: '#ef4179', ice: '#3fd8ff', dragon: '#5060e1', dark: '#624d4e', fairy: '#ef70ef', unknown: '#687386',
};

const CUTE_POKEMON_IDS = new Set([
  1, 4, 7, 25, 27, 35, 37, 39, 43, 52, 54, 58, 77, 79, 104, 113, 133, 147,
  152, 155, 158, 172, 173, 174, 175, 179, 183, 187, 190, 194, 209, 216, 220, 231,
  252, 255, 258, 263, 270, 273, 280, 300, 311, 312, 327, 333, 349, 351, 359,
  387, 390, 393, 403, 406, 417, 427, 431, 440, 446, 447, 459,
  495, 498, 501, 506, 519, 546, 548, 570, 572, 585, 587, 613,
  650, 653, 656, 659, 669, 677, 684, 700, 702, 704, 712,
  722, 725, 728, 731, 734, 742, 759, 761, 764, 774, 778, 789,
  810, 813, 816, 819, 831, 833, 848, 854, 868, 872, 876, 885,
  906, 909, 912, 915, 921, 924, 926, 931, 938, 940, 955, 968, 999,
]);

const LEGENDARY_FALLBACK_IDS = new Set([
  144,145,146,150,243,244,245,249,250,377,378,379,380,381,382,383,384,
  480,481,482,483,484,485,486,487,488,638,639,640,641,642,643,644,645,646,
  772,773,785,786,787,788,789,790,791,792,800,888,889,890,891,892,894,895,
  896,897,898,905,1001,1002,1003,1004,1007,1008,1014,1015,1016,1017,1024,
]);

// A deliberately tight group of the franchise's most recognizable mascots and enduring fan favorites.
const MOST_POPULAR_POKEMON_IDS = new Set([
  1,4,6,7,25,39,52,54,94,130,131,133,143,149,150,151,197,212,248,249,257,258,
  282,384,393,445,448,493,658,700,778,906,909,959,
]);

// The next tier of favorites. Filtering against the first set keeps the collections mutually exclusive.
const POPULAR_POKEMON_IDS = new Set([
  9,26,37,38,59,63,65,68,76,92,113,123,134,135,136,144,145,146,
  154,155,157,158,175,181,196,215,227,242,250,
  252,255,260,272,303,306,330,350,359,373,376,382,383,
  387,390,392,395,403,405,407,442,447,468,470,471,475,478,479,483,484,487,492,
  495,498,501,530,549,570,571,609,612,635,637,643,644,
  650,653,656,663,669,681,701,706,717,
  722,724,725,727,728,745,758,759,764,791,792,
  810,813,816,823,834,845,849,858,861,869,872,887,888,889,
  912,925,937,956,964,967,973,1000,
].filter(id => !MOST_POPULAR_POKEMON_IDS.has(id)));

const COLLECTION_LABEL_KEYS = {
  'most-popular': 'mostPopularPokemon', popular: 'popularPokemon', cute: 'cutePokemon', legendary: 'legendaryPokemon',
};

const state = {
  mode: 'classic', generation: null, scope: null, allPokemon: [], pool: [], queue: [], current: null,
  completed: 0, correct: 0, attempts: 0, streak: 0, bestStreak: 0, locked: false,
  completedIds: new Set(), skippedIds: new Set(), retryingSkipped: false, flashcardFlipped: false,
  sound: true, toastTimer: null, autoTimer: null, questionTimer: null,
  language: window.WHODATPOKE_SEO?.defaultLanguage || localStorage.getItem('whodatpoke-language') || 'en', typeLabels: {},
};

const els = {
  setupScreen: document.querySelector('#setupScreen'), gameScreen: document.querySelector('#gameScreen'),
  generationGrid: document.querySelector('#generationGrid'), typeGrid: document.querySelector('#typeGrid'), collectionGrid: document.querySelector('#collectionGrid'), deckTabs: document.querySelector('#deckTabs'), namesNote: document.querySelector('#namesNote'), modeDescription: document.querySelector('#modeDescription'),
  brandButton: document.querySelector('#brandButton'), quitButton: document.querySelector('#quitButton'), soundButton: document.querySelector('#soundButton'), languageSelect: document.querySelector('#languageSelect'),
  sessionGeneration: document.querySelector('#sessionGeneration'), gameModeSelect: document.querySelector('#gameModeSelect'),
  progressText: document.querySelector('#progressText'), progressBar: document.querySelector('#progressBar'), streakText: document.querySelector('#streakText'),
  classicLayout: document.querySelector('#classicLayout'), recallLayout: document.querySelector('#recallLayout'), flashcardLayout: document.querySelector('#flashcardLayout'),
  pokemonStage: document.querySelector('#pokemonStage'), dexNumber: document.querySelector('#dexNumber'), typeBadges: document.querySelector('#typeBadges'),
  pokemonImage: document.querySelector('#pokemonImage'), imageLoader: document.querySelector('#imageLoader'), revealName: document.querySelector('#revealName'),
  answerForm: document.querySelector('#answerForm'), answerInput: document.querySelector('#answerInput'), answerFeedback: document.querySelector('#answerFeedback'),
  choiceGrid: document.querySelector('#choiceGrid'), skipButton: document.querySelector('#skipButton'), retrySkippedButton: document.querySelector('#retrySkippedButton'), skippedCount: document.querySelector('#skippedCount'),
  classicHintButton: document.querySelector('#classicHintButton'), classicHint: document.querySelector('#classicHint'),
  recallForm: document.querySelector('#recallForm'), recallInput: document.querySelector('#recallInput'), recallFeedback: document.querySelector('#recallFeedback'), recallGrid: document.querySelector('#recallGrid'),
  recallKicker: document.querySelector('#recallKicker'), recallTitle: document.querySelector('#recallTitle'), recallDescription: document.querySelector('#recallDescription'),
  flashcardButton: document.querySelector('#flashcardButton'), flashcardDex: document.querySelector('#flashcardDex'), flashcardFrontTypes: document.querySelector('#flashcardFrontTypes'), flashcardBackTypes: document.querySelector('#flashcardBackTypes'),
  flashcardFrontImage: document.querySelector('#flashcardFrontImage'), flashcardBackImage: document.querySelector('#flashcardBackImage'), flashcardName: document.querySelector('#flashcardName'),
  flashcardHintButton: document.querySelector('#flashcardHintButton'), flashcardHint: document.querySelector('#flashcardHint'), flashcardAgainButton: document.querySelector('#flashcardAgainButton'), flashcardGotItButton: document.querySelector('#flashcardGotItButton'),
  resultsDialog: document.querySelector('#resultsDialog'), resultSummary: document.querySelector('#resultSummary'), resultScore: document.querySelector('#resultScore'), resultAccuracy: document.querySelector('#resultAccuracy'), resultBestStreak: document.querySelector('#resultBestStreak'),
  playAgainButton: document.querySelector('#playAgainButton'), changeSetupButton: document.querySelector('#changeSetupButton'), toast: document.querySelector('#toast'), themeButton: document.querySelector('#themeButton'),
};

function artworkUrl(id) { return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`; }
function spriteUrl(id) { return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`; }
function typeArtworkUrl(type) { return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-ix/scarlet-violet/${TYPE_IDS_BY_NAME[type]}.png`; }
function padId(id) { return `#${String(id).padStart(4, '0')}`; }
function displayName(slug) { return DISPLAY_NAMES[slug] || slug.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '); }
function t(key, values = {}) {
  const template = TRANSLATIONS[state.language]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, token) => values[token] ?? `{${token}}`);
}
function modeCopy(mode) { const [label, description] = MODE_KEYS[mode]; return { label: t(label), description: t(description) }; }
function localizedName(pokemon, language = state.language) { return pokemon?.names?.[language] || pokemon?.names?.en || displayName(pokemon?.name || ''); }
function normalize(value) { return value.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '').replace(/[♀]/g, 'f').replace(/[♂]/g, 'm').replace(/[^\p{Letter}\p{Number}]/gu, ''); }
function isBoardMode(mode = state.mode) { return mode === 'recall' || mode === 'image-recall'; }
function isFlashcardMode(mode = state.mode) { return mode === 'flashcard'; }
function pokemonTypes(pokemon) { return pokemon?.types?.length ? pokemon.types : ['unknown']; }

function editDistance(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) matrix[i][j] = Math.min(matrix[i][j], matrix[i - 2][j - 2] + 1);
    }
  }
  return matrix[a.length][b.length];
}

function fuzzyLimit(length) { return length >= 9 ? 2 : length >= 4 ? 1 : 0; }
function findSmartMatch(value, candidates) {
  const input = normalize(value);
  if (!input) return null;
  const aliasesFor = pokemon => {
    const names = [localizedName(pokemon), localizedName(pokemon, 'en'), displayName(pokemon.name), pokemon.name];
    if (state.language === 'ja') names.push(pokemon.names?.['ja-hrkt'], pokemon.names?.['ja-roma']);
    if (state.language.startsWith('zh')) names.push(pokemon.names?.['zh-Hans'], pokemon.names?.['zh-Hant']);
    return [...new Set(names.filter(Boolean))];
  };
  const exact = candidates.find(p => aliasesFor(p).some(name => normalize(name) === input));
  if (exact) return exact;
  if (!/^[a-z0-9]+$/.test(input)) return null;
  const limit = fuzzyLimit(input.length);
  if (!limit) return null;
  const ranked = candidates.map(p => ({ pokemon: p, distance: Math.min(...aliasesFor(p).map(name => editDistance(input, normalize(name)))) })).sort((a, b) => a.distance - b.distance);
  if (!ranked.length || ranked[0].distance > limit || (ranked[1] && ranked[1].distance === ranked[0].distance)) return null;
  return ranked[0].pokemon;
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}

function typeBadgesMarkup(pokemon, compact = false) {
  return pokemonTypes(pokemon).map(type => `<span class="type-badge${compact ? ' compact' : ''}" style="--type-color:${TYPE_COLORS[type] || TYPE_COLORS.unknown}">${state.typeLabels[state.language]?.[type] || type}</span>`).join('');
}

function hintFor(pokemon) {
  const name = localizedName(pokemon);
  const letters = [...normalize(name)].length;
  const types = pokemonTypes(pokemon).filter(type => type !== 'unknown').map(type => state.typeLabels[state.language]?.[type] || type).join(' / ');
  return [t('startsWith', { letter: [...name][0] }), t('letters', { count: letters }), types ? t(pokemonTypes(pokemon).length > 1 ? 'types' : 'type', { types }) : ''].filter(Boolean).join(' · ');
}

function localizedTypeLabel(type) {
  const label = UI_TYPE_LABELS[state.language]?.[type] || state.typeLabels[state.language]?.[type] || state.typeLabels.en?.[type] || type;
  return label.charAt(0).toLocaleUpperCase(state.language) + label.slice(1);
}

function renderGenerations() {
  els.generationGrid.innerHTML = GENERATIONS.map(gen => `
    <button class="generation-card" style="--accent:${gen.accent}" type="button" data-scope-kind="generation" data-scope-value="${gen.id}" aria-label="${t('playGenAria', { roman: gen.roman, region: gen.region, count: gen.end - gen.start + 1 })}">
      <span class="gen-index"><small>${t('generation')}</small><span class="roman">${gen.roman}</span></span>
      <span class="gen-copy"><span class="game-title">Pokémon ${gen.games}</span><h3>${gen.region}</h3><p>${padId(gen.start)}–${padId(gen.end)} · ${gen.end - gen.start + 1} Pokémon</p></span>
      <span class="generation-art" aria-hidden="true"><img src="${artworkUrl(gen.art[0])}" alt="" loading="lazy"><img src="${artworkUrl(gen.art[1])}" alt="" loading="lazy"></span>
      <span class="all-arrow" aria-hidden="true">→</span>
    </button>`).join('') + `
    <button class="generation-card all-generations" style="--accent:#72d2aa" type="button" data-scope-kind="generation" data-scope-value="all">
      <span class="gen-index"><small>${t('generation')}</small><span class="roman">ALL</span></span>
      <span class="gen-copy"><span class="game-title">${t('fullJourney')}</span><h3>${t('completeDex')}</h3><p>#0001–#1025 · ${t('allNine')}</p></span>
      <span class="generation-art" aria-hidden="true"><img src="${artworkUrl(25)}" alt="" loading="lazy"><img src="${artworkUrl(150)}" alt="" loading="lazy"></span>
      <span class="all-arrow" aria-hidden="true">→</span>
    </button>`;
}

function renderTypes() {
  els.typeGrid.innerHTML = Object.values(TYPE_NAMES).map(type => {
    const label = localizedTypeLabel(type);
    const count = state.allPokemon.filter(p => pokemonTypes(p).includes(type)).length;
    return `<button class="type-deck-card" style="--type-color:${TYPE_COLORS[type]}" type="button" data-scope-kind="type" data-scope-value="${type}" aria-label="${t('playTypeAria', { type: label })}">
      <span class="type-glyph" aria-hidden="true"><img src="${typeArtworkUrl(type)}" alt="" loading="lazy"></span>
      <span><strong>${t('typeDeck', { type: label })}</strong><small>${count ? `${count} Pokémon` : t('typeDeckDesc', { type: label })}</small></span>
      <span class="deck-arrow" aria-hidden="true">→</span>
    </button>`;
  }).join('');
}

function renderCollections() {
  const mostPopularCount = state.allPokemon.filter(p => MOST_POPULAR_POKEMON_IDS.has(p.id)).length || MOST_POPULAR_POKEMON_IDS.size;
  const popularCount = state.allPokemon.filter(p => POPULAR_POKEMON_IDS.has(p.id)).length || POPULAR_POKEMON_IDS.size;
  const cuteCount = state.allPokemon.filter(p => CUTE_POKEMON_IDS.has(p.id)).length || CUTE_POKEMON_IDS.size;
  const legendaryCount = state.allPokemon.filter(p => p.isLegendary || LEGENDARY_FALLBACK_IDS.has(p.id)).length || LEGENDARY_FALLBACK_IDS.size;
  els.collectionGrid.innerHTML = `
    <button class="collection-card most-popular-collection" type="button" data-scope-kind="collection" data-scope-value="most-popular" aria-label="${t('playCollectionAria', { collection: t('mostPopularPokemon') })}">
      <span class="collection-copy"><small>${t('collections')}</small><strong>${t('mostPopularPokemon')}</strong><span>${t('mostPopularPokemonDesc')} · ${mostPopularCount} Pokémon</span></span>
      <span class="collection-art" aria-hidden="true"><img src="${artworkUrl(25)}" alt="" loading="lazy"><img src="${artworkUrl(6)}" alt="" loading="lazy"></span><span class="deck-arrow" aria-hidden="true">→</span>
    </button>
    <button class="collection-card popular-collection" type="button" data-scope-kind="collection" data-scope-value="popular" aria-label="${t('playCollectionAria', { collection: t('popularPokemon') })}">
      <span class="collection-copy"><small>${t('collections')}</small><strong>${t('popularPokemon')}</strong><span>${t('popularPokemonDesc')} · ${popularCount} Pokémon</span></span>
      <span class="collection-art" aria-hidden="true"><img src="${artworkUrl(405)}" alt="" loading="lazy"><img src="${artworkUrl(887)}" alt="" loading="lazy"></span><span class="deck-arrow" aria-hidden="true">→</span>
    </button>
    <button class="collection-card cute-collection" type="button" data-scope-kind="collection" data-scope-value="cute" aria-label="${t('playCollectionAria', { collection: t('cutePokemon') })}">
      <span class="collection-copy"><small>${t('collections')}</small><strong>${t('cutePokemon')}</strong><span>${t('cutePokemonDesc')} · ${cuteCount} Pokémon</span></span>
      <span class="collection-art" aria-hidden="true"><img src="${artworkUrl(133)}" alt="" loading="lazy"><img src="${artworkUrl(700)}" alt="" loading="lazy"></span><span class="deck-arrow" aria-hidden="true">→</span>
    </button>
    <button class="collection-card legendary-collection" type="button" data-scope-kind="collection" data-scope-value="legendary" aria-label="${t('playCollectionAria', { collection: t('legendaryPokemon') })}">
      <span class="collection-copy"><small>${t('collections')}</small><strong>${t('legendaryPokemon')}</strong><span>${t('legendaryPokemonDesc')} · ${legendaryCount} Pokémon</span></span>
      <span class="collection-art" aria-hidden="true"><img src="${artworkUrl(150)}" alt="" loading="lazy"><img src="${artworkUrl(384)}" alt="" loading="lazy"></span><span class="deck-arrow" aria-hidden="true">→</span>
    </button>`;
}

function renderDeckOptions() { renderGenerations(); renderTypes(); renderCollections(); }

function selectDeckView(view) {
  els.deckTabs.querySelectorAll('[data-deck-view]').forEach(button => {
    const selected = button.dataset.deckView === view;
    button.classList.toggle('selected', selected); button.setAttribute('aria-selected', String(selected));
  });
  document.querySelectorAll('[data-deck-panel]').forEach(panel => panel.classList.toggle('active', panel.dataset.deckPanel === view));
}

function scopeFromLocation() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  return DEEP_LINK_SCOPES[path] || null;
}

async function fetchTypes() {
  const response = await fetch('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon_types.csv');
  if (!response.ok) throw new Error('Type data unavailable');
  const typeMap = new Map();
  (await response.text()).trim().split(/\r?\n/).slice(1).forEach(line => {
    const [pokemonIdValue, typeIdValue, slotValue] = line.split(',');
    const pokemonId = Number(pokemonIdValue); const type = TYPE_NAMES[Number(typeIdValue)];
    if (!type || pokemonId > 1025) return;
    if (!typeMap.has(pokemonId)) typeMap.set(pokemonId, []);
    typeMap.get(pokemonId)[Number(slotValue) - 1] = type;
  });
  return typeMap;
}

async function fetchSpeciesFlags() {
  const response = await fetch('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon_species.csv');
  if (!response.ok) throw new Error('Species data unavailable');
  const lines = (await response.text()).trim().split(/\r?\n/);
  const headers = parseCsvRow(lines.shift());
  const idIndex = headers.indexOf('id'); const legendaryIndex = headers.indexOf('is_legendary'); const mythicalIndex = headers.indexOf('is_mythical');
  const flags = new Map();
  lines.forEach(line => {
    const cells = parseCsvRow(line); const id = Number(cells[idIndex]);
    if (id && id <= 1025) flags.set(id, { isLegendary: cells[legendaryIndex] === '1', isMythical: cells[mythicalIndex] === '1' });
  });
  return flags;
}

function parseCsvRow(line) {
  const cells = []; let value = ''; let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"' && quoted && line[index + 1] === '"') { value += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { cells.push(value); value = ''; }
    else value += char;
  }
  cells.push(value); return cells;
}

async function fetchLocalizations() {
  const [speciesResponse, typesResponse] = await Promise.all([
    fetch('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon_species_names.csv'),
    fetch('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/type_names.csv'),
  ]);
  if (!speciesResponse.ok || !typesResponse.ok) throw new Error('Localization data unavailable');
  const languageById = new Map(Object.entries(LANGUAGES).filter(([, config]) => !config.usesEnglishNames).map(([code, config]) => [config.dataId, code]));
  languageById.set(1, 'ja-hrkt'); languageById.set(2, 'ja-roma');
  const namesById = new Map();
  (await speciesResponse.text()).trim().split(/\r?\n/).slice(1).forEach(line => {
    const [speciesIdValue, languageIdValue, name] = parseCsvRow(line); const speciesId = Number(speciesIdValue); const code = languageById.get(Number(languageIdValue));
    if (!code || !name || speciesId > 1025) return;
    if (!namesById.has(speciesId)) namesById.set(speciesId, {});
    namesById.get(speciesId)[code] = name;
  });
  const typeLabels = {};
  (await typesResponse.text()).trim().split(/\r?\n/).slice(1).forEach(line => {
    const [typeIdValue, languageIdValue, name] = parseCsvRow(line); const type = TYPE_NAMES[Number(typeIdValue)]; const code = languageById.get(Number(languageIdValue));
    if (!type || !code || !name) return;
    if (!typeLabels[code]) typeLabels[code] = {};
    typeLabels[code][type] = name;
  });
  return { namesById, typeLabels };
}

async function loadPokemon() {
  const cached = localStorage.getItem('whodatpoke-species-v4');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed.pokemon?.length >= 1025 && parsed.pokemon.some(p => p.types?.length) && parsed.pokemon.some(p => p.names?.fr) && parsed.pokemon.some(p => p.isLegendary)) {
        state.typeLabels = parsed.typeLabels || {}; return parsed.pokemon;
      }
    } catch (_) { /* refresh */ }
  }
  let basePokemon = null;
  const oldCache = localStorage.getItem('pokerecall-species-v2') || localStorage.getItem('pokerecall-species-v1');
  if (oldCache) {
    try { const parsed = JSON.parse(oldCache); if (parsed.length >= 1025) basePokemon = parsed; } catch (_) { /* fetch below */ }
  }
  const speciesPromise = basePokemon ? Promise.resolve(basePokemon) : fetch('https://pokeapi.co/api/v2/pokemon-species?limit=1025').then(async response => {
    if (!response.ok) throw new Error('Pokédex unavailable');
    const data = await response.json();
    return data.results.slice(0, 1025).map((item, index) => {
      const match = item.url.match(/\/(\d+)\/?$/);
      return { id: match ? Number(match[1]) : index + 1, name: item.name };
    }).sort((a, b) => a.id - b.id);
  });
  const [pokemon, typeMap, localized, speciesFlags] = await Promise.all([
    speciesPromise, fetchTypes().catch(() => new Map()), fetchLocalizations().catch(() => ({ namesById: new Map(), typeLabels: {} })), fetchSpeciesFlags().catch(() => new Map()),
  ]);
  state.typeLabels = localized.typeLabels;
  const enriched = pokemon.map(p => {
    const flags = speciesFlags.get(p.id) || {};
    return { id: p.id, name: p.name, names: { en: displayName(p.name), ...(localized.namesById.get(p.id) || {}) }, types: typeMap.get(p.id)?.filter(Boolean) || p.types || [], isLegendary: flags.isLegendary || LEGENDARY_FALLBACK_IDS.has(p.id), isMythical: Boolean(flags.isMythical) };
  });
  localStorage.setItem('whodatpoke-species-v4', JSON.stringify({ pokemon: enriched, typeLabels: state.typeLabels }));
  return enriched;
}

function selectMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-option').forEach(button => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-checked', selected);
  });
  els.modeDescription.textContent = modeCopy(mode).description;
}

function setModeLayouts() {
  els.classicLayout.classList.toggle('hidden', isBoardMode() || isFlashcardMode());
  els.recallLayout.classList.toggle('hidden', !isBoardMode());
  els.flashcardLayout.classList.toggle('hidden', !isFlashcardMode());
}

function poolForScope(kind, value) {
  if (kind === 'type') return state.allPokemon.filter(p => pokemonTypes(p).includes(value));
  if (kind === 'collection' && value === 'most-popular') return state.allPokemon.filter(p => MOST_POPULAR_POKEMON_IDS.has(p.id));
  if (kind === 'collection' && value === 'popular') return state.allPokemon.filter(p => POPULAR_POKEMON_IDS.has(p.id));
  if (kind === 'collection' && value === 'cute') return state.allPokemon.filter(p => CUTE_POKEMON_IDS.has(p.id));
  if (kind === 'collection' && value === 'legendary') return state.allPokemon.filter(p => p.isLegendary || LEGENDARY_FALLBACK_IDS.has(p.id));
  const generation = value === 'all' ? null : GENERATIONS.find(gen => gen.id === Number(value));
  return generation ? state.allPokemon.filter(p => p.id >= generation.start && p.id <= generation.end) : state.allPokemon.filter(p => p.id <= 1025);
}

function scopeLabel() {
  if (!state.scope) return t('allGenerations');
  if (state.scope.kind === 'type') return t('typeDeck', { type: localizedTypeLabel(state.scope.value) });
  if (state.scope.kind === 'collection') return t(COLLECTION_LABEL_KEYS[state.scope.value] || 'collections');
  return state.generation ? `${t('generation')} ${state.generation.roman} · ${state.generation.region}` : t('allGenerations');
}

async function startGame(kind, value, sourceButton = null) {
  const generation = kind === 'generation' && value !== 'all' ? GENERATIONS.find(gen => gen.id === Number(value)) : null;
  state.generation = generation; state.scope = { kind, value };
  setLoadingDeckButton(sourceButton, true);
  try {
    if (!state.allPokemon.length) state.allPokemon = await loadPokemon();
  } catch (_) {
    showToast(t('networkError'));
    setLoadingDeckButton(sourceButton, false);
    return;
  }
  setLoadingDeckButton(sourceButton, false);
  state.pool = poolForScope(kind, value);
  if (!state.pool.length) { showToast(t('networkError')); return; }
  state.queue = shuffle(state.pool); state.current = null;
  state.completed = 0; state.correct = 0; state.attempts = 0; state.streak = 0; state.bestStreak = 0; state.locked = false;
  state.completedIds = new Set(); state.skippedIds = new Set(); state.retryingSkipped = false;
  els.sessionGeneration.textContent = scopeLabel();
  els.gameModeSelect.value = state.mode;
  els.setupScreen.classList.remove('active'); els.gameScreen.classList.add('active'); els.quitButton.classList.remove('hidden');
  setModeLayouts(); window.scrollTo({ top: 0, behavior: 'smooth' }); updateStats();
  if (isBoardMode()) { renderRecallBoard(); setTimeout(() => els.recallInput.focus(), 150); } else nextQuestion();
}

function setLoadingDeckButton(button, loading) {
  if (!button) return;
  if (loading) { button.dataset.original = button.innerHTML; button.disabled = true; button.innerHTML = `<span class="roman">···</span><div><h3>${t('openingDex')}</h3><p>${t('justMoment')}</p></div>`; }
  else if (button.dataset.original) { button.innerHTML = button.dataset.original; button.disabled = false; delete button.dataset.original; }
}

function updateSkipControls() {
  const count = state.skippedIds.size;
  els.skippedCount.textContent = count;
  els.retrySkippedButton.classList.toggle('hidden', !count || !(state.mode === 'classic' || state.mode === 'choice'));
  els.retrySkippedButton.setAttribute('aria-label', t('retryAria', { count }));
}

function updateStats() {
  const total = state.pool.length;
  els.progressText.textContent = `${state.completed} / ${total}`;
  els.progressBar.style.width = `${total ? (state.completed / total) * 100 : 0}%`;
  els.streakText.innerHTML = `<span>◆</span> ${state.streak}`;
  updateSkipControls();
}

function switchGameMode(mode) {
  if (!MODE_KEYS[mode] || mode === state.mode) return;
  clearTimeout(state.autoTimer); clearTimeout(state.questionTimer);
  state.mode = mode; selectMode(mode); els.gameModeSelect.value = mode; setModeLayouts();
  state.queue = shuffle(state.pool.filter(p => !state.completedIds.has(p.id))); state.current = null; state.locked = false;
  if (isBoardMode()) { renderRecallBoard(); setTimeout(() => els.recallInput.focus(), 100); } else nextQuestion();
  updateSkipControls();
  showToast(t('modeKept', { mode: modeCopy(mode).label, done: state.completed, total: state.pool.length }));
}

function refillQueueIfNeeded() {
  if (state.queue.length) return true;
  const unresolved = state.pool.filter(p => !state.completedIds.has(p.id));
  if (!unresolved.length) return false;
  const skipped = unresolved.filter(p => state.skippedIds.has(p.id));
  const other = unresolved.filter(p => !state.skippedIds.has(p.id));
  state.queue = [...shuffle(skipped), ...shuffle(other)];
  if (skipped.length) {
    state.retryingSkipped = true;
    showToast(t('backSkipped', { count: skipped.length }));
  }
  return true;
}

function nextQuestion() {
  clearTimeout(state.questionTimer);
  if (!refillQueueIfNeeded()) { finishGame(); return; }
  state.current = state.queue.shift(); state.locked = false;
  clearTransientFocus();
  if (isFlashcardMode()) renderFlashcard(); else renderClassicQuestion();
}

function renderClassicQuestion() {
  els.answerInput.value = ''; els.answerInput.disabled = false;
  els.answerFeedback.textContent = state.mode === 'classic' ? t('autoCheck') : t('chooseOne');
  els.answerFeedback.className = 'answer-feedback'; els.classicHint.classList.add('hidden'); els.classicHint.textContent = '';
  els.revealName.classList.remove('visible'); els.pokemonImage.classList.remove('answer-reveal', 'loaded');
  els.dexNumber.textContent = padId(state.current.id); els.typeBadges.innerHTML = typeBadgesMarkup(state.current); els.pokemonImage.alt = t('mysteryPokemon');
  els.imageLoader.classList.add('active');
  els.pokemonImage.onerror = () => { if (!els.pokemonImage.src.includes('/sprites/pokemon/')) els.pokemonImage.src = spriteUrl(state.current.id); else els.imageLoader.classList.remove('active'); };
  els.pokemonImage.onload = () => { els.imageLoader.classList.remove('active'); els.pokemonImage.classList.add('loaded'); };
  els.pokemonImage.src = artworkUrl(state.current.id);
  if (state.mode === 'choice') { els.answerForm.classList.add('hidden'); els.choiceGrid.classList.remove('hidden'); renderChoices(); }
  else { els.answerForm.classList.remove('hidden'); els.choiceGrid.classList.add('hidden'); setTimeout(() => els.answerInput.focus(), 120); }
  updateSkipControls();
}

function renderChoices() {
  const distractors = shuffle(state.pool.filter(p => p.id !== state.current.id)).slice(0, 3);
  clearTransientFocus();
  els.choiceGrid.innerHTML = shuffle([state.current, ...distractors]).map(p => `<button class="choice-button" type="button" data-id="${p.id}">${localizedName(p)}</button>`).join('');
}

function submitTypedAnswer(event) {
  event.preventDefault();
  if (state.locked) return;
  const value = els.answerInput.value.trim();
  if (!value) { els.answerFeedback.textContent = t('typeFirst'); els.answerFeedback.className = 'answer-feedback incorrect'; return; }
  const match = findSmartMatch(value, state.pool);
  if (match?.id === state.current.id) { state.attempts += 1; handleCorrect(); return; }
  state.attempts += 1; state.streak = 0; updateStats(); playTone('wrong');
  els.answerFeedback.textContent = t('notQuite'); els.answerFeedback.className = 'answer-feedback incorrect';
  els.answerInput.select(); els.answerForm.classList.add('shake'); setTimeout(() => els.answerForm.classList.remove('shake'), 350);
}

function autoCheckTypedAnswer() {
  clearTimeout(state.autoTimer);
  if (state.locked || state.mode !== 'classic') return;
  const questionId = state.current?.id;
  state.autoTimer = setTimeout(() => {
    if (state.locked || state.current?.id !== questionId) return;
    const match = findSmartMatch(els.answerInput.value, state.pool);
    if (match?.id === state.current.id) { state.attempts += 1; handleCorrect(); }
  }, 260);
}

function chooseAnswer(button) {
  if (state.locked) return;
  state.attempts += 1;
  if (Number(button.dataset.id) === state.current.id) { button.classList.add('correct'); button.blur(); handleCorrect(); }
  else {
    state.streak = 0; updateStats(); playTone('wrong'); button.classList.add('wrong'); button.disabled = true;
    els.answerFeedback.textContent = t('wrongChoice'); els.answerFeedback.className = 'answer-feedback incorrect';
    button.blur();
  }
}

function clearTransientFocus() {
  const active = document.activeElement;
  if (active instanceof HTMLElement && (active.matches('.choice-button') || active.closest('.choice-grid'))) active.blur();
}

function handleCorrect() {
  clearTimeout(state.autoTimer); state.locked = true; state.completedIds.add(state.current.id); state.skippedIds.delete(state.current.id);
  state.completed = state.completedIds.size; state.correct += 1; state.streak += 1; state.bestStreak = Math.max(state.bestStreak, state.streak);
  updateStats(); playTone('correct');
  els.answerInput.disabled = true; els.answerFeedback.textContent = t('correctDone'); els.answerFeedback.className = 'answer-feedback correct';
  els.revealName.textContent = localizedName(state.current); els.revealName.classList.add('visible'); els.pokemonImage.alt = localizedName(state.current); els.pokemonImage.classList.add('answer-reveal');
  if (state.mode === 'choice') els.choiceGrid.querySelectorAll('button').forEach(button => { button.disabled = true; if (Number(button.dataset.id) === state.current.id) button.classList.add('correct'); });
  state.questionTimer = setTimeout(nextQuestion, 1050);
}

function skipQuestion() {
  if (state.locked || !state.current) return;
  clearTimeout(state.autoTimer); state.locked = true; state.skippedIds.add(state.current.id); state.attempts += 1; state.streak = 0; updateStats(); playTone('wrong');
  els.revealName.textContent = localizedName(state.current); els.revealName.classList.add('visible'); els.pokemonImage.alt = localizedName(state.current);
  els.answerFeedback.textContent = t('banked', { name: localizedName(state.current) }); els.answerFeedback.className = 'answer-feedback incorrect';
  if (state.mode === 'choice') els.choiceGrid.querySelectorAll('button').forEach(button => { button.disabled = true; if (Number(button.dataset.id) === state.current.id) button.classList.add('correct'); });
  state.questionTimer = setTimeout(nextQuestion, 1050);
}

function retrySkipped() {
  if (!state.skippedIds.size) return;
  clearTimeout(state.autoTimer); clearTimeout(state.questionTimer);
  const bank = shuffle(state.pool.filter(p => state.skippedIds.has(p.id) && !state.completedIds.has(p.id)));
  const currentReturn = state.current && !state.completedIds.has(state.current.id) && !state.skippedIds.has(state.current.id) ? [state.current] : [];
  const remaining = state.queue.filter(p => !state.completedIds.has(p.id) && !state.skippedIds.has(p.id) && p.id !== state.current?.id);
  state.queue = [...bank, ...currentReturn, ...remaining]; state.current = null; state.locked = false; state.retryingSkipped = true;
  showToast(t('retrying', { count: bank.length })); nextQuestion();
}

function revealClassicHint() {
  if (!state.current) return;
  els.classicHint.textContent = hintFor(state.current); els.classicHint.classList.remove('hidden');
}

function renderFlashcard() {
  const pokemon = state.current; const types = pokemonTypes(pokemon); const colorA = TYPE_COLORS[types[0]] || TYPE_COLORS.unknown; const colorB = TYPE_COLORS[types[1]] || colorA;
  state.flashcardFlipped = false; els.flashcardButton.classList.remove('flipped'); els.flashcardButton.setAttribute('aria-pressed', 'false');
  els.flashcardDex.textContent = padId(pokemon.id); els.flashcardFrontTypes.innerHTML = typeBadgesMarkup(pokemon); els.flashcardBackTypes.innerHTML = typeBadgesMarkup(pokemon);
  els.flashcardFrontImage.src = artworkUrl(pokemon.id); els.flashcardBackImage.src = artworkUrl(pokemon.id);
  els.flashcardFrontImage.alt = t('artworkClue', { number: padId(pokemon.id) }); els.flashcardBackImage.alt = localizedName(pokemon);
  els.flashcardName.textContent = localizedName(pokemon); els.flashcardName.style.setProperty('--name-color-a', colorA); els.flashcardName.style.setProperty('--name-color-b', colorB);
  els.flashcardName.classList.toggle('dual-type-name', types.length > 1);
  els.flashcardHint.textContent = ''; els.flashcardHint.classList.add('hidden');
}

function flipFlashcard() {
  state.flashcardFlipped = !state.flashcardFlipped; els.flashcardButton.classList.toggle('flipped', state.flashcardFlipped); els.flashcardButton.setAttribute('aria-pressed', String(state.flashcardFlipped));
  if (state.flashcardFlipped) playTone('correct');
}

function studyFlashcardAgain() {
  if (!state.current || state.locked) return;
  state.locked = true; state.attempts += 1; state.streak = 0; state.queue.push(state.current); updateStats();
  showToast(t('movedStack', { name: localizedName(state.current) })); state.questionTimer = setTimeout(nextQuestion, 350);
}

function learnFlashcard() {
  if (!state.current || state.locked) return;
  state.locked = true; state.completedIds.add(state.current.id); state.skippedIds.delete(state.current.id); state.completed = state.completedIds.size;
  state.attempts += 1; state.correct += 1; state.streak += 1; state.bestStreak = Math.max(state.bestStreak, state.streak); updateStats(); playTone('correct');
  els.flashcardButton.classList.add('learned'); state.questionTimer = setTimeout(() => { els.flashcardButton.classList.remove('learned'); nextQuestion(); }, 500);
}

function revealFlashcardHint() {
  if (!state.current) return;
  els.flashcardHint.textContent = hintFor(state.current); els.flashcardHint.classList.remove('hidden');
}

function renderRecallBoard() {
  const showClues = state.mode === 'image-recall';
  els.recallGrid.classList.toggle('show-clues', showClues);
  els.recallKicker.textContent = showClues ? t('everyImage') : t('noClues');
  els.recallTitle.textContent = showClues ? t('imageTitle') : t('recallTitle');
  els.recallDescription.textContent = showClues ? t('imageBody') : t('recallBody');
  els.recallGrid.innerHTML = state.pool.map(p => {
    const revealed = state.completedIds.has(p.id); const showTypes = showClues || revealed;
    return `<div class="recall-card${revealed ? ' revealed' : ''}" id="recall-${p.id}">
      <small>${padId(p.id)}</small>
      ${showTypes ? `<span class="type-badges tile-types">${typeBadgesMarkup(p, true)}</span>` : ''}
      <button class="tile-hint-button" type="button" data-hint-id="${p.id}" aria-label="${t('hintAria', { number: padId(p.id) })}">?</button>
      <span class="tile-hint-bubble" role="status">${hintFor(p)}</span>
      <img src="${spriteUrl(p.id)}" alt="${revealed || showClues ? localizedName(p) : t('hiddenPokemon')}" loading="lazy" draggable="false">
      <span class="recall-name"><svg class="tile-check" viewBox="0 0 18 18" aria-hidden="true"><path d="m4.1 9.2 3 3.1 6.8-7"/></svg><span class="recall-name-text">${localizedName(p)}</span></span>
    </div>`;
  }).join('');
  els.recallInput.value = ''; els.recallFeedback.textContent = t('namesAnyOrder'); els.recallFeedback.className = 'answer-feedback';
}

function toggleTileHint(button) {
  const card = button.closest('.recall-card'); const opening = !card.classList.contains('hint-open');
  els.recallGrid.querySelectorAll('.hint-open').forEach(item => item.classList.remove('hint-open'));
  if (opening) card.classList.add('hint-open');
}

function acceptRecallValue(showError = false) {
  const value = els.recallInput.value.trim();
  if (!value) return false;
  const pokemon = findSmartMatch(value, state.pool);
  if (!pokemon) {
    if (showError) { state.attempts += 1; state.streak = 0; updateStats(); playTone('wrong'); els.recallFeedback.textContent = t('notInDex'); els.recallFeedback.className = 'answer-feedback incorrect'; els.recallInput.select(); }
    return false;
  }
  if (state.completedIds.has(pokemon.id)) {
    if (showError) { els.recallFeedback.textContent = t('alreadyComplete', { name: localizedName(pokemon) }); els.recallFeedback.className = 'answer-feedback incorrect'; els.recallInput.select(); }
    return false;
  }
  clearTimeout(state.autoTimer); state.completedIds.add(pokemon.id); state.skippedIds.delete(pokemon.id); state.completed = state.completedIds.size;
  state.attempts += 1; state.correct += 1; state.streak += 1; state.bestStreak = Math.max(state.bestStreak, state.streak); updateStats(); playTone('correct');
  const card = document.querySelector(`#recall-${pokemon.id}`); card.classList.add('revealed', 'just-revealed'); card.querySelector('img').alt = localizedName(pokemon);
  if (!card.querySelector('.tile-types')) card.insertAdjacentHTML('afterbegin', `<span class="type-badges tile-types">${typeBadgesMarkup(pokemon, true)}</span>`);
  setTimeout(() => card.classList.remove('just-revealed'), 650);
  els.recallFeedback.textContent = t('revealed', { name: localizedName(pokemon) }); els.recallFeedback.className = 'answer-feedback correct'; els.recallInput.value = '';
  if (state.completed === state.pool.length) setTimeout(finishGame, 700);
  return true;
}

function submitRecall(event) { event.preventDefault(); acceptRecallValue(true); }
function autoCheckRecall() { clearTimeout(state.autoTimer); state.autoTimer = setTimeout(() => acceptRecallValue(false), 260); }

function finishGame() {
  const accuracy = state.attempts ? Math.round((state.correct / state.attempts) * 100) : 0;
  els.resultSummary.textContent = t(isBoardMode() ? 'boardResult' : isFlashcardMode() ? 'flashResult' : 'runResult', { count: state.pool.length });
  els.resultScore.textContent = state.correct; els.resultAccuracy.textContent = `${accuracy}%`; els.resultBestStreak.textContent = state.bestStreak;
  if (!els.resultsDialog.open) els.resultsDialog.showModal(); playTone('finish');
}

function returnHome(updateUrl = true) {
  clearTimeout(state.autoTimer); clearTimeout(state.questionTimer);
  if (els.resultsDialog.open) els.resultsDialog.close();
  els.gameScreen.classList.remove('active'); els.setupScreen.classList.add('active'); els.quitButton.classList.add('hidden'); window.scrollTo({ top: 0, behavior: 'smooth' });
  if (updateUrl && scopeFromLocation()) { window.history.pushState({}, '', '/'); window.WHODATPOKE_SEO?.applyLanguageMetadata(state.language); }
}

function showToast(message) {
  clearTimeout(state.toastTimer); els.toast.textContent = message; els.toast.classList.add('visible');
  state.toastTimer = setTimeout(() => els.toast.classList.remove('visible'), 3500);
}

function playTone(type) {
  if (!state.sound) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext; const context = new AudioContext();
    const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.connect(gain); gain.connect(context.destination);
    const now = context.currentTime; oscillator.type = 'sine';
    if (type === 'correct') { oscillator.frequency.setValueAtTime(440, now); oscillator.frequency.exponentialRampToValueAtTime(720, now + .12); }
    else if (type === 'finish') { oscillator.frequency.setValueAtTime(420, now); oscillator.frequency.exponentialRampToValueAtTime(880, now + .28); }
    else { oscillator.frequency.setValueAtTime(190, now); oscillator.frequency.exponentialRampToValueAtTime(135, now + .13); }
    gain.gain.setValueAtTime(.08, now); gain.gain.exponentialRampToValueAtTime(.001, now + (type === 'finish' ? .35 : .18)); oscillator.start(now); oscillator.stop(now + .36);
  } catch (_) { /* audio is optional */ }
}

function applyLanguage(language, announce = false) {
  const nextLanguage = LANGUAGES[language] ? language : 'en';
  state.language = nextLanguage; localStorage.setItem('whodatpoke-language', nextLanguage);
  document.documentElement.lang = LANGUAGES[nextLanguage].html;
  window.WHODATPOKE_SEO?.applyLanguageMetadata(nextLanguage);
  els.languageSelect.value = nextLanguage;
  document.querySelector('#languageShort').textContent = LANGUAGES[nextLanguage].short;
  els.languageSelect.setAttribute('aria-label', t('language'));
  els.languageSelect.closest('.language-picker').title = t('language');
  document.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(element => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-aria]').forEach(element => { element.setAttribute('aria-label', t(element.dataset.i18nAria)); });
  els.modeDescription.textContent = modeCopy(state.mode).description;
  renderDeckOptions();
  els.namesNote.classList.toggle('hidden', !LANGUAGES[nextLanguage].usesEnglishNames);
  if (state.scope || state.pool.length) els.sessionGeneration.textContent = scopeLabel();
  if (els.gameScreen.classList.contains('active')) {
    if (isBoardMode()) {
      const pending = els.recallInput.value; renderRecallBoard(); els.recallInput.value = pending;
    } else if (state.current && isFlashcardMode()) {
      els.flashcardFrontTypes.innerHTML = typeBadgesMarkup(state.current); els.flashcardBackTypes.innerHTML = typeBadgesMarkup(state.current);
      els.flashcardName.textContent = localizedName(state.current); els.flashcardBackImage.alt = localizedName(state.current);
      if (!els.flashcardHint.classList.contains('hidden')) els.flashcardHint.textContent = hintFor(state.current);
    } else if (state.current) {
      els.typeBadges.innerHTML = typeBadgesMarkup(state.current);
      els.choiceGrid.querySelectorAll('[data-id]').forEach(button => { const pokemon = state.pool.find(item => item.id === Number(button.dataset.id)); if (pokemon) button.textContent = localizedName(pokemon); });
      if (els.revealName.classList.contains('visible')) { els.revealName.textContent = localizedName(state.current); els.pokemonImage.alt = localizedName(state.current); }
      if (!els.classicHint.classList.contains('hidden')) els.classicHint.textContent = hintFor(state.current);
      if (els.answerFeedback.className === 'answer-feedback') els.answerFeedback.textContent = state.mode === 'classic' ? t('autoCheck') : t('chooseOne');
    }
  }
  updateSkipControls();
  if (announce) showToast(t('languageChanged', { language: LANGUAGES[nextLanguage].label }));
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme; localStorage.setItem('whodatpoke-theme', theme);
  const lightNext = theme === 'dark'; els.themeButton.setAttribute('aria-label', lightNext ? 'Switch to light theme' : 'Switch to dark theme'); els.themeButton.title = lightNext ? 'Switch to light theme' : 'Switch to dark theme';
}

document.querySelectorAll('.mode-option').forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));
els.deckTabs.addEventListener('click', event => { const button = event.target.closest('[data-deck-view]'); if (button) selectDeckView(button.dataset.deckView); });
document.querySelector('.generation-section').addEventListener('click', event => {
  const button = event.target.closest('[data-scope-kind]');
  if (button) startGame(button.dataset.scopeKind, button.dataset.scopeValue, button);
});
document.querySelector('#popularDecks').addEventListener('click', event => {
  const link = event.target.closest('a[data-scope-kind]');
  if (!link) return;
  event.preventDefault(); window.history.pushState({}, '', link.getAttribute('href')); window.WHODATPOKE_SEO?.applyLanguageMetadata(state.language);
  startGame(link.dataset.scopeKind, link.dataset.scopeValue);
});
els.answerForm.addEventListener('submit', submitTypedAnswer); els.answerInput.addEventListener('input', autoCheckTypedAnswer);
els.choiceGrid.addEventListener('click', event => { const button = event.target.closest('.choice-button'); if (button) chooseAnswer(button); });
els.skipButton.addEventListener('click', skipQuestion); els.retrySkippedButton.addEventListener('click', retrySkipped); els.classicHintButton.addEventListener('click', revealClassicHint);
els.flashcardButton.addEventListener('click', flipFlashcard); els.flashcardAgainButton.addEventListener('click', studyFlashcardAgain); els.flashcardGotItButton.addEventListener('click', learnFlashcard); els.flashcardHintButton.addEventListener('click', revealFlashcardHint);
els.recallForm.addEventListener('submit', submitRecall); els.recallInput.addEventListener('input', autoCheckRecall);
els.recallGrid.addEventListener('click', event => { const button = event.target.closest('[data-hint-id]'); if (button) toggleTileHint(button); });
els.gameModeSelect.addEventListener('change', event => switchGameMode(event.target.value));
els.brandButton.addEventListener('click', returnHome); els.quitButton.addEventListener('click', returnHome);
els.playAgainButton.addEventListener('click', () => { els.resultsDialog.close(); startGame(state.scope?.kind || 'generation', state.scope?.value || 'all'); }); els.changeSetupButton.addEventListener('click', returnHome);
els.soundButton.addEventListener('click', () => { state.sound = !state.sound; els.soundButton.classList.toggle('muted', !state.sound); els.soundButton.title = state.sound ? 'Sound on' : 'Sound off'; els.soundButton.setAttribute('aria-label', state.sound ? 'Turn sound off' : 'Turn sound on'); });
els.themeButton.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
els.languageSelect.addEventListener('change', event => {
  const language = event.target.value; const productionHost = Object.values(window.WHODATPOKE_SEO?.editions || {}).some(edition => edition.host === window.location.hostname);
  if (productionHost && window.WHODATPOKE_SEO?.editions[language]?.host !== window.location.hostname) window.location.assign(window.WHODATPOKE_SEO.urlFor(language));
  else applyLanguage(language, true);
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && els.gameScreen.classList.contains('active') && !els.resultsDialog.open) returnHome(); });
window.addEventListener('popstate', () => { const linkedScope = scopeFromLocation(); if (linkedScope) startGame(linkedScope.kind, linkedScope.value); else returnHome(false); });

setTheme(localStorage.getItem('whodatpoke-theme') || localStorage.getItem('pokerecall-theme') || 'dark');
applyLanguage(state.language);
loadPokemon().then(pokemon => {
  state.allPokemon = pokemon; renderTypes(); renderCollections();
  const linkedScope = scopeFromLocation(); if (linkedScope) startGame(linkedScope.kind, linkedScope.value);
}).catch(() => { /* the selected deck will retry */ });
