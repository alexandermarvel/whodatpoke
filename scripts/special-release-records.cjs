'use strict';

const products={}, cards={};
const wiki = article => 'https://bulbapedia.bulbagarden.net/wiki/'+article;
const standard = [{size:'standard'}];
function release(key,ids,{detail,stamps=[[]],printings=standard,...product}){
  products[key]={historical:true,...product};
  for(const id of ids)(cards[id]??={routes:[]}).routes.push({product:key,stamps,printings,detail});
}

const bog=wiki('Best_of_Game_(TCG)');
for(const [number,period] of [[1,'December 2002'],[2,'February 2003'],[4,'March 2003'],[5,'January 2003'],[6,'April 2003'],[7,'May 2003']]){
  release('best-of-game-'+number,['bog-'+number],{
    name:'Wizards BattleZone · '+period,kind:'tournament',source:bog,period,stamps:[[],['winner']],
    channel:'Wizards of the Coast Organized Play',
    detail:'Distributed through BattleZone. The regular card and the gold Winner-stamped printing were handed out through the program in different roles.'
  });
}
release('best-of-game-gen-con',['bog-3'],{
  name:'Gen Con 2003 · Professor Elm',kind:'event-giveaway',source:bog,period:'2003',
  channel:'Gen Con',detail:'Professor Elm was distributed at Gen Con. There is no documented Winner-stamped Professor Elm printing.'
});
for(const [id,month] of [['bog-8','June'],['bog-9','July']]){
  cards[id]={routes:[],status:'distribution-exception',
    reason:`The planned ${month} 2003 BattleZone tournament was canceled. That schedule does not establish when this surviving printing was actually distributed.`,
    evidence:[{label:'Best of Game distribution history',url:bog}]};
}

const futsal=wiki('Pok%C3%A9mon_Futsal_(TCG)');
release('futsal-club-kit',['fut2020-1'],{
  name:'The FA Pokémon Youth Futsal Programme kit',kind:'event-giveaway',
  source:wiki('Pikachu_on_the_Ball_(Pok%C3%A9mon_Futsal_1)'),period:'2020–21 season',
  channel:'Selected participating schools and clubs in England',stamps:[[],['pokemon-futsal']],
  detail:'Pikachu on the Ball was included in kit bundles for selected applicants to the youth futsal programme.'
});
release('futsal-pikachu-game',['fut2020-1'],{
  name:'Pikachu on the Ball · GAME purchase promotion',kind:'purchase-reward',
  source:'https://www.pokebeach.com/2022/11/pikachu-on-the-ball-promo-releasing-tomorrow-at-game',date:'2022-11-11',
  channel:'Participating GAME stores in the UK',stamps:[[],['pokemon-futsal']],
  detail:'The same card later became a gift with qualifying Pokémon TCG purchases at GAME.'
});
for(const [id,name] of [[2,'Eevee'],[3,'Grookey'],[4,'Scorbunny'],[5,'Sobble']]){
  release('futsal-game-'+id,['fut2020-'+id],{
    name:name+' on the Ball · GAME purchase promotion',kind:'purchase-reward',source:futsal,
    channel:'Participating GAME retailers in England',stamps:[[],['pokemon-futsal']],
    detail:'This Futsal card was a gift with qualifying Pokémon TCG purchases through GAME.'
  });
}
release('ancient-mew-international',['miscp-001'],{
  name:'Pokémon the Movie 2000 · Cinema ticket giveaway',kind:'movie-giveaway',source:wiki('Ancient_Mew_(The_Power_of_One_promo)'),
  period:'2000 · First week of the theatrical run',channel:'Participating cinemas',
  detail:'The international Ancient Mew was given to ticket holders during the opening week. The earlier Japanese pamphlet versions are separate printings.'
});
const yellow=wiki('Yellow_A_Alternate_cards_(TCG)');
release('yellow-a-mega-powers',['xya-24a','xya-28a','xya-54a','xya-55a'],{
  name:'Mega Powers Collection',kind:'retail-product',source:yellow,channel:'Retail collection box',
  detail:'The yellow A reprint was included in the collection as a fixed card. The original artwork belongs to its numbered expansion release.'
});
release('yellow-a-battle-arena',['xya-92a','xya-107a'],{
  name:'Battle Arena Decks: Black Kyurem vs. White Kyurem',kind:'retail-product',source:yellow,channel:'Retail prebuilt deck product',
  detail:'This alternate-art printing came in the Battle Arena Decks release.'
});

