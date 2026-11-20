const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,channel:'msedge'});try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:4173';
 await page.goto(base+'/index.html?lang=en&edition=en');await page.locator('.card-tile').first().waitFor({timeout:45000});
 assert.equal(await page.locator('.floating-chrome .sky-tab').count(),4);await page.locator('.new-wordmark img').evaluate(img=>img.decode());
 await page.screenshot({path:'preview-new-navigation.png'});
 for(const width of [320,390,768,1920,3440]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Header overflow at '+width);}
 await page.setViewportSize({width:1440,height:1000});
 for(const language of ['de','fr','es','it','pt-BR','ja','ko','zh-Hans','zh-Hant','ru','nl','af']){
  await page.goto(base+`/card.html?lang=${language}&edition=en`);await page.locator('#siteLanguage').waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),language);assert.equal(await page.locator('#siteLanguage').inputValue(),language);
  assert.notEqual(await page.locator('.sky-tab[data-tab="sets"] span').innerText(),'All sets');
 }
 await page.goto(base+'/index.html?lang=fr&edition=fr');await page.locator('.card-tile').first().waitFor({timeout:90000});
 await page.locator('#cardSearch').fill('Dracaufeu');await page.locator('.card-open').first().click();
 await page.locator('#detailName').filter({hasText:'Dracaufeu'}).waitFor({timeout:30000});
 assert.equal(await page.locator('#cardDialog [data-metric="market"] strong').innerText(),'—');
 await page.locator('#cardDialog [data-toggle="owned"]').click();
 const owned=await page.evaluate(()=>JSON.parse(localStorage.getItem('whodatpoke-cards-v1')).owned);
 assert(owned.includes('fr:base1-4'));assert(!owned.includes('base1-4'));
 await page.screenshot({path:'preview-french-card.png'});
 await page.goto(base+'/sets.html?lang=fr&edition=fr');await page.locator('.directory-tile').first().waitFor({timeout:90000});
 assert.equal(await page.locator('.directory-tile').count(),203);
 await page.goto(base+'/index.html?lang=ja&edition=ja');await page.locator('.card-tile').first().waitFor({timeout:90000});
 assert((await page.locator('#setTitle').innerText()).includes('拡張パック'));
 assert((await page.locator('.card-title-row strong').first().innerText()).includes('フシギダネ'));
 assert.equal(await page.locator('.card-open img[src*="/en/"]').count(),0);
 await page.screenshot({path:'preview-japanese-catalog.png'});
 await page.goto(base+'/game.html?lang=fr&edition=fr');await page.locator('#languageSelect').waitFor();assert.equal(await page.locator('#languageSelect').inputValue(),'fr');
 assert.deepEqual(errors,[]);console.log('PASS: transparent navigation; five responsive widths; 13 UI choices; French catalog/name/edition-safe collection and blank unverified quotes; 203 localized French sets; Japanese IDs/names; guessing-game language integration.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
