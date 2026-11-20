const R=require('./swsh-promo-source-records.cjs');
const {products,cards,restrictions,add,link,note,id,range,merch,gallery,checklist,standard,both}=R;
const catalog=require('node:fs');
const cardNames=new Map(JSON.parse(catalog.readFileSync(require('node:path').resolve(__dirname,'../.promo-research/catalog-swshp.json'),'utf8')).cards.map(c=>[Number(c.localId.slice(4)),c.name]));
// Branded checklane and three-pack blisters, identified by their included promo.
const blisterWaves=[
 ['Sword & Shield',[10,11],[12,13],[3463,3441,null,7310]],
 ['Rebel Clash',[26,27],[28,29],[3467,3469,null,3470]],
 ['Darkness Ablaze',[39,40],[41,42],[3495,3491,3497,null]],
 ['Vivid Voltage',[70,71],[72,73],[3503,3512,3505,null]],
 ['Battle Styles',[92,93],[94,95],[3270,3266,null,3268]],
 ['Chilling Reign',[116,117],[118,119],[3203,3211,null,3209]],
 ['Evolving Skies',[126,127],[128,129],[1729,1728,null,2949]],
 ['Fusion Strike',[172,173],[174,175],[2912,2910,2902,null]],
 ['Brilliant Stars',[189,190],[191,192],[2886,2883,null,2880]],
 ['Astral Radiance',[209,210],[211,212],[2868,2862,2867,null]],
 ['Lost Origin',[244,245],[246,247],[2813,null,2827,null]],
 ['Silver Tempest',[273,274],[275,276],[2796,2797,2803,null]]
];
for(const [set,single,triple,photos] of blisterWaves)for(const [i,n] of [...single,...triple].entries()){
 const format=i<2?'Single Pack Blister':'Three Pack Blister';
 add('swsh-blister-'+n,set+' '+format+' · '+cardNames.get(n),[n],{source:merch(set+' Blisters'),photoId:photos[i],...([10,11,12,13,39,40].includes(n)?{printings:[{size:'standard',type:'holo',foil:'cosmos',subtype:null}]}:{}),detail:'The '+cardNames.get(n)+' '+format.toLowerCase()+' for '+set+' included this numbered foil promo, '+(i<2?'one booster pack':'three booster packs')+' and a coin. The alternative blister artwork carried a different promo.'});
}
// A cereal mini-pack is not the retail checklane blister with the same number.
add('swsh-cereal','General Mills · Pokémon 25th Anniversary cereal mini packs',[10,11,12,13,40],{kind:'food-promotion',period:'2021',source:merch('General Mills 25th Anniversary Mini Packs'),channel:'Participating General Mills cereal packages · United States',market:'English cereal-promotion printing',printings:[{size:'standard',type:'holo',foil:null,subtype:null}],detail:'This alternate printing was distributed in Pokémon mini packs inside participating General Mills cereal boxes for the 25th Anniversary campaign. It is distinct from the Cosmos-holo retail blister printing. No card-specific insertion rate is asserted.'});
add('swsh-cereal-pikachu','General Mills · 25th Anniversary Pikachu mini-pack promo',[39],{kind:'food-promotion',period:'2021',source:merch('General Mills 25th Anniversary Mini Packs'),channel:'Participating General Mills cereal packages · United States',stamps:[['25th-celebration']],detail:'The anniversary-marked Pikachu SWSH039 came from the General Mills cereal mini-pack campaign. The Cosmos-holo, unstamped retail blister version was distributed separately.'});
// Build & Battle: one of four possible included promos, never a promised pull.
const leagueReport='https://www.pokebeach.com/2023/05/tpci-sending-out-unreleased-staff-promos-to-pokemon-leagues';
for(const [set,nums,photoId,staff] of [
 ['Sword & Shield',range(6,9),3440,'original'],['Rebel Clash',range(22,25),3473,'original'],['Darkness Ablaze',range(35,38),3490,'original'],['Vivid Voltage',range(66,69),1712,'original'],
 ['Battle Styles',range(88,91),3271,'unissued'],['Chilling Reign',range(112,115),2030,'unissued'],['Evolving Skies',range(122,125),99,'later'],['Fusion Strike',range(168,171),622,'unissued'],
 ['Brilliant Stars',range(185,188),1491,'later'],['Astral Radiance',range(205,208),2029,'later'],['Lost Origin',range(240,243),1489,'later'],['Silver Tempest',range(269,272),2798,'returned']
]){
 const slug=set.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-');
 add('swsh-build-'+slug,set+' Build & Battle Box',nums,{source:merch(set+' Build & Battle Box'),photoId,stamps:[['set-logo']],detail:'One of four possible foil promos in the '+set+' Build & Battle product. Each box supplied a promo with its deck-building cards and booster packs; it did not guarantee this particular Pokémon. The STAFF-marked printing has a separate distribution history.'});
 if(staff==='unissued'){
  note(nums,[['set-logo','staff'],['staff']],'The normal STAFF distribution was not released for this expansion. These cards should not be assigned to the retail Build & Battle box or presented as ordinary participant prizes.');
  if(set==='Chilling Reign'){const c=cards[id(112)];c.printingNotes[0]={...c.printingNotes[0],status:'distribution-exception',reason:'Regular Chilling Reign STAFF distribution was withheld. A small number of STAFF Cinderace copies were documented accidentally mixed into Build & Battle boxes, including in Europe. This is an exceptional factory mix-up, not a guaranteed retail insert or an ordinary staff reward.',evidence:[{label:'Contemporaneous distribution report',url:leagueReport}]};}
 }else{
  add('swsh-staff-'+slug,set+' · STAFF promo distribution',nums,{kind:staff==='later'?'league':'tournament',source:staff==='later'?leagueReport:checklist,period:staff==='later'?'May 2023 · European League shipments documented':staff==='returned'?'November 2022 · staff distribution resumed':undefined,channel:staff==='later'?'European Pokémon League organizers':set+' Prerelease staff',stamps:[['set-logo','staff'],['staff']],detail:staff==='later'?'These STAFF-marked copies were withheld from the original expansion launch, then documented in shipments to European Pokémon Leagues in May 2023. The regular Build & Battle promo was a different distribution.':'The STAFF-marked version was allocated separately to event staff. It was not the regular promo randomly included with retail Build & Battle decks.'});
  if(staff==='returned')add('swsh-staff-silver-league','Silver Tempest · European League STAFF redistribution',nums,{kind:'league',source:leagueReport,period:'May 2023 · shipments reported',channel:'European Pokémon League organizers',stamps:[['set-logo','staff'],['staff']],detail:'Silver Tempest STAFF promos were also documented among the later shipments sent to European Pokémon Leagues. This later route is separate from the initial return of prerelease staff promos in November 2022.'});
 }
}
// Standard V Battle Deck inclusions. Each Pokémon has its own deck version.
for(const [nums,names,photos] of [[[100,101],['Venusaur','Blastoise'],[2195,2379]],[[104,105],['Victini','Gardevoir'],[2404,null]],[[147,148],['Rayquaza','Noivern'],[2202,2408]],[[199,200],['Lycanroc','Corviknight'],[null,2280]],[[223,224],['Mewtwo','Melmetal'],[2841,2836]],[[263,266],['Zeraora','Deoxys'],[1366,1365]]]){
 for(const [i,n] of nums.entries())add('swsh-battle-deck-'+n,'V Battle Deck · '+names[i]+' V',[n],{source:merch('V Battle Deck—'+names[0]+' vs. '+names[1]),photoId:photos[i],detail:'The matching '+names[i]+' ready-to-play V Battle Deck included this numbered Pokémon V. The opposing deck in the same release featured '+names[1-i]+' and a different promo.'});
}
for(const [n,name,photoId] of [[108,'Empoleon',121],[109,'Tyranitar',120]])add('swsh-strikers-'+n,'V Strikers Tin · '+name+' V',[n],{source:merch('V Strikers Tins'),photoId});
add('swsh-toolkit-2021','Trainer’s Toolkit 2021',[110],{source:merch("Trainer's Toolkit 2021"),photoId:1994,detail:'The 2021 Trainer’s Toolkit included two copies of Crobat V SWSH110 among its deck-building cards. This was supplied toolkit artwork rather than a random Darkness Ablaze Crobat pull.'});
add('swsh-toolkit-2022','Trainer’s Toolkit 2022',[250],{source:merch("Trainer's Toolkit 2022"),photoId:1348,detail:'The 2022 Trainer’s Toolkit included two copies of Lumineon V SWSH250 among its deck-building cards, alongside Trainer cards, Energy and accessories.'});
add('swsh-toolkit-2023','Trainer’s Toolkit 2023',[306,307],{source:'https://www.pokemon.com/uk/pokemon-tcg/product-gallery/trainers-toolkit-2023',date:'2023-06-09',photoId:2220,detail:'Arceus V SWSH306 and Arceus VSTAR SWSH307 were both supplied in the 2023 Trainer’s Toolkit with the deck-building cards and accessories. They are the final two numbered Sword & Shield Black Star promos.'});
for(const [n,name,photoId] of [[149,'Flareon',null],[150,'Vaporeon',null],[151,'Jolteon',null]])add('swsh-eevee-tin-'+n,'Eevee Evolutions Tin · '+name+' V',[n],{source:merch('Eevee Evolutions Tins'),photoId});
for(const [n,name,photoId] of [[201,'Espeon',582],[202,'Sylveon',584],[203,'Umbreon',583]])add('swsh-heroes-'+n,'V Heroes Tin · '+name+' V',[n],{source:merch('V Heroes Tins'),photoId});
add('swsh-eevee-premium','Eevee Evolutions Premium Collection',[65,149,150,151,194,196,201,202,203],{source:merch('Eevee Evolutions Premium Collection'),photoId:1390,detail:'This collection included Eevee V and all eight Eeveelution Pokémon V promos together, nine cards in total. The same numbered artworks also appeared in their respective tins or Special Collections; it was not a box of nine random Eeveelution pulls.'});
// Each VSTAR product has standard V + VSTAR and an oversized VSTAR copy.
for(const [nums,name,photoId] of [[[194,195],'Leafeon',578],[[196,197],'Glaceon',579],[[213,214],'Lucario',587],[[248,249],'Kleavor',969],[[253,254],'Origin Forme Palkia',1360],[[255,256],'Origin Forme Dialga',1359]]){
 const title=name+([194,196].includes(nums[0])?' VSTAR Special Collection':' VSTAR Premium Collection');
 add('swsh-vstar-'+nums[0],title,nums,{source:merch(title),photoId,detail:'The matching collection included both '+name+' V and '+name+' VSTAR as standard-size promos, plus an oversized VSTAR. These supplied cards share the product but have different printed promo numbers.'});
 cards[id(nums[1])].routes.at(-1).printings=both;
}
add('swsh-arceus-figure','Arceus V Figure Collection',[204],{source:merch('Arceus V Figure Collection'),detail:'The Arceus V Figure Collection included this landscape-art Arceus V promo and an Arceus figure. It is a different printing from the metal Arceus cards in the later Ultra-Premium Collection.'});
for(const [n,name,photoId] of [[237,'Hisuian Typhlosion',1343],[238,'Hisuian Decidueye',1342],[239,'Hisuian Samurott',1344]])add('swsh-divergent-'+n,'Divergent Powers Tin · '+name+' V',[n],{source:merch('Divergent Powers Tins'),photoId});
for(const [n,name,photoId] of [[257,'Rotom',1361],[258,'Gallade',1362],[259,'Giratina',1363]])add('swsh-hidden-potential-'+n,'Hidden Potential Tin · '+name+' V',[n],{source:merch('Hidden Potential Tins'),photoId});
for(const [nums,name] of [[[263,264,265],'Zeraora'],[[266,267,268],'Deoxys']]){
 add('swsh-battle-box-'+nums[0],name+' VMAX & VSTAR Battle Box',nums,{source:merch(name+' VMAX & VSTAR Battle Box'),detail:'All three '+name+' promos—V, VMAX and VSTAR—were included in the Battle Box, together with an oversized VSTAR. The V artwork also appeared in a separate V Battle Deck.'});
 cards[id(nums[2])].routes.at(-1).printings=both;
}
add('swsh-zoroark','Hisuian Zoroark VSTAR Premium Collection',[297,298],{source:merch('Hisuian Zoroark VSTAR Premium Collection'),photoId:1371,detail:'Hisuian Zoroark V SWSH297 and Hisuian Zoroark VSTAR SWSH298 were included together in this collection. An oversized Zoroark V and other accessories were separate contents.'});
cards[id(297)].routes.at(-1).printings=both;
for(const [n,name,photoId] of [[152,'Professor Juniper',966],[251,'Cyrus',1477],[302,'Klara',1478]])add('swsh-tournament-'+n,name+' Premium Tournament Collection',[n],{source:merch(name+' Premium Tournament Collection'),photoId,detail:'The full-art '+name+' Supporter was included with the matching Premium Tournament Collection’s deck-building accessories, additional Trainer cards and booster packs.'});
module.exports=R;
