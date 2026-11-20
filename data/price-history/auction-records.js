// Curated factual observations from publicly reported first-party auction results.
// These are individual sales, not daily valuations, and are never interpolated.
window.CARD_AUCTION_HISTORY={version:1,updated:'2026-11-16',records:[
  {edition:'en',cardId:'base1-4',printing:'holo|unlimited|',grade:'psa10',currency:'USD',source:'Heritage Auctions',sourceUrl:'https://comics.ha.com/c/search/results.zx?archive_state=5327&dept=1938&ic3=ViewItem-Auction-Archive-PreviousPricesHeritageExpanded-081514&mode=archive&si=2&sold_status=1526~1524&term=551468',sales:[
    {date:'2023-10-21',amount:11250,lot:'7333-36073'},
    {date:'2023-11-30',amount:9375,lot:'43183-78060'}
  ]},
  {edition:'en',cardId:'base1-4',printing:'holo|unlimited|',grade:'psa10',currency:'USD',source:'Heritage Auctions',sourceUrl:'https://comics.ha.com/comic-title-index/batman.s?ic3=ViewItem-Auction-Open-ShortDescriptionSMP-051517&id=9244C074-DD1E-475A-B39A-2014A4453678',sales:[{date:'2026-09-19',amount:28750,lot:'7459-36047'}]},
  {edition:'en',cardId:'base1-4',printing:'holo|unlimited|',grade:'psa9',currency:'USD',source:'Heritage Auctions',sourceUrl:'https://comics.ha.com/c/search/results.zx?archive_state=5327&dept=1938&ic3=ViewItem-Auction-Archive-PreviousPricesHeritageExpanded-081514&mode=archive&si=2&sold_status=1526~1524&term=551468',sales:[
    {date:'2023-11-08',amount:875,lot:'332345-57057'},
    {date:'2023-11-15',amount:1031.25,lot:'332346-58036'},
    {date:'2024-01-03',amount:968.75,lot:'332401-56062'}
  ]},
  {edition:'en',cardId:'base1-4',printing:'holo|unlimited|',grade:'psa8',currency:'USD',source:'Heritage Auctions',sourceUrl:'https://comics.ha.com/c/search/results.zx?archive_state=5327&dept=1938&ic3=ViewItem-Auction-Archive-PreviousPricesHeritageExpanded-081514&mode=archive&si=2&sold_status=1526~1524&term=551468',sales:[
    {date:'2023-03-08',amount:750,lot:'332310-57044'},
    {date:'2023-03-15',amount:575,lot:'332311-58056'},
    {date:'2023-03-29',amount:575,lot:'332313-60045'},
    {date:'2023-10-11',amount:750,lot:'332341-57070'},
    {date:'2024-01-17',amount:537.5,lot:'332403-58069'},
    {date:'2024-02-14',amount:525,lot:'332407-57050'},
    {date:'2024-05-08',amount:475,lot:'332419-57035'}
  ]},
  {edition:'en',cardId:'base1-4',printing:'holo|shadowless|1st-edition',grade:'psa10',currency:'USD',source:'Heritage Auctions',sourceUrl:'https://comics.ha.com/c/search/results.zx?archive_state=5327&dept=1938&ic3=ViewItem-Auction-Archive-PreviousPricesHeritageExpanded-081514&mode=archive&si=2&sold_status=1526~1524&term=551468',sales:[{date:'2023-12-17',amount:218750,lot:'7337-37070'}]},
  {edition:'en',cardId:'base1-4',printing:'holo|shadowless|1st-edition',grade:'psa9',currency:'USD',source:'Heritage Auctions',sourceUrl:'https://comics.ha.com/c/search/results.zx?archive_state=5327&dept=1938&ic3=ViewItem-Auction-Archive-PreviousPricesHeritageExpanded-081514&mode=archive&si=2&sold_status=1526~1524&term=551468',sales:[{date:'2021-11-06',amount:22200,lot:'7264-36111'},{date:'2023-07-07',amount:19375,lot:'7328-36083'}]}
]};

