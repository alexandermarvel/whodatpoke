// Read the published HTML collection pages, not store APIs or checkout.
const fs=require('node:fs'),path=require('node:path');
const {setTimeout:delay}=require('node:timers/promises');
const directory=path.resolve(__dirname,'../.artwork-research/editions/retail');
const entities={amp:'&',apos:"'",quot:'"',lt:'<',gt:'>',nbsp:' ',euro:'€',rsquo:'’'};
const decode=s=>String(s||'').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(original,x)=>{
  if(x[0]!=='#')return entities[x.toLowerCase()]??original;
  const v=x[1].toLowerCase()==='x'?parseInt(x.slice(2),16):Number(x.slice(1));
  return v>0&&v<=0x10ffff?String.fromCodePoint(v):original;
});
const clean=s=>decode(String(s||'').replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();
const normalizedNumber=s=>s.toUpperCase().replace(/\d+/g,n=>String(Number(n)));
const slices=(html,pattern)=>[...html.matchAll(pattern)].map(m=>m[0]);
const serial=/^(.+?)\s*(?:[-–—]\s*)?([a-z]{0,5}\d+)\/([a-z]{0,5}\d+)(?!\w)(.*)$/i;
const pricePattern=/\d+(?:[.\s]\d{3})*,\d{2}/;
const amount=s=>{
  const n=String(s||'').match(pricePattern)?.[0];
  return n?Number(n.replace(/[.,\s]/g,'')):0;
};
const graded=/\b(?:PSA|CGC|BGS|SGS|SFG|PCA|CGS|TAG|slab|gradée?|graded|jumbo|proxy|custom)(?:\s|$)/i;
const finishOf=s=>{
  const v=clean(s).toLowerCase();
  if(/master\s*ball/.test(v))return 'Master Ball foil';
  if(/pok[ée]\s*ball/.test(v))return 'Poké Ball foil';
  if(/reverse|revers[oa]|invers[ée]/.test(v))return 'Reverse holo';
  if(/non[ -]?holo|^(?:normal|standard|comum)$/.test(v))return 'Non-holo';
  if(/holo/.test(v))return 'Holo';
  if(/^foil$/.test(v))return 'Foil';
  return '';
};
const conditionOf=s=>({NM:'Near Mint',M:'Mint',LP:'Lightly played',SP:'Slightly played',
  MP:'Moderately played',HP:'Heavily played',DM:'Damaged',DMG:'Damaged'})[s]||'';

function campina(html){
  return slices(html,/<article class="product-tile\b[^>]*>[\s\S]*?<\/article>/g).flatMap(tile=>{
    if(!/<span title="Português"[^>]*>PT<\/span>/.test(tile)||/pré-venda|esgotado/i.test(clean(tile)))return [];
    const a=tile.match(/<a aria-label="([^"]+)"[^>]* href="(\/produto\/[a-z0-9-]+)"/);
    const title=clean(tile.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]);
    if(!a||clean(a[1])!==title||graded.test(title)||
        !slices(tile,/<button\b[^>]*>/g).some(b=>b.includes('title="Adicionar ao carrinho"')&&!/\sdisabled\b/.test(b)))return [];
    const card=title.match(serial);
    if(!card||card[4].trim())return [];
    const scan=tile.match(/https%3A%2F%2Fcdn\.tcgcampina\.com\.br%2Fcartas%2Fpt%2F[a-z0-9.-]+%2F([a-z0-9.-]+)%2F([a-z0-9!.-]+)%2F(?:low|high)\.webp/i);
    const set=clean(tile.match(/<p\b[^>]* title="([^"]+)"[^>]*>/)?.[1]);
    if((!scan&&!set)||(scan&&normalizedNumber(scan[2])!==normalizedNumber(card[2])))return [];
    // Use the listed non-Pix item price; do not turn a payment discount into a generic quote.
    const cents=amount(tile.match(/R\$\s*([\d.,]+)(?:<!--[^>]*-->)?\s*<span[^>]*>no cartão<\/span>/)?.[1]||
      tile.match(/<p class="col-start-1">R\$\s*([\d.,]+)(?:<!--[^>]*-->)?\s*<\/p>/)?.[1]);
    if(!cents)return [];
    const variant=clean(tile.match(/title="Variante: ([^"]+)"/)?.[1]);
    const condition=conditionOf(tile.match(/title="(?:NM|M|LP|SP|MP|HP|DMG?) - [^"]+"[^>]*>([A-Z]+)<\/span>/)?.[1]);
    return [{name:card[1].trim(),num:card[2],den:card[3],catalogSet:scan?.[1],set,cents,
      href:a[2],condition,finish:finishOf(variant)||variant}];
  });
}

