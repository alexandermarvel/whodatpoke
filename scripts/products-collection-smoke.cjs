const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));const base='http://127.0.0.1:4173';
// Real recorded responses keep this UI test independent of API availability and request limits.
const records=require('./fixtures/product-collection-records.json').records;
await page.route('https://api.tcgdex.net/v2/**',route=>{const key=new URL(route.request().url()).pathname.replace('/v2/','');let data=records[key];if(key==='en/sets')data=[{id:'me06',name:'Delta Reign'}];return data?route.fulfill({json:data}):route.fulfill({status:404,body:'Record not in fixture'});});
await page.goto(base+'/index.html?set=me06&edition=en&lang=en');await page.locator('#setTitle').filter({hasText:'Delta Reign'}).waitFor({timeout:60000});await page.waitForFunction(()=>[...document.querySelectorAll('.product-photo')].every(i=>i.complete));
assert.equal(await page.locator('.intro,.hero-art,#collectionShortcut').count(),0);assert.equal(await page.locator('[data-tab=collection]').count(),1);assert.equal(await page.locator('.product-photo').count(),4);assert.equal(await page.locator('.product-photo').evaluateAll(imgs=>imgs.filter(i=>i.naturalWidth>0).length),4);assert.equal(await page.locator('.product-promo').filter({hasText:'Kyogre'}).count(),1);
assert.equal(await page.locator('.product-label-full,img[src*="product-labels/delta-"]').count(),0,'No generated expansion names');
assert.equal(await page.locator('.product-set-wordmark').count(),4,'Every product retains the real set logo');
assert.equal(await page.locator('.product-photo[src^="assets/products/"][src$="-cutout.webp"]').count(),4,'Delta products use local cutouts');
const photo=page.locator('.product-photo').first(),normalFilter=await photo.evaluate(el=>getComputedStyle(el).filter),normalSize=await photo.boundingBox();
await photo.hover({force:true});assert.notEqual(await photo.evaluate(el=>getComputedStyle(el).filter),normalFilter,'Glow changes immediately on hover');assert.equal(await photo.evaluate(el=>getComputedStyle(el).transitionProperty),'transform','Glow has no filter transition delay');
await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.product-photo')).transform.match(/^matrix\(([^,]+)/)?.[1])>1.06);assert((await photo.boundingBox()).width>normalSize.width);await page.screenshot({path:'preview-product-hover.png'});
await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await photo.evaluate(el=>getComputedStyle(el).transform),'none');await page.emulateMedia({reducedMotion:'no-preference'});await page.mouse.move(1,1);
assert.equal(await page.evaluate(()=>Object.values(EXPANSION_PRODUCT_DATA.sets).flatMap(s=>s.products||[]).filter(p=>/build\s*(?:&|and)\s*battle|prerelease kit/i.test(p.name)).length),0,'Build & Battle is excluded');
console.log('Product records and images passed');await page.screenshot({path:'preview-product-showcase.png'});
for(const width of [320,390,768,1024,1440,1920,2560,3440]){await page.setViewportSize({width,height:1080});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+width);if(width===390)await page.screenshot({path:'preview-products-mobile.png'});}
console.log('Responsive layouts passed');await page.evaluate(()=>{window.EXPANSION_PRODUCTS.render({id:'sm115',name:'Hidden Fates'});});
await page.waitForFunction(()=>[...document.querySelectorAll('#expansionProducts img')].every(i=>i.complete));
assert.equal(await page.locator('img.product-type-wordmark[src$="pin-collection.webp"]').count(),1);
assert.equal(await page.locator('[data-product-type=booster-box],[data-product-type=booster-bundle]').count(),0);
assert.equal(await page.locator('.product-type-wordmark').evaluateAll(imgs=>imgs.filter(i=>i.naturalWidth>0).length),4,'All product-type cutouts must load');
await page.setViewportSize({width:1920,height:1080});await page.screenshot({path:'preview-products-hidden-fates.png'});
await page.evaluate(()=>window.EXPANSION_PRODUCTS.render({id:'sv09',name:'Journey Together'}));
const topper=page.locator('[data-product-id="2037"] .product-promo');
assert.match(await topper.textContent(),/Stamped box topper/);
assert.match(await topper.locator('img').getAttribute('src'),/stamped-reshiram/);
assert.equal(await page.locator('[data-product-type=booster-box]').count(),0);
await page.evaluate(()=>{window.EXPANSION_PRODUCTS.render({id:'not-a-set'});});assert(await page.locator('#expansionProducts').isHidden());
await page.addInitScript(()=>localStorage.setItem('whodatpoke-cards-v1',JSON.stringify({owned:['base1-4','fr:base1-4'],wanted:['base1-2']})));
await page.goto(base+'/collection.html?lang=en&edition=en');await page.waitForFunction(()=>document.querySelector('#savedLoaded').textContent==='3 / 3',{timeout:60000});assert.equal(await page.locator('#savedOwned').innerText(),'2');assert.equal(await page.locator('#savedWanted').innerText(),'1');assert.equal(await page.locator('#savedCardGrid .card-tile').count(),2);assert.equal(await page.locator('#savedCardGrid [data-card-edition="fr"] strong').innerText(),'Dracaufeu');
for(const width of [320,390,768,1024,1440,1920,2560,3440]){await page.setViewportSize({width,height:1080});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Collection overflow '+width);}
await page.setViewportSize({width:1920,height:1080});await page.screenshot({path:'preview-my-collection.png'});
await page.locator('#collectionEdition').selectOption('fr');assert.equal(await page.locator('#savedCardGrid .card-tile').count(),1);await page.locator('[data-remove-saved]').click();assert.equal(await page.locator('#savedOwned').innerText(),'1');assert.equal(await page.locator('#collectionCount').innerText(),'1');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('whodatpoke-cards-v1')).owned),['base1-4']);
await page.locator('#collectionEdition').selectOption('all');await page.locator('[data-collection-view="wanted"]').click();assert.equal(await page.locator('#savedCardGrid strong').innerText(),'Blastoise');assert.deepEqual(errors,[]);console.log('PASS: four Delta products, exact promo overlays, standalone products before fallbacks, eight responsive widths, and cross-edition collection/watchlist.');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
