// Strict cross-catalog image matches. Never import a price or use another
// expansion's similarly named Pokémon as a substitute for a missing scan.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'..'),cache=path.join(root,'.artwork-research');
const audit=require('../.artwork-research/audit-en.json'),refs=require('../.artwork-research/source-catalogs-en.json'),ctx={window:{}};
for(const f of ['promo-origin-data.js','set-artwork.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^basic (?=(grass|fire|water|lightning|psychic|fighting|darkness|metal|fairy) energy$)/,'').replace(/[^a-z0-9!?]/g,'');
const number=s=>String(s||'').toUpperCase().replace(/\d+/g,n=>String(Number(n)));
function match(card,source,byNameOnly=false){
 const names=source.filter(c=>norm(c.name)===norm(card.name)),exact=names.filter(c=>number(c.number)===number(card.localId));
 return exact.length===1?{card:exact[0],method:'Exact set, card name and collector number'}:byNameOnly&&names.length===1?{card:names[0],method:'Exact Classic Collection subset and unique card name; catalog CC indices are not printed collector numbers'}:null;
}
const result={retrieved:new Date().toISOString(),edition:'en',cards:{},sets:{},unresolved:[],blocked:[]};
for(const set of audit.details){
 const row=refs.sets[set.id],referenceLists=[...(row?.github?[{kind:'PokemonTCG',set:row.github.set,cards:row.github.cards,source:row.github.source}]:[]),...(row?.scrydex?[{kind:'Scrydex',set:row.scrydex.set,cards:row.scrydex.cards,source:row.scrydex.source}]:[])];
 for(const card of set.missingCards){
  const status=ctx.window.PROMO_ORIGIN_DATA.cards[card.id]?.status;if(status){result.blocked.push({...card,set:set.id,reason:ctx.window.PROMO_ORIGIN_DATA.cards[card.id].reason});continue;}
  const candidates=[];for(const list of referenceLists){const found=match(card,list.cards,set.id==='cel25cc');if(!found?.card.images?.large)continue;candidates.push({provider:list.kind,id:found.card.id,name:found.card.name,number:found.card.number,url:found.card.images.large,source:found.card.source||list.source,sourceSet:row.secondaryId,method:found.method});}
  const existing=ctx.window.PROMO_ORIGIN_DATA.cards[card.id]?.artwork;if(existing?.image&&fs.existsSync(path.join(root,existing.image)))result.cards[card.id]={...card,set:set.id,edition:'en',image:existing.image,thumb:existing.image,candidates,existing:true};
  else if(candidates.length)result.cards[card.id]={...card,set:set.id,edition:'en',candidates};
  else result.unresolved.push({...card,set:set.id,reason:'No unambiguous matching English scan in the checked catalogs'});
 }
 // Same-set representative cards are selected only when no supplied logo
 // exists. Logos of a parent expansion are not mislabeled as a subset's logo.
 const subset=['exu'].includes(set.id),logos=referenceLists.filter(l=>!subset).map(l=>({url:l.set?.images?.logo||l.set?.logo,source:l.source,name:l.set?.name})).filter(x=>x.url);
 if(logos.length)result.sets[set.id]={name:set.name,edition:'en',logos};
}
const extraFile=path.join(cache,'extra-matches-en.json');if(fs.existsSync(extraFile)){const extra=JSON.parse(fs.readFileSync(extraFile));Object.assign(result.cards,extra.cards);result.notes=extra.notes;result.unresolved=result.unresolved.filter(c=>!result.cards[c.id]&&!extra.notes[c.id]);result.blocked.push(...Object.entries(extra.notes).map(([id,n])=>({id,...n})));}
const verifiedScans=require('../data/artwork-manual-matches.json');
for(const [id,scan] of Object.entries(verifiedScans)){
 const set=audit.details.find(s=>s.missingCards.some(c=>c.id===id));
 const card=set?.missingCards.find(c=>c.id===id);
 if(!card||card.name!==scan.name||card.localId!==scan.number)continue;
 const candidate={provider:'Reviewed published card scan',id:String(scan.productId),name:scan.name,number:scan.number,url:scan.url,source:scan.source,sourceSet:set.id,method:scan.printing?`Exact named ${scan.printing} printing`:'Verified card face, English edition and exact collector number'};
 result.cards[id]={...card,set:set.id,edition:'en',candidates:[candidate,...(result.cards[id]?.candidates||[])]};
 result.unresolved=result.unresolved.filter(c=>c.id!==id);
}
fs.writeFileSync(path.join(cache,'resolved-en.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({matchedCards:Object.keys(result.cards).length,logoCandidates:Object.keys(result.sets).length,blocked:result.blocked,unresolved:result.unresolved}));
module.exports={norm,number,match};
