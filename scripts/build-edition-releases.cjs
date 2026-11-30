// Compile exact-edition acquisition routes and a small selection of local products.
const fs=require('node:fs'),path=require('node:path');
const {pages,jp,nagaba,china,firstPartners,west,product}=require('./edition-release-sources.cjs');
const root=path.resolve(__dirname,'..'), research=path.join(root,'.artwork-research','editions');
const read=(name)=>fs.readFileSync(path.join(research,name),'utf8');
const json=name=>JSON.parse(read(name));
const page=name=>fs.existsSync(path.join(research,'releases',name+'.html'))?read('releases/'+name+'.html'):'';
const releaseCatalogs={de:'german',fr:'french',es:'spanish',it:'italian',pt:'portuguese',nl:'dutch',ru:'russian',ja:'japanese',ko:'korean','zh-tw':'zh-hant','zh-cn':'zh-hans'};
const key=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
const clean=s=>String(s||'').replaceAll('&amp;','&').replaceAll('&#038;','&').replace(/<[^>]+>/g,'').trim();
const https=(s,base)=>{try{const u=new URL(s,base);return s&&u.protocol==='https:'?u.href:'';}catch{return '';}};
const localPhoto=id=>'assets/edition-products/'+id+'.webp';
const date=d=>/^\d{4}(?:-\d\d(?:-\d\d)?)?$/.test(d||'')?d:'';
const kinds={'booster-packs':'booster-pack','booster-boxes':'booster-box','trainer-boxes':'etb','pin-collections':'pin-collection',
  'promo-boxes':'collection-box',collections:'collection-box','poster-collections':'collection-box','premium-collections':'premium-collection',
  upc:'upc',spc:'spc',tins:'tin','specialty-tins':'tin','booster-bundles':'booster-bundle','booster-combos':'booster-bundle',
  blisters:'blister','three-pack-blisters':'blister','starter-decks':'deck','starter-sets':'deck'};
const priority=['etb','pin-collection','upc','spc','premium-collection','collection-box','tin','blister','booster-bundle','booster-box','booster-pack'];
const supportedPool=new Set(['expansion','special_expansion']);
const subsetsExcluded=/promo|prize|energy|classic.collection|trainer.gallery|galarian.gallery|shiny.vault|radiant.collection/i;
const matches=(a,b)=>key(a)&&key(a)===key(b);
const photos=new Map(),report={};
const manifestDir=path.join(root,'data','edition-releases');
fs.mkdirSync(manifestDir,{recursive:true});

function savePhoto(p){
  if(!p?.image)return null;
  if(!/^[a-z0-9-]+$/.test(p.id)||!https(p.source)||!https(p.image))return null;
  photos.set(p.id,{url:p.image,backup:p.backup,crop:p.crop,referrer:p.photoSource||p.source,output:localPhoto(p.id)});
  // A validated local photo, when built, keeps product rendering independent of shops.
  const photo=fs.existsSync(path.join(root,localPhoto(p.id)))?localPhoto(p.id):p.image;
  const {id,type,name,source,photoSource,promos,packCaption}=p;
  return {id,type,name,source,image:photo,...(photoSource?{photoSource}:{}),...(promos?.length?{promos}:{}),...(packCaption?{packCaption}:{})};
}

