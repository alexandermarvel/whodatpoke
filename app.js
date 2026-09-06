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

const MODE_COPY = {
  classic: { label: 'Type it', description: "See the artwork and type the Pokémon's name." },
  choice: { label: 'Multiple choice', description: 'Choose the correct name from four possible answers.' },
  recall: { label: 'Hard mode', description: 'Recall names from memory and reveal the full board.' },
  'image-recall': { label: 'Picture board', description: 'See every Pokémon image and type the names in any order.' },
  flashcard: { label: 'Flashcards', description: 'Flip each card to pair the Pokémon with its name.' },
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

const TYPE_COLORS = {
  normal: '#9fa19f', fighting: '#ff8000', flying: '#81b9ef', poison: '#9141cb', ground: '#915121', rock: '#afa981',
  bug: '#91a119', ghost: '#704170', steel: '#60a1b8', fire: '#e62829', water: '#2980ef', grass: '#3fa129',
  electric: '#fac000', psychic: '#ef4179', ice: '#3fd8ff', dragon: '#5060e1', dark: '#624d4e', fairy: '#ef70ef', unknown: '#687386',
};

const state = {
  mode: 'classic', generation: null, allPokemon: [], pool: [], queue: [], current: null,
  completed: 0, correct: 0, attempts: 0, streak: 0, bestStreak: 0, locked: false,
  completedIds: new Set(), skippedIds: new Set(), retryingSkipped: false, flashcardFlipped: false,
  sound: true, toastTimer: null, autoTimer: null, questionTimer: null,
};

const els = {
  setupScreen: document.querySelector('#setupScreen'), gameScreen: document.querySelector('#gameScreen'),
  generationGrid: document.querySelector('#generationGrid'), modeDescription: document.querySelector('#modeDescription'),
  brandButton: document.querySelector('#brandButton'), quitButton: document.querySelector('#quitButton'), soundButton: document.querySelector('#soundButton'),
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
function padId(id) { return `#${String(id).padStart(4, '0')}`; }
function displayName(slug) { return DISPLAY_NAMES[slug] || slug.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '); }
function normalize(value) { return value.toLowerCase().normalize('NFD').replace(/[♀]/g, 'f').replace(/[♂]/g, 'm').replace(/[^a-z0-9]/g, ''); }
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
  const exact = candidates.find(p => normalize(p.name) === input || normalize(displayName(p.name)) === input);
  if (exact) return exact;
  const limit = fuzzyLimit(input.length);
  if (!limit) return null;
  const ranked = candidates.map(p => ({ pokemon: p, distance: Math.min(editDistance(input, normalize(p.name)), editDistance(input, normalize(displayName(p.name)))) })).sort((a, b) => a.distance - b.distance);
  if (!ranked.length || ranked[0].distance > limit || (ranked[1] && ranked[1].distance === ranked[0].distance)) return null;
  return ranked[0].pokemon;
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}

function typeBadgesMarkup(pokemon, compact = false) {
  return pokemonTypes(pokemon).map(type => `<span class="type-badge${compact ? ' compact' : ''}" style="--type-color:${TYPE_COLORS[type] || TYPE_COLORS.unknown}">${type}</span>`).join('');
}

function hintFor(pokemon) {
  const name = displayName(pokemon.name);
  const letters = name.replace(/[^a-z]/gi, '').length;
  const types = pokemonTypes(pokemon).filter(type => type !== 'unknown').map(type => type.charAt(0).toUpperCase() + type.slice(1)).join(' / ');
  return `Starts with “${name.charAt(0)}” · ${letters} letters${types ? ` · ${types} type${pokemonTypes(pokemon).length > 1 ? 's' : ''}` : ''}`;
}

function renderGenerations() {
  els.generationGrid.innerHTML = GENERATIONS.map(gen => `
    <button class="generation-card" style="--accent:${gen.accent}" type="button" data-generation="${gen.id}" aria-label="Play Generation ${gen.roman}, ${gen.region}, ${gen.end - gen.start + 1} Pokémon">
      <span class="gen-index"><small>Generation</small><span class="roman">${gen.roman}</span></span>
      <span class="gen-copy"><span class="game-title">Pokémon ${gen.games}</span><h3>${gen.region}</h3><p>${padId(gen.start)}–${padId(gen.end)} · ${gen.end - gen.start + 1} Pokémon</p></span>
      <span class="generation-art" aria-hidden="true"><img src="${artworkUrl(gen.art[0])}" alt="" loading="lazy"><img src="${artworkUrl(gen.art[1])}" alt="" loading="lazy"></span>
      <span class="all-arrow" aria-hidden="true">→</span>
    </button>`).join('') + `
    <button class="generation-card all-generations" style="--accent:#72d2aa" type="button" data-generation="all">
      <span class="gen-index"><small>Generation</small><span class="roman">ALL</span></span>
      <span class="gen-copy"><span class="game-title">The full journey</span><h3>The complete Pokédex</h3><p>#0001–#1025 · All nine generations</p></span>
      <span class="generation-art" aria-hidden="true"><img src="${artworkUrl(25)}" alt="" loading="lazy"><img src="${artworkUrl(150)}" alt="" loading="lazy"></span>
      <span class="all-arrow" aria-hidden="true">→</span>
    </button>`;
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

async function loadPokemon() {
  const cached = localStorage.getItem('pokerecall-species-v2');
  if (cached) {
    try { const parsed = JSON.parse(cached); if (parsed.length >= 1025 && parsed.some(p => p.types?.length)) return parsed; } catch (_) { /* refresh */ }
  }
  let basePokemon = null;
  const oldCache = localStorage.getItem('pokerecall-species-v1');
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
  const [pokemon, typeMap] = await Promise.all([speciesPromise, fetchTypes().catch(() => new Map())]);
  const enriched = pokemon.map(p => ({ id: p.id, name: p.name, types: typeMap.get(p.id)?.filter(Boolean) || p.types || [] }));
  localStorage.setItem('pokerecall-species-v2', JSON.stringify(enriched));
  return enriched;
}

function selectMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-option').forEach(button => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-checked', selected);
  });
  els.modeDescription.textContent = MODE_COPY[mode].description;
}

