// Cache public catalog and reference documents for editorial source review.
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../.promo-research');fs.mkdirSync(dir,{recursive:true});
const references={svp:'SVP_Black_Star_Promos_(TCG)',mep:'MEP_Black_Star_Promos_(TCG)',swshp:'SWSH_Black_Star_Promos_(TCG)',smp:'SM_Black_Star_Promos_(TCG)',basep:'Wizards_Black_Star_Promos_(TCG)','P-A':'Promo-A_(TCG_Pocket)'};
async function save(url,name){const dest=path.join(dir,name);if(fs.existsSync(dest))return;const r=await fetch(url,{headers:{'User-Agent':'WhoDatPoke-EditorialResearch/1.0'}});if(!r.ok)throw Error(`${new URL(url).host} HTTP ${r.status}; stopping, no retries`);const text=await r.text();if(/captcha|access denied|just a moment|Incapsula|Request unsuccessful/i.test(text.slice(0,2000)))throw Error('Source verification challenge; stopping');fs.writeFileSync(dest,text);console.log(name+' '+text.length);}
(async()=>{for(const set of Object.keys(references)){await save('https://api.tcgdex.net/v2/en/sets/'+set,'catalog-'+set+'.json');await new Promise(r=>setTimeout(r,500));}
await save('https://www.pokedata.io/api/products','products.json');
// Bulbapedia declined automated downloads. Do not retry or bypass its challenge.
// Pokemon.com also serves a challenge to direct downloads; use its indexed official announcements for editorial verification.
await save('https://www.serebii.net/tcgpocket/promo-a/','pocket-checklist.html');
await save('https://pokemongohub.net/post/guide/how-to-get-all-promo-cards/','pocket-guide.html');
for(const id of ['svp-204','svp-044','svp-051','svp-159','svp-173','mep-009','P-A-014','P-A-008','swshp-SWSH260']){await save('https://api.tcgdex.net/v2/en/cards/'+id,'card-'+id+'.json');await new Promise(r=>setTimeout(r,250));}
await save('https://www.serebii.net/tcgpocket/events.shtml','pocket-events.html');
const eventIndex=path.join(dir,'pocket-event-index.json');if(fs.existsSync(eventIndex))for(const event of JSON.parse(fs.readFileSync(eventIndex,'utf8')).filter(e=>!e.duration.includes('2026')&&!/November|December/.test(e.duration.split('2025')[0])&&/Drop|Wonder Pick|Starter Deck|Special Missions 2025|New Year/.test(e.name)&&! /Part 2/.test(e.name))){await save(event.url,'event-'+event.url.split('/').at(-1)+'.html');await new Promise(r=>setTimeout(r,500));}
})().catch(e=>{console.error(e.message);process.exitCode=1});