function buildEdition(edition,catalog){
  const ctx={window:{}};
  require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'data','edition-artwork',edition+'.js'),'utf8'),ctx);
  const local=ctx.window.CARD_EDITION_INDEXES[edition].catalog?.sets||{};
  const lists=new Map(json(edition+'-sets.json').map(set=>[set.id,set]));
  for(const [id,{brief}] of Object.entries(local))lists.set(id,brief);
  const catalogSets=json('cardcorpus/sets-'+catalog+'.json').sets;
  const catalogById=new Map(catalogSets.map(s=>[s.id,s]));
  const links=json('price-targets-'+edition+'.json'),knownCards=new Set(Object.keys(links));
  const catalogCards=new Map(json('cardcorpus/cards-'+catalog+'.json').cards.map(c=>[c.set+'/'+c.id,c.name]));
  const ids=[...lists.keys()].sort((a,b)=>b.length-a.length);
  const bySet=new Map();
  for(const [id,[canonical]] of Object.entries(links)){
    const set=ids.find(prefix=>id.startsWith(prefix+'-'));
    if(!set)continue;
    if(!bySet.has(set))bySet.set(set,new Map());
    const tally=bySet.get(set);tally.set(canonical,(tally.get(canonical)||0)+1);
  }
  const setDetails=new Map(ids.map(id=>{
    const canonical=[...(bySet.get(id)||[])].sort((a,b)=>b[1]-a[1])[0]?.[0];
    return [id,catalogById.get(canonical)];
  }));
  const result={sets:{},cards:{},pocket:{}},shelves=new Map();
  const add=(id,p)=>{if(!lists.has(id))return;if(!shelves.has(id))shelves.set(id,[]);shelves.get(id).push(p);};
  function pool(id,p,info={}){
    if(!lists.has(id))return;
    const set=lists.get(id),stamp=info.stamp;
    result.sets[id]??={};
    result.sets[id].origin={kind:'booster',title:info.title||set.name,
      source:info.source||p.source,date:date(info.date||setDetails.get(id)?.released?.date),
      ...(stamp?{stamp}:{}),...(info.packSize?{packSize:info.packSize}:{}),
      ...(info.note?{note:info.note}:{}),photo:savePhoto(p)};
    add(id,p);
  }
  const exact=(id,routes)=>{if(knownCards.has(id)&&routes.every(route=>https(route.source)))result.cards[id]=routes;};
  function fixed(id,p,details){
    return {kind:'promotion',title:p.name,source:details.source||p.source,date:details.date||'',
      text:details.text,photo:savePhoto(p),printing:details.printing,cardId:id,
      ...(details.foil?{foil:details.foil}:{}),...(details.sizes?{sizes:details.sizes}:{}),
      ...(details.stamps?{stamps:details.stamps}:{})};
  }

  if(edition==='ja'){
    const pd=JSON.parse(fs.readFileSync(path.join(research,'..','booster-pokedata-products.json'),'utf8'));
    const setPage=fs.readFileSync(path.join(research,'..','booster-pokedata-sets.html'),'utf8');
    const pdSets=JSON.parse(setPage.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1]).props.pageProps.setInfoArr.filter(s=>s.language==='JAPANESE'&&s.tcg==='Pokemon');
    const rows=pd.filter(p=>p.language==='JAPANESE'&&p.tcg==='Pokemon'&&p.live&&https(p.img_url));
    for(const [id,details] of setDetails){
      if(id==='SV2a'||!details||!supportedPool.has(details.type)||subsetsExcluded.test(details.englishName||'')||!details.released?.date)continue;
      const hits=pdSets.filter(s=>matches(s.code,id)||matches(s.name,details.englishName));
      if(hits.length!==1)continue;
      const source=hits[0],pack=rows.filter(p=>p.set_id===source.id&&p.type==='BOOSTERPACK'&&/booster pack(?:\s*-\s*.+)?$/i.test(p.name)&&!/sample|promo|deck|blister|sleeved/i.test(p.name)).sort((a,b)=>a.name.length-b.name.length)[0];
      if(!pack)continue;
      const good=product('ja-pd-'+pack.id,'booster-pack',lists.get(id).name,'https://www.pokedata.io/',pack.img_url,{photoSource:pack.img_url});
      pool(id,good);
      const box=rows.find(p=>p.set_id===source.id&&p.type==='BOOSTERBOX'&&/booster box$/i.test(p.name)&&!/case|sleeved|deck|empty/i.test(p.name));
      if(box)add(id,product('ja-pd-'+box.id,'booster-box',box.name,good.source,box.img_url,{photoSource:box.img_url}));
    }
    pool('SV2a',jp[0],{date:'2023-06-16',packSize:7});
    const m6a=https(page('ja30').match(/<img src="([^"]+m6a_pillow_[^"]+)"/)?.[1],pages.ja30);
    if(m6a)pool('M6a',product('ja-30th-pack','booster-pack','拡張パック「30th CELEBRATION」',pages.ja30,m6a),{date:'2026-09-16'});
    for(const p of jp.slice(1))add('SV2a',p);
    for(const [suffix,name] of [['059','フシギダネ'],['060','ヒトカゲ'],['061','ゼニガメ']]){
      const id='SV-P-'+suffix;
      exact(id,jp.slice(1).map(p=>fixed(id,p,{date:'2023-06-16',text:`This mirror-finish ${name} promo was a fixed insert alongside the other two starters and five 151 booster packs. It was not pulled from one of those packs.`})));
      for(const p of jp.slice(1))(p.promos??=[]).push({cardId:id,name,source:p.source});
    }
    for(let n=62;n<=70;n++){
      const id='SV-P-'+String(n).padStart(3,'0');
      exact(id,[{kind:'promotion',title:'YU NAGABA × Pokémon Card Game · Eevee promo pack',date:'2023-05-24',source:nagaba,
        text:'One of nine Yu Nagaba illustrations randomly distributed in a promo pack with qualifying Pokémon Center and Pokémon Store purchases in Japan.'}]);
    }
  }

  // Taiwan's official directory lists the product caption next to its native
  // package artwork; require an unambiguous title, not only an Asian set code.
  if(edition==='zh-tw'){
    for(const [,body] of page('tw').matchAll(/<li[^>]*class="products-item"[^>]*>([\s\S]*?)<\/li>/g)){
      const label=clean(body.match(/class="name">([^<]+)/)?.[1]);
      if(!/擴充包「/.test(label))continue;
      const inside=label.match(/「\s*([^」]+)」(.*)/);
      if(!inside)continue;
      const title=inside[1]+inside[2];
      const matched=ids.filter(id=>matches(lists.get(id).name,title)||matches(setDetails.get(id)?.name,title));
      if(matched.length!==1)continue;
      const id=matched[0],source=https(body.match(/<a href="([^"]+)"/)?.[1],pages.tw);
      const image=https(body.match(/<img[^>]*src="([^"]+)"/)?.[1],pages.tw);
      if(!source||!image||result.sets[id]?.origin)continue;
      pool(id,product('tw-'+id.toLowerCase().replace(/[^a-z0-9-]/g,'-'),'booster-pack',label,source,image),
        id==='SV2a'?{date:'2023-06-30',packSize:7}:{});
    }
  }
  if(edition==='ko'){
    const image=https(page('kr').match(/<img src="([^"]+1690195774\.png)"/)?.[1],pages.kr);
    if(image)pool('SV2a',product('ko-151','booster-pack','강화 확장팩 「포켓몬 카드 151」',pages.kr,image,
      {packCaption:'Official package artwork'}),{date:'2023-07-28',packSize:7});
  }
  if(edition==='zh-cn'){
    pool('cc-30th-celebration',china[0],{date:'2026-09-16'});
    add('cc-30th-celebration',china[1]);
    const names=['bb4b7c3c9488195cd9e1d923317200d3e830e570-scaled.png','20251126134417376.png','f478814b259c182062b8b6f5ec71d03f8e1da8cf-scaled.png'];
    const packs=[...page('cn151').matchAll(/<img[^>]*src="([^"]+)"/g)].map(([,url])=>clean(url));
    for(const [n,p] of firstPartners.entries()){
      const image=https(packs.find(url=>url.includes(names[n])));
      const reviewed={...p,image};
      const id='cc-sv-chinese-promos-0'+(66+n);
      exact(id,[fixed(id,reviewed,{date:'2025-08-22',
        source:p.source,text:'The corresponding First Partner Display Set included one copy of this Pokémon promo. It could have Poké Ball or Master Ball foil. The three enclosed Journey, Hope and Surprise boosters were a separate part of the box.'})]);
      add('cc-collect-151',reviewed);
    }
  }

  const catalogRows=Object.entries(pages).filter(([name])=>name.startsWith('pm-'+edition+'-'));
  for(const [file,url] of catalogRows){
    const html=page(file);
    const records=html.match(/id="regionalProducts">([\s\S]*?)<\/script>/)?.[1];
    if(!records)continue;
    const byUid=new Map(JSON.parse(records).map(p=>[p.uid,p]));
    // The page includes the real rendered image path and the product record link.
    for(const [,uid,markup] of html.matchAll(/<article\b[^>]*data-product="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)){
      const raw=byUid.get(uid);
      const asia=edition==='ko'?'korean':edition==='zh-cn'?'chinese':'';
      const match=raw?.setIdentity,format=raw?.regionalType||raw?.koreaType||raw?.mainlandType;
      const type=/^(standard|enhanced)-packs$/.test(format)?'booster-pack':kinds[format];
      const language=String(raw?.languageCode).toLowerCase();
      if(!raw||!type||!raw.image||raw.nativePackagingVerified===false||
         (asia?raw.category!==asia:!match||(language!==edition&&!(language==='pt-br'&&edition==='pt'))))continue;
      if(/pokemon cent(?:er|re)|build.+battle|prerelease|acrylic|repack|sampling|empty|case of|case\b|koffer/i.test(raw.englishName||'')||/placeholder|unavailable/i.test(raw.image))continue;
      if(raw.date&&raw.date>'2026-11-29')continue;
      const direct=ids.filter(id=>matches(id,match?.id));
      const setCodes=[...(raw.setCodes||[]),raw.setCode].filter(Boolean);
      const asiaName=raw.name?.match(/「(.+?)」/)?.[1];
      const mapped=ids.filter(id=>{const d=setDetails.get(id);return d&&[d.id.split('/').at(-1),d.name,d.englishName,d.code,d.printedCode]
        .some(s=>(asia?[...setCodes,asiaName]:[match?.id,match?.name,match?.nativeName]).some(n=>matches(s,n)));});
      const found=direct.length===1?direct:mapped;
      if(found.length!==1)continue;
      const id=found[0],d=setDetails.get(id);
      if(!d||!supportedPool.has(d.type)||subsetsExcluded.test(d.englishName||''))continue;
      const image=https(markup.match(/class="photo"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/)?.[1]?.replaceAll('&amp;','&'),url);
      const record=https(markup.match(/class="product-title-link" href="([^"]+)"/)?.[1],url);
      if(!image||!record||!https(raw.source))continue;
      const crop=raw.imageView;
      const evidence=https(raw.dateSource&&asia?raw.dateSource:raw.source)||https(raw.source);
      const p=product('regional-'+uid,type,clean(raw.name),evidence,image,{photoSource:record,crop});
      if(edition==='nl'&&uid==='nl-native-e4c12ed34192'){
        const evidence='https://pokemerchandise.com/products/base-set-2-player-starter-set-two-player-starter-set-nl-native-e4c12ed34192/';
        exact('base1-8',[{...fixed('base1-8',{...p,source:evidence},{source:evidence,stamps:['','1st-edition'],
          text:'This Dutch holographic Machamp came with the Dutch 2-Player Starter Set, alongside its two preconstructed half-decks. It was not a Base Set booster pull.'}),kind:'deck'}]);
        if(result.cards['base1-8'])p.promos=[{cardId:'base1-8',name:'Machamp',source:evidence}];
      }
      if(shelves.get(id)?.some(item=>item.id===p.id))continue;
      if(type==='booster-pack'&&!result.sets[id]?.origin&&!/promo|sample|mini|sleeved|deck/i.test(raw.englishName||'')){
        const first=/first edition|1st edition/i.test(raw.englishName||'');
        pool(id,p,{date:date(raw.date)||date(d.released?.date),stamp:first?'1st-edition':'',
          packSize:asia&&Number.isInteger(raw.cardsPerPack)&&raw.cardsPerPack>0?raw.cardsPerPack:undefined,
          note:first?'Shown wrapper: first edition. Other print runs may use different packaging.':''});
      }else add(id,p);
    }
  }

  if(west[edition]){
    const products=shelves.get('sv03.5')||[];
    const box=products.find(p=>p.type==='etb');
    if(box){
      const {name,source,featured}=west[edition];
      const id='svp-051';
      exact(id,[fixed(id,{...box,name},{source,date:edition==='pt'?'2023-09-22':'',
        text:`This ${featured} illustration promo was guaranteed in the standard ${name}. It was packaged separately from the random 151 booster cards.`})]);
      if(result.cards[id])box.promos=[{name:featured,cardId:id,source}];
    }
    const deFrItEs=edition!=='pt';
    const numbered='https://bulbapedia.bulbagarden.net/wiki/SVP_Black_Star_Promos_(TCG)';
    const brazil='https://bulbapedia.bulbagarden.net/wiki/Scarlet_%26_Violet_Portuguese_TCG_Series_merchandise';
    const bindings=[
      ...(deFrItEs?[
        [p=>/poster|póster/i.test(p.name),['046','047','048'],'All three starters were guaranteed foil inserts in this local 151 poster collection, separate from the random packs.'],
        [p=>/zapdos|[eé]lecthor/i.test(p.name),['049'],'The numbered Zapdos ex promo was a guaranteed insert in the local Zapdos ex Collection.'],
        [p=>p.type==='upc', ['052','053'],'This numbered promo was a guaranteed insert in the 151 Ultra-Premium Collection.']// The separate metal Mew ex is not SVP 053.
      ]:[
        [p=>/mew ex e mewtwo/i.test(p.name),['052','053'],'Both numbered promos were guaranteed inserts in the Brazilian Special Collection, alongside a separate oversized Mew ex.']
      ]),
      [p=>/alakazam|simsala/i.test(p.name),['050'],deFrItEs?'This numbered Alakazam ex promo was a guaranteed insert in the local 151 Alakazam ex Collection.':
        'The Brazilian 151 Alakazam ex Collection included both the regular and oversized SVP 050. Neither was a random booster pull.']
    ];
    for(const [choose,numbers,note] of bindings){
      const pack=products.find(p=>choose(p)&&p.source.includes('pokemon.com'))||products.find(choose);
      if(!pack)continue;
      for(const n of numbers){
        const id='svp-'+n;
        const details={text:note,source:deFrItEs?pack.source:brazil,sizes:!deFrItEs&&n==='050'?['standard','jumbo']:['standard']};
        exact(id,[fixed(id,pack,details)]);
        if(result.cards[id])(pack.promos??=[]).push({cardId:id,name:catalogCards.get(links[id]?.join('/'))||'SVP '+n,source:numbered});
      }
      if(numbers.includes('050')&&edition==='pt'){
        for(const n of ['063','064']){
          const id='sv03.5-'+n;
          exact(id,[fixed(id,pack,{source:brazil,date:'2023-10-06',foil:'cosmos',
            text:'The separate Cosmos Holofoil printing was included in the Brazilian 151 Alakazam ex Collection. The ordinary set printing is a different acquisition.'})]);
        }
      }
    }
  }

  // Where the exact edition and conventional expansion checklist are known,
  // a standard-booster route can be recorded even when no local photo survives.
  const enBase=global.window.CARD_ACQUISITION_DATA.sets;
  for(const [id,d] of setDetails){
    if(result.sets[id]?.origin||!d||!supportedPool.has(d.type)||subsetsExcluded.test(d.englishName||'')||!enBase[id]||enBase[id].kind!=='booster')continue;
    if(['ja','ko','zh-cn','zh-tw'].includes(edition))continue;
    result.sets[id]??={};
    result.sets[id].origin={kind:'booster',title:lists.get(id).name,
      source:'https://bulbapedia.bulbagarden.net/wiki/List_of_TCG_expansions_in_other_languages',
      date:date(d.released?.date),confidence:'catalogued'};
  }
  for(const [id,products] of shelves){
    result.sets[id]??={};
    const unique=new Map();
    // Prefer diverse product families instead of four wrappers or several differently named copies of an ETB.
    const rank=p=>p.promos?.length&&p.type==='deck'?priority.indexOf('collection-box'):priority.indexOf(p.type);
    for(const p of products.filter(p=>rank(p)>=0).sort((a,b)=>rank(a)-rank(b))){
      const family=(id==='SV2a'&&edition==='ja')||id==='cc-collect-151'||p.promos?.length?p.id:p.type;
      if(!unique.has(family)&&p.image)unique.set(family,p);
    }
    const shortlist=[...unique.values()].slice(0,4).map(savePhoto).filter(Boolean);
    if(shortlist.length)result.sets[id].products=shortlist;
  }
  const actual=(id)=>local[id]?.rows?.length||lists.get(id)?.cardCount?.total||0;
  const digital=global.window.CARD_ACQUISITION_DATA.digital;
  for(const [id,release] of Object.entries(digital)){
    if(lists.has(id))result.pocket[id]={date:release,source:'https://www.pokemontcgpocket.com/en/'};
  }
  const sets=Object.entries(result.sets), counts={catalogCards:[...lists.keys()].reduce((a,id)=>a+actual(id),0),
    standardRoutes:sets.filter(([,set])=>set.origin).length,
    standardSetEntries:sets.reduce((a,[id,set])=>a+(set.origin?actual(id):0),0),
    numberedPromos:Object.keys(result.cards).length,productSets:sets.filter(([,set])=>set.products).length,
    products:sets.reduce((a,[,set])=>a+(set.products?.length||0),0)};
  fs.writeFileSync(path.join(manifestDir,edition+'.js'),'// Generated from edition-specific distribution and product evidence.\nwindow.CARD_EDITION_RELEASES ??= Object.create(null);\nwindow.CARD_EDITION_RELEASES['+JSON.stringify(edition)+']='+JSON.stringify(result)+';\n');
  return counts;
}
global.window={};
require(path.join(root,'data','card-acquisition.js'));
for(const [edition,catalog] of Object.entries(releaseCatalogs))report[edition]=buildEdition(edition,catalog);
fs.writeFileSync(path.join(research,'releases','photos.json'),JSON.stringify(Object.fromEntries(photos),null,2));
fs.writeFileSync(path.join(root,'docs','edition-release-coverage.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
