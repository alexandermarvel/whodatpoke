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
    const canonicalUrl = `https://${edition.host}${window.location.pathname === '/index.html' ? '/' : window.location.pathname}`;
    document.documentElement.lang = edition.html;
    document.title = edition.title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
    setMeta('meta[name="description"]', edition.description);
    setMeta('meta[property="og:title"]', edition.title);
    setMeta('meta[property="og:description"]', edition.description);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[property="og:locale"]', edition.locale);
    setMeta('meta[property="og:image"]', `https://${edition.host}/social-preview.png`);
    setMeta('meta[name="twitter:title"]', edition.title);
    setMeta('meta[name="twitter:description"]', edition.description);
    setMeta('meta[name="twitter:image"]', `https://${edition.host}/social-preview.png`);
  }

  function urlFor(language, path = window.location.pathname) {
    const edition = editions[language] || editions.en;
    return `https://${edition.host}${path === '/index.html' ? '/' : path}`;
  }

  window.WHODATPOKE_SEO = { editions, defaultLanguage, applyLanguageMetadata, urlFor };
  applyLanguageMetadata(defaultLanguage);
}());
