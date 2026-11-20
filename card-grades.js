'use strict';
(() => {
  const grades={psa10:{name:'PSA 10',company:'PSA',designation:'Gem Mint 10'},tag10:{name:'TAG 10',company:'TAG',designation:'TAG 10'},cgcPristine10:{name:'CGC Pristine 10',company:'CGC',designation:'Pristine 10'},bgsBlack10:{name:'Beckett Black Label 10',company:'Beckett',designation:'Black Label 10'}};
  // Reserved for source-verified quotes, keyed by edition/card/printing/grade.
  // CGC Gem Mint 10 and BGS Pristine 10 must NEVER substitute for these grades.
  const records=Object.freeze({});
  const guide=new Map((window.PSA_QUIZ_GUIDE || []).map(({card,quote})=>[card.id,quote]));
  function quote(card,grade,variant=0){
    const edition=window.COLLECTOR_LOCALE?.edition||'en',selected=card.variants_detailed?.[variant],printing=selected?.variantId||'default';
    const value=records[`${edition}:${card.id}:${printing}:${grade}`];
    if(grades[grade]&&value&&Number.isFinite(value.amount)&&value.amount>0&&value.currency&&value.source&&value.updated)return value;
    if(edition!=='en'||grade!=='psa10'||!selected)return null;
    const row=guide.get(card.id), stamps=selected.stamp || [];
    if(!row || selected.foil || (selected.size && selected.size!=='standard') || !stamps.includes('1st-edition') || stamps.some(stamp=>stamp!=='1st-edition'))return null;
    if(selected.subtype && !['shadowless','1st-edition'].includes(selected.subtype))return null;
    const finish=selected.type==='holo'?'1st Edition holo':selected.type==='normal'?'1st Edition non-holo':'';
    return finish===row.printing?{...row,kind:'guide'}:null;
  }
  window.CARD_GRADES={grades,quote,hasCoverage:grade=>Object.keys(records).some(key=>key.endsWith(':'+grade))};
})();
