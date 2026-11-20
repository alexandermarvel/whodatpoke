'use strict';
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const themes={me:151,sv:283,swsh:207,sm:39,xy:343,bw:214,col:44,hgss:48,pl:249,dp:204,ex:112,ecard:58,neo:262,gym:13,base:41,lc:39,pop:168,tk:210,mc:36,tcgp:174,misc:215};
  function eraFor(set){return window.CARD_ARCHIVE?.eras.find(e=>e.sets.some(s=>s.id===set.id)) || {id:'misc',name:'Special collections'};}
  function palette(set){
    const era=eraFor(set),index=Math.max(0,era.sets?.findIndex(s=>s.id===set.id)??0);
    // A golden-angle sequence separates neighbors within a bounded era family.
    const offset=(((index+1)*.61803398875)%1-.5)*52;
    const hue=((themes[era.id]??themes.misc)+offset+360)%360;
    return {era,color:`hsl(${hue.toFixed(2)} ${(48+(index*7)%20)}% ${(66+(index*5)%12)}%)`};
  }
  function ownedFor(set,owned){return [...owned].filter(id=>id.startsWith(window.COLLECTOR_LOCALE.cardKey(`${set.id}-`))).length;}
  function tile(set,{sidebar=false,selected=false,owned=new Set()}={}){
    const {era,color}=palette(set),count=set.cardCount?.total ?? 0,ownedCount=ownedFor(set,owned);
    const artwork=window.COLLECTOR_LOCALE.edition==='en'?window.SET_ARTWORK?.sets[set.id]:null;
    const recovered=window.CARD_ARTWORK?.set(set)||{},logo=artwork?.logo || set.logo;
    const trusted=url=>typeof url==='string'&&['https://assets.tcgdex.net/','https://images.scrydex.com/','https://images.pokemontcg.io/'].some(host=>url.startsWith(host));
    const fallback=recovered.card||(trusted(artwork?.card?.image)?`${artwork.card.image}/high.webp`:'');
    const logoSrc=recovered.logo||(trusted(logo)?`${logo}.webp`:(trusted(artwork?.logoUrl)?artwork.logoUrl:''));
    const src=logoSrc||fallback;
    const kind=logoSrc?'set-logo':'featured-card';
    const tag=sidebar?'button':'a';
    return `<${tag} ${sidebar?`type="button" data-set="${esc(set.id)}" aria-pressed="${selected}"`:`href="index.html?set=${encodeURIComponent(set.id)}"`} aria-label="${esc(set.name)}" title="${esc(set.name)} · ${count} cards" class="art-set-tile ${logoSrc?'logo-led':''} ${sidebar?'set-item':'directory-tile'} ${selected?'selected':''}" style="--era-accent:${color}"><span class="tile-art ${kind}" aria-hidden="true">${src?`<img src="${esc(src)}" ${logoSrc&&fallback?`data-fallback="${esc(fallback)}"`:''} data-art-set="${esc(set.id)}" loading="lazy" alt="">`:''}</span><span class="set-tile-copy"><small class="tile-era">${esc(era.name)}</small><strong>${esc(set.name)}</strong><small>${count} cards <span>· ${esc(set.id.toUpperCase())}</span></small>${!sidebar?`<span class="tile-collection">${ownedCount} / ${count} collected<span class="tile-progress"><i style="width:${count?Math.min(100,ownedCount/count*100):0}%"></i></span></span>`:''}</span>${!sidebar ? window.SET_IDENTIFIERS.render(set) : ""}${recovered.caption?`<span class="set-art-caption">${esc(recovered.caption)}</span>`:''}<span class="tile-arrow" aria-hidden="true">↗</span></${tag}>`;
  }
  window.ARCHIVE_UI={esc,eraFor,tile,ownedFor,palette};
  document.addEventListener('error',event=>{
    const img=event.target;if(!(img instanceof HTMLImageElement)||!img.hasAttribute('data-art-set'))return;
    const fallback=img.dataset.fallback;
    if(fallback){delete img.dataset.fallback;img.closest('.art-set-tile').classList.remove('logo-led');img.closest('.tile-art').classList.replace('set-logo','featured-card');img.src=fallback;}
    else {img.hidden=true;img.closest('.art-set-tile').classList.remove('logo-led');}
  },true);
})();
