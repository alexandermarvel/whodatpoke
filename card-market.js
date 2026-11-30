'use strict';
(() => {
  const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g,'');
  const finishNames = {normal:'Normal',holofoil:'Holofoil',reverseholofoil:'Reverse holofoil',
    unlimited:'Unlimited',unlimitedholofoil:'Unlimited Holofoil','1stedition':'1st Edition',
    '1steditionnormal':'1st Edition Normal','1steditionholofoil':'1st Edition Holofoil'};
  const positive = value => Number.isFinite(value) && value > 0;
  const codeName=code=>code.replace(/\b(?:ex|gx|vmax|vstar)\b/g,value=>value.toUpperCase())
    .replace(/\b(?:first|1st)-edition\b/g,'1st edition')
    .replaceAll('-',' ').replace(/^./,c=>c.toUpperCase());
  function localizedQuotes(card,edition=window.COLLECTOR_LOCALE.edition) {
    // A catalog ID can identify different printed cards in different editions.
    if(!card||edition==='en'||(card.editionScan&&card.editionScan.edition!==edition))return [];
    const snapshot=window.CARD_EDITION_MARKETS?.[edition]?.[card.id];
    return Object.entries(snapshot||{}).map(([variant,[currency,cents,day,product]])=>{
      const provider=currency==='EUR'?'Cardmarket':'TCGplayer';
      const url=currency==='EUR'?`https://www.cardmarket.com/en/Pokemon/Products?idProduct=${product}`:`https://www.tcgplayer.com/product/${product}`;
      return {variant,printing:codeName(variant),currency,amount:cents/100,day,product,provider,url,
        source:'https://www.cardcorpus.com/docs/prices'};
    }).sort((a,b)=>rank(a.variant)-rank(b.variant)||a.variant.localeCompare(b.variant));
  }
  function rank(code) {
    if(/^(?:unlimited-)?(?:non-holo|holo)$/.test(code))return 0;
    if(/30th-anniversary-stamp/.test(code))return 1;
    if(/^(?:unlimited-)?reverse-holo$/.test(code))return 2;
    return 3;
  }
  function matchesSelected(id,variant) {
    if(!variant||variant.variantId==='generated')return false;
    if(variant.size && normalize(variant.size)!=='standard' || variant.foil)return false;
    const subtype=normalize(variant.subtype),stamps=(variant.stamp||[]).map(normalize);
    const type={normal:'non-holo',holo:'holo',holofoil:'holo',reverse:'reverse-holo',reverseholo:'reverse-holo',reverseholofoil:'reverse-holo'}[normalize(variant.type)];
    if(!type)return false;
    if(stamps.length===1&&stamps[0]==='30thanniversary'&&!subtype)return id===type+'-30th-anniversary-stamp';
    if(stamps.some(s=>s!=='1stedition'))return false;
    if(subtype==='1stedition'||stamps.includes('1stedition'))return (!subtype||subtype==='1stedition')&&id==='first-edition-'+type;
    if(stamps.length)return false;
    if(subtype==='unlimited')return id==='unlimited-'+type;
    return !subtype&&id===type;
  }
  function rawQuote(quote) {
    if(quote.localized)return quote.localized;
    if(positive(quote.tcg?.marketPrice))return {amount:quote.tcg.marketPrice,currency:'USD',day:quote.archived?.day,provider:'TCGplayer'};
    return null;
  }
  function retailAsks(card,edition=window.COLLECTOR_LOCALE.edition) {
    if(!card||edition==='en'||(card.editionScan&&card.editionScan.edition!==edition))return [];
    const records=window.CARD_EDITION_RETAIL?.[edition]?.[card.id];
    return Array.isArray(records)?records.map(([seller,currency,cents,day,url,condition,printing])=>
      ({seller,currency,amount:cents/100,day,url,condition,printing,basis:'seller-ask'})):[];
  }
  const displayQuote=(card,market,edition=window.COLLECTOR_LOCALE.edition)=>rawQuote(market)||retailAsks(card,edition)[0]||null;
  function compareQuotes(left,right,direction) {
    if(!left)return right?1:0;
    if(!right)return -1;
    // Market values and single-seller asks are separate ranking cohorts.
    return Number(left.basis==='seller-ask')-Number(right.basis==='seller-ask')||
      left.currency.localeCompare(right.currency)||(direction==='price-desc'?right.amount-left.amount:left.amount-right.amount);
  }

  function archivalFinish(variant, reportedFinish, regular, prices, intrinsicStamp) {
    const reported = normalize(reportedFinish);
    if (!variant) return reported || regular;
    const stamps = (variant.stamp || []).map(normalize);
    const first = stamps.includes('1stedition') || normalize(variant.subtype) === '1stedition';
    const subtype = normalize(variant.subtype);
    if ((variant.size && normalize(variant.size) !== 'standard') || variant.foil ||
        stamps.some(stamp => stamp !== '1stedition' && stamp !== intrinsicStamp) ||
        (subtype && subtype !== 'unlimited' && !(first && ['shadowless','1stedition'].includes(subtype)))) return '';
    const type = normalize(variant.type);
    const finish = {normal:'normal',holo:'holofoil',holofoil:'holofoil',reverse:'reverseholofoil',reverseholo:'reverseholofoil',reverseholofoil:'reverseholofoil'}[type];
    if (!finish) return '';
    const keys = first ? (finish==='normal'?['1steditionnormal','1stedition']:[`1stedition${finish}`]) :
      (finish==='normal'?['normal','unlimited']:finish==='holofoil'?['holofoil','unlimitedholofoil']:[finish]);
    return reported ? (keys.includes(reported)?reported:'') : keys.find(key=>prices[key]);
  }

  function priceInfo(card, index = 0, edition = window.COLLECTOR_LOCALE.edition) {
    const variants = card?.variants_detailed || [];
    const variant = variants[index];
    const empty = {tcg:{},cm:{},finish:'',variant};
    if (!card || (variants.length && !variant)) return empty;
    if(edition!=='en'){
      const choices=localizedQuotes(card,edition);
      const matched=variant&&variant.variantId!=='generated'?choices.filter(q=>matchesSelected(q.variant,variant)):choices.slice(0,1);
      return {...empty,localized:matched.length===1?matched[0]:null};
    }
    const pricing = variants.length ? variant.pricing : card.pricing;
    const tcg = pricing?.tcgplayer;
    const entries = Object.entries(tcg || {}).filter(([,value]) => value && typeof value === 'object');
    const reverse = ['reverse','reverseholo','reverseholofoil'].includes(normalize(variant?.type));
    // Some printings repeat the set's normal holo quote alongside a reverse quote.
    const matching = reverse ? entries.filter(([finish])=>normalize(finish).includes('reverse')) : entries;
    const entry = matching.find(([,value]) => positive(value.marketPrice)) || matching[0];
    const live = {tcg:entry?.[1] || {},cm:pricing?.cardmarket || {},finish:entry?.[0] || '',updated:tcg?.updated,variant};
    if (positive(live.tcg.marketPrice)) return live;

    const stamps=(variant?.stamp||[]).map(normalize);
    const center=stamps.length===1&&stamps[0]==='pokemoncenter';
    const snapshots=window.CARD_MARKET_FALLBACK_DATA;
    if (variant && (!variant.size || normalize(variant.size)==='standard') && !variant.subtype) {
      const key=[normalize(variant.type),normalize(variant.foil),stamps.sort().join(',')].join(':');
      const exact=snapshots?.printingQuotes?.[card.id]?.[key];
      if (exact) {
        const [productId,cents,day,printing]=exact;
        if ((!live.tcg.productId || Number(live.tcg.productId)===productId) &&
            (!live.finish || normalize(live.finish)==='holofoil') && positive(cents)) {
          return {...live,finish:live.finish||finishNames.holofoil,tcg:{...live.tcg,productId,marketPrice:cents/100},
            archived:{day,printing,source:'https://tcgcsv.com/faq'}};
        }
      }
    }
    const match=(center?snapshots?.pokemonCenter:snapshots?.cards)?.[card.id];
    if (!match) return live;
    const [productId,regular,prices,printing] = match;
    if (live.tcg.productId && Number(live.tcg.productId) !== productId) return live;
    const deck = printing?.match(/^(Bulbasaur|Charmander|Pikachu|Squirtle) mini deck$/)?.[1];
    const intrinsicStamp = center ? 'pokemoncenter' : deck && card.id.startsWith('mfb-') ? normalize(deck) :
      /^(2021swsh|cel25cc)-/.test(card.id) ? '25thcelebration' : '';
    const finish = archivalFinish(variant,live.finish,regular,prices,intrinsicStamp);
    const snapshot = prices[finish];
    if (!snapshot || !positive(snapshot[0])) return live;
    const [cents,day] = snapshot;
    return {...live,finish:live.finish || finishNames[finish],tcg:{...live.tcg,productId,marketPrice:cents/100},
      archived:{day,printing:printing || finishNames[finish],source:'https://tcgcsv.com/faq'}};
  }
  function otherFinish(card, primary) {
    if (!card?.variants_detailed?.length || positive(primary.tcg.marketPrice)) return null;
    const backup = priceInfo({...card,variants_detailed:[]});
    const finish = normalize(backup.finish);
    if (!positive(backup.tcg.marketPrice) || !finishNames[finish] || finish.startsWith('1stedition')) return null;
    const selectedType = normalize(primary.variant?.type);
    const holoSource = ['holofoil','unlimitedholofoil'].includes(finish);
    if ((selectedType === 'normal' && holoSource) || (['holo','holofoil'].includes(selectedType) && ['normal','unlimited'].includes(finish))) {
      return {...backup,referenceFinish:finishNames[finish]};
    }
    return null;
  }

  window.CARD_MARKET={priceInfo,otherFinish,localizedQuotes,rawQuote,retailAsks,displayQuote,compareQuotes};
})();
