// Supplemental original card scan, only when the exact catalog image is absent.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),file=path.join(root,'.promo-research/card-svp-204.json'),card=JSON.parse(fs.readFileSync(file,'utf8'));
(async()=>{if(card.id!=='svp-204'||card.localId!=='204'||card.variants_detailed[0].pricing.tcgplayer.holofoil.productId!==637613)throw Error('Exact card/product identity mismatch');
const dir=path.join(root,'assets/promo-cards');fs.mkdirSync(dir,{recursive:true});const dest=path.join(dir,'svp-204.webp');if(!fs.existsSync(dest)){const r=await fetch('https://tcgplayer-cdn.tcgplayer.com/product/637613_in_1000x1000.jpg');if(!r.ok)throw Error('Original scan HTTP '+r.status);await sharp(Buffer.from(await r.arrayBuffer())).trim().webp({quality:95}).toFile(dest);}console.log('Verified identity: Cynthia’s Garchomp ex · SVP 204 · TCGplayer 637613');
})().catch(e=>{console.error(e.message);process.exitCode=1});
