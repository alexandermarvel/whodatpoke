'use strict';
const fs = require('node:fs/promises');
const base = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
const files = ['pokemon','pokemon_species','pokemon_stats','pokemon_types','pokemon_abilities',
  'abilities','pokemon_species_names','pokemon_egg_groups','egg_groups','growth_rates',
  'pokemon_colors','pokemon_habitats','pokemon_shapes','types','type_efficacy',
  'pokemon_evolution','evolution_triggers','items','moves','locations'];
function csv(text) {
  const rows = text.trimEnd().match(/(?:[^"\r\n]|"(?:[^"]|"")*")+/g).map(line =>
    (line+',').match(/(?:"(?:[^"]|"")*"|[^,]*),/g).map(cell => {
      const value = cell.slice(0,-1);
      return value.startsWith('"') ? value.slice(1,-1).replaceAll('""','"') : value;
    }));
  const headers=rows.shift();
  return rows.map(row=>Object.fromEntries(headers.map((name,i)=>[name,row[i]||''])));
}
async function readCsv(name) {
  const response=await fetch(base+name+'.csv',{signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error(name+': '+response.status);
  return csv(await response.text());
}
function group(rows,key) {
  const map=new Map();
  for(const row of rows) {
    if(!map.has(row[key]))map.set(row[key],[]);
    map.get(row[key]).push(row);
  }
  return map;
}
(async()=>{
  const data=Object.fromEntries(await Promise.all(files.map(async file=>[file,await readCsv(file)])));
  global.window={};require('../data/by-pokemon/pokedex.js');
  const expected=new Set(window.POKEMON_CARD_DEX.species.map(p=>String(p.id)));
  const namesBySpecies=group(data.pokemon_species_names,'pokemon_species_id');
  const formsBySpecies=group(data.pokemon,'species_id');
  const typesByForm=group(data.pokemon_types,'pokemon_id');
  const statsByForm=group(data.pokemon_stats,'pokemon_id');
  const abilitiesByForm=group(data.pokemon_abilities,'pokemon_id');
  const eggsBySpecies=group(data.pokemon_egg_groups,'species_id');
  const evolutions=group(data.pokemon_evolution,'evolved_species_id');
  const names=key=>Object.fromEntries(data[key].map(row=>[row.id,row.identifier]));
  const abilities=names('abilities'),growth=names('growth_rates'),colors=names('pokemon_colors');
  const shapes=names('pokemon_shapes'),habitats=names('pokemon_habitats'),eggNames=names('egg_groups');
  const triggers=names('evolution_triggers'),items=names('items'),moves=names('moves'),locations=names('locations'),types=names('types');
  const evolutionRules=id=>(evolutions.get(id)||[]).filter(row=>row.is_default==='1').map(row=>({
    trigger:triggers[row.evolution_trigger_id], level:+row.minimum_level||undefined,
    item:items[row.trigger_item_id], held:items[row.held_item_id], time:row.time_of_day||undefined,
    move:moves[row.known_move_id], moveType:types[row.known_move_type_id],
    usedMove:moves[row.used_move_id], uses:+row.minimum_move_count||undefined,
    location:locations[row.location_id], friendship:+row.minimum_happiness||undefined,
    beauty:+row.minimum_beauty||undefined, affection:+row.minimum_affection||undefined,
    party:+row.party_species_id||undefined, partyType:types[row.party_type_id], trade:+row.trade_species_id||undefined,
    gender:row.gender_id==='1'?'female':row.gender_id==='2'?'male':undefined,
    stats:row.relative_physical_stats||undefined, rain:row.needs_overworld_rain==='1'||undefined,
    upsideDown:row.turn_upside_down==='1'||undefined, multiplayer:row.needs_multiplayer==='1'||undefined,
    steps:+row.minimum_steps||undefined, damage:+row.minimum_damage_taken||undefined,
    special: row.near_special_rock==='1'||Boolean(row.condition_expression||row.nature_bitmask||
      row.required_pokemon_form_id||row.evolved_pokemon_form_id||row.region_id||row.percentage_chance)||undefined
  }));
  const species={};
  for(const row of data.pokemon_species) {
    if(!expected.has(row.id))continue;
    const forms=(formsBySpecies.get(row.id)||[]).map(form=>{
      const stats=(statsByForm.get(form.id)||[]).slice().sort((a,b)=>a.stat_id-b.stat_id);
      return {id:+form.id,name:form.identifier,base:form.is_default==='1',height:+form.height,weight:+form.weight,
        types:(typesByForm.get(form.id)||[]).slice().sort((a,b)=>a.slot-b.slot).map(t=>+t.type_id),
        stats:stats.map(s=>+s.base_stat),evs:stats.map(s=>+s.effort),
        abilities:(abilitiesByForm.get(form.id)||[]).map(a=>[abilities[a.ability_id],a.is_hidden==='1']),
        xp:form.base_experience?+form.base_experience:null};
    }).filter(form=>form.stats.length===6).sort((a,b)=>Number(b.base)-Number(a.base));
    if(!forms.some(form=>form.base))throw Error('Missing default form for '+row.id);
    const genus=Object.fromEntries((namesBySpecies.get(row.id)||[]).filter(n=>n.genus).map(n=>[n.local_language_id,n.genus]));
    species[row.id]={genus,parent:+row.evolves_from_species_id||null,catchRate:+row.capture_rate,
      friendship:row.base_happiness?+row.base_happiness:null,gender:+row.gender_rate,hatch:+row.hatch_counter||null,
      growth:growth[row.growth_rate_id],color:colors[row.color_id],shape:shapes[row.shape_id],habitat:habitats[row.habitat_id],
      baby:row.is_baby==='1',eggs:(eggsBySpecies.get(row.id)||[]).map(e=>eggNames[e.egg_group_id]),
      evolution:evolutionRules(row.id),forms};
  }
  if(Object.keys(species).length!==expected.size)throw Error('Incomplete species coverage');
  const typeChart=Object.fromEntries(data.type_efficacy.filter(r=>+r.damage_factor!==100).map(r=>[
    r.damage_type_id+':'+r.target_type_id,+r.damage_factor
  ]));
  const json=Object.entries(species).map(([id,value])=>'  '+JSON.stringify(id)+': '+JSON.stringify(value)).join(',\n');
  await fs.writeFile('data/by-pokemon/species-profiles.js',"'use strict';\n// Generated from the PokéAPI source tables by scripts/build-dex-profiles.cjs.\nwindow.DEX_PROFILES = {\n"+json+"\n};\nwindow.DEX_TYPE_CHART = "+JSON.stringify(typeChart)+";\n");
  console.log('Compiled '+expected.size+' species and '+Object.values(species).reduce((n,p)=>n+p.forms.length,0)+' forms');
})().catch(error=>{console.error(error);process.exitCode=1});
