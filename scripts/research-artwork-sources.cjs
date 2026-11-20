// Import only public image identities. Prices, sales and grades are discarded.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),cache=path.join(root,'.artwork-research'),audit=require('../.artwork-research/audit-en.json'),secondary=require('../.artwork-research/secondary-sets-en.json'),directory=[...require('../.artwork-research/scrydex-sets.json'),...require('../.artwork-research/scrydex-pocket-sets.json')];
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'set-artwork.js'),'utf8'),ctx);
const aliases={miscp:'misc',bog:'bp',hgssp:'hsp','tk-ex-latia':'tk1a','tk-ex-latio':'tk1b','tk-ex-m':'tk2b','tk-ex-p':'tk2a','tk-dp-m':'tk3a','tk-dp-l':'tk3b','tk-hs-g':'tk4b','tk-hs-r':'tk4a','tk-bw-e':'tk5b','tk-bw-z':'tk5a','tk-xy-n':'tk6b','tk-xy-sy':'tk6a','tk-xy-w':'tk7a','tk-xy-b':'tk7b','tk-xy-latia':'tk8b','tk-xy-latio':'tk8a','tk-xy-p':'tk9b','tk-xy-su':'tk9a','tk-sm-r':'tk10b','tk-sm-l':'tk10a','ex5.5':'wb1',exu:'ex10',xya:'xya','2011bw':'mcd11','2012bw':'mcd12','2014xy':'mcd14','2015xy':'mcd15','2016xy':'mcd16','2017sm':'mcd17','2018sm':'mcd18','2019sm':'mcd19','2021swsh':'mcd21','2022swsh':'mcd22','2023sv':'mcd23','2024sv':'mcd24','swsh4.5sv':'swsh45sv',cel25cc:'cel25c','swsh12.5gg':'swsh12pt5gg','sm3.5':'sm35','sm7.5':'sm75','30th-c':'me55c'};
Object.assign(aliases,{miscp:'miscp','P-A':'tcgp-PA',B1a:'tcgp-B1a',B2a:'tcgp-B2a'});
const decode=s=>s.replace(/&(?:quot|amp|apos|lt|gt|#39|#x27|#\d+|#x[0-9a-f]+);/gi,x=>({ '&quot;':'"','&amp;':'&','&apos;':"'",'&#39;':"'",'&#x27;':"'",'&lt;':'<','&gt;':'>'}[x]||String.fromCodePoint(x.toLowerCase().startsWith('&#x')?parseInt(x.slice(3),16):parseInt(x.slice(2),10))));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function read(url,file){if(fs.existsSync(file))return fs.readFileSync(file,'utf8');const r=await fetch(url,{signal:AbortSignal.timeout(40000)});if(!r.ok)throw Error('HTTP '+r.status+' '+url);const text=await r.text();if(/captcha|access denied|just a moment|Incapsula/i.test(text.slice(0,1600)))throw Error('Source challenge; stopped '+url);fs.writeFileSync(file,text);await sleep(600);return text;}
function parsePage(html,url){
 const cards=[];for(const m of html.matchAll(/<a\b[^>]*href="(\/pokemon\/cards\/[^\x22]+)"[^>]*>([\s\S]*?)<\/a>/g)){
  const image=m[2].match(/src="(https:\/\/images\.scrydex\.com\/pokemon\/([^/]+)\/medium)"/),label=m[2].match(/<span\b[^>]*>([^<>]+) #([^<>]+)<\/span>/);if(!image||!label)continue;
  cards.push({id:image[2],name:decode(label[1]),number:decode(label[2]),images:{large:image[1].replace('/medium','/large'),small:image[1].replace('/medium','/small')},source:'https://scrydex.com'+decode(m[1]),checklist:url});
 }
 const unique=[...new Map(cards.map(c=>[c.id,c])).values()],raw=html.match(/data-terminal-trigger-json-value="([^\x22]+)"/);let set={};if(raw){try{const d=JSON.parse(decode(raw[1]));set=d.data||d;}catch{}}
 return {set,cards:unique,source:url};
}
(async()=>{
 const result={retrieved:new Date().toISOString(),edition:'en',sets:{},errors:[]};
 for(const set of audit.details.filter(s=>s.missingCards.length||!s.existingSetArtwork)){
  const alias=aliases[set.id]||ctx.window.SET_ARTWORK.sets[set.id]?.secondarySet||set.id,row={catalogName:set.name,secondaryId:alias};
  const github=secondary.find(s=>s.id===alias);
  if(github){const source='https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/'+alias+'.json';try{const data=JSON.parse(await read(source,path.join(cache,'github-'+alias+'.json')));row.github={set:github,source,cards:data.map(c=>({id:c.id,name:c.name,number:c.number,images:c.images}))};}catch(e){result.errors.push({id:set.id,source:'github',error:e.message});}}
  const entry=directory.find(s=>s.id===alias);
  if(entry){try{const html=await read(entry.url,path.join(cache,'scrydex-'+alias+'.html'));row.scrydex=parsePage(html,entry.url);fs.writeFileSync(path.join(cache,'scrydex-'+alias+'.json'),JSON.stringify(row.scrydex));}catch(e){result.errors.push({id:set.id,source:'scrydex',error:e.message});}}
  result.sets[set.id]=row;console.log(set.id+': '+(row.github?.cards.length||0)+' reference cards / '+(row.scrydex?.cards.length||0)+' alternate cards');
 }
 fs.writeFileSync(path.join(cache,'source-catalogs-en.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({sets:Object.keys(result.sets).length,errors:result.errors}));
})().catch(e=>{console.error(e);process.exitCode=1});
