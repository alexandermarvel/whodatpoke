// Read published <img> identities from localized Pocket set checklists.
const fs=require('node:fs'),path=require('node:path');
const {setTimeout:pause}=require('node:timers/promises');
const cache=path.resolve(__dirname,'../.artwork-research/editions');
const read=file=>JSON.parse(fs.readFileSync(path.join(cache,file),'utf8'));
const locales={de:'de_DE',fr:'fr_FR',es:'es_ES',it:'it_IT',pt:'pt_BR',ja:'ja_JP',ko:'ko_KR','zh-tw':'zh_TW'};
const source='https://tcgpocket.centropkmn.com',asset='https://ptcgp-assets.centropkmn.com';
const validSet=/^(?:[ABC]\d+[a-z]?|P-[ABC])$/;
(async()=>{
  for(const [edition,locale] of Object.entries(locales)){
    const out=path.join(cache,'pocket-'+edition+'.json');
    if(fs.existsSync(out)&&!process.argv.includes('--refresh'))continue;
    const cards=read(edition+'-cards.json'),sets=read(edition+'-sets.json').filter(s=>validSet.test(s.id));
    const moves={},errors=[];
    for(const {id} of sets){
      const absent=cards.filter(c=>c.id.startsWith(id+'-')&&!c.image?.startsWith('https://assets.tcgdex.net/'+edition+'/'));
      if(!absent.length)continue;
      const code=/^P-/.test(id)?'promo-'+id.at(-1).toLowerCase():id.toLowerCase();
      try{
        const response=await fetch(source+'/'+locale+'/'+code,{signal:AbortSignal.timeout(15000)});
        if(response.status===429)throw Error('HTTP 429 (pause before retrying)');
        if(!response.ok)throw Error('HTTP '+response.status);
        const html=await response.text(), images=new Map();
        for(const tag of html.matchAll(/<img\b[^>]+>/gi)){
          const url=tag[0].match(/\bsrc="([^"]+)"/)?.[1];
          const alt=tag[0].match(/\balt="([^"]+)"/)?.[1],tip=alt?.match(/\s+#(\d{3,4})$/);
          if(!url?.startsWith(asset+'/cards/')||!tip)continue;
          const [, ,folder,printedLocale,file]=new URL(url).pathname.split('/');
          const match=file?.match(/^([A-Za-z0-9-]+)_(\d{3,4})_[\w.-]+\.png$/);
          const sourceCode=id.startsWith('P-')?'PROMO-'+id.at(-1):id;
          if(printedLocale!==locale||![id,sourceCode].includes(match?.[1])||tip[1]!==match[2]||
            !(folder===sourceCode||folder?.startsWith(id+'_')))continue;
          const previous=images.get(Number(tip[1]));
          images.set(Number(tip[1]),previous===undefined||previous===url?url:null);
        }
        for(const card of absent){
          if(!/^\d+$/.test(card.localId||''))continue;
          const url=images.get(Number(card.localId));
          if(url)moves[card.id]=url.slice(asset.length);
        }
        console.log(edition,id,images.size,absent.filter(c=>moves[c.id]).length+'/'+absent.length);
      }catch(error){
        if(error.message.includes('429'))throw error;
        errors.push([id,error.message]);
      }
      await pause(550);
    }
    fs.writeFileSync(out,JSON.stringify({edition,locale,source,moves,errors},null,2)+'\n');
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