function energyIds(set,start){return Array.from({length:8},(_,index)=>set+'-'+String(start+index).padStart(3,'0'));}
for(const [start,name,date] of [[1,'Scarlet & Violet','2023-03-31'],[9,'Stellar Crown','2024-09-13'],[17,'Black Bolt and White Flare','2025-07-18']]){
  release('sve-launch-'+start,energyIds('sve',start),{
    name:name+' · SVE Basic Energy',kind:'energy-release',source:wiki('SVE'),date,channel:'Basic Energy series',
    detail:`This separately numbered Basic Energy design debuted alongside ${name}. Specific foil and stamped editions can have their own distribution.`
  });
}
release('mee-launch-1',energyIds('mee',1),{
  name:'Mega Evolution · MEE Basic Energy',kind:'energy-release',source:wiki('MEE'),date:'2025-09-26',channel:'Basic Energy series',
  detail:'This MEE Basic Energy design debuted alongside the Mega Evolution expansion.'
});
release('mee-launch-9',energyIds('mee',9),{
  name:'30th Celebration booster packs',kind:'energy-release',source:'https://www.pokemon.com/uk/pokemon-news/get-ready-for-pokemon-tcg-30th-celebration',
  date:'2026-09-16',channel:'Foil Basic Energy slot',stamps:[[],['30th-anniversary']],
  detail:'The 30th Celebration booster Energy slot introduced the YOSHIROTTEN MEE Basic Energy designs.'
});

const series={
  xyp:wiki('XY_Black_Star_Promos_(TCG)#Card_list'),smp:wiki('SM_Black_Star_Promos_(TCG)#Card_list'),
  svp:wiki('SVP_Black_Star_Promos_(TCG)#Card_list'),mep:wiki('MEP_Black_Star_Promos_(TCG)#Card_list')
};
const worlds2026='https://www.pokemon.com/uk/pokemon-news/pikachu-promo-cards-revealed-ahead-of-the-2026-world-championships';
const worlds=[
  [2014,'xyp-XY27'],[2015,'xyp-XY91'],[2016,'xyp-XY176'],
  [2017,'smp-SM78'],[2018,'smp-SM148'],[2019,'smp-SM231'],
  [2023,'svp-045'],[2024,'svp-150'],[2025,'svp-224'],[2026,'mep-092']
];
const placements=['staff','top-thirty-two','top-sixteen','top-eight','quarter-finalist','semi-finalist','finalist','champion'];
for(const [year,id] of worlds){
  const mark='worlds-'+year;
  const roles=year===2026?['staff']:placements;
  release(mark,[id],{
    name:year+' Pokémon World Championships',kind:'tournament',
    source:year===2026?worlds2026:series[id.split('-')[0]],period:String(year),
    channel:'World Championships competitor and event allocations',
    stamps:[[],[mark],...roles.flatMap(role=>[[role],[mark,role]])],
    detail:`${year<2020?'Champions Festival':'Paradise Resort'} was produced for the ${year} World Championships. Event staff and placement marks identify separate copies where present.`
  });
}
for(const [year,id,source] of [[2025,'svp-225',series.svp],[2026,'mep-093',worlds2026]]){
  release('worlds-celebration-attend-'+year,[id],{
    name:year+' Worlds Celebration · Attendance card',kind:'tournament',source,period:String(year),
    channel:'Participating Play! Pokémon locations',stamps:[[],['worlds-'+year]],
    detail:'Awarded for attending a participating Worlds Celebration event.'
  });
  release('worlds-celebration-winner-'+year,[id],{
    name:year+' Worlds Celebration · Winner card',kind:'tournament',source:year===2026?series.mep:source,
    period:String(year),channel:'Participating Play! Pokémon locations',stamps:[['winner'],['worlds-'+year,'winner']],
    detail:'The Winner version was a separate reward for winning at a participating Worlds Celebration.'
  });
}
for(const [year,id] of [[2025,'mep-028'],[2026,'mep-120']]){
  release('ace-trainer-reward-'+year,[id],{
    name:year+' Championship Reward Scheme · Ace Trainer',kind:'tournament',source:series.mep,period:String(year),
    channel:'Championship Reward Scheme',stamps:[['ace-trainer']],
    detail:'The Ace Trainer-stamped copy was issued through the Championship Reward Scheme.'
  });
}

