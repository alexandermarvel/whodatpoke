// Editorial distribution records. Product contents/dates were researched on 2026-11-17.
// IDs are exact TCGdex English records, not matches inferred at runtime from Pokémon names.
const products={},cards={};
const gallery=slug=>'https://www.pokemon.com/us/pokemon-tcg/product-gallery/'+slug;
const uk=slug=>'https://www.pokemon.com/uk/pokemon-tcg/product-gallery/'+slug;
function add(key,name,date,source,photoId,ids,options={}){
  const {stamps=[[]],detail='A fixed promo insert in this product, separate from the cards inside its booster packs.',...extra}=options;
  products[key]={name,kind:'sealed-product',date,dateLabel:'Product launch',channel:'Participating Pokémon TCG retailers',market:source.includes('press.pokemon.com')?'English release · official launch announcement':source.includes('/uk/')?'English release · UK product gallery':'English release · U.S. product gallery',source,photoId,...extra};
  for(const id of ids){(cards[id]??={routes:[]}).routes.push({product:key,stamps,detail});}
}
const sv=n=>'svp-'+String(n).padStart(3,'0'),me=n=>'mep-'+String(n).padStart(3,'0'),sw=n=>'swshp-SWSH'+String(n).padStart(3,'0');
function etb(key,title,date,slug,photoId,ids,centerPhotoId,centerSource){
  add(key,title+' Elite Trainer Box',date,gallery(slug+'-elite-trainer-box'),photoId,ids);
  if(centerPhotoId)add(key+'-pc',title+' Pokémon Center Elite Trainer Box',date,centerSource||gallery(slug+'-pokemon-center-elite-trainer-box'),centerPhotoId,ids,{stamps:[[],['pokemon-center']],channel:'Pokémon Center exclusive',detail:'The Pokémon Center edition contains both the regular promo and an additional copy bearing the Pokémon Center logo.'});
}
add('cynthia-garchomp',"Cynthia’s Garchomp ex Premium Collection",'2025-06-13',gallery('cynthias-garchomp-ex-premium-collection'),2076,[sv(204)],{channel:'Pokémon Center and participating retailers',detail:'One full-art foil Cynthia’s Garchomp ex promo is included with the box. The foil Gible and Gabite, standees, backdrop, sticker and six booster packs are separate contents.'});
add('rocket-mewtwo',"Team Rocket’s Mewtwo ex Box",'2025-06-13',gallery('team-rockets-mewtwo-ex-box'),2077,[sv(205)]);
add('iono-bellibolt',"Iono’s Bellibolt ex Premium Collection",'2025-04-11',gallery('pokemon-tcg-ionos-bellibolt-ex-premium-collection'),2053,[sv(194)]);
add('lillie',"Lillie Premium Tournament Collection",'2025-04-25',uk('lillie-premium-tournament-collection'),2051,[sv(195)]);
for(const [name,id,n] of [['Sprigatito',1404,1],['Fuecoco',1405,2],['Quaxly',1406,3]])add('paldea-'+n,name+' Paldea Collection','2023-01-06',gallery('paldea-collection'),id,[sv(n)],{detail:'The featured first-partner Pokémon is the numbered Black Star promo in this version of the Paldea Collection. The other two foil first-partner cards are different printings.'});
add('151-poster','Scarlet & Violet—151 Poster Collection','2023-09-22',gallery('scarlet-violet-151-poster-collection'),1514,[46,47,48].map(sv));
add('151-upc','Scarlet & Violet—151 Ultra-Premium Collection','2023-10-06',uk('scarlet-violet-151-ultra-premium-collection'),1521,[52,53].map(sv),{detail:'Mewtwo SVP 052 and Mew ex SVP 053 are included foil promo cards. The separate metal Mew ex in this product is a different collectible.'});
add('151-zapdos','Scarlet & Violet—151 Collection—Zapdos ex','2023-10-06',gallery('scarlet-violet-151-collection-zapdos-ex'),1519,[sv(49)]);
add('151-alakazam','Scarlet & Violet—151 Collection—Alakazam ex','2023-10-06',gallery('scarlet-violet-151-collection-alakazam-ex'),1520,[sv(50)]);
add('charizard-premium','Charizard ex Premium Collection','2023-10-20',uk('charizard-ex-premium-collection'),1523,[sv(56)]);
add('charizard-super','Charizard ex Super-Premium Collection','2024-10-04',gallery('charizard-ex-super-premium-collection'),1951,[sv(161)]);
etb('paldea-evolved','Scarlet & Violet—Paldea Evolved','2023-06-09','scarlet-violet-paldea-evolved',1472,[sv(27)],1490,uk('scarlet-violet-paldea-evolved-pokemon-center-elite-trainer-box'));
etb('obsidian-flames','Scarlet & Violet—Obsidian Flames','2023-08-11','scarlet-violet-obsidian-flames',1499,[sv(44)],1502,uk('scarlet-violet-obsidian-flames-pokemon-center-elite-trainer-box'));
etb('151','Scarlet & Violet—151','2023-09-22','scarlet-violet-151',1512,[sv(51)],1513,uk('scarlet-violet-151-pokemon-center-elite-trainer-box'));
etb('paldean-fates','Scarlet & Violet—Paldean Fates','2024-01-26','scarlet-violet-paldean-fates',1680,[sv(75)],1691);
etb('twilight','Scarlet & Violet—Twilight Masquerade','2024-05-24','scarlet-violet-twilight-masquerade',1765,[sv(123)],1766);
etb('stellar-crown','Scarlet & Violet—Stellar Crown','2024-09-13','scarlet-violet-stellar-crown',1869,[sv(141)],1870);
etb('surging-sparks','Scarlet & Violet—Surging Sparks','2024-11-08','scarlet-violet-surging-sparks',1976,[sv(159)],1977,uk('scarlet-violet-surging-sparks-pokemon-center-elite-trainer-box'));
etb('prismatic','Scarlet & Violet—Prismatic Evolutions','2025-01-17','scarlet-violet-prismatic-evolutions',2000,[sv(173)],2001);
etb('journey','Scarlet & Violet—Journey Together','2025-03-28','scarlet-violet-journey-together',2032,[sv(189)],2033,uk('scarlet-violet-journey-together-pokemon-center-elite-trainer-box'));
etb('destined','Scarlet & Violet—Destined Rivals','2025-05-30','scarlet-violet-destined-rivals',2058,[sv(203)],2059);
for(const [key,variant,n,photo,pc] of [['scream-tail','Roaring Moon',65,2680,2686],['iron-bundle','Iron Valiant',66,1528,1529]]){
  etb(key,'Scarlet & Violet—Paradox Rift ('+variant+')','2023-11-03','scarlet-violet-paradox-rift',photo,[sv(n)],pc);
}
for(const [key,variant,n,photo,pc] of [['flutter-mane','Walking Wake',97,1709,2647],['iron-thorns','Iron Leaves',98,2644,1710]]){
  etb(key,'Scarlet & Violet—Temporal Forces ('+variant+')','2024-03-22','scarlet-violet-temporal-forces',photo,[sv(n)],pc);
}
for(const [name,photo,nums] of [['Meowscarada',1688,[76,77,78]],['Skeledirge',1689,[79,80,81]],['Quaquaval',1690,[82,83,84]]])add('paldean-premium-'+name,'Scarlet & Violet—Paldean Fates '+name+' ex Premium Collection','2024-02-09',gallery('scarlet-violet-paldean-fates-pokemon-ex-premium-collection'),photo,nums.map(sv),{detail:'All three numbered Shiny Evolution-line promos are included in the matching collection. They are fixed inserts, not Shiny pulls from the eight booster packs.'});
add('prismatic-super','Scarlet & Violet—Prismatic Evolutions Super-Premium Collection','2025-05-16',gallery('scarlet-violet-prismatic-evolutions-super-premium-collection'),2054,[sv(174)]);
add('prismatic-figure','Scarlet & Violet—Prismatic Evolutions Premium Figure Collection','2025-09-26',uk('scarlet-violet-prismatic-evolutions-premium-figure-collection'),2565,[175,176].map(sv),{dateSource:'https://www.pokemon.com/uk/pokemon-tcg/scarlet-violet-prismatic-evolutions',detail:'Both etched foil promos—Espeon ex and Umbreon ex—are included with the figure collection. These are not the randomly selected logo cards in the Surprise Box.'});
const shrouded=gallery('scarlet-violet-shrouded-fable-kingdra-ex-special-illustration-collection-scarlet-violet-shrouded-fable-greninja-ex-special-illustration-collection');
add('kingdra-illustration','Shrouded Fable Kingdra ex Special Illustration Collection','2024-08-02',shrouded,1838,[sv(131)]);
add('greninja-illustration','Shrouded Fable Greninja ex Special Illustration Collection','2024-08-02',shrouded,1839,[sv(132)]);
for(const [name,n,photo,pc] of [['Alakazam',9,2128,2135],['Riolu',10,2127,2132]])etb('mega-'+name,'Mega Evolution ('+name+')','2025-09-26','mega-evolution',photo,[me(n)],pc,uk('mega-evolution-pokemon-center-elite-trainer-box'));
add('mega-latias','Mega Latias ex Box','2025-10-10',gallery('pokemon-tcg-mega-latias-ex-box'),2158,[me(11)]);
add('mega-lucario-figure','Mega Lucario ex Figure Collection','2025-11-07',gallery('mega-lucario-ex-figure-collection'),2157,[me(12)]);
add('mega-charizard-upc','Mega Charizard X ex Ultra-Premium Collection','2025-11-14',gallery('pokemon-tcg-mega-charizard-x-ex-ultra-premium-collection'),2154,[23,24].map(me));
etb('phantasmal','Mega Evolution—Phantasmal Flames','2025-11-14','mega-evolution-phantasmal-flames',2518,[me(22)],2523);
add('charizard-upc','Sword & Shield Ultra-Premium Collection—Charizard','2022-10-28',gallery('sword-shield-ultra-premium-collection-charizard'),1370,[260,261,262].map(sw),{detail:'All three etched foil promos—Charizard V, VMAX and VSTAR—are included in the collection. The pictured artwork is a promo insert, not a booster-pack pull.'});
add('marnie','Marnie Premium Tournament Collection','2021-08-06',gallery('marnie-premium-tournament-collection'),287,[120,121].map(sw));
const eeveeSource=gallery('vaporeon-vmax-jolteon-vmax-and-flareon-vmax-premium-collections');
for(const [name,photo,nums] of [['Flareon',353,[179,180]],['Vaporeon',351,[181,182]],['Jolteon',352,[183,184]]])add('vmax-'+name,name+' VMAX Premium Collection','2021-12-03',eeveeSource,photo,nums.map(sw));
add('crown-etb','Crown Zenith Elite Trainer Box','2023-01-20',gallery('crown-zenith-elite-trainer-box'),1410,[sw(291)]);
add('crown-pc','Crown Zenith Pokémon Center Elite Trainer Box Plus','2023-01-20',gallery('crown-zenith-pokemon-center-elite-trainer-box-plus'),1409,[sw(291)],{channel:'Pokémon Center exclusive'});
const crown='https://press.pokemon.com/en-CA/MEDIA-ALERT-New-Pokemon-Trading-Card-Game-Crown-Zenith-Expansion-Intro';
for(const [name,n,photo] of [['Regieleki',280,1407],['Regidrago',281,1408]])add('crown-'+name,'Crown Zenith Collection—'+name+' V','2023-01-20',crown,photo,[sw(n)]);
add('crown-pikachu','Crown Zenith Special Collection—Pikachu VMAX','2023-02-17',crown,1412,[285,286].map(sw));
for(const [name,n,photo] of [['Galarian Articuno',282,1413],['Galarian Zapdos',283,1414],['Galarian Moltres',284,1415]])add('crown-'+n,'Crown Zenith Tin—'+name,'2023-03-17',crown,photo,[sw(n)]);
for(const [name,n,photo] of [['Rillaboom',277,1481],['Cinderace',278,1482],['Inteleon',279,1483]])add('crown-pin-'+n,'Crown Zenith Pin Collection—'+name,'2023-04-14',crown,photo,[sw(n)]);
add('crown-morpeko','Crown Zenith Premium Playmat Collection—Morpeko V-UNION','2023-04-14',crown,1484,[287,288,289,290].map(sw),{detail:'The four numbered Morpeko V-UNION pieces are included together in this collection, separate from its booster packs.'});
for(const [name,n,photo] of [['Zacian',292,1485],['Zamazenta',293,1486]])add('crown-shiny-'+name,'Crown Zenith Premium Figure Collection—Shiny '+name,'2023-05-05',crown,photo,[sw(n)]);
const hidden='https://press.pokemon.com/en/MEDIA-ALERT-First-TAG-TEAM-Trio-Debuts-in-New-Pokemon-Trading-Card-Gam';
add('hidden-etb','Hidden Fates Elite Trainer Box','2019-09-20',uk('hidden-fates-elite-trainer-box'),1,['smp-SM210']);
for(const [name,n,photo] of [['Charizard',211,27],['Gyarados',212,29],['Raichu',213,28]])add('hidden-tin-'+name,'Hidden Fates Tin—'+name+'-GX','2019-09-06',hidden,photo,['smp-SM'+n]);
for(const [name,n,photo] of [['Mewtwo',214,143],['Mew',215,144]])add('hidden-pin-'+name,'Hidden Fates Pin Collection—'+name,'2019-08-23',hidden,photo,['smp-SM'+n]);
cards['svp-204'].artwork={image:'assets/promo-cards/svp-204.webp',source:'https://www.tcgplayer.com/product/637613',scanSource:'https://tcgplayer-cdn.tcgplayer.com/product/637613_in_1000x1000.jpg',productId:637613};
module.exports={products,cards};
