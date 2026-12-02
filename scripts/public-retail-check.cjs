const assert=require('node:assert/strict');
const {campina,pivas,ecrin,grands,gate,neko,ktcg,ktcgCurrency,nextPage,campinaSections,campinaFollow}=require('./fetch-public-retail.cjs');

const campinaTile=(extra='',lang='Português',disabled='',scan='106',price='<p class="col-start-1">R$ 35,00</p>')=>
  '<article class="product-tile card">'+
  '<a aria-label="Growlithe - 106/103" href="/produto/growlithe-106-103-holo"></a>'+
  '<img src="/_next/image?url=https%3A%2F%2Fcdn.tcgcampina.com.br%2Fcartas%2Fpt%2Fme%2Fme06%2F'+scan+'%2Fhigh.webp">'+
  '<span title="Variante: Foil">Foil</span><span title="NM - Quase nova">NM</span><span title="'+lang+'">PT</span>'+
  '<h3>Growlithe - 106/103</h3><p title="Reinado Delta">Reinado Delta</p>'+
  price+'<button type="button" title="Adicionar ao carrinho" '+disabled+'></button>'+extra+'</article>';
const [growlithe]=campina(campinaTile('',undefined,undefined,undefined,
  '<p class="col-start-1">R$ 34,00<!-- --> <span>no PIX</span></p>'+
  '<p class="col-start-1">R$ 35,00<!-- --> <span>no cartão</span></p>'));
assert.deepEqual(growlithe,{name:'Growlithe',num:'106',den:'103',catalogSet:'me06',set:'Reinado Delta',cents:3500,
  href:'/produto/growlithe-106-103-holo',condition:'Near Mint',finish:'Foil'});
assert.equal(campina(campinaTile())[0].cents,3500);
assert.equal(campina(campinaTile('Pré-venda')).length,0);
assert.equal(campina(campinaTile('','Inglês')).length,0);
assert.equal(campina(campinaTile('','Português','disabled=""')).length,0);
assert.equal(campina(campinaTile('','Português','','107')).length,0);

const pivasTile=(lang='Português',stock='2 unidades disponíveis')=>
  '<article class="product"><span class="tag">CARTA AVULSA</span>'+
  '<div class="product-meta">Celebração de 30 Anos <span>•</span> '+lang+'</div>'+
  '<h3><a href="/produto/meowth-144">Meowth 144/128 — Celebração de 30 Anos</a></h3>'+
  '<p class="condition">NM — Near Mint</p><strong>R$ 78,00</strong><small>'+stock+'</small></article>';
assert.equal(pivas(pivasTile())[0].cents,7800);
assert.equal(pivas(pivasTile('Português','0 unidades disponíveis')).length,0);
assert.equal(pivas(pivasTile('Inglês')).length,0);

const ecrinTile=(title='Victini 012/86 Reverse',status='En stock',code='BLK · 012')=>
  '<li class="omd-boutique__vignette"><span class="omd-boutique__meta">'+code+'</span>'+
  '<a class="omd-boutique__nom" href="/shop/victini">'+title+'</a>'+
  '<span class="oe_currency_value">0,29</span> €<span class="omd-boutique__dispo ">'+status+'</span></li>';
assert.equal(ecrin(ecrinTile())[0].finish,'Reverse holo');
assert.equal(ecrin(ecrinTile('Victini 012/86 PSA 10')).length,0);
assert.equal(ecrin(ecrinTile(undefined,'En rupture')).length,0);
assert.equal(ecrin(ecrinTile(undefined,undefined,'BLK · 013')).length,0);

const grandsTile=(lang='Français',status='En stock',code='30C · 146/128 · AR')=>
  '<div class="rounded-2xl bg-cream shadow-sm flex h-full flex-col overflow-hidden p-0">'+
  '<span class="label">'+status+'</span><span style="text-transform:none">'+code+'</span>'+
  '<a class="hover:underline" href="/famignol-30c-146-128-francais"><h4>'+
  'Famignol AR 146/128 — 30ᵉ Anniversaire (30C) — '+lang+'</h4></a>'+
  '<p class="line-clamp-2">Exemplaire Near Mint</p>'+
  '<span class="font-display text-lg font-semibold whitespace-nowrap text-navy">4,00 €</span>';
assert.equal(grands(grandsTile())[0].name,'Famignol');
assert.equal(grands(grandsTile('Anglais')).length,0);
assert.equal(grands(grandsTile('Français','Rupture de stock')).length,0);
assert.equal(grands(grandsTile(undefined,undefined,'30C · 148/128')).length,0);

const section={edition:'Erhabene Helden',code:'ASC'};
const gatePage=(status='Sofort verfügbar',language='',heading='Pokemon Erhabene Helden Einzelkarten deutsch kaufen',currency='EUR')=>
  '<title>'+heading+'</title><div class="productbox-title" itemprop="name">'+
  '<a href="https://www.gate-to-the-games.de/Amfira-224-217">Amfira 224/217</a></div>'+
  '<div itemprop="description">Amfira 224/217 - '+language+
  'Seltenheit: Illustration Rare - Edition: Erhabene Helden - Zustand: boosterfrisch</div>'+
  '<div>'+status+'</div><meta itemprop="price" content="7.59"><meta itemprop="priceCurrency" content="'+currency+'">';
