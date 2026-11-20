'use strict';
(() => {
  const $ = id=>document.getElementById(id);
  const fields = ['catalogType','catalogGeneration','catalogRegion','catalogCollection','catalogSet'];
  const normalize = value=>String(value ?? '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/['’]/g,'').replace(/[^\p{L}\p{N}♀♂]+/gu,' ').trim();
  function script(src) {
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=src;
      tag.onload=resolve;
      tag.onerror=()=>{tag.remove();reject(Error(src));};
      document.head.append(tag);
    });
  }
  let resources, artistResources;
  function create(locale) {
    let species, rules, names, cjkNames, sets = new Map(), cached = new Map();
    const collator = new Intl.Collator(locale.language,{sensitivity:'base',numeric:true});
    async function prepare(directory,artist) {
      resources ||= Promise.all(['data/by-pokemon/pokedex.js','pokemon-popularity.js','pokemon-catalog-filters.js',
        ...(locale.edition==='en'?['data/all-cards-en.js']:[])].map(script)).catch(error=>{resources=null;throw error;});
      await resources;
      if (artist && locale.edition==='en') {
        artistResources ||= script('data/card-artists-en.js').catch(()=>{artistResources=null;});
        await artistResources;
      }
      const dex=window.POKEMON_CARD_DEX;
      const filters=window.POKEMON_CATALOG_FILTERS;
      species=new Map(dex.species.map(p=>[p.id,p]));
      rules=filters.collections(species);
      names=new Map();
      const language=locale.editions[locale.edition].language;
      for (const pokemon of species.values()) {
        const name=normalize(pokemon.names[language] || pokemon.names.en);
        const first=name.split(' ')[0];
        if (!names.has(first)) names.set(first,[]);
        names.get(first).push([name,pokemon.id]);
      }
      if (['ja','ko','zh-cn','zh-tw'].includes(locale.edition)) {
        cjkNames=[...names.values()].flat().sort((a,b)=>b[0].length-a[0].length);
      }
      const snapshot=window.ALL_CARDS_EN;
      sets=new Map(Object.entries(snapshot?.sets || {}).map(([id,[name,date]])=>[id,{id,name,date}]));
      for (const set of directory) sets.set(set.id,{...sets.get(set.id),...set,date:set.releaseDate||sets.get(set.id)?.date||''});
      cached=new Map((snapshot?.rows || []).map(([id,name,localId,set,image,pokemon])=>
        [id,{id,name,localId,set,image:image?`https://assets.tcgdex.net/en/${image}`:'',pokemon}]));
      const options = {
        catalogType:Object.entries(dex.types).map(([id,type])=>[id,type.labels[locale.language]||type.labels.en]).sort((a,b)=>collator.compare(a[1],b[1])),
        catalogGeneration:filters.generations.map((label,i)=>[i+1,`Generation ${label}`]),
        catalogRegion:[...new Set(dex.species.map(filters.debutRegion).filter(Boolean))].map(region=>[region,region]),
        catalogSet:[...sets.values()].sort((a,b)=>collator.compare(a.name,b.name)).map(set=>[set.id,set.name])
      };
      for (const [id,rows] of Object.entries(options)) {
        const select=$(id), value=select.value;
        select.replaceChildren(select.options[0],...rows.map(([key,label])=>new Option(locale.t(label),key)));
        if ([...select.options].some(option=>option.value===value)) select.value=value;
      }
    }
    function identify(value) {
      if (!value) return [];
      const matches=new Set(), tokens=value.split(' ');
      if (cjkNames) {
        let remaining=value;
        for (const [name,id] of cjkNames) {
          if (!name || !remaining.includes(name)) continue;
          matches.add(id);
          remaining=remaining.replaceAll(name,' ');
        }
      } else {
        for (let i=0;i<tokens.length;i++) {
          const remainder=tokens.slice(i).join(' ')+' ';
          for (const [name,id] of names.get(tokens[i]) || []) if (remainder.startsWith(name+' ')) matches.add(id);
        }
      }
      return [...matches];
    }
    function cards(live = [], artist = '') {
      const all=artist ? new Map() : new Map(cached);
      if (artist && !live.length) {
        const featured=locale.edition==='en' && window.CARD_ARTISTS_EN?.featured;
        const ids=featured && Object.hasOwn(featured,artist)?featured[artist].ids:[];
        for (const id of ids) if (cached.has(id)) all.set(id,cached.get(id));
      }
      const setIds=[...sets.keys()].sort((a,b)=>b.length-a.length);
      for (const row of live) {
        if (!row.id || !row.name) continue;
        const previous=cached.get(row.id);
        const set=previous?.set || row.id.slice(0,row.id.lastIndexOf('-'));
        all.set(row.id,{...previous,...row,localId:String(row.localId ?? ''),image:row.image||previous?.image,
          set:sets.has(set)?set:setIds.find(id=>row.id.startsWith(id+'-')) || set,
          pokemon:Array.isArray(row.dexId) && row.dexId.length ? row.dexId.map(Number) :
            previous?.pokemon || identify(normalize(row.name))});
      }
      return [...all.values()].map(card=>{
        const set=sets.get(card.set);
        return {...card,setName:set?.name || card.set,setDate:set?.date || '',
          search:normalize([card.name,card.localId,card.id,set?.name].join(' '))};
      });
    }
    function predicate() {
      const [type,generation,region,collection,set]=fields.map(id=>$(id).value);
      if (!(type || generation || region || collection || set)) return ()=>true;
      const accepted=new Set();
      if (type || generation || region || collection) {
        for (const p of species.values()) {
          if ((!type || p.types.includes(+type)) && (!generation || p.generation===+generation) &&
            (!region || window.POKEMON_CATALOG_FILTERS.debutRegion(p)===region) &&
            (!collection || rules[collection](p))) accepted.add(p.id);
        }
      }
      return card=>(!set || card.set===set) &&
        (!(type || generation || region || collection) || card.pokemon.some(id=>accepted.has(id)));
    }
    return {prepare,cards,predicate,fields};
  }
  window.ALL_CARD_CATALOG={create,normalize};
})();
