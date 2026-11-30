// Download the publicly published CC BY 4.0 CardCorpus index, not the full image collection.
const fs=require('node:fs'),path=require('node:path');
const {setTimeout:pause}=require('node:timers/promises');
const cache=path.resolve(__dirname,'../.artwork-research/editions/cardcorpus');
const base='https://raw.githubusercontent.com/cardcorpus/pokemon-card-dataset/main/v1/';
const catalogs=['english','german','french','spanish','italian','portuguese','japanese','korean','zh-hans','zh-hant','russian','dutch'];
fs.mkdirSync(cache,{recursive:true});
(async()=>{
  for(const url of ['index.json',...catalogs.flatMap(c=>['sets/'+c+'.json','cards/'+c+'.json'])]){
    const file=path.join(cache,url.replace('/','-'));
    if(fs.existsSync(file)&&!process.argv.includes('--refresh'))continue;
    const response=await fetch(base+url,{signal:AbortSignal.timeout(60000)});
    if(!response.ok)throw Error(url+' HTTP '+response.status);
    const body=await response.json();
    if(!(url==='index.json'?body.pictures:Array.isArray(body.cards||body.sets)))throw Error('Invalid source data: '+url);
    fs.writeFileSync(file,JSON.stringify(body));
    console.log(url,body.cards?.length||body.sets?.length||body.version);
    await pause(350);
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
