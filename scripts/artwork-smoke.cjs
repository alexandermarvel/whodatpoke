// Exercise supplemental scans through real app renderers, not just helper mocks.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],records=require('./fixtures/artwork-records.json').records;
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://api.tcgdex.net/v2/**',route=>{const key=decodeURIComponent(new URL(route.request().url()).pathname.replace('/v2/',''));return route.fulfill({status:records[key]?200:404,json:records[key]||{},headers:{'access-control-allow-origin':'*'}});});
 await page.route('https://assets.tcgdex.net/en/test-artwork/**',route=>route.fulfill({status:404}));
 const base='http://127.0.0.1:4173/';
 await page.goto(base+'index.html?set=tk-xy-n&lang=en&edition=en');
 await page.waitForFunction(()=>document.querySelector('#dataStatus').textContent.includes('30/30'));
 assert.equal(await page.locator('#cardGrid .card-tile').count(),30);
 const tile=page.locator('[data-card="tk-xy-n-13"]');await tile.scrollIntoViewIfNeeded();await tile.locator('img').evaluate(img=>img.decode());
 assert.match(await tile.locator('img').getAttribute('src'),/tk-xy-n-13-thumb.webp/);
 assert.equal(await page.locator('[data-set="tk-xy-n"] .set-art-caption').innerText(),'Noivern');
 await page.locator('#setLogo').evaluate(img=>img.decode());
 // Fail a real image in the live grid; capture-phase recovery must retain it.
 await tile.locator('img').evaluate(img=>window.CARD_ARTWORK.bind(img,{id:'tk-xy-n-13',image:'https://assets.tcgdex.net/en/test-artwork/missing'},'en','low'));
 await page.waitForFunction(()=>document.querySelector('[data-card="tk-xy-n-13"] img')?.dataset.artworkAttempt==='1');
 await tile.locator('img').evaluate(img=>img.decode());
 await tile.click();await page.locator('#detailName').filter({hasText:'Noivern'}).waitFor();await page.locator('#cardDialog .card-art-zoom img').evaluate(img=>img.decode());
 for(const width of [320,390,768,1024,1440,1920,2560,3440,5120]){await page.setViewportSize({width,height:1080});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+width);}
 await page.setViewportSize({width:1920,height:1080});await page.screenshot({path:'preview-artwork-popup.png'});
 await page.locator('#closeDialog').click();await page.locator('#cardGrid [data-toggle="owned"][data-id="tk-xy-n-13"]').click();
 await page.goto(base+'card.html?id=tk-xy-n-13&lang=en&edition=en');await page.locator('#detailName').filter({hasText:'Noivern'}).waitFor();await page.locator('.card-art-zoom img').evaluate(img=>img.decode());
 await page.locator('.card-art-zoom').hover();await page.mouse.wheel(0,-250);await page.waitForFunction(()=>Number(document.querySelector('.card-art-zoom').dataset.scale)>1);
 for(const id of ['exu-!','exu-%3F']){await page.goto(base+'card.html?id='+encodeURIComponent(id)+'&lang=en&edition=en');await page.locator('#detailName').filter({hasText:'Unown'}).waitFor();await page.locator('.card-art-zoom img').evaluate(img=>img.decode());await page.locator('[data-toggle="owned"]').click();}
 await page.goto(base+'collection.html?lang=en&edition=en');await page.waitForFunction(()=>document.querySelectorAll('#savedCardGrid img').length===3);for(const img of await page.locator('#savedCardGrid img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());}
 const isolation=await page.evaluate(()=>window.CARD_VIEW.image({id:'tk-xy-n-13'},'fr'));assert.equal(isolation,'');
 await page.goto(base+'sets.html?lang=en&edition=en');const setTile=page.locator('.directory-tile').filter({has:page.locator('.set-art-caption').filter({hasText:'Noivern'})});await setTile.scrollIntoViewIfNeeded();await setTile.locator('.tile-art img').evaluate(img=>img.decode());
 await page.screenshot({path:'preview-artwork-directory.png'});
 await page.goto(pathToFileURL(path.resolve(__dirname,'../card.html')).href+'?id=tk-xy-n-13&lang=en&edition=en');await page.locator('#detailName').filter({hasText:'Noivern'}).waitFor();await page.locator('.card-art-zoom img').evaluate(img=>img.decode());
 assert.deepEqual(errors,[]);console.log('PASS: all 30 Trainer Kit tiles; real primary-error recovery; popup; full page and wheel zoom; 9 widths; Unown punctuation IDs; saved collection; foreign-edition isolation; set logos/captions; file preview.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
