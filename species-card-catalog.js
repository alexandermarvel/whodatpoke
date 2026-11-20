'use strict';
(() => {
  const L=window.COLLECTOR_LOCALE;
  const sets=new Map(Object.entries(window.POKEMON_CARD_DEX.sets).map(([id,[name,date]])=>[id,{id,name,date}]));
  const requests=new Map();
  let foreignSets;
  async function get(path) {
    const response = await fetch(`${L.api}/${path}`, {signal:AbortSignal.timeout(14000)});
    if (!response.ok) throw Error(`Card catalog returned ${response.status}`);
    return response.json();
  }

  function loadScript(path) {
    if (!requests.has(path)) {
      requests.set(path,new Promise((resolve,reject) => {
        const script = document.createElement('script');
        script.src = path;
        script.onload = resolve;
        script.onerror = () => { requests.delete(path); script.remove(); reject(Error('Card catalog unavailable')); };
        document.head.append(script);
      }));
    }
    return requests.get(path);
  }

  async function englishCards(id) {
    const shard = Math.floor((id - 1) / 128);
    await loadScript(`data/by-pokemon/cards-${shard}.js`);
    return (window.POKEMON_CARD_INDEX[shard]?.[id] || []).map(([cardId,name,localId,setId,image]) => ({
      id:cardId,name,localId,set:sets.get(setId),image:image ? `https://assets.tcgdex.net/en/${image}` : ''
    }));
  }

  async function localizedCards(pokemon) {
    const name = pokemon.names[L.editions[L.edition].language] || pokemon.names.en;
    foreignSets ||= get('sets').then(rows => rows.sort((a,b) => b.id.length - a.id.length)).catch(error => { foreignSets = null; throw error; });
    const [cards, directory] = await Promise.all([get(`cards?${new URLSearchParams({name:`like:${name}`})}`),foreignSets]);
    const word = name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const match = /\p{Script=Latin}/u.test(name) ? new RegExp(`(?:^|[^\\p{L}\\p{N}])${word}(?=$|[^\\p{L}\\p{N}])`, 'iu') : null;
    return cards.filter(card => match ? match.test(card.name) : card.name.includes(name)).map(card => {
      const set = directory.find(set => card.id.startsWith(`${set.id}-`));
      return {...card,set:set && {...set,date:sets.get(set.id)?.date || ''}};
    });
  }

  window.SPECIES_CARD_CATALOG={loadScript,cards:pokemon=>L.edition==='en'?englishCards(pokemon.id):localizedCards(pokemon)};
})();
