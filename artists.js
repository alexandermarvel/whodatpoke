'use strict';
(() => {
  const L=window.COLLECTOR_LOCALE;
  const $=id=>document.getElementById(id);
  const archive=L.edition==='en'?window.CARD_ARTISTS_EN:null;
  const input=$('artistSearch');
  const href=(name,aliases=[])=>{
    const params=new URLSearchParams({view:'cards',artist:name});
    aliases.forEach(alias=>params.append('credit',alias));
    return L.url('index.html?'+params);
  };
  const normalize=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const collator=new Intl.Collator(L.language,{sensitivity:'base',numeric:true});
  let directory=[], usingSnapshot=false;

  function render() {
    const query=normalize(input.value).split(' ').filter(Boolean);
    const visible=directory.filter(({key})=>query.every(word=>key.includes(word)));
    $('artistFeatured').hidden=!!query.length || !$('artistHighlights').childElementCount;
    $('artistList').replaceChildren(...visible.map(({name,aliases})=>{
      const link=document.createElement('a');
      link.className='artist-entry';
      link.href=href(name,aliases);
      const credit=document.createElement('span');
      credit.dataset.noTranslate='';
      credit.textContent=name;
      const arrow=document.createElement('span');
      arrow.textContent='→';
      arrow.setAttribute('aria-hidden','true');
      link.append(credit,arrow);
      return link;
    }));
    const count=visible.length;
    $('artistStatus').textContent=`${count.toLocaleString(L.language)} ${count===1?'illustrator':'illustrators'}${usingSnapshot?' · saved directory':''}`;
  }
  function show(names,saved) {
    usingSnapshot=saved;
    const groups=new Map();
    for (const credit of new Set(names.filter(name=>typeof name==='string'&&name.trim()))) {
      // The catalog includes two malformed variants of this printed credit.
      const name=['"Big Mama" Tagawa"','"Big Mama" Tagawa"Big Mama" Tagawa'].includes(credit)?'"Big Mama" Tagawa':credit;
      if(!groups.has(name)) groups.set(name,{name,key:normalize(name),aliases:[]});
      if(credit!==name) groups.get(name).aliases.push(credit);
    }
    directory=[...groups.values()].sort((a,b)=>collator.compare(a.name,b.name));
    render();
  }

  for(const [name,{card,ids}] of Object.entries(archive?.featured || {})) {
    if(!card) continue;
    const link=document.createElement('a');
    link.className='artist-highlight';
    link.href=href(name);
    const copy=document.createElement('div');
    const credit=document.createElement('strong');
    credit.dataset.noTranslate='';
    credit.textContent=name;
    const count=document.createElement('small');
    count.textContent=`${ids.length.toLocaleString(L.language)} cards`;
    copy.append(credit,count);
    const img=new Image(67,94);
    img.alt='';
    img.loading='lazy';
    img.src=window.CARD_ARTWORK.image(card,L.edition,'low');
    link.append(copy,img);
    $('artistHighlights').append(link);
  }
  input.addEventListener('input',render);
  if(archive?.names) show(archive.names,true);
  fetch(`${L.api}/illustrators`,{signal:AbortSignal.timeout(15000)}).then(response=>{
    if(!response.ok) throw Error('Illustrator directory unavailable');
    return response.json();
  }).then(names=>{
    if(!Array.isArray(names)) throw Error('Unexpected illustrator catalog');
    show(names,false);
  }).catch(()=>{
    if(!directory.length) $('artistStatus').textContent='Could not load illustrators for this edition. Reload to retry.';
  });
})();
