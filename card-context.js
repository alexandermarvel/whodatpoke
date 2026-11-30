'use strict';
(() => {
  const baseSource='https://bulbapedia.bulbagarden.net/wiki/Base_Set_(TCG)';
  const factoids={
    'base1-2':{text:'This original Base Set design returned as a stamped holofoil in the Celebrations Classic Collection for Pokémon’s 25th anniversary.',source:baseSource},
    'base1-4':{text:'This Base Set design was revisited in Celebrations’ Classic Collection and as a metal card in the Celebrations Ultra-Premium Collection.',source:baseSource},
    'base1-15':{text:'The original Base Set Venusaur design was reprinted with a 25th-anniversary stamp in Celebrations’ Classic Collection.',source:baseSource},
    'base1-1':{text:'Damage Swap moves damage counters between your Pokémon without knocking them out.',source:'https://api.tcgdex.net/v2/en/cards/base1-1'},
    'base1-8':{text:'The familiar 1st Edition Machamp was distributed in the 2-Player Starter Set; the stamp alone does not make it a first-print booster pull.',source:'https://bulbapedia.bulbagarden.net/wiki/Machamp_(Base_Set_8)'},
    'base1-58':{text:'Base Set Pikachu has red-cheek and yellow-cheek printings, alongside several promotional stamped versions.',source:baseSource}
  };
  function renderPullRate(context) {
    if(!context)return '';
    const {rate,origin}=context;
    if(!rate)return origin.kind==='booster'?'<p class="pull-rate-unavailable">Pull rate · No reliable pack estimate for this printing</p>':'';
    const {esc}=window.CARD_VIEW, {language}=window.COLLECTOR_LOCALE;
    const number=new Intl.NumberFormat(language);
    const rounded=new Intl.NumberFormat(language,{maximumSignificantDigits:2});
    const percent=new Intl.NumberFormat(language,{style:'percent',maximumSignificantDigits:2});
    const format=chance=>`≈ 1 in ${rounded.format(1/chance)} packs · ${percent.format(chance)}`;
    const modeled=rate.count>1;
    const primary=rate.count ? rate.chance/rate.count : rate.chance;
    const sample=rate.sample==='prerelease'
      ? `${number.format(Math.round(rate.chance*rate.packs))} pulls in ${number.format(rate.packs)} prerelease packs`
      : `${number.format(rate.packs)}${rate.sample==='counted'?'':'+'} packs${rate.pooled?' across both sets':''}`;
    return `<div class="pull-rate">
      <span class="pull-rate-label">${rate.count?'Estimated pull rate for this card':`Estimated pull rate · any ${esc(rate.tier)}`}</span>
      <b>${format(primary)}</b>
      ${rate.product?`<span>${esc(rate.product)}</span>`:''}
      ${modeled?`<span>Any ${esc(rate.tier)} · ${format(rate.chance)} · assumes an even split among ${number.format(rate.count)} cards</span>`:''}
      <a href="${esc(rate.source)}" target="_blank" rel="noopener">${esc(sample)} · ${rate.sample==='prerelease'?'Early community sample':'Pack-opening study'} ↗</a>
    </div>`;
  }

  function acquisition(card, variant) {
    const data = window.CARD_ACQUISITION_DATA;
    if (!data || window.COLLECTOR_LOCALE.edition !== data.edition) return null;
    if (window.CARD_ARTWORK_DATA?.notes?.en?.[card.id]?.status === 'edition-exception') return null;
    const set = card.set?.id;
    const selected = card.variants_detailed?.[variant] || {};
    if (Object.hasOwn(data.digital,set)) {
      return {kind:'digital',title:card.set.name,date:data.digital[set],text:`Available in the ${card.set.name} expansion in Pokémon TCG Pocket.`,source:`https://api.tcgdex.net/v2/en/sets/${encodeURIComponent(set)}`};
    }
    const route = data.cards[card.id] || data.sets[set];
    if (!route) return null;
    const stamps = (selected.stamp || []).map(value => value.toLowerCase());
    const first = stamps.includes('1st-edition') || selected.subtype === '1st-edition';
    const shadowless = selected.subtype === 'shadowless' && !first;
    const revised = selected.subtype === '1999-2000-copyright';
    let photo = route.photo;
    let info = route;

    if (route.kind === 'booster' || route.kind === 'prize') {
      const intrinsic = /^cel25/.test(set) ? '25th-celebration' : /^30th/.test(set) ? '30th-celebration' : '';
      const anniversaryStamp = stamp => stamp === intrinsic || (/^30th/.test(set) && stamp === '30th-anniversary');
      if ((selected.size && selected.size !== 'standard') || stamps.some(stamp => stamp !== '1st-edition' && !anniversaryStamp(stamp)) ||
          /prerelease|staff|deck|league|worlds|promo/i.test(selected.subtype || '') || /cracked.ice/i.test(selected.foil || '')) return null;
      if (first && route.first) photo = route.first;
      if (shadowless && route.shadowless) photo = route.shadowless;
      if (revised) info = {...route,printing:'1999–2000 copyright printing'};
    }
    if (set === 'mfb') {
      const deck = Object.keys(route.deckPhotos).find(deck => stamps.includes(deck)) ||
        ['bulbasaur','charmander','pikachu','squirtle'][Math.floor((Number(card.localId)-1)/8)];
      if (deck) {
        photo = route.deckPhotos[deck];
        info = {...route,text:`Included in the ${deck[0].toUpperCase()+deck.slice(1)} mini deck in Pokémon TCG: My First Battle.`};
      }
    }
    if (card.id === 'base1-8' && revised && route.revisedPhoto) {
      photo = route.revisedPhoto;
      info = {...route,printing:'1999–2000 copyright printing'};
    }
    return {...info,artwork:data.photos[photo]};
  }

  function renderAcquisition(info) {
    const esc = window.CARD_VIEW.esc, L = window.COLLECTOR_LOCALE;
    const badge = {booster:'Booster pack',prize:'Prize pack',deck:'Prebuilt deck',collection:'Fixed collection',promotion:'Retail promotion',digital:'Digital expansion',unknown:'Research pending'}[info.kind];
    const renderRoute=info=>{
      const image=info.artwork;
      const format = /^\d{4}-\d{2}-\d{2}$/.test(info.date||'')?{dateStyle:'long'}:
        (/^\d{4}-\d{2}$/.test(info.date||'')?{year:'numeric',month:'long'}:null);
      const date = format ? new Intl.DateTimeFormat(L.language,{...format,timeZone:'UTC'}).format(new Date(info.date)) : info.date;
      const caption = info.photoCaption || (info.kind==='booster'||info.kind==='prize'?'Original wrapper':'Original product');
      const product = image?.image ? `<a class="provenance-product" href="${esc(image.photoSource||image.source)}" target="_blank" rel="noopener"><img src="${esc(image.image)}" alt="${esc(image.name)} packaging" loading="lazy" width="320" height="350"><span>${esc(L.t(caption))} ↗</span></a>` : '';
      return `<article class="provenance-route${product?'':' without-photo'}">
        ${product}<div class="provenance-copy">
          <h4 data-no-translate>${esc(info.title)}</h4>
          <p class="origin-copy">${esc(L.t(info.text))}</p>
          ${date ? `<dl><div><dt>${esc(L.t('Original release'))}</dt><dd><time datetime="${esc(info.date)}">${esc(date)}</time></dd></div></dl>` : ''}
          ${info.printing ? `<p class="acquisition-printing">${esc(info.printing)}</p>` : ''}
          ${info.source?`<a class="provenance-source" href="${esc(info.source)}" target="_blank" rel="noopener">${esc(L.t(info.confidence==='catalogued'?'Edition reference':'Distribution source'))} ↗</a>`:''}
        </div>
      </article>`;
    };
    return `<section class="promo-provenance card-acquisition${info.kind==='unknown'?' is-unverified':''}" data-card-acquisition="${esc(info.kind)}">
      <div class="provenance-heading"><span class="eyebrow">${esc(L.t('WHERE IT COMES FROM'))}</span><span class="provenance-badge">${esc(L.t(badge))}</span></div>
      ${renderRoute(info)}${(info.alternatives||[]).map(renderRoute).join('')}
    </section>`;
  }

  function editionAcquisition(card,variant) {
    const L=window.COLLECTOR_LOCALE,edition=L.edition,set=card.set?.id,data=window.CARD_EDITION_RELEASES?.[edition];
    if(card.editionScan?.edition&&card.editionScan.edition!==edition)return null;
    const selected=card.variants_detailed?.[variant];
    const stamps=(selected?.stamp||[]).map(s=>s.toLowerCase());
    const size=selected?.size||'standard';
    const exact=data?.cards?.[card.id]?.filter(route=>(route.stamps||['']).includes(stamps.slice().sort().join('|'))&&
      (route.sizes||['standard']).includes(size)&&(!route.foil||String(selected?.foil||'').toLowerCase().includes(route.foil)));
    if(exact?.length){
      const [main,...other]=exact.map(route=>({...route,artwork:route.photo,photoCaption:'Original product'}));
      return {...main,alternatives:other};
    }
    if(size!=='standard')return null;
    if(data?.pocket?.[set]&&set!=='P-A'){
      return {...data.pocket[set],kind:'digital',title:card.set.name,text:'Available from this expansion in Pokémon TCG Pocket. No physical product.'};
    }
    const route=data?.sets?.[set]?.origin;
    if(!route||card.id==='base1-8'||stamps.some(s=>s!=='1st-edition')||/prerelease|staff|deck|league|worlds|promo/i.test(selected?.subtype||'')||
      /(?:cracked.ice|cosmos)/i.test(selected?.foil||'')||/promo/i.test(card.rarity||''))return null;
    const first=stamps.includes('1st-edition')||selected?.subtype==='1st-edition';
    const showPhoto=!route.stamp||first||!selected;
    return {...route,artwork:showPhoto?route.photo:null,photoCaption:route.photo?.packCaption,
      text:route.packSize?`A random pull from this edition’s ${route.packSize}-card booster packs.`:
        'The standard printing is part of this edition’s booster pool. Promos and stamped versions may have separate origins.',
      printing:showPhoto?route.note:''};
  }

  function context(card,variant=0){
    const localized=window.COLLECTOR_LOCALE?.edition!=='en';
    const route=localized?editionAcquisition(card,variant):acquisition(card,variant),promo=window.PROMO_ORIGINS?.lookup(card,variant);
    if(localized&&route)return {origin:route,fact:null,rate:null};
    if(promo&&(promo.known||promo.record||!route||route.kind==='booster'))return {origin:{text:promo.known?'':promo.reason,source:promo.record?.identifierSource||`${window.COLLECTOR_LOCALE.api}/cards/${encodeURIComponent(card.id)}`},promo,fact:null,rate:null};
    if(localized)return {origin:{kind:'unknown',title:card.set?.name||card.name,
      text:'The exact pack, product, or event for this printing has not been verified yet.',source:card.set?.catalogSource},fact:null,rate:null};
    const name=card.set?.name||'the listed set';
    const exception=window.CARD_ARTWORK_DATA?.notes?.en?.[card.id];
    const origin=route||{text:exception?.reason||`Listed in ${name}. The original distribution of this printing hasn't been verified.`,source:exception?.source||`https://api.tcgdex.net/v2/en/cards/${encodeURIComponent(card.id)}`};
    const rate=route?.kind==='booster'?window.CARD_RARITY.estimate(card,'en',variant):null;
    return {origin,fact:factoids[card.id]||null,rate};
  }
  window.CARD_CONTEXT={context,renderAcquisition,renderPullRate};
})();