function setModeLayouts() {
  els.classicLayout.classList.toggle('hidden', isBoardMode() || isFlashcardMode());
  els.recallLayout.classList.toggle('hidden', !isBoardMode());
  els.flashcardLayout.classList.toggle('hidden', !isFlashcardMode());
}

async function startGame(generationValue) {
  const generation = generationValue === 'all' ? null : GENERATIONS.find(gen => gen.id === Number(generationValue));
  state.generation = generation;
  setLoadingGeneration(generationValue, true);
  try {
    if (!state.allPokemon.length) state.allPokemon = await loadPokemon();
  } catch (_) {
    showToast('Could not reach the Pokédex. Check your connection and try again.');
    setLoadingGeneration(generationValue, false);
    return;
  }
  setLoadingGeneration(generationValue, false);
  state.pool = generation ? state.allPokemon.filter(p => p.id >= generation.start && p.id <= generation.end) : state.allPokemon.filter(p => p.id <= 1025);
  state.queue = shuffle(state.pool); state.current = null;
  state.completed = 0; state.correct = 0; state.attempts = 0; state.streak = 0; state.bestStreak = 0; state.locked = false;
  state.completedIds = new Set(); state.skippedIds = new Set(); state.retryingSkipped = false;
  els.sessionGeneration.textContent = generation ? `Generation ${generation.roman} · ${generation.region}` : 'All generations';
  els.gameModeSelect.value = state.mode;
  els.setupScreen.classList.remove('active'); els.gameScreen.classList.add('active'); els.quitButton.classList.remove('hidden');
  setModeLayouts(); window.scrollTo({ top: 0, behavior: 'smooth' }); updateStats();
  if (isBoardMode()) { renderRecallBoard(); setTimeout(() => els.recallInput.focus(), 150); } else nextQuestion();
}

