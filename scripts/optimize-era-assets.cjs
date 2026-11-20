// Mechanical delivery encoding only. Keep the original transparent PNG masters.
const sharp=require('sharp');
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../assets/eras');
(async()=>{let total=0;for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.png'))){
 const source=path.join(dir,name);const meta=await sharp(source).metadata();
 if(!meta.hasAlpha)throw Error(`${name} has no alpha channel`);
 const stats=await sharp(source).stats();if(stats.channels[stats.channels.length-1].min!==0)throw Error(`${name} has no fully transparent pixels`);
 const target=source.replace(/\.png$/,'.webp');await sharp(source).resize({width:900,withoutEnlargement:true}).webp({quality:85,alphaQuality:100}).toFile(target);total+=fs.statSync(target).size;
}console.log(`Transparent PNG masters validated; optimized WebP total: ${(total/1024).toFixed(0)} KB`);})().catch(e=>{console.error(e);process.exitCode=1;});
