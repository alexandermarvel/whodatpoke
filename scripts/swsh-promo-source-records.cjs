// Reviewed Sword & Shield acquisition records. Exact numbers, sizes, stamps and
// finishes are editorial decisions; product names never assign cards at runtime.
const products={},cards={},restrictions={};
const wiki=page=>'https://bulbapedia.bulbagarden.net/wiki/'+page.replaceAll(' ','_');
const checklist=wiki('SWSH Black Star Promos (TCG)'),merch=anchor=>wiki('Sword & Shield TCG Series merchandise')+'#'+anchor.replaceAll(' ','_');
const gallery=slug=>'https://www.pokemon.com/us/pokemon-tcg/product-gallery/'+slug;
const id=n=>'swshp-SWSH'+String(n).padStart(3,'0'),range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const standard=[{size:'standard',subtype:null}],both=[{size:'standard',subtype:null},{size:'jumbo',subtype:null}];
function link(key,nums,{stamps=[[]],printings=standard,detail}={}){for(const n of nums)(cards[id(n)]??={routes:[]}).routes.push({product:key,stamps,printings,detail});}
function add(key,name,nums,options={}){
 const {stamps=[[]],printings=standard,detail,...product}=options;
 if(products[key])throw Error('Duplicate Sword & Shield product '+key);
 products[key]={name,kind:'sealed-product',historical:true,channel:'Pokémon TCG retailers',market:'English printing · original product distribution',source:merch(name),evidence:[{label:'Numbered printing checklist',url:checklist}],...product};
 if(products[key].kind==='sealed-product'&&!product.date&&!product.period)products[key].launchDateUnverified=true;
 link(key,nums,{stamps,printings,detail:detail||'This numbered promo was included in the matching '+name+'. It was a supplied card, separate from random cards inside the booster packs.'});
}
function note(nums,stamps,reason,status='unissued',printings=standard){for(const n of nums)(cards[id(n)]??={routes:[]}).printingNotes=[...cards[id(n)].printingNotes||[],{stamps,printings,reason,status,evidence:[{label:'Printing release history',url:checklist}]}];}
// First Galar products: only the featured starter's numbered artwork is assigned
// to its matching version, even though all three first partners are pictured.
for(const [n,name,photoId] of [[1,'Grookey',131],[2,'Scorbunny',132],[3,'Sobble',133]])add('swsh-galar-'+n,'Galar Collection · '+name,[n],{date:'2019-11-15',photoId,source:'https://www.pokemon.com/uk/pokemon-tcg/product-gallery/galar-collection',detail:'The '+name+' Galar Collection introduced this numbered first-partner promo alongside the release of Pokémon Sword and Shield. The package also showed the other two first partners; their inclusion does not make every pictured card this numbered artwork.'});
add('swsh-galar-first-partner','First Partner Pack · Galar',[1,2,3],{source:merch('Galar First Partner Pack'),period:'2021 · 25th Anniversary campaign',photoId:602,stamps:[['25th-celebration']],printings:[{size:'jumbo',subtype:null}],detail:'This oversized reprint was included in the Galar First Partner Pack, part of the 25th Anniversary binder campaign. All three oversized first-partner cards were included together, unlike the earlier standard-size Galar Collection promos.'});
add('swsh-meowth','Meowth VMAX Special Collection',[4,5],{source:gallery('meowth-vmax-special-collection'),period:'January 2020',photoId:59,detail:'Meowth V SWSH004 and Meowth VMAX SWSH005 were included together, plus an oversized Meowth VMAX and booster packs. The two standard promos debuted Pokémon V and VMAX ahead of the first Sword & Shield expansion.'});
// Only SWSH005 has the documented jumbo version in this box.
cards[id(5)].routes[0].printings=both;
for(const [n,name,tin,box] of [[14,'Rillaboom',60,3444],[15,'Cinderace',61,3453],[16,'Inteleon',62,3457]]){
 add('swsh-galar-tin-'+n,'Galar Partners Tin · '+name+' V',[n],{source:merch('Galar Partners Tins'),photoId:tin,detail:'The '+name+' Galar Partners Tin included this standard-size Pokémon V as its featured foil promo. The other first-partner tins had different numbered cards.'});
 add('swsh-galar-box-'+n,'Galar Partners Box · '+name+' V',[n],{source:merch('Galar Partners Box'),photoId:box,printings:[{size:'jumbo',subtype:null}],detail:'The matching Galar Partners Box included the oversized '+name+' V. This route is for the jumbo printing, rather than assigning an oversized card to the standard collector tin.'});
}
for(const [n,name,photoId,tin] of [[17,'Toxtricity',63,48],[21,'Polteageist',56,49],[30,'Copperajah',51,47]]){
 add('swsh-v-box-'+n,name+' V Box',[n],{source:merch(name+' V Box'),photoId,printings:both,detail:'The '+name+' V Box included this standard foil promo and an oversized version of the same artwork, alongside booster packs.'});
 add('swsh-challenger-'+n,'Galar Challengers Tin · '+name+' V',[n],{source:merch('Galar Challengers Tins'),photoId:tin,detail:'A later standard-size distribution of the same numbered '+name+' V in the matching Galar Challengers Tin. The tin did not supply the box’s jumbo card.'});
}
for(const [n,name,photoId] of [[18,'Zacian',52],[19,'Zamazenta',53]])add('swsh-legends-tin-'+n,'Legends of Galar Tin · '+name+' V',[n],{source:merch('Legends of Galar Tins'),photoId});
add('swsh-figure','Sword & Shield Figure Collection',[20],{source:merch('Sword & Shield Figure Collection'),detail:'The Pikachu SWSH020 promo was included with the Galar first-partner figure collection. Its artwork features Pikachu with Grookey, Scorbunny and Sobble; the figure and promo were supplied contents.'});
for(const [n,name,photoId] of [[31,'Morpeko',55],[32,'Snorlax',54]])add('swsh-pin-'+n,name+' Pin Collection',[n],{source:merch(name+' Pin Collection'),photoId,detail:'The matching pin collection included this numbered foil promo and a pin of '+name+', together with booster packs.'});
add('swsh-chilling-two','Chilling Reign Two Pack Blister',[31],{source:merch('Chilling Reign Two Pack Blister'),detail:'Morpeko SWSH031 was redistributed as an included promo in this later two-pack blister. Its earlier release was the Morpeko Pin Collection.'});
for(const [n,name,photoId] of [[33,'Zacian',46],[34,'Zamazenta',3487]])add('swsh-true-steel-'+n,'True Steel Premium Collection · '+name,[n],{source:merch('True Steel Premium Collections'),photoId,detail:'The '+name+' version included its matching numbered promo, figure and pin. The Zacian and Zamazenta versions are separate products with different featured cards.'});
add('swsh-sirfetchd','Galarian Sirfetch’d V Box',[43],{source:merch("Galarian Sirfetch'd V Box"),photoId:40,printings:both});
add('swsh-eternatus-premium','Eternatus VMAX Premium Collection',[44,45],{source:merch('Eternatus VMAX Premium Collection'),photoId:41,detail:'Both Eternatus V SWSH044 and Eternatus VMAX SWSH045 were included as standard etched promos, with a separate oversized Eternatus VMAX. These differ from the Eternatus V SWSH064 tin artwork.'});
cards[id(45)].routes[0].printings=both;
// Champion's Path dates and product contents from the official launch announcement.
const champion='https://press.pokemon.com/en/releases/MEDIA-ALERT-Pokemon-Trading-Card-Game-Fans-Can-Relive-their-Adventures';
for(const [n,name,gym,photoId,date] of [[46,'Eldegoss','Turffield',78,'2020-09-25'],[47,'Drednaw','Hulbury',79,'2020-09-25'],[48,'Centiskorch','Motostoke',80,'2020-09-25'],[58,'Alcremie','Ballonlea',81,'2020-11-13'],[59,'Galarian Obstagoon','Spikemuth',82,'2020-11-13'],[60,'Duraludon','Hammerlocke',83,'2020-11-13']])add('swsh-champion-pin-'+n,'Champion’s Path Pin Collection · '+gym+' Gym',[n],{source:champion,photoId,date,detail:'The '+gym+' Gym pin collection included '+name+' as its numbered foil promo, with the corresponding Gym pin and three Champion’s Path booster packs. The promo represented that Gym Leader’s partner Pokémon.'});
for(const [key,name,nums,photoId] of [['circhester','Circhester',[51,54],85],['stow','Stow-on-Side',[52,53],86]])add('swsh-champion-special-'+key,'Champion’s Path Special Pin Collection · '+name,nums,{source:champion,date:'2020-10-02',photoId,detail:'Both numbered partner-Pokémon promos were included together, reflecting this Gym’s two different Leaders across Pokémon Sword and Shield. The collection also supplied both Gym-logo pins and booster packs.'});
add('swsh-champion-etb','Champion’s Path Elite Trainer Box',[50],{source:champion,date:'2020-09-25',photoId:39,detail:'The full-art Charizard V SWSH050 was a guaranteed included promo in the Champion’s Path ETB. It is different from the randomly pulled Shiny Charizard V in the expansion.'});
for(const [n,name,photoId,date] of [[49,'Dubwool',3518,'2020-09-25'],[55,'Hatterene',36,'2020-10-23']])add('swsh-champion-box-'+n,'Champion’s Path Collection · '+name+' V',[n],{source:champion,date,photoId,printings:both,detail:'The collection included a standard '+name+' V promo and an oversized copy, alongside four Champion’s Path booster packs.'});
add('swsh-champion-marnie','Champion’s Path Premium Collection · Marnie',[56,57],{source:champion,date:'2020-10-23',photoId:35,detail:'Morpeko V SWSH056 and Grimmsnarl V SWSH057 were included together in Marnie’s Champion’s Path collection. They are separate from the Marnie Supporter cards in her later Premium Tournament Collection.'});
cards[id(57)].routes[0].printings=both;
// Shining Fates: original official announcement dates, with matching tin/box variants.
const shining='https://press.pokemon.com/en/New-Pokemon-Trading-Card-Game-Shining-Fates-Expansion-Released';
add('swsh-shining-pikachu','Shining Fates Collection · Pikachu V',[61],{source:shining,date:'2021-02-19',photoId:19,printings:both});
add('swsh-shining-etb','Shining Fates Elite Trainer Box',[87],{source:gallery('shining-fates-elite-trainer-box'),date:'2021-02-19',photoId:9,detail:'Eevee VMAX SWSH087 was the included foil promo in the Shining Fates ETB. It was supplied with the box rather than found randomly in its ten boosters.'});
for(const [n,name,photoId] of [[79,'Galarian Mr. Rime',76],[80,'Dedenne',75],[81,'Polteageist',77],[82,'Bunnelby',74]])add('swsh-mad-party-'+n,'Shining Fates Mad Party Pin Collection · '+name,[n],{source:shining,date:'2021-02-19',photoId,detail:'The '+name+' Mad Party Pin Collection supplied this numbered foil promo and its matching Pokémon pin, alongside three Shining Fates booster packs.'});
for(const [n,name,tin,box] of [[84,'Eldegoss',10,597],[85,'Boltund',12,595],[86,'Cramorant',11,596]]){
 add('swsh-shining-tin-'+n,'Shining Fates Tin · Shiny '+name+' V',[n],{source:gallery('shining-fates-tin'),date:'2021-02-19',photoId:tin});
 add('swsh-shining-box-'+n,'Shining Fates Collection · Shiny '+name+' V',[n],{source:merch('Shining Fates Collection—Shiny '+name+' V'),photoId:box,printings:both,detail:'The collection-box version included this Shiny Pokémon V as a standard promo and an oversized copy. The matching tin supplied only the standard-size promo.'});
}
const shiningPremium='https://press.pokemon.com/en/releases/MEDIA-ALERT-New-Pokemon-Trading-Card-Game-Shining-Fates-Expansion-to-S';
for(const [nums,name,photoId] of [[[96,97],'Dragapult',18],[[98,99],'Crobat',17]]){
 add('swsh-shining-premium-'+name,'Shining Fates Premium Collection · Shiny '+name+' VMAX',nums,{source:shiningPremium,date:'2021-03-05',photoId,detail:'The matching collection included both Shiny '+name+' V and Shiny '+name+' VMAX, plus an oversized VMAX, a coin and seven Shining Fates boosters.'});
 cards[id(nums[1])].routes[0].printings=both;
}
for(const [n,name,photoId] of [[63,'Pikachu',43],[64,'Eternatus',44],[65,'Eevee',42]])add('swsh-v-powers-'+n,'V Powers Tin · '+name+' V',[n],{source:merch('V Powers Tins'),photoId});
add('swsh-gold-upc','Sword & Shield Ultra-Premium Collection · Zacian & Zamazenta',[76,77],{source:merch('Sword & Shield Ultra-Premium Collection—Zacian & Zamazenta'),photoId:26,detail:'Both gold-colored etched Zacian V SWSH076 and Zamazenta V SWSH077 were included with this Ultra-Premium Collection. The earlier Legends of Galar tins contained different numbered artworks.'});
for(const [n,name] of [[76,'Zacian'],[77,'Zamazenta']])add('swsh-gold-etb-'+n,'Sword & Shield Elite Trainer Box Plus · '+name,[n],{source:merch('Sword & Shield Elite Trainer Box Plus—'+name),detail:'The matching Elite Trainer Box Plus supplied this gold-colored etched promo. The combined Zacian & Zamazenta UPC was another distribution of the same numbered card.'});
for(const [n,name,photoId] of [[78,'Orbeetle',33],[83,'Alakazam',21],[111,'Galarian Rapidash',14],[130,'Ice Rider Calyrex',115],[131,'Shadow Rider Calyrex',116],[154,'Dragonite',110],[176,'Hoopa',350],[198,'Pikachu',585],[219,'Boltund',580],[252,'Infernape',1351],[294,'Hisuian Electrode',1393],[295,'Virizion',1369],[299,'Jirachi',1655]])add('swsh-box-'+n,name+' V Box',[n],{source:merch(name+' V Box'),photoId,printings:both,detail:'The '+name+' V Box included this standard-size foil promo and an oversized copy of the same numbered artwork, alongside booster packs.'});
for(const [n,name] of [[198,'Pikachu'],[219,'Boltund'],[252,'Infernape']])add('swsh-showcase-'+n,name+' V Showcase',[n],{source:merch(name+' V Showcase'),detail:'The smaller Showcase product provided another distribution of the standard-size '+name+' V promo. It is separate from the box’s oversized card.'});
module.exports={products,cards,restrictions,add,link,note,id,range,merch,wiki,gallery,checklist,standard,both};
