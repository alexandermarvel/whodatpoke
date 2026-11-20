const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),ctx={window:{COLLECTOR_LOCALE:{edition:'en'}},document:{addEventListener(){}},URL};vm.createContext(ctx);
for(const file of ['promo-origin-data.js','promo-product-artwork.js','promo-origins.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const data=ctx.window.PROMO_ORIGIN_DATA,api=ctx.window.PROMO_ORIGINS,printings=require('./fixtures/legacy-promo-printings.json').records,sets=require('./fixtures/legacy-promo-records.json').records;
const escape=s=>String(s).replaceAll('|','/').replaceAll('\n',' '),url=s=>s.replaceAll('(','%28').replaceAll(')','%29');
const lines=['# Historical promo origin coverage','','Reviewed 17 November 2026. This ledger covers 275 numbered catalog entries in the older series. It distinguishes documented routes from selected-printing gaps; a row does not certify every stamp, error, finish, region or card language. Four catalog exceptions have no acquisition route. The rest of the project contains 364 modern physical and 100 Pocket promo records; the [Sword & Shield ledger](swsh-promo-origin-coverage.md) covers its complete 307 numbered entries.','','Product photos appear only where an original matching image is sourced. Two other images are historical paperwork, labeled as documents. An identified historical product without a date is not assigned an inferred launch day.','','| Series | Reviewed | With origin records | Catalog exceptions |','| --- | ---: | ---: | ---: |'];
const headings={basep:'Wizards Black Star Promos',np:'Nintendo / EX Black Star Promos',hgssp:'HeartGold & SoulSilver Black Star Promos',dpp:'Diamond & Pearl Black Star Promos',bwp:'Black & White Black Star Promos'};
for(const [set,title] of Object.entries(headings)){const list=sets['en/sets/'+set].cards;lines.push(`| ${title} | ${list.length} | ${list.filter(c=>!data.cards[c.id].status).length} | ${list.filter(c=>data.cards[c.id].status).length} |`);}
for(const [set,title] of Object.entries(headings)){
 lines.push('',`## ${title}`,'','| Card | Documented acquisition routes and sources | Printing / evidence notes |','| --- | --- | --- |');
 for(const {id} of sets['en/sets/'+set].cards){const record=data.cards[id],card=api.prepare(structuredClone(printings[id]));
  const gaps=card.variants_detailed.map((v,i)=>({v,i,info:api.lookup(card,i)})).filter(x=>!x.info.known);
  const routes=record.routes.map(r=>`[${escape(data.products[r.product].name)}](${url(data.products[r.product].source)})`).join('<br>');
  const notes=record.status?record.reason:record.variantReason||gaps.length?'Selected printing gaps: '+gaps.map(x=>[x.v.type,x.v.foil,x.v.subtype,...(x.v.stamp||[])].filter(Boolean).join(' / ')).join('; '):'All printings in the captured catalog have a matched route.';
  lines.push(`| ${escape(record.name)} · ${id} | ${routes||'No issued English acquisition route assigned.'} | ${escape(record.variantReason||notes)} |`);
 }
}
lines.push('','## Limits and update workflow','','See [research methodology](promo-origins.md) for primary-versus-secondary evidence, source disagreements, dates, image provenance, and foil/edition isolation. The upstream 2010 label on Nintendo promo 036 is intentionally not matched to the documented 2006 event. Unknown tail-stamped, error and signature variants do not inherit a regular League or retail route.','','Rebuild reviewed source data with `node scripts/build-promo-origins.cjs`, validate with `node scripts/promo-data-check.cjs` and `node scripts/legacy-promo-check.cjs`, then regenerate this ledger with `node scripts/build-promo-origin-coverage.cjs`. Source identity rebuilding uses the ignored research cache; the printing checks and ledger use committed independent catalog snapshots.','');
fs.writeFileSync(path.join(root,'docs/promo-origin-coverage.md'),lines.join('\n'));
console.log('Wrote historical coverage ledger: 275 numbered entries.');
