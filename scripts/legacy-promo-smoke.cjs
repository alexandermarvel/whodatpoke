const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const records={...require('./fixtures/product-collection-records.json').records,...require('./fixtures/promo-origin-records.json').records,...require('./fixtures/legacy-promo-records.json').records};
 await page.route('https://api.tcgdex.net/v2/**',route=>{const key=new URL(route.request().url()).pathname.replace('/v2/','');return records[key]?route.fulfill({json:records[key],headers:{'access-control-allow-origin':'*'}}):route.fulfill({status:404,headers:{'access-control-allow-origin':'*'}});});
 const open=async(id,variant=0)=>{await page.goto(`http://127.0.0.1:4173/card.html?id=${id}&variant=${variant}&edition=en&lang=en`);await page.locator('[data-promo-origin]').waitFor();};
 const copy=()=>page.locator('.promo-provenance').innerText();
 await open('basep-7');assert.match(await copy(),/North America.*proof-of-purchase/s);assert.match(await copy(),/United Kingdom/);assert.equal(await page.locator('.provenance-route').count(),2);
 await open('basep-51');assert.match(await copy(),/Nintendo Power/);assert.doesNotMatch(await page.locator('.provenance-copy h4').innerText(),/Center/);
 await page.locator('#variantSelect').selectOption('1');assert.match(await page.locator('.provenance-copy h4').innerText(),/Pokémon Center New York/);assert.doesNotMatch(await page.locator('.provenance-copy h4').innerText(),/Nintendo Power/);
 await open('np-1');assert.match(await copy(),/Nintendo Power/);await page.locator('#variantSelect').selectOption('1');assert.match(await copy(),/Challenge/);assert.doesNotMatch(await page.locator('.provenance-copy h4').innerText(),/Nintendo Power/);await page.locator('#variantSelect').selectOption('2');assert.match(await copy(),/K-Zone/);
 await open('hgssp-HGSS10');assert.match(await copy(),/Rite Aid/);assert.match(await copy(),/April 2012/);assert.match(await page.locator('#variantSelect option').first().innerText(),/cracked-ice/);await page.locator('#variantSelect').selectOption('1');assert.match(await copy(),/Unleashed/);assert.doesNotMatch(await copy(),/Rite Aid/);
 await open('dpp-DP24');await page.locator('#variantSelect').selectOption('2');assert.match(await copy(),/European DVD/);assert.doesNotMatch(await page.locator('.provenance-copy h4').innerText(),/Box/);
 await open('dpp-DP40',2);assert.match(await copy(),/Dutch DVD/);assert.match(await copy(),/English non-holo/);
 await open('bwp-BW33');assert.equal(await page.locator('#variantSelect option').count(),2);assert.match(await copy(),/Next Destinies/);await page.locator('#variantSelect').selectOption('1');assert.match(await copy(),/Dark Explorers/);assert.doesNotMatch(await page.locator('.price-grid').first().innerText(),/999/);
 await open('bwp-BW80',1);assert.match(await copy(),/Deoxys Box/);assert.match(await copy(),/tinsel/);
 await open('bwp-BW77');assert.match(await copy(),/Never issued/);assert.equal(await page.locator('.provenance-route').count(),0);
 await open('dpp-DP54');assert.match(await copy(),/French-only/);assert.equal(await page.locator('.provenance-route').count(),0);
 await open('np-36');assert.match(await copy(),/Catalog conflict/);assert.match(await copy(),/2006/);assert.equal(await page.locator('.provenance-route').count(),0);
 await open('basep-40');await page.locator('.provenance-product img').evaluate(img=>img.decode());assert.match(await copy(),/Original store invitation/);await page.screenshot({path:'preview-promo-vintage.png'});
 for(const width of [320,390,768,1024,1440,1920,2560,3440,5120]){await page.setViewportSize({width,height:1080});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+width);if(width===390)await page.screenshot({path:'preview-promo-vintage-mobile.png',fullPage:true});}
 await open('basep-24',1);await page.locator('.provenance-product img').evaluate(img=>img.decode());assert.match(await copy(),/Original League paperwork/);
 await page.goto('http://127.0.0.1:4173/index.html?set=bwp&lang=en&edition=en');await page.locator('.card-open').first().waitFor();
 await page.locator('#cardSearch').fill('Leafeon');await page.locator('[data-card="bwp-BW87"]').click();await page.locator('#cardDialog [data-promo-origin="verified"]').waitFor();await page.locator('#cardDialog .provenance-product img').evaluate(img=>img.decode());assert.match(await page.locator('#cardDialog .promo-provenance').innerText(),/Sylveon Collection/);assert.match(await page.locator('#cardDialog .promo-provenance').innerText(),/dates differ/);
 await page.setViewportSize({width:1920,height:1080});await page.locator('#cardDialog .card-art-zoom img').evaluate(img=>img.decode());await page.screenshot({path:'preview-promo-vintage-popup.png'});
 assert.deepEqual(errors,[]);console.log('PASS: vintage popup and full record; exact magazine/store/foil/DVD routes; generated variant replacement; cancelled/French-only/catalog-conflict states; original archival images; 9 responsive widths.');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
