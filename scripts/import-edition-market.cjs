// Snapshot public, edition-specific CardCorpus prices and their listing IDs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {setTimeout:pause}=require('node:timers/promises');
const root=path.resolve(__dirname,'..'),research=path.join(root,'.artwork-research','editions');
const cache=path.join(research,'market'),out=path.join(root,'data','edition-market');
const metadata='https://pokemon.cardcorpus.com/v1',market='https://prices.cardcorpus.com';
const editions={ja:'japanese','zh-cn':'zh-hans','zh-tw':'zh-hant',ko:'korean',fr:'french',de:'german',es:'spanish',it:'italian',pt:'portuguese',ru:'russian',nl:'dutch'};
const fileOf=id=>id.replaceAll('/','~');
const validSet=id=>/^[a-z-]+\/[a-z0-9-]+$/.test(id);
const validDay=day=>/^\d{4}-\d{2}-\d{2}$/.test(day||'')&&Number.isFinite(Date.parse(day));
const load=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const stamp=new Date().toISOString().slice(0,10);
const cash=o=>Number.isFinite(o)&&o>0?Math.round(o*100):0;
for(const dir of [cache,out])fs.mkdirSync(dir,{recursive:true});
async function read(file,url,{refresh=false}={}){
  const dest=path.join(cache,file+'.json');
  if(fs.existsSync(dest)&&(!refresh||!process.argv.includes('--refresh')))return load(dest);
  if(process.argv.includes('--cached-only'))throw Error('Missing cache: '+file);
  const response=await fetch(url,{signal:AbortSignal.timeout(25000),headers:{'User-Agent':'WhoDatPoke-MarketEditionImporter/1.0'}});
  if(response.status===429)throw Error('Source asked the importer to pause (HTTP 429).');
  if(response.status===404)return null;
  if(!response.ok)throw Error('HTTP '+response.status+': '+url);
  const data=await response.json();
  fs.writeFileSync(dest,JSON.stringify(data));
  return data;
}
(async()=>{
  const sourceIndex=await read('marketplaces',metadata+'/marketplaces.json',{refresh:true});
  assert(Array.isArray(sourceIndex.sets));
  const targets=Object.fromEntries(Object.keys(editions).map(edition=>[edition,load(path.join(research,'price-targets-'+edition+'.json'))]));
  const sourceSets=new Set(Object.values(targets).flatMap(rows=>Object.values(rows).map(([s])=>s)));
  const allowed=sourceIndex.sets.filter(set=>validSet(set)&&sourceSets.has(set));
  const prices=new Map(),maps=new Map();
  const marketDays={};
  for(let i=0;i<allowed.length;i+=32){
    const batch=allowed.slice(i,i+32);
    const data=await read('prices-'+i,market+'/sets.json?'+new URLSearchParams({sets:batch.join(',')}),{refresh:true});
    assert(data?.sets&&batch.every(id=>Object.hasOwn(data.sets,id)),'Unexpected price batch: rerun with --refresh');
    for(const id of batch)prices.set(id,{cards:data.sets[id]||{},tcgplayer:data.tcgplayer,cardmarket:data.cardmarket});
    for(const provider of ['tcgplayer','cardmarket']){
      const day=data[provider]?.day;
      if(validDay(day)){
        marketDays[provider]??=new Set();
        marketDays[provider].add(day);
      }
    }
    if(!process.argv.includes('--cached-only'))await pause(350);
  }
  const queue=allowed.filter(id=>Object.keys(prices.get(id)?.cards||{}).length);
  console.log(allowed.length+' mapped sets, '+queue.length+' with price rows');
  let next=0,done=0;
  // Small batches, no per-card requests, and stop rather than bypass 429s.
  await Promise.all(Array.from({length:2},async()=>{
    while(next<queue.length){
      const id=queue[next++],map=await read('links-'+fileOf(id),metadata+'/marketplaces/'+id+'.json',{refresh:true});
      if(map?.set===id&&map.cards)maps.set(id,map.cards);
      if(++done%25===0)console.log(done+'/'+queue.length+' exact set mappings');
      if(!process.argv.includes('--cached-only'))await pause(300);
    }
  }));
  const byProduct=new Map();
  const providers=['tcgplayer','cardmarket'];
  const identity=(provider,link)=>provider+':'+link.product+':'+(provider==='cardmarket'?!!link.reverseHolo:String(link.subtype||''));
  for(const [set,map] of maps)for(const [card,row] of Object.entries(map))for(const [variant,links] of Object.entries(row.variants||{})){
    for(const provider of providers){
      if(!Number.isSafeInteger(links[provider]?.product))continue;
      const key=identity(provider,links[provider]);
      const rights=byProduct.get(key)||new Set();
      rights.add(set+'/'+card+'/'+variant);
      byProduct.set(key,rights);
    }
  }
  const report={built:stamp,source:'https://www.cardcorpus.com/docs/prices',day:Object.fromEntries(Object.entries(marketDays).map(([k,v])=>[k,[...v]])),editions:{}};
  for(const [edition,catalog] of Object.entries(editions)){
    const data={},stats={matchedCards:Object.keys(targets[edition]).length,priced:0,variants:0,usdCards:0,eurCards:0,sets:0,duplicateListingsWithheld:0};
    const covered=new Set();
    for(const [id,[set,card]] of Object.entries(targets[edition])){
      if(!set.startsWith(catalog+'/'))continue;
      const source=prices.get(set),listing=maps.get(set)?.[card]?.variants;
      if(!listing)continue;
      const variants={};
      for(const [variant,row] of Object.entries(source?.cards?.[card]||{})){
        if(!/^[a-z0-9!.-]+$/.test(variant))continue;
        const published=[];
        for(const p of providers){
          const quote=row[p],link=listing[variant]?.[p],price=cash(quote?.price),day=source[p]?.day;
          // TCGplayer's exact product-level foreign series is Pokémon Japan.
          // Cardmarket's separate regional products can be trusted for Chinese
          // editions with identity-specific mappings, not for mixed EU guides.
          const allowedProvider=p==='tcgplayer'?edition==='ja':['zh-cn','zh-tw'].includes(edition)||
            (edition==='fr'&&['french/mcdonald-s-collection-2013','french/mcdonald-s-collection-2018'].includes(set));
          const currency=p==='tcgplayer'?'USD':'EUR';
          if(!allowedProvider||!price||!validDay(day)||source[p]?.currency!==currency||!Number.isSafeInteger(link?.product)||link.product<=0)continue;
          const rights=byProduct.get(identity(p,link));
          if(rights?.size!==1){stats.duplicateListingsWithheld++;continue;}
          published.push([currency,price,day,link.product]);
        }
        if(published.length)variants[variant]=published[0];
      }
      if(!Object.keys(variants).length)continue;
      data[id]=variants;
      covered.add(set);
      stats.priced++;
      stats.variants+=Object.keys(variants).length;
      if(Object.values(variants).some(row=>row[0]==='USD'))stats.usdCards++;
      if(Object.values(variants).some(row=>row[0]==='EUR'))stats.eurCards++;
    }
    stats.sets=covered.size;report.editions[edition]=stats;
    fs.writeFileSync(path.join(out,edition+'.js'),'// Exact CardCorpus variant quotes; see docs/edition-market.md.\nwindow.CARD_EDITION_MARKETS ??= Object.create(null);\nwindow.CARD_EDITION_MARKETS['+JSON.stringify(edition)+']='+JSON.stringify(data)+';\n');
    console.log(edition,JSON.stringify(stats));
  }
  fs.writeFileSync(path.join(root,'docs','edition-market-coverage.json'),JSON.stringify(report,null,2)+'\n');
})().catch(error=>{console.error(error);process.exitCode=1;});
