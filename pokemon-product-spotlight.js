'use strict';
(() => {
  const data=window.POKEMON_PRODUCT_SPOTLIGHT,L=window.COLLECTOR_LOCALE,V=window.CARD_VIEW;
  const canonical=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}+/gu,'').replace(/[’']/g,'')
    .replace(/[^\p{L}\p{N}♀♂]+/gu,' ').trim();
  const safeLink=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}};
  const safeImage=value=>/^assets\/[\w/.-]+$/i.test(value||'')?value:safeLink(value);
  const titleMatches=(title,name)=> {
    const a=canonical(title),b=canonical(name);
    return b&&(/^[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}\p{Script=Hangul}\d ]+$/u.test(b)
      ? b.length>=2&&a.includes(b) : ` ${a} `.includes(` ${b} `));
  };
  function editionProducts(pokemon,cards,edition){
    if(edition==='en')return [];
    const language=L.editions[edition]?.language,words=[pokemon.names[language],pokemon.names.en].filter(Boolean);
    const cardIds=new Set(cards.map(c=>c.id)),found=new Map();
    for(const {products} of Object.values(window.CARD_EDITION_RELEASES?.[edition]?.sets||{})){
      for(const p of products||[]){
        const named=words.some(name=>titleMatches(p.name,name));
        const includes=p.promos?.some(c=>cardIds.has(c.cardId)||words.some(name=>titleMatches(c.name,name)));
        if(!named&&!includes)continue;
        found.set(p.id,{id:p.id,title:p.name,type:p.type,image:p.image,source:p.source,
          relation:includes?'included':'featured',score:(includes?12:0)+(/^(upc|spc|premium|etb|collection)/.test(p.type)?20:p.type==='booster-pack'?0:8)});
      }
    }
    return [...found.values()].sort((a,b)=>b.score-a.score);
  }
  function packMatches(cards){
    const options=new Map();
    for(const card of cards){
      const id=card.set?.id;
      if(!id||/promo|pocket/i.test(card.rarity||''))continue;
      // Never promote a stamp, digital reward, starter-deck exclusive, or promo
      // as a card you can pull randomly from a booster.
      const origin=window.CARD_CONTEXT.context(card).origin;
      const photo=origin.artwork;
      if(origin.kind!=='booster'||!photo?.image||origin.stamp)continue;
      const source=origin.source||photo.source;
      if(!options.has(id))options.set(id,{id:'set-'+id,title:origin.title||card.set.name,type:'pack',image:photo.image,
        source,relation:'pack',date:origin.date||card.set.date||''});
    }
    return [...options.values()].sort((a,b)=>b.date.localeCompare(a.date));
  }
  function itemsFor(pokemon,cards=[]){
    const edition=L.edition;
    const seeded=(data?.data[edition]?.[pokemon.id]||[]).map(([id,relation])=>{
      const [title,type,image,source,buy]=data.products[id];
      return {id,title,type,image,source,buy,relation};
    });
    const results=[],seen=new Set(),images=new Set();
    function* candidates(){
      yield* editionProducts(pokemon,cards,edition);
      yield* seeded;
      yield* packMatches(cards);
    }
    for(const p of candidates()){
      if(!safeImage(p.image)||!safeLink(p.source))continue;
      const name=canonical(p.title),img=canonical(p.image);
      if(seen.has(name)||images.has(img))continue;
      seen.add(name);images.add(img);results.push(p);
      if(results.length===5)break;
    }
    return results;
  }
  function linkFor(product){
    if(safeLink(product.buy))return product.buy;
    if(L.edition!=='en')return product.source;
    const search=new URL('https://www.tcgplayer.com/search/pokemon/product');
    search.searchParams.set('productLineName','pokemon');
    search.searchParams.set('q',product.title);
    return search.href;
  }
  function render(pokemon,cards=[]){
    const shelf=document.getElementById('pokemonSpotlight'),track=document.getElementById('pokemonSpotlightTrack');
    if(!shelf||!track)return;
    const products=itemsFor(pokemon,cards);
    const owner=L.edition+'/'+pokemon.id;
    const signature=owner+'|'+products.map(p=>p.id+':'+p.relation).join('|');
    if(track.dataset.signature===signature)return;
    const changedOwner=track.dataset.owner!==owner;
    track.dataset.owner=owner;
    track.dataset.signature=signature;
    shelf.hidden=!products.length;
    document.getElementById('pokemonSpotlightHeading').textContent=L.t(
      products.length&&products.every(product=>product.relation==='pack')?'Find this Pokémon in packs':'Featured products');
    const {esc}=V;
    track.innerHTML=products.map(p=>{
      const relation=L.t(({included:'Includes this Pokémon',featured:'Features this Pokémon',pack:'Random pull'})[p.relation]);
      const action=L.t(L.edition==='en'?'Find listings':'View product');
      return `<a class="pokemon-spotlight-item" href="${esc(linkFor(p))}" data-product-id="${esc(p.id)}" data-product-relation="${esc(p.relation)}"
        target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title+' · '+relation+' · '+action)}" title="${esc(p.title+' · '+action)}">
        <span class="pokemon-spotlight-art"><img src="${esc(p.image)}" width="156" height="112" loading="lazy" decoding="async" alt="" referrerpolicy="no-referrer">
          <span class="pokemon-spotlight-image-error" hidden aria-hidden="true">◇</span></span>
        <strong data-no-translate>${esc(p.title)}</strong><small>${esc(relation)} <span aria-hidden="true">↗</span></small>
      </a>`;
    }).join('');
    if(changedOwner)track.scrollLeft=0;
    for(const img of track.querySelectorAll('img')){
      const hide=()=>{img.hidden=true;img.nextElementSibling.hidden=false;};
      img.addEventListener('error',hide,{once:true});
      if(img.complete&&!img.naturalWidth)hide();
    }
  }
  window.POKEMON_SPOTLIGHT={itemsFor,render};
})();