const museum='https://pokemon.gamespress.com/Pokemon-x-Natural-History-Museum-Reveal-Pokecology-theme-and-products-';
release('museum-popup',['mep-Museum'],{
  name:'Pokémon × Natural History Museum pop-up',kind:'purchase-reward',source:museum,
  period:'January 26–April 19, 2026',channel:'Natural History Museum, London',printings:[{size:'jumbo'}],
  detail:'The oversized Pikachu was given with qualifying purchases of collaboration merchandise at the museum pop-up.'
});
release('museum-retail',['mep-Museum'],{
  name:'Pikachu at the Museum · UK retail promotion',kind:'purchase-reward',source:museum,date:'2026-01-30',
  channel:'Participating UK retailers',printings:[{size:'jumbo'}],
  detail:'Participating shops also offered this oversized card as a purchase bonus.'
});
const horizonsCollection='https://press.pokemon.com/en/releases/Supercharged-New-Pokemon-Trading-Card-Game-Expansion-Scarlet-VioletSur';
release('grand-adventure',['svp-191','svp-192'],{
  name:'Grand Adventure Collection',kind:'retail-product',source:horizonsCollection,date:'2024-11-15',
  channel:'Pokémon Center and participating retailers',stamps:[['horizons']],
  detail:'One of the two fixed standard-size promos in the box, both bearing the Pokémon Horizons logo.'
});
release('terapagos-grand-adventure',['svp-500'],{
  name:'Grand Adventure Collection',kind:'retail-product',source:horizonsCollection,date:'2024-11-15',
  channel:'Pokémon Center and participating retailers',printings:[{size:'jumbo'}],stamps:[['horizons']],
  detail:'Terapagos & Friends was the oversized promo in the box. It carries the Pokémon Horizons logo.'
});
const horizonsUK='https://www.pokemon.com/uk/pokemon-news/get-pokemon-horizons-the-series-pokemon-tcg-promo-cards-as-a-gift-with-purchase';
for(const [id,date,period] of [['svp-191','2024-11-15','November 15–December 14, 2024'],['svp-192','2024-12-15','December 15, 2024–January 14, 2025']]){
  release('horizons-uk-'+id,[id],{
    name:'Pokémon Horizons gift with purchase',kind:'purchase-reward',source:horizonsUK,date,period,
    periodLabel:'Announced promotion window',channel:'Pokémon Center and participating UK retailers',stamps:[['horizons']],
    detail:'Also offered as a bonus with qualifying Pokémon TCG purchases, while supplies lasted.'
  });
}

