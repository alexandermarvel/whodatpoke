// Match the sealed catalog against complete names and reviewed fixed-product inclusions.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
global.window={};
for(const name of ['data/by-pokemon/pokedex','data/all-cards-en','expansion-product-data','product-artwork','promo-origin-data','promo-product-artwork'])
  require(path.join(root,name+'.js'));
const W=window,catalog=require('../.artwork-research/booster-pokedata-products.json');
const canon=value=>String(value||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[’']/g,'')
  .replace(/[‐‑‒–—−]/g,'-').replace(/[^\p{L}\p{N}♀♂]+/gu,' ').trim();
const split=v=>canon(v).split(' ');
const names=new Map();
for(const {id,names:labels} of W.POKEMON_CARD_DEX.species){
  if(!labels.en)continue;
  const parts=split(labels.en);
  if(!names.has(parts[0]))names.set(parts[0],[]);
  names.get(parts[0]).push([id,parts]);
}
function named(title){
  const parts=split(title),found=new Set();
  for(let i=0;i<parts.length;i++){
    for(const [id,name] of names.get(parts[i])||[]){
      if(name.every((word,j)=>word===parts[i+j]))found.add(id);
    }
  }
  return found;
}

const raw=new Map(catalog.map(p=>[p.id,p])), sources=new Map(),selected=new Map();
const official='https://www.pokemon.com/us/pokemon-tcg/product-gallery/';
const reviewed={
  2154:{source:official+'pokemon-tcg-mega-charizard-x-ex-ultra-premium-collection',rank:99},
  1951:{buy:'https://www.tcgplayer.com/product/560625',rank:88,extra:[4,5,6]},
  1523:{rank:69},
  1370:{source:official+'sword-shield-ultra-premium-collection-charizard',rank:78},
  27:{rank:72}
};
const fixedKinds=new Set(['sealed-product','retail-product','deck-insert','starter-deck','retail-box']);
const skip=/\b(?:case|cases|display|unsealed|empty|repack|loose lot|build and battle|build battle|prerelease|language variant|assorted)\b/i;
const dated=s=>{const ms=Date.parse(s);return Number.isFinite(ms)&&ms>Date.UTC(1996,0,1)?new Date(ms).toISOString().slice(0,10):'';};
const allowed=v=>typeof v==='string'&&(/^(?:https:\/\/|assets\/)/).test(v);
function kind(name,fallback){
  const n=canon(name);
  if(n.includes('ultra premium'))return 'upc';
  if(n.includes('super premium'))return 'spc';
  if(n.includes('elite trainer'))return 'etb';
  if(n.includes('premium')&&n.includes('collection'))return 'premium';
  if(/\btin\b/.test(n))return 'tin';
  if(/\b(?:deck|starter set)\b/.test(n))return 'deck';
  if(/\b(?:blister|pin)\b/.test(n))return 'blister';
  if(/\bbooster pack\b/.test(n)||fallback==='BOOSTERPACK')return 'pack';
  return 'collection';
}
const weight={upc:130,spc:122,etb:103,premium:98,tin:75,collection:68,deck:58,blister:45,pack:26};
for(const p of Object.values(W.PROMO_ORIGIN_DATA.products)){
  if(p.photoId&&fixedKinds.has(p.kind)&&(p.source.includes('pokemon.com')||!sources.has(p.photoId)))sources.set(p.photoId,p.source);
}
function upsert({id,title,image,source,date,type,edition},species,relation){
  if(!allowed(image)||!/^https:\/\//.test(source)||!species.size)return;
  const productKey=edition+'/'+id;
  if(!selected.has(productKey))selected.set(productKey,{id,title,image,source,date,type,edition,relations:new Map()});
  const p=selected.get(productKey);
  for(const dex of species){
    const before=p.relations.get(dex);
    p.relations.set(dex,before==='included'||relation==='included'?'included':'featured');
  }
}

const eligible=new Set(['COLLECTIONBOX','SPECIALBOX','SPECIALSET','DECK','STARTERSET','TIN','PINCOLLECTION','BLISTERPACK','ELITETRAINERBOX','BOOSTERPACK','COLLECTIONCHEST']);
for(const p of catalog){
  if(!eligible.has(p.type)||p.tcg!=='Pokemon'||!['ENGLISH','JAPANESE'].includes(p.language)||!p.live||skip.test(canon(p.name)))continue;
  const edition=p.language==='JAPANESE'?'ja':'en';
  const art=W.PRODUCT_CUTOUTS[p.id];
  if(art?.unavailable)continue;
  const r=edition==='en'?reviewed[p.id]:null;
  const title=p.name, type=kind(title,p.type), match=named(title);
  const image=art?.image||W.PROMO_PRODUCT_ARTWORK[p.id]?.image||p.img_url;
  const source=r?.source||sources.get(p.id)||'https://www.pokedata.io/product/'+encodeURIComponent(title);
  const date=dated(p.release_date);
  if(date>'2026-11-29')continue;
  upsert({id:p.id,title,image,source,date,type,edition},match,'featured');
  if(r?.extra)upsert({id:p.id,title,image,source,date,type,edition},new Set(r.extra),'included');
}
const cards=new Map(W.ALL_CARDS_EN.rows.map(row=>[row[0],row[5]]));
for(const [id,card] of Object.entries(W.PROMO_ORIGIN_DATA.cards)){
  if(card.status||id.startsWith('P-A-'))continue;
  const ids=cards.get(id)||[...named(card.name)];
  for(const route of card.routes||[]){
    const p=W.PROMO_ORIGIN_DATA.products[route.product],stock=raw.get(p?.photoId);
    if(!p||!fixedKinds.has(p.kind)||!p.photoId||stock?.language==='JAPANESE'||skip.test(canon(p.name)))continue;
    const image=W.PRODUCT_CUTOUTS[p.photoId]?.image||W.PROMO_PRODUCT_ARTWORK[p.photoId]?.image||stock?.img_url;
    upsert({id:p.photoId,title:stock?.name||p.name,image,source:p.source,date:dated(p.date||stock?.release_date),
      type:kind(p.name,stock?.type),edition:'en'},new Set(ids),'included');
  }
}
for(const set of Object.values(W.EXPANSION_PRODUCT_DATA.sets)){
  for(const p of set.products||[]){
    if(skip.test(canon(p.name))||W.PRODUCT_CUTOUTS[p.id]?.unavailable)continue;
    const ids=new Set((p.promos||[]).filter(c=>!c.sample&&c.cardId).flatMap(c=>cards.get(c.cardId)||[]));
    upsert({id:p.id,title:p.name,image:W.PRODUCT_CUTOUTS[p.id]?.image||p.localImage||p.image,
      source:p.source,date:dated(raw.get(p.id)?.release_date),type:kind(p.name),edition:'en'},ids,'included');
  }
}
const data={en:{},ja:{}},productInfo={};
for(const p of selected.values()){
  for(const [dex,relation] of p.relations){
    const reviewedScore=dex===6&&p.edition==='en'?reviewed[p.id]?.rank||0:0;
    const bonus=Math.min(22,Math.max(0,(Number(p.date.slice(0,4))||1995)-2005));
    const score=weight[p.type]+(relation==='included'?16:0)+bonus+reviewedScore;
    (data[p.edition][dex]??=[]).push({p,relation,score});
  }
}
for(const edition of Object.keys(data)){
  for(const [dex,hits] of Object.entries(data[edition])){
    const copies=new Set();
    data[edition][dex]=hits.sort((a,b)=>b.score-a.score||b.p.date.localeCompare(a.p.date)).filter(({p})=>{
      const name=canon(p.title).replace(/\b(?:pokemon center|with pokemon center stamp)\b/g,'').replace(/ +/g,' ');
      if(copies.has(name))return false;
      copies.add(name);return true;
    }).slice(0,5).map(({p,relation})=>{
      const key=edition+'-'+p.id;
      productInfo[key]=[p.title,p.type,p.image,p.source,p.edition==='en'?(reviewed[p.id]?.buy||''):''];
      return [key,relation];
    });
  }
}
fs.writeFileSync(path.join(root,'data','by-pokemon','products.js'),'// Generated by scripts/build-pokemon-product-spotlight.cjs. No live price claims.\nwindow.POKEMON_PRODUCT_SPOTLIGHT='+JSON.stringify({data,products:productInfo})+';\n');
console.log(JSON.stringify({englishProfiles:Object.keys(data.en).length,japaneseProfiles:Object.keys(data.ja).length,products:Object.keys(productInfo).length}));
