'use strict';
const fs=require('node:fs');
const path=require('node:path');
const P=require('../seo-pages.js');
const root=path.join(__dirname,'..');
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
function readCatalog(file,key){
  const script=read(file);
  const start=script.indexOf('=',script.indexOf('window.'+key))+1;
  return JSON.parse(script.slice(start,script.lastIndexOf(';')));
}

let records;
function catalog(){
  if(!records){
    const cards=readCatalog('data/all-cards-en.js','ALL_CARDS_EN');
    const dex=readCatalog('data/by-pokemon/pokedex.js','POKEMON_CARD_DEX');
    const rarity=readCatalog('data/card-rarity-en.js','CARD_RARITY_EN');
    const artwork=readCatalog('card-artwork-data.js','CARD_ARTWORK_DATA');
    const englishCards=cards.rows.filter(([id])=>artwork.notes.en[id]?.status!=='edition-exception');
    records={sets:cards.sets,cards:new Map(englishCards.map(row=>[row[0],row])),species:new Map(dex.species.map(mon=>[mon.id,mon])),
      rarities:new Map(Object.entries(rarity).flatMap(([label,ids])=>ids.split(' ').map(id=>[id,label]))),artwork:artwork.cards.en};
  }
  return records;
}

function lookup(page){
  const {params:{id,set,pokemon,view},language,edition}=page;
  if(pokemon){
    const mon=catalog().species.get(Number(pokemon));
    return mon?{name:mon.names[language]||mon.names.en,
      image:`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${mon.id}.png`}:{indexable:false};
  }
  if(set&&edition==='en'){
    const match=catalog().sets[set];
    return Object.hasOwn(catalog().sets,set)?{name:match[0]}:{indexable:false};
  }
  if(id&&edition==='en'){
    const card=catalog().cards.get(id);
    if(!card)return {indexable:false};
    const [,name,localId,setId,image]=card;
    const number=localId==='%3F'?'?':localId;
    const setName=catalog().sets[setId]?.[0];
    const restored=catalog().artwork[id];
    return {name:`${name} #${number} ${setName?'· '+setName:''}`.trim(),
      image:restored?.image?new URL(restored.image,P.origin).href:image?`https://assets.tcgdex.net/en/${image}/high.webp`:undefined,
      card:{name,number,rarity:catalog().rarities.get(id),art:restored?.thumb||restored?.image||(image?`https://assets.tcgdex.net/en/${image}/low.webp`:null)},
      relatedSet:setName?{id:setId,name:setName}:undefined};
  }
  if(view==='cards')return {name:page.params.artist||page.params.credit||page.pageName};
  return {};
}

const templates=new Map();
function template(file){
  if(!templates.has(file))templates.set(file,read(file+'.html'));
  return templates.get(file);
}
const tags=(kind,values)=>Object.entries(values).map(([name,content])=>`<meta ${kind}="${name}" content="${esc(content)}">`).join('\n');
function schema(page){
  const website={'@type':'WebSite','@id':P.origin+'/#website',url:P.origin+'/',name:P.brand,inLanguage:Object.keys(P.languages)};
  const webPage={'@type':page.path==='/sets'?'CollectionPage':'WebPage','@id':page.canonical+'#page',url:page.canonical,
    name:page.name,description:page.description,isPartOf:{'@id':website['@id']},inLanguage:page.language};
  const graph=[website,webPage];
  if(page.topic==='quiz'||page.topic==='cardQuiz'){
    graph.push({'@type':'WebApplication',name:page.name,url:page.canonical,applicationCategory:'EducationalApplication',
      isAccessibleForFree:true,operatingSystem:'Any',inLanguage:page.language});
  }
  const ancestors=[];
  const {language,params,relatedSet}=page;
  const parent=route=>[P.resolve(route,new URLSearchParams({lang:language})).pageName,P.publicUrl(route,language)];
  if(params.set||relatedSet)ancestors.push(parent('/sets'));
  if(relatedSet)ancestors.push([relatedSet.name,P.publicUrl('/',language,{set:relatedSet.id,edition:params.edition})]);
  if(params.pokemon)ancestors.push(parent(page.path));
  if(ancestors.length){
    graph.push({'@type':'BreadcrumbList',itemListElement:[...ancestors,[page.name,page.canonical]].map(([name,item],i)=>
      ({'@type':'ListItem',position:i+1,name,item}))});
  }
  return {'@context':'https://schema.org','@graph':graph};
}
function localLinks(html,page){
  return html.replace(/(<a\b[^>]*?\bhref=")([^"#]*)(?=")/gi,(whole,prefix,href)=>{
    if(!href||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href))return whole;
    const url=new URL(href.replace(/&amp;/g,'&'),P.origin);
    const route=P.pathFor(url.pathname);
    if(!Object.hasOwn(P.pages,route))return whole;
    url.pathname=route;
    if(page.language!=='en'&&!url.searchParams.has('lang')&&P.pages[route][1]!=='legal')url.searchParams.set('lang',page.language);
    return prefix+esc(url.pathname+url.search);
  });
}
function render(page){
  const pageMeta={description:page.description,robots:page.indexable?'index, follow, max-image-preview:large':'noindex, follow',
    'twitter:card':page.specificImage?'summary':'summary_large_image','twitter:title':page.title,
    'twitter:description':page.description,'twitter:image':page.image};
  const social={'og:type':'website','og:site_name':P.brand,'og:title':page.title,'og:description':page.description,
    'og:url':page.canonical,'og:locale':page.locale,'og:image':page.image,'og:image:alt':page.name};
  const languageLinks=P.alternates(page).map(([lang,url])=>`<link rel="alternate" hreflang="${lang}" href="${esc(url)}">`).join('\n');
  const head=`<title>${esc(page.title)}</title>\n<link rel="canonical" href="${esc(page.canonical)}">\n${languageLinks}
${tags('name',pageMeta)}\n${tags('property',social)}
${page.indexable?`<script type="application/ld+json">${json(schema(page))}</script>`:''}\n`;
  let html=template(page.file)
    .replace(/<html\b([^>]*?)\blang="[^"]*"/i,`<html$1lang="${page.language}" data-seo-rendered`)
    .replace(/<title[^>]*>[\s\S]*?<\/title>/gi,'')
    .replace(/<meta\s+(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/gi,'')
    .replace(/<link [^>]*rel="(?:canonical|alternate)"[^>]*>/gi,'')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi,'')
    .replace(/<\/head>/i,()=>head+'</head>');
  if(page.file==='index')html=html.replace(/(<h1 id="setTitle">)[^<]*/,(_,tag)=>tag+esc(page.name));
  if(page.card){
    const {name,number,rarity,art}=page.card;
    const details=[page.relatedSet?.name,'#'+number,rarity].filter(Boolean).join(' · ');
    html=html.replace('<div class="empty"><strong>Opening card record…</strong></div>',()=>`<article class="card-record-summary">
      <div><h1>${esc(name)}</h1><p>${esc(details)}</p></div>
      ${art?`<img src="${esc(art)}" alt="${esc(page.name)}" width="245" height="342">`:''}
    </article>`);
  }
  if(page.relatedSet){
    const url=P.publicUrl('/',page.language,{set:page.relatedSet.id,edition:page.params.edition});
    html=html.replace(/<a id="recordSet"[^>]*>[^<]*<\/a>/,()=>`<a id="recordSet" href="${esc(url)}">${esc(page.relatedSet.name)}</a>`)
      .replace('<span id="recordCrumb">Card record</span>',()=>`<span id="recordCrumb">${esc(page.name)}</span>`);
  }
  if(page.file==='pokedex'&&page.params.pokemon&&page.name!==page.pageName)
    html=html.replace('id="nationalDirectory"','id="nationalDirectory" hidden')
      .replace('<section id="speciesRecord" hidden aria-labelledby="speciesName"></section>',
        ()=>`<section id="speciesRecord" aria-labelledby="speciesName"><h1 id="speciesName">${esc(page.name)}</h1><p>${esc(page.description)}</p></section>`);
  if(page.file==='pokemon-cards'&&page.params.pokemon&&page.name!==page.pageName)
    html=html.replace('<h1 id="dexTitle">Cards by Pokémon</h1>',()=>`<h1 id="dexTitle">${esc(page.title.split(' — ')[0])}</h1>`);
  return localLinks(html,page);
}

