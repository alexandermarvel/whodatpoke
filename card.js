'use strict';
(() => {
  const $=id=>document.getElementById(id),V=window.CARD_VIEW;
  let card,variant=0,toastTimer,historyView;
  const read=()=>{try{const value=JSON.parse(localStorage.getItem('whodatpoke-cards-v1')||'{}');return {owned:Array.isArray(value?.owned)?value.owned:[],wanted:Array.isArray(value?.wanted)?value.wanted:[]};}catch{return {owned:[],wanted:[]};}};
  let collection=read();
  function toast(text){$('cardToast').textContent=text;$('cardToast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('cardToast').classList.remove('visible'),3000);}
  function applyMetric(metric){
    document.querySelectorAll('[data-metric]').forEach(a=>a.classList.toggle('is-selected',a.dataset.metric===metric));
    const explanations={psa10:'PSA 10: this card record is ready for a graded-price feed. No graded sales quote is currently supplied.',tag10:'TAG 10: this card record is ready for a graded-price feed. No graded sales quote is currently supplied.',low:'TCGplayer low is a source-reported listing summary. Open the exact product to inspect current condition, shipping, and seller offers.',cardmarket:'Cardmarket figures are in EUR. They are not converted into USD or directly interchangeable with TCGplayer quotes.'};
    explanations.cgcPristine10='CGC Pristine 10 is distinct from CGC Gem Mint 10. No verified Pristine 10 sales quote is connected yet.';
    explanations.bgsBlack10='Beckett Black Label 10 is distinct from an ordinary BGS Pristine 10. No verified Black Label quote is connected yet.';
    if (metric==='psa10' && window.CARD_GRADES.quote(card,'psa10',variant)?.kind==='guide') {
      explanations.psa10='The PSA 10 tile uses a dated PSA Price Guide estimate for this first-edition printing. Recorded sales appear separately under price history.';
    }
    $('metricExplanation').textContent=explanations[metric]||'Use the exact product links above to inspect available listings. The market snapshot is not an individual offer or a promise of a sale price.';
  }
  function render(){
    const historyState=historyView?.state;historyView?.destroy();
    $('cardRecord').innerHTML=V.render(card,{variant,owned:collection.owned.includes(window.COLLECTOR_LOCALE.cardKey(card.id)),wanted:collection.wanted.includes(window.COLLECTOR_LOCALE.cardKey(card.id))});
    const layout=$('cardRecord').querySelector('.record-layout'),info=layout.querySelector('.detail-info'),heading=document.createElement('div'),center=document.createElement('div'),chart=document.createElement('div');
    heading.className='record-heading';center.className='record-center';chart.className='record-history-host';layout.classList.add('history-record');
    for(const selector of ['.eyebrow','#detailName','.subtitle','.detail-actions']){const child=info.querySelector(':scope > '+selector);if(child)heading.append(child);}
    const title=heading.querySelector('#detailName'),pageTitle=document.createElement('h1');pageTitle.id='detailName';pageTitle.textContent=title.textContent;title.replaceWith(pageTitle);
    layout.before(heading);center.append(chart);const story=info.querySelector('.card-story');if(story){if(story.matches('.promo-story,.acquisition-story'))center.prepend(story);else center.append(story);}info.querySelectorAll(':scope > .card-section').forEach(section=>center.append(section));layout.insertBefore(center,info);
    historyView=window.CARD_HISTORY.mount(chart,{card,variant,metric:new URL(location.href).searchParams.get('metric')||'market',state:historyState});
    V.bindPrinting($('cardRecord'),index=>{variant=index;const url=new URL(location.href);url.searchParams.set('variant',variant);history.replaceState({},'',url);render();});
    $('shareCard').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);toast('Card link copied.');}catch{toast(location.href);}};
    applyMetric(new URL(location.href).searchParams.get('metric')||'market');
  }
  document.addEventListener('click',e=>{
    const tile=e.target.closest('[data-metric]');
    if(tile&&card){e.preventDefault();const metric=tile.dataset.metric;const url=new URL(location.href);url.searchParams.set('metric',metric);history.pushState({},'',url);applyMetric(metric);historyView?.selectMetric(metric);(window.CARD_HISTORY.gradeNames[metric]||metric==='market'?$('priceHistory'):$('listings')).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return;}
    const button=e.target.closest('[data-toggle]');if(!button||!card)return;
    // Read again before saving so changes made in another tab are preserved.
    collection=read();const ids=new Set(collection[button.dataset.toggle]);ids.has(window.COLLECTOR_LOCALE.cardKey(card.id))?ids.delete(window.COLLECTOR_LOCALE.cardKey(card.id)):ids.add(window.COLLECTOR_LOCALE.cardKey(card.id));collection[button.dataset.toggle]=[...ids];
    try{localStorage.setItem('whodatpoke-cards-v1',JSON.stringify(collection));}catch{toast('Storage unavailable. Changes last for this visit.');}render();
  });
  window.addEventListener('popstate',()=>{if(card){const params=new URL(location.href).searchParams,requested=Number(params.get('variant'));variant=Number.isInteger(requested)&&requested>=0&&requested<(card.variants_detailed?.length||1)?requested:0;render();historyView?.selectMetric(params.get('metric')||'market');}});
  window.addEventListener('storage',e=>{if(e.key==='whodatpoke-cards-v1'&&card){collection=read();render();}});
  async function init(){
    await window.COLLECTOR_LOCALE.ready;
    const params=new URL(location.href).searchParams,id=params.get('id');
    if(!id||!(window.CARD_ARTWORK?window.CARD_ARTWORK.validId(id):/^[a-zA-Z0-9.\-]{1,100}$/.test(id))){$('cardRecord').innerHTML='<div class="empty"><strong>Choose a card to inspect.</strong><a href="index.html">Browse the card explorer →</a></div>';return;}
    try{
      let cached;try{cached=JSON.parse(localStorage.getItem(`tcgdex-card-${window.COLLECTOR_LOCALE.edition}-${id}`)||'null');}catch{}
      if(cached?.data?.id===id&&cached.time>Date.now()-21600000)card=cached.data;
      else{const response=await fetch(`${window.COLLECTOR_LOCALE.api}/cards/${encodeURIComponent(id)}`,{signal:AbortSignal.timeout(18000)});if(!response.ok)throw new Error(response.status===404?'This card ID is not in the catalog.':'The card catalog is temporarily unavailable.');card=await response.json();try{localStorage.setItem(`tcgdex-card-${window.COLLECTOR_LOCALE.edition}-${id}`,JSON.stringify({time:Date.now(),data:card}));}catch{}}
      card=window.PROMO_ORIGINS?.prepare(card)||card;
      const requested=Number(params.get('variant'));
      const finishKey=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');
      const finish=finishKey(params.get('finish'));
      const matchingFinish=!params.has('variant')&&finish?
        card.variants_detailed?.findIndex((_,i)=>finishKey(V.priceInfo(card,i).finish)===finish):undefined;
      variant=Number.isInteger(requested)&&requested>=0&&requested<(card.variants_detailed?.length||1)?requested:0;
      if(matchingFinish>=0)variant=matchingFinish;
      const number=card.localId==='%3F'?'?':card.localId;
      const [art]=window.CARD_ARTWORK.candidates(card,window.COLLECTOR_LOCALE.edition,'high');
      window.WHODATPOKE_SEO?.applyLanguageMetadata(window.COLLECTOR_LOCALE.language,{
        name:[`${card.name} #${number}`,card.set?.name].filter(Boolean).join(' · '),
        image:art?new URL(art,location.href).href:undefined,
        indexable:!document.querySelector('meta[name="robots"]')?.content.includes('noindex')
      });
      $('recordCrumb').textContent=`${card.name} #${card.localId}`;$('recordSet').textContent=card.set?.name||'Set checklist';$('recordSet').href=`index.html?set=${encodeURIComponent(card.set?.id||'base1')}`;
      render();
      if(location.hash==='#priceHistory')requestAnimationFrame(()=>$('priceHistory')?.scrollIntoView());
    }catch(error){
      const record=$('cardRecord');
      if(record.querySelector('.card-record-summary')){
        const status=document.createElement('p');
        status.className='empty';
        status.textContent='Live card details could not load. Refresh to retry.';
        record.append(status);
      }else record.innerHTML=`<div class="empty"><strong>Could not open this card.</strong>${V.esc(error.message)}<br><a href="index.html">Back to the explorer →</a></div>`;
    }
  }
  init();
})();
