'use strict';
(() => {
  const generations = ['I','II','III','IV','V','VI','VII','VIII','IX'];
  const regions = ['Kanto','Johto','Hoenn','Sinnoh','Unova','Kalos','Alola','Galar','Paldea'];
  const starterIds = [1,4,7,152,155,158,252,255,258,387,390,393,495,498,501,650,653,656,722,725,728,810,813,816,906,909,912];
  const pseudo = new Set([149,248,373,376,445,635,706,784,887,998]);
  const debutRegion = ({id,generation}) => {
    if (id===808 || id===809) return 'Pokémon GO';
    if (id>=899 && id<=905) return 'Hisui';
    if ((id>=1011 && id<=1017) || id===1025) return 'Kitakami';
    if (id>=1018 && id<=1024) return 'The Indigo Disk';
    return regions[generation-1];
  };
  function collections(species) {
    const starterFamilies = new Set(starterIds.map(id=>species.get(id).family));
    return {
      cute: pokemon=>window.CUTE_POKEMON_IDS.has(pokemon.id),
      legendary: pokemon=>pokemon.legendary,
      pseudo: pokemon=>pseudo.has(pokemon.id),
      mythical: pokemon=>pokemon.mythical,
      starter: pokemon=>starterFamilies.has(pokemon.family),
      popular: pokemon=>window.MOST_POPULAR_POKEMON_IDS.has(pokemon.id)
    };
  }
  window.POKEMON_CATALOG_FILTERS = {generations,debutRegion,collections};
})();
