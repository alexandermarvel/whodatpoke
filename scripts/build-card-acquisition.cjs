// Match English expansions and fixed releases to original product photographs.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const cache = path.join(root,'.artwork-research');
const destination = path.join(root,'assets/booster-packs');
const read = name => fs.readFileSync(path.join(cache,name),'utf8');
const norm = text => text.toLowerCase().normalize('NFKD').replaceAll('&',' and ').replace(/[^a-z0-9]/g,'');
const catalog = JSON.parse(read('audit-en.json'));
const products = JSON.parse(read('booster-pokedata-products.json')).filter(item => item.tcg === 'Pokemon' && item.language === 'ENGLISH');
const setPage = read('booster-pokedata-sets.html').match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
const sourceSets = JSON.parse(setPage[1]).props.pageProps.setInfoArr.filter(item => item.tcg === 'Pokemon' && item.language === 'ENGLISH');
const byProduct = new Map(products.map(item => [item.id,item]));
const setAlias = {base1:'Base Set Unlimited',ecard1:'Expedition',ex1:'Ruby and Sapphire',bw1:'Black and White',xy1:'XY Base',sv01:'Scarlet & Violet Base','sv03.5':'Pokemon Card 151'};
const subsets = {
  exu:'ex10', 'swsh4.5sv':'swsh4.5', cel25cc:'cel25', swsh9tg:'swsh9', swsh10tg:'swsh10',
  swsh11tg:'swsh11', swsh12tg:'swsh12', 'swsh12.5gg':'swsh12.5', sma:'sm115'
};
const deckProducts = {
  'tk-ex-latia':1663,'tk-ex-latio':1663,'tk-ex-m':1664,'tk-ex-p':1664,
  'tk-dp-m':1661,'tk-dp-l':1661,'tk-hs-g':1662,'tk-hs-r':1662,'tk-bw-e':1665,'tk-bw-z':1665,
  'tk-xy-n':1666,'tk-xy-sy':1666,'tk-xy-w':1667,'tk-xy-b':1667,'tk-xy-latia':1668,'tk-xy-latio':1668,
  'tk-xy-p':1669,'tk-xy-su':1669,'tk-sm-r':1670,'tk-sm-l':1670
};
const productNames = {
  1666:'XY Trainer Kit: Sylveon & Noivern',1665:'Black & White Trainer Kit: Excadrill & Zoroark',
  1662:'HeartGold & SoulSilver Trainer Kit: Gyarados & Raichu',1661:'Diamond & Pearl Trainer Kit: Manaphy & Lucario',
  1663:'EX Trainer Kit: Latias & Latios',1664:'EX Trainer Kit 2: Plusle & Minun'
};
const sources = {
  base1:'https://bulbapedia.bulbagarden.net/wiki/Base_Set_(TCG)',
  sv08:'https://press.pokemon.com/en/Pokemon-TCG-Scarlet-VioletSurging-Sparks',
  'sv03.5':'https://www.pokemon.com/us/pokemon-tcg/scarlet-violet-151',
  pop:'https://bulbapedia.bulbagarden.net/wiki/Play!_Pok%C3%A9mon',
  dv1:'https://cdn.pidgi.net/images/5/57/Dragon_Vault_sell_sheet_EN.pdf',
  '30th-c':'https://www.pokemon.com/uk/news/pokemon-tcg-30th-celebration-product-showcase',
  mfb:'https://www.pokemon.com/us/pokemon-tcg/product-gallery/my-first-battle'
};
const packs = new Map();
const entries = {}, digital = {}, missing = [];
const catalogURL = id => `https://api.tcgdex.net/v2/en/sets/${encodeURIComponent(id)}`;
const packName = name => `${name} booster packs`;

function photo(id) {
  const item = byProduct.get(id);
  assert(item?.img_url?.startsWith('https://pokemonproductimages.pokedata.io/'),`Missing source pack photo ${id}`);
  if (!packs.has(id)) packs.set(id,{
    name:item.name,original:item.img_url,source:item.img_url,
    image:`assets/booster-packs/${id}.webp`
  });
  return id;
}

