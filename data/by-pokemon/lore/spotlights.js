'use strict';
(() => {
  const kanto='https://www.pokemon.com/es/dibujos-animados/temporadas/1';
  const johto='https://www.pokemon.com/uk/news/pokemon-the-johto-journeys-episodes-added-to-pokemon-tv';
  const letsGo='https://www.pokemon.com/us/pokemon-video-games/pokemon-lets-go-pikachu-and-pokemon-lets-go-eevee';
  const originals='https://www.pokemon.com/us/news/play-the-pokemon-firered-version-and-pokemon-leafgreen-version-games-on-nintendo-switch-systems';
  const charm='https://bulbapedia.bulbagarden.net/wiki/Charmander_(Pok%C3%A9mon)';
  const official=id=>'https://www.pokemon.com/us/pokedex/'+String(id).padStart(4,'0');
  const gift='https://www.serebii.net/letsgopikachueevee/gift.shtml';
  const hisui='https://legends.arceus.pokemon.com/en-ca/pokemon/';
  const horizons='https://www.pokemon.com/uk/news/get-likos-sprigatito-dots-quaxly-and-roys-fuecoco-in-your-pokemon-scarlet-or-pokemon-violet-game';
  const seriesMovie='https://www.pokemon.com/us/animation/movies/pokemon-the-first-movie-mewtwo-strikes-back';
  window.DEX_SPOTLIGHTS={
    1:{
      intro:['Two lives grow together','Bulbasaur carries a seed from the day it is born. The plant grows with it and helps support it through periods when food is scarce.'],
      dex:[
        ['Red / Blue','The seed on Bulbasaur’s back is present from birth and develops alongside the Pokémon.',official(1),'Official Pokédex'],
        ['Yellow','The plant can sustain young Bulbasaur for a while before they learn to find food.']
      ],
      games:[
        ['Red / Blue and FireRed / LeafGreen','Choose Bulbasaur in Professor Oak’s lab in Pallet Town as your first partner.',originals,'First partners'],
        ['Let’s Go, Pikachu! / Let’s Go, Eevee!','A woman in Cerulean City gives you Bulbasaur once you’ve caught 30 Pokémon. It can also appear in Viridian Forest.',gift,'Gift requirements']
      ],
      media:[
        ['Bulbasaur and the Hidden Village','Ash meets Bulbasaur guarding a refuge for injured Pokémon. It challenges him before agreeing to join his team.',kanto,'Season 1 · Episode 10'],
        ['Bulbasaur’s Mysterious Garden','Ash’s Bulbasaur attends a gathering where Bulbasaur evolve together. It chooses to stay as it is.',kanto,'Season 1 · Episode 51']
      ]
    },
    4:{
      intro:['A flame that tells a story','Charmander is Kanto’s original Fire-type first partner. Its tail flame gives away how it feels and how well it’s doing, a detail the anime makes central to the night Ash first meets it. It evolves into Charmeleon at level 16 and Charizard at level 36 in the core games.'],
      dex:[
        ['Red / Blue / Sword · Warmth and rain','Charmander prefers warm places. Raindrops landing near its tail flame can make visible steam.'],
        ['Yellow / Let’s Go · Listen closely','In quiet surroundings, the small fire is loud enough to hear crackling.'],
        ['Gold / Silver / Scarlet · A sign of health','A strong flame signals a lively, healthy Charmander.'],
        ['Crystal / Violet · A little rain','A healthy Charmander can keep the flame going through a bit of moisture.'],
        ['Ruby / Sapphire · A sign of mood','A content Charmander’s flame flickers gently. Anger makes it burn more fiercely.'],
        ['FireRed / Shield · From birth','The flame has burned since the Pokémon was born. If it goes out completely, Charmander’s life is in danger.']
      ],
      games:[
        ['Red / Blue · FireRed / LeafGreen','Pick Charmander as your first partner in Professor Oak’s lab in Pallet Town.',originals,'First partners'],
        ['Yellow','Talk to the boy on Route 24, north of Nugget Bridge, for a one-time gift. Your starting partner in this version is Pikachu.',charm+'#Game_locations','Yellow game location'],
        ['HeartGold / SoulSilver','Defeat Red at Mt. Silver, then return to Professor Oak in Pallet Town. Charmander is one of the three Kanto partners he offers.',charm+'#Game_locations','Postgame gift'],
        ['X / Y','Choose Charmander as your Kanto partner from Professor Sycamore at his lab in Lumiose City.',charm+'#Game_locations','Lumiose gift'],
        ['Ultra Sun / Ultra Moon','Use Island Scan on Melemele Island on Sunday and look for Charmander on Route 3.',charm+'#Game_locations','Island Scan'],
        ['Let’s Go, Pikachu! / Let’s Go, Eevee!','After catching 50 Pokémon, speak to the Trainer on Route 24 for a gift Charmander. Wild Charmander can also appear on Routes 3 and 4 and in Rock Tunnel.',gift,'Gift requirements'],
        ['Sword / Shield','Become Champion and visit Leon’s room upstairs in Hop’s house in Postwick. The Poké Ball on the floor contains a Charmander with the Gigantamax Factor.', 'https://bulbapedia.bulbagarden.net/wiki/Postwick','Postwick gift'],
        ['Brilliant Diamond / Shining Pearl','After unlocking the National Pokédex, check the Grand Underground’s Volcanic Cave, Sandsear Cave and Typhlo Cavern.',charm+'#Game_locations','Grand Underground locations'],
        ['Scarlet / Violet · The Indigo Disk','Spend 3,000 BP on the Savanna Biome biodiversity upgrade at the League Club’s support board. Charmander can then spawn in the Savanna.', 'https://www.serebii.net/scarletviolet/blueberryquests.shtml','Blueberry Academy upgrades'],
        ['Legends: Z-A','Visit Mable at the Pokémon Research Lab for the Kanto partner choice in Side Mission 22. You can also catch Charmander in Wild Zone 20 after the main story.', 'https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_Legends:_Z-A/Side_Missions_21-40#Side_Mission_022:_A_Call_from_Mable','Side mission']
      ],
      media:[
        ['Indigo League · The Stray Pokémon','Damian leaves Charmander waiting on a rock. As rain threatens its tail flame, Ash and his friends take it to a Pokémon Center. Charmander eventually chooses to travel with Ash.', 'https://bulbapedia.bulbagarden.net/wiki/EP011','Season 1 · Episode 11'],
        ['Indigo League · Growing pains','Ash’s Charmander evolves in The March of the Exeggutor Squad. As Charmeleon, it becomes harder for Ash to command. Its next evolution happens during Attack of the Prehistoric Pokémon, when it goes after an Aerodactyl.', 'https://bulbapedia.bulbagarden.net/wiki/Ash%27s_Charizard','Ash’s Charizard'],
        ['Pokémon Origins · Red’s first partner','Red chooses his own Charmander at Professor Oak’s lab. Its rivalry with Blue’s Squirtle begins before either Pokémon has evolved.', 'https://bulbapedia.bulbagarden.net/wiki/PO01','File 1: Red'],
        ['Indigo League · Ritchie’s Zippo','Ritchie’s partner Zippo is another Charmander who appears during the Indigo Plateau Conference. It returns as a Charmeleon later in the series.',charm+'#Zippo','Zippo’s appearances'],
        ['I Choose You! · A different rescue','The film retells Ash’s beginning in a separate continuity. In this version, Charmander’s former Trainer is Cross. The two meet again after Charmander joins Ash’s team.',charm+'#Ash%27s_Charmander','Film continuity'],
        ['Ultimate Journeys · A return to Pallet Town','Near the end of Ash’s original run, he helps find a wayward Charmander in Pallet Town, years after he met the one who joined his team.', 'https://www.pokemon.com/us/animation/seasons/25/episode-53-the-rainbow-and-the-pokemon-master','The Rainbow and the Pokémon Master!']
      ],
      stories:[
        ['Blaze and Solar Power','Blaze makes Fire-type attacks stronger when Charmander is low on HP. Its hidden ability, Solar Power, increases Special Attack by 50% in harsh sunlight but costs one eighth of its maximum HP at the end of each turn the sunlight persists.', 'https://bulbapedia.bulbagarden.net/wiki/Solar_Power_(Ability)','Solar Power mechanics'],
        ['Pokémon Mystery Dungeon · Rescue Team DX','Charmander is one of the partners you can choose when forming your rescue team. Here it explores dungeons and rescues other Pokémon alongside you.', 'https://mysterydungeon.pokemon.com/en-us/world/','Partner roster'],
        ['New Pokémon Snap · Fireflow Volcano','Find Charmander on the volcano course. Once you reach research level 3, look for one on a rocky perch near an Archeops and try an Illumina orb to photograph its fire-breathing pose.', 'https://bulbapedia.bulbagarden.net/wiki/Fireflow_Volcano','Photography location'],
        ['Super Smash Bros. and Detective Pikachu','Charmander has a trophy in Super Smash Bros. Brawl and appears among the Pokémon of Ryme City in Detective Pikachu.',charm+'#Other_appearances','Other appearances']
      ],
      cardStory:{
        title:'A canyon story in three cards',
        text:'In Scarlet & Violet—151, illustrator miki kudo follows the family from the foot of a rocky canyon all the way to the sky. Open the cards in sequence to see how the setting changes with each evolution.',
        set:'sv03.5',
        cards:[['168','Charmander'],['169','Charmeleon'],['199','Charizard ex']]
      }
    },
    5:{
      dex:[['FireRed · An escalating flame','A heated battle fans Charmeleon’s tail flame and can give it a bluish cast.',official(5),'Official Pokédex']],
      media:[['Ash’s Charmeleon','After evolving in The March of the Exeggutor Squad, Ash’s former Charmander often ignores his commands. It evolves again when it wants to pursue Aerodactyl.','https://bulbapedia.bulbagarden.net/wiki/Ash%27s_Charizard','Indigo League appearances']]
    },
    6:{
      intro:['From Pallet Town to the Charicific Valley','Charizard is the final evolution of the original Fire-type partner. Its Kanto game lineage, Ash’s difficult partnership in the anime and several distinctive tournament and card-era designs each tell a different side of its history.'],
      dex:[['Red / Blue · An intense flame','The heat from Charizard’s breath is enough to melt rock.',official(6),'Official Pokédex']],
      games:[['Kanto starter line','Raise Charmander to level 16 for Charmeleon, and Charmeleon to level 36 for Charizard.',charm+'#Evolution','Evolution details'],
        ['X / Y · Mega Evolution','Mega Charizard X becomes Fire/Dragon. Mega Charizard Y retains the original Fire/Flying typing and gains Drought. Which Mega Stone you use determines the form.','https://assets.pokemon.com/assets/cms2-en-uk/pdf/video-game/pokemon-xy/MegaStoneGuide_LowRez.pdf','Mega Stone guide']],
      media:[['Charizard’s Burning Ambition','Ash leaves Charizard at the Charicific Valley so it can train with other Charizard.',johto,'The Johto Journeys']]
    },
    7:{
      intro:['Kanto’s original Water partner','Squirtle’s shell is its defense on land and helps it move through water. Its three-stage line leads to Blastoise.'],
      dex:[['Red / Blue · Learning to use the shell','After hatching, Squirtle’s back hardens into a shell. It attacks with foam and jets of water.',official(7),'Official Pokédex']],
      games:[['Red / Blue and FireRed / LeafGreen','Pick Squirtle in Professor Oak’s laboratory in Pallet Town.',originals,'First partners'],
        ['Let’s Go, Pikachu! / Let’s Go, Eevee!','Officer Jenny in Vermilion City offers you Squirtle after you catch 60 Pokémon.',gift,'Gift requirements']],
      media:[['Here Comes the Squirtle Squad','The leader of a group of troublemaking Squirtle earns Ash’s trust and joins his team. The squad later becomes a firefighting team.',johto,'Squirtle’s story']]
    },
    25:{
      intro:['A partner that changed the games','Pikachu was a wild encounter in the first Kanto games. Yellow gave it a starring role and let it follow the player, and Let’s Go, Pikachu! brought that partnership to Switch.'],
      dex:[['Electric storage','Its cheeks hold electricity. Some games describe groups of Pikachu generating a storm when they discharge together.',official(25),'Official Pokédex']],
      games:[['Red / Blue','Look in Viridian Forest early in the game or at the Power Plant later.'],
        ['Yellow · Let’s Go, Pikachu!','Get Pikachu as your first partner. The Let’s Go partner can learn exclusive moves including the Water-type Splishy Splash.',letsGo,'Partner mechanics']],
      media:[['Pokémon, I Choose You!','Professor Oak gives Ash Pikachu in the series premiere. Their partnership really begins when they defend each other during a Spearow attack.',kanto,'Season 1 · Episode 1']]
    },
    94:{
      dex:[['Shadows and cold','Gengar hides in shadows. A sudden drop in temperature is one of the clues that it’s close.',official(94),'Official Pokédex']],
      games:[['Core series · Trade evolution','Trade Haunter to evolve it in the games that use the standard trade method. Legends: Arceus also allows the Linking Cord to trigger that evolution.','https://bulbapedia.bulbagarden.net/wiki/Gengar_(Pok%C3%A9mon)#Evolution','Evolution methods']],
      media:[['Indigo League · The Tower of Terror','Gengar is one of the Ghost-type Pokémon Ash meets in Lavender Town’s tower, alongside Gastly and Haunter.',kanto,'Season 1 · Episode 23']]
    },
    129:{
      dex:[['Survival in poor water','The Pokédex describes Magikarp as a weak swimmer that can nevertheless survive in heavily polluted water.',official(129),'Official Pokédex']],
      games:[['Red / Blue','A salesman in the Pokémon Center near Mt. Moon offers Magikarp for 500 Pokémon Dollars. The Old Rod can also catch Magikarp in Kanto waters.','https://bulbapedia.bulbagarden.net/wiki/Magikarp_(Pok%C3%A9mon)#Game_locations','Game locations']],
      media:[['Battle Aboard the St. Anne','James buys a Magikarp from a salesman. The deal comes back to haunt Team Rocket when it evolves in Pokémon Shipwreck.',kanto,'Season 1 · Episodes 15–16']]
    },
    133:{
      intro:['One first stage, eight directions','Eevee’s evolution family connects eight different types. The method can depend on stones, friendship, time of day, or the move it knows, depending on the game and chosen evolution.'],
      dex:[['Adaptation','Its unstable genetic makeup is the Pokédex’s explanation for why different surroundings can produce different evolutions.',official(133),'Official Pokédex']],
      games:[['Let’s Go, Eevee!','Your partner Eevee learns special moves inspired by its evolutions, including Buzzy Buzz and Sizzly Slide. Catch a regular Eevee if you want to evolve one.',letsGo,'Partner mechanics']],
      media:[['The Battling Eevee Brothers','Mikey feels pressure to evolve Eevee into one of the forms his brothers have chosen. His own Eevee gets to prove itself in battle first.',kanto,'Season 1 · Episode 40']],
      stories:[['An entire evolution family in one expansion','Prismatic Evolutions includes Eevee and all eight of its evolutions as Stellar Tera Pokémon ex.','https://press.pokemon.com/en/New-Pokemon-Trading-Card-Game-Scarlet-VioletPrismatic-Evolutions-Expan','Expansion announcement']]
    },
    150:{
      dex:[['Created from Mew','Mewtwo was created through genetic experimentation involving Mew. Several Pokédex entries connect that origin to its unusual power and aggression.',official(150),'Official Pokédex']],
      games:[['Red / Blue · FireRed / LeafGreen','After the Pokémon League, head to Cerulean Cave. In the remakes, complete Celio’s Network Machine quest as well.','https://bulbapedia.bulbagarden.net/wiki/Cerulean_Cave','Cave access']],
      media:[['Mewtwo Strikes Back','Mewtwo brings Trainers to New Island and challenges their Pokémon with clones. Mew arrives during the confrontation.',seriesMovie,'The first movie']]
    },
    151:{
      dex:[['A shared genetic history','Pokédex researchers in the games suggest Mew carries the genes of every other Pokémon. Its unusually broad move compatibility fits that premise.',official(151),'Official Pokédex']],
      games:[['Brilliant Diamond / Shining Pearl','With save data for either Let’s Go game on the same Switch profile, speak to the woman in the flower field in Floaroma Town for a gift Mew.','https://bulbapedia.bulbagarden.net/wiki/Floaroma_Town','Floaroma gift']],
      media:[['Mewtwo Strikes Back','Mew arrives at New Island after Mewtwo has brought the Trainers and their Pokémon there. Their confrontation gives the film its central question about originals and clones.',seriesMovie,'The first movie']]
    },
    152:{
      dex:[['Sensitive to the weather','The leaf on Chikorita’s head can sense conditions such as temperature and humidity, and it gives off a gentle fragrance.',official(152),'Official Pokédex']],
      games:[['Gold / Silver / Crystal · HeartGold / SoulSilver','Choose Chikorita from Professor Elm in New Bark Town.', 'https://bulbapedia.bulbagarden.net/wiki/Chikorita_(Pok%C3%A9mon)#Game_locations','Johto games']],
      media:[['The Chikorita Rescue','Ash first meets Chikorita in Johto. It puts up a determined fight against his Charizard and joins Ash after an encounter with Team Rocket.',johto,'The Johto Journeys']]
    },
    155:{
      dex:[['Flames as defense','Cyndaquil lights the quills along its back when it feels threatened. They flare higher when it is startled or angry.',official(155),'Official Pokédex']],
      games:[['Johto and Hisui','Professor Elm offers it in Johto. In Legends: Arceus, Professor Laventon offers it in Hisui. In Hisui its final evolution is a Fire/Ghost Typhlosion.',hisui,'Hisui partners']]
    },
    158:{
      dex:[['Play with care','Even a playful bite from Totodile’s unusually powerful jaws can hurt, which is why the Pokédex cautions its Trainers.',official(158),'Official Pokédex']],
      games:[['Gold / Silver / Crystal · HeartGold / SoulSilver','Pick Totodile from Professor Elm in New Bark Town.', 'https://bulbapedia.bulbagarden.net/wiki/Totodile_(Pok%C3%A9mon)#Game_locations','Johto games']],
      media:[['The Totodile Duel','Ash and Misty both think they caught the same Totodile. They settle who gets to keep it with a battle.',johto,'The Johto Journeys']]
    },
    252:{
      dex:[['Built to climb','Tiny hooks on Treecko’s feet help it climb vertical surfaces. It can also use its broad tail to sense changes in moisture.',official(252),'Official Pokédex']],
      games:[['Ruby / Sapphire / Emerald · Omega Ruby / Alpha Sapphire','Choose Treecko when you open Professor Birch’s bag on Route 101.', 'https://bulbapedia.bulbagarden.net/wiki/Treecko_(Pok%C3%A9mon)#Game_locations','Hoenn games']],
      media:[['Tree’s a Crowd','Ash meets a Treecko that is determined to protect an old tree. It eventually joins him and later evolves into Grovyle and Sceptile.', 'https://bulbapedia.bulbagarden.net/wiki/AG007','Advanced · Episode 7']]
    },
    258:{
      dex:[['A fin that senses movement','The fin on Mudkip’s head detects subtle movement through water and air, helping it notice activity around it.',official(258),'Official Pokédex']],
      games:[['Ruby / Sapphire / Emerald · Omega Ruby / Alpha Sapphire','Choose Mudkip from Professor Birch’s bag on Route 101.', 'https://bulbapedia.bulbagarden.net/wiki/Mudkip_(Pok%C3%A9mon)#Game_locations','Hoenn games']],
      media:[['A Mudkip Mission','Brock befriends a Mudkip that looks after a group of younger Mudkip on a Pokémon reserve.', 'https://bulbapedia.bulbagarden.net/wiki/AG025','Advanced · Episode 25']]
    },
    292:{
      dex:[['The empty shell','Shedinja looks like an insect’s discarded shell. The Pokédex warns against looking into the opening in its back.',official(292),'Official Pokédex']],
      games:[['Evolve Nincada','In the main games where Shedinja is obtainable this way, level up Nincada to at least level 20 with room in your party. From Generation IV onward you also need an ordinary Poké Ball.','https://bulbapedia.bulbagarden.net/wiki/Shedinja_(Pok%C3%A9mon)#Evolution','Evolution details']],
      stories:[['One hit point','Shedinja has exactly one HP. Wonder Guard blocks most damaging moves unless they are super effective, but weather and status damage can still knock it out.','https://bulbapedia.bulbagarden.net/wiki/Wonder_Guard_(Ability)','Wonder Guard']]
    },
    479:{
      dex:[['A Pokémon that inhabits machines','Rotom is associated with electrical appliances. The ordinary form is Electric/Ghost, while appliance forms replace Ghost with a type that matches the machine.',official(479),'Official Pokédex']],
      games:[['Diamond / Pearl / Platinum','Inspect the television in the Old Chateau at night. In Diamond and Pearl you need the National Pokédex first.','https://bulbapedia.bulbagarden.net/wiki/Old_Chateau','Old Chateau encounter']],
      stories:[['Why it matters which appliance you choose','A washing machine makes Wash Rotom Electric/Water, while an oven makes Heat Rotom Electric/Fire. Their signature appliance moves are Hydro Pump and Overheat respectively.','https://bulbapedia.bulbagarden.net/wiki/Rotom_(Pok%C3%A9mon)#Forms','Appliance forms']]
    },
    448:{
      dex:[['Reading auras','Lucario can sense aura to locate otherwise hidden creatures and understand their state of mind.',official(448),'Official Pokédex']],
      games:[['Diamond / Pearl / Platinum','Help Riley through Iron Island. He offers a Riolu Egg when you finish. Hatch it, raise Riolu’s friendship, and level it up in the daytime to get Lucario.', 'https://bulbapedia.bulbagarden.net/wiki/Iron_Island','Iron Island gift']],
      media:[['Lucario and the Mystery of Mew','Sir Aaron’s Lucario awakens after spending years sealed in a staff. It accompanies Ash’s group to the Tree of Beginning.', 'https://bulbapedia.bulbagarden.net/wiki/M08','The eighth movie']]
    },
    658:{
      dex:[['Water shuriken','Greninja compresses water into blade-like projectiles and uses quick movements to stay out of sight.',official(658),'Official Pokédex']],
      games:[['X / Y','Choose Froakie as your Kalos first partner, evolve it into Frogadier at level 16, then Greninja at level 36.', 'https://bulbapedia.bulbagarden.net/wiki/Greninja_(Pok%C3%A9mon)#Evolution','Evolution details']],
      media:[['Ash-Greninja','The bond between Ash and Greninja produces a distinct transformation during battle in the XY series.', 'https://bulbapedia.bulbagarden.net/wiki/Ash%27s_Greninja','Ash’s Greninja']]
    },
    722:{
      dex:[['Flying quietly','Rowlet is an owl-like Grass/Flying Pokémon that can approach prey silently and fire sharp leaves from its feathers.',official(722),'Official Pokédex']],
      games:[['Sun / Moon and Legends: Arceus','Rowlet is a first partner in Alola and Hisui. The Hisuian line ends in Grass/Fighting Decidueye, while Alolan Decidueye is Grass/Ghost.',hisui,'Hisui partners']],
      media:[['First Catch in Alola, Ketchum-Style!','Ash finds Rowlet living with a flock of Pikipek and their evolved forms. It eventually leaves the flock to travel with him.', 'https://bulbapedia.bulbagarden.net/wiki/SM004','Sun & Moon · Episode 4']]
    },
    778:{
      dex:[['A familiar silhouette','Mimikyu hides itself under a cloth costume shaped like a Pikachu. Its actual appearance remains concealed in the Pokédex stories.',official(778),'Official Pokédex']],
      games:[['Sun / Moon · Ultra Sun / Ultra Moon','Return to the Thrifty Megamart site on Ula’ula Island after Acerola’s trial to look for a wild Mimikyu.','https://bulbapedia.bulbagarden.net/wiki/Thrifty_Megamart_(Abandoned_Site)','Location']],
      stories:[['A costume with battle rules','Disguise absorbs the first damaging hit that breaks the cloth. In Generation VIII and later, breaking it also costs Mimikyu some HP.','https://bulbapedia.bulbagarden.net/wiki/Disguise_(Ability)','Disguise mechanics']]
    },
    906:{
      dex:[['A coat that acts like a plant','Sprigatito’s fur can draw energy from sunlight. Its sweet scent grows stronger when it is out in the sun.',official(906),'Official Pokédex']],
      games:[['Scarlet / Violet','Pick Sprigatito as your first partner in Paldea. The first evolution is Floragato at level 16. Meowscarada follows at level 36.', 'https://bulbapedia.bulbagarden.net/wiki/Sprigatito_(Pok%C3%A9mon)#Evolution','Evolution details']],
      media:[['Pokémon Horizons · Liko’s partner','Liko meets Sprigatito at Indigo Academy. The two become part of the Rising Volt Tacklers and travel aboard their airship.',horizons,'Liko and Sprigatito']]
    },
    909:{
      dex:[['A flame on its head','Fuecoco absorbs heat through the scales on its body and releases some of its fire energy through the little flame on top of its head.',official(909),'Official Pokédex']],
      games:[['Scarlet / Violet','Pick Fuecoco as your first partner in Paldea. It evolves into Crocalor at level 16 and Skeledirge at level 36.', 'https://bulbapedia.bulbagarden.net/wiki/Fuecoco_(Pok%C3%A9mon)#Evolution','Evolution details']],
      media:[['Pokémon Horizons · Roy’s partner','Roy befriends a Fuecoco from the Rising Volt Tacklers. Fuecoco admires Friede’s Charizard, an inspiration for its own training.', 'https://bulbapedia.bulbagarden.net/wiki/Roy%27s_Skeledirge','Roy’s partner']]
    },
    912:{
      dex:[['Feathers that shed water','Quaxly’s feathers repel water and dirt. It spends time keeping the crest on its head in shape.',official(912),'Official Pokédex']],
      games:[['Scarlet / Violet','Pick Quaxly as your first partner in Paldea. It evolves into Quaxwell at level 16 and Quaquaval at level 36.', 'https://bulbapedia.bulbagarden.net/wiki/Quaxly_(Pok%C3%A9mon)#Evolution','Evolution details']],
      media:[['Pokémon Horizons · Dot’s partner','Quaxly accompanies Dot aboard the Rising Volt Tacklers’ airship. It also assists with her work as the online personality Nidothing.',horizons,'Dot and Quaxly']]
    },
    978:{
      dex:[['An unusual team-up','Tatsugiri works with Dondozo, hiding inside its mouth and using the larger Pokémon as protection.',official(978),'Official Pokédex']],
      games:[['Scarlet / Violet','Look around Casseroya Lake for Curly, Droopy, and Stretchy forms.','https://bulbapedia.bulbagarden.net/wiki/Tatsugiri_(Pok%C3%A9mon)#Game_locations','Locations']],
      stories:[['Three forms, three battle bonuses','Dondozo’s Order Up can raise Attack with Curly Tatsugiri, Defense with Droopy, or Speed with Stretchy while Commander is active.','https://bulbapedia.bulbagarden.net/wiki/Order_Up_(move)','Order Up mechanics']]
    }
  };
})();
