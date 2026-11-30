// One public TCGdex card-list request per edition. Caches stay out of Git.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'.artwork-research','editions');
const sandbox={window:{},URL,location:{href:'http://localhost/'},localStorage:{getItem(){}},
  MutationObserver:class{observe(){}},
  document:{documentElement:{hasAttribute:()=>false},addEventListener(){},querySelectorAll:()=>[]}};
vm.runInNewContext(fs.readFileSync(path.join(root,'collector-i18n.js'),'utf8'),sandbox);
const editions=Object.keys(sandbox.window.COLLECTOR_LOCALE.editions);
fs.mkdirSync(cache,{recursive:true});
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function listing(edition,type){
  const file=path.join(cache,edition+'-'+type+'.json');
  if(fs.existsSync(file)&&!process.argv.includes('--refresh'))return JSON.parse(fs.readFileSync(file,'utf8'));
  const response=await fetch('https://api.tcgdex.net/v2/'+edition+'/'+type,{signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw Error('HTTP '+response.status+' for '+edition+'/'+type);
  const body=await response.json();
  if(!Array.isArray(body)||body.some(row=>typeof row?.id!=='string'))throw Error('Invalid API listing: '+edition+'/'+type);
  fs.writeFileSync(file,JSON.stringify(body));
  await pause(350);
  return body;
}
(async()=>{
  const counts={};
  for(const edition of editions){
    try{
      const sets=await listing(edition,'sets'),cards=await listing(edition,'cards');
      const missing=cards.filter(c=>!c.image?.startsWith('https://assets.tcgdex.net/'+edition+'/'));
      const ids=sets.map(s=>s.id).sort((a,b)=>b.length-a.length);
      const bySet={};
      for(const card of missing){const set=ids.find(id=>card.id.startsWith(id+'-'))||'(unknown)';bySet[set]=(bySet[set]||0)+1;}
      counts[edition]={sets:sets.length,cards:cards.length,missing:missing.length,bySet};
      console.log(edition,JSON.stringify({...counts[edition],bySet:undefined}));
    }catch(error){
      counts[edition]={error:error.message};
      console.error(edition,error.message);
      if(error.message.includes('HTTP 429'))break;
    }
  }
  fs.writeFileSync(path.join(cache,'audit.json'),JSON.stringify(counts,null,2)+'\n');
  if(editions.some(edition=>!counts[edition]||counts[edition].error))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
