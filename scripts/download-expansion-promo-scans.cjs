// Copy exact English promo printings from verified product and card references.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const out = path.resolve(__dirname,'../assets/product-promos');
const tcg = id => `https://tcgplayer-cdn.tcgplayer.com/product/${id}_in_1000x1000.jpg`;
const scans = {
  'stamped-reshiram':tcg(623594),
  'stamped-bulbasaur':tcg(654703),
  'legendary-charizard':tcg(210841),
  'expedition-alakazam':tcg(180715),
  'aquapolis-espeon':tcg(210849),
  'skyridge-charizard':tcg(210851),
  'roaring-regirock':tcg(100507),
  'delta-kyogre':'https://limitlesstcg.nyc3.cdn.digitaloceanspaces.com/tpci/MEP/MEP_117_R_EN.png'
};
(async () => {
  await fs.mkdir(out,{recursive:true});
  await Promise.all(Object.entries(scans).map(async ([name,url]) => {
    const response = await fetch(url,{signal:AbortSignal.timeout(25000)});
    if (!response.ok) throw Error(`${name}: HTTP ${response.status}`);
    const photo = sharp(Buffer.from(await response.arrayBuffer()));
    const {width,height} = await photo.metadata();
    if (width < 200 || height < 250) throw Error(`${name}: product scan unavailable`);
    await photo.trim({threshold:15}).resize({width:300,height:420,fit:'inside'}).webp({quality:93}).toFile(path.join(out,name+'.webp'));
    console.log(name);
  }));
})().catch(error => { console.error(error); process.exitCode = 1; });
