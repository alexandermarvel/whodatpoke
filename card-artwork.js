'use strict';
(() => {
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const edition=()=>window.COLLECTOR_LOCALE?.edition||'en';
  const corpus=id=>/^[a-f0-9]{32}$/.test(id||'');
  const corpusUrl=(id,width)=>corpus(id)?`https://img.cardcorpus.com/s1/${width}/${id}.avif`:'';
  const pocketLocales={de:'de_DE',fr:'fr_FR',es:'es_ES',it:'it_IT',pt:'pt_BR',ja:'ja_JP',ko:'ko_KR','zh-tw':'zh_TW'};
  const pocketPath=/^\/cards\/[A-Za-z0-9_-]+\/([a-z]{2}_[A-Z]{2})\/[A-Za-z0-9_.-]+\.png$/;
  const pocketHost='https://ptcgp-assets.centropkmn.com';
  const trusted=url=>typeof url==='string'&&(url.startsWith('assets/card-artwork/')||url.startsWith('assets/set-artwork/')||url.startsWith('assets/promo-cards/')||/^https:\/\/img\.cardcorpus\.com\/s1\/(?:240|480|960)\/[a-f0-9]{32}\.avif$/.test(url)||(url.startsWith(pocketHost)&&pocketPath.test(url.slice(pocketHost.length)))||['https://assets.tcgdex.net/','https://images.pokemontcg.io/','https://images.scrydex.com/','https://tcgplayer-cdn.tcgplayer.com/'].some(prefix=>url.startsWith(prefix)));
  function candidates(card,language=edition(),quality='high'){
    const entry=window.CARD_ARTWORK_DATA?.cards?.[language]?.[card?.id],urls=[];
    // A saved English card and a same-ID foreign card are separate records.
    if(card?.image?.startsWith('https://assets.tcgdex.net/'+language+'/'))urls.push(card.image+'/'+quality+'.webp');
    if(entry)urls.push(quality==='low'?entry.thumb||entry.image:entry.image);
    const local=card?.editionScan?.edition===language?card.editionScan.face:'';
    const scan=local||window.CARD_EDITION_INDEXES?.[language]?.scans?.[card?.id];
    urls.push(corpusUrl(scan,quality==='low'?240:960));
    const pocket=window.CARD_EDITION_INDEXES?.[language]?.pocket?.[card?.id];
    if(pocket&&pocket.match(pocketPath)?.[1]===pocketLocales[language])urls.push(pocketHost+pocket);
    if(language==='en')urls.push(window.PROMO_ORIGIN_DATA?.cards?.[card?.id]?.artwork?.image);
    return [...new Set(urls.filter(trusted))];
  }
  const image=(card,language=edition(),quality='high')=>candidates(card,language,quality)[0]||'';
  function attributes(card,language=edition(),quality='high'){
    return `data-artwork-id="${esc(card?.id)}" data-artwork-edition="${esc(language)}" data-artwork-sources="${esc(JSON.stringify(candidates(card,language,quality)))}" data-artwork-attempt="0"`;
  }
  function bind(img,card,language=edition(),quality='high'){
    img.dataset.artworkId=card.id;img.dataset.artworkEdition=language;img.dataset.artworkSources=JSON.stringify(candidates(card,language,quality));img.dataset.artworkAttempt='0';img.src=image(card,language,quality);
  }
  function set(set,language=edition()){
    const entry=window.CARD_ARTWORK_DATA?.sets?.[language]?.[set.id];
    if(!entry){
      const [logo,card,name]=window.CARD_EDITION_INDEXES?.[language]?.sets?.[set.id]||[];
      return {logo:corpusUrl(logo,480),card:corpusUrl(card,240),name:name||set.name,caption:''};
    }
    return {logo:trusted(entry.logo)?entry.logo:'',card:trusted(entry.card)?entry.card:'',name:entry.cardName||set.name,caption:entry.caption||''};
  }
  document.addEventListener('error',event=>{
    const img=event.target;if(!(img instanceof HTMLImageElement)||!img.hasAttribute('data-artwork-sources'))return;
    let urls;try{urls=JSON.parse(img.dataset.artworkSources).filter(trusted);}catch{return;}
    const next=(Number(img.dataset.artworkAttempt)||0)+1;if(!urls[next])return;
    img.dataset.artworkAttempt=String(next);img.hidden=false;img.src=urls[next];
    // Let existing missing-artwork handling run only after every exact source
    // fails; an intermediate primary-CDN error must not remove the image node.
    event.stopImmediatePropagation();
  },true);
  const validId=id=>typeof id==='string'&&id.length>0&&id.length<=100&&/^[a-zA-Z0-9.!?%\-]+$/.test(id)&&!/%(?![0-9a-f]{2})/i.test(id);
  window.CARD_ARTWORK={image,candidates,attributes,bind,set,validId};
})();
