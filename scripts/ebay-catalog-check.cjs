'use strict';
// Checks committed catalogs, plus cached TCGdex snapshots when available.
// This does not contact eBay or create affiliate traffic.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const window={};
const context=vm.createContext({window,URL});
const read=(file)=>fs.readFileSync(path.join(root,file),'utf8');
const run=(file)=>vm.runInContext(read(file),context,{filename:file});
run('ebay-search.js');
run('data/card-acquisition.js');
run('data/all-cards-en.js');

const editions={
  en:['English','Charizard'], de:['German','Glurak'], fr:['French','Dracaufeu'],
  es:['Spanish','Charizard'], it:['Italian','Charizard'], pt:['Portuguese','Charizard'],
  ja:['Japanese','リザードン'], ko:['Korean','리자몽'], 'zh-cn':['Chinese','喷火龙'],
  'zh-tw':['Chinese','噴火龍'], ru:['Russian','Чаризард'], nl:['Dutch','Charizard'],
};
const {card}=window.EBAY_SEARCH;
const checkedPages=['index.html','pokemon-cards.html','card.html'];
for(const file of checkedPages){
  const source=read(file);
  const ebay=source.indexOf('src="ebay-search.js"'),view=source.indexOf('src="card-view.js"');
  assert(ebay>=0&&ebay<view,`${file} loads the shared eBay helper before the renderer`);
}
const optionalJson=file=>{
  try{return JSON.parse(read(file));}
  catch(error){if(error.code==='ENOENT')return [];throw error;}
};
const report={};
for(const [edition,[language,name]] of Object.entries(editions)){
  const sample={id:'sample-12',name,localId:'012',set:{id:'sample',name:'Sample',cardCount:{official:100}}};
  for(const grade of ['market','psa10','tag10','cgcPristine10','bgsBlack10']){
    const url=new URL(card(sample,edition,0,grade));
    assert.equal(url.hostname,'www.ebay.com');
    assert.equal(url.searchParams.get('Language'),language);
    assert(url.searchParams.get('_nkw').startsWith(name));
    assert.equal(url.searchParams.get('LH_ItemCondition'),grade==='market'?'4000':'2750');
    assert.match(url.searchParams.get('campid'),/^\d{10}$/);
  }

  const folder='.artwork-research/editions/';
  const cached=optionalJson(folder+edition+'-cards.json');
  const sets=new Map(optionalJson(folder+edition+'-sets.json').map(set=>[set.id,set]));
  const actual=new Map();
  if(edition==='en'){
    const snapshot=window.ALL_CARDS_EN;
    for(const [id,n,localId,setId,image] of snapshot.rows){
      actual.set(id,{id,name:n,localId,set:sets.get(setId)||{id:setId,name:snapshot.sets[setId]?.[0]},image});
    }
  }else{
    run('data/edition-artwork/'+edition+'.js');
    const local=window.CARD_EDITION_INDEXES[edition].catalog?.sets||{};
    for(const {brief,rows} of Object.values(local))for(const [id,localId,n] of rows){
      const record={id:brief.id+'-'+id,localId,name:n,set:brief};
      actual.set(record.id,record);
    }
  }
  for(const brief of cached){
    if(actual.has(brief.id))continue;
    const setId=brief.localId&&brief.id.endsWith('-'+brief.localId)?brief.id.slice(0,-brief.localId.length-1):brief.id.slice(0,brief.id.lastIndexOf('-'));
    actual.set(brief.id,{...brief,set:sets.get(setId)||{id:setId}});
  }
  let physical=0,digital=0;
  for(const record of actual.values()){
    const digitalSet=Object.hasOwn(window.CARD_ACQUISITION_DATA.digital,record.set.id)||
      /(?:^|\/)tcgp\//i.test(record.image||'')||/^P-[AB]$/.test(record.set.id);
    const href=card(record,edition);
    if(digitalSet){assert.equal(href,'',edition+': Pocket card '+record.id);digital++;continue;}
    assert(href,edition+': missing listing search for '+record.id);
    const p=new URL(href).searchParams;
    assert.equal(p.get('Language'),language);
    assert(p.get('_nkw').includes('-keychain'));
    assert(p.get('_nkw').includes('-"credit card"'));
    assert.match(p.get('campid'),/^\d{10}$/);
    physical++;
  }
  report[edition]={physical,digital};
}
for(const [edition,counts] of Object.entries(report))console.log(edition+': '+counts.physical+' physical records checked; '+counts.digital+' digital skipped');
console.log('PASS: all '+Object.keys(editions).length+' editions; '+Object.values(report).reduce((sum,row)=>sum+row.physical,0).toLocaleString('en-US')+' physical records.');
