// Original acquisition routes, cross-checked by printed number + card name.
// These records describe past distributions, never current availability promises.
const cards={},products={},id=n=>'P-A-'+String(n).padStart(3,'0'),base='https://www.serebii.net/tcgpocket/';
function route(key,name,numbers,source,detail,extra={}){
  products[key]={name,kind:'digital-event',channel:'Pokémon TCG Pocket',market:'Digital card · not a physical retail product',source,...extra};
  for(const n of numbers)(cards[id(n)]??={routes:[]}).routes.push({product:key,stamps:[[]],detail});
}
route('pocket-shop','In-game shop · Shop Tickets',[1,2,3,4,5,6,7],base+'promo-a/','Purchase this numbered Trainer card for 2 Shop Tickets in the in-game shop.',{kind:'digital-shop'});
// An additional onboarding route is documented separately; a shop route alone is incomplete.
route('pocket-guide','Advanced player guide rewards',[1,2,3,4,6],'https://pokemongohub.net/post/guide/how-to-get-all-promo-cards/','Awarded for its corresponding advanced player-guide lesson in the Battle tab. This is an additional acquisition route to the Shop Ticket purchase.',{kind:'digital-mission'});
route('pocket-pokedex-gift','Pokédex login gift',[8],'https://www.serebii.net/tcgpocket/promo-a/008.shtml','Distributed as an in-game login campaign gift, rather than the Shop Ticket printing numbered P-A 004.',{kind:'digital-gift',period:'Campaign began January 20, 2025',periodLabel:'Documented campaign'});
route('pocket-pikachu-premium','Premium shop · Pikachu',[9],'https://www.serebii.net/tcgpocket/promo-a/009.shtml','A Premium Pass shop reward costing 1 Premium Ticket. This is distinct from the other numbered Pikachu promos.',{kind:'digital-shop'});
for(const [month,year,n] of [['December',2024,10],['January',2025,25],['February',2025,34],['March',2025,42],['April',2025,52],['May',2025,66],['June',2025,74],['July',2025,84],['August',2025,93]])route('pocket-premium-'+n,'Premium Pass · '+month+' '+year,[n],base+'promo-a/'+String(n).padStart(3,'0')+'.shtml','Claimed through that month’s Premium Pass missions/login reward. A Premium Pass was required.',{kind:'digital-mission',period:month+' '+year,periodLabel:'Original reward month'});
const drop=[
 ['laprasex','Lapras ex',1,[13,14,15,16,17],'November 5–18, 2024'],
 ['venusaur','Venusaur',2,[18,19,20,21,22],'November–December 2024'],
 ['blastoise','Blastoise',3,[27,28,29,30,31],'January 1–15, 2025'],
 ['cresseliaex','Cresselia ex',4,[35,36,37,38,39],'February 3–17, 2025'],
 ['gible','Gible',5,[43,44,45,46,47],'March 3–17, 2025'],
 ['pawmot','Pawmot',6,[53,54,55,56,57],'April 7–17, 2025'],
 ['rayquazaex','Rayquaza ex',7,[60,61,62,63,64],'April 30–May 13, 2025'],
 ['alolanninetales','Alolan Ninetales',8,[69,70,71,72,73],'May 16–26, 2025'],
 ['ultrabeast','Ultra Beast',9,[75,76,77,78,79,80,81],'June 4–14, 2025'],
 ['alcremie','Alcremie',10,[85,86,87,88,89],'July 2–12, 2025'],
 ['blisseyex','Blissey ex',11,[94,95,96,97,98],'August 6–16, 2025']
];
for(const [slug,name,vol,numbers,period] of drop)route('pocket-drop-'+vol,name+' Drop Event · Promo Pack A Series Vol. '+vol,numbers,base+'events/'+slug+'dropevent.shtml','A random card from Promo Pack A Series Vol. '+vol+', awarded through solo event battles. This card is one of that event pack’s possible contents, not a guaranteed copy from each pack.',{period,periodLabel:'Original event · source dates',delivery:'random-pack'});
const wonder=[
 ['wonderpickeventpart1','Chansey & Meowth',[11,12],'November 1–15, 2024'],
 ['wonderpickeventdecember2024part1','Bulbasaur & Magnemite',[23,24],'December 6–20, 2024'],
 ['wonderpickeventjanuary2025part1','Charmander & Squirtle',[32,33],'January 7–22, 2025'],
 ['wonderpickeventfebruary2025part1','Chimchar & Togepi',[40,41],'February 7–21, 2025'],
 ['wonderpickeventmarch2025part1','Manaphy & Snorlax',[48,49],'March 10–24, 2025'],
 ['wonderpickeventapril2025','Pachirisu & Riolu',[58,59],'April 16–26, 2025'],
 ['wonderpickeventmay2025','Cosmog & Lycanroc',[67,68],'May 9–19, 2025'],
 ['wonderpickeventjune2025','Poipole & Stufful',[82,83],'June 12–22, 2025'],
 ['wonderpickeventjuly2025','Togedemaru & Greedent',[90,91],'July 11–21, 2025'],
 ['wonderpickeventaugust2025','Marill & Weavile',[99,100],'August 14–24, 2025']
];
for(const [slug,name,numbers,period] of wonder)route('pocket-'+slug,name+' Wonder Pick Event',numbers,base+'events/'+slug+'.shtml','Obtained through the event’s special Wonder Picks. Check the numbered promo: a standard card of the same Pokémon is a different printing.',{period,periodLabel:'Original event · source dates',delivery:'wonder-pick'});
route('pocket-new-year','New Year event missions',[26],base+'events/newyeareventmissions.shtml','An event mission/login reward for the 2025 New Year celebration.',{kind:'digital-mission',period:'January 2025',periodLabel:'Original event'});
route('pocket-starter-missions','ex Starter Deck Missions',[51],base+'events/exstarterdeckmissions.shtml','Reward for the “Collect 50 cards” mission during the ex Starter Deck campaign.',{kind:'digital-mission',period:'March 27–April 27, 2025',periodLabel:'Original event'});
route('pocket-rayquaza-missions','Special Missions 2025',[65],base+'events/specialmissions2025.shtml','Reward for winning 50 battles during Special Missions 2025. This is the mission printing, separate from the random event-pack Rayquaza ex numbered P-A 064.',{kind:'digital-mission',period:'April–May 2025',periodLabel:'Original event'});
route('pocket-eevee-missions','Eevee Mass Outbreak missions',[92],'https://pokemongohub.net/post/guide/how-to-get-all-promo-cards/','Reward for collecting 2 Eevee cards during the Eevee Mass Outbreak event.',{kind:'digital-mission',period:'July 2025',periodLabel:'Original event'});
route('pocket-paid-mewtwo','Poké Gold + Mewtwo ex bundle',[50],'https://pokemongohub.net/post/guide/how-to-get-all-promo-cards/','Included with the paid 115 Poké Gold + Mewtwo ex promo bundle in the in-game shop. This shiny Mewtwo ex was not a booster-pack pull.',{kind:'digital-shop',period:'April 2025 offer',periodLabel:'Documented offer'});
// Later distributions are separate routes, with explicit eligible card numbers.
route('pocket-reissue-drop','PROMO Reissue Drop Event 2025',[13,14,15,16,17,18,19,20,21,22,27,28,29,30,31,35,36,37,38,39,43,44,45,46,47,53,54,55,56,57,69,70,71,72,73,75,76,77,78,79,80,81,85,86,87,88,89,94,95,96,97,98],base+'events/promoreissuedropevent2025.shtml','Returned in the 2025 reissue event. This event offered past promo packs and a ticket exchange for eligible numbered cards.',{period:'October 30–November 9, 2025',periodLabel:'Later reissue',delivery:'random-pack'});
route('pocket-reissue-wonder','PROMO Reissue Wonder Pick Event 2025',[11,12,23,24,32,33,40,41,48,49,58,59,67,68,82,83,90,91,99,100],base+'events/promoreissuewonderpickevent2025.shtml','Returned in the 2025 reissue event, with eligible numbered cards also offered through its event ticket exchange.',{period:'October 30–November 9, 2025',periodLabel:'Later reissue',delivery:'wonder-pick'});
module.exports={cards,products};
