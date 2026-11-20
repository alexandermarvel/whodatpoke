'use strict';
(() => {
  const $=id=>document.getElementById(id),L=window.COLLECTOR_LOCALE,V=window.CARD_VIEW;
  const modes={expansion:['Guess the expansion','Recognize the expansion from the artwork and printed identifier.'],raw:['Raw market value','Estimate the default printing’s TCGplayer market price.'],low:['TCGplayer low','Estimate the reported low listing price.'],mid:['TCGplayer midpoint','Estimate the reported midpoint listing price.'],high:['TCGplayer high','Estimate the reported high listing price.'],cardmarket:['Cardmarket trend','Estimate the reported Cardmarket trend in EUR.'],avg7:['Cardmarket 7-day average','Estimate the reported seven-day average in EUR.'],avg30:['Cardmarket 30-day average','Estimate the reported thirty-day average in EUR.'],psa10:['PSA 10 value','Estimate PSA Price Guide values for English 1st Edition Base Set, Jungle, and Fossil cards.'],tag10:['TAG 10 value','Requires a verified TAG 10 price feed.'],cgcPristine10:['CGC Pristine 10 value','Guess the value of a CGC Pristine 10.'],bgsBlack10:['Beckett Black Label 10 value','Guess the value of a Beckett Black Label 10.']};
  const params = new URL(location.href).searchParams;
  const lengths = [10,25,50];
  let mode = Object.hasOwn(modes,params.get('mode')) ? params.get('mode') : 'expansion';
  let length = lengths.includes(Number(params.get('length'))) ? Number(params.get('length')) : 25;
  const state={sets:[],pool:[],queue:[],done:new Set(),current:null,locked:false,attempts:0,right:0,load:null};
  const psaGuide = window.PSA_QUIZ_GUIDE || [];
  const cache=new Map();
  const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  async function get(path, signal){if(cache.has(path))return cache.get(path);const r=await fetch(`${L.api}/${path}`,{signal:AbortSignal.any([signal,AbortSignal.timeout(12000)])});if(!r.ok)throw Error('Catalog unavailable');const data=await r.json();cache.set(path,data);return data;}
  function target(card){
    if(mode==='expansion')return {amount:null,currency:null,printing:'Expansion recognition'};
    if(window.CARD_GRADES.grades[mode]){const q=window.CARD_GRADES.quote(card,mode);return q?{...q,printing:window.CARD_GRADES.grades[mode].name}:null;}
    if(L.edition!=='en')return null;
    const p=V.priceInfo(card),suffix=p.variant?.type==='holo'?'-holo':'',printing=p.archived&&mode==='raw'?p.archived.printing:[p.variant?.type,p.variant?.subtype,p.finish].filter(Boolean).join(' · ')||'Default printing';
    let amount,currency='USD',updated=p.updated;
    if(['raw','low','mid','high'].includes(mode))amount=p.tcg[{raw:'marketPrice',low:'lowPrice',mid:'midPrice',high:'highPrice'}[mode]];
    else{currency='EUR';updated=p.cm.updated;amount=mode==='cardmarket'?(p.cm['trend'+suffix]??p.cm.trend):p.cm[(mode==='avg7'?'avg7':'avg30')+suffix];}
    const archive=mode==='raw'?p.archived:null;
    return typeof amount==='number'&&Number.isFinite(amount)&&amount>0?{amount,currency,updated:archive?.day||updated,printing,archive}:null;
  }
  function available() {
    if (mode === 'expansion') return state.sets.length >= 2;
    if (L.edition !== 'en') return false;
    if (mode === 'psa10') return psaGuide.length >= length;
    return state.sets.length > 0 && (!window.CARD_GRADES.grades[mode] || window.CARD_GRADES.hasCoverage(mode));
  }
  function lobby(){
    $('quizTitle').textContent=modes[mode][0];
    $('quizRules').textContent=`${modes[mode][1]} Each round uses ${length} unique cards. Missed and skipped cards return at the end.`;
    $('startCardQuiz').textContent=`Start ${length}-card quiz →`;
    $('quizAvailability').textContent=available()?(mode==='psa10'?'The card image is a reference. Use the printing and guide date shown on the question.':'Hover over a card and scroll to zoom.'):
      L.edition!=='en'&&mode!=='expansion'?'Choose the English card edition to play value quizzes.':
      window.CARD_GRADES.grades[mode]?'This exact graded-price feed is not connected yet.':'The expansion catalog is currently unavailable.';
    $('startCardQuiz').disabled=!available()||!!state.load;
  }
  async function start(){
    if(state.load||!available())return;
    const controller=new AbortController(), challenge=mode, total=length;
    state.load=controller;state.pool=[];state.done.clear();state.attempts=0;state.right=0;
    $('quizResults').hidden=true;$('quizLobby').hidden=false;$('quizSession').hidden=true;$('startCardQuiz').disabled=true;
    if (challenge==='psa10') state.pool=shuffle(psaGuide).slice(0,total);
    else {
      const seen=new Set(), eligible=[], queue=shuffle(state.sets).values();
      const deadline = setTimeout(() => controller.abort(), 35000);
      const update=()=>{$('quizAvailability').textContent=`Finding eligible cards… ${eligible.length} / ${total}`;};
      update();
      await Promise.all(Array.from({length:6},async()=>{
        for(const brief of queue){
          if(controller.signal.aborted||eligible.length>=total)break;
          let set;
          try { set=await get(`sets/${encodeURIComponent(brief.id)}`,controller.signal); } catch { continue; }
          const candidates=shuffle((set.cards||[]).filter(card=>V.image(card)&&!seen.has(card.id)));
          for(const briefCard of candidates.slice(0,challenge==='expansion'?4:5)){
            if(controller.signal.aborted||eligible.length>=total)break;
            const cardSet={id:set.id,name:set.name};
            let card={...briefCard,set:cardSet};
            if(challenge!=='expansion'){
              try { card={...card,...await get(`cards/${encodeURIComponent(card.id)}`,controller.signal)}; } catch { continue; }
            }
            if(controller.signal.aborted||eligible.length>=total)break;
            const quote=target(card);
            if(!V.image(card)||!quote||!card.set?.id||seen.has(card.id))continue;
            seen.add(card.id);eligible.push({card,quote});update();
            if(eligible.length>=total){ controller.abort(); break; }
          }
        }
      }));
      clearTimeout(deadline);
      if(state.load!==controller)return;
      state.pool=eligible;
    }
    state.load=null;
    if(state.pool.length!==total){$('quizAvailability').textContent=`Found ${state.pool.length} eligible cards. Try a shorter round or a different challenge.`;$('startCardQuiz').disabled=false;return;}
    state.queue=shuffle(state.pool);$('quizLobby').hidden=true;$('quizSession').hidden=false;next();
  }
  function next(){
    if(!state.queue.length){state.queue=shuffle(state.pool.filter(item=>!state.done.has(item.card.id)));if(!state.queue.length){finish();return;}$('quizRound').textContent='REVIEW · MISSED & SKIPPED';}
    else if(!state.attempts)$('quizRound').textContent='FIRST PASS';
    state.current=state.queue.shift();state.locked=false;
    const {card,quote}=state.current;
    updateProgress();
    $('quizArt').dataset.scale='1';$('quizArt').style.setProperty('--art-scale','1');$('quizArt').classList.remove('is-zoomed');
    $('quizArt').querySelector('.missing-artwork')?.remove();
    $('quizImage').hidden=false;V.bindImage($('quizImage'),card);$('quizImage').alt='Mystery trading card: identify its expansion or value';
    $('quizImage').onerror=()=>{$('quizFeedback').textContent='Artwork could not load. Skip this card to try it again later.';};
    $('quizFeedback').textContent='';$('nextCardQuiz').hidden=true;$('skipCardQuiz').hidden=false;$('quizCardLink').hidden=true;$('quizPriceSource').hidden=true;$('quizPriceInput').value='';$('quizPriceInput').disabled=false;
    $('quizQuestion').textContent=mode==='expansion'?'Which expansion is this card from?':`What is the ${modes[mode][0].toLowerCase()}?`;
    const date=quote.updated?new Date(quote.updated).toLocaleDateString(L.language,{timeZone:'UTC'}):'';
    $('quizPrinting').textContent=mode==='expansion'?'Use the artwork, card number, and printed set identifier.':mode==='psa10'?`${card.set.name} · ${quote.printing} · ${quote.currency} · PSA guide checked ${date}`:`${quote.printing} · ${quote.currency}${date?' · '+(quote.archive?'Archived ':'')+date:''}`;
    $('quizChoices').hidden=mode!=='expansion';$('quizPriceForm').hidden=mode==='expansion';
    if(mode==='expansion'){
      const distractors = [];
      const names = new Set([card.set.name]);
      for (const set of shuffle(state.sets)) {
        if (set.id === card.set.id || names.has(set.name)) continue;
        names.add(set.name);distractors.push(set);
        if (distractors.length === 3) break;
      }
      $('quizChoices').innerHTML=shuffle([{id:card.set.id,name:card.set.name},...distractors]).map(s=>`<button type="button" data-set-answer="${V.esc(s.id)}">${V.esc(s.name)}</button>`).join('');
    }else{$('quizCurrency').textContent=`Your estimate · ${quote.currency}`;}
  }
  function resolve(correct,skipped=false){
    if(state.locked)return;state.locked=true;state.attempts++;
    const {card,quote}=state.current;
    if(correct){state.done.add(card.id);state.right++;}
    $('quizChoices').querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.dataset.setAnswer===card.set.id)b.classList.add('correct');});
    $('quizPriceInput').disabled=true;
    const answer=mode==='expansion'?card.set.name:V.money(quote.amount,quote.currency);
    $('quizFeedback').textContent=`${correct?'Correct.':skipped?'Banked for later.':'Not quite—this card will return.'} ${card.name} · ${answer}`;
    $('quizCardLink').href=L.url(`card.html?id=${encodeURIComponent(card.id)}`);$('quizCardLink').hidden=false;
    if (mode==='psa10'||quote.archive) {
      $('quizPriceSource').href=quote.source||quote.archive.source;
      $('quizPriceSource').textContent=mode==='psa10'?'PSA Price Guide ↗':'TCGCSV archive ↗';
      $('quizPriceSource').hidden=false;
    }
    $('nextCardQuiz').hidden=false;$('skipCardQuiz').hidden=true;
    updateProgress();
  }
  function parsePrice(value){const text=value.trim().replace(/[^0-9.,]/g,'');if(!text)return NaN;const comma=text.lastIndexOf(','),dot=text.lastIndexOf('.');let normalized=text;if(comma>=0&&dot>=0){normalized=comma>dot?text.replace(/\./g,'').replace(',','.'):text.replace(/,/g,'');}else if(comma>=0){normalized=text.replace(',','.');}return Number(normalized);}
  function updateProgress() {
    $('quizProgress').textContent=`${state.done.size} / ${state.pool.length}`;
    $('quizProgressBar').style.width=`${state.done.size/state.pool.length*100}%`;
  }
  function finish(){$('quizSession').hidden=true;$('quizResults').hidden=false;$('quizResultText').textContent=`All ${state.pool.length} cards completed. ${state.right} correct answers from ${state.attempts} attempts (${Math.round(state.right/state.attempts*100)}%).`;}
  $('quizMode').innerHTML=Object.entries(modes).map(([id,[name]])=>`<option value="${id}" ${mode===id?'selected':''}>${name}</option>`).join('');
  $('quizLength').value=String(length);
  function settingsChanged() {
    state.load?.abort();state.load=null;
    mode=$('quizMode').value;length=Number($('quizLength').value);
    const url=new URL(location.href);
    url.searchParams.set('mode',mode);url.searchParams.set('length',length);
    history.replaceState({},'',url);
    $('quizSession').hidden=true;$('quizResults').hidden=true;$('quizLobby').hidden=false;lobby();
  }
  $('quizMode').onchange=settingsChanged;$('quizLength').onchange=settingsChanged;
  $('startCardQuiz').onclick=start;$('playCardQuizAgain').onclick=start;$('nextCardQuiz').onclick=next;
  $('skipCardQuiz').onclick=()=>resolve(false,true);
  $('quizChoices').onclick=e=>{const b=e.target.closest('[data-set-answer]');if(!b||state.locked)return;const correct=b.dataset.setAnswer===state.current.card.set.id;if(!correct)b.classList.add('wrong');resolve(correct);};
  $('quizPriceForm').onsubmit=e=>{e.preventDefault();if(state.locked)return;const value=parsePrice($('quizPriceInput').value);if(!Number.isFinite(value)||value<0){$('quizFeedback').textContent='Enter a valid non-negative price.';return;}resolve(Math.abs(value-state.current.quote.amount)<=Math.max(.01,state.current.quote.amount*.15));};
  $('endCardQuiz').onclick=()=>{$('quizSession').hidden=true;$('quizLobby').hidden=false;lobby();};
  (async()=>{await L.ready;state.sets=window.CARD_ARCHIVE.eras.flatMap(e=>e.sets);lobby();})();
})();
