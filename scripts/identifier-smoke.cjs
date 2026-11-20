const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,channel:'msedge'});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));const base='http://127.0.0.1:4173';
 await page.goto(base+'/sets.html?lang=en&edition=en');await page.locator('.directory-tile').first().waitFor();
 assert.equal(await page.locator('.directory-tile .printed-identifier').count(),221);
 const baseSet=page.locator('.directory-tile[href="index.html?set=base1"]');assert.equal(await baseSet.locator('.printed-identifier').getAttribute('data-identifier-kind'),'none');assert.equal(await baseSet.locator('[data-identifier-image]').count(),0);
 const jungle=page.locator('.directory-tile[href="index.html?set=base2"]');const src=await jungle.locator('[data-identifier-image]').getAttribute('src');assert.equal(src,'assets/set-symbols/base2.png');
 assert.equal(await page.locator('.directory-tile[href="index.html?set=sv08"] .printed-code').innerText(),'SSP');
 assert.equal(await page.locator('.directory-tile[href="index.html?set=sv01"] .printed-code').innerText(),'SVI');
 assert.equal(await page.locator('.directory-tile[href="index.html?set=sv03.5"] .printed-code').innerText(),'MEW');
 await page.locator('#directoryEra').selectOption('base');await page.locator('.directory-tile [data-identifier-image]').evaluateAll(imgs=>imgs.forEach(img=>img.loading='eager'));await page.waitForFunction(()=>Array.from(document.querySelectorAll('[data-identifier-image]')).every(img=>img.complete&&img.naturalWidth));await page.screenshot({path:'preview-set-identifiers.png'});
 await page.goto(base+'/index.html?lang=en&edition=en&set=base1');await page.locator('#setIdentifier [data-identifier-kind="none"]').waitFor();assert((await page.locator('#setIdentifierHelp').innerText()).includes('no expansion symbol'));
 await page.screenshot({path:'preview-base-identifier.png'});
 await page.goto(base+'/index.html?lang=en&edition=en&set=base2');await page.locator('#setIdentifier [data-identifier-image]').waitFor();await page.locator('#setIdentifier img').evaluate(img=>img.decode());
 assert.equal(await page.locator('#setIdentifier img').evaluate(img=>getComputedStyle(img).filter),'none');
 await page.screenshot({path:'preview-jungle-identifier.png'});
 for(const width of [320,390,768,1920,3440]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Header overflow at '+width);}
 await page.goto(base+'/index.html?lang=en&edition=en&set=sv08');await page.locator('#setIdentifier .printed-code').waitFor();assert.equal(await page.locator('#setIdentifier .printed-code').innerText(),'SSP');
 assert.deepEqual(errors,[]);console.log('PASS: 221 directory identifiers; Base Set correctly has no symbol; Jungle exact source image; modern SVI/MEW/SSP codes; prominent header; no image recoloring; five responsive widths.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
