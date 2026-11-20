'use strict';
((root, factory) => {
  const settings = factory();
  if (typeof module === 'object' && module.exports) module.exports = settings;
  else root.WHODATPOKE_PAGES = settings;
})(globalThis, () => {
  const origin = 'https://elite4trade.app';
  const brand = 'WhoDatPoke?';
  const languages = {
    en:['en_US','en'], de:['de_DE','de'], fr:['fr_FR','fr'], es:['es_ES','es'], it:['it_IT','it'],
    'pt-BR':['pt_BR','pt'], ja:['ja_JP','ja'], ko:['ko_KR','ko'], 'zh-Hans':['zh_CN','zh-cn'],
    'zh-Hant':['zh_TW','zh-tw'], ru:['ru_RU','ru'], nl:['nl_NL','nl'], af:['af_ZA','en']
  };
  const localized = words => Object.fromEntries(Object.keys(languages).map((id,i) => [id,words[i]]));
  const pages = {
    '/': ['index','catalog', ['Pokémon Card Explorer','Pokémon-Karten entdecken','Explorer les cartes Pokémon','Explorador de cartas Pokémon','Esplora le carte Pokémon','Explorador de cartas Pokémon','ポケモンカード図鑑','포켓몬 카드 탐색','宝可梦卡牌图鉴','寶可夢卡牌圖鑑','Каталог карт Pokémon','Pokémon-kaarten verkennen','Verken Pokémon-kaarte']],
    '/sets': ['sets','catalog',['Pokémon TCG Sets','Pokémon-Sammelkartensets','Extensions du JCC Pokémon','Expansiones de JCC Pokémon','Espansioni del GCC Pokémon','Expansões do Pokémon Estampas Ilustradas','ポケモンカードの拡張パック一覧','포켓몬 카드 확장팩','宝可梦集换式卡牌扩展包','寶可夢集換式卡牌擴充包','Наборы Pokémon TCG','Pokémon TCG-sets','Pokémon TCG-stelle']],
    '/card': ['card','card',['Pokémon Card Details','Details zur Pokémon-Karte','Détails de la carte Pokémon','Detalles de la carta Pokémon','Dettagli della carta Pokémon','Detalhes da carta Pokémon','ポケモンカード詳細','포켓몬 카드 상세 정보','宝可梦卡牌详情','寶可夢卡牌詳情','Сведения о карте Pokémon','Pokémon-kaartdetails','Pokémon-kaartbesonderhede']],
    '/pokemon-cards': ['pokemon-cards','catalog',['Cards by Pokémon','Karten nach Pokémon','Cartes par Pokémon','Cartas por Pokémon','Carte per Pokémon','Cartas por Pokémon','ポケモン別カード一覧','포켓몬별 카드','按宝可梦浏览卡牌','依寶可夢瀏覽卡牌','Карты по покемонам','Kaarten per Pokémon','Kaarte per Pokémon']],
    '/pokedex': ['pokedex','dex',['National Pokédex','Nationaler Pokédex','Pokédex national','Pokédex nacional','Pokédex nazionale','Pokédex Nacional','全国ポケモン図鑑','전국 포켓몬 도감','全国宝可梦图鉴','全國寶可夢圖鑑','Национальный покедекс','Nationale Pokédex','Nasionale Pokédex']],
    '/artists': ['artists','artists',['Pokémon Card Illustrators','Pokémon-Kartenillustratoren','Illustrateurs des cartes Pokémon','Ilustradores de cartas Pokémon','Illustratori delle carte Pokémon','Ilustradores das cartas Pokémon','ポケモンカードのイラストレーター','포켓몬 카드 일러스트레이터','宝可梦卡牌画师','寶可夢卡牌繪師','Художники карт Pokémon','Illustratoren van Pokémon-kaarten','Pokémon-kaartillustreerders']],
    '/card-analytics': ['card-analytics','market',['Pokémon Card Price Analytics','Pokémon-Kartenpreisanalyse','Analyse des prix des cartes Pokémon','Análisis de precios de cartas Pokémon','Analisi dei prezzi delle carte Pokémon','Análise de preços de cartas Pokémon','ポケモンカード価格分析','포켓몬 카드 가격 분석','宝可梦卡牌价格分析','寶可夢卡牌價格分析','Анализ цен на карты Pokémon','Prijsanalyse van Pokémon-kaarten','Pokémon-kaartprysontleding']],
    '/store-globe': ['store-globe','shops',['Pokémon Card Store Map','Karte für Pokémon-Kartenläden','Carte des boutiques de cartes Pokémon','Mapa de tiendas de cartas Pokémon','Mappa dei negozi di carte Pokémon','Mapa de lojas de cartas Pokémon','ポケモンカード販売店マップ','포켓몬 카드 매장 지도','宝可梦卡牌门店地图','寶可夢卡牌門市地圖','Карта магазинов карт Pokémon','Winkelkaart voor Pokémon-kaarten','Winkelkaart vir Pokémon-kaarte']],
    '/game': ['game','quiz',['Pokémon Name Quiz & Flashcards','Pokémon-Namenquiz und Lernkarten','Quiz des noms Pokémon et cartes mémoire','Quiz de nombres Pokémon y tarjetas','Quiz dei nomi Pokémon e flashcard','Quiz de nomes Pokémon e flashcards','ポケモン名前クイズとフラッシュカード','포켓몬 이름 퀴즈와 플래시카드','宝可梦名字测验与闪卡','寶可夢名字測驗與閃卡','Викторина по именам покемонов','Pokémon-namenquiz en flashcards','Pokémon-naamvasvra en flitskaarte']],
    '/card-quiz': ['card-quiz','cardQuiz',['Pokémon Card Quiz','Pokémon-Kartenquiz','Quiz sur les cartes Pokémon','Quiz de cartas Pokémon','Quiz sulle carte Pokémon','Quiz de cartas Pokémon','ポケモンカードクイズ','포켓몬 카드 퀴즈','宝可梦卡牌测验','寶可夢卡牌測驗','Викторина по картам Pokémon','Pokémon-kaartenquiz','Pokémon-kaartvasvra']],
    '/collection': ['collection','collection',['My Pokémon Card Collection','Meine Pokémon-Kartensammlung','Ma collection de cartes Pokémon','Mi colección de cartas Pokémon','La mia collezione di carte Pokémon','Minha coleção de cartas Pokémon','ポケモンカードのマイコレクション','내 포켓몬 카드 컬렉션','我的宝可梦卡牌收藏','我的寶可夢卡牌收藏','Моя коллекция карт Pokémon','Mijn Pokémon-kaartcollectie','My Pokémon-kaartversameling']],
    '/privacy': ['privacy','legal',['Privacy policy']],
    '/terms': ['terms','legal',['Terms of use']]
  };
  const quizTitles = {
    '/most-popular-pokemon': ['Most Popular Pokémon Quiz','Quiz der beliebtesten Pokémon','Quiz des Pokémon les plus populaires','Quiz de los Pokémon más populares','Quiz dei Pokémon più popolari','Quiz dos Pokémon mais populares','最も人気のポケモンクイズ','최고 인기 포켓몬 퀴즈','最受欢迎的宝可梦测验','最受歡迎的寶可夢測驗','Викторина: самые популярные покемоны','Quiz met de populairste Pokémon','Gewildste Pokémon-vasvra'],
    '/popular-pokemon': ['Popular Pokémon Quiz','Quiz beliebter Pokémon','Quiz des Pokémon populaires','Quiz de Pokémon populares','Quiz dei Pokémon popolari','Quiz de Pokémon populares','人気のポケモンクイズ','인기 포켓몬 퀴즈','热门宝可梦测验','熱門寶可夢測驗','Викторина: популярные покемоны','Quiz met populaire Pokémon','Gewilde Pokémon-vasvra'],
    '/cute-pokemon': ['Cute Pokémon Quiz','Quiz zu süßen Pokémon','Quiz des Pokémon adorables','Quiz de Pokémon adorables','Quiz dei Pokémon carini','Quiz de Pokémon fofos','かわいいポケモンクイズ','귀여운 포켓몬 퀴즈','可爱宝可梦测验','可愛寶可夢測驗','Викторина: милые покемоны','Quiz met schattige Pokémon','Oulike Pokémon-vasvra'],
    '/legendary-pokemon': ['Legendary Pokémon Quiz','Quiz der legendären Pokémon','Quiz des Pokémon légendaires','Quiz de Pokémon legendarios','Quiz dei Pokémon leggendari','Quiz de Pokémon lendários','伝説のポケモンクイズ','전설의 포켓몬 퀴즈','传说的宝可梦测验','傳說的寶可夢測驗','Викторина: легендарные покемоны','Quiz met legendarische Pokémon','Legendariese Pokémon-vasvra']
  };
  const regionQuiz = localized(['% Pokémon Quiz','Pokémon-Quiz für %','Quiz des Pokémon de %','Quiz de Pokémon de %','Quiz dei Pokémon di %','Quiz de Pokémon de %','%のポケモンクイズ','% 포켓몬 퀴즈','%宝可梦测验','%寶可夢測驗','Викторина по покемонам региона %','Pokémon-quiz voor %','Pokémon-vasvra vir %']);
  for (const region of ['Kanto','Johto','Hoenn']) {
    quizTitles['/'+region.toLowerCase()] = Object.values(regionQuiz).map(title=>title.replace('%',region));
  }
  for (const [path,titles] of Object.entries(quizTitles)) pages[path]=['game','quiz',titles];
  const descriptions = {
    card: ['See the artwork, printing variants, provenance, and available Pokémon card prices and price history.','Sieh dir Kartenbild, Druckvarianten, Herkunft und verfügbare Preise und Preisverläufe an.','Consultez l’illustration, les variantes, la provenance et les prix ou historiques disponibles.','Consulta la ilustración, las variantes, la procedencia y los precios e historiales disponibles.','Consulta l’illustrazione, le varianti, la provenienza e i prezzi e gli storici disponibili.','Veja a ilustração, as variantes, a origem e os preços e históricos disponíveis.','カード画像、印刷違い、入手方法、確認できる価格や推移をチェックできます。','카드 일러스트, 인쇄판, 입수 경로와 확인 가능한 가격 및 가격 추이를 살펴보세요.','查看卡图、印刷版本、获取途径以及可用的价格和历史走势。','查看卡圖、印刷版本、取得方式與可用的價格和歷史走勢。','Иллюстрация, варианты печати, происхождение и доступные цены и их история.','Bekijk de illustratie, drukvarianten, herkomst en beschikbare prijzen en prijsgeschiedenis.','Sien die illustrasie, drukvariante, herkoms en beskikbare pryse en prysgeskiedenis.'],
    catalog: ['Browse sets and card artwork, open checklists, and compare available Pokémon card prices.','Durchsuche Sets und Kartenbilder, öffne Checklisten und vergleiche verfügbare Pokémon-Kartenpreise.','Parcourez les extensions et les illustrations, consultez les listes et comparez les prix disponibles.','Explora expansiones e ilustraciones, consulta listas y compara los precios disponibles.','Sfoglia espansioni e illustrazioni, consulta le liste e confronta i prezzi disponibili.','Explore expansões e ilustrações, consulte listas e compare os preços disponíveis.','拡張パックやカード画像、収録リストを見て、確認できる相場を比較できます。','확장팩과 카드 일러스트, 체크리스트를 둘러보고 확인 가능한 가격을 비교하세요.','浏览扩展包与卡图、查阅卡表并比较可用的卡牌价格。','瀏覽擴充包與卡圖、查看卡表並比較可用的卡牌價格。','Изучайте наборы, списки и иллюстрации карт и сравнивайте доступные цены.','Bekijk sets, illustraties en checklists en vergelijk beschikbare kaartprijzen.','Blaai deur stelle, kaartkuns en kontrolelyste en vergelyk beskikbare kaartpryse.'],
    dex: ['Explore Pokémon evolutions, types, game locations, level-up moves, and appearances.','Entdecke Entwicklungen, Typen, Fundorte, Attacken und Auftritte.','Découvrez les évolutions, types, lieux de rencontre, capacités et apparitions.','Descubre evoluciones, tipos, ubicaciones, movimientos y apariciones.','Scopri evoluzioni, tipi, luoghi, mosse e apparizioni.','Descubra evoluções, tipos, locais, golpes e aparições.','進化、タイプ、出現場所、レベル技や登場作品を調べられます。','진화, 타입, 출현 장소, 레벨업 기술과 등장 작품을 확인하세요.','查询进化、属性、游戏地点、升级招式和登场作品。','查詢進化、屬性、遊戲地點、升級招式與登場作品。','Узнайте об эволюциях, типах, местах встреч и изучаемых приёмах.','Ontdek evoluties, types, vindplaatsen, aanvallen en verschijningen.','Ontdek evolusies, tipes, vindplekke, aanvalle en verskynings.'],
    quiz: ['Learn Pokémon names with free typing quizzes, multiple choice, and flashcards.','Lerne Pokémon-Namen mit kostenlosen Schreibquizzen, Multiple Choice und Lernkarten.','Apprenez les noms des Pokémon avec des quiz gratuits, des QCM et des cartes mémoire.','Aprende los nombres con preguntas de escritura, opción múltiple y tarjetas gratuitas.','Impara i nomi con quiz gratuiti, domande a scelta multipla e flashcard.','Aprenda os nomes com quizzes gratuitos de digitação, múltipla escolha e flashcards.','入力クイズ、選択問題、フラッシュカードでポケモンの名前を無料で覚えよう。','무료 입력 퀴즈, 객관식 문제, 플래시카드로 포켓몬 이름을 익혀 보세요.','通过免费拼写测验、选择题和闪卡学习宝可梦名字。','透過免費拼寫測驗、選擇題和閃卡學習寶可夢名字。','Учите имена с бесплатными викторинами, вариантами ответов и карточками.','Leer Pokémon-namen met gratis typquizzen, meerkeuzevragen en flashcards.','Leer Pokémon-name met gratis tikvasvrae, meerkeusevrae en flitskaarte.'],
    artists: ['Browse Pokémon card illustrations by credited artist and find their cards in the archive.','Entdecke Pokémon-Karten nach Illustrator und finde ihre Werke im Archiv.','Parcourez les illustrations par artiste et retrouvez ses cartes dans les archives.','Explora ilustraciones por artista y encuentra sus cartas en el catálogo.','Sfoglia le illustrazioni per artista e trova le sue carte nell’archivio.','Veja ilustrações por artista e encontre suas cartas no arquivo.','イラストレーター別にポケモンカードとその作品を探せます。','일러스트레이터별로 포켓몬 카드와 작품을 찾아보세요.','按画师浏览宝可梦卡牌及其作品。','依繪師瀏覽寶可夢卡牌及其作品。','Найдите карты Pokémon по имени художника.','Blader op illustrator en vind diens kaarten in het archief.','Blaai volgens illustreerder en vind hul kaarte in die argief.'],
    market: ['Filter Pokémon cards by price and compare available grade spreads and market trends.','Filtere Pokémon-Karten nach Preis und vergleiche Preisabstände nach Bewertung und Markttrends.','Filtrez les cartes par prix et comparez les écarts entre notes et les tendances.','Filtra las cartas por precio y compara diferencias por grado y tendencias.','Filtra le carte per prezzo e confronta differenze per grado e tendenze.','Filtre cartas por preço e compare diferenças por nota e tendências.','価格でカードを絞り込み、鑑定グレード間の価格差や相場の推移を比較できます。','카드를 가격으로 필터링하고 등급별 가격 차이와 시장 추세를 비교하세요.','按价格筛选卡牌，比较评级价差和市场趋势。','依價格篩選卡牌，比較鑑定價差與市場趨勢。','Фильтруйте карты по цене, сравнивайте грейды и рыночные тренды.','Filter kaarten op prijs en vergelijk prijsverschillen per grade en markttrends.','Filtreer kaarte volgens prys en vergelyk graadverskille en marktendense.'],
    shops: ['Find Pokémon card retailers by city and see what products each location typically carries.','Finde Händler für Pokémon-Karten nach Stadt und sieh dir ihr typisches Sortiment an.','Trouvez des boutiques par ville et consultez leur assortiment habituel.','Encuentra tiendas por ciudad y consulta qué productos suelen vender.','Trova negozi per città e consulta i prodotti che vendono di solito.','Encontre lojas por cidade e veja os produtos que costumam vender.','都市別にポケモンカード販売店を探し、主な取扱商品を確認できます。','도시별로 포켓몬 카드 매장을 찾아 주로 취급하는 상품을 확인하세요.','按城市查找宝可梦卡牌门店，了解常见在售商品。','依城市查找寶可夢卡牌門市，了解常見販售商品。','Найдите магазины по городу и узнайте, что они обычно продают.','Vind kaartwinkels per stad en bekijk hun gebruikelijke assortiment.','Vind kaartwinkels per stad en sien watter produkte hulle gewoonlik aanhou.'],
    cardQuiz: ['Guess Pokémon card expansions and available card values in rounds of 10, 25, or 50 cards.','Errate Pokémon-Kartensets und verfügbare Preise mit 10, 25 oder 50 Karten pro Runde.','Devinez les extensions et les prix disponibles avec des manches de 10, 25 ou 50 cartes.','Adivina expansiones y precios disponibles en rondas de 10, 25 o 50 cartas.','Indovina espansioni e prezzi disponibili in turni da 10, 25 o 50 carte.','Adivinhe expansões e preços disponíveis em rodadas de 10, 25 ou 50 cartas.','10枚、25枚、50枚のクイズで拡張パックやカードの相場を当てよう。','10장, 25장 또는 50장 라운드에서 확장팩과 카드 가격을 맞혀 보세요.','选择每轮 10、25 或 50 张卡牌，竞猜扩展包和卡价。','選擇每輪 10、25 或 50 張卡牌，猜猜擴充包與卡價。','Угадайте набор и цену в раундах из 10, 25 или 50 карт.','Raad uitbreidingen en kaartprijzen in rondes van 10, 25 of 50 kaarten.','Raai uitbreidings en kaartpryse in rondes van 10, 25 of 50 kaarte.'],
    collection: ['View the Pokémon card collection and watchlist saved on this device.','Zeige deine auf diesem Gerät gespeicherte Sammlung und Merkliste an.','Consultez votre collection et la liste de suivi enregistrées sur cet appareil.','Consulta tu colección y lista de seguimiento guardadas en este dispositivo.','Consulta la collezione e la lista salvate su questo dispositivo.','Veja a coleção e a lista de acompanhamento salvas neste dispositivo.','この端末に保存したコレクションとウォッチリストを確認できます。','이 기기에 저장된 카드 컬렉션과 관심 목록을 확인하세요.','查看保存在此设备上的收藏与关注清单。','查看儲存在此裝置上的收藏與追蹤清單。','Просмотрите коллекцию и список отслеживания на этом устройстве.','Bekijk je op dit apparaat opgeslagen verzameling en volglijst.','Sien die versameling en dophoulys wat op hierdie toestel gestoor is.']
  };
  const legalDescriptions = {'/privacy':'How WhoDatPoke? uses browser storage and anonymous Vercel Web Analytics.','/terms':'Terms for using the WhoDatPoke? Pokémon card archive and quizzes.'};
  const allCardsTitles = localized(['All Pokémon Cards','Alle Pokémon-Karten','Toutes les cartes Pokémon','Todas las cartas Pokémon','Tutte le carte Pokémon','Todas as cartas Pokémon','すべてのポケモンカード','모든 포켓몬 카드','全部宝可梦卡牌','全部寶可夢卡牌','Все карты Pokémon','Alle Pokémon-kaarten','Alle Pokémon-kaarte']);
  const editionRoutes = new Set(['/','/sets','/card','/pokemon-cards','/artists']);
  const supportedEdition = new Set(Object.values(languages).map(([,edition])=>edition));
  const own = (object,key) => Object.hasOwn(object,key);
  const getLanguage = value => own(languages,value)?value:'en';
  const pathFor = input => {
    const path=input.replace(/\/$/,'').replace(/\.html$/,'')||'/';
    return path==='/index'?'/':path==='/learn'?'/game':path;
  };
  function publicUrl(path, language='en', params={}) {
    const url=new URL(path,origin);
    if(language!=='en')url.searchParams.set('lang',language);
    for(const [key,value] of Object.entries(params))if(value)url.searchParams.set(key,value);
    return url.href;
  }
  function resolve(path,search,identity={}) {
    if(!own(pages,path))return null;
    const page=pages[path];
    const [file,topic,titles]=page;
    const language=topic==='legal'?'en':getLanguage(search.get('lang'));
    const ordinal=Object.keys(languages).indexOf(language);
    const [locale,defaultEdition]=languages[language];
    const requestedEdition=search.get('edition');
    const edition=editionRoutes.has(path)&&supportedEdition.has(requestedEdition)?requestedEdition:defaultEdition;
    const params={};
    const selector=path==='/card'?'id':path==='/'?'set':['/pokedex','/pokemon-cards'].includes(path)?'pokemon':'';
    const id=selector?search.get(selector):null;
    const valid=id&&(selector==='pokemon'?/^[1-9]\d{0,3}$/.test(id):selector==='id'
      ?/^[a-zA-Z0-9.!?%-]{1,100}$/.test(id)&&!/%(?![0-9a-f]{2})/i.test(id)
      :/^[a-zA-Z0-9.-]{1,100}$/.test(id));
    const allCards=path==='/'&&search.get('view')==='cards';
    if(allCards){
      params.view='cards';
      if(search.get('artist'))params.artist=search.get('artist').slice(0,150);
      else if(search.get('credit'))params.credit=search.get('credit').slice(0,150);
    }else if(valid)params[selector]=id;
    if(editionRoutes.has(path)&&edition!==defaultEdition)params.edition=edition;
    const pageName=allCards?allCardsTitles[language]:titles[ordinal]||titles[0];
    const name=identity.name||pageName;
    const title=name===pageName?name+' — '+brand:name+' · '+pageName+' — '+brand;
    const description=identity.description||[name,descriptions[topic]?.[ordinal]||legalDescriptions[path]].filter(Boolean).join('. ');
    const indexable=path!=='/collection'&&(path!=='/card'||!!valid)&&!params.artist&&!params.credit&&(!id||valid)&&identity.indexable!==false;
    const canAlternate=indexable&&topic!=='legal'&&!params.edition&&!(selector&&id&&editionRoutes.has(path)&&path!=='/pokemon-cards');
    return {file,topic,language,locale,edition,path,params,name,pageName,title,description,indexable,canAlternate,
      canonical:publicUrl(path,language,params),image:identity.image||origin+'/social-preview.png',specificImage:!!identity.image,
      relatedSet:identity.relatedSet,card:identity.card};
  }
  function alternates(page) {
    return page.canAlternate?[...Object.keys(languages).map(lang=>{
      return [lang,publicUrl(page.path,lang,page.params)];
    }),['x-default',publicUrl(page.path,'en',page.params)]]:[];
  }
  return {origin,brand,languages,pages,quizTitles,pathFor,publicUrl,resolve,alternates,getLanguage};
});
