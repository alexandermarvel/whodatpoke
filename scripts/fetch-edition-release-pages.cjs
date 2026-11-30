const fs=require('node:fs'),path=require('node:path');
const {pages}=require('./edition-release-sources.cjs');
const dir=path.resolve(__dirname,'../.artwork-research/editions/releases');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const work=Object.entries(pages).filter(([key])=>process.argv.includes('--refresh')||!fs.existsSync(path.join(dir,key+'.html'))).values();
  await Promise.all(Array.from({length:3},async()=>{
    for(const [name,url] of work){
      try{
        const r=await fetch(url,{signal:AbortSignal.timeout(25000)});
        if(!r.ok||r.url.includes('challenge'))throw Error('HTTP '+r.status);
        const html=await r.text();
        if(/<title>.*(?:Just a moment|Access Denied)/i.test(html))throw Error('Provider served a challenge');
        fs.writeFileSync(path.join(dir,name+'.html'),html);
        console.log(name,html.length);
      }catch(error){console.warn(name,error.message);}
    }
  }));
})().catch(error=>{console.error(error);process.exitCode=1;});
