'use strict';
(() => {
  const languages={en:['English','en'],de:['Deutsch','de'],fr:['Français','fr'],es:['Español','es'],it:['Italiano','it'],'pt-BR':['Português','pt'],ja:['日本語','ja'],ko:['한국어','ko'],'zh-Hans':['简体中文','zh-cn'],'zh-Hant':['繁體中文','zh-tw'],ru:['Русский','ru'],nl:['Nederlands','nl'],af:['Afrikaans','en']};
  const order=Object.keys(languages),params=new URL(location.href).searchParams;
  const stored=key=>{try{return localStorage.getItem(key);}catch{return null;}};
  const rendered=document.documentElement.hasAttribute('data-seo-rendered');
  const preferredLanguage=rendered?document.documentElement.lang:stored('whodatpoke-language');
  const language=Object.hasOwn(languages,params.get('lang'))?params.get('lang'):(Object.hasOwn(languages,preferredLanguage)?preferredLanguage:'en');
  const editions=Object.fromEntries(Object.entries(languages).filter(([id])=>id!=='af').map(([id,[name,api]])=>[api,{name,language:id}]));
  const preferredEdition=rendered?null:stored('whodatpoke-card-edition');
  const edition=Object.hasOwn(editions,params.get('edition'))?params.get('edition'):(Object.hasOwn(editions,preferredEdition)?preferredEdition:languages[language][1]);
  const rows=[
    ['Raw','Ungraded','Non gradée','Sin graduar','Non certificata','Sem graduação','未鑑定','미감정','未评级','未評級','Без оценки','Ongegradeerd','Ongegradeer'],
    ['View on eBay','Auf eBay ansehen','Voir sur eBay','Ver en eBay','Vedi su eBay','Ver no eBay','eBayで見る','eBay에서 보기','在 eBay 上查看','在 eBay 上查看','Смотреть на eBay','Bekijk op eBay','Bekyk op eBay'],
    ['Click to view on eBay','Klicken, um eBay zu öffnen','Cliquez pour voir sur eBay','Haz clic para ver en eBay','Clicca per vedere su eBay','Clique para ver no eBay','クリックしてeBayで見る','클릭하여 eBay에서 보기','点击在 eBay 上查看','點擊在 eBay 上查看','Нажмите, чтобы открыть eBay','Klik om op eBay te bekijken','Klik om op eBay te bekyk'],
    ['We may earn a commission from qualifying eBay purchases.','Für qualifizierte Käufe auf eBay können wir eine Provision erhalten.','Nous pouvons toucher une commission sur les achats éligibles sur eBay.','Podemos ganar una comisión por compras elegibles en eBay.','Potremmo ricevere una commissione sugli acquisti idonei su eBay.','Podemos receber uma comissão por compras qualificadas no eBay.','対象となるeBayでの購入により、当サイトは手数料を受け取る場合があります。','적격한 eBay 구매에 대해 수수료를 받을 수 있습니다.','符合条件的 eBay 购物可能为我们带来佣金。','符合條件的 eBay 購物可能為我們帶來佣金。','Мы можем получить комиссию за соответствующие условиям покупки на eBay.','We kunnen commissie ontvangen voor in aanmerking komende aankopen op eBay.','Ons kan ’n kommissie verdien op kwalifiserende eBay-aankope.'],
    ['Featured products','Empfohlene Produkte','Produits à découvrir','Productos destacados','Prodotti in evidenza','Produtos em destaque','関連商品','추천 상품','精选商品','精選商品','Избранные товары','Uitgelichte producten','Uitgesoekte produkte'],
    ['Find this Pokémon in packs','Booster mit diesem Pokémon','Boosters contenant ce Pokémon','Sobres con este Pokémon','Buste con questo Pokémon','Boosters com este Pokémon','このポケモンが収録されたパック','이 포켓몬이 수록된 팩','收录此宝可梦的补充包','收錄此寶可夢的擴充包','Бустеры с этим покемоном','Boosters met deze Pokémon','Pakke met dié Pokémon'],
    ['Includes this Pokémon','Karte enthalten','Carte incluse','Carta incluida','Carta inclusa','Carta incluída','カード同梱','카드 포함','附带该卡牌','內附該卡牌','Карта в комплекте','Kaart inbegrepen','Kaart ingesluit'],
    ['Features this Pokémon','Mit diesem Pokémon','Met ce Pokémon à l’honneur','Con este Pokémon','Con questo Pokémon','Com este Pokémon em destaque','このポケモンをフィーチャー','이 포켓몬이 등장','主打此宝可梦','主打此寶可夢','С этим покемоном','Met deze Pokémon','Met dié Pokémon'],
    ['Random pull','Zufallsfund','Tirage aléatoire','Al azar','Estrazione casuale','Pode sair no pacote','ランダム封入','무작위 봉입','随机抽取','隨機抽取','Случайная карта','Willekeurige kaart','Ewekansige kaart'],
    ['Find listings','Angebote suchen','Chercher des offres','Buscar ofertas','Cerca offerte','Buscar ofertas','出品を探す','판매 상품 찾기','查找商品','尋找商品','Найти предложения','Zoek aanbiedingen','Soek aanbiedinge'],
    ['View product','Produkt ansehen','Voir le produit','Ver producto','Vedi prodotto','Ver produto','商品を見る','상품 보기','查看商品','查看商品','Смотреть товар','Bekijk product','Bekyk produk'],
    ['Product source','Produktquelle','Source du produit','Fuente del producto','Fonte del prodotto','Fonte do produto','商品情報','상품 출처','商品来源','商品來源','Источник товара','Productbron','Produkbron'],
    ['Selected releases','Ausgewählte Produkte','Sélection de produits','Productos seleccionados','Prodotti selezionati','Produtos selecionados','関連商品','관련 상품','精选商品','精選商品','Избранные товары','Geselecteerde producten','Gekose produkte'],
    ['Edition reference','Nachweis zur Ausgabe','Référence de l’édition','Referencia de la edición','Riferimento dell’edizione','Referência da edição','版の出典','에디션 출처','版本资料','版本資料','Источник издания','Editiebron','Uitgawebron'],
    ['The exact pack, product, or event for this printing has not been verified yet.','Die genaue Herkunft dieser Ausgabe wurde noch nicht bestätigt.','Le booster, le produit ou l’évènement d’origine de cette impression n’a pas encore été vérifié.','Aún no se ha verificado el sobre, producto o evento exacto de esta impresión.','La busta, il prodotto o l’evento esatto di questa stampa non è ancora stato verificato.','O pacote, produto ou evento exato desta impressão ainda não foi verificado.','この印刷版の入手元となるパック・商品・イベントは未確認です。','이 인쇄본의 정확한 입수 팩, 상품 또는 이벤트는 아직 확인되지 않았습니다.','此印刷版本的具体卡包、商品或活动尚未核实。','此印刷版本的確切卡包、商品或活動尚未查證。','Точный бустер, товар или событие для этой версии пока не подтверждены.','De precieze booster, het product of het evenement voor deze druk is nog niet bevestigd.','Die presiese pak, produk of geleentheid vir hierdie druk is nog nie bevestig nie.'],
    ['The standard printing is part of this edition’s booster pool. Promos and stamped versions may have separate origins.','Die reguläre Version ist in den Boostern dieser Ausgabe enthalten. Promo- und Stempelvarianten können aus anderen Quellen stammen.','La version standard fait partie des boosters de cette édition. Les cartes promo ou marquées peuvent avoir une autre provenance.','La versión estándar puede salir en los sobres de esta edición. Las promocionales y selladas pueden tener otro origen.','La versione standard è presente nelle buste di questa edizione. Le promo e le versioni con timbro possono avere un’altra origine.','A versão padrão pode sair nos boosters desta edição. Promos e versões carimbadas podem ter outra origem.','通常版はこの版の拡張パックに収録。プロモ版やスタンプ付きの版は入手方法が異なる場合があります。','일반판은 이 에디션의 부스터 팩에 수록됩니다. 프로모와 스탬프판은 입수 경로가 다를 수 있습니다.','普通版本收录于此版本补充包中。特典卡及带印记的版本可能有不同来源。','一般版本收錄於此版本擴充包中。贈卡及帶印記的版本可能有不同來源。','Обычная версия встречается в бустерах этого издания. Промо и версии со штампом могут иметь другое происхождение.','De standaarddruk zit in de boosters van deze editie. Promo’s en gestempelde versies kunnen een andere herkomst hebben.','Die standaarddruk is in die uitgawe se pakke. Promosies en gestempelde weergawes kan ’n ander herkoms hê.'],
    ['SELLER ASK','HÄNDLERPREIS','PRIX VENDEUR','PRECIO DEL VENDEDOR','PREZZO DEL VENDITORE','PREÇO DO VENDEDOR','出品価格','판매자 호가','卖家标价','賣家開價','ЦЕНА ПРОДАВЦА','VRAAGPRIJS','VRAAGPRYS'],
    ['Seller asks','Händlerpreise','Prix des vendeurs','Precios de vendedores','Prezzi dei venditori','Preços dos vendedores','出品価格','판매자 호가','卖家标价','賣家開價','Цены продавцов','Vraagprijzen','Vraagpryse'],
    ['Seller asks are shown separately','Händlerpreise stehen separat','Les prix des vendeurs sont affichés séparément','Los precios de vendedores se muestran por separado','I prezzi dei venditori sono indicati a parte','Os preços dos vendedores são exibidos separadamente','出品価格は別に表示','판매자 호가는 별도 표시','卖家标价单独显示','賣家開價另列','Цены продавцов показаны отдельно','Vraagprijzen staan apart','Vraagpryse word afsonderlik getoon'],
    ['Asking prices, not sales or market values. Check current stock, condition, and shipping on the seller’s page.','Angebotspreise, keine Verkaufspreise oder Marktwerte. Aktuellen Bestand, Zustand und Versand beim Händler prüfen.','Prix demandés, et non prix de vente ou valeurs de marché. Vérifiez le stock, l’état et la livraison chez le vendeur.','Precios solicitados, no de venta ni de mercado. Consulta la disponibilidad, el estado y el envío en la página del vendedor.','Prezzi richiesti, non prezzi di vendita o valori di mercato. Verifica disponibilità, condizioni e spedizione dal venditore.','Preços anunciados, não valores de venda ou de mercado. Confira estoque, estado e frete na página do vendedor.','出品価格であり、成約価格や相場ではありません。在庫・状態・送料は販売元でご確認ください。','판매자 호가이며 실거래가나 시세가 아닙니다. 판매자 페이지에서 재고, 상태 및 배송비를 확인하세요.','这是卖家标价，并非成交价或市场价。请在卖家页面核实库存、品相和运费。','這是賣家開價，並非成交價或市價。請在賣家頁面確認庫存、品相和運費。','Это цены предложений, а не цены продаж или рыночная стоимость. Наличие, состояние и доставку уточняйте у продавца.','Vraagprijzen, geen verkoopprijzen of marktwaarden. Controleer voorraad, staat en verzending bij de verkoper.','Vraagpryse, nie verkooppryse of markwaardes nie. Gaan voorraad, toestand en versending by die verkoper na.'],
    ['PSA Population','PSA-Population','Population PSA','Población PSA','Popolazione PSA','População PSA','PSA鑑定枚数','PSA 등급별 수량','PSA评级数量','PSA評級數量','Популяция PSA','PSA-populatie','PSA-populasie'],
    ['Total graded','Bewertet insgesamt','Total gradé','Total graduado','Totale gradate','Total graduado','鑑定総数','총 등급 수량','评级总数','評級總數','Всего оценено','Totaal beoordeeld','Totaal gegradeer'],
    ['Grade breakdown and sources','Bewertungsstufen und Quellen','Détail par note et sources','Desglose por grado y fuentes','Dettaglio per grado e fonti','Detalhes por grau e fontes','グレード別内訳と出典','등급별 상세 및 출처','各等级数量及来源','各等級數量及來源','Распределение по оценкам и источники','Details per grade en bronnen','Verdeling per graad en bronne'],
    ['Counts for this printing are unavailable here.','Für diese Ausgabe liegen hier keine Zahlen vor.','Les chiffres de cette impression sont indisponibles ici.','Aquí no hay cifras para esta impresión.','Qui non sono disponibili dati per questa stampa.','As contagens desta impressão não estão disponíveis aqui.','この印刷版の鑑定枚数は未収録です。','이 인쇄 버전의 수량을 여기에서 확인할 수 없습니다.','此印刷版本的数量在此处暂无记录。','此印刷版本的數量在此處暫無紀錄。','Данные по этому тиражу здесь недоступны.','Cijfers voor deze druk zijn hier niet beschikbaar.','Tellings vir hierdie druk is nie hier beskikbaar nie.'],
    ['Search PSA Population Report','PSA-Populationsbericht durchsuchen','Rechercher dans le rapport PSA','Buscar en el informe de población de PSA','Cerca nel rapporto sulla popolazione PSA','Buscar no relatório de população da PSA','PSAの鑑定枚数を検索','PSA 수량 보고서 검색','搜索 PSA 评级数量报告','搜尋 PSA 評級數量報告','Поиск в отчёте PSA','Zoek in het PSA-populatierapport','Soek in die PSA-populasieverslag'],
    ['PSA snapshot','PSA-Datenstand','Instantané PSA','Datos de PSA','Rilevazione PSA','Dados da PSA','PSAデータ確認日','PSA 확인 날짜','PSA 数据快照','PSA 資料快照','Снимок данных PSA','PSA-momentopname','PSA-momentopname'],
    ['PSA source','PSA-Quelle','Source PSA','Fuente de PSA','Fonte PSA','Fonte da PSA','PSAの出典','PSA 출처','PSA 来源','PSA 來源','Источник PSA','PSA-bron','PSA-bron'],
    ['WHERE IT COMES FROM','HERKUNFT','PROVENANCE','PROCEDENCIA','PROVENIENZA','ORIGEM','入手方法','입수 경로','获取途径','取得方式','ПРОИСХОЖДЕНИЕ','HERKOMST','HERKOMS'],
    ['Included promo','Enthaltene Promokarte','Promo incluse','Promo incluida','Promo inclusa','Promo incluída','封入プロモ','동봉 프로모','内含赠卡','內附贈卡','Промокарта в комплекте','Inbegrepen promokaart','Ingeslote promosiekaart'],
    ['Digital reward','Digitale Belohnung','Récompense numérique','Recompensa digital','Premio digitale','Recompensa digital','デジタル報酬','디지털 보상','数字奖励','數位獎勵','Цифровая награда','Digitale beloning','Digitale beloning'],
    ['Released','Veröffentlicht','Sortie','Lanzamiento','Uscita','Lançamento','発売日','출시일','发行日期','發行日期','Выпуск','Uitgebracht','Uitgereik'],
    ['Distribution','Vertrieb','Distribution','Distribución','Distribuzione','Distribuição','配布方法','배포 경로','发行渠道','發行管道','Распространение','Distributie','Verspreiding'],
    ['Original product','Originalprodukt','Produit d’origine','Producto original','Prodotto originale','Produto original','元の商品','원래 상품','原始商品','原始商品','Исходный продукт','Oorspronkelijk product','Oorspronklike produk'],
    ['Distribution source','Herkunftsnachweis','Source de distribution','Fuente de distribución','Fonte della distribuzione','Fonte de distribuição','配布情報の出典','배포 정보 출처','发行来源','發行出處','Источник сведений','Distributiebron','Verspreidingsbron'],
    ['Research pending','Noch nicht recherchiert','Recherche en cours','Investigación pendiente','Ricerca in corso','Pesquisa pendente','調査中','조사 중','待核实','待查證','Требуется проверка','Onderzoek volgt','Navorsing hangende'],
    ['Digital card','Digitale Karte','Carte numérique','Carta digital','Carta digitale','Carta digital','デジタルカード','디지털 카드','数字卡牌','數位卡牌','Цифровая карта','Digitale kaart','Digitale kaart'],
    ['Card explorer','Karten entdecken','Explorer les cartes','Explorar cartas','Esplora carte','Explorar cartas','カード一覧','카드 탐색','卡牌浏览','卡牌瀏覽','Каталог карт','Kaarten verkennen','Verken kaarte'],
    ['All sets','Alle Sets','Toutes les extensions','Todas las expansiones','Tutte le espansioni','Todas as expansões','全拡張パック','모든 확장팩','全部扩展包','全部擴充包','Все наборы','Alle sets','Alle stelle'],
    ['Cards by Pokémon','Karten nach Pokémon','Cartes par Pokémon','Cartas por Pokémon','Carte per Pokémon','Cartas por Pokémon','ポケモン別カード','포켓몬별 카드','按宝可梦浏览卡牌','依寶可夢瀏覽卡牌','Карты по покемонам','Kaarten per Pokémon','Kaarte per Pokémon'],
    ['Advanced Card Analytics','Erweiterte Kartenanalyse','Analyse avancée des cartes','Análisis avanzado de cartas','Analisi avanzata delle carte','Análise avançada de cartas','カード価格分析','카드 가격 분석','高级卡牌分析','進階卡牌分析','Расширенный анализ карт','Uitgebreide kaartanalyse','Gevorderde kaartontleding'],
    ['Store Globe','Läden weltweit','Carte des boutiques','Mapa de tiendas','Mappa dei negozi','Mapa de lojas','店舗マップ','매장 지도','门店地图','門市地圖','Карта магазинов','Winkelkaart','Winkelkaart'],
    ['Cards by Artist','Karten nach Illustrator','Cartes par illustrateur','Cartas por ilustrador','Carte per illustratore','Cartas por ilustrador','イラストレーター別','일러스트레이터별 카드','按画师浏览','按繪師瀏覽','Карты по художникам','Kaarten per illustrator','Kaarte per illustreerder'],
    ['All Pokémon','Alle Pokémon','Tous les Pokémon','Todos los Pokémon','Tutti i Pokémon','Todos os Pokémon','すべてのポケモン','모든 포켓몬','全部宝可梦','全部寶可夢','Все покемоны','Alle Pokémon','Alle Pokémon'],
    ['Most popular','Am beliebtesten','Les plus populaires','Más populares','Più popolari','Mais populares','人気ポケモン','인기 포켓몬','最受欢迎','最受歡迎','Самые популярные','Populairst','Gewildste'],
    ['Top chase cards','Begehrteste Karten','Cartes les plus recherchées','Cartas más buscadas','Carte più ricercate','Cartas mais desejadas','注目カード','인기 희귀 카드','热门收藏卡','熱門收藏卡','Самые желанные карты','Meest gezochte kaarten','Mees gesogte kaarte'],
    ['Most value','Höchster Gesamtwert','Valeur totale la plus élevée','Mayor valor total','Valore totale più alto','Maior valor total','合計金額が高い順','총액 순','总价值最高','總價值最高','Наибольшая общая стоимость','Hoogste totale waarde','Hoogste totale waarde'],
    ['Guessing game','Ratespiel','Jeu de devinettes','Adivina el Pokémon','Indovina il Pokémon','Adivinhe o Pokémon','名前当てゲーム','이름 맞히기','猜名字游戏','猜名字遊戲','Угадай покемона','Raadspel','Raaispeletjie'],
    ['My collection','Meine Sammlung','Ma collection','Mi colección','La mia collezione','Minha coleção','マイコレクション','내 컬렉션','我的收藏','我的收藏','Моя коллекция','Mijn verzameling','My versameling'],
    ['Price history','Preisverlauf','Historique des prix','Historial de precios','Storico dei prezzi','Histórico de preços','価格履歴','가격 이력','价格历史','價格歷史','История цен','Prijsgeschiedenis','Prysgeskiedenis'],
    ['Ungraded price history','Preisverlauf unbewerteter Karten','Historique des prix non gradés','Historial de precios sin graduar','Storico prezzi carte non graduate','Histórico de preços sem graduação','未鑑定カードの価格履歴','미등급 카드 가격 이력','未评级卡牌价格历史','未評級卡牌價格歷史','История цен карт без грейда','Prijsgeschiedenis ongegradeerd','Prysgeskiedenis ongegradeer'],
    ['Ungraded','Unbewertet','Non gradée','Sin graduar','Non graduata','Sem graduação','未鑑定','미등급','未评级','未評級','Без грейда','Ongegradeerd','Ongegradeer'],
    ['Graded','Bewertet','Gradée','Graduada','Graduata','Com graduação','鑑定済み','등급 카드','已评级','已評級','С грейдом','Gegradeerd','Gegradeer'],
    ['View dated observations','Datierte Preise anzeigen','Voir les observations datées','Ver observaciones fechadas','Vedi osservazioni datate','Ver observações datadas','日付付きの記録を見る','날짜별 기록 보기','查看带日期的记录','查看有日期的記錄','Посмотреть записи по датам','Bekijk gedateerde gegevens','Bekyk gedateerde waarnemings'],
    ['View source','Quelle ansehen','Voir la source','Ver fuente','Vedi fonte','Ver fonte','出典を見る','출처 보기','查看来源','查看來源','Открыть источник','Bekijk bron','Bekyk bron'],
    ['Set library','Set-Bibliothek','Bibliothèque','Biblioteca de expansiones','Archivio espansioni','Biblioteca de expansões','拡張パック一覧','확장팩 목록','扩展包目录','擴充包目錄','Библиотека наборов','Setbibliotheek','Stelbiblioteek'],
    ['Find a set…','Set suchen…','Chercher une extension…','Buscar expansión…','Cerca espansione…','Buscar expansão…','拡張パックを検索…','확장팩 검색…','搜索扩展包…','搜尋擴充包…','Найти набор…','Zoek een set…','Soek ’n stel…'],
    ['All eras','Alle Ären','Toutes les ères','Todas las eras','Tutte le ere','Todas as eras','全時代','모든 시대','全部时代','全部時代','Все эпохи','Alle tijdperken','Alle eras'],
    ['Browse every era','Alle Ären entdecken','Explorer toutes les ères','Explorar todas las eras','Esplora tutte le ere','Explorar todas as eras','時代から探す','시대별로 보기','按时代浏览','按時代瀏覽','Смотреть все эпохи','Alle tijdperken bekijken','Verken elke era'],
    ['THE ARCHIVE','DAS ARCHIV','LES ARCHIVES','EL ARCHIVO','L’ARCHIVIO','O ARQUIVO','アーカイブ','아카이브','典藏目录','典藏目錄','АРХИВ','HET ARCHIEF','DIE ARGIEF'],
    ['EXPANSIONS','ERWEITERUNGEN','EXTENSIONS','EXPANSIONES','ESPANSIONI','EXPANSÕES','拡張パック','확장팩','扩展包','擴充包','НАБОРЫ','UITBREIDINGEN','UITBREIDINGS'],
    ['Every card.','Jede Karte.','Chaque carte.','Cada carta.','Ogni carta.','Cada carta.','すべてのカード。','모든 카드.','每一张卡。','每一張卡。','Каждая карта.','Elke kaart.','Elke kaart.'],
    ['A story worth collecting.','Eine Geschichte zum Sammeln.','Une histoire à collectionner.','Una historia para coleccionar.','Una storia da collezionare.','Uma história para colecionar.','集めたくなる物語。','수집할 가치가 있는 이야기.','值得收藏的故事。','值得收藏的故事。','История для коллекции.','Een verhaal om te verzamelen.','’n Storie om te versamel.'],
    ['THE COLLECTOR’S COMPANION','FÜR SAMMLER','POUR LES COLLECTIONNEURS','PARA COLECCIONISTAS','PER I COLLEZIONISTI','PARA COLECIONADORES','コレクターの相棒','수집가의 동반자','收藏家的伙伴','收藏家的夥伴','ДЛЯ КОЛЛЕКЦИОНЕРОВ','VOOR VERZAMELAARS','VIR VERSAMELAARS'],
    ['Explore the artwork. Know the market. Build something yours.','Entdecke die Kunst. Verstehe den Markt. Baue deine Sammlung.','Admirez les illustrations. Comprenez le marché. Créez votre collection.','Explora el arte. Conoce el mercado. Crea tu colección.','Esplora le illustrazioni. Conosci il mercato. Crea la tua collezione.','Explore a arte. Conheça o mercado. Monte sua coleção.','イラストを楽しみ、相場を知り、自分だけのコレクションを。','일러스트를 즐기고 시세를 확인하며 나만의 컬렉션을 만드세요.','欣赏插画，了解行情，打造自己的收藏。','欣賞插畫，了解行情，打造自己的收藏。','Изучайте иллюстрации и рынок. Создавайте свою коллекцию.','Ontdek de illustraties en de markt. Bouw je eigen verzameling.','Verken die kuns en die mark. Bou jou versameling.'],
    ['CARDS IN SET','KARTEN IM SET','CARTES DE L’EXTENSION','CARTAS DE LA EXPANSIÓN','CARTE NELL’ESPANSIONE','CARTAS DA EXPANSÃO','収録カード数','수록 카드 수','收录卡牌','收錄卡牌','КАРТ В НАБОРЕ','KAARTEN IN SET','KAARTE IN STEL'],
    ['TRACKED RAW VALUE ⓘ','ERFASSTER KARTENWERT ⓘ','VALEUR NON GRADÉE SUIVIE ⓘ','VALOR SIN GRADUAR ⓘ','VALORE NON GRADATO ⓘ','VALOR SEM GRADUAÇÃO ⓘ','未鑑定カード合計 ⓘ','미감정 카드 합계 ⓘ','未评级卡牌合计 ⓘ','未評級卡牌合計 ⓘ','СТОИМОСТЬ БЕЗ ГРЕЙДА ⓘ','WAARDE ZONDER GRADING ⓘ','ONGEGRADEERDE WAARDE ⓘ'],
    ['YOUR COLLECTION','DEINE SAMMLUNG','VOTRE COLLECTION','TU COLECCIÓN','LA TUA COLLEZIONE','SUA COLEÇÃO','コレクション','내 컬렉션','你的收藏','你的收藏','ВАША КОЛЛЕКЦИЯ','JOUW VERZAMELING','JOU VERSAMELING'],
    ['MARKET COVERAGE','PREISABDECKUNG','COUVERTURE DES PRIX','COBERTURA DE PRECIOS','COPERTURA PREZZI','COBERTURA DE PREÇOS','価格データ網羅率','가격 데이터 범위','价格覆盖率','價格覆蓋率','ПОКРЫТИЕ ЦЕН','PRIJSDEKKING','PRYSDEKKING'],
    ['Explore the set','Set entdecken','Explorer l’extension','Explorar expansión','Esplora l’espansione','Explorar expansão','収録カードを見る','확장팩 탐색','浏览扩展包','瀏覽擴充包','Обзор набора','Verken de set','Verken die stel'],
    ['THE CHECKLIST','DIE CHECKLISTE','LA LISTE','LA LISTA','LA LISTA','A LISTA','チェックリスト','체크리스트','收藏清单','收藏清單','СПИСОК КАРТ','DE CHECKLIST','DIE KONTROLELYS'],
    ['All cards','Alle Karten','Toutes les cartes','Todas las cartas','Tutte le carte','Todas as cartas','すべて','모든 카드','全部卡牌','全部卡牌','Все карты','Alle kaarten','Alle kaarte'],
    ['Owned','Gesammelt','Possédées','En colección','Possedute','Na coleção','所持','보유','已拥有','已擁有','В коллекции','In bezit','In besit'],
    ['Missing','Fehlend','Manquantes','Faltantes','Mancanti','Faltando','未所持','미보유','未拥有','未擁有','Не хватает','Ontbrekend','Ontbreek'],
    ['Watchlist','Merkliste','Liste de suivi','Seguimiento','Preferiti','Lista de desejos','ウォッチリスト','관심 목록','关注列表','關注清單','Избранное','Volglijst','Dophoulys'],
    ['All rarities','Alle Seltenheiten','Toutes les raretés','Todas las rarezas','Tutte le rarità','Todas as raridades','すべてのレアリティ','모든 희귀도','全部稀有度','全部稀有度','Любая редкость','Alle zeldzaamheden','Alle skaarshede'],
    ['All types','Alle Typen','Tous les types','Todos los tipos','Tutti i tipi','Todos os tipos','すべてのタイプ','모든 타입','全部属性','全部屬性','Все типы','Alle types','Alle tipes'],
    ['Generation','Generation','Génération','Generación','Generazione','Geração','世代','세대','世代','世代','Поколение','Generatie','Generasie'],
    ['Generation {number}','Generation {number}','Génération {number}','Generación {number}','Generazione {number}','Geração {number}','第{number}世代','{number}세대','第{number}世代','第{number}世代','Поколение {number}','Generatie {number}','Generasie {number}'],
    ['All generations','Alle Generationen','Toutes les générations','Todas las generaciones','Tutte le generazioni','Todas as gerações','全世代','모든 세대','全部世代','全部世代','Все поколения','Alle generaties','Alle generasies'],
    ['Debut region','Debütregion','Région d’origine','Región de debut','Regione di debutto','Região de estreia','初登場の地方','첫 등장 지방','首次登场地区','首次登場地區','Регион дебюта','Debuutregio','Debuutstreek'],
    ['All regions','Alle Regionen','Toutes les régions','Todas las regiones','Tutte le regioni','Todas as regiões','全地方','모든 지방','全部地区','全部地區','Все регионы','Alle regio’s','Alle streke'],
    ['Collection','Sammlung','Collection','Colección','Collezione','Coleção','コレクション','컬렉션','合集','合集','Подборка','Verzameling','Versameling'],
    ['All collections','Alle Sammlungen','Toutes les collections','Todas las colecciones','Tutte le collezioni','Todas as coleções','全コレクション','모든 컬렉션','全部合集','全部合集','Все подборки','Alle verzamelingen','Alle versamelings'],
    ['Cute Pokémon','Süße Pokémon','Pokémon mignons','Pokémon adorables','Pokémon adorabili','Pokémon fofos','かわいいポケモン','귀여운 포켓몬','可爱的宝可梦','可愛的寶可夢','Милые покемоны','Schattige Pokémon','Oulike Pokémon'],
    ['Legendary Pokémon','Legendäre Pokémon','Pokémon légendaires','Pokémon legendarios','Pokémon leggendari','Pokémon lendários','伝説のポケモン','전설의 포켓몬','传说的宝可梦','傳說的寶可夢','Легендарные покемоны','Legendarische Pokémon','Legendariese Pokémon'],
    ['Mythical Pokémon','Mysteriöse Pokémon','Pokémon fabuleux','Pokémon singulares','Pokémon misteriosi','Pokémon míticos','幻のポケモン','환상의 포켓몬','幻之宝可梦','幻之寶可夢','Мифические покемоны','Mythische Pokémon','Mitiese Pokémon'],
    ['Pseudo-legendaries','Pseudo-Legendäre','Pseudo-légendaires','Pseudolegendarios','Pseudoleggendari','Pseudolendários','600族','600족','准传说宝可梦','準傳說寶可夢','Псевдолегендарные','Pseudo-legendarische Pokémon','Pseudo-legendariese Pokémon'],
    ['Starter families','Starter-Entwicklungsreihen','Familles des Pokémon de départ','Familias de Pokémon iniciales','Famiglie dei Pokémon iniziali','Famílias de Pokémon iniciais','最初のパートナーと進化系','스타팅 포켓몬과 진화형','初始宝可梦进化家族','初始寶可夢進化家族','Семейства стартовых покемонов','Starterfamilies','Beginnerfamilies'],
    ['Sort by','Sortieren nach','Trier par','Ordenar por','Ordina per','Ordenar por','並び替え','정렬 기준','排序方式','排序方式','Сортировка','Sorteren op','Sorteer volgens'],
    ['Pokédex number','Pokédex-Nummer','Numéro du Pokédex','Número de la Pokédex','Numero del Pokédex','Número da Pokédex','図鑑番号','도감 번호','图鉴编号','圖鑑編號','Номер в Покедексе','Pokédex-nummer','Pokédex-nommer'],
    ['Most cards (EN)','Meiste Karten (EN)','Le plus de cartes (EN)','Más cartas (EN)','Più carte (EN)','Mais cartas (EN)','カード枚数順（英語版）','카드 수 (영어판)','最多卡牌（英文版）','最多卡牌（英文版）','Больше всего карт (EN)','Meeste kaarten (EN)','Meeste kaarte (EN)'],
    ['Price ranking','Preisrangfolge','Classement par prix','Clasificación por precio','Classifica per prezzo','Classificação por preço','価格ランキング','가격 순위','价格排行','價格排行','Рейтинг по цене','Prijsranglijst','Pryslys'],
    ['Clear filters','Filter zurücksetzen','Réinitialiser les filtres','Restablecer filtros','Azzera filtri','Limpar filtros','フィルターをリセット','필터 초기화','清除筛选','清除篩選','Сбросить фильтры','Filters wissen','Vee filters uit'],
    ['Evolution family','Entwicklungsreihe','Famille évolutive','Familia evolutiva','Famiglia evolutiva','Família evolutiva','進化系','진화 계열','进化家族','進化家族','Семейство эволюции','Evolutiefamilie','Evolusiefamilie'],
    ['TAG TEAM partner','TAG TEAM-Partner','Partenaire ESCOUADE','Compañero de RELEVOS','Partner ALLEATI','Parceiro de ALIADOS','TAG TEAMの相棒','TAG TEAM 파트너','TAG TEAM搭档','TAG TEAM搭檔','Партнёр по TAG TEAM','TAG TEAM-partner','TAG TEAM-vennoot'],
    ['Search name or Pokédex number…','Name oder Pokédex-Nummer suchen…','Nom ou numéro du Pokédex…','Buscar nombre o número de la Pokédex…','Cerca nome o numero del Pokédex…','Busque nome ou número do Pokédex…','名前・図鑑番号で検索…','이름 또는 도감 번호 검색…','搜索名称或图鉴编号…','搜尋名稱或圖鑑編號…','Имя или номер в Покедексе…','Zoek op naam of Pokédex-nummer…','Soek naam of Pokédex-nommer…'],
    ['No Pokémon match these filters.','Keine Pokémon passen zu den Filtern.','Aucun Pokémon ne correspond à ces filtres.','Ningún Pokémon coincide con estos filtros.','Nessun Pokémon corrisponde ai filtri.','Nenhum Pokémon corresponde a esses filtros.','条件に一致するポケモンはいません。','이 조건에 맞는 포켓몬이 없습니다.','没有符合这些筛选条件的宝可梦。','沒有符合這些篩選條件的寶可夢。','Подходящих покемонов нет.','Geen Pokémon voldoen aan deze filters.','Geen Pokémon pas by hierdie filters nie.'],
    ['Fan favorites from Learn Pokémon.','Fan-Favoriten aus Learn Pokémon.','Les favoris des fans dans Learn Pokémon.','Los favoritos de los fans en Learn Pokémon.','I preferiti dei fan in Learn Pokémon.','Os favoritos dos fãs em Learn Pokémon.','Learn Pokémonの人気ポケモン。','Learn Pokémon에서 인기 있는 포켓몬.','Learn Pokémon 的人气宝可梦。','Learn Pokémon 的人氣寶可夢。','Любимцы поклонников из Learn Pokémon.','Fanfavorieten uit Learn Pokémon.','Aanhangergunstelinge uit Learn Pokémon.'],
    ['Kanto','Kanto','Kanto','Kanto','Kanto','Kanto','カントー','관동','关都','關都','Канто','Kanto','Kanto'],
    ['Johto','Johto','Johto','Johto','Johto','Johto','ジョウト','성도','城都','城都','Джото','Johto','Johto'],
    ['Hoenn','Hoenn','Hoenn','Hoenn','Hoenn','Hoenn','ホウエン','호연','丰缘','豐緣','Хоэнн','Hoenn','Hoenn'],
    ['Sinnoh','Sinnoh','Sinnoh','Sinnoh','Sinnoh','Sinnoh','シンオウ','신오','神奥','神奧','Синно','Sinnoh','Sinnoh'],
    ['Unova','Einall','Unys','Teselia','Unima','Unova','イッシュ','하나','合众','合眾','Юнова','Unova','Unova'],
    ['Kalos','Kalos','Kalos','Kalos','Kalos','Kalos','カロス','칼로스','卡洛斯','卡洛斯','Калос','Kalos','Kalos'],
    ['Alola','Alola','Alola','Alola','Alola','Alola','アローラ','알로라','阿罗拉','阿羅拉','Алола','Alola','Alola'],
    ['Galar','Galar','Galar','Galar','Galar','Galar','ガラル','가라르','伽勒尔','伽勒爾','Галар','Galar','Galar'],
    ['Hisui','Hisui','Hisui','Hisui','Hisui','Hisui','ヒスイ','히스이','洗翠','洗翠','Хисуи','Hisui','Hisui'],
    ['Paldea','Paldea','Paldea','Paldea','Paldea','Paldea','パルデア','팔데아','帕底亚','帕底亞','Палдея','Paldea','Paldea'],
    ['Kitakami','Kitakami','Septentria','Noroteo','Nordivia','Kitakami','キタカミ','북신','北上乡','北上鄉','Китаками','Kitakami','Kitakami'],
    ['The Indigo Disk','Die Indigoblaue Scheibe','Le Disque Indigo','El disco índigo','Il disco indaco','The Indigo Disk','藍の円盤','남청의 원반','蓝之圆盘','藍之圓盤','Индиговый диск','The Indigo Disk','The Indigo Disk'],
    ['Card number','Kartennummer','Numéro de carte','Número de carta','Numero carta','Número da carta','カード番号','카드 번호','卡牌编号','卡牌編號','Номер карты','Kaartnummer','Kaartnommer'],
    ['Price: high to low','Preis: absteigend','Prix décroissant','Precio: mayor a menor','Prezzo decrescente','Preço: maior para menor','価格の高い順','가격 높은 순','价格从高到低','價格由高至低','Цена по убыванию','Prijs: hoog naar laag','Prys: hoog na laag'],
    ['Price: low to high','Preis: aufsteigend','Prix croissant','Precio: menor a mayor','Prezzo crescente','Preço: menor para maior','価格の安い順','가격 낮은 순','价格从低到高','價格由低至高','Цена по возрастанию','Prijs: laag naar hoog','Prys: laag na hoog'],
    ['Name: A–Z','Name: A–Z','Nom : A–Z','Nombre: A–Z','Nome: A–Z','Nome: A–Z','名前順','이름순','名称排序','名稱排序','По имени','Naam: A–Z','Naam: A–Z'],
    ['Search name, number, or artist…','Name, Nummer oder Künstler…','Nom, numéro ou illustrateur…','Nombre, número o ilustrador…','Nome, numero o illustratore…','Nome, número ou ilustrador…','名前・番号・イラストレーター…','이름, 번호, 일러스트레이터 검색…','搜索名称、编号或画师…','搜尋名稱、編號或繪師…','Имя, номер или художник…','Naam, nummer of illustrator…','Naam, nommer of kunstenaar…'],
    ['Refresh','Aktualisieren','Actualiser','Actualizar','Aggiorna','Atualizar','更新','새로고침','刷新','重新整理','Обновить','Vernieuwen','Verfris'],
    ['Share set','Set teilen','Partager l’extension','Compartir expansión','Condividi espansione','Compartilhar expansão','拡張パックを共有','확장팩 공유','分享扩展包','分享擴充包','Поделиться набором','Deel set','Deel stel'],
    ['Export collection','Sammlung exportieren','Exporter la collection','Exportar colección','Esporta collezione','Exportar coleção','コレクションを書き出す','컬렉션 내보내기','导出收藏','匯出收藏','Экспорт коллекции','Verzameling exporteren','Voer versameling uit'],
    ['Restore backup','Sicherung laden','Restaurer la sauvegarde','Restaurar copia','Ripristina backup','Restaurar backup','バックアップを復元','백업 복원','恢复备份','還原備份','Восстановить копию','Back-up herstellen','Herstel rugsteun'],
    ['Show more cards','Mehr Karten anzeigen','Voir plus de cartes','Mostrar más cartas','Mostra altre carte','Mostrar mais cartas','もっと見る','카드 더 보기','显示更多卡牌','顯示更多卡牌','Показать ещё карты','Meer kaarten tonen','Wys meer kaarte'],
    ['Find your era.','Finde deine Ära.','Trouvez votre ère.','Encuentra tu era.','Trova la tua era.','Encontre sua era.','好きな時代を探そう。','나만의 시대를 찾아보세요.','寻找你的时代。','尋找你的時代。','Найдите свою эпоху.','Vind jouw tijdperk.','Vind jou era.'],
    ['THE COMPLETE ARCHIVE','DAS GESAMTE ARCHIV','LES ARCHIVES COMPLÈTES','EL ARCHIVO COMPLETO','L’ARCHIVIO COMPLETO','O ARQUIVO COMPLETO','すべてのアーカイブ','전체 아카이브','完整典藏','完整典藏','ПОЛНЫЙ АРХИВ','HET VOLLEDIGE ARCHIEF','DIE VOLLEDIGE ARGIEF'],
    ['Search every set…','Alle Sets durchsuchen…','Chercher parmi les extensions…','Buscar en todas las expansiones…','Cerca tutte le espansioni…','Buscar todas as expansões…','全拡張パックを検索…','모든 확장팩 검색…','搜索所有扩展包…','搜尋所有擴充包…','Поиск по всем наборам…','Doorzoek alle sets…','Soek deur alle stelle…'],
    ['Newest era first','Neueste Ära zuerst','Ères récentes d’abord','Eras recientes primero','Ere recenti prima','Eras recentes primeiro','新しい時代から','최신 시대순','最新时代优先','最新時代優先','Сначала новые эпохи','Nieuwste tijdperk eerst','Nuutste era eerste'],
    ['Oldest era first','Älteste Ära zuerst','Ères anciennes d’abord','Eras antiguas primero','Ere antiche prima','Eras antigas primeiro','古い時代から','오래된 시대순','最早时代优先','最早時代優先','Сначала старые эпохи','Oudste tijdperk eerst','Oudste era eerste'],
    ['My started sets','Begonnene Sets','Mes extensions commencées','Mis expansiones empezadas','Espansioni iniziate','Expansões iniciadas','集めている拡張パック','수집 중인 확장팩','已开始收藏','已開始收藏','Начатые наборы','Mijn begonnen sets','My beginne stelle'],
    ['cards','Karten','cartes','cartas','carte','cartas','枚','장','张','張','карт','kaarten','kaarte'],
    ['sets','Sets','extensions','expansiones','espansioni','expansões','拡張パック','확장팩','扩展包','擴充包','наборов','sets','stelle'],
    ['eras','Ären','ères','eras','ere','eras','時代','시대','时代','時代','эпох','tijdperken','eras'],
    ['Rarity','Seltenheit','Rareté','Rareza','Rarità','Raridade','レアリティ','희귀도','稀有度','稀有度','Редкость','Zeldzaamheid','Skaarsheid'],
    ['Illustrator','Illustrator','Illustrateur','Ilustrador','Illustratore','Ilustrador','イラストレーター','일러스트레이터','画师','繪師','Художник','Illustrator','Kunstenaar'],
    ['Type','Typ','Type','Tipo','Tipo','Tipo','タイプ','타입','属性','屬性','Тип','Type','Tipe'],
    ['Stage','Stufe','Stade','Etapa','Fase','Estágio','進化段階','진화 단계','进化阶段','進化階段','Стадия','Fase','Stadium'],
    ['CARD RECORD','KARTENDETAILS','FICHE DE LA CARTE','FICHA DE LA CARTA','SCHEDA CARTA','DADOS DA CARTA','カード情報','카드 정보','卡牌详情','卡牌詳情','ДАННЫЕ КАРТЫ','KAARTGEGEVENS','KAARTBESONDERHEDE'],
    ['MARKET SNAPSHOT','MARKTÜBERBLICK','APERÇU DU MARCHÉ','RESUMEN DEL MERCADO','PANORAMICA MERCATO','RESUMO DO MERCADO','相場情報','시세 정보','市场概览','市場概覽','ОБЗОР РЫНКА','MARKTOVERZICHT','MARKOORSIG'],
    ['MARKET CONTEXT','MARKTKONTEXT','CONTEXTE DU MARCHÉ','CONTEXTO DEL MERCADO','CONTESTO MERCATO','CONTEXTO DO MERCADO','相場の参考情報','시장 참고 정보','市场参考','市場參考','КОНТЕКСТ РЫНКА','MARKTCONTEXT','MARKKONTEKS'],
    ['MARKETPLACE OFFERS','MARKTPLATZANGEBOTE','OFFRES DES PLATEFORMES','OFERTAS DEL MERCADO','OFFERTE MARKETPLACE','OFERTAS DO MERCADO','販売サイト','마켓플레이스 판매','交易平台报价','交易平台報價','ПРЕДЛОЖЕНИЯ ПЛОЩАДОК','MARKTPLAATSAANBOD','MARKPLEKAANBIEDINGE'],
    ['Full card details','Alle Kartendetails','Fiche complète','Detalles completos','Dettagli completi','Detalhes completos','カードの詳細','카드 상세 정보','完整卡牌详情','完整卡牌詳情','Полная информация','Volledige kaartgegevens','Volledige kaartbesonderhede'],
    ['Collect','Sammeln','Collectionner','Coleccionar','Colleziona','Colecionar','収集','수집','收藏','收藏','В коллекцию','Verzamelen','Versamel'],
    ['Collected','Gesammelt','Collectionnée','En colección','Collezionata','Na coleção','収集済み','수집됨','已收藏','已收藏','В коллекции','Verzameld','Versamel'],
    ['Watch','Merken','Suivre','Seguir','Segui','Acompanhar','ウォッチ','관심','关注','關注','Следить','Volgen','Hou dop'],
    ['Watching','Gemerkt','Suivie','En seguimiento','Seguita','Acompanhando','ウォッチ中','관심 등록됨','已关注','已關注','Отслеживается','Gevolgd','Word dopgehou'],
    ['Previous','Zurück','Précédente','Anterior','Precedente','Anterior','前へ','이전','上一个','上一個','Назад','Vorige','Vorige'],
    ['Next card','Nächste Karte','Carte suivante','Siguiente carta','Carta successiva','Próxima carta','次のカード','다음 카드','下一张卡','下一張卡','Следующая карта','Volgende kaart','Volgende kaart'],
    ['Hover + scroll to zoom','Zum Zoomen darüber scrollen','Survolez et faites défiler pour zoomer','Pasa el cursor y desplaza para ampliar','Passa e scorri per ingrandire','Passe o cursor e role para ampliar','カーソルを合わせてスクロールで拡大','마우스를 올리고 스크롤하여 확대','悬停并滚轮缩放','懸停並滾輪縮放','Наведите и прокрутите для масштаба','Aanwijzen en scrollen om te zoomen','Beweeg oor en rol om in te zoem'],
    ['Reset','Zurücksetzen','Réinitialiser','Restablecer','Ripristina','Redefinir','リセット','초기화','重置','重設','Сброс','Herstellen','Herstel'],
    ['No graded feed','Keine Grading-Daten','Données gradées indisponibles','Sin datos de graduación','Dati gradati non disponibili','Sem dados de graduação','鑑定価格データなし','감정 가격 데이터 없음','暂无评级数据','暫無評級資料','Нет данных о грейдах','Geen gradinggegevens','Geen graderingsdata'],
    ['Card-specific pull rate not verified.','Kartenspezifische Ziehquote nicht bestätigt.','Taux propre à cette carte non vérifié.','Probabilidad de esta carta no verificada.','Probabilità della singola carta non verificata.','Taxa desta carta não verificada.','このカード個別の封入率は未確認です。','이 카드의 개별 봉입률은 확인되지 않았습니다.','尚未核实此卡的具体出卡率。','尚未核實此卡的具體出卡率。','Вероятность конкретной карты не проверена.','Trekkans van deze kaart niet geverifieerd.','Hierdie kaart se trekkoers is nie bevestig nie.']
  ];
  rows.push(
    ['Learn Pokémon','Pokémon lernen','Apprendre les Pokémon','Aprende Pokémon','Impara i Pokémon','Aprenda Pokémon','ポケモンを学ぼう','포켓몬 배우기','学习宝可梦','學習寶可夢','Изучай покемонов','Leer Pokémon','Leer Pokémon'],
    ['Printed set symbol','Gedrucktes Set-Symbol','Symbole imprimé','Símbolo impreso','Simbolo stampato','Símbolo impresso','カードの拡張マーク','인쇄된 확장팩 기호','卡面扩展符号','卡面擴充符號','Символ на карте','Gedrukt setsymbool','Gedrukte stelsimbool'],
    ['Printed set code','Gedruckter Set-Code','Code imprimé','Código impreso','Codice stampato','Código impresso','カードの拡張コード','인쇄된 확장팩 코드','卡面扩展代码','卡面擴充代碼','Код на карте','Gedrukte setcode','Gedrukte stelkode'],
    ['No expansion symbol','Kein Erweiterungssymbol','Aucun symbole d’extension','Sin símbolo de expansión','Nessun simbolo di espansione','Sem símbolo de expansão','拡張マークなし','확장팩 기호 없음','无扩展符号','無擴充符號','Без символа набора','Geen uitbreidingssymbool','Geen uitbreidingsimbool'],
    ['No symbol','Kein Symbol','Sans symbole','Sin símbolo','Nessun simbolo','Sem símbolo','マークなし','기호 없음','无符号','無符號','Без символа','Geen symbool','Geen simbool'],
    ['Unverified','Nicht bestätigt','Non vérifié','Sin verificar','Non verificato','Não verificado','未確認','미확인','未核实','未核實','Не проверено','Niet geverifieerd','Onbevestig'],
    ['Identifier source','Kennungsquelle','Source de l’identifiant','Fuente del identificador','Fonte identificatore','Fonte do identificador','識別情報の出典','식별 정보 출처','标识来源','標識來源','Источник идентификатора','Bron identificatie','Identifiseerderbron'],
    ['Card edition','Kartenausgabe','Édition des cartes','Edición de cartas','Edizione carte','Edição das cartas','カードの言語','카드 언어','卡牌版本','卡牌版本','Язык карт','Kaarteditie','Kaartuitgawe'],
    ['ENGLISH SETS','ENGLISCHE SETS','EXTENSIONS ANGLAISES','EXPANSIONES EN INGLÉS','ESPANSIONI INGLESI','EXPANSÕES EM INGLÊS','英語の拡張パック','영어 확장팩','英文扩展包','英文擴充包','АНГЛИЙСКИЕ НАБОРЫ','ENGELSE SETS','ENGELSE STELLE'],
    ['Open explorer','Karten entdecken','Ouvrir l’explorateur','Abrir explorador','Apri esploratore','Abrir explorador','カード一覧へ','카드 탐색 열기','打开卡牌浏览','開啟卡牌瀏覽','Открыть каталог','Open verkenner','Maak verkenner oop'],
    ['RAW · MARKET','UNBEWERTET · MARKT','NON GRADÉE · MARCHÉ','SIN GRADUAR · MERCADO','NON GRADATA · MERCATO','SEM GRADUAÇÃO · MERCADO','未鑑定・相場','미감정 · 시세','未评级·市场','未評級·市場','БЕЗ ГРЕЙДА · РЫНОК','ONGEGRADED · MARKT','ONGEGRADEER · MARK'],
    ['TCGPLAYER LOW','TCGPLAYER MINIMUM','TCGPLAYER BAS','TCGPLAYER MÍNIMO','TCGPLAYER MINIMO','TCGPLAYER MÍNIMO','TCGPLAYER 最安','TCGPLAYER 최저','TCGPLAYER 最低','TCGPLAYER 最低','TCGPLAYER МИНИМУМ','TCGPLAYER LAAG','TCGPLAYER LAAG'],
    ['TCGPLAYER MID','TCGPLAYER MITTEL','TCGPLAYER MÉDIAN','TCGPLAYER MEDIO','TCGPLAYER MEDIO','TCGPLAYER MÉDIO','TCGPLAYER 中央値','TCGPLAYER 중간','TCGPLAYER 中间','TCGPLAYER 中間','TCGPLAYER СЕРЕДИНА','TCGPLAYER MIDDEN','TCGPLAYER MIDDEL'],
    ['TCG MARKET','TCG-MARKT','MARCHÉ TCG','MERCADO TCG','MERCATO TCG','MERCADO TCG','TCG相場','TCG 시세','TCG市场','TCG市場','РЫНОК TCG','TCG-MARKT','TCG-MARK'],
    ['7-DAY AVERAGE','7-TAGE-MITTEL','MOYENNE 7 JOURS','MEDIA DE 7 DÍAS','MEDIA 7 GIORNI','MÉDIA DE 7 DIAS','7日間平均','7일 평균','7日均价','7日均價','СРЕДНЕЕ ЗА 7 ДНЕЙ','GEMIDDELDE 7 DAGEN','7-DAG-GEMIDDELDE'],
    ['30-DAY AVERAGE','30-TAGE-MITTEL','MOYENNE 30 JOURS','MEDIA DE 30 DÍAS','MEDIA 30 GIORNI','MÉDIA DE 30 DIAS','30日間平均','30일 평균','30日均价','30日均價','СРЕДНЕЕ ЗА 30 ДНЕЙ','GEMIDDELDE 30 DAGEN','30-DAG-GEMIDDELDE'],
    ['Quote unavailable','Kein bestätigter Preis','Prix indisponible','Precio no disponible','Prezzo non disponibile','Preço indisponível','価格データなし','가격 데이터 없음','暂无报价','暫無報價','Нет цены','Prijs niet beschikbaar','Prys nie beskikbaar nie'],
    ['Copy card link','Kartenlink kopieren','Copier le lien','Copiar enlace','Copia collegamento','Copiar link','カードリンクをコピー','카드 링크 복사','复制卡牌链接','複製卡牌連結','Копировать ссылку','Kaartlink kopiëren','Kopieer kaartskakel'],
    ['Browse offers','Angebote ansehen','Voir les offres','Ver ofertas','Vedi offerte','Ver ofertas','販売情報を見る','판매 보기','查看报价','查看報價','Смотреть предложения','Aanbod bekijken','Bekyk aanbiedinge'],
    ['Every expansion. Every checklist. Your collection, in perspective.','Jedes Set. Jede Checkliste. Deine Sammlung im Überblick.','Chaque extension et chaque liste. Votre collection en perspective.','Cada expansión y cada lista. Tu colección en perspectiva.','Ogni espansione e lista. La tua collezione in prospettiva.','Cada expansão e lista. Sua coleção em perspectiva.','すべての拡張パックとリスト。コレクションをひと目で。','모든 확장팩과 체크리스트. 한눈에 보는 내 컬렉션.','每个扩展包，每份清单，收藏一目了然。','每個擴充包，每份清單，收藏一目了然。','Все наборы и списки. Ваша коллекция целиком.','Elke set en checklist. Je verzameling in beeld.','Elke stel en kontrolelys. Jou versameling in perspektief.'],
    ['Language-specific prices are not verified yet; quotes remain blank.','Sprachspezifische Preise sind noch nicht bestätigt; Preisfelder bleiben leer.','Les prix propres à cette langue ne sont pas vérifiés ; les montants restent vides.','Los precios de esta edición no están verificados; los importes quedan vacíos.','I prezzi di questa lingua non sono verificati; gli importi restano vuoti.','Os preços deste idioma não foram verificados; os valores ficam em branco.','この言語版の価格は未確認のため、金額は表示しません。','이 언어판의 가격은 확인되지 않아 금액을 표시하지 않습니다.','尚未核实此语言版本的价格，因此不显示报价。','尚未核實此語言版本的價格，因此不顯示報價。','Цены этой языковой версии не проверены; суммы не показаны.','Prijzen voor deze taaleditie zijn nog niet geverifieerd en blijven leeg.','Pryse vir hierdie taaluitgawe is nog nie bevestig nie en bly leeg.']
  );
  const dictionaries=Object.fromEntries(order.map((id,i)=>[id,Object.fromEntries(rows.map(row=>[row[0],row[i]||row[0]]))]));
  function t(text){const dict=dictionaries[language];if(language==='en')return text;if(dict[text])return dict[text];
    const bare=text.replace(/[.→↗]+$/,'').trim();if(dict[bare])return dict[bare]+text.slice(text.indexOf(bare)+bare.length);
    return text.replace(/\b(cards|sets|eras)\b/g,word=>dict[word]||word);
  }
  const originals=new WeakMap();
  function translate(root=document.body){
    if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
    while(node=walker.nextNode()){
      if(node.parentElement?.closest('script,style,[data-no-translate],.attack,.card-description,.set-tile-copy strong,.detail-info h2,.era-heading,.sky-credit')||document.getElementById('setupScreen'))continue;
      const current=node.nodeValue,known=originals.get(node);let original=known&&current===known.translated?known.original:current;
      const match=original.match(/^(\s*[↗↻↓↑+✓☆★←→]*\s*)(.*?)(\s*[↗↻↓↑←→]*\s*)$/s);if(!match)continue;
      const translated=match[1]+t(match[2])+match[3];originals.set(node,{original,translated});if(current!==translated)node.nodeValue=translated;
    }
    root.querySelectorAll?.('input[placeholder]').forEach(input=>{const original=input.dataset.originalPlaceholder||input.placeholder;input.dataset.originalPlaceholder=original;input.placeholder=t(original);});
  }
  function cardKey(id){return edition==='en'?id:`${edition}:${id}`;}
  function url(input,selectedLanguage=language,selectedEdition){
    const result=new URL(input,location.href);
    if(result.origin!==location.origin)return result.href;
    const explicitEdition=result.searchParams.get('edition');
    selectedEdition??=Object.hasOwn(editions,explicitEdition)?explicitEdition:edition;
    if(result.protocol==='file:'){
      result.searchParams.set('lang',selectedLanguage);
      result.searchParams.set('edition',selectedEdition);
      return result.href;
    }
    const P=window.WHODATPOKE_PAGES;
    const route=P?.pathFor(result.pathname);
    if(!route||!Object.hasOwn(P.pages,route))return result.href;
    result.pathname=route;
    if(selectedLanguage==='en'||P.pages[route][1]==='legal')result.searchParams.delete('lang');
    else result.searchParams.set('lang',selectedLanguage);
    if(selectedEdition===languages[selectedLanguage]?.[1])result.searchParams.delete('edition');
    else result.searchParams.set('edition',selectedEdition);
    return result.href;
  }
  const editionIndexBase=document.currentScript?.src||location.href, editionLoads=new Map();
  function loadEditionIndex(selected,directory,global){
    if(selected==='en'||!Object.hasOwn(editions,selected))return Promise.resolve(null);
    const indexed=window[global]?.[selected];
    if(indexed)return Promise.resolve(indexed);
    const key=directory+'/'+selected;
    if(!editionLoads.has(key))editionLoads.set(key,new Promise(resolve=>{
      const script=document.createElement('script');
      script.src=new URL('data/'+key+'.js',editionIndexBase).href;
      script.onload=()=>resolve(window[global]?.[selected]||null);
      script.onerror=()=>{editionLoads.delete(key);resolve(null);};
      document.head.append(script);
    }));
    return editionLoads.get(key);
  }
  const loadEditionArtwork=(selected=edition)=>loadEditionIndex(selected,'edition-artwork','CARD_EDITION_INDEXES');
  const loadEditionMarket=(selected=edition)=>typeof document.createElement==='function'?
    loadEditionIndex(selected,'edition-market','CARD_EDITION_MARKETS'):Promise.resolve(null);
  const retailEditions=new Set(['de','fr','es','it','pt','ko','zh-tw','ru','nl']);
  const loadEditionRetail=(selected=edition)=>retailEditions.has(selected)&&typeof document.createElement==='function'?
    loadEditionIndex(selected,'edition-retail','CARD_EDITION_RETAIL'):Promise.resolve(null);
  const loadEditionReleases=()=>edition!=='en'&&typeof document.createElement==='function'?
    loadEditionIndex(edition,'edition-releases','CARD_EDITION_RELEASES'):Promise.resolve(null);
  function indexedCard(set,row,selected){
    const [id,localId,name,face,rarity,category]=row;
    return {id:set.id+'-'+id,localId,name,editionScan:{edition:selected,face},rarity,
      category:({pokemon:'Pokémon',trainer:'Trainer',energy:'Energy'})[category]||category,set};
  }
  function readLocalCatalog(data,pathname,selected){
    const sets=data?.catalog?.sets;if(!sets)return;
    if(pathname==='sets')return Object.values(sets).map(s=>s.brief);
    if(pathname==='cards'||pathname.startsWith('cards?')){
      const query=pathname.includes('?')?new URLSearchParams(pathname.split('?')[1]):null;
      const name=query?.get('name');
      if(query&&!name?.startsWith('like:'))return [];
      const term=name?.slice(5).toLowerCase();
      return Object.values(sets).flatMap(({brief,rows})=>rows.filter(row=>!term||row[2].toLowerCase().includes(term))
        .map(row=>indexedCard(brief,row,selected)));
    }
    const [kind,encoded]=pathname.split('/');
    if(!encoded||!['sets','cards'].includes(kind))return;
    const id=decodeURIComponent(encoded), cardOf=(set,row)=>indexedCard(set,row,selected);
    if(kind==='sets'&&Object.hasOwn(sets,id)){
      const {brief,rows}=sets[id];return {...brief,cards:rows.map(row=>cardOf(brief,row))};
    }
    if(kind==='cards'){
      let cut=id.lastIndexOf('-');
      while(cut>0){
        const set=sets[id.slice(0,cut)];
        if(set){const row=set.rows.find(row=>row[0]===id.slice(cut+1));if(row)return cardOf(set.brief,row);}
        cut=id.lastIndexOf('-',cut-1);
      }
    }
    return null;
  }
  async function fetchCatalog(path,{signal,selected=edition}={}){
    const data=await loadEditionArtwork(selected);
    const local=readLocalCatalog(data,path,selected);
    if(local)return local;
    if(data?.catalog&&selected==='zh-cn'&&local===null)throw Error('This card or set is not in the Simplified Chinese catalog.');
    const timeout=AbortSignal.timeout(18000);
    const response=await fetch(`https://api.tcgdex.net/v2/${selected}/${path}`,{signal:signal?AbortSignal.any([signal,timeout]):timeout});
    if(!response.ok)throw Error(response.status===404?'This card or set ID is not in the catalog.':`Catalog request failed (${response.status})`);
    return response.json();
  }
  async function loadCatalog(){
    if(!window.CARD_ARCHIVE||edition==='en')return;
    const artwork=await loadEditionArtwork();
    if(artwork?.catalog?.eras?.length){window.CARD_ARCHIVE={eras:artwork.catalog.eras};return;}
    const key=`whodatpoke-catalog-${edition}`,cached=stored(key);try{const parsed=JSON.parse(cached);if(parsed?.time>Date.now()-86400000&&parsed.eras?.length){window.CARD_ARCHIVE={eras:parsed.eras};return;}}catch{}
    const get=async path=>{const r=await fetch(`https://api.tcgdex.net/v2/${edition}/${path}`,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Catalog unavailable');return r.json();};
    try{
      const series=await get('series');if(!Array.isArray(series)||!series.length)throw Error('Catalog empty');
      let cursor=0;const eras=[];await Promise.all(Array.from({length:4},async()=>{while(cursor<series.length){const brief=series[cursor++];const e=await get(`series/${encodeURIComponent(brief.id)}`);if(e.sets?.length)eras.push({id:e.id,name:e.name,releaseDate:e.releaseDate,sets:e.sets});}}));
      if(!eras.length)throw Error('Catalog empty');window.CARD_ARCHIVE={eras};try{localStorage.setItem(key,JSON.stringify({time:Date.now(),eras}));}catch{}
    }catch{document.documentElement.dataset.catalogError='true';window.CARD_ARCHIVE={eras:[]};}
  }
  const L={language,languages,editions,t,translate,cardKey,url,loadEditionArtwork,loadEditionMarket,fetchCatalog,get edition(){return edition;},get api(){return `https://api.tcgdex.net/v2/${edition}`;}};
  L.knownLanguages=order;
  window.COLLECTOR_LOCALE=L;document.documentElement.lang=language;
  L.ready=Promise.all([loadCatalog(),loadEditionArtwork(),loadEditionMarket(),loadEditionRetail(),loadEditionReleases()]).then(([,artwork])=>{
    if(!artwork)return;
    const footer=document.querySelector('footer');
    if(!footer||(!window.CARD_ARCHIVE&&!document.getElementById('cardRecord')&&!document.getElementById('savedCardGrid')))return;
    const credit=document.createElement('a');
    credit.href='https://github.com/cardcorpus/pokemon-card-dataset';
    credit.target='_blank';credit.rel='noopener';credit.textContent='CardCorpus · CC BY 4.0';
    credit.title='Supplemental card catalog and scan references';
    footer.append(credit);
  });
  let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;translate();});}).observe(document.body,{childList:true,subtree:true,characterData:true});
  translate();
})();
