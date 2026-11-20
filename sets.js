'use strict';
(async () => {
  await window.COLLECTOR_LOCALE.ready;
  const $=id=>document.getElementById(id),{esc,tile,ownedFor}=window.ARCHIVE_UI;
  let owned=new Set();try{const saved=JSON.parse(localStorage.getItem('whodatpoke-cards-v1')||'{}');if(Array.isArray(saved.owned))owned=new Set(saved.owned.filter(id=>typeof id==='string'));}catch{}
  const eras=window.CARD_ARCHIVE.eras;
  if(!eras.length){$('directoryResult').textContent='This catalog is temporarily unavailable. Try another card edition or refresh.';return;}
  $('directoryCount').textContent=new Set(eras.flatMap(e=>e.sets.map(s=>s.id))).size;
  document.querySelector('.directory-stat>span').textContent=window.COLLECTOR_LOCALE.editions[window.COLLECTOR_LOCALE.edition].name+' · '+window.COLLECTOR_LOCALE.t('sets');
  $('directoryEra').innerHTML+=[...eras].sort((a,b)=>a.name.localeCompare(b.name)).map(e=>`<option value="${esc(e.id)}">${esc(e.name)}</option>`).join('');
  function render(){
    const term=$('directorySearch').value.toLowerCase().trim(),chosen=$('directoryEra').value;
    let groups=eras.map(e=>({...e,sets:e.sets.filter(s=>(chosen==='all'||chosen===e.id)&&(!term||`${s.name} ${s.id} ${e.name}`.toLowerCase().includes(term))&&(!$('startedOnly').checked||ownedFor(s,owned)>0))})).filter(e=>e.sets.length);
    groups.sort((a,b)=>(a.releaseDate||'').localeCompare(b.releaseDate||'')*($('directoryOrder').value==='newest'?-1:1));
    $('directoryResult').textContent=`${groups.reduce((n,e)=>n+e.sets.length,0)} sets · ${groups.length} eras`;
    $('eraJumps').innerHTML=groups.map(e=>`<a href="#era-${esc(e.id)}">${esc(e.name)}</a>`).join('');
    $('eraSections').innerHTML=groups.length?groups.map((e,index)=>`<section class="era-section" id="era-${esc(e.id)}" aria-labelledby="era-title-${esc(e.id)}"><header class="era-heading"><span class="era-index">${String(index+1).padStart(2,'0')}</span><h2 id="era-title-${esc(e.id)}">${window.COLLECTOR_LOCALE.edition==='en'?`<img src="assets/eras/${esc(e.id)}.webp" alt="${esc(e.name)}" loading="lazy">`:`<span class="localized-era-title">${esc(e.name)}</span>`}</h2><span class="era-heading-rule"></span><span class="era-meta">${esc(e.releaseDate?.slice(0,4)||'SPECIAL')} <b>${e.sets.length} SETS</b></span></header><div class="era-grid">${[...e.sets].reverse().map(s=>tile(s,{owned})).join('')}</div></section>`).join(''):'<div class="empty"><strong>No sets match.</strong>Try another name, era, or collection filter.</div>';
  }
  for(const id of ['directorySearch','directoryEra','directoryOrder','startedOnly'])$(id).addEventListener('input',render);
  window.addEventListener('storage',e=>{if(e.key==='whodatpoke-cards-v1'){try{owned=new Set(JSON.parse(e.newValue||'{}').owned||[]);}catch{owned=new Set();}render();}});
  render();
})();
