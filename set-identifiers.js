'use strict';
(() => {
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const L=window.COLLECTOR_LOCALE,details=new Map(),pending=new Map();
  function classify(set){
    const series=set.serie?.id||window.ARCHIVE_UI?.eraFor(set)?.id;
    const source=`${L.api}/sets/${encodeURIComponent(set.id)}`;
    if((['en','de','fr','es','it','pt','nl'].includes(L.edition)&&set.id==='base1')||(L.edition==='ja'&&set.id==='PMCG1'))return {kind:'none',source};
    if(series==='tcgp')return {kind:'digital',source};
    // Modern international cards print an expansion CODE, not the marketing logo.
    if(['sv','me'].includes(series)&&['en','de','fr','es','it','pt'].includes(L.edition))return {kind:set.abbreviation?.official?'code':'unverified',code:set.abbreviation?.official,source};
    if(set.symbol?.startsWith('https://assets.tcgdex.net/')){
      const shared=Object.values(window.PRINTED_IDENTIFIERS?.sets||{}).find(mark=>mark.symbol===set.symbol&&mark.symbolAsset);
      if(shared)return {...shared,source};
    }
    return {kind:'unverified',source};
  }
  function resolve(set){
    if(L.edition==='en'&&window.PRINTED_IDENTIFIERS?.sets[set.id])return window.PRINTED_IDENTIFIERS.sets[set.id];
    if(details.has(set.id))return classify(details.get(set.id));
    return classify(set);
  }
  function render(set,{large=false}={}){
    const mark=resolve(set),label=mark.kind==='symbol'?'Printed set symbol':mark.kind==='code'?'Printed set code':mark.kind==='none'?'No expansion symbol':mark.kind==='digital'?'Digital set':'Identifier unverified';
    let graphic='';
    if(mark.kind==='symbol'&&mark.symbolAsset)graphic=`<span class="symbol-paper"><img src="${esc(mark.symbolAsset)}" alt="${esc(set.name)} printed expansion symbol" loading="lazy" data-identifier-image></span>`;
    else if(mark.kind==='code')graphic=`<span class="printed-code" data-no-translate>${esc(mark.code)}</span>`;
    else graphic=`<span class="identifier-text">${mark.kind==='none'?'No symbol':mark.kind==='digital'?'Digital':'Unverified'}</span>`;
    return `<span class="printed-identifier ${large?'identifier-large':''} identifier-${mark.kind}" data-identifier-set="${esc(set.id)}" data-identifier-kind="${mark.kind}" title="${esc(label)} · Source: ${esc(mark.source)}"><span class="identifier-label">${large?esc(label):mark.kind==='none'?'NO SYMBOL':mark.kind==='digital'?'DIGITAL':'PRINTED MARK'}</span>${graphic}</span>`;
  }
  async function load(id){
    if(details.has(id))return details.get(id);if(pending.has(id))return pending.get(id);
    const promise=(async()=>{try{const r=await fetch(`${L.api}/sets/${encodeURIComponent(id)}`,{signal:AbortSignal.timeout(18000)});if(!r.ok)return null;const set=await r.json();details.set(id,set);return set;}catch{return null;}finally{pending.delete(id);}})();pending.set(id,promise);return promise;
  }
  function update(set){details.set(set.id,set);return render(set,{large:true});}
  // Resolve missing regional metadata only when a tile enters the viewport.
  const queued=new Set();let running=0;const jobs=[];
  function pump(){while(running<3&&jobs.length){const id=jobs.shift();running++;load(id).then(set=>{if(set)document.querySelectorAll('[data-identifier-set]').forEach(node=>{if(node.dataset.identifierSet===id)node.outerHTML=render(set,{large:node.classList.contains('identifier-large')});});}).finally(()=>{running--;pump();});}}
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);const id=entry.target.dataset.identifierSet;if(!queued.has(id)){queued.add(id);jobs.push(id);pump();}}},{rootMargin:'150px'});
  function observe(){document.querySelectorAll('.printed-identifier[data-identifier-kind="unverified"]').forEach(node=>observer.observe(node));}
  let scheduled=false;new MutationObserver(()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;observe();});}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('error',e=>{const img=e.target;if(!(img instanceof HTMLImageElement)||!img.hasAttribute('data-identifier-image'))return;const node=img.closest('.printed-identifier');node.dataset.identifierKind='unverified';node.classList.remove('identifier-symbol');node.classList.add('identifier-unverified');node.innerHTML='<span class="identifier-label">SOURCE IMAGE UNAVAILABLE</span><span class="identifier-text">Unverified</span>';},true);
  window.SET_IDENTIFIERS={render,resolve,update,classify};
})();
