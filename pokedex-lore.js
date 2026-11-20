'use strict';
(() => {
  const catalog=window.SPECIES_CARD_CATALOG;
  const locale=window.COLLECTOR_LOCALE;
  const types=window.POKEMON_CARD_DEX.types;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link=(href,text)=>`<a class="lore-link" href="${esc(href)}" target="_blank" rel="noopener">${esc(text)} <span aria-hidden="true">↗</span></a>`;
  const speciesPage=p=>{
    const name=p.names.en.replaceAll('’',"'").replace(/\s+(?=[♀♂])/g,'').replaceAll(' ','_');
    return 'https://bulbapedia.bulbagarden.net/wiki/'+encodeURIComponent(name+'_(Pokémon)');
  };
  const entriesPage=p=>speciesPage(p)+'#Pok%C3%A9dex_entries';
  const versionSelect=(label,ids,names)=>`<label class="lore-picker">${label}<select>${ids.map(id=>`<option value="${id}">${esc(names[id])}</option>`).join('')}</select></label>`;
  const formatGame=name=>name.replace(/Firered/g,'FireRed').replace(/Leafgreen/g,'LeafGreen').replace(/Heartgold/g,'HeartGold')
    .replace(/Soulsilver/g,'SoulSilver').replace(/Lets Go (Pikachu|Eevee)/g,"Let's Go, $1!")
    .replace(/Legends (Arceus|Za)/g,(_,name)=>'Legends: '+(name==='Za'?'Z-A':name)).replace(/\bOf\b/g,'of');
  const versionTitles={
    35:'Sword · The Isle of Armor',36:'Sword · The Crown Tundra',42:'Scarlet · The Teal Mask',
    43:'Scarlet · The Indigo Disk',44:'Red (Japan)',45:'Green (Japan)',46:'Blue (Japan)',
    50:'Shield · The Isle of Armor',51:'Shield · The Crown Tundra',52:'Violet · The Teal Mask',53:'Violet · The Indigo Disk'
  };
  const groupTitles={
    1:'Red / Blue',3:'Gold / Silver',5:'Ruby / Sapphire',7:'FireRed / LeafGreen',8:'Diamond / Pearl',
    10:'HeartGold / SoulSilver',11:'Black / White',14:'Black 2 / White 2',15:'X / Y',16:'Omega Ruby / Alpha Sapphire',
    17:'Sun / Moon',18:'Ultra Sun / Ultra Moon',19:"Let's Go, Pikachu! / Let's Go, Eevee!",20:'Sword / Shield',
    23:'Brilliant Diamond / Shining Pearl',25:'Scarlet / Violet',28:'Red / Green (Japan)',29:'Blue (Japan)'
  };
  const methodTitles={1:'Walking',21:'Poké Flute',33:'SOS battle',36:'In-game trade',37:'SOS from bubbling spot',53:'Poké Spot'};
  const versionOrder=id=>id>=44&&id<=46?(id-44)/10:Number(id);
  const groupOrder=id=>({28:0,29:0.5})[id]??Number(id);
  const itemList=(items,fallback='')=>items?.length?`<div class="lore-cards">${items.map(([label,description,href,anchor])=>
    `<article><h3>${esc(label)}</h3><p>${esc(description)}</p>${href?link(href,anchor||'Reference'):''}</article>`).join('')}</div>`:fallback;
  function cardStory({title,text,set,cards}){
    return `<section class="species-panel lore-section lore-card-story" aria-labelledby="dexCardStory">
      <div class="lore-heading"><h2 id="dexCardStory">${esc(title)}</h2></div>
      <p class="lore-note">${esc(text)}</p>
      <ol>${cards.map(([number,name])=>{
        const cardId=set+'-'+number;
        const url=new URL(locale.url('card.html?id='+encodeURIComponent(cardId)));
        url.searchParams.set('edition','en');
        return `<li><a href="${esc(url)}">
          <img src="https://assets.tcgdex.net/en/sv/${esc(set)}/${esc(number)}/low.webp" alt="" width="245" height="342" loading="lazy">
          <b>${esc(name)}</b><span>#${esc(number)}</span>
        </a></li>`;
      }).join('')}</ol>
    </section>`;
  }
  function showTable(section,headings,rows,caption){
    section.querySelector('.lore-results').innerHTML=`<div class="lore-table-wrap"><table class="lore-table">
      <caption>${esc(caption)}</caption><thead><tr>${headings.map(heading=>`<th scope="col">${heading}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${esc(name)}</th>${cells.map(value=>`<td>${esc(value)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  }
  function bindEncounters(root,data,reference){
    const section=root.querySelector('#dexEncounters');
    const picker=section?.querySelector('select');
    if(!picker)return;
    const draw=()=>{
      const rows=data.locations[picker.value].map(([area,method,min,max,conditions])=>[
        reference.areaDisplay[area],methodTitles[method]||reference.methodNames[method],min===max?String(min):min+'–'+max,
        conditions.map(flag=>reference.conditionLabels[flag]).join(', ')||'—'
      ]).sort((a,b)=>a[0].localeCompare(b[0]));
      showTable(section,['Location','Method','Lv.','Conditions'],rows,picker.selectedOptions[0].text);
    };
    picker.addEventListener('change',draw);
    draw();
  }
  function bindMoves(root,data,reference){
    const section=root.querySelector('#dexMoves');
    const picker=section?.querySelector('select');
    if(!picker)return;
    const draw=()=>{
      const rows=data.moves[picker.value].slice().sort((a,b)=>a[1]-b[1]).flatMap(([id,level])=>{
        const move=reference.moveInfo[id];
        return move?[[move[0],level||'On evolution',types[move[1]]?.labels.en||'—',move[2]??'—',move[3]==null?'—':move[3]+'%']]:[];
      });
      showTable(section,['Move','Lv.','Type','Power','Accuracy'],rows,picker.selectedOptions[0].text);
    };
    picker.addEventListener('change',draw);
    section.addEventListener('toggle',()=>{if(section.open&&!section.querySelector('table'))draw();});
  }
  async function fill(p,root){
    const shard=Math.floor((p.id-1)/128);
    const directory='data/by-pokemon/lore/';
    try{
      await Promise.all([
        catalog.loadScript(directory+'reference.js'),
        catalog.loadScript(directory+'species-'+shard+'.js'),
        catalog.loadScript(directory+'spotlights.js')
      ]);
      if(!root.isConnected)return;
      const ref=window.DEX_LORE_REFERENCE;
      const data=window.DEX_LORE[shard][p.id];
      const feature=window.DEX_SPOTLIGHTS[p.id]||{};
      const name=p.names[locale.language]||p.names.en;
      const versions=Object.fromEntries(Object.entries(ref.versionNames).map(([id,name])=>[id,versionTitles[id]||formatGame(name)]));
      const groups=Object.fromEntries(Object.entries(ref.groupNames).map(([id,name])=>[id,groupTitles[id]||formatGame(name)]));
      const games=Object.keys(data.locations).sort((a,b)=>versionOrder(b)-versionOrder(a));
      const moveGames=Object.keys(data.moves).sort((a,b)=>groupOrder(b)-groupOrder(a));
      root.innerHTML=`
        ${feature.intro?`<header class="lore-intro"><h2>${esc(feature.intro[0])}</h2><p>${esc(feature.intro[1])}</p></header>`:''}
        <section class="species-panel lore-section" aria-labelledby="dexEntries">
          <div class="lore-heading"><h2 id="dexEntries">Pokédex entries</h2>${link(entriesPage(p),'Read original entries')}</div>
          ${itemList(feature.dex)}
          <details class="lore-disclosure"${feature.dex?.length?'':' open'}>
            <summary>${data.entries.length} indexed game versions</summary>
            <ul class="lore-versions">${data.entries.slice().sort((a,b)=>versionOrder(a)-versionOrder(b)).map(id=>`<li>${esc(versions[id])}</li>`).join('')}</ul>
            <p class="species-muted">Versions with English entries indexed by PokéAPI. The original entries link includes additional games where available.</p>
          </details>
        </section>
        <section class="species-panel lore-section" aria-labelledby="dexAcquisition">
          <div class="lore-heading"><h2 id="dexAcquisition">How to get ${esc(name)}</h2>${link(speciesPage(p)+'#Game_locations','Full game locations')}</div>
          ${itemList(feature.games)}
          ${games.length?`<details class="lore-disclosure" id="dexEncounters"${feature.games?.length?'':' open'}>
            <summary>Encounter records · ${games.length} game versions</summary>
            ${versionSelect('Game version',games,versions)}<div class="lore-results" aria-live="polite"></div>
            <p class="species-muted">Location records can include gifts, trades and raids. Level ranges combine records for the same method and conditions.</p>
          </details>`:feature.games?.length?'':'<p class="lore-note">This dataset has no location records for this species. Check the full game locations for evolution, gift, event, or transfer routes.</p>'}
        </section>
        <section class="species-panel lore-section" aria-labelledby="dexAppearances">
          <div class="lore-heading"><h2 id="dexAppearances">Anime and other appearances</h2>${link(speciesPage(p)+'#In_animation','Animation reference')}</div>
          ${itemList(feature.media,'<p class="lore-note">Look up documented appearances by series, character, and episode in the animation reference.</p>')}
        </section>
        ${feature.stories?.length?`<section class="species-panel lore-section" aria-labelledby="dexStories">
          <div class="lore-heading"><h2 id="dexStories">Details worth a closer look</h2></div>${itemList(feature.stories)}
        </section>`:''}
        ${feature.cardStory?cardStory(feature.cardStory):''}
        ${moveGames.length?`<details class="species-panel lore-section lore-disclosure lore-moves" id="dexMoves">
          <summary>Level-up moves</summary>
          <p class="species-muted">Default form. Move power, type and accuracy use the current data and can differ in older games.</p>
          ${versionSelect('Game',moveGames,groups)}<div class="lore-results" aria-live="polite"></div>
        </details>`:''}
        <p class="species-muted lore-credit">${link('https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv','PokéAPI game data')}</p>`;
      bindEncounters(root,data,ref);
      bindMoves(root,data,ref);
    }catch{
      if(root.isConnected)root.innerHTML=`<p class="lore-note">The Pokédex guide is unavailable. ${link(speciesPage(p),'Open species reference')}</p>`;
    }
  }
  window.POKEDEX_LORE={fill,speciesPage};
})();
