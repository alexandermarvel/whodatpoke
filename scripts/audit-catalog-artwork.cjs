// Resumable metadata audit: one public checklist request per set, not per card.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'.artwork-research'),ctx={window:{}};
for(const file of ['archive-data.js','set-artwork.js'])vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
fs.mkdirSync(path.join(cache,'sets','en'),{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function json(url){for(let i=0;i<3;i++){const r=await fetch(url,{signal:AbortSignal.timeout(35000)});if(r.ok)return r.json();if(![429,500,502,503,504].includes(r.status)||i===2)throw Error('HTTP '+r.status+' '+url);await sleep(Math.min(30000,Number(r.headers.get('retry-after'))*1000||5000*(i+1)));}}
(async()=>{
 const listFile=path.join(cache,'sets-en.json');if(!fs.existsSync(listFile))fs.writeFileSync(listFile,JSON.stringify(await json('https://api.tcgdex.net/v2/en/sets')));
 const list=JSON.parse(fs.readFileSync(listFile)),ids=[...new Set([...ctx.window.CARD_ARCHIVE.eras.flatMap(e=>e.sets.map(s=>s.id)),...list.map(s=>s.id)])];let cursor=0,done=0;const errors=[];
 await Promise.all(Array.from({length:2},async()=>{while(cursor<ids.length){const id=ids[cursor++],file=path.join(cache,'sets','en',id+'.json');try{if(!fs.existsSync(file)){const old=path.join(root,'.promo-research/catalog-'+id+'.json');const d=fs.existsSync(old)?JSON.parse(fs.readFileSync(old)):await json('https://api.tcgdex.net/v2/en/sets/'+encodeURIComponent(id));fs.writeFileSync(file,JSON.stringify(d));await sleep(600);}}catch(e){errors.push({id,error:e.message});}done++;if(done%20===0)console.log(done+'/'+ids.length+' set checklists audited');}}));
 const sets=ids.map(id=>{const file=path.join(cache,'sets','en',id+'.json');if(!fs.existsSync(file))return null;const d=JSON.parse(fs.readFileSync(file)),a=ctx.window.SET_ARTWORK.sets[id]||{};return {id,name:d.name,total:d.cards.length,metadataLogo:!!d.logo,existingSetArtwork:!!(a.logo||a.logoUrl||a.card?.image||d.logo),missingCards:d.cards.filter(c=>!c.image).map(c=>({id:c.id,localId:c.localId,name:c.name})),logo:d.logo,symbol:d.symbol};}).filter(Boolean);
 const result={audited:new Date().toISOString(),edition:'en',sets:sets.length,cards:sets.reduce((n,s)=>n+s.total,0),missingCardImages:sets.reduce((n,s)=>n+s.missingCards.length,0),setsWithoutArtwork:sets.filter(s=>!s.existingSetArtwork).map(({id,name,total})=>({id,name,total})),errors,details:sets};
 fs.writeFileSync(path.join(cache,'audit-en.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({...result,details:undefined}));
})().catch(e=>{console.error(e);process.exitCode=1});