function pivas(html){
  return slices(html,/<article class="product">[\s\S]*?<\/article>/g).flatMap(tile=>{
    if(!/<span class="tag">CARTA AVULSA<\/span>/.test(tile)||
        !/<small>[1-9]\d* unidade(?:s)? disponíve(?:l|is)<\/small>/.test(tile))return [];
    const meta=clean(tile.match(/<div class="product-meta">([\s\S]*?)<\/div>/)?.[1]);
    const m=meta.match(/^(.+?)\s+•\s+Português$/i);
    const a=tile.match(/<h3><a href="(\/produto\/[a-z0-9-]+)">([\s\S]*?)<\/a><\/h3>/);
    if(!m||!a||graded.test(clean(a[2])))return [];
    const card=clean(a[2]).match(serial);
    if(!card||!/^\s*[–—-]\s+\S/.test(card[4]))return [];
    const label=m[1].replace(/^(?:Escarlate e Violeta|Megaevolução)\s*[:–—-]\s*/i,'');
    const cents=amount(tile.match(/<strong>R\$\s*([\d.,]+)<\/strong>/)?.[1]);
    const condition=conditionOf(clean(tile.match(/<p class="condition">([\s\S]*?)<\/p>/)?.[1]).match(/^([A-Z]+)\b/)?.[1]);
    return cents?[{name:card[1].trim(),num:card[2],den:card[3],set:label,cents,href:a[1],condition,finish:''}]:[];
  });
}

function ecrin(html){
  return slices(html,/<li class="omd-boutique__vignette"[^>]*>[\s\S]*?<\/li>/g).flatMap(tile=>{
    if(!/<span class="omd-boutique__dispo[^"]*">\s*En stock\s*<\/span>/.test(tile)||/omd-boutique__[a-z_-]*grade/i.test(tile))return [];
    const meta=clean(tile.match(/<span class="omd-boutique__meta">([\s\S]*?)<\/span>/)?.[1]);
    const id=meta.match(/^([A-Z0-9.-]+)\s*·\s*([A-Z]*\d+[a-z]?)$/i);
    const a=tile.match(/<a class="omd-boutique__nom" href="(\/shop\/[a-z0-9-]+)">([\s\S]*?)<\/a>/);
    const title=clean(a?.[2]);
    if(!id||!a||graded.test(title))return [];
    let [,code,num]=id;
    code=({SWSHP:'PR-SW',SVP:'PR-SV',CZ:'CRZ'})[code]||code;
    const card=title.match(serial);
    if(card&&normalizedNumber(num)!==normalizedNumber(card[2]))return [];
    const den=card&&!/^PR-|^MEP$/.test(code)?card[3]:null;
    let name=card?card[1].trim():title.replace(/\s*\([A-Za-z0-9.-]+ [A-Za-z0-9]+\)$/,'').trim();
    const suffix=card?card[4]:name.match(/\s+(?:Reverse|Holo(?:graphique)?|Normale?)$/i)?.[0]||'';
    if(!card){
      if(suffix)name=name.slice(0,-suffix.length).trim();
      const numberAtEnd=name.match(/^(.+?)\s+([a-z]*\d+[a-z]?)$/i);
      if(numberAtEnd&&normalizedNumber(numberAtEnd[2])===normalizedNumber(num))name=numberAtEnd[1];
    }
    const cents=amount(tile.match(/<span class="oe_currency_value">([\d,.\s]+)<\/span>(?:\s|&nbsp;)*€/u)?.[1]);
    return cents&&name?[{name,num,den,code,cents,href:a[1],condition:'',finish:finishOf(suffix)}]:[];
  });
}

