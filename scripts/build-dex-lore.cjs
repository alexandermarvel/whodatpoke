'use strict';
const fs=require('node:fs/promises');
const root='https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
async function load(file){
  const response=await fetch(root+file+'.csv',{signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw Error(file+': '+response.status);
  return response.text();
}
const simple=text=>text.trim().split(/\r?\n/).slice(1).map(line=>line.split(','));
const label=value=>value.split('-').map(word=>({xd:'XD',x:'X',y:'Y',tv:'TV',hms:'HMs',tms:'TMs',oras:'ORAS'})[word]||
  word.charAt(0).toUpperCase()+word.slice(1)).join(' ');
function append(map,key,value){(map[key]??=[]).push(value);}
async function main(){
  global.window={};require('../data/by-pokemon/pokedex.js');
  const dex=window.POKEMON_CARD_DEX.species;
  const [versions,groups,areas,locations,methods,slots,encounters,conditionRows,conditionNames,flavor,moves,learn]=await Promise.all(
    ['versions','version_groups','location_areas','locations','encounter_methods','encounter_slots','encounters',
    'encounter_condition_value_map','encounter_condition_values','pokemon_species_flavor_text','moves','pokemon_moves'].map(load)
  );
  const versionNames=Object.fromEntries(simple(versions).map(([id,,name])=>[id,label(name)]));
  const groupNames=Object.fromEntries(simple(groups).map(([id,name])=>[id,label(name)]));
  const areaNames=Object.fromEntries(simple(areas).map(([id,location,,area])=>[id,[location,area]]));
  const locationNames=Object.fromEntries(simple(locations).map(([id,,name])=>[id,label(name)]));
  const methodNames=Object.fromEntries(simple(methods).map(([id,name])=>[id,label(name)]));
  const conditionLabels=Object.fromEntries(simple(conditionNames).map(([id,,name])=>[id,label(name)]));
  const encounterMethods=Object.fromEntries(simple(slots).map(([id,,method])=>[id,method]));
  const conditions={};
  for(const [encounter,condition] of simple(conditionRows))append(conditions,encounter,condition);
  const data=Object.fromEntries(dex.map(({id})=>[id,{entries:[],locations:{},moves:{}}]));
  // Extract version IDs from the multiline CSV. Original game prose stays at the source.
  const flavorRows=flavor.slice(flavor.indexOf('\n')+1).matchAll(/(?:^|\n)(\d+),(\d+),(\d+),(?:"(?:[^"]|"")*"|[^\n]*)/g);
  for(const [,id,version,lang] of flavorRows){
    if(lang==='9'&&data[id]&&!data[id].entries.includes(+version))data[id].entries.push(+version);
  }
  const found=new Map();
  for(const [id,version,area,slot,pokemon,min,max] of simple(encounters)){
    if(!data[pokemon]||!areaNames[area]||!encounterMethods[slot])continue;
    const flags=(conditions[id]||[]).map(Number).sort((a,b)=>a-b);
    const key=[pokemon,version,area,encounterMethods[slot],...flags].join('/');
    const prior=found.get(key);
    if(prior){prior[2]=Math.min(prior[2],+min);prior[3]=Math.max(prior[3],+max);continue;}
    const row=[+area,+encounterMethods[slot],+min,+max,flags];
    found.set(key,row);append(data[pokemon].locations,version,row);
  }
  const moveInfo=Object.fromEntries(simple(moves).map(([id,name,,type,power,,accuracy])=>[id,[label(name),+type,+power||null,+accuracy||null]]));
  for(const line of learn.trim().split(/\r?\n/).slice(1)){
    const [pokemon,group,move,method,level]=line.split(',');
    if(method==='1'&&data[pokemon])append(data[pokemon].moves,group,[+move,+level]);
  }
  const entryCount=Object.values(data).filter(r=>r.entries.length).length;
  if(entryCount!==dex.length)throw Error('Missing English game-entry index for '+(dex.length-entryCount)+' species');
  await fs.mkdir('data/by-pokemon/lore',{recursive:true});
  const areaDisplay=Object.fromEntries(Object.entries(areaNames).map(([id,[location,part]])=>
    [id,[locationNames[location],part&&label(part)].filter(Boolean).join(' · ')]));
  const reference={versionNames,groupNames,areaDisplay,methodNames,conditionLabels,moveInfo};
  const shards=new Map();
  for(const [id,value] of Object.entries(data)){
    const key=Math.floor((id-1)/128);
    if(!shards.has(key))shards.set(key,{});
    shards.get(key)[id]=value;
  }
  await Promise.all([
    fs.writeFile('data/by-pokemon/lore/reference.js',"'use strict';\nwindow.DEX_LORE_REFERENCE="+JSON.stringify(reference)+";\n"),
    ...[...shards].map(([key,chunk])=>fs.writeFile('data/by-pokemon/lore/species-'+key+'.js',
      "'use strict';\nwindow.DEX_LORE||={};\nwindow.DEX_LORE["+key+"]="+JSON.stringify(chunk)+";\n"))
  ]);
  console.log(JSON.stringify({species:dex.length,englishEntries:entryCount,withEncounterRecords:Object.values(data).filter(r=>Object.keys(r.locations).length).length,
    withLevelUpMoves:Object.values(data).filter(r=>Object.keys(r.moves).length).length,shards:shards.size}));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
