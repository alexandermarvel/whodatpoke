'use strict';
(() => {
  const safeURL=value=>{try{const url=new URL(value);return url.protocol==='https:'?url.href:'';}catch{return '';}};
  const signature=values=>(values||[]).slice().sort().join('|');
  const matchesPrinting=(selected,filters)=>!filters||filters.some(filter=>Object.entries(filter).every(([key,value])=>value===null?!selected[key]:Array.isArray(value)?value.includes(selected[key]):(selected[key]||(key==='size'?'standard':''))===value));
  function prepare(card){
    const record=window.PROMO_ORIGIN_DATA?.cards?.[card.id];
    // Only replace the catalog's explicitly generated placeholder. Never move a
    // price quote or marketplace ID from one finish into another researched one.
    if((window.COLLECTOR_LOCALE?.edition||'en')!=='en'||!record)return card;
    if(record.printingOptions&&card.variants_detailed?.every(v=>v.variantId==='generated'))return {...card,variants_detailed:record.printingOptions.map((v,i)=>({...v,variantId:'origin-'+card.id+'-'+i})),pricing:undefined};
    // A researched deck mark may be absent from the upstream catalog. Append a
    // quote-free choice without shifting any existing variant or its prices.
    const additions=(record.additionalPrintings||[]).filter(({stamp,...fields})=>!card.variants_detailed?.some(existing=>signature(existing.stamp)===signature(stamp)&&matchesPrinting(existing,[fields])));
    if(!additions.length)return card;
    return {...card,variants_detailed:[...(card.variants_detailed||[]),...additions.map((v,i)=>({...v,variantId:'origin-extra-'+card.id+'-'+i}))]};
  }
  function lookup(card,variant=0){
    const data=window.PROMO_ORIGIN_DATA,record=data?.cards?.[card.id],edition=window.COLLECTOR_LOCALE?.edition||'en';
    const digital=card.set?.id==='P-A'||card.id?.startsWith('P-A-'),promo=digital||/promo/i.test(card.set?.name||'')||/promo/i.test(card.rarity||'')||(edition==='en'&&record);
    if(!promo)return null;
    const printing=prepare(card).variants_detailed?.[variant]||{},selected=signature(printing.stamp);
    // Pocket printings share numbered digital reward identities across UI locales.
    // A foreign physical printing, even with the same collector number, never
    // inherits the English retail distribution.
    if((edition!=='en'&&!digital)||!record)return {digital,known:false,routes:[],reason:edition!=='en'?'This card edition’s exact distribution has not been researched yet.':'The exact product or event for this numbered promo has not been verified yet.'};
    const routes=record.routes.filter(route=>(route.stamps||[[]]).some(stamps=>signature(stamps)===selected)&&matchesPrinting(printing,route.printings)).map(route=>{
      const product=data.products[route.product];if(!product)return null;
      const artwork=window.PROMO_PRODUCT_ARTWORK?.[product.photoId];
      return {...product,...route,source:safeURL(product.source),dateSource:safeURL(product.dateSource),image:artwork?.image||product.image||'',glow:artwork?.glow||'#bda1ec'};
    }).filter(Boolean);
    const printingNote=(record.printingNotes||[]).find(note=>(note.stamps||[[]]).some(stamps=>signature(stamps)===selected)&&matchesPrinting(printing,note.printings));
    return {digital,known:!!routes.length,routes,record,printing,printingNote,stamp:selected,reason:routes.length?'':printingNote?.reason||record.reason||record.variantReason||'The distribution of this particular finish, size or stamped printing has not been verified yet.'};
  }
  function render(card,variant=0){
    const info=lookup(card,variant);if(!info)return '';
    const V=window.CARD_VIEW,esc=V.esc,t=text=>window.COLLECTOR_LOCALE?.t(text)||text;
    const date=value=>{if(!value)return '';const time=Date.parse(value+'T00:00:00Z');return Number.isFinite(time)?new Date(time).toLocaleDateString(window.COLLECTOR_LOCALE.language,{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):value;};
    const evidence=items=>(items||[]).filter(item=>safeURL(item.url)).map(item=>`<a class="provenance-evidence" href="${esc(safeURL(item.url))}" target="_blank" rel="noopener">${esc(item.label)} ↗</a>`).join('');
    if(!info.known){const status=info.printingNote?.status||info.record?.status,badge=info.printingNote?.status==='unissued'?'Not officially distributed':status==='unissued'?'Never issued':status==='edition-exception'?'Edition exception':status==='distribution-exception'?'Distribution exception':info.record?.variantReason?'Catalog conflict':info.digital?'Digital card':'Research pending';return `<section class="promo-provenance is-unverified" data-promo-origin="${status&&status!=='research-pending'?'catalog-note':'unverified'}"><div class="provenance-heading"><span class="eyebrow">${esc(t('WHERE IT COMES FROM'))}</span><span class="provenance-badge">${esc(t(badge))}</span></div><p>${esc(info.reason)}</p>${evidence(info.printingNote?.evidence||info.record?.evidence)}${info.digital?'<p class="provenance-note">Pokémon TCG Pocket promos are digital rewards; they do not come from a physical retail box.</p>':''}</section>`;}
    const physical=!info.digital,stampLabel=info.stamp==='pokemon-center'?'Pokémon Center stamp':info.stamp?'Selected stamped printing':physical?'Regular printing':'Pokémon TCG Pocket';
    const kinds={'league':'League reward','tournament':'Tournament promo','publication':'Publication insert','movie-giveaway':'Cinema giveaway','media-insert':'Media insert','store-event':'Store promotion','mail-in':'Mail-in reward','retailer-giveaway':'Retailer giveaway','event-giveaway':'Event promo','event-collection':'Event collection','booster-insert':'Booster insert','purchase-reward':'Purchase reward','food-promotion':'Cereal promotion'};
    const finish=[info.printing?.foil,info.printing?.size==='jumbo'?'jumbo':null].filter(Boolean).join(' · ');
    const badge=physical?(info.routes[0].kind==='energy-release'?'Basic Energy release':kinds[info.routes[0].kind]||'Included promo'):'Digital reward';
    return `<section class="promo-provenance" data-promo-origin="verified"><div class="provenance-heading"><span class="eyebrow">${esc(t('WHERE IT COMES FROM'))}</span><span class="provenance-badge">${esc(t(badge))}</span></div><div class="provenance-printing">${esc(stampLabel)}${finish?' · '+esc(finish):''}<span>${esc(card.localId||card.id)}</span></div><div class="provenance-routes">${info.routes.map((route,index)=>`<article class="provenance-route ${!route.image&&physical?'without-photo':''}" style="--product-glow:${esc(route.glow)}">${route.image?`<a class="provenance-product" href="${esc(route.source)}" target="_blank" rel="noopener" aria-label="${esc(route.name)} · original distribution source"><img src="${esc(route.image)}" alt="${esc(route.photoName||route.name)}${route.imageCaption?'':' packaging'}" loading="lazy" width="360" height="280"><span>${esc(t(route.imageCaption||'Original product'))} ↗</span></a>`:physical?'':`<div class="provenance-symbol digital" aria-hidden="true">${route.delivery==='random-pack'?'▱':route.delivery==='wonder-pick'?'✦':route.kind==='digital-shop'?'◈':'✧'}</div>`}<div class="provenance-copy"><h4>${esc(route.name)}</h4><p>${esc(route.detail)}</p><dl>${route.date?`<div><dt>${esc(t(route.dateLabel||'Released'))}</dt><dd><time datetime="${esc(route.date)}">${esc(date(route.date))}</time>${route.dateSource?` <a href="${esc(route.dateSource)}" target="_blank" rel="noopener" aria-label="Release date source">↗</a>`:''}</dd></div>`:''}${route.period?`<div><dt>${esc(route.periodLabel||'Original distribution')}</dt><dd>${esc(route.period)}</dd></div>`:''}<div><dt>${esc(t('Distribution'))}</dt><dd>${esc(route.channel)}</dd></div></dl><a class="provenance-source" href="${esc(route.source)}" target="_blank" rel="noopener">${esc(t('Distribution source'))} ↗</a>${evidence(route.evidence)}${route.note?`<p class="provenance-caveat">${esc(route.note)}</p>`:''}${index===0&&physical?`<small class="provenance-market">${esc(route.market)}</small>`:''}</div></article>`).join('')}</div><p class="provenance-note">${physical?info.routes.some(r=>r.historical)?'Historical distribution records. Retail end dates and current availability are not established.':esc(t('Launch date shown; retail availability end date is not documented.')):esc(t('Historical acquisition routes. Event dates describe the original run; later reissues may exist.'))}</p></section>`;
  }
  document.addEventListener('error',e=>{const image=e.target;if(image instanceof HTMLImageElement&&image.closest('.provenance-product'))image.closest('.provenance-product').hidden=true;},true);
  window.PROMO_ORIGINS={lookup,render,prepare};
})();
