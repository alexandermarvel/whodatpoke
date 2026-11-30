'use strict';
(() => {
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=(v,currency='USD')=>typeof v==='number'&&Number.isFinite(v)?new Intl.NumberFormat(window.COLLECTOR_LOCALE.language,{style:'currency',currency}).format(v):'—';
  const image=(c,edition=window.COLLECTOR_LOCALE.edition,quality='high')=>window.CARD_ARTWORK?window.CARD_ARTWORK.image(c,edition,quality):c?.image?.startsWith('https://assets.tcgdex.net/')?`${c.image}/${quality}.webp`:edition==='en'?(window.PROMO_ORIGIN_DATA?.cards?.[c?.id]?.artwork?.image||''):'';
  const imageAttributes=(c,edition=window.COLLECTOR_LOCALE.edition,quality='high')=>window.CARD_ARTWORK?.attributes(c,edition,quality)||'';
  const bindImage=(img,c,edition=window.COLLECTOR_LOCALE.edition,quality='high')=>window.CARD_ARTWORK?window.CARD_ARTWORK.bind(img,c,edition,quality):img.src=image(c,edition,quality);
  const priceInfo = (card,index=0) => window.CARD_MARKET.priceInfo(card,index);
  const url=(id,metric='market',variant=0)=>window.COLLECTOR_LOCALE.url(`card.html?id=${encodeURIComponent(id)}&variant=${variant}&metric=${encodeURIComponent(metric)}`);
  const date=value=>value?new Date(value).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'not supplied';
  const accent=c=>({Fire:'#ff9871',Water:'#77c9ff',Grass:'#9ddb8a',Psychic:'#c39aff',Lightning:'#f4da74',Fighting:'#eab383',Darkness:'#a9a0ee',Metal:'#c5d7e7',Dragon:'#ccbc7f',Fairy:'#f3acd6',Colorless:'#c5cbd9'}[(c.types||[])[0]]||'#b5a0e5');
  const printingNames={holo:'Holo',normal:'Non-holo',reverse:'Reverse holo',cosmos:'Cosmos',unlimited:'Unlimited',shadowless:'Shadowless',jumbo:'Jumbo','1st edition':'1st Edition','1st-edition':'1st Edition','1stedition':'1st Edition','1999-2000-copyright':'1999–2000 Copyright'};
  function printingLabel(value) {
    if (!value) return '';
    const key=String(value).toLowerCase();
    return Object.hasOwn(printingNames,key)?printingNames[key]:String(value).replaceAll('-',' ');
  }
  function printingAccent(variant) {
    const key=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');
    const subtype=key(variant.subtype);
    const stamps=(variant.stamp||[]).map(key);
    const finish=key(variant.type);
    if(subtype==='1stedition'||stamps.includes('1stedition'))return 'first-edition';
    if(subtype==='shadowless')return 'shadowless';
    if(subtype==='19992000copyright')return 'copyright';
    if(key(variant.size)==='jumbo')return 'jumbo';
    if(key(variant.foil)==='cosmos')return 'cosmos';
    if(stamps.length)return 'stamped';
    if(['reverse','reverseholo','reverseholofoil'].includes(finish))return 'reverse';
    if(['holo','holofoil'].includes(finish))return 'holo';
    return 'standard';
  }
  function printings(card,selected) {
    const options=card.variants_detailed || [];
    if(!options.length)return '';
    const tiles=options.map((v,i)=>{
      const stamps=(v.stamp||[]).map(printingLabel);
      const fields=[printingLabel(v.type),printingLabel(v.subtype),...stamps,printingLabel(v.foil),v.size==='jumbo'?'Jumbo':''];
      const title=stamps.find(stamp=>stamp==='1st Edition') || printingLabel(v.subtype) || stamps[0] || printingLabel(v.foil) || fields[0] || 'Standard';
      const qualifiers=[...new Set(fields)].filter(field=>field&&field!==title).join(' · ');
      return `<button type="button" class="printing-tile" data-printing="${i}" data-printing-accent="${printingAccent(v)}" aria-pressed="${i===selected}">
        <strong>${esc(title)}</strong>${qualifiers?`<small>${esc(qualifiers)}</small>`:''}</button>`;
    }).join('');
    return `<section class="printing-picker" aria-label="Card printing"><h3>Printing <span>${options.length>1?options.length+' options':''}</span></h3><div class="printing-tiles">${tiles}</div></section>`;
  }
  function bindPrinting(root,select) {
    root.querySelector('.printing-tiles')?.addEventListener('click',event=>{
      const button=event.target.closest('[data-printing]');
      if(!button || button.getAttribute('aria-pressed')==='true')return;
      const index=Number(button.dataset.printing);
      const panel=button.closest('.detail-info'), top=panel.scrollTop;
      const dialog=root.closest('dialog'), dialogTop=dialog?.scrollTop;
      const art=root.querySelector('.card-art-zoom'), image=art?.querySelector('img');
      const src=image?.naturalWidth?image.getAttribute('src'):'';
      select(index);
      const newArt=root.querySelector('.card-art-zoom');
      if(src && art.tagName===newArt?.tagName && src===newArt.querySelector('img')?.getAttribute('src')){
        if(newArt.hasAttribute('href'))art.setAttribute('href',newArt.getAttribute('href'));
        newArt.replaceWith(art);
      }
      const next=root.querySelector(`[data-printing="${index}"]`);
      if(next){next.closest('.detail-info').scrollTop=top;next.focus({preventScroll:true});}
      if(dialog) dialog.scrollTop=dialogTop;
    });
  }
  function story(c,variant,data){
    if(!data)return '';
    if(data.promo)return `<section class="card-story promo-story">${window.PROMO_ORIGINS.render(c,variant)}</section>`;
    const origin=data.origin.kind?window.CARD_CONTEXT.renderAcquisition(data.origin):`<p class="origin-copy">${esc(data.origin.text)} <a href="${esc(data.origin.source)}" target="_blank" rel="noopener" aria-label="Source for card origin">↗</a></p>`;
    return `<section class="card-story${data.origin.kind?' acquisition-story':''}">${origin}${data.fact?`<p class="factoid-copy">${esc(data.fact.text)} <a href="${esc(data.fact.source)}" target="_blank" rel="noopener" aria-label="Source for card fact">↗</a></p>`:''}</section>`;
  }
  function artMarkup(c,preview,ebayUrl){
    const artwork=image(c), L=window.COLLECTOR_LOCALE, shop=preview&&artwork&&ebayUrl;
    const tag=shop?'a':'div';
    const a11y=shop?`${c.name} · ${L.t('View on eBay')} · ${L.t('Hover + scroll to zoom')}`:
      `${c.name} artwork. Hover and scroll to zoom. Plus and minus keys also zoom.`;
    return `<div class="detail-art"><${tag} class="card-art-zoom${shop?' card-art-shop':''}" ${shop?
      `href="${esc(ebayUrl)}" target="_blank" rel="${window.EBAY_SEARCH.rel}"`:'tabindex="0" role="group"'}
      aria-label="${esc(a11y)}" data-scale="1" style="--card-glow:${accent(c)}">${artwork?`<img src="${esc(artwork)}" ${imageAttributes(c)} alt="${esc(c.name)} full card artwork" draggable="false">`:'Artwork unavailable'}</${tag}>
      <div class="inline-zoom-tools"><span>${esc(L.t('Hover + scroll to zoom'))}${shop?` · ${esc(L.t('Click to view on eBay'))}`:''}</span><button data-inline-zoom="out" aria-label="Zoom out">−</button><button data-inline-zoom="reset" aria-label="Reset artwork zoom">Reset</button><button data-inline-zoom="in" aria-label="Zoom in">+</button></div>
      ${shop?`<p class="source-note artwork-printing-note">${esc(L.t(window.EBAY_SEARCH.disclosure))}</p>`:''}
      ${preview&&c.variants_detailed?.length>1?`<p class="source-note artwork-printing-note">${esc(L.t('Catalog artwork · printing may differ'))}</p>`:''}</div>`;
  }
  function render(c,{variant=0,owned=false,wanted=false,preview=false}={}){
    const context=window.CARD_CONTEXT?.context(c,variant);
    const pullRate=window.CARD_CONTEXT?.renderPullRate(context)||'';
    const M=window.CARD_MARKET,L=window.COLLECTOR_LOCALE,E=window.EBAY_SEARCH, localized=L.edition!=='en';
    const rawShop=E?.card(c,L.edition,variant,'market',preview?'card-art':'card-record');
    const artShop=preview&&rawShop;
    const p=priceInfo(c,variant),cm=p.cm,holo=p.variant?.type==='holo',suffix=holo?'-holo':'',trend=holo?(cm['trend-holo']??cm.trend):cm.trend;
    const cell=(key,label,value,note,missing=false)=>{
      const shop=artShop && (key==='market'||Object.hasOwn(window.CARD_GRADES.grades,key)) && E.card(c,L.edition,variant,key);
      return `<a class="price-cell${shop?' ebay-price-cell':missing?' unavailable':''}" data-metric="${key}" href="${esc(shop||url(c.id,key,variant))}"${shop?` target="_blank" rel="${E.rel}"`:''}><small>${label}<i aria-hidden="true">↗</i></small><strong>${shop?esc(L.t('View on eBay')):value}</strong>${!shop||!missing?`<span>${shop?`${esc(value)} · `:''}${esc(note)}</span>`:''}</a>`;
    };
    const grade=id=>{const q=window.CARD_GRADES.quote(c,id,variant),name=window.CARD_GRADES.grades[id].name;return cell(id,name.toUpperCase(),money(q?.amount,q?.currency||'USD'),q?.kind==='guide'?'PSA Price Guide':q?'Verified graded snapshot':'Quote unavailable',!q);};
    const otherQuote=window.CARD_MARKET.otherFinish(c,p);
    const guide=window.CARD_GRADES.quote(c,"psa10",variant);
    const gradeIds=['psa10','tag10','cgcPristine10','bgsBlack10'];
    const graded=gradeIds.map(grade).join('');
    const raw=localized?[
      ['market','RAW · MARKET',p.localized?.amount,p.localized?`${p.localized.provider} · ${p.localized.printing}`:'Quote unavailable',p.localized?.currency||'USD']
    ]:[
      ['market','RAW · MARKET',p.tcg.marketPrice,p.archived ? 'Archived · '+p.archived.printing : p.finish||'Quote unavailable','USD'],
      ['low','TCGPLAYER LOW',p.tcg.lowPrice,'Listing low · USD','USD'],
      ['mid','TCGPLAYER MID',p.tcg.midPrice,'Listing midpoint · USD','USD'],
      ['cardmarket','CARDMARKET',trend,'Trend · EUR','EUR']
    ];
    const rawPrices=raw.map(([key,label,value,note,currency])=>{
      const missing=!Number.isFinite(value)||value<=0;
      return cell(key,label,money(missing?null:value,currency),missing?'Quote unavailable':note,missing);
    }).join('');
    const editionPrices=localized?M.localizedQuotes(c).filter(q=>q.variant!==p.localized?.variant):[];
    const asks=localized?M.retailAsks(c):[];
    const askSection=asks.length?`<section class="market-group edition-seller-asks"><h3>Seller asks</h3><div class="price-grid">${asks.map(q=>`<a class="price-cell" href="${esc(q.url)}" target="_blank" rel="noopener"><small>${esc(q.seller)} <i aria-hidden="true">↗</i></small><strong>${money(q.amount,q.currency)}</strong><span>${esc([q.printing,q.condition,date(q.day)].filter(Boolean).join(' · '))}</span></a>`).join('')}</div><p class="source-note">Asking prices, not sales or market values. Check current stock, condition, and shipping on the seller’s page.</p></section>`:'';
    const sources=localized?`${p.localized?`<p class="source-note">${esc(p.localized.printing)} · ${esc(date(p.localized.day))} · <a href="${esc(p.localized.url)}" target="_blank" rel="noopener">${esc(p.localized.provider)} ↗</a> via <a href="${p.localized.source}" target="_blank" rel="noopener">CardCorpus ↗</a></p>`:''}${editionPrices.length?`<div class="card-section edition-priced-printings"><h3>${p.localized?'Other priced printings':'Priced printings'}</h3><div class="price-grid">${editionPrices.map(q=>`<a class="price-cell" href="${esc(q.url)}" target="_blank" rel="noopener"><small>${esc(q.printing)} <i aria-hidden="true">↗</i></small><strong>${money(q.amount,q.currency)}</strong><span>${esc(q.provider)} · ${esc(date(q.day))}</span></a>`).join('')}</div><p class="source-note">Market snapshots via <a href="https://www.cardcorpus.com/docs/prices" target="_blank" rel="noopener">CardCorpus ↗</a>. Only the named printing is priced.</p></div>`:''}${!p.localized&&!editionPrices.length?'<p class="source-note">No verified price for this card edition yet.</p>':''}`:'';
    const market=preview?`${artShop?`<p class="source-note ebay-disclosure">${esc(L.t(E.disclosure))}</p>`:''}<section class="market-group market-raw"><h3>Raw market</h3><div class="price-grid">${rawPrices}</div>${sources}</section>${askSection}
      <section class="market-group market-graded"><h3>Graded prices</h3><div class="price-grid">${graded}</div></section>`:
      `<h3>Market snapshot</h3><div class="price-grid">${rawPrices+graded}</div>${sources}${askSection}`;
    const action=L.t('View on eBay');
    const shopDisclosure=rawShop?esc(L.t(E.disclosure)):'';
    const shopLink=(href,label,cls='',labelledBy='')=>`<a class="${cls}" href="${esc(href)}" target="_blank" rel="${E.rel}" aria-label="${esc(label===action?action:label+' · '+action)}"${labelledBy?` aria-describedby="${labelledBy}"`:''}>${esc(label)} <i aria-hidden="true">↗</i></a>`;
    const recordShop=!preview&&rawShop?`<div class="record-ebay-cta">${shopLink(rawShop,action,'record-ebay-button','recordEbayDisclosure')}<small id="recordEbayDisclosure">${shopDisclosure}</small></div>`:'';
    const controls=`<div class="detail-actions"><button data-toggle="owned" data-id="${esc(c.id)}" aria-pressed="${owned}">${owned?'✓ Collected':'+ Collect'}</button><button data-toggle="wanted" data-id="${esc(c.id)}" aria-pressed="${wanted}">${wanted?'★ Watching':'☆ Watch'}</button>${preview?`<a class="full-card-link" href="${url(c.id,'market',variant)}">Full card details ↗</a> <a class="preview-history-link" href="${url(c.id,'market',variant)}#priceHistory">Price history ↗</a>`:`<button id="shareCard">Copy card link ↗</button>${recordShop}`}</div>`;
    const ebayOffers=!preview&&rawShop?`<div class="record-ebay-offers"><strong>eBay</strong><p class="source-note" id="recordEbayOffersDisclosure">${shopDisclosure}</p>
      <div class="record-ebay-grades">${shopLink(rawShop,L.t('Raw'),'','recordEbayOffersDisclosure')}${gradeIds.map(id=>shopLink(E.card(c,L.edition,variant,id,'card-record'),window.CARD_GRADES.grades[id].name,'','recordEbayOffersDisclosure')).join('')}</div></div>`:'';
    const links=ebayOffers+`<div class="listing-grid">${p.localized?`<a href="${esc(p.localized.url)}" target="_blank" rel="noopener"><span>${esc(p.localized.provider.toUpperCase())}</span><strong>Browse offers ↗</strong><small>${esc(p.localized.printing)} · ${esc(p.localized.currency)}</small></a>`:''}${p.tcg.productId?`<a href="https://www.tcgplayer.com/product/${encodeURIComponent(p.tcg.productId)}" target="_blank" rel="noopener"><span>TCGPLAYER</span><strong>Browse offers ↗</strong><small>Exact linked product · verify printing and condition</small></a>`:''}${cm.idProduct?`<a href="https://www.cardmarket.com/en/Pokemon/Products?idProduct=${encodeURIComponent(cm.idProduct)}" target="_blank" rel="noopener"><span>CARDMARKET</span><strong>Browse offers ↗</strong><small>Exact linked product · European marketplace</small></a>`:''}</div>`;
    const facts=[['Card number',`${c.localId} / ${c.set?.cardCount?.official||'—'}`],['Rarity',c.rarity],['Type',(c.types||[]).join(' / ')||c.category],['Illustrator',c.illustrator],['HP',c.hp],['Stage',c.stage],['Evolves from',c.evolveFrom],['Retreat cost',c.retreat],['Weakness',(c.weaknesses||[]).map(w=>`${w.type} ${w.value}`).join(', ')],['Resistance',(c.resistances||[]).map(w=>`${w.type} ${w.value}`).join(', ')],['Standard',c.legal?.standard?'Legal':'Not legal'],['Expanded',c.legal?.expanded?'Legal':'Not legal']];
    const full=preview?'':`${localized?'':`<section class="card-section" id="market-context"><h3>MARKET CONTEXT</h3><div class="price-grid">${cell('avg7','7-DAY AVERAGE',money(cm['avg7'+suffix],'EUR'),'Cardmarket · EUR')}${cell('avg30','30-DAY AVERAGE',money(cm['avg30'+suffix],'EUR'),'Cardmarket · EUR')}${cell('spread','LOW → MID SPREAD',money(typeof p.tcg.lowPrice==='number'&&typeof p.tcg.midPrice==='number'?p.tcg.midPrice-p.tcg.lowPrice:null),'Listing spread · USD')}${cell('high','TCGPLAYER HIGH',money(p.tcg.highPrice),'Listing high · USD')}</div><p class="source-note">These are reported window averages and listing prices, not a continuous price history or proof of completed sales. Raw market uses the TCGplayer market quote. Currencies are kept separate.</p></section>`}<section class="card-section" id="listings"><h3>MARKETPLACE OFFERS</h3>${links||'<p class="source-note">No product links supplied for this printing.</p>'}<p class="source-note">Open the marketplace for current seller listings, shipping, and condition. See the market snapshot and price history for the sources available for this printing.</p><p class="metric-explanation" id="metricExplanation"></p></section><section class="card-section"><h3>CARD RECORD</h3><dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v??'Not supplied')}</dd></div>`).join('')}</dl>${c.description?`<p class="card-description">${esc(c.description)}</p>`:''}${[...(c.abilities||[]),...(c.attacks||[])].map(a=>`<div class="attack"><strong>${esc(a.name)}<span>${esc(a.damage)}</span></strong><p>${(a.cost||[]).length?`${esc(a.cost.join(' · '))}<br>`:''}${esc(a.effect)}</p></div>`).join('')}<a class="source-link" href="${esc(c.set?.catalogSource||`${window.COLLECTOR_LOCALE.api}/cards/${encodeURIComponent(c.id)}`)}" target="_blank" rel="noopener">View original catalog record ↗</a></section>`;
    return `<div class="detail-layout ${preview?'preview-layout':'record-layout'}">${artMarkup(c,preview,artShop)}<div class="detail-info">${preview?'<header class="preview-heading">':''}<div class="eyebrow">${esc(c.set?.name)} · #${esc(c.localId)}</div><h2 id="detailName">${esc(c.name)}</h2><p class="subtitle">${esc(c.rarity||c.category)}${c.illustrator?` · <a class="artist-credit-link" data-no-translate href="${esc(window.COLLECTOR_LOCALE.url('index.html?'+new URLSearchParams({view:'cards',artist:c.illustrator})))}">${esc(c.illustrator)}</a>`:''}</p>${controls}${preview?'</header><section class="preview-market">':''}${printings(c,variant)}${pullRate}${preview?'':story(c,variant,context)}${market}${localized?'':`<p class="source-note">TCGplayer: ${date(p.updated)} · Cardmarket: ${date(cm.updated)}.<br>${p.archived?`Raw market uses an <a href="${esc(p.archived.source)}" target="_blank" rel="noopener">archived TCGplayer quote</a> from ${date(p.archived.day)} for ${esc(p.archived.printing)}.<br>`:''}${guide?.kind==='guide'?`<a href="${esc(guide.source)}" target="_blank" rel="noopener">PSA Price Guide</a> · ${date(guide.updated)} snapshot for ${esc(guide.printing)}.<br>`:''}${otherQuote?`<strong>Other finish · ${esc(otherQuote.referenceFinish)}: ${money(otherQuote.tcg.marketPrice)}</strong>${otherQuote.archived?` · <a href="${esc(otherQuote.archived.source)}" target="_blank" rel="noopener">TCGCSV archive</a> · ${date(otherQuote.archived.day)}`:' · TCGplayer '+date(otherQuote.updated)}.<br>`:''}${preview?'':'Source snapshots.'}</p>`}${preview?'</section>'+story(c,variant,context):''}${window.CARD_POPULATION?.render(c,variant,esc)||''}${preview?`<div class="preview-facts"><span>${esc((c.types||[]).join(' / ')||c.category)}</span><span>${esc(c.hp?`${c.hp} HP`:c.stage||'')}</span><span>${esc(c.set?.name)}</span></div><div class="detail-nav"><button data-step="-1">← Previous</button><button data-step="1">Next card →</button></div>`:full}</div></div>`;
  }
  // Zoom lives on the artwork itself. Only wheel events over the card are consumed.
  function setScale(view,next,x=.5,y=.5){
    const scale=Math.max(1,Math.min(4,next));view.dataset.scale=scale.toFixed(2);
    view.style.setProperty('--art-scale',scale);view.style.setProperty('--zoom-x',`${x*100}%`);view.style.setProperty('--zoom-y',`${y*100}%`);
    view.classList.toggle('is-zoomed',scale>1.01);
  }
  document.addEventListener('wheel',e=>{
    const view=e.target.closest?.('.card-art-zoom');if(!view)return;
    e.preventDefault();const box=view.getBoundingClientRect();const unit=e.deltaMode===1?16:e.deltaMode===2?box.height:1;
    const scale=Number(view.dataset.scale)||1;
    setScale(view,scale*Math.exp(-Math.max(-150,Math.min(150,e.deltaY*unit))*.003),(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height);
  },{passive:false});
  document.addEventListener('pointermove',e=>{
    const view=e.target.closest?.('.card-art-zoom');if(!view||Number(view.dataset.scale)<=1)return;
    const box=view.getBoundingClientRect();view.style.setProperty('--zoom-x',`${Math.max(0,Math.min(1,(e.clientX-box.left)/box.width))*100}%`);view.style.setProperty('--zoom-y',`${Math.max(0,Math.min(1,(e.clientY-box.top)/box.height))*100}%`);
  });
  document.addEventListener('keydown',e=>{
    const view=e.target.closest?.('.card-art-zoom');if(!view)return;
    if(['+','=','-','0'].includes(e.key)){e.preventDefault();setScale(view,e.key==='0'?1:(Number(view.dataset.scale)||1)+(e.key==='-'?-.25:.25));}
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-inline-zoom]');if(!button)return;
    const view=button.closest('.detail-art').querySelector('.card-art-zoom'),action=button.dataset.inlineZoom;
    setScale(view,action==='reset'?1:(Number(view.dataset.scale)||1)+(action==='out'?-.5:.5));
  });
  document.addEventListener('error',e=>{const img=e.target;if(!(img instanceof HTMLImageElement)||!img.closest('.card-art-zoom'))return;img.hidden=true;const label=document.createElement('span');label.className='missing-artwork';label.textContent='Artwork unavailable for this card edition.';img.parentElement.append(label);},true);
  window.CARD_VIEW={esc,money,image,imageAttributes,bindImage,priceInfo,url,render,accent,bindPrinting};
})();