assert.equal(gate(gatePage(),section)[0].cents,759);
assert.equal(gate(gatePage('Momentan nicht verfügbar'),section).length,0);
assert.equal(gate(gatePage(undefined,'Sprache: englisch - '),section).length,0);
assert.equal(gate(gatePage(undefined,'','Pokemon Einzelkarten'),section).length,0);
assert.equal(gate(gatePage(undefined,undefined,undefined,'USD'),section).length,0);
const nekoTile=(set='Fossil',price='€ 4,00',language='Nederlands',disabled='')=>
  '<article class="compact-product-card group"><a class="min-w-0 flex-1 card" href="/product/gastly-fossil-33-near-mint-nederlands">'+
  '<span>Gastly</span></a><p>#33</p><p class="hidden truncate md:block" title="'+set+' · 1e editie · '+language+'"></p>'+
  '<p class="whitespace-nowrap font-bold">'+price+'</p><span aria-label="Conditie Near Mint">NM</span>'+
  '<button '+disabled+'><span>Toevoegen</span></button></article>';
assert.equal(neko(nekoTile())[0].finish,'1st edition');
assert.equal(neko(nekoTile('Fossil','Vanaf € 4,00')).length,0);
assert.equal(neko(nekoTile('Base Set 2')).length,0);
assert.equal(neko(nekoTile('Fossil','€ 4,00','Engels')).length,0);
assert.equal(neko(nekoTile('Fossil','€ 4,00','Nederlands','disabled=""')).length,0);
const start='https://www.gate-to-the-games.de/Erhabene-Helden?af=100';
assert.equal(nextPage('<link rel="next" href="/Erhabene-Helden_s2">',start,start),
  'https://www.gate-to-the-games.de/Erhabene-Helden_s2?af=100');
assert.equal(nextPage('<link rel="next" href="https://example.org/Erhabene-Helden_s2">',start,start),null);
const [source]=campinaSections('<a aria-label="Equilíbrio Perfeito, 110 cartas, a partir de R$ 1,00" class="colecao-card" href="/cartas/colecao/equilibrio-perfeito">');
assert.equal(source.quantity,110);
assert.equal(campinaFollow('<a href="/categoria/cartas?colecao=Equil%C3%ADbrio%20Perfeito">Abrir com filtros</a>',source),
  'https://www.tcgcampina.com.br/categoria/cartas?colecao=Equil%C3%ADbrio%20Perfeito');
assert.equal(campinaFollow('<a href="/categoria/cartas?colecao=Equil%C3%ADbrio%20Perfeito&amp;path=other">Abrir com filtros</a>',source),null);
const koTile=(stock='instock',edition='Korean',price='52.10')=>
  '<div class="product-small col has-hover product type-product post-17 '+stock+' product_cat-korean-pokemon-individual-cards purchasable product-type-simple">'+
  '<p class="name product-title woocommerce-loop-product__title"><a href="https://k-tcg.com/product/gwynn/">Pokemon Card &#8220;Gwynn&#8221; M5 117/081 '+edition+' Ver (SAR)</a></p>'+
  '<div>1 left in stock</div><bdi><span class="woocommerce-Price-currencySymbol">$</span>'+price+'</bdi>';
const ko=ktcg(koTile())[0];
assert.equal(ko.cents,5210);
assert.equal(ktcg(koTile('outofstock')).length,0);
assert.equal(ktcg(koTile(undefined,'Japanese')).length,0);
const productSchema=(currency,availability)=>'<script type="application/ld+json">'+JSON.stringify({'@graph':[{'@type':'Product',
  offers:[{price:'52.10',priceCurrency:currency,availability:'https://schema.org/'+availability,url:'https://k-tcg.com/product/gwynn/'}]}]})+'</script>';
assert(ktcgCurrency(productSchema('USD','InStock'),ko));
assert(!ktcgCurrency(productSchema('CAD','InStock'),ko));
assert(!ktcgCurrency(productSchema('USD','OutOfStock'),ko));
const koIndex='https://k-tcg.com/product-category/korean-pokemon-individual-cards/?in_stock=1&ixwpse=1';
const koNext='<a aria-label="Next" class="next page-number" href="https://k-tcg.com/product-category/korean-pokemon-individual-cards/page/2/?in_stock=1&#038;ixwpse=1">Next</a>';
assert.equal(nextPage(koNext,koIndex,koIndex),koIndex.replace('/?','/page/2/?'));
assert.equal(nextPage(koNext.replace('in_stock=1','in_stock=0'),koIndex,koIndex),null);
console.log('PASS: storefront prices, language, sold-out exclusion, collector numbers, and same-source pagination');
