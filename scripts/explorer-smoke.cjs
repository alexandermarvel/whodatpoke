// Run with NODE_PATH pointing at a Playwright installation; uses an isolated Edge session.
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server = http.createServer((req,res)=>{
  const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file = path.resolve(root, '.' + (name==='/' ? '/index.html' : name));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end();return;}res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(data);});
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({channel:'msedge',headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const base=`http://127.0.0.1:${server.address().port}`;
  try {
    await page.goto(base);
    await page.locator('.card-tile').first().waitFor({timeout:45000});
    await page.locator('.set-item').first().waitFor({timeout:45000});
    await page.waitForFunction(()=>document.querySelector('#dataStatus').textContent.includes('card details available'),{timeout:90000});
    assert.equal(await page.locator('#totalCards').innerText(),'102');
    await page.locator('#cardSearch').fill('Charizard');
    assert.equal(await page.locator('.card-tile').count(),1);
    await page.locator('.card-open').click();
    await page.locator('#detailName').filter({hasText:'Charizard'}).waitFor();
    assert.equal(await page.locator('#cardDialog .price-cell').count(),8);
    const artwork=page.locator('#cardDialog .card-art-zoom');
    await artwork.hover();await page.mouse.wheel(0,-250);
    await page.waitForFunction(()=>Number(document.querySelector('#cardDialog .card-art-zoom').dataset.scale)>1);
    assert.equal(await page.locator('dialog[open]').count(),1,'Wheel zoom should not open another overlay');
    await page.locator('#cardDialog [data-inline-zoom="reset"]').click();
    assert.equal(await artwork.getAttribute('data-scale'),'1.00');
    assert((await page.locator('#cardDialog .card-story').innerText()).includes('Base Set booster packs'));
    assert((await page.locator('#cardDialog .factoid-copy').innerText()).includes('Celebrations'));
    const contextChecks=await page.evaluate(()=>{
      const machamp=window.CARD_CONTEXT.context({id:'base1-8',set:{id:'base1',name:'Base Set'}});
      const sparks=window.CARD_CONTEXT.context({id:'sv08-238',set:{id:'sv08',name:'Surging Sparks'},rarity:'Special illustration rare'});
      const ordinary=window.CARD_CONTEXT.context({id:'example-1',set:{id:'example',name:'Example set'},rarity:'Common'});
      return {starter:machamp.origin.text,denominator:sparks.rate.denominator,percent:sparks.rate.percent,tier:sparks.rate.tier,unknown:ordinary.rate,fact:ordinary.fact};
    });
    assert(contextChecks.starter.includes('Starter Set'));assert.equal(contextChecks.denominator,87);assert.equal(contextChecks.percent,1.15);assert.equal(contextChecks.unknown,null);assert.equal(contextChecks.fact,null);
    for(const [width,height] of [[390,844],[1440,1000],[3440,1440]]){
      await page.setViewportSize({width,height});
      await page.screenshot({path:path.join(root,`preview-popup-${width}.png`)});
      assert(await page.locator('#cardDialog').evaluate(el=>el.scrollWidth<=el.clientWidth),'Popup should not overflow horizontally');
      if(width>1000)assert((await page.locator('#cardDialog').boundingBox()).width<1500,'Popup should remain compact on ultrawide');
    }
    await page.setViewportSize({width:1440,height:1000});
    await page.locator('#cardDialog [data-metric="market"]').hover();
    assert((await page.locator('#cardDialog [data-metric="market"]').evaluate(el=>getComputedStyle(el).boxShadow))!=='none');
    await page.screenshot({path:path.join(root,'preview-detail.png'),fullPage:false});
    await page.locator('#variantSelect').selectOption('1');
    await page.locator('#cardDialog [data-toggle="owned"]').click();
    assert.equal(await page.locator('#collectionCount').innerText(),'1');
    await page.locator('#closeDialog').click();
    await page.locator('.card-open').click();
    await page.locator('#variantSelect').selectOption('1');
    await page.locator('#cardDialog [data-metric="psa10"]').click();
    await page.waitForURL(/card\.html\?id=base1-4/);
    await page.locator('#detailName').filter({hasText:'Charizard'}).waitFor();
    assert.equal(await page.locator('.price-cell').count(),12);
    assert((await page.locator('#metricExplanation').innerText()).includes('PSA Price Guide estimate'));
    assert((await page.locator('[data-metric="psa10"]').innerText()).includes('$181,900.00'));
    assert.equal(await page.locator('#variantSelect').inputValue(),'1');
    await page.reload();
    await page.locator('#detailName').filter({hasText:'Charizard'}).waitFor();
    await page.locator('#variantSelect').selectOption('0');
    assert(await page.locator('.listing-grid a').count()>0);
    for(const [width,height] of [[390,844],[1440,1000],[3440,1440]]){
      await page.setViewportSize({width,height});
      await page.screenshot({path:path.join(root,`preview-card-record-${width}.png`)});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Card record overflow at ${width}`);
    }
    await page.goto(base+'/card.html?id=invalid%3Cscript');
    await page.locator('.empty').filter({hasText:'Choose a card'}).waitFor();
    await page.goto(base);
    await page.locator('.card-tile').first().waitFor();
    const downloadPromise=page.waitForEvent('download');await page.locator('#exportCollection').click();
    const download=await downloadPromise;assert(download.suggestedFilename().endsWith('.json'));
    await page.locator('#backupFile').setInputFiles({name:'collection.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'whodatpoke-collection',version:1,owned:['base1-4'],wanted:['base1-2']}))});
    await page.locator('#explorerToast').filter({hasText:'Backup merged'}).waitFor();
    await page.reload();
    await page.locator('.card-tile').first().waitFor();
    assert.equal(await page.locator('#collectionCount').innerText(),'1');
    await page.locator('[data-view="missing"]').click();
    await page.waitForFunction(()=>document.querySelector('#resultCount').textContent==='101 cards');
    await page.locator('[data-view="all"]').click();
    for(const [width,height] of [[320,760],[390,844],[768,1024],[1920,1080],[2560,1080],[3440,1440],[5120,1440]]){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:path.join(root,`preview-${width}.png`),fullPage:false});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow at ${width}`);
    }
    await page.setViewportSize({width:1440,height:1000});
    await page.locator('#setSearch').fill('Jungle');
    await page.locator('[data-set="base2"]').click();
    await page.waitForFunction(()=>document.querySelector('#setTitle').textContent==='Jungle');
    await page.locator('#cardSearch').fill('zzzzzzzzzz');
    await page.locator('.empty').filter({hasText:'No cards here yet'}).waitFor();
    await page.goto(base+'/sets.html');
    assert.equal(await page.locator('.directory-tile').count(),221);
    assert.equal(await page.locator('.era-section').count(),21);
    assert.equal(await page.locator('.tile-art img[src*="raw.githubusercontent.com"]').count(),0);
    assert(await page.locator('.tile-art.set-logo').count()>150);
    await page.evaluate(()=>document.querySelectorAll('.tile-art img').forEach(img=>img.loading='eager'));
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('.tile-art img')).every(img=>img.complete));
    const failedArt=await page.locator('.tile-art img').evaluateAll(images=>images.filter(img=>!img.naturalWidth).map(img=>img.dataset.artSet));
    assert.deepEqual(failedArt,[],'Every set tile should resolve to official graphics or its own featured card');
    for(const [width,height] of [[320,760],[390,844],[1440,1000],[2560,1080],[5120,1440]]){
      await page.setViewportSize({width,height});
      await page.screenshot({path:path.join(root,`preview-sets-${width}.png`)});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Directory overflow at ${width}`);
    }
    await page.setViewportSize({width:1440,height:1000});
    await page.locator('#directoryEra').selectOption('neo');
    assert.equal(await page.locator('.directory-tile').count(),5);
    const neoColors=await page.locator('.directory-tile').evaluateAll(tiles=>tiles.map(t=>t.style.getPropertyValue('--era-accent')));
    assert.equal(new Set(neoColors).size,5,'Neo sets should each have a distinct era shade');
    // A broken logo must switch to an actual card from the same set.
    const art=page.locator('.directory-tile .tile-art img').first();
    const fallback=await art.getAttribute('data-fallback');
    assert(fallback);await art.dispatchEvent('error');
    assert.equal(await art.getAttribute('src'),fallback);
    assert((await art.getAttribute('data-art-set'))===fallback.match(/\/([^/]+)\/[^/]+\/high/)[1]);
    await page.locator('.era-heading img').first().evaluate(img=>img.decode());
    await page.screenshot({path:path.join(root,'preview-sets-neo.png')});
    await page.locator('#directorySearch').fill('genesis');
    assert.equal(await page.locator('.directory-tile').count(),1);
    await page.locator('.directory-tile').click();
    await page.waitForFunction(()=>document.querySelector('#setTitle').textContent==='Neo Genesis');
    await page.goto(base+'/game.html');
    await page.locator('#setupScreen.active').waitFor();
    assert.equal(await page.locator('.product-nav a').count(),3);
    assert.deepEqual(errors,[]);
    console.log('PASS: compact attached popup; hover-wheel zoom without another dialog; reset; sourced origins and facts; purple price hover; card-page navigation; printings; collection and backup; all sets; mobile and ultrawide layouts.');
  } finally {await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
