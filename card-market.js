'use strict';
(() => {
  const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g,'');
  const finishNames = {normal:'Normal',holofoil:'Holofoil',reverseholofoil:'Reverse holofoil',
    unlimited:'Unlimited',unlimitedholofoil:'Unlimited Holofoil','1stedition':'1st Edition',
    '1steditionnormal':'1st Edition Normal','1steditionholofoil':'1st Edition Holofoil'};
  const positive = value => Number.isFinite(value) && value > 0;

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
    if (!card || edition !== 'en' || (variants.length && !variant)) return empty;
    const pricing = variants.length ? variant.pricing : card.pricing;
    const tcg = pricing?.tcgplayer;
    const entries = Object.entries(tcg || {}).filter(([,value]) => value && typeof value === 'object');
    const reverse = ['reverse','reverseholo','reverseholofoil'].includes(normalize(variant?.type));
    // Some printings repeat the set's normal holo quote alongside a reverse quote.
    const matching = reverse ? entries.filter(([finish])=>normalize(finish).includes('reverse')) : entries;
    const entry = matching.find(([,value]) => positive(value.marketPrice)) || matching[0];
    const live = {tcg:entry?.[1] || {},cm:pricing?.cardmarket || {},finish:entry?.[0] || '',updated:tcg?.updated,variant};
    if (positive(live.tcg.marketPrice)) return live;

    const match = window.CARD_MARKET_FALLBACK_DATA?.cards?.[card.id];
    if (!match) return live;
    const [productId,regular,prices,printing] = match;
    if (live.tcg.productId && Number(live.tcg.productId) !== productId) return live;
    const deck = printing?.match(/^(Bulbasaur|Charmander|Pikachu|Squirtle) mini deck$/)?.[1];
    const intrinsicStamp = deck && card.id.startsWith('mfb-') ? normalize(deck) : card.id.startsWith('2021swsh-') ? '25thcelebration' : '';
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

  window.CARD_MARKET={priceInfo,otherFinish};
})();
