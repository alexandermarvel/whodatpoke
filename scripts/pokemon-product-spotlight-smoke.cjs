const assert=require('node:assert/strict'),path=require('node:path'),{spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),port=4179;
const preview=spawn(process.execPath,[path.join(__dirname,'preview.cjs')],{
  env:{...process.env,PREVIEW_PORT:String(port)},stdio:['ignore','pipe','inherit'],windowsHide:true
});
const ready=new Promise((resolve,reject)=>{
  preview.stdout.on('data',data=>{if(String(data).includes(String(port)))resolve();});
  preview.once('error',reject);preview.once('exit',code=>reject(new Error('Preview exited: '+code)));
});
let browser;
(async()=>{
  await ready;
  browser=await chromium.launch({headless:true,channel:'msedge'});
  const page=await browser.newPage({viewport:{width:2520,height:1080}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const fixture=path.join(root,'social-preview.png');
  await page.route('https://api.tcgdex.net/**',route=>route.fulfill({status:404}));
  await page.route('https://assets.tcgdex.net/**',route=>route.fulfill({path:fixture,contentType:'image/png'}));
  await page.route('https://raw.githubusercontent.com/**',route=>route.fulfill({path:fixture,contentType:'image/png'}));
  const shelf=page.locator('#pokemonSpotlight'),items=shelf.locator('.pokemon-spotlight-item');
  await page.goto(pathToFileURL(path.join(root,'pokemon-cards.html')).href+'?lang=en&edition=en&pokemon=6');
  await shelf.waitFor();
  assert.equal(await items.count(),5);
  assert.match(await items.first().innerText(),/Mega Charizard X ex Ultra Premium Collection/);
  assert.equal(await items.nth(1).getAttribute('href'),'https://www.tcgplayer.com/product/560625');
  for(const image of await items.locator('img').all())await image.evaluate(i=>i.decode());
  const title=page.locator('#pokemonCardTitle');
  for(const size of [[1920,1080],[1920,1200],[2520,1080],[3840,1080],[840,1100],[390,844],[320,780]]){
    await page.setViewportSize({width:size[0],height:size[1]});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Page overflow: '+size);
    const [titleBox,shelfBox] = await Promise.all([title.boundingBox(),shelf.boundingBox()]);
    if(size[0]>920)assert(shelfBox.x>=titleBox.x+titleBox.width,'Shelf must sit right of name');
    else assert(shelfBox.y>titleBox.y+titleBox.height,'Shelf must sit below name on narrow pages');
    if(size[0]<=390)assert(await shelf.locator('#pokemonSpotlightTrack').evaluate(el=>el.scrollWidth>el.clientWidth),'Mobile shelf scrolls locally');
  }
  await page.setViewportSize({width:2520,height:1080});
  const charizard=items.first().locator('img');
  const before=await charizard.evaluate(el=>getComputedStyle(el).filter);
  await items.first().hover();
  assert.notEqual(await charizard.evaluate(el=>getComputedStyle(el).filter),before);
  if(process.env.SPOTLIGHT_PREVIEW)await page.locator('#pokemonProfile').screenshot({path:process.env.SPOTLIGHT_PREVIEW});
  await page.locator('#returnDex').click();
  await page.locator('.dex-tile[data-pokemon="11"]').click();
  await page.locator('[data-product-relation="pack"]').first().waitFor();
  assert.equal(await shelf.locator('[data-product-relation]:not([data-product-relation="pack"])').count(),0);
  assert.match(await shelf.innerText(),/Find this Pokémon in packs[\s\S]*Random pull/i);
  const base='http://127.0.0.1:'+port+'/';
  await page.goto(base+'pokemon-cards.html?lang=de&edition=en&pokemon=6');
  await shelf.waitFor();
  assert.match(await shelf.innerText(),/Empfohlene Produkte/i);
  assert.equal(await items.count(),5,'UI language and printed edition are independent');
  assert.deepEqual(errors,[]);
  console.log('PASS: local preview, actual product images, seven viewports, immediate glow, localized heading, and edition-safe booster fallback.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(async()=>{
  await browser?.close();preview.kill();
});
