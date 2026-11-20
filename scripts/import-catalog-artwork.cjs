// Download exact reference images, validate their bytes, and retain source links.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'.artwork-research'),resolved=require('../.artwork-research/resolved-en.json'),dest=path.join(root,'assets/card-artwork/en'),setDest=path.join(root,'assets/set-artwork/en');
fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(setDest,{recursive:true});
const reportFile=path.join(cache,'image-downloads.json'),report=fs.existsSync(reportFile)?JSON.parse(fs.readFileSync(reportFile)):{};
const rejections=require('../data/artwork-image-rejections.json');
const safe=id=>id.replace(/[^a-zA-Z0-9_-]/g,c=>'_'+c.codePointAt(0).toString(16)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function fetchImage(url){for(let attempt=0;attempt<2;attempt++){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(r.ok){const b=Buffer.from(await r.arrayBuffer()),meta=await sharp(b).metadata();if(!meta.width||!meta.height||meta.width<40||meta.height<8)throw Error('Invalid identification image');return {bytes:b,meta};}if(![429,500,502,503,504].includes(r.status)||attempt)throw Error('HTTP '+r.status);await sleep(Math.min(15000,Number(r.headers.get('retry-after'))*1000||4000));}}
(async()=>{
 const jobs=[...Object.entries(resolved.sets).map(([id,s])=>({id,kind:'set',candidates:s.logos})),...Object.entries(resolved.cards).filter(([,c])=>!c.existing).map(([id,c])=>({id,kind:'card',candidates:c.candidates}))];let cursor=0,done=0;
 await Promise.all(Array.from({length:3},async()=>{while(cursor<jobs.length){const job=jobs[cursor++],key=job.kind+':en:'+job.id,prior=report[key],image='assets/'+(job.kind==='card'?'card-artwork':'set-artwork')+'/en/'+safe(job.id)+'.webp',thumb='assets/card-artwork/en/'+safe(job.id)+'-thumb.webp';
  if(!prior?.image||rejections[prior.original]||!fs.existsSync(path.join(root,prior.image))){let success=false;const failures=[];for(const candidate of job.candidates){try{if(rejections[candidate.url])throw Error(rejections[candidate.url]);if(prior?.failures?.some(f=>f.url===candidate.url&&f.error==='HTTP 403'))throw Error('HTTP 403');const {bytes,meta}=await fetchImage(candidate.url);if(job.kind==='card'&&(meta.height/meta.width<1.05||meta.height/meta.width>1.8))throw Error('Unexpected card aspect ratio '+meta.width+'x'+meta.height);
    await sharp(bytes).resize({width:job.kind==='card'?1000:650,height:job.kind==='card'?1400:320,fit:'inside',withoutEnlargement:true}).webp({quality:94,alphaQuality:100}).toFile(path.join(root,image));
    if(job.kind==='card')await sharp(bytes).resize({width:245,height:342,fit:'inside',withoutEnlargement:true}).webp({quality:88,alphaQuality:100}).toFile(path.join(root,thumb));
    report[key]={image,...(job.kind==='card'?{thumb}:{}),original:candidate.url,source:candidate.source,provider:candidate.provider||'Set catalog',sourceId:candidate.id,sourceNumber:candidate.number,sourceSet:candidate.sourceSet,method:candidate.method,width:meta.width,height:meta.height};success=true;break;
   }catch(e){failures.push({url:candidate.url,error:e.message});}await sleep(100);}
   if(!success)report[key]={failures};await sleep(150);
  }
  done++;if(done%50===0){fs.writeFileSync(reportFile,JSON.stringify(report,null,2));console.log(done+'/'+jobs.length+' artwork files reviewed');}
 }}));
 fs.writeFileSync(reportFile,JSON.stringify(report,null,2));console.log(JSON.stringify({jobs:jobs.length,ready:Object.values(report).filter(x=>x.image).length,failures:Object.entries(report).filter(([,x])=>!x.image).map(([id,x])=>({id,failures:x.failures}))}));
})().catch(e=>{console.error(e);fs.writeFileSync(reportFile,JSON.stringify(report,null,2));process.exitCode=1});
