'use strict';
(() => {
  const $=id=>document.getElementById(id),L=window.COLLECTOR_LOCALE,V=window.CARD_VIEW;
  const records=new Map();let state={owned:[],wanted:[]},view='owned',token=0;
  const sort=$('collectionSort'),rarity=window.CARD_RARITY;
  rarity.addOptions(sort,L.t);
  const read=()=>{try{const value=JSON.parse(localStorage.getItem('whodatpoke-cards-v1')||'{}');return {owned:Array.isArray(value.owned)?value.owned.filter(v=>typeof v==='string'):[],wanted:Array.isArray(value.wanted)?value.wanted.filter(v=>typeof v==='string'):[]};}catch{return {owned:[],wanted:[]};}};
  function identity(key){const colon=key.indexOf(':'),edition=colon<0?'en':key.slice(0,colon),id=colon<0?key:key.slice(colon+1);return L.editions[edition]&&(window.CARD_ARTWORK?window.CARD_ARTWORK.validId(id):/^[a-zA-Z0-9.\-]{1,100}$/.test(id))?{edition,id,key}:null;}
  function draw(){
    const keys=[...new Set(state[view])],search=$('collectionSearch').value.trim().toLowerCase(),edition=$('collectionEdition').value;
    $('savedOwned').textContent=new Set(state.owned).size;$('savedWanted').textContent=new Set(state.wanted).size;
    const unique=[...new Set([...state.owned,...state.wanted])];
    $('savedSets').textContent=new Set(state.owned.map(key=>{const item=records.get(key);return item?.card?.set?.id?item.edition+':'+item.card.set.id:null;}).filter(Boolean)).size;
    $('savedLoaded').textContent=`${unique.filter(k=>records.get(k)?.card).length} / ${unique.length}`;
    const matches=keys.map(key=>records.get(key)||{...identity(key),key}).filter(item=>(edition==='all'||item.edition===edition)&&(!search||`${item.card?.name||''} ${item.card?.set?.name||''} ${item.card?.illustrator||''} ${item.id||item.key}`.toLowerCase().includes(search)));
    if(rarity.isSort(sort.value))matches.sort(rarity.comparator(sort.value,item=>item.card||item,item=>item.edition));
    $('savedCardGrid').innerHTML=matches.length?matches.map(item=>{
      const c=item.card,label=L.editions[item.edition]?.name||item.edition||'Unknown edition',name=c?.name||item.id||item.key;
      const href=new URL('card.html',location.href);href.searchParams.set('id',item.id||'');href.searchParams.set('lang',L.language);href.searchParams.set('edition',item.edition||'en');
      return `<article class="card-tile" style="--card-glow:${c?V.accent(c):'#b6a3ce'}"><a class="card-open" href="${V.esc(href.href)}" data-card-edition="${V.esc(item.edition||'en')}" aria-label="${V.esc(name+' · '+label)}"><div class="card-art">${c&&V.image(c,item.edition)?`<img src="${V.esc(V.image(c,item.edition,'low'))}" ${V.imageAttributes(c,item.edition,'low')} alt="${V.esc(name)}" loading="lazy" width="245" height="342">`:`<div class="saved-card-unavailable">${item.error?'Record unavailable. Your saved card ID is retained.':'Loading card record…'}</div>`}</div><div class="card-caption"><div class="card-title-row"><strong>${V.esc(name)}</strong><span>${c?'#'+V.esc(c.localId):''}</span></div><p class="card-rarity">${V.esc(c?.set?.name||item.id||'')}</p><span class="saved-card-edition">${V.esc(label)}</span></div></a><div class="tile-actions"><button class="saved-card-remove" data-remove-saved="${V.esc(item.key)}">Remove from ${view==='owned'?'collection':'watchlist'}</button></div></article>`;
    }).join(''):'<div class="empty"><strong>No saved cards here yet.</strong>Add cards from the explorer, or try a different filter.</div>';
    $('savedCardGrid').querySelectorAll('img').forEach(img=>img.onerror=()=>{img.replaceWith(Object.assign(document.createElement('div'),{className:'saved-card-unavailable',textContent:'Artwork unavailable for this printing.'}));});
  }
  async function load(){
    const run=++token;state=read();const keys=[...new Set([...state.owned,...state.wanted])];let cursor=0,done=0;draw();
    $('collectionStatus').textContent=keys.length?'Loading your saved card records…':'Your collection is ready when you are. Start in the card explorer.';
    await Promise.all(Array.from({length:4},async()=>{while(cursor<keys.length&&run===token){const key=keys[cursor++],item=identity(key);if(!item){done++;continue;}
      if(!records.has(key)){try{
        let cached;try{cached=JSON.parse(localStorage.getItem(`tcgdex-card-${item.edition}-${item.id}`)||'null');}catch{}
        let card;if(cached?.data?.id===item.id&&cached.time>Date.now()-21600000)card=cached.data;else{const response=await fetch(`https://api.tcgdex.net/v2/${item.edition}/cards/${encodeURIComponent(item.id)}`,{signal:AbortSignal.timeout(18000)});if(!response.ok)throw Error();card=await response.json();}
        records.set(key,{...item,card});
      }catch{records.set(key,{...item,error:true});}}
      if(run!==token)return;done++;$('collectionStatus').textContent=`Saved records checked: ${done} / ${keys.length}`;if(done%4===0)draw();
    }}));if(run!==token)return;draw();$('collectionStatus').textContent=keys.length?'Saved cards across all sets. Select a card to inspect its details.':'Your collection is ready when you are. Start in the card explorer.';
  }
  $('collectionEdition').innerHTML+=Object.entries(L.editions).map(([id,config])=>`<option value="${id}">${V.esc(config.name)}</option>`).join('');
  document.querySelectorAll('[data-collection-view]').forEach(button=>button.onclick=()=>{view=button.dataset.collectionView;document.querySelectorAll('[data-collection-view]').forEach(b=>b.classList.toggle('selected',b===button));draw();});
  $('collectionSearch').oninput=draw;$('collectionEdition').onchange=draw;
  sort.onchange=draw;
  $('savedCardGrid').onclick=e=>{const button=e.target.closest('[data-remove-saved]');if(!button)return;state=read();state[view]=state[view].filter(key=>key!==button.dataset.removeSaved);try{localStorage.setItem('whodatpoke-cards-v1',JSON.stringify(state));draw();window.dispatchEvent(new Event('collectionupdated'));}catch{$('collectionStatus').textContent='Storage is unavailable. This change could not be saved.';}};
  $('collectionExport').onclick=()=>{const data={format:'whodatpoke-collection',version:1,exportedAt:new Date().toISOString(),...read()},url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='whodatpoke-collection-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  window.addEventListener('storage',e=>{if(e.key==='whodatpoke-cards-v1')load();});load();
})();
