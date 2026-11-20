const{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],cards=new Map();page.on('pageerror',e=>errors.push(e.message));page.on('response',async r=>{if(/api.tcgdex.net\/v2\/en\/cards\//.test(r.url())){try{const c=await r.json();if(c.id)cards.set(c.id,c);}catch{}}else if(/api.tcgdex.net\/v2\/en\/sets\//.test(r.url())){try{const s=await r.json();for(const c of s.cards||[]){if(!cards.has(c.id))cards.set(c.id,{...c,set:{id:s.id,name:s.name}});}}catch{}}});
const base='http://127.0.0.1:4173';await page.goto(base+'/game.html?lang=en&edition=en');await page.locator('[data-tab="learn"]').waitFor();assert.equal(await page.locator('[data-tab="learn"]').getAttribute('aria-label'),'Learn Pokémon');assert.equal(await page.locator('.card-quiz-mode-grid a').count(),7);
await page.goto(base+'/card-quiz.html?mode=psa10&length=50&lang=en&edition=en');await page.locator('#startCardQuiz').click();await page.locator('#quizSession').waitFor();assert.equal(await page.locator('#quizProgress').textContent(),'0 / 50');
const psaAmount=await page.evaluate(()=>window.PSA_QUIZ_GUIDE.find(entry=>entry.card.id===document.querySelector('#quizImage').dataset.artworkId).quote.amount);await page.locator('#quizPriceInput').fill(String(psaAmount));await page.locator('#quizPriceForm button').click();assert.match(await page.locator('#quizFeedback').textContent(),/^Correct/);assert.match(await page.locator('#quizPriceSource').getAttribute('href'),/^https:\/\/www.psacard.com\//);
await page.locator('#endCardQuiz').click();await page.locator('#quizLength').selectOption('25');
for(const mode of ['tag10','cgcPristine10','bgsBlack10']){await page.locator('#quizMode').selectOption(mode);assert(await page.locator('#startCardQuiz').isDisabled());}
await page.locator('#quizMode').selectOption('expansion');await page.locator('#startCardQuiz').click();await page.locator('#quizSession').waitFor({timeout:120000});
await page.locator('#quizImage').hover();await page.mouse.wheel(0,-160);await page.waitForFunction(()=>Number(document.querySelector('#quizArt').dataset.scale)>1);await page.locator('[data-inline-zoom="reset"]').click();
await page.screenshot({path:'preview-expansion-quiz.png'});
let missed;
for(let i=0;i<26;i++){
 const id=await page.locator('#quizImage').getAttribute('data-artwork-id');const card=cards.get(id);assert(card,'Card should come from a real catalog response');
 if(i===0){missed=card.id;await page.locator(`[data-set-answer]:not([data-set-answer="${card.set.id}"])`).first().click();}
 else{if(i===25)assert.equal(card.id,missed,'Missed card should return after the first 25');await page.locator(`[data-set-answer="${card.set.id}"]`).click();}
 await page.locator('#nextCardQuiz').click();
}
await page.locator('#quizResults').waitFor();assert((await page.locator('#quizResultText').innerText()).includes('All 25 cards completed'));
await page.locator('#quizMode').selectOption('raw');await page.locator('#startCardQuiz').click();await page.locator('#quizSession').waitFor({timeout:120000});
const id=await page.locator('#quizImage').getAttribute('data-artwork-id'),card=cards.get(id);assert(card);const expected=await page.evaluate(c=>window.CARD_VIEW.priceInfo(c).tcg.marketPrice,card);assert(expected>0);
await page.locator('#quizPriceInput').fill(String(expected));await page.locator('#quizPriceForm button').click();assert((await page.locator('#quizFeedback').innerText()).startsWith('Correct.'));
await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.goto(base+'/card.html?id=base1-4&lang=en&edition=en');await page.locator('[data-metric="cgcPristine10"]').waitFor();assert.equal(await page.locator('[data-metric="bgsBlack10"] strong').innerText(),'—');assert.deepEqual(errors,[]);
console.log('PASS: Learn Pokémon navigation; PSA 10 guide round; unsupported grades gated; real 25-card expansion quiz; missed-card return; wheel zoom; real raw-price answer; mobile layout; CGC/Black Label explorer tiles.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