(() => {
  const archive=window.CARD_AUCTION_HISTORY;
  const psa='https://www.psacard.com/';
  function record(cardId,printing,grade,source,sourceUrl,sales) {
    archive.records.push({edition:'en',cardId,printing,grade,currency:'USD',source,sourceUrl,
      sales:sales.map(([date,amount,lot])=>({date,amount,lot}))});
  }
  const blastoise='cardfacts/non-sports-cards/1999-nintendo-pokemon-game/blastoise-holo-1st-edition-2/605247';
  record('base1-2','holo|shadowless|1st-edition','psa8','eBay auction via PSA',psa+blastoise,[
    ['2025-09-28',4100,'286828218342'],['2025-10-15',2550,'306538129624'],['2025-11-05',4277,'116847772114']
  ]);
  record('base1-2','holo|shadowless|1st-edition','psa9','eBay auction via PSA',psa+blastoise,[
    ['2025-07-27',8550,'306397799170']
  ]);
  const modern=(id,grade,cert,sales)=>record(id,'holo||',grade,'eBay auction via PSA',psa+'cert/'+cert+'/psa',sales);
  modern('swsh7-215','psa9','67532795',[
    ['2026-10-12',1945,'117445851400'],['2026-10-13',1629.69,'820197850053'],['2026-10-15',2050,'407276830347']
  ]);
  modern('swsh7-215','psa10','118875659',[
    ['2026-08-12',4075,'800461086196']
  ]);
  modern('sv03.5-199','psa10','106269162',[
    ['2026-11-16',1310.4,'800912410001'],['2026-11-16',1025,'237172802531']
  ]);
  modern('sv03.5-199','psa9','110686300',[
    ['2026-11-17',275,'800896990278'],['2026-11-17',325,'128189367064']
  ]);
  modern('sv03.5-199','psa9','86001896',[
    ['2026-10-22',345,'377575854113'],['2026-10-22',335,'128139343498']
  ]);
  const fanatics=(grade,auction,lot,slug,date,price)=>record('swsh7-215','holo||',grade,'Fanatics Collect',
    'https://www.fanaticscollect.com/'+auction+'/'+lot+'/'+slug,[[date,price,lot]]);
  fanatics('bgsBlack10','premier','6937e346-1410-11f1-96a4-0a58a9feac02','2021-pokemon-sword-shield-evolving-skies-alt-art-umbreon-vmax-215-bgs-10-black-label','2026-03-20',33600);
  fanatics('bgsBlack10','weekly','a9035c02-6e0d-11f0-8274-0a58a9feac02','2021-pokemon-swsh-evolving-skies-alt-art-umbreon-vmax-215-bgs-10-black-label','2025-08-11',14400);
  record('swsh7-215','holo||','bgsBlack10','Heritage Auctions',
    'https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-umbreon-vmax-215-evolving-skies-bgs-trading-card-game-black-label-pristine-10-the-pokemon-company-2021-alt-art-sec/a/7458-37049.s',
    [['2026-06-26',32500,'7458-37049']]);
  fanatics('cgcPristine10','weekly','debd24b0-9218-11f1-ad92-02ffcc23738f','2021-pokemon-sword-shield-evolving-skies-full-art-umbreon-vmax-215-cgc-10-pristine','2026-08-17',3600);
  fanatics('cgcPristine10','weekly','2141bcaa-fc42-11f0-8f1f-0ab460b54883','pokemon-sword-shield-evolving-skies-full-art-umbreon-vmax-215-cgc-10-pristine','2026-02-09',3960);
  fanatics('cgcPristine10','weekly','d92b0cbe-574b-11f0-8481-022ff6a22105','2021-pokemon-swsh-evolving-skies-alt-art-umbreon-vmax-215-cgc-10-pristine','2025-07-07',3240);
  archive.updated='2026-11-19';
})();