function boosterSource(name) {
  const matches = sourceSets.filter(set => norm(set.name) === norm(name));
  if (matches.length !== 1) return null;
  const setId = matches[0].id;
  return products.filter(item => item.set_id === setId && item.type === 'BOOSTERPACK' && /^(?!.*\b(?:sleeved|blister|mini|sample|fun|promo|code)\b).+\bbooster pack$/i.test(item.name))
    .sort((a,b) => a.name.length-b.name.length || a.id-b.id)[0];
}

function entry({id,name,releaseDate}, fields) {
  return {name,date:releaseDate,source:sources[id] || catalogURL(id),...fields};
}

for (const row of catalog.details) {
  if (!row.total) continue;
  const set = JSON.parse(read(`sets/en/${row.id}.json`));
  const {id,name} = set;
  if (set.serie?.id === 'tcgp') { digital[id] = set.releaseDate; continue; }
  if (subsets[id]) continue;
  if (deckProducts[id]) {
    const product = deckProducts[id];
    const title = productNames[product] || byProduct.get(product).name;
    entries[id] = entry(set,{kind:'deck',title,photo:photo(product),text:`Included in the ${title}, in the ${name.match(/\(([^)]+)\)/)?.[1]} half-deck.`});
    continue;
  }
  if (id === 'mfb') {
    entries[id] = entry(set,{kind:'deck',title:'Pokémon TCG: My First Battle',text:'Included in a prebuilt My First Battle mini deck.',deckPhotos:{bulbasaur:photo(7349),charmander:photo(7350),pikachu:7349,squirtle:7350}});
    continue;
  }
  if (id === 'si1') {
    entries[id] = entry(set,{kind:'collection',title:'Southern Islands Collection',photo:photo(2860),text:'Included in the English Southern Islands Collection, which contained the 18-card set.'});
    continue;
  }
  if (id === 'ex5.5') {
    entries[id] = entry(set,{kind:'collection',title:'Poké Card Creator Pack',photo:photo(7289),text:'Included in the Poké Card Creator Pack, the fixed pack of five contest cards.'});
    continue;
  }
  if (id === 'ru1') {
    entries[id] = entry(set,{kind:'collection',title:'Pokémon Rumble Game',text:'Included in the 16-card set inside the Pokémon Rumble tabletop game.',source:'https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Rumble_(TCG)'});
    continue;
  }
  if (id === 'xy0') {
    entries[id] = entry(set,{kind:'deck',title:'Kalos Starter Decks',text:'Distributed through the prebuilt Chespin, Fennekin, and Froakie Kalos Starter Decks.'});
    continue;
  }
  if (id === '30th-c') {
    entries[id] = entry(set,{kind:'booster',title:'30th Celebration Classic Collection Pack',photo:photo(8992),text:'Found in 30th Celebration boosters. The 30th Celebration Ultra-Premium Collection also included a dedicated three-card Classic Collection pack.'});
    continue;
  }
  if (id === 'hgss1') {
    entries[id] = entry(set,{kind:'booster',title:'HeartGold & SoulSilver booster packs',photo:photo(1609),text:'Found in HeartGold & SoulSilver booster packs.',photoCaption:'Three-pack blister with original wrappers'});
    continue;
  }
  if (id === '2021swsh' || id === '2024sv') {
    const product = id === '2021swsh' ? 179 : 7371;
    entries[id] = entry(set,{kind:'promotion',title:name,photo:photo(product),text:`Found in the ${name} packs distributed with Happy Meals.`});
    continue;
  }
  if (/^\d{4}(bw|xy|sm|swsh|sv)$/.test(id)) {
    entries[id] = entry(set,{kind:'promotion',title:name,text:`Distributed through the ${name} Happy Meal promotion.`});
    continue;
  }
  const product = id === 'ex6' ? byProduct.get(507) : boosterSource(setAlias[id] || name);
  if (!product) { missing.push({id,name}); continue; }
  const isPOP = /^pop\d+$/.test(id);
  const title = isPOP ? `${name} prize packs` : packName(name);
  const first = boosterSource(`${name} 1st Edition`);
  entries[id] = entry(set,{
    kind:isPOP?'prize':'booster',title,photo:photo(product.id),
    text:isPOP?`Found in ${title}, first distributed through Pokémon Organized Play.`:`Found in ${title}.`,
    ...(isPOP?{source:sources.pop}:{}),
    ...(first?{first:photo(first.id)}:{})
  });
}
entries.base1.first = photo(964);
entries.base1.shadowless = photo(962);
entries.dv1.text = 'Found in the five-card Dragon Vault booster packs included in Dragon Vault blisters.';
for (const [id,parent] of Object.entries(subsets)) {
  const item = entries[parent];
  assert(item,`Missing booster parent ${parent}`);
  entries[id] = {...item,text:`Found in ${item.title} as part of the ${catalog.details.find(set=>set.id===id).name} subset.`};
}
const cards = {
  'base1-8':{name:'Machamp',kind:'deck',title:'Pokémon 2-Player Starter Set',date:'1999',photo:photo(7281),revisedPhoto:photo(3198),
    text:'Distributed with the 2-Player Starter Set.',source:'https://bulbapedia.bulbagarden.net/wiki/Machamp_(Base_Set_8)'}
};