function setLoadingGeneration(value, loading) {
  const button = document.querySelector(`[data-generation="${value}"]`);
  if (!button) return;
  if (loading) { button.dataset.original = button.innerHTML; button.disabled = true; button.innerHTML = '<span class="roman">···</span><div><h3>Opening the Pokédex</h3><p>Just a moment</p></div>'; }
  else if (button.dataset.original) { button.innerHTML = button.dataset.original; button.disabled = false; delete button.dataset.original; }
}

function updateSkipControls() {
  const count = state.skippedIds.size;
  els.skippedCount.textContent = count;
  els.retrySkippedButton.classList.toggle('hidden', !count || !(state.mode === 'classic' || state.mode === 'choice'));
  els.retrySkippedButton.setAttribute('aria-label', `Retry ${count} skipped Pokémon`);
}

function updateStats() {
  const total = state.pool.length;
  els.progressText.textContent = `${state.completed} / ${total}`;
  els.progressBar.style.width = `${total ? (state.completed / total) * 100 : 0}%`;
  els.streakText.innerHTML = `<span>◆</span> ${state.streak}`;
  updateSkipControls();
}

function switchGameMode(mode) {
  if (!MODE_COPY[mode] || mode === state.mode) return;
  clearTimeout(state.autoTimer); clearTimeout(state.questionTimer);
  state.mode = mode; selectMode(mode); els.gameModeSelect.value = mode; setModeLayouts();
  state.queue = shuffle(state.pool.filter(p => !state.completedIds.has(p.id))); state.current = null; state.locked = false;
  if (isBoardMode()) { renderRecallBoard(); setTimeout(() => els.recallInput.focus(), 100); } else nextQuestion();
  updateSkipControls();
  showToast(`${MODE_COPY[mode].label} on · ${state.completed}/${state.pool.length} progress kept`);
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
    showToast(`Back to your ${skipped.length} skipped Pokémon`);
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
  els.answerFeedback.textContent = state.mode === 'classic' ? 'Answers check automatically as you type' : 'Choose one answer';
  els.answerFeedback.className = 'answer-feedback'; els.classicHint.classList.add('hidden'); els.classicHint.textContent = '';
  els.revealName.classList.remove('visible'); els.pokemonImage.classList.remove('answer-reveal', 'loaded');
  els.dexNumber.textContent = padId(state.current.id); els.typeBadges.innerHTML = typeBadgesMarkup(state.current); els.pokemonImage.alt = 'Mystery Pokémon';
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
  els.choiceGrid.innerHTML = shuffle([state.current, ...distractors]).map(p => `<button class="choice-button" type="button" data-id="${p.id}">${displayName(p.name)}</button>`).join('');
}

function submitTypedAnswer(event) {
  event.preventDefault();
  if (state.locked) return;
  const value = els.answerInput.value.trim();
  if (!value) { els.answerFeedback.textContent = 'Type a name first'; els.answerFeedback.className = 'answer-feedback incorrect'; return; }
  const match = findSmartMatch(value, state.pool);
  if (match?.id === state.current.id) { state.attempts += 1; handleCorrect(); return; }
  state.attempts += 1; state.streak = 0; updateStats(); playTone('wrong');
  els.answerFeedback.textContent = 'Not quite—keep trying'; els.answerFeedback.className = 'answer-feedback incorrect';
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
    els.answerFeedback.textContent = 'Not that one—try again'; els.answerFeedback.className = 'answer-feedback incorrect';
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
  els.answerInput.disabled = true; els.answerFeedback.textContent = 'Correct — nicely done'; els.answerFeedback.className = 'answer-feedback correct';
  els.revealName.textContent = displayName(state.current.name); els.revealName.classList.add('visible'); els.pokemonImage.alt = displayName(state.current.name); els.pokemonImage.classList.add('answer-reveal');
  if (state.mode === 'choice') els.choiceGrid.querySelectorAll('button').forEach(button => { button.disabled = true; if (Number(button.dataset.id) === state.current.id) button.classList.add('correct'); });
  state.questionTimer = setTimeout(nextQuestion, 1050);
}