function grands(html){
  return html.split('<div class="rounded-2xl bg-cream shadow-sm flex h-full flex-col overflow-hidden p-0">').slice(1).flatMap(tile=>{
    if(!/<span[^>]*>\s*En stock\s*<\/span>/.test(tile))return [];
    const a=tile.match(/<a\b[^>]*href="(\/[a-z0-9-]+)"[^>]*>\s*<h4\b[^>]*>([\s\S]*?)<\/h4>\s*<\/a>/);
    const title=clean(a?.[2]), heading=title.match(/^(.+?)\s+—\s+.+?\s+—\s+Français$/i);
    if(!a||!heading||graded.test(title))return [];
    const meta=clean(tile.match(/<span\b[^>]*style="text-transform:none"[^>]*>([\s\S]*?)<\/span>/)?.[1]);
    const tags=meta.match(/^([A-Z0-9.-]+)\s*·\s*([A-Z]*\d+[a-z]?)(?:\/([A-Z]*\d+))?(?:\s*·\s*(.+))?$/i);
    if(!tags)return [];
    const [,code,num,tileDen,label]=tags;
    const printed=heading[1].match(/^(.+?)\s+([A-Z]*\d+[a-z]?)(?:\/([A-Z]*\d+))?$/i);
    if(!printed||normalizedNumber(num)!==normalizedNumber(printed[2])||
      (tileDen&&printed[3]&&normalizedNumber(tileDen)!==normalizedNumber(printed[3])))return [];
    const den=printed[3]||tileDen;
    const name=printed[1].replace(/\s+(?:AR|SAR|IR|SIR|UR|SR|HR|RR|Holo|Reverse)$/i,'');
    const cents=amount(tile.match(/<span class="font-display text-lg font-semibold whitespace-nowrap text-navy">\s*([\d,.\s]+)\s*€\s*<\/span>/)?.[1]);
    const condition=/Near Mint/i.test(clean(tile.match(/<p\b[^>]*class="[^"]*line-clamp-2[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1]))?'Near Mint':'';
    return cents?[{name,num,den,code,cents,href:a[1],condition,finish:finishOf(label)}]:[];
  });
}

const gateSections=[
  ['30-Jahre','30C','Pokemon 30 jahre'],
  ['Erhabene-Helden','ASC','Erhabene Helden'],
  ['Fatale-Flammen','PFL','Fatale Flammen'],
  ['Wachsendes-Chaos','CRI','Wachsendes Chaos'],
  ['MEW-151','MEW','MEW 151'],
  ['Nebel-der-Sagen','SFA','Nebel der Sagen']
].map(([slug,code,edition])=>({url:'https://www.gate-to-the-games.de/'+slug+'?af=100',code,edition}));
const gateScarletViolet=[
  ['Ewige-Rivalen','DRI','Ewige Rivalen'],
  ['Reisegefaehrten','JTG','Reisegefährten'],
  ['Stuermische-Funken','SSP','Stürmische Funken'],
  ['Stellarkrone','SCR','Stellarkrone'],
  ['Maskerade-im-Zwielicht','TWM','Maskerade im Zwielicht'],
  ['Gewalten-der-Zeit','TEF','Gewalten der Zeit']
].map(([slug,code,edition])=>({url:'https://www.gate-to-the-games.de/'+slug+'?af=100',code,edition}));
function gate(html,section){
  const expected=section.edition.toLowerCase();
  const germanPage=/deutsch kaufen/i.test(clean(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/)?.[1]));
  return html.split(/<div class="productbox-title" itemprop="name">/).slice(1).flatMap(tile=>{
    const a=tile.match(/^\s*<a href="(https:\/\/www\.gate-to-the-games\.de\/[a-z0-9_-]+)">([\s\S]*?)<\/a>/i);
    const title=clean(a?.[2]),printed=title.match(serial);
    const memo=clean(tile.match(/<div\b[^>]*itemprop="description">([\s\S]*?)<\/div>/)?.[1]);
    const statedEdition=memo.match(/\bEdition:\s*(.+?)(?:\s+-\s+|$)/i)?.[1].toLowerCase();
    const language=memo.match(/\bSprache:\s*(.+?)(?:\s+-\s+|$)/i)?.[1].toLowerCase();
    if(!a||!printed||graded.test(title)||statedEdition!==expected||(language?language!=='deutsch':!germanPage))return [];
    const raw=tile.match(/<meta itemprop="price" content="(\d+(?:\.\d{1,2})?)">/);
    if(!raw||!/<meta itemprop="priceCurrency" content="EUR">/.test(tile))return [];
    const stock=clean(tile.slice(0,raw.index));
    if(!/Sofort verfügbar|Knapper Lagerbestand/.test(stock)||/Momentan nicht verfügbar/.test(stock))return [];
    const cents=Math.round(Number(raw[1])*100);
    const condition=/Zustand:\s*boosterfrisch\b/i.test(memo)?'Pack fresh':'';
    return cents?[{name:printed[1].trim(),num:printed[2],den:printed[3],code:section.code,cents,
      href:new URL(a[1]).pathname,condition,finish:finishOf(printed[4])}]:[];
  });
}

