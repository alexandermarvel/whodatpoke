// Original documentary artifacts, never generated stand-ins for a historical box.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'assets/promo-archives');
const entries=[
 {id:'create-a-card',image:'assets/promo-archives/create-a-card.webp',original:'https://cdn6966.templcdn.com/wp-content/uploads/2021/03/create-a-pokemon.jpg',source:'https://pokumon.com/wizards-illustration-contests/',caption:'Original activity form'},
 {id:'pcny-invitation',image:'assets/promo-archives/pcny-invitation.webp',original:'https://images.ctfassets.net/t8bripszr2o9/newsimg-dd2fc19922bf3feba07b819c30a37eb4/adb766427694bc5e7c03f08a8366e301/1_TB20201023161929065.jpg',source:'https://www.cgcgrading.com/news/articles/counterfeit-pokemon-cards-1LMKI5Tgeoq66IZt337xLW/',caption:'Original store invitation'}
];
(async()=>{fs.mkdirSync(dir,{recursive:true});for(const entry of entries){const dest=path.join(root,entry.image);if(fs.existsSync(dest))continue;const r=await fetch(entry.original);if(!r.ok)throw Error(entry.id+' HTTP '+r.status);const b=Buffer.from(await r.arrayBuffer());await sharp(b).resize({width:900,height:900,fit:'inside',withoutEnlargement:true}).webp({quality:92}).toFile(dest);console.log(entry.id+' imported');}fs.writeFileSync(path.join(dir,'sources.json'),JSON.stringify(entries,null,2));})().catch(e=>{console.error(e);process.exitCode=1});
