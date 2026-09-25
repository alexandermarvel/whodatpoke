(function () {
  const editions = {
    en: { host: 'whodatpoke.com', html: 'en', locale: 'en_US', title: 'Pokémon Name Quiz & Flashcards — WhoDatPoke?', description: 'Learn all 1,025 Pokémon names with free quizzes, picture boards, flashcards, hints, and decks by generation, type, or collection.' },
    de: { host: 'de.whodatpoke.com', html: 'de', locale: 'de_DE', title: 'Pokémon-Namen Quiz & Lernkarten — WhoDatPoke?', description: 'Lerne alle 1.025 Pokémon-Namen mit kostenlosen Quizzen, Bildertafeln, Lernkarten, Hinweisen und Übungen nach Generation oder Typ.' },
    fr: { host: 'fr.whodatpoke.com', html: 'fr', locale: 'fr_FR', title: 'Quiz des noms Pokémon & cartes — WhoDatPoke?', description: 'Apprends les 1 025 noms de Pokémon avec des quiz gratuits, des tableaux illustrés, des cartes mémoire et des séries par génération ou type.' },
    es: { host: 'es.whodatpoke.com', html: 'es', locale: 'es_ES', title: 'Quiz de nombres Pokémon y tarjetas — WhoDatPoke?', description: 'Aprende los 1.025 nombres Pokémon con cuestionarios gratis, tableros de imágenes, tarjetas y selecciones por generación o tipo.' },
    it: { host: 'it.whodatpoke.com', html: 'it', locale: 'it_IT', title: 'Quiz dei nomi Pokémon e flashcard — WhoDatPoke?', description: 'Impara tutti i 1.025 nomi Pokémon con quiz gratuiti, tavole illustrate, flashcard e raccolte per generazione o tipo.' },
    'pt-BR': { host: 'pt.whodatpoke.com', html: 'pt-BR', locale: 'pt_BR', title: 'Quiz de nomes Pokémon e flashcards — WhoDatPoke?', description: 'Aprenda os 1.025 nomes de Pokémon com quizzes grátis, painéis de imagens, flashcards e seleções por geração ou tipo.' },
    ja: { host: 'ja.whodatpoke.com', html: 'ja', locale: 'ja_JP', title: 'ポケモン名前クイズ＆フラッシュカード — WhoDatPoke?', description: '全1,025匹のポケモンの名前を、無料クイズ、画像ボード、フラッシュカード、世代別・タイプ別問題で覚えよう。' },
    ko: { host: 'ko.whodatpoke.com', html: 'ko', locale: 'ko_KR', title: '포켓몬 이름 퀴즈 & 플래시카드 — WhoDatPoke?', description: '무료 퀴즈, 그림 보드, 플래시카드와 세대·타입별 문제로 1,025마리 포켓몬 이름을 배워 보세요.' },
    'zh-Hans': { host: 'zh.whodatpoke.com', html: 'zh-Hans', locale: 'zh_CN', title: '宝可梦名字测验与闪卡 — WhoDatPoke?', description: '通过免费测验、图片图板、闪卡以及按世代和属性分类的题目，学习全部1,025只宝可梦的名字。' },
    'zh-Hant': { host: 'zh-hant.whodatpoke.com', html: 'zh-Hant', locale: 'zh_TW', title: '寶可夢名字測驗與閃卡 — WhoDatPoke?', description: '透過免費測驗、圖片圖板、閃卡，以及按世代和屬性分類的題目，學習全部1,025隻寶可夢的名字。' },
    ru: { host: 'ru.whodatpoke.com', html: 'ru', locale: 'ru_RU', title: 'Викторина по именам покемонов — WhoDatPoke?', description: 'Выучите имена всех 1 025 покемонов с бесплатными викторинами, карточками и наборами по поколениям и типам.' },
    nl: { host: 'nl.whodatpoke.com', html: 'nl', locale: 'nl_NL', title: 'Pokémon-namenquiz & flashcards — WhoDatPoke?', description: 'Leer alle 1.025 Pokémon-namen met gratis quizzen, afbeeldingsborden, flashcards en sets per generatie of type.' },
    af: { host: 'af.whodatpoke.com', html: 'af', locale: 'af_ZA', title: 'Pokémon-naamvasvra & flitskaarte — WhoDatPoke?', description: 'Leer al 1 025 Pokémon-name met gratis vasvrae, prentborde, flitskaarte en stelle volgens generasie of tipe.' },
  };

  const routeNames = {
    '/kanto': { default: 'Kanto Pokémon Quiz' },
    '/johto': { default: 'Johto Pokémon Quiz' },
    '/hoenn': { default: 'Hoenn Pokémon Quiz' },
    '/most-popular-pokemon': { en:'Most Popular Pokémon Quiz',de:'Quiz der beliebtesten Pokémon',fr:'Quiz des Pokémon les plus populaires',es:'Quiz de los Pokémon más populares',it:'Quiz dei Pokémon più popolari','pt-BR':'Quiz dos Pokémon mais populares',ja:'最も人気のポケモンクイズ',ko:'최고 인기 포켓몬 퀴즈','zh-Hans':'最受欢迎的宝可梦测验','zh-Hant':'最受歡迎的寶可夢測驗',ru:'Викторина: самые популярные покемоны',nl:'Quiz met de populairste Pokémon',af:'Gewildste Pokémon-vasvra' },
    '/popular-pokemon': { en:'Popular Pokémon Quiz',de:'Quiz beliebter Pokémon',fr:'Quiz des Pokémon populaires',es:'Quiz de Pokémon populares',it:'Quiz dei Pokémon popolari','pt-BR':'Quiz dos Pokémon populares',ja:'人気のポケモンクイズ',ko:'인기 포켓몬 퀴즈','zh-Hans':'热门宝可梦测验','zh-Hant':'熱門寶可夢測驗',ru:'Викторина: популярные покемоны',nl:'Quiz met populaire Pokémon',af:'Gewilde Pokémon-vasvra' },
    '/cute-pokemon': { en:'Cute Pokémon Quiz',de:'Quiz: Süße Pokémon',fr:'Quiz Pokémon adorables',es:'Quiz de Pokémon adorables',it:'Quiz Pokémon carini','pt-BR':'Quiz de Pokémon fofos',ja:'かわいいポケモンクイズ',ko:'귀여운 포켓몬 퀴즈','zh-Hans':'可爱宝可梦测验','zh-Hant':'可愛寶可夢測驗',ru:'Викторина: милые покемоны',nl:'Quiz met schattige Pokémon',af:'Oulike Pokémon-vasvra' },
    '/legendary-pokemon': { en:'Legendary Pokémon Quiz',de:'Quiz: Legendäre Pokémon',fr:'Quiz Pokémon légendaires',es:'Quiz de Pokémon legendarios',it:'Quiz Pokémon leggendari','pt-BR':'Quiz de Pokémon lendários',ja:'伝説のポケモンクイズ',ko:'전설의 포켓몬 퀴즈','zh-Hans':'传说的宝可梦测验','zh-Hant':'傳說的寶可夢測驗',ru:'Викторина: легендарные покемоны',nl:'Quiz met legendarische Pokémon',af:'Legendariese Pokémon-vasvra' },
  };

  const languageFromHost = Object.keys(editions).find(code => editions[code].host === window.location.hostname);
  const requested = new URLSearchParams(window.location.search).get('lang');
  const defaultLanguage = languageFromHost || (editions[requested] ? requested : null) || 'en';

  function setMeta(selector, content) {
    let element = document.head.querySelector(selector);
    if (!element) {
      element = document.createElement('meta');
      const propertyMatch = selector.match(/meta\[property="([^"]+)"\]/);
      const nameMatch = selector.match(/meta\[name="([^"]+)"\]/);
      if (propertyMatch) element.setAttribute('property', propertyMatch[1]);
      if (nameMatch) element.setAttribute('name', nameMatch[1]);
      document.head.appendChild(element);
    }
    element.setAttribute('content', content);
  }

  function applyLanguageMetadata(language) {
    const edition = editions[language] || editions.en;
    const pathname = window.location.pathname === '/index.html' ? '/' : window.location.pathname.replace(/\/$/, '') || '/';
    const route = routeNames[pathname];
    const routeName = route?.[language] || route?.default;
    const pageTitle = routeName ? `${routeName} — WhoDatPoke?` : edition.title;
    const pageDescription = routeName ? `${routeName}. ${edition.description}` : edition.description;
    const canonicalUrl = `https://${edition.host}${pathname}`;
    document.documentElement.lang = edition.html;
    document.title = pageTitle;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => {
      const alternateLanguage = link.getAttribute('hreflang');
      const alternateEdition = editions[alternateLanguage] || editions.en;
      link.setAttribute('href', `https://${alternateEdition.host}${pathname}`);
    });
    setMeta('meta[name="description"]', pageDescription);
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', pageDescription);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[property="og:locale"]', edition.locale);
    setMeta('meta[property="og:image"]', `https://${edition.host}/social-preview.png`);
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', pageDescription);
    setMeta('meta[name="twitter:image"]', `https://${edition.host}/social-preview.png`);
  }

  function urlFor(language, path = window.location.pathname) {
    const edition = editions[language] || editions.en;
    return `https://${edition.host}${path === '/index.html' ? '/' : path}`;
  }

  window.WHODATPOKE_SEO = { editions, routeNames, defaultLanguage, applyLanguageMetadata, urlFor };
  applyLanguageMetadata(defaultLanguage);
}());
