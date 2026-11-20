'use strict';
(() => {
  const P=window.WHODATPOKE_PAGES;
  const currentPath=()=>P.pathFor(location.protocol==='file:'?'/'+location.pathname.split('/').pop():location.pathname);
  const defaultLanguage=P.getLanguage(new URLSearchParams(location.search).get('lang'));
  function applyLanguageMetadata(language=defaultLanguage, identity={}) {
    const search=new URLSearchParams(location.search);
    search.set('lang',language);
    const page=P.resolve(currentPath(),search,identity);
    if(!page)return;
    const upsert=(selector,tag,attrs)=>{
      const el=document.head.querySelector(selector)||document.head.appendChild(document.createElement(tag));
      for(const [name,value] of Object.entries(attrs))el.setAttribute(name,value);
    };
    const meta=(kind,name,content)=>upsert(`meta[${kind}="${name}"]`,'meta',{[kind]:name,content});
    document.documentElement.lang=page.language;
    document.title=page.title;
    upsert('link[rel=canonical]','link',{rel:'canonical',href:page.canonical});
    for(const [name,value] of Object.entries({description:page.description,robots:page.indexable?'index, follow, max-image-preview:large':'noindex, follow',
      'twitter:card':page.specificImage?'summary':'summary_large_image','twitter:title':page.title,'twitter:description':page.description,'twitter:image':page.image}))meta('name',name,value);
    for(const [name,value] of Object.entries({'og:type':'website','og:site_name':P.brand,'og:title':page.title,'og:description':page.description,
      'og:image':page.image,'og:url':page.canonical,'og:locale':page.locale,'og:image:alt':page.name}))meta('property',name,value);
    document.head.querySelectorAll('link[rel=alternate][hreflang]').forEach(el=>el.remove());
    for(const [hreflang,href] of P.alternates(page))upsert(`link[rel=alternate][hreflang="${hreflang}"]`,'link',{rel:'alternate',hreflang,href});
  }
  window.WHODATPOKE_SEO={defaultLanguage,applyLanguageMetadata};
  // On Vercel, the response has record-specific metadata before JavaScript runs.
  if(!document.documentElement.hasAttribute('data-seo-rendered'))applyLanguageMetadata();
  if(location.origin===P.origin){
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};
    const analytics=document.createElement('script');
    analytics.src='/_vercel/insights/script.js';
    analytics.defer=true;
    document.head.append(analytics);
  }
})();
