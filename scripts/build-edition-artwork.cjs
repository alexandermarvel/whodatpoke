// Build edition-only scans from published CardCorpus image identities.
// A match requires a known set, collector number, name and printed language.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'.artwork-research','editions');
const read=(file)=>JSON.parse(fs.readFileSync(path.join(cache,file),'utf8'));
const catalogs={de:'german',fr:'french',es:'spanish',it:'italian',pt:'portuguese',ja:'japanese',
  ko:'korean','zh-cn':'zh-hans','zh-tw':'zh-hant',ru:'russian',nl:'dutch'};
const languages={'zh-cn':'zh-Hans','zh-tw':'zh-Hant'};
const west={basep:'wizards-black-star-promos',np:'nintendo-black-star-promos',dpp:'dp-black-star-promos',
  hgssp:'hgss-black-star-promos',bwp:'bw-black-star-promos',xyp:'xy-black-star-promos',
  smp:'sm-black-star-promos',swshp:'swsh-black-star-promos',svp:'sv-black-star-promos',mep:'me-black-star-promos',
  exu:'ex-unseen-forces',
  sma:'hidden-fates',sm115:'hidden-fates','swsh4.5sv':'shining-fates',
  swsh9tg:'brilliant-stars',swsh10tg:'astral-radiance',swsh11tg:'lost-origin',swsh12tg:'silver-tempest',
  'swsh12.5gg':'crown-zenith',mee:'mega-evolution-basic-energy',
  '2022swsh':'mcdonald-s-match-battle-2022','2023sv':'mcdonald-s-match-battle-2023',
  '2024sv':'mcdonald-s-collection-2024','2018sm-fr':'mcdonald-s-collection-2018','2019sm-fr':'mcdonald-s-collection-2019'};
const japan={E1:'expedition-expansion',PMCG1:'expansion-pack-base-set',
  PMCG5:'leader-s-stadium-gym-heroes',PMCG6:'challenge-from-the-darkness-gym-challenge',VS1:'pokemon-vs',
  web1:'pokemon-web',ADV1:'adv-expansion-pack',ADV4:'magma-vs-aqua-two-ambitions',LL:'lost-link'};
// Early Japanese cards were not assigned expansion collector numbers. TCGdex
// assigns checklist positions; CardCorpus records the Pokédex number instead.
const japaneseUnnumbered=new Set(['PMCG1','PMCG2','PMCG3','PMCG4','PMCG5','PMCG6','neo1','neo2','neo3','neo4']);
const western=new Set(['de','fr','es','it','pt','ru','nl']);
const key=s=>String(s??'').normalize('NFKC').toLowerCase().replaceAll('♀',' female ').replaceAll('♂',' male ')
  .replace(/(ニドラン)\s*([mf])$/i,(_,name,gender)=>name+(gender==='f'?'female':'male'))
  .normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu,'');
const number=s=>String(s??'').normalize('NFKC').trim().toUpperCase().split('/')[0].replace(/\d+/g,n=>String(Number(n)));
const picture=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)?id:'';
const unique=list=>list.length===1?list[0]:null;
const by=(rows,keyOf)=>{const m=new Map();for(const row of rows){const k=keyOf(row);if(k===undefined)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(row);}return m;};
const english=new Map(read('en-sets.json').map(s=>[s.id,s]));
const englishPictures=new Set(read('cardcorpus/cards-english.json').cards.filter(c=>c.language==='en').map(c=>c.picture?.front?.image).filter(Boolean));
const ownPicture=id=>picture(id)&&!englishPictures.has(id);
const sourceIndex=read('cardcorpus/index.json');
assert.equal(sourceIndex.pictures.sized,'https://img.cardcorpus.com/s1/{width}/{id}.avif');
assert([240,960].every(width=>sourceIndex.pictures.widths.includes(width)));
const output=path.join(root,'data','edition-artwork');
fs.mkdirSync(output,{recursive:true});
const report={audited:'2026-11-29',source:'https://github.com/cardcorpus/pokemon-card-dataset',license:'CC BY 4.0 (metadata only)',editions:{}};

