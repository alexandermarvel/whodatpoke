// Exact, idempotent source migration for the buildless HTML entry points and
// shared card-image markup. Keep static file previews working without fetch.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..');
for(const file of ['index.html','sets.html','card.html','collection.html','card-quiz.html']){
 const p=path.join(root,file);let s=fs.readFileSync(p,'utf8');if(!s.includes('src="card-artwork.js"')){const needle='<script src="collector-i18n.js" defer></script>';assert(s.includes(needle),file);s=s.replace(needle,needle+'<script src="card-artwork-data.js" defer></script><script src="card-artwork.js" defer></script>');fs.writeFileSync(p,s);}
}
const edits={
 'card-view.js':[['<img src="${esc(image(c))}" alt="${esc(c.name)} full card artwork">','<img src="${esc(image(c))}" ${imageAttributes(c)} alt="${esc(c.name)} full card artwork">']],
 'explorer.js':[['<img src="${esc(image(c))}" alt="${esc(c.name)}" loading="lazy"','<img src="${esc(image(c))}" ${window.CARD_VIEW.imageAttributes(c,L.edition,\'low\')} alt="${esc(c.name)}" loading="lazy"']],
 'collection.js':[['<img src="${V.esc(V.image(c,item.edition))}" alt="${V.esc(name)}" loading="lazy"','<img src="${V.esc(V.image(c,item.edition,\'low\'))}" ${V.imageAttributes(c,item.edition,\'low\')} alt="${V.esc(name)}" loading="lazy"']]
};
for(const [file,pairs] of Object.entries(edits)){const p=path.join(root,file);let s=fs.readFileSync(p,'utf8');for(const [before,after] of pairs){if(s.includes(after))continue;assert(s.includes(before),'Missing expected image markup: '+file);s=s.replace(before,after);}fs.writeFileSync(p,s);}
console.log('Wired artwork recovery into five entry points and shared card images.');
