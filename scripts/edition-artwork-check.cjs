const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),ledger=require('../docs/edition-artwork-coverage.json');
const load=(ctx,file)=>vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const spot={de:'ecard2-1',fr:'B2a-001',es:'B2a-001',it:'B2a-001',pt:'swsh4.5sv-SV001',
  ja:'SV11B-001','zh-tw':'SV4a-001'};
const styles=new Map();
const context=vm.createContext({window:{},location:{href:'file:///archive/index.html?edition=nl&lang=nl'},
  localStorage:{getItem(){}},document:{documentElement:{hasAttribute:()=>false},addEventListener(){},querySelector(){},
    currentScript:{src:'file:///archive/collector-i18n.js'}},MutationObserver:class{observe(){}},URL,URLSearchParams,AbortSignal,
  fetch(){throw Error('The four sourced catalogs should load without the live catalog API in this test.');}});
for(const edition of Object.keys(ledger.editions)){
  load(context,'data/edition-artwork/'+edition+'.js');
  const data=context.window.CARD_EDITION_INDEXES[edition],row=ledger.editions[edition];
  assert.equal(data.edition,edition);
  assert.equal(Object.keys(data.scans).length+Object.keys(data.pocket||{}).length,row.supplemental+row.alternateForPrimary);
  assert.equal(Object.keys(data.catalog?.sets||{}).length,row.staticSets);
  const ids=new Set();let pictures=0;
  for(const [setId,set] of Object.entries(data.catalog?.sets||{})){
    assert.equal(set.brief.id,setId);
    assert.equal(set.rows.length,set.brief.cardCount.total);
    for(const [suffix,number,name,face] of set.rows){
      const id=setId+'-'+suffix;
      assert(!ids.has(id),'Duplicate '+id);ids.add(id);
      assert(number&&name&&id.length<=100);
      if(face){assert(/^[a-f0-9]{32}$/.test(face));pictures++;}
    }
  }
  assert.equal(ids.size,row.staticCards);
  assert.equal(pictures,row.staticWithImages);
  assert(Object.values(data.scans).every(id=>/^[a-f0-9]{32}$/.test(id)));
  for(const [id,url] of Object.entries(data.pocket||{})){
    const [set,number]=id.match(/^(.+?)-(\d+)$/).slice(1);
    assert(url.includes('/'+set+'_')||(set.startsWith('P-')&&url.includes('/PROMO-'+set.at(-1)+'/')));
    assert(new RegExp('_(?:0*)'+Number(number)+'_').test(url));
  }
  const representative=spot[edition]||Object.keys(data.scans)[0];
  if(representative&&(data.scans[representative]||data.pocket?.[representative]))styles.set(edition,representative);
}
load(context,'collector-i18n.js');
load(context,'card-artwork.js');
const L=context.window.COLLECTOR_LOCALE,art=context.window.CARD_ARTWORK;
(async()=>{
  await L.ready;
  assert.equal(Object.keys(L.editions).length,12);
  assert(!L.editions.af,'Afrikaans is an interface language, not a printed edition');
  for(const [edition,id] of styles){
    const card={id};
    assert.match(art.image(card,edition,'low'),/^(?:https:\/\/img\.cardcorpus\.com\/s1\/240\/|https:\/\/ptcgp-assets\.centropkmn\.com\/cards\/)/);
    assert.equal(art.image(card,'en'),'');
  }
  const french=art.image({id:'B2a-001'},'fr');
  assert(french.includes('/fr_FR/'));
  assert.notEqual(french,art.image({id:'B2a-001'},'de'));
  const testCard={id:'B2a-001',image:'https://assets.tcgdex.net/fr/tcgp/B2a/001'};
  assert.equal(art.candidates(testCard,'fr').length,2);
  assert.equal(art.candidates(testCard,'ru').length,0);
  for(const selected of ['nl','ru','ko','zh-cn']){
    const options={selected};
    assert.equal((await L.fetchCatalog('cards',options)).length,ledger.editions[selected].staticCards);
    const sets=await L.fetchCatalog('sets',options);
    const set=await L.fetchCatalog('sets/'+sets.find(s=>s.cardCount.total>=25).id,options);
    const card=set.cards.find(c=>c.editionScan.face),detail=await L.fetchCatalog('cards/'+card.id,options);
    assert.equal(detail.name,card.name);
    const matching=await L.fetchCatalog('cards?'+new URLSearchParams({name:'like:'+detail.name}),options);
    assert(matching.some(c=>c.id===card.id));
    assert.match(detail.set.catalogSource,/github\.com\/cardcorpus/);
    assert(art.image(detail,selected).includes('/960/'));
    assert.equal(art.image({...detail,id:'not-in-any-index'},'en'),'');
  }
  await assert.rejects(L.fetchCatalog('sets/SV8a',{selected:'zh-cn'}),/not in the Simplified Chinese catalog/);
  console.log(JSON.stringify({result:'PASS',editions:Object.keys(ledger.editions).length,sampledArtworkPaths:styles.size,
    tests:'Cached edition catalogs; original-language URL isolation; thumbnail vs full scan; Pocket identities; no duplicate card IDs'}));
})().catch(error=>{console.error(error);process.exitCode=1;});
