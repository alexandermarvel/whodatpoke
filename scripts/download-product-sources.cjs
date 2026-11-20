// Retain the exact catalog images locally for cutout preparation and provenance.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'expansion-product-data.js'),'utf8'),context);
const items=[...new Map(Object.values(context.window.EXPANSION_PRODUCT_DATA.sets).flatMap(s=>s.products || []).map(p=>[p.id,p])).values()]
  .filter(p=>!p.localImage || !fs.existsSync(path.join(root,p.localImage)));
(async()=>{const dir=path.join(root,'assets/products/source');fs.mkdirSync(dir,{recursive:true});let cursor=0,done=0;const failed=[];
await Promise.all(Array.from({length:6},async()=>{while(cursor<items.length){const p=items[cursor++],dest=path.join(dir,p.id+'.webp');try{if(!fs.existsSync(dest)){let response;for(let attempt=0;attempt<3;attempt++){response=await fetch(p.image,{signal:AbortSignal.timeout(30000)});if(response.ok)break;}if(!response.ok)throw Error('HTTP '+response.status);fs.writeFileSync(dest,Buffer.from(await response.arrayBuffer()));}}catch(e){failed.push({id:p.id,name:p.name,error:e.message});}done++;if(done%25===0)console.log('Source images checked: '+done+'/'+items.length);}}));
console.log(JSON.stringify({total:items.length,failed}));if(failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
