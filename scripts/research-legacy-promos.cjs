// Cache anonymous public references once. Stop at access challenges; no bypasses.
const fs=require('node:fs'),path=require('node:path'),dir=path.resolve(__dirname,'../.promo-research');fs.mkdirSync(dir,{recursive:true});
async function save(url,name){const dest=path.join(dir,name);if(fs.existsSync(dest))return;const r=await fetch(url,{headers:{'User-Agent':'WhoDatPoke-EditorialResearch/1.0'}});if(!r.ok)throw Error(`${new URL(url).host} HTTP ${r.status}; stopping`);const s=await r.text();if(/captcha|access denied|just a moment|Incapsula|Request unsuccessful/i.test(s.slice(0,2500)))throw Error('Source challenge; stopping');fs.writeFileSync(dest,s);console.log(name+' '+s.length);await new Promise(r=>setTimeout(r,500));}
(async()=>{
 for(const set of ['np','hgssp','dpp','bwp','xyp'])await save('https://api.tcgdex.net/v2/en/sets/'+set,'catalog-'+set+'.json');
 await save('https://tcgpromos.com/sets/basep','legacy-tcgpromos-basep.html');
 for(const set of ['basep','np','hgssp','dpp','bwp'])for(const {id} of JSON.parse(fs.readFileSync(path.join(dir,'catalog-'+set+'.json'),'utf8')).cards)await save('https://api.tcgdex.net/v2/en/cards/'+id,'card-'+id+'.json');
 for(const [url,name] of [['https://pokumon.com/wizards-of-the-coast-pokemon-leagues/','legacy-pokumon-leagues.html'],['https://pokumon.com/wizards-illustration-contests/','legacy-pokumon-contests.html'],['https://tcgpromos.com/cards/pokemon-basep-13','legacy-tcgpromos-basep13.html']])await save(url,name);
})().catch(e=>{console.error(e.message);process.exitCode=1});
