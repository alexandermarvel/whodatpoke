// Documented locations. Coordinates in large venues approximate the entrance or host building.
(() => {
  const jp = 'https://shop.pokemon.co.jp/en/';
  const stands = jp+'services/pokemonstand/';
  const kr = 'https://pokemonkorea.co.kr/pokemon_cardshop/';
  const uk = 'https://www.smythstoys.com/uk/en-gb/storefinder/storedetails/';
  const emart = 'https://store.emart.com/branch/list.do?trcknCode=main_shop';
  window.STORE_ATLAS_VERIFIED = {
    'new-york': [
      ['montasy','Montasy Comics Midtown',40.75112,-73.982228,'431 Fifth Avenue, 2nd floor, Manhattan','https://montasy.com/collections/trading-card-games']
    ],
    'los-angeles': [
      ['coretcg','CoreTCG',34.1327,-118.1477,'770 S Arroyo Parkway #110, Pasadena','https://www.coretcg.com/ContactUs']
    ],
    seattle: [
      ['mox','Mox Boarding House Seattle',47.664994,-122.380434,'5105 Leary Avenue NW, Seattle','https://www.moxboardinghouse.com/pages/seattle']
    ],
    toronto: [
      ['401','401 Games Downtown',43.660663,-79.382594,'431 Yonge Street, Toronto','https://store.401games.ca/pages/toronto-vaughan-locations-hours'],
      ['401','401 Games Vaughan',43.798928,-79.499897,'7700 Keele Street, Vaughan','https://store.401games.ca/pages/toronto-vaughan-locations-hours']
    ],
    'mexico-city': [
      ['juguetron','Juguetrón Insurgentes',19.411196,-99.166572,'Avenida Insurgentes Sur, Ciudad de México','https://qqp.profeco.gob.mx/documento/MONITOREO_DE_PRECIOS_DE_JUGUETES_2025-2026.pdf']
    ],
    london: [
      ['dark-sphere','Dark Sphere Shepherd’s Bush',51.50335,-.21829,'Unit 8, W12 Shopping Centre, Shepherd’s Bush','https://www.darksphere.co.uk/shopSB.php'],
      ['smyths-uk','Smyths Toys Old Kent Road',51.4888,-.0847,'Unit 1a, Southernwood Retail Park, Old Kent Road, London SE1 5JJ','https://www.smythstoys.com/uk/en-gb/storefinder']
    ],
    manchester: [
      ['smyths-uk','Smyths Toys Salford',53.48254,-2.32903,'Unit 6, West One Retail Park, Gilda Brook Road, Salford',uk+'salford'],
      ['smyths-uk','Smyths Toys Stockport',53.4141,-2.1509,'Unit 1b, The Peel Centre, Great Portwood Street, Stockport',uk+'stockport']
    ],
    paris: [
      ['parkage','Parkage · Rue de l’Épée-de-Bois',48.8416,2.3514,'11 rue de l’Épée-de-Bois, 75005 Paris','https://www.parkage.com/fr/nos-boutiques']
    ],
    berlin: [
      ['mueller','Müller East Side Mall',52.506465,13.446063,'Tamara-Danz-Straße 11, Berlin','https://www.mueller.de/b/make-up-factory/make-up-service-filiale/'],
      ['mueller','Müller Wilmersdorfer Straße',52.509498,13.304654,'Wilmersdorfer Straße 46, Berlin','https://www.mueller.de/b/make-up-factory/make-up-service-filiale/']
    ],
    tokyo: [
      ['pc-jp','Pokémon Center TOKYO DX',35.680535,139.774413,'Nihombashi Takashimaya S.C. East, 5F, Chuo',jp],
      ['pc-jp','Pokémon Center SHIBUYA',35.661965,139.698418,'Shibuya PARCO 6F, 15-1 Udagawa-cho',jp+'shop/pokemoncenter-shibuya/'],
      ['pc-jp','Pokémon Center MEGA TOKYO',35.728894,139.719183,'Sunshine City alpa 2F, Higashi-Ikebukuro, Toshima',jp],
      ['pc-jp','Pokémon Center SKYTREE TOWN',35.710022,139.812269,'Tokyo Solamachi East Yard 4F, Oshiage, Sumida',jp],
      ['pc-jp','Pokémon Center YOKOHAMA',35.464642,139.624611,'Yokohama Sky Building 8F, Takashima, Nishi',jp],
      ['pc-jp','Pokémon Store Tokyo Station',35.6812,139.7671,'First Avenue Tokyo Station 1F, 1-9-1 Marunouchi, Chiyoda',jp],
      ['hareruya','Hareruya2 Akihabara Tower',35.698043,139.765874,'Ishimaru No. 3 Building, 1-2-13 Sotokanda, Chiyoda','https://www.hareruya2.com/pages/store_tower-en'],
      ['card-stand-jp','Pokémon Card Stand · Ikebukuro',35.7295,139.7109,'Tobu Ikebukuro Station, B1F Orange Road and by AZLM TOBU',stands],
      ['card-stand-jp','Pokémon Card Stand · Hanzomon',35.6859,139.7416,'Tokyo Metro Hanzomon Station, Chiyoda',stands],
      ['card-stand-jp','Pokémon Card Stand · Suitengumae',35.6827,139.7852,'Tokyo Metro Suitengumae Station, Chuo',stands],
      ['card-stand-jp','Pokémon Card Stand · Haneda T1',35.5485,139.7848,'Haneda Airport Terminal 1, 2F, Ota',stands]
    ],
    osaka: [
      ['pc-jp','Pokémon Center OSAKA',34.701907,135.496445,'LUCUA South 13F, 3-1-1 Umeda, Kita',jp],
      ['pc-jp','Pokémon Center OSAKA DX',34.672961,135.500766,'Daimaru Shinsaibashi Main 9F, 1-7-1 Shinsaibashisuji, Chuo',jp],
      ['card-stand-jp','Pokémon Card Stand · Osaka Station',34.70245,135.49593,'Eki Marché Osaka, JR Osaka Station',stands],
      ['card-stand-jp','Pokémon Card Stand · Shin-Osaka Station',34.73338,135.50019,'Eki Marché Shin-Osaka Sotoe, JR Shin-Osaka Station',stands]
    ],
    nagoya: [
      ['pc-jp','Pokémon Center NAGOYA',35.163656,136.907727,'Nagoya PARCO East 2F, 3-29-1 Sakae, Naka',jp]
    ],
    fukuoka: [
      ['pc-jp','Pokémon Center FUKUOKA',33.588879,130.419124,'Hakata Marui 2F, 9-1 Hakataekichuogai, Hakata',jp]
    ],
    sapporo: [
      ['pc-jp','Pokémon Center SAPPORO',43.067487,141.349482,'Daimaru Sapporo 8F, 4-7 Kita-5-jonishi, Chuo',jp]
    ],
    seoul: [
      ['card-kr','Pokémon Card Shop Yongsan · 용산',37.52929,126.96542,'서울 용산구 한강대로23길 55, 아이파크몰 리빙파크 8층',kr+'menu329'],
      ['emart','Emart Yongsan · 이마트 용산점',37.5288,126.9649,'아이파크몰, 서울 용산구 한강대로23길 55',emart],
      ['emart','Emart Sinwol · 이마트 신월점',37.53977,126.82881,'서울 양천구 화곡로 59',emart]
    ],
    busan: [
      ['card-kr','Card Base Busan · 카드베이스 부산',35.20538,129.07971,'부산 동래구 명륜로129번길 54, 4층',kr+'menu661']
    ],
    daegu: [
      ['card-kr','Trainer School Daegu · 트레이너 스쿨 대구',35.83784,128.557209,'대구 달서구 성당동 488-1, 2층',kr+'menu246'],
      ['emart','Emart Wolbae · 이마트 월배점',35.8172735,128.5228774,'대구 달서구 진천로 92',emart]
    ],
    sydney: [
      ['gamesmen','The Gamesmen Penshurst',-33.962297,151.079444,'491 Forest Road, Penshurst NSW 2222','https://www.gamesmen.com.au/location']
    ]
  };
})();