const battleAcademy='https://www.pokemon.com/us/pokemon-tcg/product-gallery/pokemon-trading-card-game-battle-academy-2024';
for(const [deck,numbers] of [['Armarouge',[105]],['Pikachu',[106,107,108,109]],['Darkrai',[110,111,112,113]]]){
  release('battle-academy-'+deck.toLowerCase(),numbers.map(n=>'svp-'+n),{
    name:'Battle Academy (2024) · '+deck+' deck',kind:'retail-product',source:battleAcademy,
    channel:'Fixed '+deck+' teaching deck',
    detail:'Included in the '+deck+' practice deck. The deck numbers guide the order for the practice game.'
  });
}
const training='Sun & Moon Trainer Kit: Alolan Sandslash & Alolan Ninetales';
release('sm-sandslash-ninetales-kit',['smp-SM127','smp-SM128'],{
  name:training,kind:'retail-product',source:series.smp,channel:'Retail Trainer Kit',
  detail:'Distributed in the corresponding fixed Alolan Sandslash or Alolan Ninetales half-deck. The deck-numbered and foil variants are Trainer Kit cards.'
});
for(const [id,product] of [['SM65','Alolan Raichu Figure Collection'],['SM186','Let’s Play, Eevee! Theme Deck'],['SM170','Detective Pikachu Café Figure Collection']]){
  release('sun-moon-special-'+id,['smp-'+id],{
    name:product,kind:'retail-product',source:series.smp,channel:'Retail product',
    detail:'The regular catalog printing was distributed in this product. Separately marked editions can have other origins.'
  });
}
release('detective-pikachu-theatre',['smp-SM190'],{
  name:'POKÉMON Detective Pikachu · Theatrical promotion',kind:'movie-giveaway',source:series.smp,period:'2019',
  channel:'Participating cinemas',detail:'The theatrical release was the original distribution for the regular SM190. The later home-media copy has a separate stamp and foil.'
});
release('detective-pikachu-store-events',['smp-SM198','smp-SM199','smp-SM200'],{
  name:'POKÉMON Detective Pikachu · In-store events',kind:'store-event',source:series.smp,period:'2019',
  channel:'Participating retailers',detail:'The regular promo was distributed during retailer events tied to the film. The stamped copies are associated with the On the Case Figure Collection.'
});
for(const [id,area,source] of [['svp-101','November 2023 Play! Pokémon attendance reward',series.svp],['svp-190','September 2024 Pokémon Gym attendance reward',series.svp]]){
  release('pikachu-'+id,[id],{
    name:area,kind:'event-giveaway',source,channel:'Participating organized-play events',
    stamps:id==='svp-101'?[[],['play-pokemon']]:[[]],detail:'A play event attendance promo. Separately stamped copies come from other campaigns.'
  });
}
release('svp-hawlucha-build-battle',['svp-007'],{
  name:'Scarlet & Violet Build & Battle Box',kind:'retail-product',source:series.svp,
  channel:'Prerelease and retail Build & Battle products',stamps:[['set-logo']],
  detail:'The English prerelease Hawlucha was included with Scarlet & Violet Build & Battle. The distinct Mexican purchase promo was Latin American Spanish.'
});
release('svp-hawlucha-staff',['svp-007'],{
  name:'Scarlet & Violet prerelease · Staff promo',kind:'tournament',source:series.svp,
  channel:'Prerelease event staff',stamps:[['set-logo','staff']],detail:'A separate Staff-stamped copy was allocated to event staff.'
});
const boltFlare='https://www.pokemon.com/uk/pokemon-news/pokemon-tcg-scarlet-violet-black-bolt-and-white-flare-product-showcase';
for(const [expansion,id,name] of [['Black Bolt','svp-209','Thundurus'],['White Flare','svp-210','Tornadus']]){
  release('regular-etb-'+id,[id],{
    name:expansion+' Elite Trainer Box',kind:'retail-product',source:boltFlare,date:'2025-07-18',
    channel:'Retail Elite Trainer Box',detail:`The box includes the full-art ${name} promo separately from the booster packs.`
  });
  release('center-etb-'+id,[id],{
    name:expansion+' Pokémon Center Elite Trainer Box',kind:'retail-product',source:series.svp,date:'2025-07-18',
    channel:'Pokémon Center',stamps:[['pokemon-center']],detail:'The Pokémon Center box included the separately stamped copy.'
  });
}
release('rocket-fall-mewtwo',['svp-216'],{
  name:'Team Rocket Fall 2025 Tin · Team Rocket’s Mewtwo ex',kind:'retail-product',source:series.svp,
  period:'Fall 2025',channel:'Retail tin',detail:'The tin’s featured promo has its own collector number. The earlier Team Rocket’s Mewtwo ex Box promo is SVP 205.'
});

module.exports={products,cards};