function skipQuestion() {
  if (state.locked || !state.current) return;
  clearTimeout(state.autoTimer); state.locked = true; state.skippedIds.add(state.current.id); state.attempts += 1; state.streak = 0; updateStats(); playTone('wrong');
  els.revealName.textContent = displayName(state.current.name); els.revealName.classList.add('visible'); els.pokemonImage.alt = displayName(state.current.name);
  els.answerFeedback.textContent = `${displayName(state.current.name)} banked for later`; els.answerFeedback.className = 'answer-feedback incorrect';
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
  showToast(`Retrying ${bank.length} skipped Pokémon now`); nextQuestion();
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
  els.flashcardFrontImage.alt = `Artwork clue for ${padId(pokemon.id)}`; els.flashcardBackImage.alt = displayName(pokemon.name);
  els.flashcardName.textContent = displayName(pokemon.name); els.flashcardName.style.setProperty('--name-color-a', colorA); els.flashcardName.style.setProperty('--name-color-b', colorB);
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
  showToast(`${displayName(state.current.name)} moved to the end of your study stack`); state.questionTimer = setTimeout(nextQuestion, 350);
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
  els.recallKicker.textContent = showClues ? 'Every image is a clue' : 'No clues this time';
  els.recallTitle.textContent = showClues ? 'Name what you see.' : 'Recall them from memory.';
  els.recallDescription.textContent = showClues ? 'Type any visible Pokémon. Correct names lock in and reveal their labels.' : 'Type any Pokémon from this generation. Each correct name reveals a tile.';
  els.recallGrid.innerHTML = state.pool.map(p => {
    const revealed = state.completedIds.has(p.id); const showTypes = showClues || revealed;
    return `<div class="recall-card${revealed ? ' revealed' : ''}" id="recall-${p.id}">
      <small>${padId(p.id)}</small>
      ${showTypes ? `<span class="type-badges tile-types">${typeBadgesMarkup(p, true)}</span>` : ''}
      <button class="tile-hint-button" type="button" data-hint-id="${p.id}" aria-label="Hint for Pokémon ${padId(p.id)}">?</button>
      <span class="tile-hint-bubble" role="status">${hintFor(p)}</span>
      <img src="${spriteUrl(p.id)}" alt="${revealed || showClues ? displayName(p.name) : 'Hidden Pokémon'}" loading="lazy" draggable="false">
      <span class="recall-name"><svg class="tile-check" viewBox="0 0 18 18" aria-hidden="true"><path d="m4.1 9.2 3 3.1 6.8-7"/></svg><span class="recall-name-text">${displayName(p.name)}</span></span>
    </div>`;
  }).join('');
  els.recallInput.value = ''; els.recallFeedback.textContent = 'Names can be entered in any order'; els.recallFeedback.className = 'answer-feedback';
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
    if (showError) { state.attempts += 1; state.streak = 0; updateStats(); playTone('wrong'); els.recallFeedback.textContent = 'That name isn’t in this Pokédex'; els.recallFeedback.className = 'answer-feedback incorrect'; els.recallInput.select(); }
    return false;
  }
  if (state.completedIds.has(pokemon.id)) {
    if (showError) { els.recallFeedback.textContent = `${displayName(pokemon.name)} is already complete`; els.recallFeedback.className = 'answer-feedback incorrect'; els.recallInput.select(); }
    return false;
  }
  clearTimeout(state.autoTimer); state.completedIds.add(pokemon.id); state.skippedIds.delete(pokemon.id); state.completed = state.completedIds.size;
  state.attempts += 1; state.correct += 1; state.streak += 1; state.bestStreak = Math.max(state.bestStreak, state.streak); updateStats(); playTone('correct');
  const card = document.querySelector(`#recall-${pokemon.id}`); card.classList.add('revealed', 'just-revealed'); card.querySelector('img').alt = displayName(pokemon.name);
  if (!card.querySelector('.tile-types')) card.insertAdjacentHTML('afterbegin', `<span class="type-badges tile-types">${typeBadgesMarkup(pokemon, true)}</span>`);
  setTimeout(() => card.classList.remove('just-revealed'), 650);
  els.recallFeedback.textContent = `${displayName(pokemon.name)} revealed`; els.recallFeedback.className = 'answer-feedback correct'; els.recallInput.value = '';
  if (state.completed === state.pool.length) setTimeout(finishGame, 700);
  return true;
}

