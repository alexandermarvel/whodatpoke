'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const L=window.COLLECTOR_LOCALE;
  const cardKey=id=>L.cardKey(id);
  const validImage = url => typeof url === 'string' && url.startsWith('https://assets.tcgdex.net/');
  const image = (card, quality = 'low') => window.CARD_ARTWORK ? window.CARD_ARTWORK.image(card,L.edition,quality) : validImage(card.image) ? `${card.image}/${quality}.webp` : window.CARD_VIEW.image(card);
  const money = (value, currency = 'USD') => typeof value === 'number' && Number.isFinite(value) ? new Intl.NumberFormat('en-US', {style:'currency',currency}).format(value) : '—';
  const read = key => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
  const saved = read('whodatpoke-cards-v1');
  const state = {sets:[], set:null, cards:[], details:new Map(), owned:new Set(Array.isArray(saved.owned) ? saved.owned : []), wanted:new Set(Array.isArray(saved.wanted) ? saved.wanted : []), view:'all', token:0, reverse:true, active:null, variant:0, failures:0};
  const catalog=window.ALL_CARD_CATALOG.create(L);
  const batchSize=60;
  let allMode=false, artistName='', loading=false, results=[], shown=0;
  const sortKey='whodatpoke-card-sort';
  const allSortKey='whodatpoke-all-card-sort';
  const raritySort=window.CARD_RARITY;
  raritySort.addOptions($('cardSort'),L.t);
  function restoreSort(all) {
    let sort;
    try {sort=localStorage.getItem(all?allSortKey:sortKey);} catch { /* Storage is optional. */ }
    $('cardSort').value=[...$('cardSort').options].some(option=>option.value===sort&&!option.disabled) ? sort : 'price-desc';
  }
  restoreSort(false);
  const grid=$('cardGrid');
  const soundButton=$('dealSound');
  const reorderButton=$('reorderCards');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let toastTimer, setRequest, audio;
  let soundEnabled=read('whodatpoke-deal-sound')===true;
  function syncSound() {
    soundButton.setAttribute('aria-pressed',String(soundEnabled));
    soundButton.textContent=soundEnabled?'Deal sound on':'Deal sound off';
  }
  function wakeSound() {
    if(!soundEnabled || !window.AudioContext)return;
    try {
      audio ||= new AudioContext();
      audio.resume().catch(()=>{});
    } catch { /* Sound is optional. */ }
  }
  soundButton.onclick=()=>{
    soundEnabled=!soundEnabled;
    try {localStorage.setItem('whodatpoke-deal-sound',JSON.stringify(soundEnabled));} catch { /* Optional preference. */ }
    syncSound();wakeSound();
  };
  syncSound();
  function playDeal() {
    if(!soundEnabled || audio?.state!=='running')return;
    const duration=.095, noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    for(const [index,frequency] of [950,1350,1100].entries()) {
      const start=audio.currentTime+index*.075, source=audio.createBufferSource();
      const filter=audio.createBiquadFilter(), volume=audio.createGain();
      source.buffer=noise;
      filter.type='bandpass';filter.frequency.value=frequency;
      volume.gain.setValueAtTime(.001,start);
      volume.gain.linearRampToValueAtTime(.065,start+.012);
      volume.gain.exponentialRampToValueAtTime(.001,start+duration);
      source.connect(filter).connect(volume).connect(audio.destination);
      source.start(start);
    }
  }
  function toast(message) { $('explorerToast').textContent = message; $('explorerToast').classList.add('visible'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('explorerToast').classList.remove('visible'),3000); }
  function save() { try { localStorage.setItem('whodatpoke-cards-v1',JSON.stringify({owned:[...state.owned],wanted:[...state.wanted]})); } catch { toast('Storage is full. Your changes will last for this visit.'); } }
  async function fetchJSON(path, signal) {
    return L.fetchCatalog(path,{signal});
  }
  async function detail(id, refresh=false, signal) {
    if (!refresh && state.details.has(id)) return state.details.get(id);
    const key=`tcgdex-card-${L.edition}-${id}`, cached=read(key);
    const local=window.CARD_EDITION_INDEXES?.[L.edition]?.catalog;
    if (!local && !refresh && cached.time > Date.now()-21600000 && cached.data?.id===id) { const prepared=window.PROMO_ORIGINS?.prepare(cached.data)||cached.data;state.details.set(id,prepared); return prepared; }
    const original=await fetchJSON(`cards/${encodeURIComponent(id)}`,signal),data=window.PROMO_ORIGINS?.prepare(original)||original;
    state.details.set(id,data);
    try { localStorage.setItem(key,JSON.stringify({time:Date.now(),data:original})); } catch { /* Cache is optional. */ }
    return data;
  }
  const priceInfo = card => window.CARD_VIEW.priceInfo(state.details.get(card.id) || card);
  function listingPrice(card) {
    const primary = priceInfo(card);
    if(L.edition!=='en'&&!primary.localized) return {...primary,localized:window.CARD_MARKET.localizedQuotes(card)[0]||null};
    return window.CARD_MARKET.otherFinish(state.details.get(card.id) || card,primary) || primary;
  }
  const rawPrice=quote=>window.CARD_MARKET.rawQuote(quote);
  const displayPrice=(card,quote)=>window.CARD_MARKET.displayQuote(card,quote);
  function quoteLabel(quote,visible) {
    if(visible?.basis==='seller-ask')return L.t('SELLER ASK')+' · '+visible.currency;
    if(quote.localized)return quote.localized.provider.toUpperCase()+' · '+quote.localized.currency;
    if(L.edition!=='en')return 'RAW MARKET';
    if(quote.referenceFinish)return quote.referenceFinish.toUpperCase()+(quote.archived?' · ARCHIVE':' MARKET');
    return quote.archived?'ARCHIVED MARKET':'TCG MARKET';
  }
  function renderSets() {
    const term=$('setSearch').value.toLowerCase(), era=$('eraFilter').value;
    let sets=state.sets.filter(s=>(`${s.name} ${s.id}`).toLowerCase().includes(term) && (era==='all'||window.ARCHIVE_UI.eraFor(s).id===era));
    if(state.reverse) sets=[...sets].reverse();
    $('setCount').textContent=state.sets.length;
    const groups=new Map();
    for(const set of sets){const era=window.ARCHIVE_UI.eraFor(set);if(!groups.has(era.id))groups.set(era.id,{era,sets:[]});groups.get(era.id).sets.push(set);}
    $('setList').innerHTML=sets.length ? [...groups.values()].map(({era,sets})=>`<section class="sidebar-era" aria-labelledby="sidebar-era-${esc(era.id)}"><h3 class="sidebar-era-heading" id="sidebar-era-${esc(era.id)}">${L.edition==='en'?`<img src="assets/eras/${esc(era.id)}.webp" alt="${esc(era.name)}" loading="lazy">`:`<span>${esc(era.name)}</span>`}</h3><div class="sidebar-era-sets">${sets.map(s=>window.ARCHIVE_UI.tile(s,{sidebar:true,selected:s.id===state.set?.id,owned:state.owned})).join('')}</div></section>`).join('') : '<p class="empty">No sets match your search.</p>';
  }
  function updateMetrics() {
    const cards=state.cards, total=cards.length, owned=cards.filter(c=>state.owned.has(cardKey(c.id))).length;
    const quotes=cards.map(L.edition==='en'?priceInfo:listingPrice), priced=quotes.map(rawPrice).filter(Boolean);
    const totals=new Map();
    for(const q of priced)totals.set(q.currency,(totals.get(q.currency)||0)+q.amount);
    const archived=quotes.filter(p=>p.archived).length;
    if($('collectionCount'))$('collectionCount').textContent=state.owned.size;
    $('totalCards').textContent=total || '—';
    $('setValue').textContent=[...totals].map(([currency,value])=>money(value,currency)).join(' / ')||'—';
    $('priceCoverage').textContent=`${priced.length} of ${total} cards priced · partial coverage`;
    if(archived) $('priceCoverage').textContent=`${priced.length} of ${total} priced · ${archived} archived`;
    else if(L.edition!=='en')$('priceCoverage').textContent=`${priced.length} of ${total} priced · one quoted printing per card`;
    else if(priced.length===total && total) $('priceCoverage').textContent=`${total} default variants · market sum`;
    $('coveragePercent').textContent=total ? `${Math.round(priced.length/total*100)}%` : '—';
    if($('coverageSource'))$('coverageSource').textContent=L.edition==='en'?'TCGplayer · USD · ungraded':
      priced.length?[...new Set(priced.map(p=>`${p.provider} · ${p.currency}`))].join(' / ')+' · ungraded':
        cards.some((c,i)=>displayPrice(c,quotes[i]))?'Seller asks are shown separately':'No edition-specific quotes';
    $('ownedCount').innerHTML=`${owned} <em>/ ${total}</em>`;
    $('ownedProgress').style.width=`${total ? owned/total*100 : 0}%`;
  }
  function filteredCards() {
    const term=allMode?window.ALL_CARD_CATALOG.normalize($('cardSearch').value):$('cardSearch').value.toLowerCase().trim();
    const rarity=$('rarityFilter').value, type=$('typeFilter').value;
    const matches=allMode?catalog.predicate():()=>true;
    const words=term?term.split(' '):[];
    const list=state.cards.filter(c=> {
      const d=state.details.get(c.id) || c;
      return (allMode ? matches(c) && (words.every(word=>c.search.includes(word))) :
        (!term || `${c.name} ${c.localId} ${d.illustrator||''}`.toLowerCase().includes(term)) && (rarity==='all'||d.rarity===rarity) && (type==='all'||d.types?.includes(type))) &&
        (state.view==='all'||(state.view==='missing'?!state.owned.has(cardKey(c.id)):state[state.view].has(cardKey(c.id))));
    });
    const sort=$('cardSort').value;
    const prices=sort.startsWith('price') ? new Map(list.map(card=>[card.id,displayPrice(card,listingPrice(card))])) : null;
    const byRarity=raritySort.isSort(sort) && raritySort.comparator(sort,card=>state.details.get(card.id)||card,()=>L.edition);
    return list.sort((a,b)=> {
      if(sort==='name') return a.name.localeCompare(b.name);
      if(prices)return window.CARD_MARKET.compareQuotes(prices.get(a.id),prices.get(b.id),sort);
      if(byRarity) return byRarity(a,b)||a.name.localeCompare(b.name,L.language)||a.id.localeCompare(b.id);
      if(allMode && sort==='newest') return b.setDate.localeCompare(a.setDate)||a.setName.localeCompare(b.setName)||a.localId.localeCompare(b.localId,undefined,{numeric:true});
      return a.localId.localeCompare(b.localId,undefined,{numeric:true});
    });
  }
  function appendCards(cards) {
    const start=$('cardGrid').children.length;
    $('cardGrid').insertAdjacentHTML('beforeend',cards.map(c=> {
      const d=state.details.get(c.id), quote=listingPrice(c), p=displayPrice(c,quote);
      return `<article class="card-tile" style="--card-glow:${window.CARD_VIEW.accent(d||c)}"><button class="card-open" data-card="${esc(c.id)}" aria-label="Inspect ${esc(c.name)} number ${esc(c.localId)}"><div class="card-art">${image(c)?`<img src="${esc(image(c))}" ${window.CARD_VIEW.imageAttributes(c,L.edition,'low')} alt="${esc(c.name)}" loading="lazy" width="245" height="342">`:'<span>Artwork unavailable</span>'}</div><div class="card-caption"><div class="card-title-row"><strong>${esc(c.name)}</strong><span>#${esc(c.localId)}</span></div><p class="card-rarity">${esc(allMode ? c.setName : d?.rarity || (d ? d.category : 'Loading details…'))}</p><div class="card-price"><small title="${esc(p?.printing?[p.seller,p.condition,p.printing,p.day].filter(Boolean).join(' · '):p?.day||'')}">${esc(quoteLabel(quote,p))}</small><b>${money(p?.amount,p?.currency)}</b></div></div></button><div class="tile-actions"><button data-toggle="owned" data-id="${esc(c.id)}" class="${state.owned.has(cardKey(c.id))?'on':''}" aria-pressed="${state.owned.has(cardKey(c.id))}">${state.owned.has(cardKey(c.id))?'✓ Owned':'+ Collect'}</button><button data-toggle="wanted" data-id="${esc(c.id)}" class="${state.wanted.has(cardKey(c.id))?'on':''}" aria-pressed="${state.wanted.has(cardKey(c.id))}">${state.wanted.has(cardKey(c.id))?'★ Watching':'☆ Watch'}</button></div></article>`;
    }).join(''));
    for (let i=start;i<$('cardGrid').children.length;i++) {
      const img=$('cardGrid').children[i].querySelector('img');
      const unavailable=()=>img.replaceWith(Object.assign(document.createElement('span'),{textContent:'Artwork unavailable'}));
      if (img?.complete && !img.naturalWidth) unavailable();
      else img?.addEventListener('error',unavailable,{once:true});
    }
  }
  function moreCards(amount=batchSize) {
    if (!allMode || loading || shown>=results.length) return;
    const next=Math.min(results.length,shown+amount);
    appendCards(results.slice(shown,next));
    shown=next;
    $('catalogMore').hidden=shown>=results.length;
  }
  function renderCards(preserve=false, deal=false) {
    if (loading) return;
    reorderButton.hidden=true;
    const amount=preserve?Math.max(shown,batchSize):batchSize;
    results=filteredCards();
    $('resultCount').textContent=`${results.length.toLocaleString(L.language)} ${results.length===1?'card':'cards'}`;
    $('cardGrid').replaceChildren();
    $('catalogMore').hidden=true;
    shown=0;
    if (!results.length) $('cardGrid').innerHTML='<div class="empty"><strong>No cards match these filters.</strong></div>';
    else if (allMode) moreCards(amount);
    else appendCards(results);
    if (!allMode) updateMetrics();
    if(deal && results.length){
      if(!motion.matches && !grid.classList.contains('list')){
        Array.from(grid.children).slice(0,14).forEach((tile,index)=>{
          const delay=index*24;
          tile.animate([
            {opacity:0,translate:'-28px 20px',rotate:'-5deg'},
            {opacity:1,translate:'0 0',rotate:'0deg'}
          ],{duration:340,delay,easing:'cubic-bezier(.2,.73,.26,1)',fill:'backwards'});
        });
      }
      playDeal();
    }
  }
  function updateFilters() {
    for(const [id,key,label] of [['rarityFilter','rarity','All rarities'],['typeFilter','types','All types']]) {
      const selected=$(id).value;
      const values=[...new Set(state.cards.flatMap(c=>{const d=state.details.get(c.id);return d?.[key] || [];}))].sort();
      $(id).innerHTML=`<option value="all">${label}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
      if(values.includes(selected))$(id).value=selected;
    }
  }
  function updateVisibleDetails() {
    for (const element of grid.querySelectorAll('[data-card]')) {
      const card=state.details.get(element.dataset.card);
      if(!card)continue;
      const quote=listingPrice(card);
      element.closest('.card-tile').style.setProperty('--card-glow',window.CARD_VIEW.accent(card));
      element.querySelector('.card-rarity').textContent=card.rarity||card.category||'';
      const price=element.querySelector('.card-price');
      const p=displayPrice(card,quote);
      price.querySelector('small').textContent=quoteLabel(quote,p);
      price.querySelector('small').title=p?.printing?[p.seller,p.condition,p.printing,p.day].filter(Boolean).join(' · '):p?.day||'';
      price.querySelector('b').textContent=money(p?.amount,p?.currency);
    }
  }
  async function hydrate(token,refresh,signal) {
    let cursor=0;
    const cards=[...state.cards];
    await Promise.all(Array.from({length:10},async()=> {
      while(cursor<cards.length && token===state.token) {
        const card=cards[cursor++];
        try {await detail(card.id,refresh,signal);} catch {if(token===state.token)state.failures++;}
      }
    }));
  }
  function finishSetDetails(token) {
    if(token!==state.token)return;
    const {cards}=state;
    $('dataStatus').textContent=`${state.set?.catalogSource?'CardCorpus':'TCGdex'} catalog · ${cards.length-state.failures}/${cards.length} card details available${state.failures?' · Refresh to retry missing data':''}`;
    updateFilters();
    if(loading)return;
    updateVisibleDetails();
    updateMetrics();
    const updated=filteredCards();
    reorderButton.textContent=$('cardSort').value.startsWith('price')?'Re-sort updated prices':'Apply updated results';
    reorderButton.hidden=updated.length===results.length && updated.every((card,index)=>card.id===results[index].id);
  }
  async function selectSet(id, push=true, refresh=false) {
    const token=++state.token;
    setRequest?.abort();
    setRequest=new AbortController();
    const {signal}=setRequest;
    state.failures=0;
    setMode(false);
    if(push) {const url=new URL(location.href);url.searchParams.set('set',id);url.searchParams.delete('view');url.searchParams.delete('artist');url.searchParams.delete('credit');url.searchParams.delete('card');history.pushState({},'',url);}
    window.dispatchEvent(new Event('explorerviewchange'));
    $('dataStatus').textContent='Opening set…';
    grid.setAttribute('aria-busy','true');
    grid.innerHTML='<div class="deal-loader" aria-hidden="true"><i></i><i></i><i></i></div>';
    try {
      const set=await fetchJSON(`sets/${encodeURIComponent(id)}`,signal);
      if(token!==state.token)return;
      state.set=set;state.cards=set.cards||[];
      $('cardSearch').value='';$('rarityFilter').innerHTML='<option value="all">All rarities</option>';$('typeFilter').innerHTML='<option value="all">All types</option>';
      $('setTitle').textContent=set.name;$('setSeries').textContent=set.serie?.name || 'POKÉMON TRADING CARD GAME';
      if(new URLSearchParams(location.search).has('set'))window.WHODATPOKE_SEO?.applyLanguageMetadata(L.language,{name:set.name});
      $('setMeta').textContent=`${set.releaseDate || '—'} · ${L.editions[L.edition].name} · ${set.id.toUpperCase()}`;
      $('secretCount').textContent=`${set.cardCount?.official || state.cards.length} main-set cards · ${Math.max(0,state.cards.length-(set.cardCount?.official||state.cards.length))} extra cards`;
      const recovered=window.CARD_ARTWORK?.set(set)||{},setImage=recovered.logo||(validImage(set.logo)?`${set.logo}.webp`:'')||recovered.card;
      $('setLogo').hidden=!setImage;if(setImage){$('setLogo').src=setImage;$('setLogo').alt=`${set.name} · ${recovered.logo||set.logo?'set artwork':'featured card'}`;$('setLogo').onerror=()=>{$('setLogo').hidden=true;};}
      window.EXPANSION_PRODUCTS.render(set);
      $('setIdentifier').innerHTML=window.SET_IDENTIFIERS.update(set);
      const mark=window.SET_IDENTIFIERS.resolve(set);
      $('setIdentifierHelp').innerHTML=mark.kind==='none'?'This original set has no expansion symbol. The expansion logo and 1st Edition stamp are different identifiers.':mark.kind==='code'?'This is the expansion code printed on the cards, not the website’s set ID.':mark.kind==='symbol'?'Expansion symbol from this exact set’s catalog record. Artwork is shown without recoloring.':mark.kind==='digital'?'Digital catalog: this is not a physical-card expansion symbol.':'Printed identifier not verified for this set. No substitute icon is shown.';
      $('setIdentifierHelp').insertAdjacentHTML('beforeend',` <a href="${esc(mark.source)}" target="_blank" rel="noopener">Identifier source ↗</a>`);
      renderSets();
      $('dataStatus').textContent='Checking card prices…';
      const hydrated=hydrate(token,refresh,signal).then(()=>finishSetDetails(token));
      // Deal once. If prices take longer than this, update the tiles in place.
      let timer;
      await Promise.race([hydrated,new Promise(resolve=>{timer=setTimeout(resolve,2400);})]);
      clearTimeout(timer);
      if(token!==state.token)return;
      loading=false;
      grid.removeAttribute('aria-busy');
      renderCards(false,true);
    } catch { if(token!==state.token)return; loading=false; grid.removeAttribute('aria-busy'); $('dataStatus').textContent='Could not reach the card catalog. Please try Refresh.';grid.innerHTML='<div class="empty"><strong>The archive is temporarily unavailable.</strong>Your collection is safe on this device. Use Refresh to try again.</div>'; }
  }
  function setMode(all,artist='') {
    const changed=allMode!==all;
    if (changed || artistName!==artist) $('cardSearch').value='';
    artistName=artist;
    allMode=all;
    loading=true;
    reorderButton.hidden=true;
    soundButton.hidden=all;
    state.cards=[];
    $('resultCount').textContent='';
    $('catalogMore').hidden=true;
    $('allCardFilters').hidden=!all;
    $('explorerCollectionTools').hidden=all;
    $('rarityFilter').hidden=all;
    $('typeFilter').hidden=all;
    $('explorerSetOverview').hidden=all;
    if (all) $('expansionProducts').hidden=true;
    $('catalogTitleText').textContent=artist || (all?'All Cards':'Explore the set');
    $('catalogTitleText').toggleAttribute('data-no-translate',!!artist);
    $('backToArtists').hidden=!artist;
    $('catalogEyebrow').hidden=all;
    $('catalogTitle').setAttribute('aria-level',all?'1':'2');
    const placeholder=all?'Search card, number, or set…':'Search name, number, or artist…';
    $('cardSearch').dataset.originalPlaceholder=placeholder;
    $('cardSearch').placeholder=L.t(placeholder);
    $('cardSearch').setAttribute('aria-label',all?'Search all cards':'Search cards in selected set');
    $('allCardsLink').setAttribute('aria-current',all&&!artist?'page':'false');
    const option=$('catalogNewest');
    option.hidden=!all;
    option.disabled=!all;
    if (changed) restoreSort(all);
  }
  async function selectAll(push=true,artist='') {
    const token=++state.token;
    setRequest?.abort();
    grid.removeAttribute('aria-busy');
    state.set=null;
    setMode(true,artist);
    if(push) history.pushState({},'',$('allCardsLink').href);
    window.WHODATPOKE_SEO?.applyLanguageMetadata(L.language,artist?{name:artist}:{});
    window.dispatchEvent(new Event('explorerviewchange'));
    renderSets();
    $('cardGrid').innerHTML='<div class="empty">Loading the card catalog…</div>';
    $('dataStatus').textContent='Loading the card catalog…';
    const aliases=artist?new URLSearchParams(location.search).getAll('credit').slice(0,4):[];
    const paths=artist?[...new Set([artist,...aliases])].map(credit=>'cards?'+new URLSearchParams({illustrator:'eq:'+credit})):['cards'];
    const live=Promise.all(paths.map(path=>fetchJSON(path))).then(rows=>rows.every(Array.isArray)?rows.flat():null).catch(()=>null);
    try {
      await catalog.prepare(state.sets,artist);
      if (token!==state.token) return;
      const snapshot=catalog.cards([],artist);
      if (snapshot.length) {
        state.cards=snapshot;
        loading=false;
        $('dataStatus').textContent='Showing the saved checklist · Checking for updates';
        renderCards();
      }
      const cards=await live;
      if(token!==state.token) return;
      if (!cards && !snapshot.length) throw Error('Catalog unavailable');
      if (cards && (artist || cards.length)) state.cards=cards.length?catalog.cards(cards,artist):[];
      loading=false;
      $('dataStatus').textContent=cards?(window.CARD_EDITION_INDEXES?.[L.edition]?.catalog?'CardCorpus catalog':'TCGdex catalog · Prices shown where available'):'Saved English checklist · Refresh to check for updates';
      renderCards(true);
    } catch {
      if(token!==state.token) return;
      loading=false;
      $('dataStatus').textContent='Could not load this edition’s catalog. Use Refresh to try again.';
      $('cardGrid').innerHTML='<div class="empty">Card catalog unavailable.</div>';
    }
  }
  function toggle(kind,id) { const set=state[kind];set.has(cardKey(id))?set.delete(cardKey(id)):set.add(cardKey(id));save();renderCards(true);if(state.active)renderDetail(); }
  function renderDetail() {
    const c=state.details.get(state.active);if(!c)return;
    $('detailContent').innerHTML=window.CARD_VIEW.render(c,{variant:state.variant,owned:state.owned.has(cardKey(c.id)),wanted:state.wanted.has(cardKey(c.id)),preview:true});
    window.CARD_VIEW.bindPrinting($('detailContent'),index=>{state.variant=index;renderDetail();});
  }
  async function openCard(id) {
    state.active=id;state.variant=0;
    if(!$('cardDialog').open)$('cardDialog').showModal();
    $('detailContent').innerHTML='<div class="empty"><strong id="detailName">Loading card details…</strong></div>';
    try {await detail(id);if(state.active!==id)return;renderDetail();$('cardDialog').scrollTop=0;}catch{if(state.active!==id)return;$('detailContent').innerHTML='<div class="empty"><strong id="detailName">Card details unavailable.</strong>Please close and try this card again.</div>';}
  }
  function closeCard() {$('cardDialog').close();state.active=null;}
  document.addEventListener('click',e=> {
    const toggleButton=e.target.closest('[data-toggle]');if(toggleButton){toggle(toggleButton.dataset.toggle,toggleButton.dataset.id);return;}
    const card=e.target.closest('[data-card]');if(card){openCard(card.dataset.card);return;}
    const set=e.target.closest('[data-set]');if(set){wakeSound();selectSet(set.dataset.set);return;}
    const tab=e.target.closest('[data-view]');if(tab){state.view=tab.dataset.view;document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('selected',b===tab);b.setAttribute('aria-pressed',b===tab);});renderCards();return;}
    const step=e.target.closest('[data-step]');if(step){const index=results.findIndex(c=>c.id===state.active);if(results.length)openCard(results[(index+Number(step.dataset.step)+results.length)%results.length].id);}
  });
  for(const id of ['setSearch','eraFilter'])$(id).addEventListener('input',renderSets);
  for(const id of ['cardSearch','rarityFilter','typeFilter','cardSort',...catalog.fields])$(id).addEventListener('input',()=>{renderCards();});
  $('cardSort').addEventListener('change',()=>{try{localStorage.setItem(allMode?allSortKey:sortKey,$('cardSort').value);}catch{ /* Sorting still works for this visit. */ }});
  $('setOrder').onclick=()=>{state.reverse=!state.reverse;renderSets();};
  $('refreshData').onclick=()=>{
    wakeSound();
    const set=new URLSearchParams(location.search).get('set')||state.set?.id||'base1';
    return allMode?selectAll(false,artistName):selectSet(set,false,true);
  };
  reorderButton.onclick=()=>renderCards(true);
  $('allCardsLink').href=L.url('index.html?view=cards');
  $('allCardsLink').onclick=event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if(!allMode || artistName) selectAll();
    window.scrollTo(0,0);
  };
  $('catalogMore').onclick=()=>moreCards();
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)moreCards();},{rootMargin:'360px'});
    observer.observe($('catalogMore'));
    $('catalogMore').classList.add('auto');
  }
  $('closeDialog').onclick=closeCard;$('cardDialog').addEventListener('close',()=>{state.active=null;});
  $('cardDialog').addEventListener('click',e=>{if(e.target===$('cardDialog')){const r=$('cardDialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeCard();}});
  $('shareSet').onclick=async()=>{const url=new URL(location.href);url.searchParams.set('set',state.set?.id||'base1');try{await navigator.clipboard.writeText(url.href);toast('Set link copied.');}catch{toast(`Set link: ${url.href}`);}};
  $('exportCollection').onclick=()=>{
    const data={format:'whodatpoke-collection',version:1,exportedAt:new Date().toISOString(),owned:[...state.owned],wanted:[...state.wanted]};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=`whodatpoke-collection-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Collection backup exported.');
  };
  $('importCollection').onclick=()=>$('backupFile').click();
  $('backupFile').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      if(file.size>5_000_000)throw Error();
      const data=JSON.parse(await file.text());
      if(data.format!=='whodatpoke-collection'||data.version!==1||!Array.isArray(data.owned)||!Array.isArray(data.wanted)||[...data.owned,...data.wanted].some(id=>typeof id!=='string'||id.length>100||!/^[a-zA-Z0-9.:\-]+$/.test(id)))throw Error();
      for(const id of data.owned)state.owned.add(id);for(const id of data.wanted)state.wanted.add(id);
      save();renderCards();toast('Backup merged into this collection.');
    }catch{toast('Could not restore this file. Choose a valid WhoDatPoke collection backup.');}finally{e.target.value='';}
  };
  for(const [id,list] of [['gridView',false],['listView',true]])$(id).onclick=()=>{$('cardGrid').classList.toggle('list',list);$('gridView').classList.toggle('selected',!list);$('listView').classList.toggle('selected',list);$('gridView').setAttribute('aria-pressed',!list);$('listView').setAttribute('aria-pressed',list);};
  function openRoute() {
    const params=new URL(location.href).searchParams;
    const requested=params.get('set');
    if(params.get('view')==='cards') return selectAll(false,params.get('artist') || '');
    const id=state.sets.some(s=>s.id===requested)?requested:(state.sets.some(s=>s.id==='base1')?'base1':state.sets[0]?.id);
    if(id) return selectSet(id,false);
    $('dataStatus').textContent='This catalog is temporarily unavailable. Try another card edition or refresh.';
  }
  window.addEventListener('popstate',()=>{closeCard();openRoute();});
  async function init(){
    await L.ready;
    $('eraFilter').innerHTML='<option value="all">All eras</option>'+[...window.CARD_ARCHIVE.eras].reverse().map(e=>`<option value="${esc(e.id)}">${esc(e.name)}</option>`).join('');
    state.sets=window.CARD_ARCHIVE.eras.flatMap(e=>e.sets);renderSets();
    const directory=fetchJSON('sets').then(sets=>{state.sets=sets.filter(s=>s.id&&s.name);renderSets();}).catch(()=>{});
    if(new URL(location.href).searchParams.get('view')!=='cards') await directory;
    if(!state.token) await openRoute();
  }
  init();
})();
