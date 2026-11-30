// Download real product photos once; reuse existing reviewed transparent artwork.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),ctx={window:{}};for(const name of ['promo-origin-data.js','product-artwork.js'])vm.runInNewContext(fs.readFileSync(path.join(root,name),'utf8'),ctx);
const products=Object.values(ctx.window.PROMO_ORIGIN_DATA.products),photos=new Map(products.filter(p=>p.photoId).map(p=>[p.photoId,p]));
const regions=JSON.parse(fs.readFileSync(path.join(root,'assets/promo-products/photo-regions.json'),'utf8'));
(async()=>{const source=path.join(root,'assets/promo-products/source');fs.mkdirSync(source,{recursive:true});const map={},pending=[];
for(const [id,p] of photos){const existing=ctx.window.PRODUCT_CUTOUTS[id];if(!regions[id]&&existing?.image&&fs.existsSync(path.join(root,existing.image))){map[id]=existing;continue;}
const input=path.join(source,id+'.webp'),png=path.join(root,'assets/promo-products/masters',id+'.png'),image='assets/promo-products/'+id+'.webp';
if(fs.existsSync(path.join(root,image))&&(!process.argv.includes('--regenerate')||!fs.existsSync(png))){map[id]={image,glow:'#bba2f1'};continue;}
const standaloneCutout='assets/products/cutouts/'+id+'-cutout.webp';
if(fs.existsSync(path.join(root,standaloneCutout))&&!fs.existsSync(png)){map[id]={image:standaloneCutout,glow:'#bba2f1'};continue;}
if(!fs.existsSync(input)){if(!process.argv.includes('--download')){pending.push(id);continue;}const r=await fetch(p.photoSource);if(!r.ok)throw Error(`Product photo ${id}: HTTP ${r.status}`);fs.writeFileSync(input,Buffer.from(await r.arrayBuffer()));await new Promise(r=>setTimeout(r,200));}
if(fs.existsSync(png)){await sharp(png).trim().resize({width:720,height:600,fit:'inside',withoutEnlargement:true}).extend({top:8,bottom:8,left:8,right:8,background:'#00000000'}).webp({quality:90,alphaQuality:100}).toFile(path.join(root,image));map[id]={image,glow:'#bba2f1'};}else pending.push(id);
}
fs.writeFileSync(path.join(root,'promo-product-artwork.js'),'// Real identification photos; original pixels preserved in alpha-only cutouts.\nwindow.PROMO_PRODUCT_ARTWORK='+JSON.stringify(map,null,2)+';\n');
fs.writeFileSync(path.join(root,'.promo-research/pending-product-artwork.json'),JSON.stringify(pending));console.log(JSON.stringify({photos:photos.size,ready:Object.keys(map).length,pending}));
})().catch(e=>{console.error(e.message);process.exitCode=1});