function neko(html){
  return slices(html,/<article class="compact-product-card\b[^>]*>[\s\S]*?<\/article>/g).flatMap(tile=>{
    if(!/<span>Toevoegen<\/span>/.test(tile)||/Vanaf\s*(?:€|&euro;)/i.test(clean(tile))||
      !slices(tile,/<button\b[^>]*>[\s\S]*?<\/button>/g).some(b=>b.includes('<span>Toevoegen</span>')&&!/\sdisabled\b/.test(b.split('>')[0])))return [];
    const link=tile.match(/<a class="min-w-0 flex-1 [^"]*" href="(\/product\/[a-z0-9-]+)">\s*<span\b[^>]*>([\s\S]*?)<\/span>/);
    const num=tile.match(/<p>#(\d+)<\/p>/)?.[1];
    const meta=clean(tile.match(/<p class="hidden truncate md:block" title="([^"]+)"/)?.[1]);
    const match=meta.match(/^(Base Set|Fossil|Jungle)\s*·\s*(.+?\s*·\s*)?Nederlands$/i);
    if(!link||!num||!match||graded.test(clean(link[2])))return [];
    const [,set,details]=match, label=details||'';
    const edition=/1e editie/i.test(label)||/>1e editie<\/span>/.test(tile)?'1st edition':/Unlimited/i.test(label)?'Unlimited':'';
    const finish=[edition,finishOf(label)].filter(Boolean).join(' · ');
    const cents=amount(tile.match(/<p class="whitespace-nowrap font-bold[^"]*">€\s*([\d.,]+)<\/p>/)?.[1]);
    const condition=clean(tile.match(/aria-label="Conditie ([^"]+)"/)?.[1]);
    return cents?[{name:clean(link[2]),num,set,cents,href:link[1],condition,finish}]:[];
  });
}

const campinaIndex='https://www.tcgcampina.com.br/cartas/colecoes';
function campinaSections(html){
  // Published navigation only. Take the collections most likely to add new
  // coverage, and cap requests even if the store's directory grows.
  return [...new Map([...html.matchAll(/<a aria-label="[^"]+, (\d+) cartas?, a partir de [^"]+"[^>]* href="(\/cartas\/colecao\/[a-z0-9-]+)"/g)]
    .map(([,n,href])=>[href,Number(n)])).entries()].filter(([,n])=>n>=8).slice(0,32)
    .map(([href,quantity])=>({url:new URL(href,campinaIndex).href,quantity}));
}
function campinaFollow(html,section){
  if(section.quantity<=40)return null;
  // The shop's "open with filters" link exposes up to 250 cards for this set.
  const href=decode(html.match(/href="(\/categoria\/cartas\?colecao=[^"]+)">Abrir com filtros<\/a>/)?.[1]);
  if(!href)return null;
  const url=new URL(href,section.url), filter=url.searchParams.get('colecao');
  return url.origin===new URL(campinaIndex).origin&&url.pathname==='/categoria/cartas'&&
    filter&&[...url.searchParams.keys()].length===1?url.href:null;
}

const ktcgRoot='https://k-tcg.com/product-category/korean-pokemon-individual-cards/?in_stock=1&ixwpse=1';
function ktcg(html){
  return html.split(/(?=<div class="product-small col has-hover product type-product post-\d+ )/).flatMap(tile=>{
    const classes=tile.match(/^<div class="([^"]+)"/)?.[1]||'';
    if(!/\binstock\b/.test(classes)||!/\bpurchasable\b/.test(classes)||
      !/\bproduct-type-simple\b/.test(classes)||!/\bproduct_cat-korean-pokemon-individual-cards\b/.test(classes))return [];
    const titleLink=tile.match(/<p class="name product-title woocommerce-loop-product__title">\s*<a href="https:\/\/k-tcg\.com(\/product\/[a-z0-9-]+\/)"[^>]*>([\s\S]*?)<\/a>\s*<\/p>/i);
    const title=clean(titleLink?.[2]),m=title.match(/^(?:Pok[eé]mon Card)\s+[“"](.+?)[”"]\s+([a-z0-9-]+)\s+([a-z]*\d+)\/([a-z]*\d+)\s+Korean Ver\s*(?:\(([^()]*)\))?$/i);
    if(!m||graded.test(title)||!/\b[1-9]\d* left in stock\b/i.test(clean(tile)))return [];
    const price=(tile.match(/<ins\b[^>]*>([\s\S]*?)<\/ins>/)?.[1]||tile);
    const dollars=[...price.matchAll(/<bdi><span class="woocommerce-Price-currencySymbol"[^>]*>\$<\/span>\s*(\d+(?:,\d{3})*\.\d{2})<\/bdi>/g)];
    if(dollars.length!==1)return [];
    const cents=Number(dollars[0][1].replace(/[,.]/g,''));
    const [,name,code,num,den,variant]=m;
    // Some Korean listings omit the printed "ex" mechanic from the English
    // display name. The exact set code, full collector number, and uniqueness
    // must still agree; the catalog name itself is never changed.
    const names=/^(?:SV|M)\d/i.test(code)&&!/\bex$/i.test(name)?[name,name+' ex']:[name];
    return cents?[{name,names,code,num,den,cents,href:titleLink[1],condition:'',finish:finishOf(variant)}]:[];
  });
}
function ktcgCurrency(html,row){
  for(const hit of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
    let data;try{data=JSON.parse(hit[1]);}catch{continue;}
    for(const product of Array.isArray(data?.['@graph'])?data['@graph']:[data]){
      if(product?.['@type']!=='Product')continue;
      for(const offer of [product.offers].flat().filter(Boolean)){
        if(offer.priceCurrency==='USD'&&Math.round(Number(offer.price)*100)===row.cents&&
          offer.availability==='https://schema.org/InStock'&&
          offer.url==='https://k-tcg.com'+row.href)return true;
      }
    }
  }
  return false;
}

