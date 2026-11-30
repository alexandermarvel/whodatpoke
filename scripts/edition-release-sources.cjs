// Editorial product and exact numbered-promo evidence, by printed edition.
const jp151='https://www.pokemon-card.com/ex/sv2a/';
const cn30='https://campaign-30th.pokemon.cn/';
const cn151='https://www.pokemon.cn/tcg/product/15454.html';
const nagaba='https://www.pokemon-card.com/info/003911.html';
const fossil='https://brothersincards.nl/products/1e-editie-fossil-booster-pack-nederlands';
const product=(id,type,name,source,image,extra={})=>({id,type,name,source,image,...extra});
const jp=[
  product('ja-151-pack','booster-pack','ポケモンカード151',jp151,jp151+'assets/images/product-image-1.png'),
  product('ja-151-poke-ball','collection-box','カードファイルセット モンスターボール',jp151,jp151+'assets/images/product-image-2.png'),
  product('ja-151-evolutions','collection-box','カードファイルセット フシギバナ・リザードン・カメックス',jp151,jp151+'assets/images/product-image-3.png')
];
const china=[
  product('cn-30-pack','booster-pack','补充包「30周年庆典」',cn30+'products/30th-celebration/',cn30+'assets/products/cms/uu8v2dva7dowbyq-cover-product_main_0tdca9jk7u-729c65b75891.webp'),
  product('cn-30-futuristic','premium-collection','30周年庆典 幻彩未来纪念礼盒',cn30,cn30+'assets/products/cms/z6d5dfcfhj30bxg-cover-product_pack_jyfiyv12px-212e8ff37cf1.webp')
];
const firstPartners=[
  product('cn-151-bulbasaur','collection-box','收集啦151 最初的伙伴展示套装 妙蛙种子',cn151,null,{page:'cn151',picture:0}),
  product('cn-151-charmander','collection-box','收集啦151 最初的伙伴展示套装 小火龙',cn151,null,{page:'cn151',picture:1}),
  product('cn-151-squirtle','collection-box','收集啦151 最初的伙伴展示套装 杰尼龟',cn151,null,{page:'cn151',picture:2})
];
const west={
  de:{name:'Top-Trainer-Box Karmesin & Purpur – 151',featured:'Relaxo',source:'https://www.pokemon.com/de/pokemon-sammelkartenspiel/Produktgalerie/top-trainer-box-karmesin-purpur-151/',
    photo:'https://www.battleofcards.de/products/kopie-von-pokemon-karmesin-purpur-151-top-trainer-box-de'},
  fr:{name:'Coffret Dresseur d’élite Écarlate et Violet – 151',featured:'Ronflex',source:'https://www.pokemon.com/fr/jcc-pokemon/ecarlate-et-violet-151/',
    photo:'https://www.ultrajeux.com/produit-24455-ev35-ecarlate-et-violet-151-dresseur-d-elite-0820650556395.html'},
  es:{name:'Caja de Entrenador Élite de Escarlata y Púrpura—151',featured:'Snorlax',source:'https://www.pokemon.com/el/jcc-pokemon/galeria-de-productos/caja-de-entrenador-elite-de-escarlata-y-purpura-151',
    photo:'https://www.colossalstore.es/tienda/tcg/pokemon/etb-151-escarlata-y-purpura-pokemon-tcg-caja-de-entrenador-de-elite-espanol/'},
  it:{name:'Set Allenatore Fuoriclasse Scarlatto e Violetto – 151',featured:'Snorlax',source:'https://www.pokemon.com/it/gcc/scarlatto-e-violetto-151',
    photo:'https://www.gs-gameon.com/collections/pokemon-151'},
  pt:{name:'Coleção Treinador Avançado Escarlate e Violeta – 151',featured:'Snorlax',source:'https://copag.com.br/pokemon/blog/detalhes/nova-colecao-especial-escarlate-e-violeta-151'}
};
const pages={
  tw:'https://asia.pokemon-card.com/tw/products/',
  kr:'https://pokemoncard.co.kr/card/551',
  'pm-ko-standard':'https://pokemerchandise.com/korea/standard-packs/',
  'pm-ko-enhanced':'https://pokemerchandise.com/korea/enhanced-packs/',
  'pm-ko-boxes':'https://pokemerchandise.com/korea/booster-boxes/',
  'pm-ko-boxes-2':'https://pokemerchandise.com/korea/booster-boxes/page/2/',
  'pm-zh-cn-standard':'https://pokemerchandise.com/china/standard-packs/',
  'pm-zh-cn-enhanced':'https://pokemerchandise.com/china/enhanced-packs/',
  ja30:'https://www.30th.pokemon-card.com/product/m6a',
  cn151,
  ...Object.fromEntries(Object.entries({de:'germany',fr:'france',es:'spain',it:'italy',pt:'brazil',nl:'netherlands',ru:'russia'}).flatMap(([edition,region])=>
    (edition==='nl'?['all-products']:edition==='ru'?['all-products','all-products/page/2','all-products/page/3']:
      ['sets/151','trainer-boxes','trainer-boxes/page/2','booster-packs','booster-packs/page/2','booster-packs/page/3','booster-packs/page/4']).map(p=>
      ['pm-'+edition+'-'+p.replaceAll('/','-'),'https://pokemerchandise.com/'+region+'/'+p+'/'])))
};
module.exports={pages,jp,jp151,nagaba,cn30,cn151,china,firstPartners,west,fossil,product};