for(const [edition,catalog] of Object.entries(catalogs)){
  const language=languages[edition]||edition, apiSets=read(edition+'-sets.json'),apiCards=read(edition+'-cards.json');
  const sets=read('cardcorpus/sets-'+catalog+'.json').sets.filter(s=>s.language===language);
  const allCards=read('cardcorpus/cards-'+catalog+'.json').cards.filter(c=>c.language===language);
  const sourceById=new Map(sets.map(s=>[s.id,s])),sourceCards=by(allCards,c=>c.set);
  const data={edition,scans:{},sets:{}}, staticSets={},staticEras={}, matchedSets={}, priceTargets={};
  const ownIds=new Set(apiSets.map(s=>s.id));
  function matchSet(s){
    const alias=western.has(edition)?west[s.id]:edition==='ja'?japan[s.id]:null;
    if(alias)return sourceById.get(catalog+'/'+alias);
    const name=key(s.name), enName=western.has(edition)?key(english.get(s.id)?.name):'';
    if(!western.has(edition)){
      const code=sets.filter(a=>a.code&&a.code.toUpperCase()===s.id.toUpperCase());
      const exact=unique(code.filter(a=>key(a.name)===name));
      // Mainland and Traditional releases can otherwise have the same English name.
      if(edition==='zh-cn')return unique(code)||null;
      if(exact)return exact;
      if(code.length===1&&(/^(?:[A-Z]{1,3}[\d-]|SM-P|SV-P|M-P)/i.test(s.id)||
        (edition==='zh-tw'&&/^[A-Z]{3,5}$/.test(s.id))))return code[0];
    }
    return unique(sets.filter(a=>name&&key(a.name)===name))||
      unique(sets.filter(a=>enName&&key(a.englishName)===enName));
  }
  const apiSetsBySource=new Map();
  for(const s of apiSets){
    const match=matchSet(s);
    if(!match)continue;
    matchedSets[s.id]=match.id;
    if(!apiSetsBySource.has(match.id))apiSetsBySource.set(match.id,[]);
    apiSetsBySource.get(match.id).push(s);
    const logo=picture(match.logo), card=(sourceCards.get(match.id)||[]).find(c=>picture(c.picture?.front?.image));
    if(logo||card)data.sets[s.id]=[logo,card?card.picture.front.image:'',card?.name||''];
  }
  const apiCardsBySet=by(apiCards,c=>{
    let cut=c.id.lastIndexOf('-');
    while(cut>0){const prefix=c.id.slice(0,cut);if(ownIds.has(prefix))return prefix;cut=c.id.lastIndexOf('-',cut-1);}
  });
  const unresolved=[];let supplemental=0,alternateForPrimary=0,numberedJapanese=0;
  for(const [set,rows] of apiCardsBySet){
    const matched=matchedSets[set];
    const sources=sourceCards.get(matched)||[];
    const candidates=by(sources,c=>number(c.number?.short));
    for(const card of rows){
      const primary=card.image?.startsWith('https://assets.tcgdex.net/'+edition+'/');
      const local=number((card.localId||card.id.slice(set.length+1)).replace(/^%3F$/i,'?'));
      const identity=key(card.name);
      const pool=edition==='ja'&&japaneseUnnumbered.has(set)?sources:candidates.get(local)||[];
      const hits=pool.filter(c=>identity&&(key(c.name)===identity||
        (edition==='ja'&&/^[\p{Script=Latin}0-9 .’'-]+$/u.test(card.name)&&key(c.englishName)===identity))&&ownPicture(c.picture?.front?.image));
      const ids=[...new Set(hits.map(c=>c.picture.front.image))];
      // In the named e-Card and PCG expansions the numeric ID is the
      // actual printed card number. Some TCGdex names here are garbled.
      // Do not use this for base/Neo (Pokédex numbers) or unnumbered promos.
      if(!ids.length&&!primary&&edition==='ja'&&/^(?:E[1-5]|PCG(?:[1-9]|10))$/.test(set)&&/^\d+$/.test(local)){
        const printed=unique(pool.filter(c=>/^\d+\/\d+$/.test(c.number?.printed||'')&&ownPicture(c.picture?.front?.image)));
        if(printed){ids.push(printed.picture.front.image);numberedJapanese++;}
      }
      if(ids.length===1){
        data.scans[card.id]=ids[0];
        const pricingIdentity=unique(pool.filter(c=>c.picture?.front?.image===ids[0]));
        if(pricingIdentity)priceTargets[card.id]=[pricingIdentity.set,pricingIdentity.id];
        if(primary)alternateForPrimary++;else supplemental++;
      }
      else if(!primary)unresolved.push(card.id);
    }
  }
  const pocketFile='pocket-'+edition+'.json';
  const pocket=fs.existsSync(path.join(cache,pocketFile))?read(pocketFile).moves:{};
  if(Object.keys(pocket).length)data.pocket=pocket;
  const pocketRestored=unresolved.filter(id=>Object.hasOwn(pocket,id)).length;
  supplemental+=pocketRestored;
  // TCGdex currently has empty Dutch/Russian and mostly empty Korean checklists.
  // Its Mainland Chinese catalog includes Traditional sets; separate them.
  if(['nl','ru','ko','zh-cn'].includes(edition)){
    for(const id in priceTargets)delete priceTargets[id];
    for(const set of sets){
      const rows=sourceCards.get(set.id)||[], aliases=apiSetsBySource.get(set.id)||[];
      const alias=unique(aliases);
      const slug=set.id.split('/').at(-1);
      if(!/^[a-z0-9-]+$/i.test(slug)||!rows.length)continue;
      const id=alias?.id||'cc-'+slug;
      const era=(set.era?.id||catalog+'/other').split('/').at(-1);
      const names=new Set();
      const cards=[];
      for(const c of rows){
        const idPart=c.id, face=ownPicture(c.picture?.front?.image)?c.picture.front.image:'', label=c.number?.short||c.number?.printed||idPart;
        if(!/^[a-z0-9.!?%\-]+$/i.test(idPart)||id.length+1+idPart.length>100||names.has(idPart))continue;
        names.add(idPart);
        cards.push([idPart,label,c.name,face,c.rarity||'',c.cardType||'']);
        priceTargets[id+'-'+idPart]=[set.id,c.id];
      }
      if(!cards.length)continue;
      const brief={id,name:set.name,cardCount:{total:cards.length,official:set.printedTotal||cards.length},
        catalogSource:'https://github.com/cardcorpus/pokemon-card-dataset/blob/main/v1/sets/'+set.id+'.json',
        ...(set.released?.date?{releaseDate:set.released.date}:{})};
      const logo=picture(set.logo),sample=cards.find(c=>c[3]);
      if(logo||sample)data.sets[id]=[logo,sample?.[3]||'',sample?.[2]||''];
      staticSets[id]={brief,rows:cards};
      (staticEras[era]??={id:era,name:set.era?.name||'Other releases',sets:[]}).sets.push(brief);
    }
    data.catalog={eras:Object.values(staticEras),sets:staticSets};
  }
  const missing=apiCards.filter(c=>!c.image?.startsWith('https://assets.tcgdex.net/'+edition+'/')).length;
  const staticRows=Object.values(staticSets).flatMap(s=>s.rows);
  report.editions[edition]={upstreamCards:apiCards.length,missingMetadata:missing,supplemental,pocketRestored,numberedJapanese,alternateForPrimary,
    remainingUpstream:missing-supplemental,matchedSets:Object.keys(matchedSets).length,
    unresolvedSample:unresolved.filter(id=>!Object.hasOwn(pocket,id)).slice(0,12),staticSets:Object.keys(staticSets).length,staticCards:staticRows.length,
    staticWithImages:staticRows.filter(row=>row[3]).length};
  fs.writeFileSync(path.join(output,edition+'.js'),'// Artwork identities and supplemental catalogs: CardCorpus (CC BY 4.0).\nwindow.CARD_EDITION_INDEXES ??= Object.create(null);\nwindow.CARD_EDITION_INDEXES['+JSON.stringify(edition)+']='+JSON.stringify(data)+';\n');
  fs.writeFileSync(path.join(cache,'matching-'+edition+'.json'),JSON.stringify({matchedSets,unresolved},null,2));
  fs.writeFileSync(path.join(cache,'price-targets-'+edition+'.json'),JSON.stringify(priceTargets));
}
fs.writeFileSync(path.join(root,'docs','edition-artwork-coverage.json'),JSON.stringify(report,null,2)+'\n');
for(const [edition,stats] of Object.entries(report.editions))console.log(edition,JSON.stringify({...stats,unresolvedSample:undefined}));
