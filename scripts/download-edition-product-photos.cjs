// Resize documented photos for the shelf; don't reconstruct or redraw packaging.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {setTimeout:pause}=require('node:timers/promises');
const root=path.resolve(__dirname,'..');
const jobs=Object.entries(require('../.artwork-research/editions/releases/photos.json'));
const wanted=process.argv.find(arg=>arg.startsWith('--only='))?.slice(7);
const cap=Number(process.argv.find(arg=>arg.startsWith('--limit='))?.slice(8)||jobs.length);
const output=path.join(root,'assets','edition-products');
fs.mkdirSync(output,{recursive:true});
const groups=new Map(),pattern=wanted?new RegExp(wanted):null;
for(const [id,p] of jobs){
  if((pattern&&!pattern.test(id))||fs.existsSync(path.join(root,p.output)))continue;
  const group=id.replace(/^regional-/,'').match(/^[a-z]+/)?.[0]||'other';
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push([id,p]);
}
const ordered=[];
while(ordered.length<cap&&[...groups.values()].some(rows=>rows.length)){
  for(const rows of groups.values())if(rows.length&&ordered.length<cap)ordered.push(rows.shift());
}
const queue=ordered.values();
const finished=[],missing=[],stopped=new Set();
(async()=>{
  await Promise.all(Array.from({length:4},async()=>{
    for(const [id,photo] of queue){
      let failure;
      for(const url of [photo.url,photo.backup].filter(Boolean)){
        const host=new URL(url).host;
        if(stopped.has(host))continue;
        try{
          const r=await fetch(url,{signal:AbortSignal.timeout(10000),headers:{Referer:photo.referrer}});
          if([403,429].includes(r.status))stopped.add(host);
          if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error('HTTP '+r.status);
          const data=Buffer.from(await r.arrayBuffer());
          if(data.length>12000000)throw Error('Oversized photo');
          const pipeline=sharp(data),{width,height,format}=await pipeline.metadata();
          if(width<45||height<45||format==='svg')throw Error('No usable package photo');
          const c=photo.crop;
          if(c&&[c.x,c.y,c.width,c.height].every(Number.isFinite)&&c.x>=0&&c.y>=0&&c.width>0&&c.height>0&&c.x+c.width<100.1&&c.y+c.height<100.1){
            const left=Math.floor(width*c.x/100),top=Math.floor(height*c.y/100);
            pipeline.extract({left,top,width:Math.min(width-left,Math.ceil(width*c.width/100)),height:Math.min(height-top,Math.ceil(height*c.height/100))});
          }
          await pipeline.resize(610,540,{fit:'inside',withoutEnlargement:true}).webp({quality:83}).toFile(path.join(output,id+'.webp'));
          failure=undefined;
          finished.push(id);
          break;
        }catch(error){failure=error.message;}
      }
      if(failure||!finished.includes(id))missing.push([id,failure||'Source paused']);
      await pause(350);
    }
  }));
  console.log(JSON.stringify({optimized:finished.length,missing:missing.length,sample:missing.slice(0,12),stopped:[...stopped]}));
})().catch(error=>{console.error(error);process.exitCode=1;});