function submitRecall(event) { event.preventDefault(); acceptRecallValue(true); }
function autoCheckRecall() { clearTimeout(state.autoTimer); state.autoTimer = setTimeout(() => acceptRecallValue(false), 260); }

function finishGame() {
  const accuracy = state.attempts ? Math.round((state.correct / state.attempts) * 100) : 0;
  els.resultSummary.textContent = isBoardMode() ? `You recalled all ${state.pool.length} Pokémon.` : isFlashcardMode() ? `You learned all ${state.pool.length} Pokémon in this stack.` : `You completed a ${state.pool.length}-Pokémon run, including every skip.`;
  els.resultScore.textContent = state.correct; els.resultAccuracy.textContent = `${accuracy}%`; els.resultBestStreak.textContent = state.bestStreak;
  if (!els.resultsDialog.open) els.resultsDialog.showModal(); playTone('finish');
}

function returnHome() {
  clearTimeout(state.autoTimer); clearTimeout(state.questionTimer);
  if (els.resultsDialog.open) els.resultsDialog.close();
  els.gameScreen.classList.remove('active'); els.setupScreen.classList.add('active'); els.quitButton.classList.add('hidden'); window.scrollTo({ top: 0, behavior: 'smooth' });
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

function setTheme(theme) {
  document.documentElement.dataset.theme = theme; localStorage.setItem('pokerecall-theme', theme);
  const lightNext = theme === 'dark'; els.themeButton.setAttribute('aria-label', lightNext ? 'Switch to light theme' : 'Switch to dark theme'); els.themeButton.title = lightNext ? 'Switch to light theme' : 'Switch to dark theme';
}

document.querySelectorAll('.mode-option').forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));
els.generationGrid.addEventListener('click', event => { const button = event.target.closest('[data-generation]'); if (button) startGame(button.dataset.generation); });
els.answerForm.addEventListener('submit', submitTypedAnswer); els.answerInput.addEventListener('input', autoCheckTypedAnswer);
els.choiceGrid.addEventListener('click', event => { const button = event.target.closest('.choice-button'); if (button) chooseAnswer(button); });
els.skipButton.addEventListener('click', skipQuestion); els.retrySkippedButton.addEventListener('click', retrySkipped); els.classicHintButton.addEventListener('click', revealClassicHint);
els.flashcardButton.addEventListener('click', flipFlashcard); els.flashcardAgainButton.addEventListener('click', studyFlashcardAgain); els.flashcardGotItButton.addEventListener('click', learnFlashcard); els.flashcardHintButton.addEventListener('click', revealFlashcardHint);
els.recallForm.addEventListener('submit', submitRecall); els.recallInput.addEventListener('input', autoCheckRecall);
els.recallGrid.addEventListener('click', event => { const button = event.target.closest('[data-hint-id]'); if (button) toggleTileHint(button); });
els.gameModeSelect.addEventListener('change', event => switchGameMode(event.target.value));
els.brandButton.addEventListener('click', returnHome); els.quitButton.addEventListener('click', returnHome);
els.playAgainButton.addEventListener('click', () => { els.resultsDialog.close(); startGame(state.generation ? state.generation.id : 'all'); }); els.changeSetupButton.addEventListener('click', returnHome);
els.soundButton.addEventListener('click', () => { state.sound = !state.sound; els.soundButton.classList.toggle('muted', !state.sound); els.soundButton.title = state.sound ? 'Sound on' : 'Sound off'; els.soundButton.setAttribute('aria-label', state.sound ? 'Turn sound off' : 'Turn sound on'); });
els.themeButton.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && els.gameScreen.classList.contains('active') && !els.resultsDialog.open) returnHome(); });

setTheme(localStorage.getItem('pokerecall-theme') || 'dark');
renderGenerations();