const configs=[
  {id:'campina-pt',edition:'pt',currency:'BRL',name:'TCG Campina',parse:campina,prefix:'/produto/',
    collection:'https://www.tcgcampina.com.br/categoria/cartas',pages:1},
  {id:'campina-expansions-pt',edition:'pt',currency:'BRL',name:'TCG Campina',parse:campina,prefix:'/produto/',
    collection:campinaIndex,index:campinaSections,follow:campinaFollow,pages:2},
  {id:'pivas-pt',edition:'pt',currency:'BRL',name:'PivasTCG',parse:pivas,prefix:'/produto/',
    collection:'https://pivastcg.com.br/?categoria=Cartas+avulsas',pages:1},
  {id:'ecrin-fr',edition:'fr',currency:'EUR',name:"L’Écrin des Légendes",parse:ecrin,prefix:'/shop/',
    collection:'https://lecrindeslegendes.com/shop/category/cartes-a-l-unite-pokemon-cartes-francaises-62?dispo=stock',pages:12},
  {id:'grands-fr',edition:'fr',currency:'EUR',name:'Les Grands Gamins',parse:grands,prefix:'/',
    collection:'https://boutique.lesgrandsgaminsparis.fr/gamme/cartes-a-l-unite',pages:1},
  {id:'gate-de',edition:'de',currency:'EUR',name:'Gate to the Games',parse:gate,prefix:'/',
    collection:gateSections[0].url,sections:gateSections,pages:1},
  {id:'gate-sv-de',edition:'de',currency:'EUR',name:'Gate to the Games',parse:gate,prefix:'/',
    collection:gateScarletViolet[0].url,sections:gateScarletViolet,pages:1},
  {id:'neko-nl',edition:'nl',currency:'EUR',name:'NekoTCG',parse:neko,prefix:'/product/',
    collection:'https://www.nekotcg.nl/pokemon-kaarten/nederlands?perPage=100',pages:1},
  {id:'ktcg-ko',edition:'ko',currency:'USD',name:'K-TCG',parse:ktcg,prefix:'/product/',
    collection:ktcgRoot,pages:15,verifyCurrency:ktcgCurrency}
];
function nextPage(html,here,root){
  const link=slices(html,/<link\b[^>]*>/g).find(l=>/\brel="next"/i.test(l));
  const next=link||slices(html,/<a\b[^>]*>[\s\S]*?<\/a>/g).find(a=>/^Suivant\s*[›»]?$/.test(clean(a))||
    /\brel="next"|class="next page-number"/i.test(a));
  const href=decode(next?.match(/href="([^"]+)"/)?.[1]);
  if(!href)return null;
  const url=new URL(href,here), start=new URL(root);
  if(url.origin!==start.origin)return null;
  if(url.pathname.startsWith(start.pathname.replace(/\/$/,'')+'/page/')){
    if(start.hostname==='k-tcg.com'&&url.searchParams.get('in_stock')!=='1')return null;
    return url.href;
  }
  if(start.hostname==='www.gate-to-the-games.de'&&/^_s\d+$/.test(url.pathname.slice(start.pathname.length))&&
    url.pathname.startsWith(start.pathname)){
    if(start.searchParams.get('af')==='100')url.searchParams.set('af','100');
    return url.href;
  }
  return null;
}
module.exports={configs,campina,pivas,ecrin,grands,gate,neko,ktcg,ktcgCurrency,nextPage,campinaSections,campinaFollow};
if(require.main===module)(async()=>{
  fs.mkdirSync(directory,{recursive:true});
  const selected=configs.filter(c=>!process.argv.some(x=>x.startsWith('--only='))||process.argv.includes('--only='+c.id));
  if(!selected.length)throw Error('Unknown storefront source; check --only');
  for(const conf of selected){
    const dest=path.join(directory,conf.id+'.json');
    if(fs.existsSync(dest)&&!process.argv.includes('--refresh'))continue;
    const items=new Map(),paths=new Set();
    try{
      async function page(url,collection=true){
        const response=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'WhoDatPoke-RetailReference/1.0'}});
        if(!response.ok)throw Error('HTTP '+response.status+' at '+url+'; retained the prior cache');
        const requested=new URL(url),actual=new URL(response.url||url);
        if(actual.protocol!=='https:'||requested.hostname.replace(/^www\./,'')!==actual.hostname.replace(/^www\./,''))
          throw Error('Unexpected retailer redirect; retained the prior cache');
        if(collection)paths.add(url);
        return response.text();
      }
      const sections=conf.index?conf.index(await page(conf.collection)):conf.sections||[{url:conf.collection}];
      let currencyVerified=!conf.verifyCurrency;
      for(const section of sections){
        let url=section.url;
        for(let n=0;n<conf.pages&&url&&!paths.has(url);n++){
          const html=await page(url);
          const rows=conf.parse(html,section);
          if(!currencyVerified&&rows.length){
            const candidate=rows[0];
            currencyVerified=conf.verifyCurrency(await page(new URL(candidate.href,url).href,false),candidate);
            if(!currencyVerified)throw Error('Store and product page currency, stock, or price do not agree; retained the prior cache');
          }
          for(const row of rows)items.set(row.href,row);
          url=conf.follow?(n===0?conf.follow(html,section):null):conf.pages>1?nextPage(html,url,section.url):null;
          await delay(650);
        }
      }
      if(!items.size||!currencyVerified)throw Error('No verified in-stock listings; retained the prior cache');
      const day=new Date().toISOString().slice(0,10);
      fs.writeFileSync(dest,JSON.stringify({day,pages:paths.size,items:[...items.values()]}));
      console.log(conf.id,paths.size+' pages',items.size+' candidate offers',day);
    }catch(error){console.error(conf.id,error.message);process.exitCode=1;}
    await delay(500);
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
