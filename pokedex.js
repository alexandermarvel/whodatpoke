'use strict';
(() => {
  const $=id=>document.getElementById(id), L=window.COLLECTOR_LOCALE;
  const catalog=window.SPECIES_CARD_CATALOG;
  const {species,types}=window.POKEMON_CARD_DEX, profiles=window.DEX_PROFILES;
  const byId=new Map(species.map(p=>[p.id,p]));
  const {generations,debutRegion,collections}=window.POKEMON_CATALOG_FILTERS;
  const categories={...collections(byId),baby:p=>profiles[p.id].baby,forms:p=>profiles[p.id].forms.length>1};
  const colors=['','#b5b4a6','#ff9b61','#9bc5ec','#c690eb','#d5a37f','#d4bd83','#bdce6e','#af98e6','#a4c8cf','#ff8a81','#86bbfe','#95d783','#fce082','#fa9ad0','#a0e3ed','#a89efa','#bdb1bc','#ffc1ed'];
  const statNames=['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed'];
  const languageIds={ja:1,ko:3,'zh-Hant':4,fr:5,de:6,es:7,it:8,en:9,'zh-Hans':12};
  const letters=new Intl.Collator(L.language,{sensitivity:'base'});
  const digits=new Intl.NumberFormat(L.language,{maximumFractionDigits:2});
  const money=new Intl.NumberFormat(L.language,{style:'currency',currency:'USD'});
  const date=new Intl.DateTimeFormat(L.language,{dateStyle:'medium',timeZone:'UTC'});
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}♀♂]/gu,'');
  const title=value=>value?String(value).split('-').map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' '):'';
  const label=p=>p.names[L.language]||p.names.en;
  const typeLabel=id=>types[id]?.labels[L.language]||types[id]?.labels.en||'Unknown';
  const dexNumber=id=>'#'+String(id).padStart(4,'0');
  const url=id=>L.url('pokedex.html'+(id?'?pokemon='+id:''));
  const artRoot='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  const artwork=(id,shiny=false)=>artRoot+'other/official-artwork/'+(shiny?'shiny/':'')+id+'.png';
  const defaultForm=p=>profiles[p.id].forms[0];
  const statTotal=form=>form.stats.reduce((sum,stat)=>sum+stat,0);
  const index=species.map(p=>[p,[...new Set([p.slug,...Object.values(p.names)].map(normalize))]]);
  const families=new Map();
  for(const p of species){
    if(!families.has(p.family))families.set(p.family,[]);
    families.get(p.family).push(p);
  }
  const search=$('nationalSearch'),grid=$('nationalGrid'),record=$('speciesRecord'),directory=$('nationalDirectory');
  const more=$('nationalMore'), controls=['nationalGeneration','nationalRegion','nationalCategory','nationalSort'].map($);
  let pickedType=0, matches=[], displayed=0, active, activeForm, shiny=false, directoryScroll=0;
  let gallery;
  const PAGE=72;
  const observer='IntersectionObserver' in window ? new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting && !directory.hidden)append();
  },{rootMargin:'480px'}) : null;

  function badges(ids) {
    return ids.map(id=>`<span class="dex-badge" style="--type:${colors[id]||colors[1]}">${esc(typeLabel(id))}</span>`).join('');
  }
  function profileLink(p,current){
    return `<a class="evolution-card" data-species="${p.id}" href="${esc(url(p.id))}"${current?' aria-current="page"':''} style="--evolution-color:${colors[p.types[0]]||colors[1]}">
      <img src="${artwork(p.id)}" alt="" width="168" height="168">
      <b>${esc(label(p))}</b><small>${dexNumber(p.id)}</small>
    </a>`;
  }
  function append(){
    grid.insertAdjacentHTML('beforeend',matches.slice(displayed,displayed+PAGE).map(p=>`
      <a class="dex-tile" data-species="${p.id}" href="${esc(url(p.id))}" style="--type:${colors[p.types[0]]}">
        <span class="dex-id">${dexNumber(p.id)}</span>
        <img src="${artwork(p.id)}" alt="" width="150" height="150" loading="lazy" decoding="async">
        <strong>${esc(label(p))}</strong>
        <div class="dex-tile-types">${badges(p.types)}</div>
      </a>`).join(''));
    displayed+=PAGE;
    more.hidden=displayed>=matches.length;
    if(more.hidden)observer?.unobserve(more);
  }
  function filter(){
    const term=normalize(search.value), exact=term&&index.find(([,names])=>names.includes(term))?.[0];
    const [generation,region,category,sort]=controls.map(c=>c.value);
    const numberSearch=/^\d+$/.test(term);
    const relevance=(p,names)=>!term?0:numberSearch?(p.id===+term?0:String(p.id).startsWith(term)?1:Infinity):
      names.includes(term)?0:names.some(n=>n.startsWith(term))?1:names.some(n=>n.includes(term))?2:exact?.family===p.family?3:Infinity;
    const comparator={
      name:(a,b)=>letters.compare(label(a),label(b)),stats:(a,b)=>statTotal(defaultForm(b))-statTotal(defaultForm(a)),
      speed:(a,b)=>defaultForm(b).stats[5]-defaultForm(a).stats[5],
      height:(a,b)=>defaultForm(b).height-defaultForm(a).height,
      weight:(a,b)=>defaultForm(b).weight-defaultForm(a).weight
    }[sort];
    matches=index.filter(([p])=>(!pickedType||p.types.includes(pickedType)) &&
      (!generation||p.generation===+generation) && (!region||debutRegion(p)===region) && (!category||categories[category](p)))
      .map(([p,names])=>({p,score:relevance(p,names)})).filter(({score})=>Number.isFinite(score))
      .sort((a,b)=>a.score-b.score||(comparator?.(a.p,b.p)||0)||a.p.id-b.p.id).map(({p})=>p);
    $('nationalCount').textContent=`${digits.format(matches.length)} Pokémon`;
    $('nationalTypes').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.type===pickedType)));
    $('nationalClear').disabled=!term&&!pickedType&&controls.every((control,i)=>control.selectedIndex===0);
    grid.replaceChildren();displayed=0;
    observer?.unobserve(more);
    if(!matches.length)grid.innerHTML='<p class="empty">No Pokémon match these filters.</p>';
    do {append();} while(!observer&&displayed<matches.length);
    if(!more.hidden)observer?.observe(more);
  }
  function attributes(data,form){
    const fields=[
      ['Height',form.height?digits.format(form.height/10)+' m':null],['Weight',form.weight?digits.format(form.weight/10)+' kg':null],
      ['Catch rate',data.catchRate>0?digits.format(data.catchRate)+' / 255':null],['Base friendship',data.friendship],
      ['Growth rate',title(data.growth)],['Base experience',form.xp],
      ['EV yield',statNames.flatMap((name,i)=>form.evs[i]?[form.evs[i]+' '+name]:[]).join(' · ')],
      ['Gender ratio',data.gender<0?'Genderless':digits.format(data.gender*12.5)+'% ♀ · '+digits.format(100-data.gender*12.5)+'% ♂'],
      ['Egg groups',data.eggs.map(title).join(' · ')],['Hatch counter',data.hatch===null||data.eggs.includes('no-eggs')?null:data.hatch+' egg cycles'],
      ['Species color',title(data.color)],['Body shape',title(data.shape)],['Habitat',title(data.habitat)]
    ].filter(([,value])=>value!==null&&value!=='');
    return fields.map(([name,value])=>`<div><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join('');
  }
  function stats(form) {
    return statNames.map((name,i)=>`<div class="dex-stat"><span>${name}</span><span class="dex-stat-track"><span style="width:${Math.min(form.stats[i]/2.55,100)}%"></span></span><b>${form.stats[i]}</b></div>`).join('');
  }
  function matchups(form){
    const groups=new Map([[4,[]],[2,[]],[.5,[]],[.25,[]],[0,[]]]);
    const chart=window.DEX_TYPE_CHART;
    for(const id of Object.keys(types).map(Number)){
      const multiplier=form.types.reduce((damage,def)=>damage*(chart[id+':'+def]??100)/100,1);
      groups.get(multiplier)?.push(id);
    }
    return [...groups].filter(([,ids])=>ids.length).map(([factor,ids])=>`<div class="matchup-row"><b>${factor}×</b><div class="dex-tile-types">${badges(ids)}</div></div>`).join('')||'<p>All listed types deal neutral damage.</p>';
  }
  function evolutionText(mon) {
    const rules=profiles[mon.id].evolution;
    const descriptions=(rules||[]).map(rule=>{
      const trigger=rule.level?'Level '+rule.level:rule.item?'Use '+title(rule.item):title(rule.trigger);
      return [trigger,rule.held&&'hold '+title(rule.held),rule.time&&'during '+rule.time,
        rule.move&&'knows '+title(rule.move),rule.moveType&&'knows a '+title(rule.moveType)+' move',
        rule.usedMove&&'use '+title(rule.usedMove)+(rule.uses?' '+rule.uses+' times':''),
        rule.location&&'at '+title(rule.location),rule.friendship&&'friendship '+rule.friendship+'+',
        rule.affection&&'affection '+rule.affection+'+',rule.beauty&&'beauty '+rule.beauty+'+',
        rule.party&&byId.has(rule.party)&&label(byId.get(rule.party))+' in party',
        rule.partyType&&title(rule.partyType)+' type in party',rule.trade&&byId.has(rule.trade)&&'for '+label(byId.get(rule.trade)),
        rule.gender&&rule.gender+' only',rule.rain&&'in rain',rule.upsideDown&&'hold system upside down',
        rule.multiplayer&&'in multiplayer',rule.steps&&rule.steps+' steps',rule.damage&&'take '+rule.damage+' damage',
        rule.stats!==undefined&&'Attack '+({'-1':'<','0':'=','1':'>'}[rule.stats]||'vs.')+' Defense'].filter(Boolean).join(' · ')||
        (rule.special?'Special evolution requirement':'');
    });
    const unique=[...new Set(descriptions)].filter(Boolean);
    return unique.length?`<small class="species-evo-rule">${esc(unique.join(' / '))}</small>`:'';
  }
  function familyTree(p) {
    const family=families.get(p.family)||[p], members=new Set(family.map(mon=>mon.id));
    if(family.length===1)return '<p class="species-muted">This Pokémon has no recorded species evolutions.</p>';
    const node=mon=>{
      const children=family.filter(child=>profiles[child.id].parent===mon.id);
      const branch=children.length>2?' is-fan':children.length===2?' is-fork':'';
      return `<li class="evolution-node${branch}">
        <div class="evolution-step">${profileLink(mon,mon.id===p.id)}${evolutionText(mon)}</div>
        ${children.length?`<span class="evolution-arrow" aria-hidden="true"></span><ul class="evolution-branches">${children.map(node).join('')}</ul>`:''}
      </li>`;
    };
    return `<ul class="species-family">${family.filter(mon=>!members.has(profiles[mon.id].parent)).map(node).join('')}</ul>`;
  }
  const finishNames={normal:'Normal',holofoil:'Holofoil',reverseholofoil:'Reverse holofoil',unlimited:'Unlimited',
    unlimitedholofoil:'Unlimited holo', '1stedition':'1st Edition','1steditionnormal':'1st Edition non-holo','1steditionholofoil':'1st Edition holo'};
  function cardTile(card,{edition,price,finish,stamp,art}){
    const [src,fallback]=art, params=new URLSearchParams({id:card.id,edition});
    if(finish)params.set('finish',finish);
    const image=src?`<img src="${esc(src)}" data-species-card-fallback="${esc(fallback||'')}" alt="" width="245" height="342" loading="lazy" decoding="async">`:'';
    const quoteLabel=finishNames[finish]||'Raw market';
    return `<article class="card-tile"><a class="card-open" data-card-edition="${esc(edition)}" href="${esc(L.url('card.html?'+params))}">
      <div class="card-art"><span aria-hidden="true">Artwork unavailable</span>${image}</div>
      <div class="card-caption"><div class="card-title-row"><strong>${esc(card.name)}</strong><span>#${esc(card.localId)}</span></div>
        <p class="card-rarity">${esc(card.set?.name||'')}</p>
        ${edition==='en'?`<div class="card-price"${stamp?` title="${esc(stamp)}"`:''}><small>${esc(quoteLabel)}</small><b>${Number.isFinite(price)?money.format(price):'—'}</b></div>`:''}
      </div></a></article>`;
  }
  async function fillChases(p,section){
    try{
      await catalog.loadScript('data/by-pokemon/chase-cards.js');
      if(!section.isConnected)return;
      const cards=window.POKEMON_CHASE_CARDS?.[p.id]||[];
      section.innerHTML=cards.length?cards.map(card=>cardTile({...card,localId:card.number,
        set:{name:window.POKEMON_CARD_DEX.sets[card.set]?.[0]||card.set}},{
        edition:'en',price:card.cents/100,finish:card.finish,stamp:date.format(new Date(card.day)),
        art:[...new Set([card.image?`https://assets.tcgdex.net/en/${card.image}/low.webp`:'',card.thumb].filter(Boolean))]
      })).join(''):'<p class="species-muted">No archived English raw prices for this Pokémon yet.</p>';
    }catch{
      if(section.isConnected)section.innerHTML='<p class="species-muted">Chase cards are temporarily unavailable.</p>';
    }
  }
  function bindGallery(p,details,state){
    const grid=details.querySelector('.card-grid');
    const tools=details.querySelector('.species-card-tools');
    const status=details.querySelector('[role="status"]');
    const [search,set,sort]=tools.querySelectorAll('input,select');
    const isEnglish=L.edition==='en', compareNumber=(a,b)=>String(a.localId).localeCompare(String(b.localId),L.language,{numeric:true});
    let initializing=false;
    sort.replaceChildren(...[
      ...(isEnglish?[['price-desc','Price: high to low'],['price-asc','Price: low to high']]:[]),
      ['newest','Newest expansions'],['number','Card number'],['name','Name A–Z']
    ].map(([value,text])=>new Option(text,value)));
    search.value=state.query||'';
    function draw() {
      const term=normalize(search.value);
      state.query=search.value;state.set=set.value;state.sort=sort.value;
      const rarity=window.CARD_RARITY;
      const byRarity=rarity?.isSort(sort.value)?rarity.comparator(sort.value,row=>row.card,()=>L.edition):null;
      const found=state.rows.filter(({card})=>(!set.value||card.set?.id===set.value)&&
        (!term||normalize(`${card.name} ${card.localId} ${card.set?.name||''}`).includes(term)));
      found.sort((a,b)=>{
        if(byRarity)return byRarity(a,b)||compareNumber(a.card,b.card);
        if(sort.value==='name')return letters.compare(a.card.name,b.card.name)||compareNumber(a.card,b.card);
        if(sort.value==='number')return compareNumber(a.card,b.card);
        if(sort.value.startsWith('price')){
          const missing=Number.isFinite(b.price)-Number.isFinite(a.price);
          if(missing)return missing;
          if(Number.isFinite(a.price)&&a.price!==b.price)return sort.value==='price-desc'?b.price-a.price:a.price-b.price;
        }
        return (b.card.set?.date||'').localeCompare(a.card.set?.date||'')||compareNumber(a.card,b.card);
      });
      status.textContent=`${digits.format(found.length)} of ${digits.format(state.rows.length)} cards · ${L.editions[L.edition].name} edition${isEnglish?' · Archived raw prices':''}`;
      grid.innerHTML=found.length?found.map(({card,...quote})=>cardTile(card,quote)).join(''):'<p class="species-muted">No cards match these filters.</p>';
    }
    async function load(){
      if(!details.open||!tools.hidden||initializing)return;
      initializing=true;
      status.textContent='Loading cards…';
      grid.setAttribute('aria-busy','true');
      try{
        state.loading ||= Promise.all([
          catalog.cards(p),
          catalog.loadScript('card-artwork-data.js'),catalog.loadScript('card-artwork.js'),
          ...(isEnglish?['data/card-pull-studies.js','data/card-rarity-en.js','card-rarity.js',
            'data/market-fallback-data.js','card-market.js'].map(catalog.loadScript):[])
        ]).then(([cards])=>cards.map(card=>{
          const quote=isEnglish?window.CARD_MARKET.priceInfo(card):null;
          return {card,edition:L.edition,price:quote?.tcg.marketPrice,finish:quote?.finish.toLowerCase().replace(/[^a-z0-9]/g,''),
            stamp:quote?.archived?.day,art:window.CARD_ARTWORK.candidates(card,L.edition,'low')};
        })).catch(error=>{state.loading=null;throw error;});
        state.rows=await state.loading;
        if(!details.isConnected)return;
        const expansions=new Map(state.rows.map(({card})=>[card.set?.id,card.set?.name]).filter(([id])=>id));
        set.replaceChildren(new Option('All expansions',''),...[...expansions].sort((a,b)=>letters.compare(a[1],b[1])).map(([id,name])=>new Option(name,id)));
        if(isEnglish)window.CARD_RARITY.addOptions(sort,L.t);
        set.value=expansions.has(state.set)?state.set:'';
        if([...sort.options].some(option=>option.value===state.sort))sort.value=state.sort;
        tools.hidden=false;draw();
      }catch{
        if(details.isConnected)status.textContent='Could not load cards. Close and reopen the gallery to retry.';
      }finally{
        initializing=false;
        grid.removeAttribute('aria-busy');
      }
    }
    tools.addEventListener('input',draw);
    details.addEventListener('toggle',()=>{if(!details.isConnected)return;state.open=details.open;load();});
    load();
  }
  function references(p){
    const name=p.names.en.replaceAll('’',"'").replace(/\s+(?=[♀♂])/g,'');
    const tcgQuery=new URLSearchParams({productLineName:'pokemon',q:name,view:'grid'});
    const entries=[
      ['tcgplayer.svg','TCGplayer','Shop cards','https://www.tcgplayer.com/search/pokemon/product?'+tcgQuery],
      ['bulbapedia.jpg','Bulbapedia','Lore, game appearances, and trivia',window.POKEDEX_LORE.speciesPage(p)],
      ['pokemon.ico','Pokémon.com','Official Pokédex','https://www.pokemon.com/us/pokedex/'+String(p.id).padStart(4,'0')]
    ];
    return `<section class="species-section" aria-labelledby="speciesReferences">
      <h2 id="speciesReferences">Explore elsewhere</h2>
      <div class="species-reference-links">${entries.map(([logo,name,description,href])=>`<a href="${esc(href)}" target="_blank" rel="noopener">
        <img src="assets/reference-logos/${logo}" alt="" width="128" height="38" loading="lazy">
        <span><b>${name}</b><small>${description}</small></span><span aria-hidden="true">↗</span>
      </a>`).join('')}</div>
    </section>`;
  }
  function renderProfile(){
    const p=active,data=profiles[p.id],form=activeForm;
    const genus=data.genus[languageIds[L.language]]||data.genus[9]||'';
    const marker=p.legendary?'Legendary':p.mythical?'Mythical':data.baby?'Baby Pokémon':'';
    const formName=f=>f.base?'Default form':title(f.name.replace(new RegExp('^'+p.slug+'-'),''));
    const hasEvolutions=families.get(p.family).length>1;
    window.WHODATPOKE_SEO?.applyLanguageMetadata(L.language,{name:label(p),image:artwork(defaultForm(p).id)});
    record.style.setProperty('--species',colors[form.types[0]]||colors[1]);
    record.innerHTML=`
      <div class="species-toolbar"><a class="dex-back" href="${esc(url())}" data-species="">← All Pokémon</a>
        <nav aria-label="Adjacent Pokédex entries">${[[p.id-1,'←'],[p.id+1,'→']].map(([id,arrow])=>byId.has(id)?`<a href="${esc(url(id))}" data-species="${id}">${arrow} ${esc(label(byId.get(id)))}</a>`:'').join('')}</nav>
      </div>
      <header class="species-heading">
        <p class="eyebrow">${dexNumber(p.id)} · ${esc(debutRegion(p))} · Generation ${generations[p.generation-1]}</p>
        <h1 id="speciesName" tabindex="-1">${esc(label(p))}</h1>
        <div class="species-meta">${genus?`<span>${esc(genus)}</span>`:''}${marker?`<span>${marker}</span>`:''}<div class="dex-tile-types">${badges(form.types)}</div></div>
      </header>
      <div class="species-showcase${hasEvolutions?' has-evolutions':''}">
        <aside class="species-visual">
          <figure class="species-art">
            <span class="species-art-number" aria-hidden="true">${dexNumber(p.id)}</span>
            <img id="speciesArt" src="${artwork(form.id,shiny)}" alt="${esc(label(p)+(shiny?' · Shiny':''))}" width="475" height="475" fetchpriority="high">
            <span id="speciesArtEmpty" hidden>Artwork unavailable for this form</span>
          </figure>
          <div class="species-form-tools">${data.forms.length>1?`<label>Form<select id="speciesForm">${data.forms.map(f=>`<option value="${f.id}"${f.id===form.id?' selected':''}>${esc(formName(f))}</option>`).join('')}</select></label>`:''}
            <button type="button" class="dex-clear" id="speciesShiny" aria-pressed="${shiny}">Shiny artwork</button>
          </div>
        </aside>
        ${hasEvolutions?`<section class="species-panel evolution-panel" aria-labelledby="speciesEvolution"><h2 id="speciesEvolution">Evolution family</h2>
          ${familyTree(p)}<p class="species-muted evolution-note">Requirements can vary by game or form.</p></section>`:''}
        <section class="species-panel species-stat-panel"><div class="species-panel-heading"><h2>Base stats</h2><span>${statTotal(form)} total</span></div>${stats(form)}</section>
      </div>
      <div class="species-lore" id="speciesLore"><p class="species-muted" role="status">Loading the Pokédex guide…</p></div>
      <div class="species-data">
          <div class="species-stack">
          <section class="species-panel"><h2>Names around the world</h2><dl class="species-data-grid">${Object.entries(p.names).filter(([key])=>key!=='ja-roma').map(([key,name])=>`<div><dt>${esc(L.languages[key]?.[0]||key)}</dt><dd lang="${esc(key)}">${esc(name)}</dd></div>`).join('')}</dl></section>
          <section class="species-panel"><h2>Abilities</h2><ul class="species-abilities">${form.abilities.map(([ability,hidden])=>`<li><b>${esc(title(ability))}</b>${hidden?'<span>Hidden ability</span>':''}</li>`).join('')||'<li>No abilities recorded for this form.</li>'}</ul></section>
          </div>
          <div class="species-stack">
          <section class="species-panel"><h2>Species data</h2><dl class="species-data-grid">${attributes(data,form)}</dl></section>
          <section class="species-panel"><h2>Defensive type matchups</h2>${matchups(form)}<p class="species-muted">Current type chart. Abilities and battle effects can change these matchups.</p></section>
          </div>
      </div>
      <section class="species-section species-card-section" aria-labelledby="speciesChases">
        <div class="species-section-heading"><div><h2 id="speciesChases">Top chase cards</h2><p class="species-muted">Archived English raw market prices · TCGplayer via TCGCSV</p></div></div>
        <div class="card-grid species-chase-grid" id="speciesChaseGrid"><p class="species-muted">Checking the card archive…</p></div>
        <details class="species-library" id="speciesLibrary"${gallery.open?' open':''}>
          <summary><span class="library-open-label">See all ${esc(label(p))} cards</span><span class="library-close-label">Hide full card list</span></summary>
          <div class="species-card-tools" hidden>
            <label class="searchbox"><span aria-hidden="true">⌕</span><input type="search" aria-label="Find a card" placeholder="Find a card, set, or number…"></label>
            <select aria-label="Filter by expansion"></select>
            <select aria-label="Sort cards"></select>
          </div>
          <p class="dex-count" role="status"></p>
          <div class="card-grid species-library-grid"></div>
        </details>
      </section>
      ${references(p)}
      <p class="species-muted"><a href="https://pokeapi.co/api/v2/pokemon-species/${p.id}/">Species data source ↗</a> · <a href="https://pokeapi.co/api/v2/pokemon/${form.id}/">Form data source ↗</a></p>`;
    window.POKEDEX_LORE.fill(p,$('speciesLore'));
    fillChases(p,$('speciesChaseGrid'));
    bindGallery(p,$('speciesLibrary'),gallery);
    const img=$('speciesArt');
    const recover=()=>{
      if(!img.dataset.fallback){
        img.dataset.fallback='true';
        img.src=artRoot+(shiny?'shiny/':'')+form.id+'.png';
      }else{img.hidden=true;$('speciesArtEmpty').hidden=false;}
    };
    img.addEventListener('error',recover);
    if(img.complete&&!img.naturalWidth)recover();
    $('speciesForm')?.addEventListener('change',e=>{
      activeForm=data.forms.find(f=>f.id===Number(e.target.value));renderProfile();$('speciesForm').focus({preventScroll:true});
    });
    $('speciesShiny').addEventListener('click',()=>{
      shiny=!shiny;renderProfile();$('speciesShiny').focus({preventScroll:true});
    });
  }
  function route(focus=false){
    const id=Number(new URL(location.href).searchParams.get('pokemon'));
    const p=byId.get(id);
    if(p){
      directory.hidden=true;record.hidden=false;active=p;activeForm=defaultForm(p);shiny=false;gallery={};renderProfile();
      if(focus){window.scrollTo(0,0);$('speciesName').focus({preventScroll:true});}
    }else{
      record.hidden=true;directory.hidden=false;window.WHODATPOKE_SEO?.applyLanguageMetadata(L.language);
      if(focus){search.focus({preventScroll:true});window.scrollTo(0,directoryScroll);}
      if(!matches.length)filter();
    }
  }
  for(const [id,type] of [[0,'All types'],...Object.keys(types).map(id=>[id,typeLabel(id)])]){
    const button=document.createElement('button');button.type='button';button.className='dex-type';button.dataset.type=id;
    button.textContent=type;button.style.setProperty('--type',colors[id]||'#c2a9ed');
    $('nationalTypes').append(button);
  }
  $('nationalTypes').onclick=e=>{const button=e.target.closest('[data-type]');if(button){pickedType=+button.dataset.type;filter();}};
  generations.forEach((gen,i)=>controls[0].add(new Option('Generation '+gen,i+1)));
  [...new Set(species.map(debutRegion).filter(Boolean))].forEach(region=>controls[1].add(new Option(region,region)));
  controls.forEach(el=>el.addEventListener('change',filter));search.addEventListener('input',filter);
  $('nationalClear').onclick=()=>{search.value='';controls.forEach(el=>{el.selectedIndex=0;});pickedType=0;filter();};
  const random=$('randomSpecies');
  record.addEventListener('error',event=>{
    const img=event.target;
    if(!img.hasAttribute?.('data-species-card-fallback'))return;
    const fallback=img.dataset.speciesCardFallback;
    if(fallback){img.dataset.speciesCardFallback='';img.src=fallback;}
    else img.hidden=true;
  },true);
  function randomize(){const pool=matches.length?matches:species;const p=pool[Math.floor(Math.random()*pool.length)];random.href=url(p.id);random.dataset.species=p.id;}
  randomize();random.addEventListener('pointerenter',randomize);random.addEventListener('focus',randomize);
  document.querySelector('main').addEventListener('click',e=>{
    const a=e.target.closest('a[data-species]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();if(!directory.hidden)directoryScroll=window.scrollY;history.pushState({},'',a.href);route(true);
  });
  window.addEventListener('popstate',()=>route(true));route();
})();