const mapNames=['pages','sets','dex','cards'];
const xmlHead='<?xml version="1.0" encoding="UTF-8"?>\n';
const xmlNs=' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
function sitemap(name){
  if(name==='index')return xmlHead+`<sitemapindex${xmlNs}>\n`+mapNames.map(id=>`<sitemap><loc>${P.origin}/sitemap-${id}.xml</loc></sitemap>`).join('\n')+'\n</sitemapindex>';
  let urls=[];
  if(name==='pages'){
    urls=Object.keys(P.pages).filter(route=>route!=='/card'&&route!=='/collection').flatMap(route=>
      (P.pages[route][1]==='legal'?['en']:Object.keys(P.languages)).map(lang=>P.publicUrl(route,lang)));
    urls.push(...Object.keys(P.languages).map(lang=>P.publicUrl('/',lang,{view:'cards'})));
  }
  if(name==='sets')urls=Object.keys(catalog().sets).map(set=>P.publicUrl('/','en',{set}));
  if(name==='dex')urls=[...catalog().species.values()].flatMap(({id,count})=>{
    const urls=[P.publicUrl('/pokedex','en',{pokemon:id})];
    if(count>0)urls.push(P.publicUrl('/pokemon-cards','en',{pokemon:id}));
    return urls;
  });
  if(name==='cards')urls=[...catalog().cards.keys()].map(id=>P.publicUrl('/card','en',{id}));
  return xmlHead+`<urlset${xmlNs}>\n`+urls.map(url=>`<url><loc>${esc(url)}</loc></url>`).join('\n')+'\n</urlset>';
}

const routeKey=pathname=>pathname==='/'?'home':pathname.slice(1);
const routeKeys=new Map(Object.keys(P.pages).map(route=>[routeKey(route),route]));
const sitemaps=new Map();
const cache='public, max-age=0, s-maxage=86400, stale-while-revalidate=86400';
function handler(req,res){
  const url=new URL(req.url,'http://localhost');
  const key=url.searchParams.get('seoRoute');
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  const map=/^\/sitemap(?:-(pages|sets|dex|cards))?\.xml$/.exec(url.pathname);
  const mapName=map?(map[1]||'index'):key?.startsWith('sitemap-')?key.slice(8):'';
  if(mapName==='index'||mapNames.includes(mapName)){
    if(!sitemaps.has(mapName))sitemaps.set(mapName,sitemap(mapName));
    res.writeHead(200,{'Content-Type':'application/xml; charset=utf-8','Cache-Control':cache}).end(sitemaps.get(mapName));
    return;
  }
  const visiblePath=P.pathFor(url.pathname);
  const route=Object.hasOwn(P.pages,visiblePath)?visiblePath:routeKeys.get(key);
  const page=P.resolve(route,url.searchParams);
  if(!page){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Page not found');return;}
  const result=P.resolve(route,url.searchParams,lookup(page));
  const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':cache};
  if(!result.indexable)headers['X-Robots-Tag']='noindex, follow';
  res.writeHead(200,headers).end(render(result));
}

module.exports=handler;