async function optimizePhoto(bytes) {
  const {data,info:{width,height}} = await sharp(bytes).resize({width:640,height:680,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const white = index => {
    const offset = index*4;
    const min = Math.min(data[offset],data[offset+1],data[offset+2]);
    return data[offset+3] === 0 || (min >= 246 && Math.max(data[offset],data[offset+1],data[offset+2])-min < 9);
  };
  const perimeter = [];
  for (let x=0; x<width; x++) perimeter.push(x,(height-1)*width+x);
  for (let y=1; y<height-1; y++) perimeter.push(y*width,y*width+width-1);
  if (perimeter.filter(white).length < perimeter.length*.93) return sharp(bytes).resize({width:640,height:680,fit:'inside',withoutEnlargement:true}).webp({quality:91}).toBuffer();

  // Remove only neutral studio background connected to the outside of the photo.
  const stack = [], visited = new Uint8Array(width*height);
  function visit(index) {
    if (visited[index] || !white(index)) return;
    visited[index] = 1;
    stack.push(index);
  }
  for (const index of perimeter) visit(index);
  while (stack.length) {
    const index = stack.pop(), x = index%width, y = Math.floor(index/width);
    data[index*4+3] = 0;
    if (x) visit(index-1);
    if (x<width-1) visit(index+1);
    if (y) visit(index-width);
    if (y<height-1) visit(index+width);
  }
  const visible = data.filter((value,index) => index%4===3 && value>0).length;
  if (visible < width*height*.025) throw Error('Blank or placeholder product image');
  return sharp(data,{raw:{width,height,channels:4}}).trim({background:'#00000000',threshold:1}).webp({quality:91}).toBuffer();
}

async function build() {
  fs.mkdirSync(destination,{recursive:true});
  const jobs = [...packs.values()].values();
  let downloaded = 0;
  await Promise.all(Array.from({length:4},async () => {
    for (const item of jobs) {
      const output = path.join(root,item.image);
      try {
        const cached = fs.existsSync(output);
        if (!cached || process.argv.includes('--clean')) {
          let bytes;
          if (cached) bytes = fs.readFileSync(output);
          else {
            const response = await fetch(item.original,{signal:AbortSignal.timeout(18000)});
            if (!response.ok) throw Error(`HTTP ${response.status}`);
            bytes = Buffer.from(await response.arrayBuffer());
          }
          const image = await sharp(bytes).metadata();
          if (image.width < 60 || image.height < 85) throw Error('Image too small');
          fs.writeFileSync(output,await optimizePhoto(bytes));
        }
        downloaded++;
      } catch (error) { console.warn(item.name,error.message); delete item.image; }
    }
  }));
  const data = {edition:'en',sets:entries,cards,digital,photos:Object.fromEntries(packs)};
  assert(Object.keys(entries).length > 160 && entries.gym2 && packs.get(entries.gym2.photo).image);
  fs.writeFileSync(path.join(root,'data/card-acquisition.js'),`// Verified English pack and fixed-product identities. Dates describe launch, not print-run end dates.\nwindow.CARD_ACQUISITION_DATA=${JSON.stringify(data,null,2)};\n`);
  console.log(JSON.stringify({releaseRecords:Object.keys(entries).length,physicalPackSets:Object.values(entries).filter(e=>e.kind==='booster'||e.kind==='prize').length,downloaded,photos:packs.size,digitalSets:Object.keys(digital).length,unmatched:missing}));
}

build().catch(error=>{console.error(error);process.exitCode=1;});
