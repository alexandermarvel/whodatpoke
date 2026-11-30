// Sample ordinary public store collections; never requests checkout or private APIs.
const fs=require('node:fs'),path=require('node:path');
const {setTimeout:pause}=require('node:timers/promises');
const cache=path.resolve(__dirname,'../.artwork-research/editions/retail');
const configs=[
  {id:'universe-ko',host:'https://www.universetcg.com',collection:'pokemon-korean',edition:'ko',currency:'USD',pages:6,label:'Universe TCG'},
  {id:'universe-es',host:'https://www.universetcg.com',collection:'pokemon-spanish',edition:'es',currency:'USD',pages:8,label:'Universe TCG'},
  {id:'shiny-ko',host:'https://shinycardboard4u.com',collection:'all-korean-cards',edition:'ko',currency:'USD',pages:6,label:'ShinyCardboard4u'},
  {id:'hobby-tw',host:'https://www.tcghobby.com',collection:'pokemon-single-cards',edition:'zh-tw',currency:'USD',pages:6,label:'TCGHOBBY'},
  {id:'bsa-it',host:'https://www.bsastore.it',collection:'pokemon-carte-singole-ita',edition:'it',currency:'USD',pages:9,label:'BSA Store'},
  {id:'mr-de',host:'https://mr-collect.de',collection:'mc-cards-pokemon',edition:'de',currency:'EUR',pages:9,label:'Mr. Collect'},
  {id:'neyzer-fr',host:'https://neyzertcg.com',collection:'les-cartes-a-lunite-pokemon-francaise',edition:'fr',currency:'EUR',pages:7,label:'Neyzer TCG'},
  {id:'rare-nl',host:'https://rarecards.nl',collection:'nederlandse-pokemon-kaarten',edition:'nl',currency:'EUR',pages:3,label:'Rarecards'},
  {id:'farol-pt',host:'https://faroltcg.com.br',collection:'cards-avulsos-pokemon-tcg',edition:'pt',currency:'BRL',pages:8,label:'Farol'}
];
module.exports=configs;
if(require.main===module)(async()=>{
  fs.mkdirSync(cache,{recursive:true});
  for(const conf of configs){
    const dest=path.join(cache,conf.id+'.json');
    if(fs.existsSync(dest)&&!process.argv.includes('--refresh'))continue;
    const products=new Map();
    try{
      const base=conf.host+'/collections/'+conf.collection;
      let verifiedCurrency=false;
      for(let page=1;page<=conf.pages;page++){
        const request=async u=>fetch(u,{signal:AbortSignal.timeout(16000),headers:{'User-Agent':'WhoDatPoke-RetailReference/1.0'}});
        const response=await request(base+'/products.json?limit=250&page='+page);
        if([403,429].includes(response.status))throw Error('Provider asked to stop (HTTP '+response.status+')');
        if(!response.ok)throw Error('HTTP '+response.status);
        const rows=(await response.json()).products;
        if(!Array.isArray(rows))throw Error('Not a public Shopify catalog');
        if(!verifiedCurrency&&rows.length){
          // Verify the feed's decimal amount against the same public product's
          // cent amount and its rendered currency, before accepting any row.
          const first=rows.find(row=>row.variants?.length);
          if(!first)break;
          const url=conf.host+'/products/'+encodeURIComponent(first.handle);
          const html=await request(url),json=await request(url+'.js');
          if(!html.ok||!json.ok)throw Error('Currency check failed');
          const product=await json.json(),pageText=await html.text();
          const configured=pageText.match(/Shopify\.currency\s*=\s*\{"active":"([A-Z]{3})"/)?.[1];
          const amount=Math.round(Number(first.variants[0].price)*100);
          if(configured!==conf.currency||product.variants?.[0]?.price!==amount)throw Error('Currency or feed amount changed');
          verifiedCurrency=true;
        }
        let fresh=0;
        for(const row of rows)if(!products.has(row.id)){products.set(row.id,row);fresh++;}
        if(rows.length<250||!fresh)break;
        await pause(750);
      }
      if(!verifiedCurrency)throw Error('No currency evidence');
      const day=new Date().toISOString().slice(0,10);
      fs.writeFileSync(dest,JSON.stringify({day,items:[...products.values()]}));
      console.log(conf.id, conf.currency, products.size);
    }catch(error){console.error(conf.id,error.message);process.exitCode=1;}
    await pause(500);
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
