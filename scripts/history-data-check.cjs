// Validate the shipped history against its provenance and original cached source rows.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),data=path.join(root,'data/price-history'),context={window:{}};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(data,'catalog.js'),'utf8'),context);
const catalog=context.window.CARD_HISTORY_CATALOG,epoch=d=>Date.parse(d)/86400000,days=new Set(catalog.dates.map(epoch));
assert.equal(catalog.edition,'en');assert.equal(catalog.currency,'USD');assert.equal(catalog.kind,'market-snapshot');
assert.equal(catalog.first,catalog.dates[0]);assert.equal(catalog.last,catalog.dates.at(-1));assert.equal(days.size,catalog.dates.length);
assert.equal(catalog.pendingArchives.length,0);assert(catalog.dates.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)));
assert.equal(catalog.dates.join(),catalog.dates.slice().sort().join());
let products=0,series=0,points=0;const lookups=new Map();
for(const id of catalog.buckets){vm.runInContext(fs.readFileSync(path.join(data,'tcgplayer',id+'.js'),'utf8'),context);const bucket=context.window.CARD_HISTORY_BUCKETS[id];
  for(const [pid,finishes] of Object.entries(bucket)){products++;assert.equal(Math.floor(Number(pid)/100),id);
    for(const [finish,observations] of Object.entries(finishes)){series++;assert(/^[a-z0-9]+$/.test(finish));let previous=-Infinity;
      for(const [day,cents] of observations){points++;assert(Number.isInteger(day)&&days.has(day));assert(day>previous,`Duplicate or unsorted date ${pid}/${finish}`);previous=day;assert(Number.isSafeInteger(cents)&&cents>0);}
      lookups.set(pid+'/'+finish,new Map(observations));
    }
  }
  delete context.window.CARD_HISTORY_BUCKETS[id];
}
assert.equal(products,catalog.products);assert.equal(series,catalog.series);assert.equal(points,catalog.points);
let sourceRows=0;
for(const date of [catalog.first,catalog.dates[Math.floor(catalog.dates.length/2)],catalog.last]){const file=path.join(root,'.history-cache','pokemon-prices-'+date+'.json');if(!fs.existsSync(file))continue;
  for(const [pid,finish,cents] of JSON.parse(fs.readFileSync(file,'utf8'))){assert.equal(lookups.get(pid+'/'+finish)?.get(epoch(date)),cents,'Compiled value must equal original dated source row');sourceRows++;}
}
vm.runInContext(fs.readFileSync(path.join(data,'auction-records.js'),'utf8'),context);const lots=new Set();let sales=0;
for(const record of context.window.CARD_AUCTION_HISTORY.records){assert(record.cardId&&record.printing&&record.edition);assert.equal(record.currency,'USD');assert(/^https:\/\//.test(record.sourceUrl));
  assert(['psa10','psa9','psa8','tag10','cgcPristine10','bgsBlack10'].includes(record.grade));
  for(const sale of record.sales){const key=record.source+':'+sale.lot;assert(!lots.has(key),'Duplicate auction lot');lots.add(key);sales++;assert(Number.isFinite(sale.amount)&&sale.amount>0);assert(/^\d{4}-\d{2}-\d{2}$/.test(sale.date)&&Number.isFinite(epoch(sale.date)));}
}
console.log(JSON.stringify({result:'PASS',products,series,points,snapshots:catalog.dates.length,originalSourceRowsChecked:sourceRows,curatedSales:sales}));
