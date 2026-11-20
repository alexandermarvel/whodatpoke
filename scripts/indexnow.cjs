'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {origin,pathFor,resolve}=require('../seo-pages.js');
const keyPath='/b6ce3fb3e9494b5da5428ebc627541b9.txt';
const keyLocation=new URL(keyPath,origin);

async function main(){
  const inputs=process.argv.slice(2);
  const verifyOnly=inputs.length===1&&inputs[0]==='--verify';
  if(!verifyOnly&&(!inputs.length||inputs.length>100)){
    throw Error('Usage: node scripts/indexnow.cjs --verify, or supply 1–100 changed public URLs.');
  }
  const urlList=verifyOnly?[]:[...new Set(inputs.map(input=>{
    const url=new URL(input,origin);
    const page=resolve(pathFor(url.pathname),url.searchParams);
    if(url.origin!==origin||url.username||url.password||!page?.indexable){
      throw Error('URL is outside the public page routes: '+input);
    }
    return page.canonical;
  }))];
  const key=(await fs.readFile(path.join(__dirname,'..',keyPath.slice(1)),'utf8')).trim();
  const published=await fetch(keyLocation,{redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!published.ok||(await published.text()).trim()!==key)throw Error('Publish the matching key file at '+keyLocation.href+' before submitting.');
  if(verifyOnly){console.log('IndexNow key verified at '+keyLocation.href);return;}
  const response=await fetch('https://api.indexnow.org/indexnow',{
    method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host:keyLocation.host,key,keyLocation:keyLocation.href,urlList}),
    signal:AbortSignal.timeout(12000)
  });
  if(response.status!==200&&response.status!==202)throw Error('IndexNow returned HTTP '+response.status+'.');
  console.log(`IndexNow accepted ${urlList.length} URLs (HTTP ${response.status}${response.status===202?', key validation pending':''}).`);
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
