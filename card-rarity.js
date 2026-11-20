'use strict';
(() => {
  const normalize=value=>String(value||'').trim().toLowerCase();
  const tiers=[
    ['common','one diamond'], ['uncommon','two diamond'], ['rare','three diamond'],
    ['holo rare','rare holo','pikachu rare','four diamond'],
    ['double rare','holo rare v','holo rare vmax','holo rare vstar','rare prime','rare holo lv.x','ace spec rare','radiant rare','amazing rare'],
    ['illustration rare','classic collection','shiny rare','one star','one shiny'],
    ['ultra rare','full art trainer','shiny ultra rare','shiny rare v','shiny rare vmax','two star','two shiny','legend'],
    ['special illustration rare','secret rare','mega attack rare','three star'],
    ['hyper rare','futuristic rare'], ['mega hyper rare','black white rare','rgb rare','crown']
  ];
  const rank=new Map(tiers.flatMap((labels,i)=>labels.map(label=>[label,i])));
  const keys={
    'double rare':'dr','illustration rare':'ir','ultra rare':'ur','special illustration rare':'sir',
    'hyper rare':'hr','mega hyper rare':'mhr','ace spec rare':'ace','shiny rare':'sr',
    'shiny ultra rare':'sur','futuristic rare':'fr','radiant rare':'rad'
  };
  let index;
  function rarity(card,edition) {
    const live=normalize(card?.rarity);
    if(edition!=='en'||!card?.id||(live&&live!=='none'))return live;
    index ||= new Map(Object.entries(window.CARD_RARITY_EN||{}).flatMap(([rarity,ids])=>
      ids.split(' ').map(id=>[id,normalize(rarity)])));
    return index.get(card.id)||live;
  }
  function studyFor(card) {
    if(!card?.id)return;
    const separator=card.id.lastIndexOf('-');
    const set=card.set?.id||card.set||(separator>=0?card.id.slice(0,separator):'');
    const number=String(card.localId??card.number??card.id.slice(separator+1));
    const study=window.CARD_PULL_STUDIES?.[set];
    if(!study)return;
    const cardNumber=Number(number.replace(/^TG/i,''));
    const group=study.groups?.find(({numbers,range})=>{
      if(numbers)return numbers.includes(number);
      if(range)return cardNumber>=range[0]&&cardNumber<=range[1];
      return true;
    });
    return {study,group};
  }
  function estimate(card,edition,variant) {
    if(edition!=='en')return null;
    const match=studyFor(card);
    if(!match)return null;
    const {study,group}=match;
    const printing=card.variants_detailed?.[variant]||{};
    const pattern=[printing.type,printing.subtype,printing.foil].filter(Boolean).join(' ');
    const ball=/master[ -]?ball/i.test(pattern)?'Master Ball foil':/pok[eé][ -]?ball/i.test(pattern)?'Poké Ball foil':null;
    const label=rarity(card,edition);
    const gold=normalize(printing.foil)==='gold'&&(group?.rank==='hyper rare'||['hyper rare','mega hyper rare'].includes(label));
    const odds=ball?study.patterns?.[ball] :
      /reverse/i.test(pattern)||(printing.foil&&!gold)?null:group?.odds||study.tiers[keys[label]];
    if(!odds)return null;
    const [chance,count]=odds;
    return {tier:ball||group?.tier||card.rarity||label,chance,count,...study};
  }
  const options=[
    ['rarity-rare','Pull rate: rare to common'], ['rarity-common','Pull rate: common to rare']
  ];
  const sorts=new Map(options.map(([key],i)=>[key,i===0?-1:1]));
  const isSort=mode=>sorts.has(mode);
  const description='Ranks rarity tiers first, then estimated per-card odds within each tier where available.';
  function sortKey(card,edition) {
    const rate=estimate(card,edition);
    const label=rarity(card,edition);
    const modeledRank=rate&&rank.get(normalize(studyFor(card)?.group?.rank));
    const tier=modeledRank??rank.get(label);
    return {tier,chance:rate?.count?rate.chance/rate.count:null};
  }
  function comparator(mode,cardFor,editionFor) {
    const values=new Map();
    const direction=sorts.get(mode);
    const key=row=>{
      if(!values.has(row)) values.set(row,sortKey(cardFor(row),editionFor(row)));
      return values.get(row);
    };
    return (left,right)=>{
      const a=key(left),b=key(right);
      if(a.tier==null||b.tier==null)return (a.tier==null)-(b.tier==null);
      if(a.tier!==b.tier)return direction*(a.tier-b.tier);
      if(a.chance==null||b.chance==null)return (a.chance==null)-(b.chance==null);
      return direction*(b.chance-a.chance);
    };
  }
  function addOptions(select,translate=value=>value) {
    for(const [value,label] of options)select.add(new Option(translate(label),value));
    select.title=translate(description);
  }
  window.CARD_RARITY={estimate,isSort,comparator,options,description,addOptions};
})();
