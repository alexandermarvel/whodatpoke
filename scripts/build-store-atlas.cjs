// Small, cached OpenStreetMap/Photon extracts. No geocoder requests come from the public page.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const directory = path.join(root,'.artwork-research','card-globe','branches');
fs.mkdirSync(directory,{recursive:true});
global.window = {};
require(path.join(root,'data/store-atlas-data.js'));
const {cities,profiles} = window.STORE_ATLAS;
const endpoint = process.env.STORE_ATLAS_PHOTON || 'https://photon.komoot.io/api/';
const dataset = path.join(root,'data','store-atlas-osm.js');
const normalize = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const branchType = p => p.osm_key === 'shop' && !['mall','vacant'].includes(p.osm_value) ||
  p.osm_key === 'amenity' && p.osm_value === 'pharmacy';
const matched = (name,profile) => [profile.name,profile.query,...profile.aliases].some(value => {
  const brand = normalize(value);
  const nameKey = normalize(name);
  // Branch names often add a district, mall or store number.
  return brand && (nameKey === brand || (brand.length >= 6 && nameKey.startsWith(brand)));
});
const queries = [];
for (let phase = 0; phase <= Math.max(...cities.map(city => city.brands.length)); phase++) {
  for (const city of cities) {
    const brand = phase === 1 ? 'hobby' : city.brands[phase > 1 ? phase - 1 : phase];
    if (brand) queries.push({city,brand});
  }
}
const target = (city,brand) => path.join(directory,city.id+'-'+brand+'.json');
const wait = ms => new Promise(resolve => setTimeout(resolve,ms));

function build() {
  const result = {};
  const inspected = {};
  const previous = {window:{}};
  if (fs.existsSync(dataset)) vm.runInNewContext(fs.readFileSync(dataset,'utf8'),previous);
  const published = previous.window.STORE_ATLAS_OSM;
  for (const {city,brand} of queries) {
    const file = target(city,brand);
    if (!fs.existsSync(file)) {
      const day = published?.inspected[city.id]?.[brand];
      if (day) {
        (inspected[city.id] ||= {})[brand] = day;
        const branches = published.places[city.id]?.filter(place => place[0] === brand) || [];
        if (branches.length) (result[city.id] ||= []).push(...branches);
      }
      continue;
    }
    const {features,day} = JSON.parse(fs.readFileSync(file,'utf8'));
    (inspected[city.id] ||= {})[brand] = day;
    for (const row of features) {
      const p = row.properties || {};
      const [lon,lat] = row.geometry?.coordinates || [];
      if (p.countrycode !== city.country || ![lon,lat].every(Number.isFinite) || !p.name || !p.osm_id) continue;
      if (brand === 'hobby' ? p.osm_key !== 'shop' || p.osm_value !== 'trading_cards' : !matched(p.name,profiles[brand])) continue;
      if (!branchType(p) || /^(target optical|barnes & noble college|walmart auto care)|倉庫|配送センター|駐車場|駐輪場/i.test(p.name)) continue;
      const distance = Math.hypot(lat-city.lat,(lon-city.lon)*Math.cos(city.lat*Math.PI/180))*111.2;
      if (distance > city.radius) continue;
      const feature = p.osm_type === 'W' ? 'way' : p.osm_type === 'R' ? 'relation' : 'node';
      const url = 'https://www.openstreetmap.org/' + feature + '/' + p.osm_id;
      const street = [p.housenumber,p.street].filter(Boolean).join(' ');
      const district = p.city || p.district || p.locality;
      const address = [...new Set([street,district,p.postcode].filter(Boolean))].join(', ');
      const items = result[city.id] ||= [];
      if (items.some(place => place[5] === url || place[0] === brand &&
        Math.hypot(place[2]-lat,(place[3]-lon)*Math.cos(lat*Math.PI/180)) < .00046)) continue;
      items.push([brand,p.name,Number(lat.toFixed(6)),Number(lon.toFixed(6)),address,url]);
    }
  }
  if (!Object.keys(inspected).length) throw Error('No cached branches or published dataset to build from.');
  fs.writeFileSync(dataset,
    '// OpenStreetMap contributors via Photon. ODbL 1.0. See docs/store-atlas.md.\nwindow.STORE_ATLAS_OSM = '+JSON.stringify({inspected,places:result})+';\n');
  console.log(JSON.stringify({metros:Object.keys(result).length,branches:Object.values(result).flat().length,
    queries:Object.values(inspected).reduce((n,brands) => n + Object.keys(brands).length,0)}));
}

async function fetchBranches() {
  const batchSize = Number(process.argv.find(arg => arg.startsWith('--limit='))?.slice(8) || 220);
  let count=0;
  for (const {city,brand} of queries) {
    const file = target(city,brand);
    if (count >= batchSize) break;
    if (fs.existsSync(file)) continue;
    const dy = city.radius / 111.2;
    const dx = dy / Math.cos(city.lat * Math.PI / 180);
    const profile = profiles[brand];
    const q = new URLSearchParams({q:profile.query,lat:city.lat,lon:city.lon,limit:'18',
      bbox:[city.lon-dx,city.lat-dy,city.lon+dx,city.lat+dy].map(value => value.toFixed(4)).join(',')});
    if (brand === 'hobby') q.append('osm_tag','shop:trading_cards');
    try {
      const response = await fetch(endpoint+'?'+q,{headers:{'User-Agent':'WhoDatPokeStoreAtlas/1.0 (cached metro place research)'},
        signal:AbortSignal.timeout(12000)});
      if ([403,429].includes(response.status)) { console.warn('Stopped on provider response '+response.status); break; }
      if (!response.ok) throw Error('HTTP '+response.status);
      const {features} = await response.json();
      if (!Array.isArray(features)) throw Error('Invalid feature collection');
      fs.writeFileSync(file,JSON.stringify({day:new Date().toISOString().slice(0,10),features}));
      count++;
      if (count % 15 === 0) console.log(count+' new metro/retailer lookups cached');
    } catch (error) { console.warn(city.id,brand,error.message); }
    await wait(850);
  }
}

(async () => {
  if (process.argv.includes('--fetch')) await fetchBranches();
  build();
})().catch(error => { console.error(error); process.exitCode=1; });
