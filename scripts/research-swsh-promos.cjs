// Cache public printing records once, with a delay and no challenge retries.
const fs=require('node:fs'),path=require('node:path'),dir=path.resolve(__dirname,'../.promo-research');
(async()=>{const catalog=JSON.parse(fs.readFileSync(path.join(dir,'catalog-swshp.json'),'utf8'));let fresh=0;
for(const {id} of catalog.cards){const dest=path.join(dir,'card-'+id+'.json');if(fs.existsSync(dest))continue;const r=await fetch('https://api.tcgdex.net/v2/en/cards/'+id,{headers:{'User-Agent':'WhoDatPoke-EditorialResearch/1.0'}});if(!r.ok)throw Error(id+' HTTP '+r.status+'; stopping');const text=await r.text();const card=JSON.parse(text);if(card.id!==id)throw Error('Card identity mismatch');fs.writeFileSync(dest,text);if(++fresh%25===0)console.log(fresh+' new printing records cached');await new Promise(r=>setTimeout(r,400));}
console.log('Sword & Shield printing cache complete.');})().catch(e=>{console.error(e.message);process.exitCode=1});
