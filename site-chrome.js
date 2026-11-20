'use strict';
(() => {
  const L=window.COLLECTOR_LOCALE;if(!L)return;
  const header=document.querySelector('.topbar,.site-header');if(!header)return;
  header.classList.add('floating-chrome');
  const brand=header.querySelector('.wordmark,.brand');if(brand){brand.classList.add('new-wordmark');brand.innerHTML='<img src="assets/navigation/logo.webp" alt="WhoDatPoke?" width="270" height="80">';}
  let nav=header.querySelector('nav');if(!nav){nav=document.createElement('nav');nav.setAttribute('aria-label','Main navigation');header.insertBefore(nav,header.querySelector('.header-actions'));}
  const P=window.WHODATPOKE_PAGES;
  const pathname=location.protocol==='file:'?'/'+location.pathname.split('/').pop():location.pathname;
  const template=P?.pages[P.pathFor(pathname)]?.[0]||pathname.split('/').pop().replace(/\.html$/,'')||'index';
  const activePage=(template==='card-quiz'?'game':template)+'.html';
  const links=[['explorer','Card explorer','index.html'],['sets','All sets','sets.html'],['pokemon','Cards by Pokémon','pokemon-cards.html'],['dex','Pokédex','pokedex.html'],['artists','Cards by Artist','artists.html'],['analytics','Advanced Card Analytics','card-analytics.html'],['learn','Learn Pokémon','game.html'],['collection','My collection','collection.html'],['atlas','Store Globe','store-globe.html']];
  nav.innerHTML=links.map(([id,label,href])=>`<a class="sky-tab" href="${L.url(href)}" data-tab="${id}" aria-label="${L.t(label)}">${['pokemon','artists','analytics','atlas','dex'].includes(id)?'':`<img src="assets/navigation/${id}.webp" alt="" width="180" height="45">`}<span>${L.t(label)}</span></a>`).join('');
  function markCurrent(){
    const params=new URLSearchParams(location.search);
    const current=activePage==='index.html'&&params.get('view')==='cards'&&params.get('artist')?'artists.html':activePage;
    links.forEach(([id,,href])=>{
      const tab=nav.querySelector(`[data-tab="${id}"]`);
      tab.classList.toggle('active',current===href);
      if(current===href)tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    });
  }
  markCurrent();
  window.addEventListener('explorerviewchange',markCurrent);
  if(L.language!=='en')nav.classList.add('localized-tabs');
  header.querySelectorAll('.collection-shortcut').forEach(el=>el.remove());
  const badge=document.createElement('b');badge.className='nav-collection-count';badge.id='collectionCount';nav.querySelector('[data-tab="collection"]').append(badge);
  const updateCount=()=>{try{badge.textContent=new Set(JSON.parse(localStorage.getItem('whodatpoke-cards-v1')||'{}').owned||[]).size;}catch{badge.textContent='0';}};updateCount();window.addEventListener('storage',updateCount);window.addEventListener('collectionupdated',updateCount);
  document.querySelector('.product-nav')?.setAttribute('hidden','');
  const tools=document.createElement('div');tools.className='chrome-locales';
  const gamePicker=document.getElementById('languageSelect');
  if(!gamePicker){
    const label=document.createElement('label');label.className='chrome-language';label.innerHTML=`<span aria-hidden="true">◎</span><select id="siteLanguage" aria-label="Interface language">${Object.entries(L.languages).map(([id,[name]])=>`<option value="${id}" ${L.language===id?'selected':''}>${name}</option>`).join('')}</select>`;tools.append(label);
    label.querySelector('select').onchange=e=>{localStorage.setItem('whodatpoke-language',e.target.value);location.assign(L.url(location.href,e.target.value));};
  }
  const isCollector=!!document.querySelector('.workspace,.sets-page,.card-page-main,.quiz-main,.collection-main,.pokemon-cards-main:not(.national-dex),.artists-main');
  if(isCollector){const label=document.createElement('label');label.className='chrome-edition';label.innerHTML=`<span>Card edition</span><select id="catalogEdition" aria-label="Card print language">${Object.entries(L.editions).map(([id,config])=>`<option value="${id}" ${L.edition===id?'selected':''}>${config.name}</option>`).join('')}</select>`;tools.append(label);
    label.querySelector('select').onchange=e=>{localStorage.setItem('whodatpoke-card-edition',e.target.value);const url=new URL(template==='card'?'index.html':location.href,location.href);url.searchParams.delete('set');url.searchParams.delete('id');location.assign(L.url(url,L.language,e.target.value));};
  }
  const pair=document.createElement('div');pair.className='chrome-card-pair';pair.setAttribute('aria-hidden','true');pair.innerHTML='<img src="https://assets.tcgdex.net/en/base/base1/4/low.webp" alt="" width="41" height="58"><img src="https://assets.tcgdex.net/en/base/base1/2/low.webp" alt="" width="41" height="58">';header.append(pair);
  if(tools.children.length)header.append(tools);
  if(isCollector){const notice=document.createElement('p');notice.className='edition-notice';notice.id='editionNotice';notice.innerHTML=`<b>${L.editions[L.edition].name}</b> <span>card edition</span>`;if(L.edition!=='en')notice.append(document.createTextNode(' · '+L.t('Language-specific prices are not verified yet; quotes remain blank.')));header.after(notice);L.ready.then(()=>{if(document.documentElement.dataset.catalogError)notice.textContent='This catalog is temporarily unavailable. Try another card edition or refresh.';L.translate(notice);});}
  // Persist edition and interface choices on local navigation, including dynamic card links.
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||a.getAttribute('href').startsWith('#')||a.hasAttribute('hreflang'))return;
    const target=new URL(a.href,location.href);
    if(target.origin!==location.origin||(target.protocol==='file:'&&!target.pathname.endsWith('.html')))return;
    const language=gamePicker?.value||L.language;
    a.href=L.url(target,language,a.dataset.cardEdition||target.searchParams.get('edition')||L.edition);
  },true);
})();
