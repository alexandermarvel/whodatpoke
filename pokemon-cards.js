'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const L = window.COLLECTOR_LOCALE;
  const V = window.CARD_VIEW;
  const dex = window.POKEMON_CARD_DEX;
  const rankings = window.POKEMON_CARD_RANKINGS;
  const {MOST_POPULAR_POKEMON_IDS: favorites} = window;
  const species = new Map(dex.species.map(pokemon => [pokemon.id, pokemon]));
  const colors = ['','#a4a7a4','#ff994f','#92bcf5','#bf80e1','#c58e66','#c1ae72','#adbc4b','#b897db','#85acbf','#f77d76','#75b7ff','#87cf68','#f6db64','#fa89b0','#7cddef','#8e97f8','#aa95a0','#ec9bdd'];
  const storageKey = 'whodatpoke-cards-v1';
  const stored = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const label = pokemon => pokemon.names[L.language] || pokemon.names.en;
  const typeLabel = type => dex.types[type].labels[L.language] || dex.types[type].labels.en;
  const art = id => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  const normalize = value => String(value ?? '').normalize('NFKD').toLowerCase().replace(/\p{M}+/gu,'').replace(/[^\p{L}\p{N}♀♂]/gu,'');
  const number = id => `#${String(id).padStart(4,'0')}`;
  const sets = new Map(Object.entries(dex.sets).map(([id,[name,date]]) => [id,{id,name,date}]));
  const details = new Map();
  const detailRequests = new Map();
  const results = { pokemon:null, cards:[], run:0, active:null, variant:0 };
  const nameIndex = dex.species.map(pokemon => [pokemon, [...new Set([pokemon.slug,...Object.values(pokemon.names)].map(normalize))]]);
  const {generations,debutRegion,collections: makeCollections} = window.POKEMON_CATALOG_FILTERS;
  const collections = makeCollections(species);
  const directoryFilters = ['dexGeneration','dexRegion','dexCollection'].map($);
  const directorySort = $('dexSort');
  const collator = new Intl.Collator(L.language,{sensitivity:'base'});
  let selectedType = 0;
  let rankingMode = 'all';
  let ordinarySort = directorySort.value;

  function badges(pokemon) {
    return pokemon.types.map(type => `<span class="dex-badge" style="--type:${colors[type]}">${V.esc(typeLabel(type))}</span>`).join('');
  }

  function distance(a,b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (a.length >= b.length) i++;
      if (b.length >= a.length) j++;
    }
    return edits + a.length - i + b.length - j <= 1;
  }

  const finishNames = {
    normal:'Normal', holofoil:'Holofoil', reverseholofoil:'Reverse holofoil', unlimited:'Unlimited',
    unlimitedholofoil:'Unlimited holofoil', '1stedition':'1st Edition',
    '1steditionnormal':'1st Edition normal', '1steditionholofoil':'1st Edition holofoil'
  };
  const snapshotDate = day => new Intl.DateTimeFormat(L.language,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day));
  const speciesLink = id => V.esc(L.url(`pokemon-cards.html?pokemon=${id}`));

  function renderChase(pokemon, card, matchLabel) {
    const {id,types} = pokemon;
    const record = {...card,image:card.image ? `https://assets.tcgdex.net/en/${card.image}` : ''};
    const image = V.image(record,'en','low');
    const artwork = image ? `<img src="${V.esc(image)}" ${V.imageAttributes(record,'en','low')} width="245" height="342" loading="lazy" decoding="async" alt="">` : '<span>Artwork unavailable</span>';
    const set = sets.get(card.set)?.name || card.set;
    return `<article class="dex-tile dex-chase-tile" style="--type:${colors[types[0]]}">
      <a class="dex-chase-card" href="${V.esc(V.url(card.id))}">
        <div class="dex-chase-art">${artwork}</div>
        <strong data-no-translate>${V.esc(card.name)}</strong>
        <small data-no-translate>${V.esc(set)} · ${V.esc('#'+card.number)}</small>
      </a>
      <span class="dex-ranking-price">${V.money(card.cents/100)}</span>
      <small class="dex-quote-detail">${V.esc(finishNames[card.finish] || card.finish)} · ${V.esc(snapshotDate(card.day))}</small>
      <a class="dex-species-link" data-pokemon="${id}" href="${speciesLink(id)}"><span data-no-translate>${V.esc(label(pokemon))}</span> cards ↗</a>
      ${matchLabel}
    </article>`;
  }

  function rankingScore(id) {
    const entry = rankings.species[id];
    return rankingMode === 'chase' ? entry?.chase?.cents || 0 : entry?.totalCents || 0;
  }

  function renderRankingNote() {
    const note = $('dexRankingNote');
    const through = snapshotDate(rankings.asOf);
    const notes = {
      popular:'Fan favorites from Learn Pokémon.',
      chase:`Each Pokémon’s highest available raw quote. English TCGplayer snapshots through ${through}. Artwork is a catalog reference.`,
      value:`One default price per card, summed across each Pokémon’s priced cards. English TCGplayer snapshots through ${through}.`
    };
    note.textContent = notes[rankingMode] || (L.edition === 'en' ? '' : 'Price rankings are available for the English card edition.');
    note.hidden = !note.textContent;
  }

  function directoryMatches(rawQuery) {
    const query = normalize(rawQuery);
    if (!query) return dex.species.map(pokemon => ({pokemon, priority:0}));
    const isNumber = /^\d+$/.test(query);
    const numericQuery = String(Number(query));
    const exactNumber = isNumber && rawQuery.trim().startsWith('#');
    let matches = [];
    for (const [pokemon,names] of nameIndex) {
      const terms = isNumber ? [String(pokemon.id)] : names;
      const term = isNumber ? numericQuery : query;
      if (terms.includes(term)) matches.push({pokemon, priority:0});
      else if (!exactNumber && terms.some(name => name.startsWith(term))) matches.push({pokemon, priority:1});
      else if (!isNumber && terms.some(name => name.includes(term))) matches.push({pokemon, priority:2});
    }
    if (!matches.length && query.length >= 4 && !isNumber) {
      matches = nameIndex.filter(([,names]) => names.some(name => distance(name,query)))
        .map(([pokemon]) => ({pokemon, priority:0}));
    }
    const anchors = matches.filter(match => match.priority === 0);
    if (anchors.length !== 1 || (isNumber && matches.length > 1)) return matches;

    const {pokemon: anchor} = anchors[0];
    const directIds = new Set(matches.map(match => match.pokemon.id));
    const partners = new Set(anchor.partners);
    for (const pokemon of dex.species) {
      if (directIds.has(pokemon.id)) continue;
      if (anchor.family && pokemon.family === anchor.family) matches.push({pokemon, priority:3, relation:'Evolution family'});
      else if (partners.has(pokemon.id)) matches.push({pokemon, priority:4, relation:'TAG TEAM partner'});
    }
    return matches;
  }

  function renderDirectory() {
    const query = $('dexSearch').value;
    const [generation,region,collection] = directoryFilters.map(input => input.value);
    const priced = rankingMode === 'chase' || rankingMode === 'value';
    const matches = directoryMatches(query).filter(({pokemon}) =>
      (!selectedType || pokemon.types.includes(selectedType)) &&
      (!generation || pokemon.generation === Number(generation)) &&
      (!region || debutRegion(pokemon) === region) &&
      (!collection || collections[collection](pokemon)) &&
      (rankingMode !== 'popular' || favorites.has(pokemon.id)) &&
      (!priced || rankingScore(pokemon.id) > 0)
    );
    const compare = priced ? (a,b) => rankingScore(b.id) - rankingScore(a.id) :
      ordinarySort === 'name' ? (a,b) => collator.compare(label(a),label(b)) :
      ordinarySort === 'count' ? (a,b) => b.count - a.count :
      (a,b) => a.id - b.id;
    matches.sort((a,b) => a.priority - b.priority || compare(a.pokemon,b.pokemon) || a.pokemon.id - b.pokemon.id);
    directorySort.value = priced ? 'market' : ordinarySort;
    directorySort.disabled = priced;
    $('dexClear').disabled = !(query || selectedType || generation || region || collection || rankingMode !== 'all' || ordinarySort !== 'number');
    renderRankingNote();
    $('dexCount').textContent = `${matches.length.toLocaleString(L.language)} Pokémon`;
    $('dexGrid').classList.toggle('dex-chase-grid',rankingMode === 'chase');
    $('dexGrid').innerHTML = matches.length ? matches.map(({pokemon,relation}) => {
      const {id,types} = pokemon;
      const rank = rankings.species[id];
      const matchLabel = relation ? `<small class="dex-search-match">${relation}</small>` : '';
      if (rankingMode === 'chase') return renderChase(pokemon,rank.chase,matchLabel);
      const value = rankingMode === 'value' ? `<span class="dex-ranking-price">${V.money(rank.totalCents/100)}</span><small class="dex-quote-detail">${rank.pricedCount.toLocaleString(L.language)} priced cards</small>` : '';
      return `<a class="dex-tile" data-pokemon="${id}" style="--type:${colors[types[0]]}" href="${speciesLink(id)}"><span class="dex-id">${number(id)}</span><img src="${art(id)}" width="138" height="138" loading="lazy" decoding="async" alt=""><strong data-no-translate>${V.esc(label(pokemon))}</strong><span class="dex-tile-types">${badges(pokemon)}</span>${matchLabel}${value}</a>`;
    }).join('') : '<div class="empty">No Pokémon match these filters.</div>';
  }

  async function get(path) {
    return L.fetchCatalog(path,{signal:AbortSignal.timeout(14000)});
  }

  function saved() {
    try {
      const data = JSON.parse(stored(storageKey) || '{}');
      return {owned:new Set(data.owned || []),wanted:new Set(data.wanted || [])};
    } catch { return {owned:new Set(),wanted:new Set()}; }
  }

  function button(kind,id,checked) {
    const text = kind === 'owned' ? (checked ? '✓ Owned' : '+ Collect') : (checked ? '★ Watching' : '☆ Watch');
    return `<button type="button" class="${checked?'on':''}" data-toggle="${kind}" data-id="${V.esc(id)}" aria-pressed="${checked}">${text}</button>`;
  }

  function quoteFor(card) {
    const record = details.get(card.id) || card, primary = V.priceInfo(record);
    if(L.edition!=='en'&&!primary.localized)return {...primary,localized:window.CARD_MARKET.localizedQuotes(record)[0]||null};
    return window.CARD_MARKET.otherFinish(record,primary) || primary;
  }
  const market = card => window.CARD_MARKET.displayQuote(details.get(card.id)||card,quoteFor(card));
  const oddsNumber=new Intl.NumberFormat(L.language,{maximumSignificantDigits:2});
  function oddsBadge(card) {
    const rate=window.CARD_CONTEXT.context(card).rate;
    if(!rate)return '';
    const packs=oddsNumber.format((rate.count||1)/rate.chance);
    const scope=rate.count?'Estimated card pull rate':'Estimated rarity pull rate';
    return `<span class="card-pull-badge" title="${scope}">${rate.count?'Estimated pull':'Rarity pull'} · 1 in ${packs} packs</span>`;
  }
  const orderByNumber = (a,b) => String(a.localId).localeCompare(String(b.localId), undefined, {numeric:true});

  function visibleCards() {
    const filter = normalize($('pokemonCardFilter').value), set = $('pokemonSetFilter').value, sort = $('pokemonCardSort').value;
    const list = results.cards.filter(card => (set === 'all' || card.set?.id === set) && normalize(`${card.name} ${card.localId} ${card.set?.name || ''}`).includes(filter));
    const rarity=window.CARD_RARITY;
    const byRarity=rarity.isSort(sort) && rarity.comparator(sort,card=>details.get(card.id)||card,()=>L.edition);
    return list.sort((a,b) => {
      if(byRarity) return byRarity(a,b)||(b.set?.date||'').localeCompare(a.set?.date||'')||orderByNumber(a,b);
      if (sort === 'name') return a.name.localeCompare(b.name,L.language) || orderByNumber(a,b);
      if (sort === 'number') return orderByNumber(a,b);
      if (sort.startsWith('price')) {
        const order = window.CARD_MARKET.compareQuotes(market(a),market(b),sort);
        if (order) return order;
      }
      return (b.set?.date || '').localeCompare(a.set?.date || '') || orderByNumber(a,b);
    });
  }

  function renderCards() {
    const list = visibleCards(), {owned,wanted} = saved();
    $('pokemonCardGrid').innerHTML = list.length ? list.map(card => {
      const quote = quoteFor(card);
      const detail = details.get(card.id) || card, image = V.image(detail,L.edition,'low'), id = L.cardKey(card.id);
      const price = window.CARD_MARKET.displayQuote(detail,quote);
      const ask = price?.basis === 'seller-ask';
      const priceNote = ask ? [price.seller,price.printing,price.condition,price.day].filter(Boolean).join(' · ') :
        quote.localized ? `${quote.localized.printing} · ${quote.localized.day}` : quote.archived?.day || '';
      const priceLabel = ask ? `${L.t('SELLER ASK')} · ${price.currency}` : quote.localized ? `${quote.localized.provider} · ${quote.localized.currency}` :
        quote.referenceFinish ? quote.referenceFinish.toUpperCase() + (quote.archived ? ' · ARCHIVE' : ' MARKET') : quote.archived ? 'ARCHIVED MARKET' : 'TCG MARKET';
      const artwork = image ? `<img src="${V.esc(image)}" ${V.imageAttributes(detail,L.edition,'low')} alt="" width="245" height="342" loading="lazy">` : '<span>Artwork unavailable</span>';
      return `<article class="card-tile" style="--card-glow:${V.accent(detail)}"><button type="button" class="card-open" data-card="${V.esc(card.id)}"><div class="card-art">${artwork}</div><div class="card-caption"><div class="card-title-row"><strong data-no-translate>${V.esc(card.name)}</strong><span>#${V.esc(card.localId)}</span></div><p class="card-rarity" data-no-translate>${V.esc(card.set?.name || '')}</p>${oddsBadge(detail)}${L.edition==='en'||price?`<div class="card-price"><small title="${V.esc(priceNote)}">${V.esc(priceLabel)}</small><b>${V.money(price?.amount,price?.currency)}</b></div>`:''}</div></button><div class="tile-actions">${button('owned',card.id,owned.has(id))}${button('wanted',card.id,wanted.has(id))}</div></article>`;
    }).join('') : '<div class="empty">No cards match these filters.</div>';
    for (const img of $('pokemonCardGrid').querySelectorAll('img')) {
      img.addEventListener('error',() => img.replaceWith(Object.assign(document.createElement('span'),{textContent:'Artwork unavailable'})));
    }
  }

  function requestCard(brief) {
    if (details.has(brief.id)) return Promise.resolve(details.get(brief.id));
    if (detailRequests.has(brief.id)) return detailRequests.get(brief.id);
    const key = `tcgdex-card-${L.edition}-${brief.id}`;
    let cached;
    try { cached = JSON.parse(stored(key)); } catch { /* An invalid cache entry can be replaced. */ }
    const fresh = !brief.editionScan && cached?.data?.id === brief.id && cached.time > Date.now() - 21600000;
    const source = fresh ? Promise.resolve(cached.data) : get(`cards/${encodeURIComponent(brief.id)}`);
    const pending = source.then(card => {
      const record = window.PROMO_ORIGINS.prepare({...brief,...card});
      details.set(record.id,record);
      if (!fresh) {
        try { localStorage.setItem(key,JSON.stringify({time:Date.now(),data:card})); } catch { /* The browser cache is optional. */ }
      }
      return record;
    }).finally(() => detailRequests.delete(brief.id));
    detailRequests.set(brief.id,pending);
    return pending;
  }

  async function loadPrices(cards, run) {
    let done = 0;
    const queue = cards.values();
    await Promise.all(Array.from({length:6},async () => {
      for (const card of queue) {
        if (run !== results.run) break;
        try { await requestCard(card); } catch { /* Unavailable quotes stay blank. */ }
        if (run !== results.run) break;
        done++;
        $('pokemonCardStatus').textContent = `${cards.length} cards · checked ${done}/${cards.length} for raw market prices`;
      }
    }));
    if (run !== results.run) return;
    const priced = cards.filter(card => market(card)).length;
    $('pokemonCardStatus').textContent = `${cards.length} cards · market price available for ${priced}`;
    renderCards();
  }

  async function showPokemon(pokemon) {
    const run = ++results.run;
    results.pokemon = pokemon;
    results.cards = [];
    $('dexDirectory').hidden = true;
    $('pokemonCardResults').hidden = false;
    $('pokemonCardTitle').textContent = label(pokemon);
    $('profileNumber').textContent = number(pokemon.id);
    $('profileArt').src = art(pokemon.id);
    $('profileTypes').innerHTML = badges(pokemon);
    $('viewPokemonDex').href = L.url('pokedex.html?pokemon='+pokemon.id);
    $('pokemonProfile').style.setProperty('--type',colors[pokemon.types[0]]);
    window.POKEMON_SPOTLIGHT.render(pokemon);
    $('pokemonCardFilter').value = '';
    $('pokemonSetFilter').replaceChildren(new Option(L.t('All sets'),'all'));
    $('pokemonCardGrid').replaceChildren();
    $('pokemonCardStatus').textContent = 'Finding cards across sets…';
    window.WHODATPOKE_SEO?.applyLanguageMetadata(L.language,{name:label(pokemon)});
    try {
      await L.ready;
      if (run !== results.run) return;
      window.POKEMON_SPOTLIGHT.render(pokemon);
      const cards = await window.SPECIES_CARD_CATALOG.cards(pokemon);
      if (run !== results.run) return;
      results.cards = cards;
      window.POKEMON_SPOTLIGHT.render(pokemon,cards);
      const matchingSets = [...new Map(cards.filter(card => card.set).map(card => [card.set.id,card.set])).values()];
      for (const set of matchingSets.sort((a,b) => a.name.localeCompare(b.name,L.language))) $('pokemonSetFilter').add(new Option(set.name,set.id));
      renderCards();
      $('pokemonCardStatus').textContent = `${cards.length} cards${L.edition==='en'?'':` · ${cards.filter(card=>market(card)).length} with price references`}`;
      if (cards.length && L.edition === 'en') void loadPrices(cards,run);
    } catch {
      if (run !== results.run) return;
      $('pokemonCardStatus').textContent = 'The card catalog is temporarily unavailable.';
      $('pokemonCardGrid').innerHTML = '<div class="empty"><button class="quiet-button" data-retry-cards>Retry</button></div>';
    }
  }

  function showDirectory() {
    results.run++;
    results.pokemon = null;
    $('pokemonCardResults').hidden = true;
    $('dexDirectory').hidden = false;
    window.WHODATPOKE_SEO?.applyLanguageMetadata(L.language);
  }

  async function openCard(id) {
    const brief = results.cards.find(card => card.id === id);
    if (!brief) return;
    results.active = id;
    results.variant = 0;
    $('detailContent').innerHTML = `<div class="empty"><strong id="detailName">${V.esc(brief.name)}</strong>Loading card details…</div>`;
    if (!$('cardDialog').open) $('cardDialog').showModal();
    try {
      const card = await requestCard(brief);
      if (results.active === id && $('cardDialog').open) drawDetail(card);
    } catch {
      if (results.active === id && $('cardDialog').open) drawDetail(brief);
    }
  }

  function drawDetail(card) {
    const {owned,wanted} = saved(), id = L.cardKey(card.id);
    $('detailContent').innerHTML = V.render(card,{preview:true,variant:results.variant,owned:owned.has(id),wanted:wanted.has(id)});
    V.bindPrinting($('detailContent'),index=>{results.variant=index;drawDetail(card);});
  }

  function toggle(kind,id) {
    const current = saved(), key = L.cardKey(id);
    if (current[kind].has(key)) current[kind].delete(key); else current[kind].add(key);
    try { localStorage.setItem(storageKey,JSON.stringify({owned:[...current.owned],wanted:[...current.wanted]})); } catch { return; }
    window.dispatchEvent(new Event('collectionupdated'));
    renderCards();
    const active = details.get(results.active) || results.cards.find(card => card.id === results.active);
    if (active && $('cardDialog').open) drawDetail(active);
  }

  function navigate(id) {
    const url = new URL(location.href);
    if (id) url.searchParams.set('pokemon',id); else url.searchParams.delete('pokemon');
    history.pushState({},'',url);
    route();
    window.scrollTo(0,0);
  }

  function route() {
    const pokemon = species.get(Number(new URL(location.href).searchParams.get('pokemon')));
    if (pokemon) void showPokemon(pokemon); else showDirectory();
  }

  const rankButtons = [...$('dexRankings').querySelectorAll('[data-dex-rank]')];
  for (const button of rankButtons) {
    if (L.edition !== 'en' && ['chase','value'].includes(button.dataset.dexRank)) button.disabled = true;
  }
  function selectRanking(mode) {
    rankingMode = mode;
    for (const button of rankButtons) {
      const active = button.dataset.dexRank === mode;
      button.setAttribute('aria-pressed',String(active));
      button.classList.toggle('selected',active);
    }
  }
  $('dexRankings').onclick = event => {
    const selected = event.target.closest('[data-dex-rank]');
    if (!selected || selected.disabled) return;
    selectRanking(selected.dataset.dexRank);
    renderDirectory();
  };
  $('dexTypes').innerHTML = '<button type="button" class="dex-type" data-type="0" aria-pressed="true">All types</button>' + Object.keys(dex.types).map(type =>
    `<button type="button" class="dex-type" data-type="${type}" style="--type:${colors[type]}" aria-pressed="false">${V.esc(typeLabel(type))}</button>`).join('');
  function selectType(type) {
    selectedType = type;
    for (const button of $('dexTypes').children) button.setAttribute('aria-pressed',String(Number(button.dataset.type) === type));
  }
  $('dexTypes').onclick = event => {
    const chip = event.target.closest('[data-type]');
    if (!chip) return;
    selectType(Number(chip.dataset.type));
    renderDirectory();
  };
  const [generationFilter,regionFilter] = directoryFilters;
  generations.forEach((roman,index) => generationFilter.add(new Option(L.t('Generation {number}').replace('{number}',roman),index + 1)));
  for (const region of new Set(dex.species.map(debutRegion).filter(Boolean))) {
    regionFilter.add(new Option(L.t(region),region));
  }
  for (const filter of directoryFilters) filter.onchange = renderDirectory;
  directorySort.onchange = () => {
    ordinarySort = directorySort.value;
    renderDirectory();
  };
  $('dexClear').onclick = () => {
    $('dexSearch').value = '';
    for (const filter of directoryFilters) filter.value = '';
    selectType(0);
    selectRanking('all');
    ordinarySort = 'number';
    renderDirectory();
    $('dexSearch').focus();
  };
  $('dexSearch').oninput = renderDirectory;
  $('dexGrid').addEventListener('error',event => {
    if (event.target.matches?.('.dex-chase-art img')) {
      event.target.replaceWith(Object.assign(document.createElement('span'),{textContent:'Artwork unavailable'}));
    }
  },true);
  $('dexGrid').onclick = event => {
    const link = event.target.closest('[data-pokemon]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(Number(link.dataset.pokemon));
  };
  $('returnDex').onclick = event => { if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate(null); $('dexSearch').focus(); } };
  $('pokemonCardFilter').oninput = renderCards;
  $('pokemonSetFilter').onchange = renderCards;
  const sort = $('pokemonCardSort');
  window.CARD_RARITY.addOptions(sort,L.t);
  const sortKey = 'whodatpoke-pokemon-card-sort';
  const preferred = stored(sortKey) || stored('whodatpoke-card-sort');
  if ([...sort.options].some(option => option.value === preferred)) sort.value = preferred;
  sort.onchange = () => {
    try { localStorage.setItem(sortKey,sort.value); } catch { /* The selected sort still works. */ }
    renderCards();
  };
  $('pokemonCardGrid').onclick = event => {
    const control = event.target.closest('[data-card],[data-toggle],[data-retry-cards]');
    if (!control) return;
    if (control.dataset.toggle) toggle(control.dataset.toggle,control.dataset.id);
    else if (control.dataset.card) void openCard(control.dataset.card);
    else if (results.pokemon) void showPokemon(results.pokemon);
  };
  $('detailContent').onclick = event => {
    const button = event.target.closest('[data-toggle],[data-step]');
    if (button?.dataset.toggle) toggle(button.dataset.toggle,button.dataset.id);
    else if (button?.dataset.step) {
      const list = visibleCards(), index = list.findIndex(card => card.id === results.active);
      const target = list[(index + Number(button.dataset.step) + list.length) % list.length];
      if (target) void openCard(target.id);
    }
  };
  $('closeDialog').onclick = () => $('cardDialog').close();
  $('cardDialog').onclick = event => { if (event.target === $('cardDialog')) $('cardDialog').close(); };
  $('cardDialog').addEventListener('close',() => { results.active = null; });
  window.addEventListener('popstate',() => { $('cardDialog').close(); route(); });
  renderDirectory();
  route();
})();
