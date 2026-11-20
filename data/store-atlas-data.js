'use strict';
(() => {
  const groups = {
    hobby:'Card shops', official:'Official stores', retail:'Big-box & electronics',
    books:'Bookstores', pharmacy:'Pharmacies', discount:'Discount stores', toys:'Toy & game stores'
  };
  const profiles = {};
  function profile(id,name,group,query,products,note,source,aliases = []) {
    profiles[id] = {name,group,query,products:products.split('|'),note,source,aliases};
  }
  const pokemonRetail = 'https://support.pokemon.com/hc/en-us/articles/360001024394-What-types-of-Trading-Card-Game-products-are-available';
  const deltaRetail = 'https://www.pokemon.com/us/news/get-kyogre-groudon-and-giratina-pokemon-tcg-promo-cards-at-participating-retailers';
  const japan = 'https://shop.pokemon.co.jp/en/';
  const korea = 'https://new.pokemonkorea.co.kr/card/907';
  const koreanRetail = 'https://new.pokemonkorea.co.kr/card/550';
  profile('target','Target','retail','Target','Packs|ETBs|Collection boxes','Broad sealed assortment, with different releases and quantities at each location.',pokemonRetail,['Target Express','CityTarget','Target Greatland']);
  profile('walmart','Walmart','retail','Walmart','Packs|Tins|ETBs|Collection boxes','Usually a broad sealed assortment. Check store pickup separately from marketplace listings.',pokemonRetail,['Walmart Supercenter','Walmart Neighborhood Market']);
  profile('walmart-ca','Walmart','retail','Walmart','Packs|Check local stock','Mainstream retail stop. Check the selected store and confirm the listing is sold by Walmart.', 'https://www.walmart.ca/en/search?q=pokemon%20trading%20cards',['Walmart Supercentre','Walmart Supercenter']);
  profile('gamestop','GameStop','toys','GameStop','Packs|ETBs|Select UPCs','Sealed releases and collectibles. Some Ultra-Premium Collections have in-store preorder programs. Ask the branch about limits and release dates.', 'https://www.gamestop.com/toys-games/trading-cards/products/pokemon-trading-card-game-30th-celebration-ultra-premium-collection-styles-may-vary/C200595.html');
  profile('barnes','Barnes & Noble','books','Barnes & Noble','Packs|Select boxed releases','A bookstore option for sealed cards. Selected stores also participate in official Pokémon promos. Ask the branch about ETBs and premium boxes.',deltaRetail,['Barnes and Noble','Barnes & Noble Booksellers']);
  profile('bam','Books-A-Million','books','Books-A-Million','ETBs|Sealed releases','The chain lists current ETBs. Ask locally about packs and larger releases.', 'https://www.booksamillion.com/p/Pok%C3%A9mon-Mega-Evolution-Pitch-Black/Pok%C3%A9mon/F196214157422',['Books A Million','BAM!']);
  profile('cvs','CVS Pharmacy','pharmacy','CVS Pharmacy','Packs|Small tins','Smaller assortment. CVS lists packs and Poké Ball tins. Check the toys or front checkout area and call about boxed releases.', 'https://www.cvs.com/shop/brand-shop/p/pokemon',['CVS','CVS/pharmacy']);
  profile('walgreens','Walgreens','pharmacy','Walgreens','Packs|Small assortments','Look for small card packs and multipacks. ETBs and UPCs are not a dependable category here.', 'https://www.walgreens.com/store/c/trading-cards/ID%3D20001439-tier3',['Duane Reade']);
  profile('dollar','Dollar General','discount','Dollar General','Blisters|Packs|Occasional ETBs','Single and two-pack blisters are documented. The chain also lists select ETBs, so larger releases are worth asking about.', 'https://www.dollargeneral.com/p/pokemon-trading-card-game-enhanced-blister-2-ct/820650852558');
  profiles.dollar.extra = ['Occasional ETB listing','https://www.dollargeneral.com/p/-/0196214158801'];
  profile('fivebelow','Five Below','discount','Five Below','Packs|Small releases','Check the collectibles section for packs and smaller releases. Participating branches have hosted Pokémon promos.',deltaRetail);
  profile('bestbuy','Best Buy','retail','Best Buy','Sealed releases|Check local stock','Electronics retailer participating in selected Pokémon TCG promotions. Use pickup availability for the particular release.',deltaRetail);
  profile('eb-ca','EB Games','toys','EB Games','Packs|ETBs|Premium collections','Game retailer with Pokémon TCG boxes and collectibles. Some mapped branches still use the GameStop name.', 'https://www.gamestop.ca/Toys-Collectibles/Games/918988',['EBGames','GameStop']);
  profile('smyths-uk','Smyths Toys','toys','Smyths Toys','Packs|ETBs|Collections','Large toy retailer offering a dedicated Pokémon TCG range and selected store pickup.', 'https://www.smythstoys.com/uk/en-gb/toys/action-figures-and-playsets/pokemon-toys/pokemon-trading-card-game-tcg/c/SM0601011202',['Smyths Toys Superstores','Smyths']);
  profile('smyths-de','Smyths Toys','toys','Smyths Toys','Booster|Top-Trainer-Boxen','German-language Pokémon cards and boxed releases are listed by the retailer.', 'https://www.smythstoys.com/de/de-de/spielzeug/action-spielzeug/pokemon/pokemon-karten/c/SM1001012002',['Smyths Toys Superstores','Smyths']);
  profile('smyths-fr','Smyths Toys','toys','Smyths Toys','Boosters|Pokébox|Coffrets','French sealed products include tins and other boxed releases. Check pickup by store.', 'https://www.smythstoys.com/fr/fr-fr/jouets/jeux-de-societe-et-puzzles/cartes-a-collectionner/cartes-pokemon/c/SM1301061101',['Smyths Toys Superstores','Smyths']);
  profile('fnac','Fnac','books','Fnac','Boosters|Pokébox|Coffrets','Look in toys and games. Check whether the item is sold by Fnac and available at the physical store.', 'https://guides.fnac.com/guide-noel-kids2021/common/data/catalogue.pdf');
  profile('game-es','GAME','toys','GAME','Sobres|ETBs|Cajas de colección','Game shops carry boosters and larger sealed products. Check the language on each listing.', 'https://www.game.es/juegos-de-mesa-coleccionables-y-tcg/tcg-juego-de-cartas-coleccionables/cartas-pokemon');
  profile('corte','El Corte Inglés','retail','El Corte Inglés','Sobres|ETBs|Juguetería','Look in the department store’s toy section. The retailer lists Elite Trainer Boxes.', 'https://www.elcorteingles.es/juguetes/A200278977-juego-de-cartas-caja-de-entrenador-elite-pokemon/');
  profile('pc-jp','Pokémon Center','official','ポケモンセンター','Japanese packs|Decks|Store releases','Official Pokémon retail shops. Ask about limits, lotteries and same-day releases before making a trip.', japan,['Pokémon Store','Pokemon Center','Pokémon Center MEGA TOKYO','ポケモンストア']);
  profile('yodobashi','Yodobashi Camera','retail','ヨドバシカメラ','Japanese packs|Decks|Select sealed boxes','Look in the toys and games department. Release-day sales and quantities differ by location.', 'https://www.yodobashi.com/product/100000001005085838/',['ヨドバシ','Yodobashi']);
  profile('bic','Bic Camera','retail','ビックカメラ','Japanese packs|Select sealed boxes','Electronics retailer with a toy and card section at some large stores. Check branch availability and release limits.', 'https://www.biccamera.com/bc/category/?q=%83%7C%83P%83%82%83%93%83J%81%5B%83h',['BicCamera']);
  profile('card-kr','Pokémon Card Shop','official','포켓몬 카드샵','Korean packs|Booster boxes|Decks','Official Pokémon card shop network. Stock and play events depend on the branch. Korean releases use different box formats from English ETBs and UPCs.', korea,['포켓몬카드샵']);
  profile('kmart','Kmart','discount','Kmart','Sleeved packs|Blisters','Kmart lists small packs and blisters. Check the product’s local store availability for other boxed formats.', 'https://www.kmart.com.au/product/pokemon-trading-card-game%3A-two-booster-blister-pack-43808342/');
  profile('bigw','BIG W','retail','BIG W','Packs|Tins|ETBs','Department-store toy section. BIG W lists selected ETBs and provides local stock checks.', 'https://www.bigw.com.au/product/pokemon-tcg-30th-celebration-elite-trainer-box/p/6087705');
  profile('eb-au','EB Games','toys','EB Games','Packs|ETBs|Sealed collections','Game and collectibles retailer. Check the selected release and local pickup or preorder availability.', 'https://www.ebgames.com.au/featured/pokemon-trading-card-game',['EB Games / Zing Pop Culture','EB Games & Zing Pop Culture']);
  profile('jbhifi','JB Hi-Fi','retail','JB Hi-Fi','Packs|Sealed releases','Search gaming and collectibles. Product and store pickup vary by branch.', 'https://www.jbhifi.com.au/collections/collectibles-merchandise/pokemon-trading-cards?page=1',['JB Hi Fi']);
  profile('gamesmen','The Gamesmen','hobby','The Gamesmen','Packs|ETBs|Booster boxes','Independent games retailer in Penshurst. Check the Pokémon TCG catalog and store pickup.', 'https://www.gamesmen.com.au/pokemon/trading-card-game');
  profile('hobby','Trading card shop','hobby','Trading card shop','Check singles|Check sealed stock','Mapped as a trading-card specialist. Contact the store to confirm Pokémon formats and inventory.', 'https://support.pokemon.com/hc/en-us/articles/360000634514-How-can-I-find-where-Pok%C3%A9mon-products-are-available-to-buy');
  profile('montasy','Montasy Comics','hobby','Montasy Comics','Sealed cards|Local events','Midtown comic and card shop with Pokémon TCG in its catalog. Ask the store about singles and event schedules.', 'https://montasy.com/collections/trading-card-games');
  profile('401','401 Games','hobby','401 Games','Packs|ETBs|Singles','Independent retailer listing sealed Pokémon releases and singles. Check stock and pickup by location.', 'https://store.401games.ca/');
  profile('dark-sphere','Dark Sphere','hobby','Dark Sphere','English cards|Sealed|Play events','The Shepherd’s Bush shop has English Pokémon TCG and publishes a local play calendar.', 'https://www.darksphere.co.uk/c.php?c=0');
  profile('parkage','Parkage','hobby','Parkage','French cards|Japanese cards|Sealed','TCG specialist. Check the store page for which branch carries French and Asian-language releases.', 'https://www.parkage.com/fr/nos-boutiques');
  profile('hareruya','Hareruya2','hobby','晴れる屋2','Japanese singles|Sealed|Play space','Pokémon-only card shop with buy/sell counters and in-store pickup. The Akihabara Tower has a dedicated play space.', 'https://www.hareruya2.com/pages/store_menu-en',['Hareruya 2']);
  profile('juguetron','Juguetrón','toys','Juguetron','Pokémon cards|Check local stock','Mexico’s consumer-price monitor has tracked Pokémon cards at Juguetrón Insurgentes. Ask the branch which card releases and languages it stocks.', 'https://qqp.profeco.gob.mx/documento/MONITOREO_DE_PRECIOS_DE_JUGUETES_2025-2026.pdf');
  profile('coretcg','CoreTCG','hobby','CoreTCG','Singles|Sealed|Local pickup','Pasadena hobby shop with Pokémon cards and sealed products in its catalog.', 'https://coretcg.com/Products/0/3/0/Pokemon?games=3&producttypes=0');
  profile('mueller','Müller','toys','Müller','German boosters|Select boxed releases','Müller lists German Pokémon boosters in the toy department. Check whether the branch carries toys and trading cards.', 'https://www.mueller.de/c/spielwaren/spiele-puzzles/spiele/sammelkarten/pokemon/',['Mueller']);
  profile('emart','Emart','retail','이마트','Korean packs|Select promo sets','Pokémon Korea lists Emart as a retailer for select boxed releases. The toy aisle or an in-store Pokémon vending machine can be worth checking.',koreanRetail,['E-Mart']);
  profile('toys-kr','Toys “R” Us','toys','토이저러스','Korean packs|Select promo sets','Pokémon Korea names Toys “R” Us for select special sets. Ask the branch about booster stock and availability.',koreanRetail,['토이저러스','Toys R Us']);
  profile('homeplus','Homeplus','retail','홈플러스','Select promo sets|Check stock','Pokémon Korea has listed Homeplus for special sets. Product availability varies store by store.',koreanRetail);
  profile('mox','Mox Boarding House','hobby','Mox Boarding House','Pokémon TCG|Play events','Ballard tabletop retailer and café with a Pokémon League. Check the shop for sealed products and event dates.', 'https://www.moxboardinghouse.com/pages/seattle');
  profile('card-stand-jp','Pokémon Card Stand','official','ポケモンカードスタンド','Japanese sealed cards|Vending machine','Official card vending machine. Check the host facility’s hours and whether ticket gates restrict access.',japan+'services/pokemonstand/');

  const us = ['barnes','cvs','walgreens','target','gamestop','dollar','fivebelow','walmart','bestbuy','bam'];
  const ca = ['eb-ca','walmart-ca'];
  const au = ['eb-au','kmart','bigw','jbhifi'];
  const jp = ['pc-jp','yodobashi','bic'];
  const kr = ['card-kr','emart','toys-kr','homeplus'];
  const directories = {
    US:[['Pokémon retail locator','https://events.pokemon.com/en-us/locations'],['Official vending machine locations','https://support.pokemoncenter.com/hc/en-us/sections/13360842288916-Pok%C3%A9mon-Automated-Retail-Vending-Machines']],
    CA:[['Play! Pokémon store and event finder','https://events.pokemon.com/en-us/locations']],
    GB:[['Pokémon UK retailer directory','https://tcg.pokemon.com/en-gb/where-to-buy/']],
    FR:[['Play! Pokémon store and event finder','https://events.pokemon.com/en-us/locations']],
    DE:[['Pokémon Germany retailer directory','https://tcg.pokemon.com/de-de/where-to-buy/']],
    ES:[['Pokémon Spain retailer directory','https://tcg.pokemon.com/es-es/where-to-buy/']],
    JP:[['Official Japanese Pokémon TCG retailer finder','https://map.pokemon-card.com/'],['Official Pokémon Card Stands',japan+'services/pokemonstand/']],
    KR:[['Pokémon Korea card shops','https://pokemonkorea.co.kr/pokemon_cardshop/menu329'],['Official Pokémon card vending machines','https://www.pokemonkorea.co.kr/card_vending_machine']],
    AU:[['Play! Pokémon store and event finder','https://events.pokemon.com/en-us/locations']]
  };
  const cities = [
    ['new-york','New York','US','North America',40.754,-73.986,20,us,['NYC','Manhattan','Brooklyn','Jersey City']],
    ['los-angeles','Los Angeles','US','North America',34.054,-118.245,29,us,['LA','Hollywood']],
    ['chicago','Chicago','US','North America',41.881,-87.631,22,us,[]],
    ['houston','Houston','US','North America',29.76,-95.37,25,us,[]],
    ['dallas','Dallas–Fort Worth','US','North America',32.836,-97.034,37,us,['DFW','Dallas','Fort Worth','Plano']],
    ['atlanta','Atlanta','US','North America',33.76,-84.388,25,us,[]],
    ['miami','Miami','US','North America',25.775,-80.204,23,us,['Miami Beach']],
    ['seattle','Seattle','US','North America',47.609,-122.333,25,us,['Bellevue']],
    ['san-francisco','San Francisco Bay Area','US','North America',37.758,-122.327,35,us,['SF','Oakland','Berkeley']],
    ['toronto','Toronto','CA','North America',43.654,-79.384,25,ca,[]],
    ['vancouver','Vancouver','CA','North America',49.281,-123.12,21,ca,[]],
    ['montreal','Montréal','CA','North America',45.505,-73.574,23,ca,['Montreal']],
    ['mexico-city','Mexico City','MX','North America',19.432,-99.133,26,['juguetron'],['Ciudad de México','CDMX']],
    ['london','London','GB','Europe',51.507,-.128,25,['smyths-uk'],[]],
    ['manchester','Manchester','GB','Europe',53.481,-2.243,16,['smyths-uk'],[]],
    ['paris','Paris','FR','Europe',48.856,2.352,22,['fnac','smyths-fr'],[]],
    ['berlin','Berlin','DE','Europe',52.52,13.405,21,['smyths-de','mueller'],[]],
    ['madrid','Madrid','ES','Europe',40.417,-3.704,20,['game-es','corte'],[]],
    ['barcelona','Barcelona','ES','Europe',41.388,2.17,17,['game-es','corte'],[]],
    ['tokyo','Tokyo','JP','Japan',35.675,139.751,29,jp,['東京','Akihabara','Shibuya','Ikebukuro','Yokohama']],
    ['osaka','Osaka','JP','Japan',34.69,135.503,25,jp,['大阪','Umeda','Namba']],
    ['nagoya','Nagoya','JP','Japan',35.171,136.901,17,jp,['名古屋']],
    ['fukuoka','Fukuoka','JP','Japan',33.592,130.408,19,jp,['福岡','Hakata']],
    ['sapporo','Sapporo','JP','Japan',43.065,141.352,19,jp,['札幌']],
    ['seoul','Seoul','KR','South Korea',37.55,126.976,26,kr,['서울','Yongsan','Gangnam','Incheon']],
    ['busan','Busan','KR','South Korea',35.161,129.057,20,kr,['부산']],
    ['daegu','Daegu','KR','South Korea',35.868,128.603,17,kr,['대구']],
    ['sydney','Sydney','AU','Australia',-33.871,151.209,25,[...au,'gamesmen'],[]],
    ['melbourne','Melbourne','AU','Australia',-37.814,144.963,25,au,[]],
    ['brisbane','Brisbane','AU','Australia',-27.468,153.026,24,au,[]],
    ['perth','Perth','AU','Australia',-31.953,115.861,24,au,[]],
    ['adelaide','Adelaide','AU','Australia',-34.929,138.6,20,au,[]]
  ].map(([id,name,country,region,lat,lon,radius,brands,aliases]) => ({id,name,country,region,lat,lon,radius,brands,aliases}));
  window.STORE_ATLAS = {groups,profiles,cities,directories};
})();
