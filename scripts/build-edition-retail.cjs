// Retailer asks are a different data source and never substitute for market values.
const fs=require('node:fs'),path=require('node:path');
const stores=require('./fetch-edition-retail.cjs');
const reviewed=require('./edition-retail-reviewed.cjs');
const storefronts=require('./edition-retail-storefronts.cjs');
const {configs:publicStores}=require('./fetch-public-retail.cjs');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'.artwork-research','editions');
const out=path.join(root,'data','edition-retail');
const editions={ko:'korean',es:'spanish',de:'german',fr:'french',it:'italian','zh-tw':'zh-hant',pt:'portuguese',nl:'dutch',ru:'russian'};
const languageWords=/\b(English|Korean|Spanish|Japanese|German|French|Italian|Portuguese|Dutch|Traditional Chinese|Simplified Chinese)\b/gi;
const number=s=>String(s??'').toUpperCase().replace(/\d+/g,x=>String(Number(x)));
const key=s=>String(s??'').normalize('NFKC').toLowerCase()
  .normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC')
  .replaceAll('♀',' female ').replaceAll('♂',' male ').replace(/[^\p{L}\p{M}\p{N}]/gu,'');
const read=file=>JSON.parse(fs.readFileSync(path.join(cache,file),'utf8'));
const slash=/\b([A-Za-z]{0,5}\d+)\s*\/\s*([A-Za-z]{0,5}\d+)\b/;
const qualifiers=/(?:\bPSA\b|\bCGC\b|\bBGS\b|\bCCC\b|\bPCA\b|\bslab\b|\bgraded\b|\bbundle\b|\bbox\b|\bjumbo\b|\boversized\b|\bproxy\b|\bcustom\b|\bmetal\b|\bsticker\b|\bsigned\b|\bsigniert\b)/i;
const dollars=v=>/^\d+(?:\.\d{1,2})?$/.test(String(v))?Math.round(Number(v)*100):0;
const setCode=s=>key(s).toUpperCase();
const spelling={
  '151':'scarlet-violet-151','prismatic evolutions':'prismatic-evolutions','journey together':'journey-together',
  'glory of team rocket':'the-glory-of-team-rocket','pokemon card 151':'pokemon-card-151',
  'ruler of the black flame':'ruler-of-the-black-flame','terastal festival':'terastal-festival-ex'
};
function words(row){
  const text=row.title.replace(/\s+/g,' ').trim(),tags=(row.tags||[]).map(String);
  if(qualifiers.test(text))return null;
  return {text,tags};
}
function classify(text){
  if(/\bmaster\s*ball\b/i.test(text))return 'Master Ball';
  if(/\bpok[eé]\s*ball\b.*(?:foil|reverse)/i.test(text))return 'Poké Ball foil';
  if(/\breverse\b|\breverso\b|\binversa\b|\binvers[eé]e\b|反閃|鏡面/i.test(text))return 'Reverse holo';
  if(/\bcosmos\b/i.test(text))return 'Cosmos holo';
  if(/\bnon[- ]?holo\b/i.test(text))return 'Non-holo';
  if(/\b(?:1st edition|erste auflage|edition 1|édition 1)\b/i.test(text))return '1st edition';
  if(/\bholo(?:foil)?\b|\bfoil\b|閃卡/i.test(text))return 'Holo';
  return '';
}
function descriptor(store,p,common){
  const {text,tags}=common;
  if(store.id.startsWith('universe')){
    if(p.product_type!=='Pokémon Single')return;
    const m=text.match(/^(.+?) - (.+?) \(([^)]*)\) \[([\w.]+)-([\w]+)\]$/);
    if(!m)return;
    return {name:m[1],set:m[2],code:m[4],num:m[5]};
  }
  if(store.id==='shiny-ko'){
    const n=text.match(slash);
    if(!/^KOR\s/i.test(text)||!n)return;
    return {name:text.slice(3,n.index).trim(),setPrefix:text.slice(n.index+n[0].length).trim(),num:n[1],den:n[2]};
  }
  if(store.id==='hobby-tw'){
    if(!/^\[Traditional Chinese\]/i.test(text)||p.product_type!=='Single card')return;
    const n=text.match(slash);
    if(!n)return;
    const prefix=text.replace(/^\[Traditional Chinese\]\s*/i,'').split(n[0])[0].trim();
    const named=prefix.split(/\s+\/\s+/);
    const codes=tags.flatMap(t=>{const m=t.match(/^\[([a-z\d-]+)\]/i);return m?[m[1]]:/^(?:SV|M|S)[0-9][a-z0-9]*F$/i.test(t)?[t]:[];});
    const suffix=text.slice(n.index+n[0].length);
    const printedCode=suffix.match(/\b((?:SV|M|S)\d+[a-z0-9]*F)\b/i)?.[1];
    if(printedCode)codes.push(printedCode);
    return {names:named,codeList:codes,num:n[1],den:n[2]};
  }
  if(store.id==='bsa-it'){
    const n=text.match(slash);
    if(!/\s-\sITA\s-\s/i.test(text)||!n||!/\s-\sCarta Pok[eé]mon$/i.test(text)||
       (p.product_type&&p.product_type!=='Carte Pokémon'))return;
    const fields=text.slice(n.index+n[0].length).split(/\s+-\s+/).map(x=>x.trim()).filter(Boolean);
    const expansion=fields.at(-2);if(!expansion)return;
    return {name:text.slice(0,n.index).replace(/^POK[EÉ]MON\s+/i,'').trim(),set:expansion,num:n[1],den:n[2]};
  }
  if(store.id==='mr-de'){
    const n=text.match(slash);
    if(!/\s[–-]\sDeutsch\b/i.test(text)||!n)return;
    const tail=text.slice(n.index+n[0].length).split(/\s+[–-]\s+/).map(x=>x.trim()).filter(Boolean);
    if(!tail[0]||/^Deutsch$/i.test(tail[0]))return;
    return {name:text.slice(0,n.index).trim(),set:tail[0],num:n[1],den:n[2]};
  }
  if(store.id==='neyzer-fr'){
    const m=text.match(/^Carte\s*-\s*(.+?)\s+([A-Za-z0-9.]{2,6})\s+([A-Za-z]*\d+)(?:\/([A-Za-z]*\d+))?\s*-\s*(.+)$/i);
    if(!m||tags.some(t=>/japonais|anglais|cor[ée]en|chinois|italien|allemand/i.test(t)))return;
    return {name:m[1],code:m[2],num:m[3],den:m[4],set:m[5]};
  }
  if(store.id==='rare-nl'){
    const m=text.match(/^(.+?)\s*\(NL\)\s*(\d+)\/(\d+) - (Base Set|Jungle|Fossil) \((?:1st Edition|Unlimited)\) - (?:Normal|Holofoil)$/i);
    if(!m||p.product_type!==m[4])return;
    return {name:m[1],num:m[2],den:m[3],set:m[4]};
  }
  if(store.id==='farol-pt'){
    const n=text.match(slash),exp=tags.find(t=>/^Expansao: [a-z\d.]+$/i.test(t))?.split(': ')[1];
    if(!n||!exp||!tags.includes('PTBR')||p.product_type!=='Carta avulsa Pokémon TCG')return;
    const id=tags.find(t=>t.startsWith(exp+'-')&&number(t.slice(exp.length+1))===number(n[1]));
    if(!id)return;
    return {name:text.slice(0,n.index).replace(/\s*\($/,'').trim(),num:n[1],den:n[2],shopId:id};
  }
}
function quoteVariant(store,p,common,variant){
  if(variant.available!==true)return;
  const value=dollars(variant.price);
  if(!value||value>1000000)return;
  const flavor=variant.title==='Default Title'?'':variant.title||'';
  if(qualifiers.test(flavor))return;
  if(store.id.startsWith('universe')){
    const expected=store.edition==='ko'?'korean':'spanish';
    const matches=text=>[...text.matchAll(languageWords)].map(m=>m[0].toLowerCase());
    const identity=matches(flavor), uses=matches(common.tags.join(' '));
    if(identity.length?identity.some(edition=>edition!==expected):(!uses.includes(expected)||uses.some(edition=>edition!==expected)))return;
  }
  if(store.id==='farol-pt'&&!/-PTBR-/i.test(variant.sku||'')&&!common.tags.some(tag=>/^SKU:.*-PTBR-/i.test(tag)))return;
  const conditionText=[flavor,common.text,common.tags.join(' ')].join(' ');
  const condition=conditionText.match(/\b(?:Near Mint|Excellent|Lightly Played|Moderately Played|Heavily Played|Very Good|Damaged|Mint|Good|NM|LP|MP|HP)\b/i)?.[0]||'';
  let treatment=classify(flavor)||classify(common.text)||(store.id.startsWith('universe')&&
    (/\/ Normal$/i.test(flavor)||common.tags.includes('Normal')&&!common.tags.includes('Reverse-Holo'))?'Standard listing':'');
  if(store.id==='rare-nl')treatment=(common.text.includes('(1st Edition)')?'1st Edition':'Unlimited')+
    ' · '+(common.text.endsWith('Holofoil')?'Holo':'Non-holo');
  if(store.id==='farol-pt'){
    const sku=[variant.sku,...common.tags.filter(tag=>tag.startsWith('SKU:'))].find(s=>/-PTBR-/i.test(s||''));
    treatment={NOR:'Non-holo',HOL:'Holo',REV:'Reverse holo'}[sku?.match(/-([A-Z]+)-PTBR-/i)?.[1]]||treatment;
  }
  // Ambiguous finish is kept explicitly unspecified and shown outside market data.
  return {value,condition,treatment:treatment||'Finish not stated'};
}
function findMatches(desc,index){
  if(!desc?.num)return [];
  const num=number(desc.num),options=index.get(num)||[];
  const names=new Set((desc.names||[desc.name]).map(key).filter(Boolean));
  const exact=options.filter(entry=>{
    if(!entry.names.some(n=>names.has(n)))return false;
    if(desc.den&&entry.den!==number(desc.den))return false;
    const codes=(desc.codeList||[desc.code]).filter(Boolean).map(setCode);
    if(desc.shopId){
      if(!entry.ids.some(id=>key(id)===key(desc.shopId)))return false;
    }else if(desc.catalogSet){
      const set=desc.catalogSet.toLowerCase();
      if(!entry.ids.some(id=>id.toLowerCase().startsWith(set+'-')&&number(id.slice(set.length+1))===num))return false;
    }else if(codes.length){
      const match=codes.some(code=>entry.codes.has(code)||!desc.exactCode&&entry.codes.has(code.replace(/F$/,'')));
      if(!match)return false;
    }else if(desc.set){
      const name=key(desc.set);
      if(!entry.setNames.includes(name)&&entry.slug!==spelling[desc.set.toLowerCase()])return false;
    }else if(desc.setPrefix){
      const lead=key(desc.setPrefix);
      if(!entry.setNames.some(s=>s.length>=5&&lead.startsWith(s))&&
         !Object.entries(spelling).some(([n,slug])=>entry.slug===slug&&lead.startsWith(key(n))))return false;
    }else return false;
    return true;
  });
  return exact.length===1?exact[0].ids:[];
}
function setup(edition,catalog){
  const full=read('cardcorpus/cards-'+catalog+'.json').cards;
  const sets=new Map(read('cardcorpus/sets-'+catalog+'.json').sets.map(s=>[s.id,s]));
  const identity=new Map();
  for(const [id,[set,c]] of Object.entries(read('price-targets-'+edition+'.json'))){
    const slot=set+'/'+c;if(!identity.has(slot))identity.set(slot,[]);identity.get(slot).push(id);
  }
  const index=new Map();
  for(const card of full){
    const ids=identity.get(card.set+'/'+card.id),set=sets.get(card.set),short=card.number?.short;
    if(!ids||!set||!short)continue;
    const num=number(short),den=number(card.number?.printed?.split('/')?.[1]||set.printedTotal);
    const slug=set.id.split('/').at(-1);
    const entry={ids,den,slug,
      names:[key(card.name),key(card.englishName)],
      setNames:[key(set.name),key(set.englishName),key(slug)],
      codes:new Set([setCode(set.code),setCode(set.printedCode),...(slug==='scarlet-violet-151'||slug==='pokemon-151'?['MEW']:[])])};
    if(!index.has(num))index.set(num,[]);
    index.get(num).push(entry);
  }
  return index;
}
const report={editions:{},sources:{}};
fs.mkdirSync(out,{recursive:true});
for(const [edition,catalog] of Object.entries(editions)){
  const index=setup(edition,catalog),records={},targetFile=read('price-targets-'+edition+'.json');
  for(const store of stores.filter(s=>s.edition===edition)){
    const file=path.join(cache,'retail',store.id+'.json');
    if(!fs.existsSync(file))continue;
    const {day,items}=JSON.parse(fs.readFileSync(file,'utf8'));
    let matched=0,offers=0;
    for(const p of items){
      const d=words(p);
      if(!d||typeof p.handle!=='string'||!/^[\p{L}\p{N}_-]{2,220}$/u.test(p.handle))continue;
      const info=descriptor(store,p,d),ids=findMatches(info,index);
      if(!ids.length)continue;
      matched++;
      for(const v of p.variants||[]){
        const quote=quoteVariant(store,p,d,v);
        if(!quote||!Number.isSafeInteger(v.id)||v.id<=0)continue;
        offers++;
        const url=store.host+'/products/'+encodeURIComponent(p.handle)+'?variant='+v.id;
        for(const id of ids)(records[id]??=[]).push([store.label,store.currency,quote.value,day,url,quote.condition,quote.treatment]);
      }
    }
    report.sources[store.id]={name:store.label,edition,day,checked:items.length,matched,offers};
  }
  for(const store of publicStores.filter(s=>s.edition===edition)){
    const file=path.join(cache,'retail',store.id+'.json');
    if(!fs.existsSync(file))continue;
    const {day,items,pages}=JSON.parse(fs.readFileSync(file,'utf8'));
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Array.isArray(items))throw Error('Invalid storefront snapshot: '+store.id);
    const sets=new Set(),unmatched=[];
    let offers=0;
    for(const row of items){
      if(!row.href?.startsWith(store.prefix)||!/^[a-z0-9_-]+\/?$/i.test(row.href.slice(store.prefix.length))||
        !Number.isSafeInteger(row.cents)||row.cents<=0||!row.name)continue;
      const ids=findMatches({...row,exactCode:true},index);
      if(!ids.length){unmatched.push(row.name+' '+row.num+' '+(row.code||row.catalogSet||row.set));continue;}
      offers++;
      const url=new URL(row.href,store.collection).href;
      for(const id of ids){
        sets.add(targetFile[id][0]);
        (records[id]??=[]).push([store.name,store.currency,row.cents,day,url,
          row.condition||'',row.finish==='Comum'?'Non-holo':row.finish||'Finish not stated']);
      }
    }
    report.sources[store.id]={name:store.name,edition,day,collection:store.collection,pages,
      checked:items.length,matched:offers,offers,sets:sets.size,withheld:unmatched.length,
      ...(unmatched.length?{withheldSample:unmatched.slice(0,10)}:{})};
  }
  for(const store of storefronts.filter(s=>s.edition===edition)){
    const lines=store.rows.trim().split('\n'),misses=[];
    let offers=0;
    for(const line of lines){
      const [name,serial,expansion,cents,handle,finish]=line.split('|');
      const [num,den]=serial.split('/');
      const value=Number(cents);
      if(!name||!num||!expansion||!Number.isSafeInteger(value)||value<=0||
        !/^[a-z0-9-]+$/.test(handle))throw Error('Malformed storefront evidence: '+store.id+' '+line);
      const set=store.aliases?.[expansion]||expansion;
      const ids=findMatches({names:[name,store.names?.[handle]],num,den,...(store.match==='code'?{code:expansion}:{set})},index);
      if(!ids.length){misses.push(name+' '+serial+' '+expansion);continue;}
      offers++;
      for(const id of ids)(records[id]??=[]).push([store.name,store.currency,value,store.day,
        store.productBase+handle,'',finish||'Finish not stated']);
    }
    report.sources[store.id]={name:store.name,edition,day:store.day,collection:store.collection,
      checked:lines.length,matched:offers,offers,...(misses.length?{withheld:misses}:{})};
  }
  for(const [id,rows] of Object.entries(reviewed[edition]||{})){
    if(!Object.hasOwn(targetFile,id))throw Error('Unmapped reviewed listing: '+edition+'/'+id);
    (records[id]??=[]).push(...rows);
  }
  for(const id of Object.keys(records)){
    const distinct=[...new Map(records[id].map(row=>[row[4],row])).values()];
    records[id]=distinct.sort((a,b)=>a[1].localeCompare(b[1])||a[2]-b[2]||a[0].localeCompare(b[0])).slice(0,8);
  }
  report.editions[edition]={cards:Object.keys(records).length,offers:Object.values(records).reduce((a,r)=>a+r.length,0)};
  fs.writeFileSync(path.join(out,edition+'.js'),'// In-stock seller asks only; see docs/edition-market.md.\nwindow.CARD_EDITION_RETAIL ??= Object.create(null);\nwindow.CARD_EDITION_RETAIL['+JSON.stringify(edition)+']='+JSON.stringify(records)+';\n');
}
fs.writeFileSync(path.join(root,'docs','edition-retail-coverage.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
