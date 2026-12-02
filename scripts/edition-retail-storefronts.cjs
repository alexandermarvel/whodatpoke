// First-party storefront observations made 2026-12-01.
// Lines contain listing name/printing, collector number, set or printed set code,
// asking price in minor units, and the exact observed product handle.
const day='2026-12-01';
const ptSet={
  asc:'Caos Ascendente',her:'Heróis Excelsos',temp:'Forças Temporais',rival:'Rivais Predestinados',
  mep:'Megaevolução — Promo',stell:'Coroa Estelar',perf:'Equilíbrio Perfeito',
  fusi:'Golpe Fusão',jour:'Amigos de Jornada',mega:'Megaevolução',spark:'Fagulhas Impetuosas',
  flame:'Fogo Fantasmagórico',rebel:'Rixa Rebelde',swsh:'Sword & Shield',astral:'Estrelas Radiantes'
};
const batches=[
  {
    id:'cardora-pt',edition:'pt',name:'Cardora',currency:'BRL',day,match:'set',
    collection:'https://www.cardora.com.br/cartas-avulsas/',
    productBase:'https://cardora.com.br/produtos/',
    aliases:ptSet,
    // The listing calls the Trainer Hop; the Portuguese catalog calls him Lupo.
    names:{'wooloo-do-hop-amigos-de-jornada':"Hop's Wooloo"},
    rows:`
Mega Dragonite EX|290/217|her|170000|mega-dragonite-ex-herois-excelsos
Mega Greninja EX|116/086|asc|63100|mega-greninja-ex-caos-ascendente
Gastly|177/162|temp|44000|gastly-forcas-temporais
Mega Gengar EX|269/217|her|23800|mega-gengar-ex-herois-excelsos
Mabosstiff EX do Arven|235/182|rival|12400|mabosstiff-ex-do-arven-rivais-predestinados
Charmander|038|mep|11900|charmander-megaevolucao-promocionais
Plínio|164/142|stell|11400|plinio-coroa-estelar
Poké Tablet|113/088|perf|10400|poke-tablet-equilibrio-perfeito
Clefairy|094/088|perf|9300|clefairy-equilibrio-perfeito
Bulbasaur|037|mep|9300|bulbasaur-megaevolucao-promocionais
Squirtle|039|mep|9300|squirtle-megaevolucao-promocionais
Greninja V|073/264|fusi|7300|greninja-v-golpe-fusao
Fennekin|080|mep|6200|fennekin-megaevolucao-promocionais
Reshiram do N|167/159|jour|5700|reshiram-do-n-amigos-de-jornada
Mew V|113/264|fusi|4200|mew-v-golpe-fusao
Mega Hawlucha EX|268/217|her|3700|mega-hawlucha-ex-herois-excelsos
Poffin de Colega|167/132|mega|3500|poffin-de-colega-megaevolucao
Wooloo do Hop|170/159|jour|3300|wooloo-do-hop-amigos-de-jornada
Mega Charizard Y EX|030|mep|2800|charizard-y-megaevolucao-promocionais
Hitmontop|240/217|her|2700|hitmontop-herois-excelsos
Mega Scrafty EX|270/217|her|2600|mega-scrafty-ex-herois-excelsos
Fragmento Encantado|117/088|perf|2500|fragmento-encantando-equilibrio-perfeito
Turtonator|146/142|stell|2300|turtonator-coroa-estelar
Talonflame|091/088|perf|2000|talonflame-equilibrio-perfeito
Raio Fúria EX|123/162|temp|2000|raio-furia-ex-forcas-temporais
Kyurem Preto EX|218/191|spark|2000|kyurem-preto-ex-fagulhas-impetuosas
Yamper|099/094|flame|1800|yamper-fogo-fantasmagorico
Shuckle|136/132|mega|1700|shuckle-megaevolucao
Shedinja|144/132|mega|1700|shedinja-megaevolucao
Crobat|093/086|asc|1700|crobat-caos-ascendente
Decidueye EX|100/088|perf|1600|decidueye-equilibrio-perfeito
Mega Charizard X EX|013/094|flame|1500|mega-charizard-x-ex-fogo-fantasmagorico
Sucateador de Ferramentas|115/086|asc|1400|sucateador-de-ferramentas-caos-ascendente
Megassinal|171/132|mega|1300|megassinal-megaevolucao
Sliggoo|095/086|asc|1300|sliggoo-caos-ascendente
Eiscue V|055/192|rebel|1300|eiscue-v-rixa-rebelde
Zamazenta V|139/202|swsh|1300|zamazenta-v-sword-shield
Tapu Koko V|072/202|swsh|1300|tapu-koko-v-sword-shield
Regirock V|104/202|swsh|1200|regirock-v-sword-shield
Onda Ando EX|050/162|temp|1200|onda-ando-ex-forcas-temporais
Mr. Rime|049/189|astral|1100|mr-rime-estrelas-radiantes
`
  },
  {
    id:'uturi-ko',edition:'ko',name:'Uturi Trading',currency:'EUR',day,match:'code',
    collection:'https://uturitrading.com/en/collections/cartes-unite-pokemon',
    productBase:'https://uturitrading.com/en/products/',
    rows:`
Venusaur ex|003|SV2A|90|florizarre-ex-003-sv2a
Blastoise ex|009|SV2A|90|tortank-ex-009-sv2a
Arbok ex|024|SV2A|90|arbok-ex-024-sv2a
Ninetales ex|038|SV2A|90|feunard-ex-038-sv2a
Wigglytuff ex|040|SV2A|90|grodoudou-ex-040-sv2a
Alakazam ex|065|SV2A|90|alakazam-ex-065-sv2a
Golem ex|076|SV2A|90|grolem-ex-076-sv2a
Kangaskhan ex|115|SV2A|90|kangourex-ex-115-sv2a
Jynx ex|124|SV2A|90|lippoutou-ex-124-sv2a
Zapdos ex|145|SV2A|90|electhor-ex-145-sv2a
Wigglytuff ex|189|SV2A|240|grodoudou-ex-189-sv2a
Mew ex|205|SV2A|13990|mew-ex-205-sv2a
Erika's Invitation|206|SV2A|3990|invitation-derika-206-sv2a
Maractus|101|SV9|140|maracachi-101-sv9
Hydrapple|068|SV9A|190|pomdorochi-068-sv9a
Vibrava|071|SV7A|190|vibraninf-071-sv7a
Wimpod|069|SV4K|190|sovkipou-069-sv4k
Reshiram ex|017|SV11W|90|reshiram-ex-017-sv11w
Team Rocket's Mewtwo ex|063|M2A|90|mewtwo-ex-de-la-team-rocket-063-m2a
Mega Froslass ex|036|M2A|90|mega-momartik-ex-036-m2a
Iono's Kilowattrel|104|SV9|290|fulgulairo-de-mashynn-104-sv9
Absol ex|073|SV3|90|absol-ex-073-sv3
`
  },
  {
    id:'dirri-de',edition:'de',name:'DirriCards',currency:'EUR',day,match:'code',
    collection:'https://dirricards.de/collections/pokemon-151-einzelkarten',
    productBase:'https://dirricards.de/products/',
    rows:`
Glurak ex|199/165|MEW|34999|glurak-ex-sar-deutsch-199-165-karmesin-purpur-151|Special illustration rare
Schiggy|170/165|MEW|9499|schiggy-art-rare-deutsch-170-165-karmesin-purpur-151|Illustration rare
Bisasam|166/165|MEW|7499|bisasam-art-rare-deutsch-166-165-karmesin-purpur-151|Illustration rare
Pikachu|173/165|MEW|7499|pikachu-art-rare-deutsch-173-165-karmesin-purpur-151|Illustration rare
Dragonir|181/165|MEW|5799|dragonir-art-rare-deutsch-181-165-karmesin-purpur-151|Illustration rare
Bisaknosp|167/165|MEW|5499|bisaknosp-art-rare-deutsch-167-165-karmesin-purpur-151|Illustration rare
Enton|175/165|MEW|5399|enton-art-rare-deutsch-175-165-karmesin-purpur-151|Illustration rare
Quaputzi|176/165|MEW|4899|quaputziart-rare-deutsch-176-165-karmesin-purpur-151|Illustration rare
Raupy|172/165|MEW|2799|raupy-art-rare-deutsch-172-165-karmesin-purpur-151|Illustration rare
Maschock|177/165|MEW|2399|maschock-art-rare-deutsch-177-165-karmesin-purpur-151|Illustration rare
Tangela|178/165|MEW|1899|tangela-art-rare-deutsch-178-165-karmesin-purpur-151|Illustration rare
Pantimos|179/165|MEW|1699|pantimos-art-rare-deutsch-179-165-karmesin-purpur-151|Illustration rare
Simsala ex|188/165|MEW|1299|simsala-ex-full-art-deutsch-188-165-karmesin-purpur-151|Full art
Bisaflor ex|003/165|MEW|649|bisaflor-ex-deutsch-003-165-karmesin-purpur-151
Vulnona ex|038/165|MEW|249|vulnona-ex-deutsch-038-165-karmesin-purpur-151
Kangama ex|115/165|MEW|249|kangama-ex-deutsch-115-165-karmesin-purpur-151
`
  }
];
module.exports=batches;
