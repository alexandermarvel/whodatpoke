'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const {cities,groups,profiles,directories} = window.STORE_ATLAS;
  const mapped = window.STORE_ATLAS_OSM?.places || {};
  const verified = window.STORE_ATLAS_VERIFIED || {};
  const normalize = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const escape = value => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const colors = {official:'#a9d8ff',hobby:'#c3aaff',retail:'#80e1c7',books:'#f2c482',pharmacy:'#8bcde7',discount:'#f6a5b6',toys:'#c3bbff'};
  const markers = $('atlasMarkers'), stage = $('atlasStage'), search = $('atlasSearch'), suggestions = $('atlasSuggestions');
  const locale = window.COLLECTOR_LOCALE.language;
  const countries = new Intl.DisplayNames([locale],{type:'region'});
  const enCountries = new Intl.DisplayNames(['en'],{type:'region'});
  const geo = ({lat,lon}) => window.STORE_SPHERE.vector(lat,lon);
  const citiesById = new Map(cities.map(city => [city.id,city]));
  const state = {metro:null,selected:null,options:[],index:-1,visible:[],pins:[],mode:''};
  const all = [];
  for (const city of cities) {
    city.vector = geo(city);
    city.terms = normalize([city.name,...city.aliases,city.region,countries.of(city.country),enCountries.of(city.country)].join(' '));
    city.stores = [];
    const known = (verified[city.id] || []).map(([brand,name,lat,lon,address,source]) => ({brand,name,lat,lon,address,source,confirmed:true}));
    const branches = (mapped[city.id] || []).map(([brand,name,lat,lon,address,source]) => ({brand,name,lat,lon,address,source}));
    for (const entry of [...known,...branches]) {
      const {brand,name,lat,lon,address} = entry;
      const profile = profiles[brand];
      if (!profile || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      if (city.stores.some(store => store.brand === brand && Math.hypot(store.lat-lat,store.lon-lon)<.0016)) continue;
      const location = {...entry,profile,city,id:`${city.id}:${city.stores.length}`,
        terms:normalize([name,address,profile.name,groups[profile.group],...profile.products].join(' ')),vector:geo(entry)};
      city.stores.push(location);
      all.push(location);
    }
  }

  const locationMap = new Map(all.map(store => [store.id,store]));
  const basemap = window.STORE_BASEMAP.create($('atlasMap'),()=>sphere.redraw());
  let view, mapView = {};
  const attrs = 'target="_blank" rel="noopener noreferrer"';
  const link = (url,label) => `<a href="${escape(url)}" ${attrs}>${escape(label)} ↗</a>`;
  const naver = query => 'https://map.naver.com/p/search/'+encodeURIComponent(query);
  const directions = store => store.city.country==='KR' ? naver(store.address || store.name) :
    'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(
      store.confirmed ? [store.name,store.address,store.city.name,countries.of(store.city.country)].join(', ') : store.lat+','+store.lon);
  const findNearby = (profile,city) => city.country==='KR' ? naver(profile.query+' '+city.aliases[0]) :
    'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(profile.name+' '+city.name+' '+countries.of(city.country));
  const storeMeta = store => store.confirmed ? 'Store documented' : store.brand === 'hobby' ? 'Mapped specialist · verify Pokémon stock' : 'Mapped branch · chain-level assortment';
  const button = (className,item,label) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = className;
    node.setAttribute('aria-label',label);
    node.dataset.pin = item.id;
    return node;
  };

  function selectionMarkup(store,compact = false) {
    const p = store.profile;
    return `<p class="atlas-store-kind">${escape(groups[p.group])} · ${escape(storeMeta(store))}</p>
      <${compact?'strong':'h3'}>${escape(store.name)}</${compact?'strong':'h3'}>
      ${store.address ? `<p class="atlas-address">${escape(store.address)}</p>` : ''}
      <div class="atlas-products">${p.products.map(product => `<span>${escape(product)}</span>`).join('')}</div>
      <p class="atlas-note">${escape(p.note)}</p>
      ${compact?'':`<div class="atlas-source-links">${link(directions(store),'Directions')}${link(store.source,store.confirmed?'Store source':'Map source')}${link(p.source,'Assortment source')}${p.extra?link(p.extra[1],p.extra[0]):''}</div>`}`;
  }

  function showHover(item,anchor) {
    const box = $('atlasTooltip');
    if (item.profile) box.innerHTML=selectionMarkup(item,true);
    else box.innerHTML=`<strong>${escape(item.name)}</strong><p class="atlas-note">${item.stores.length.toLocaleString()} mapped locations</p>`;
    const a=anchor.getBoundingClientRect(),s=stage.getBoundingClientRect();
    box.hidden=false;
    const x=a.left-s.left,y=a.top-s.top, w=box.offsetWidth,h=box.offsetHeight;
    box.style.left=Math.max(12,Math.min(stage.clientWidth-w-12,x+(x>stage.clientWidth*.7?-w-16:18)))+'px';
    box.style.top=Math.max(12,Math.min(stage.clientHeight-h-12,y-16))+'px';
  }

  function hideHover(){ $('atlasTooltip').hidden=true; }
  function makePins() {
    const storeScale = mapView.tileZoom>=8.5 ||
      (state.metro && sphere.camera.zoom>=sphere.cityZoom(state.metro.radius)*.9);
    const range = Math.hypot(view.width,view.height) * 6371 / view.radius;
    const {lat,lon}=sphere.camera;
    const nearby = storeScale ? cities.filter(city=>{
      const dx=((city.lon-lon+540)%360-180)*Math.cos(lat*Math.PI/180);
      return 111.2*Math.hypot(city.lat-lat,dx) < range+city.radius;
    }) : [];
    const mode = storeScale ? 'stores:'+nearby.map(city=>city.id).join('/') : 'cities';
    if (state.mode===mode) return;
    state.mode=mode;
    markers.replaceChildren();
    const items=storeScale ? nearby.flatMap(city=>city===state.metro ? state.visible : orderStores(city,city.stores)) : cities;
    state.pins = items.map(item => {
      const node=button(storeScale?'atlas-pin atlas-store-pin':'atlas-pin atlas-city-pin',item,item.name);
      if (storeScale) node.style.setProperty('--pin',colors[item.profile.group]);
      node.innerHTML=`<span></span><b>${escape(item.name)}${storeScale?'':`<small>${item.stores.length}</small>`}</b>`;
      node.onpointerenter=event=>{ if(event.pointerType==='mouse') showHover(item,node); };
      node.onpointerleave=hideHover;
      node.onfocus=()=>showHover(item,node);
      node.onblur=hideHover;
      node.onclick=()=>storeScale ? (state.metro===item.city ? pickStore(item) : openMetro(item.city,item)) : openMetro(item);
      markers.append(node);
      return {item,node};
    });
  }

  function placePins() {
    if (!view) return 0;
    makePins();
    const occupied = [];
    const labels = [];
    const selected = state.selected;
    const pins = selected ? state.pins.toSorted((a,b) => Number(b.item===selected)-Number(a.item===selected)) : state.pins;
    for (const {item,node} of pins) {
      const point=mapView.active ? basemap.project(item) : sphere.project(item);
      const hide=!point || occupied.some(other => Math.abs(other.x-point.x)<26 && Math.abs(other.y-point.y)<26);
      node.hidden=hide;
      if (hide) continue;
      occupied.push(point);
      node.style.transform=`translate(${point.x.toFixed(2)}px,${point.y.toFixed(2)}px)`;
      node.classList.toggle('selected',item===selected);
      const showName=(!item.profile || item===selected || (mapView.tileZoom>=12 && labels.length<10)) &&
        !labels.some(({x,y})=>Math.abs(x-point.x)<145 && Math.abs(y-point.y)<26);
      node.classList.toggle('label-left',point.x>view.width-Math.min(.4*view.width,230)-25);
      node.classList.toggle('omit-label',!showName);
      if (showName) labels.push(point);
    }
    return occupied.length;
  }

  const sphere=window.STORE_SPHERE.create($('atlasCanvas'),stage,frame=>{
    view=frame;
    mapView=basemap.update(frame,sphere.camera);
    $('atlasNightCredit').hidden=mapView.active;
    $('atlasMapCredit').hidden=!mapView.active;
    stage.classList.toggle('street-view',mapView.active);
    const pins=placePins();
    const help=mapView.detail && mapView.state==='unavailable' ? 'Street map temporarily unavailable · Store pins still work' :
      mapView.detail && mapView.state==='loading' ? 'Loading street map…' :
      state.mode.startsWith('stores:') ? (pins ? 'Hover or tap a store pin' : 'No catalog pins in this view · Browse cities or zoom out') :
      mapView.detail ? 'Zoom in or select a city to find stores' : 'Drag to rotate · Scroll or pinch to zoom';
    const helpNode=$('atlasHelp');
    if (helpNode.textContent!==help) helpNode.textContent=help;
    helpNode.classList.toggle('map-status',mapView.detail && !mapView.active);
    return !mapView.active;
  });

  function orderStores(city, stores) {
    const dist=store=>Math.hypot(store.lat-city.lat,(store.lon-city.lon)*Math.cos(city.lat*Math.PI/180));
    const sorted=stores.toSorted((a,b)=>Number(!!b.confirmed)-Number(!!a.confirmed)||dist(a)-dist(b));
    const featured=[],remaining=[],groupsShown=new Set();
    for (const item of sorted) {
      const family=item.profile.group;
      if (groupsShown.has(family)) remaining.push(item);
      else {groupsShown.add(family);featured.push(item);}
    }
    return [...featured,...remaining];
  }

  function renderStores() {
    const city=state.metro;
    if (!city) return;
    const group=$('atlasCategory').value;
    state.visible = orderStores(city,city.stores.filter(store=>!group||store.profile.group===group));
    $('atlasCount').textContent=`${state.visible.length.toLocaleString()} ${state.visible.length===1?'location':'locations'} · ${countries.of(city.country)}`;
    $('atlasStores').innerHTML=state.visible.map(store=>
      `<button type="button" class="atlas-store-row${state.selected===store?' selected':''}" data-store="${escape(store.id)}" style="--pin:${colors[store.profile.group]}">
         <i aria-hidden="true"></i><span><strong>${escape(store.name)}</strong><small>${escape(store.address || groups[store.profile.group])}</small></span><span aria-hidden="true" class="atlas-row-go">›</span></button>`
    ).join('') || '<p class="atlas-note">No mapped branches in this category.</p>';
    const leads=city.brands.filter(brand=>!city.stores.some(store=>store.brand===brand)).map(brand=>profiles[brand]);
    const regional=directories[city.country] || [];
    $('atlasOther').hidden=!leads.length && !regional.length;
    $('atlasLeads').innerHTML=regional.map(([name,url])=>`<div>${link(url,name)}</div>`).join('') +
      leads.map(profile=>`<div>${link(findNearby(profile,city),profile.name+' nearby')}
      <p class="atlas-note">${escape(profile.note)} ${link(profile.source,'Source')}</p></div>`).join('');
    state.mode='';
    placePins();
  }

  function leaveSearch() {
    suggestions.hidden=true;
    search.setAttribute('aria-expanded','false');
    search.removeAttribute('aria-activedescendant');
    state.index=-1;
  }

  function openMetro(city, location) {
    state.metro=city;
    state.selected=null;
    leaveSearch();
    search.value=city.name;
    $('atlasPanel').hidden=false;
    showPanelBody(true);
    $('atlasMetroName').textContent=city.name;
    const cats=[...new Set(city.stores.map(store=>store.profile.group))];
    $('atlasCategory').replaceChildren(new Option('All stores',''),...cats.sort((a,b)=>groups[a].localeCompare(groups[b])).map(category=>new Option(groups[category],category)));
    $('atlasSelection').hidden=true;
    $('atlasPanelBody').scrollTop=0;
    renderStores();
    if (location) pickStore(location);
    else sphere.aim(city.lat,city.lon,sphere.cityZoom(city.radius),true);
  }

  function pickStore(store) {
    hideHover();
    state.selected=store;
    showPanelBody(true);
    const box=$('atlasSelection');
    box.hidden=false;
    box.innerHTML=selectionMarkup(store);
    $('atlasPanelBody').scrollTop=0;
    document.querySelectorAll('.atlas-store-row').forEach(node=>node.classList.toggle('selected',node.dataset.store===store.id));
    sphere.aim(store.lat,store.lon,Math.max(sphere.camera.zoom,sphere.cityZoom(store.city.radius)),true);
  }

  function world() {
    state.metro=null;
    state.selected=null;
    state.mode='';
    search.value='';
    $('atlasPanel').hidden=true;
    leaveSearch();
    hideHover();
    sphere.aim(35,-30,1);
  }

  function updateSuggestions(browse=false) {
    const q=browse?'':normalize(search.value);
    const words=q.split(' ').filter(Boolean);
    const isMatch=terms=>words.every(word=>terms.includes(word));
    const found=cities.filter(city=>!q||isMatch(city.terms));
    const cityHits=found.toSorted((a,b)=>Number(normalize(b.name).startsWith(q))-Number(normalize(a.name).startsWith(q)));
    const storeHits = q ? all.filter(store=>isMatch(store.terms+' '+store.city.terms))
      .toSorted((a,b)=>Number(b.city===state.metro)-Number(a.city===state.metro) ||
        Number(normalize(b.name).startsWith(q))-Number(normalize(a.name).startsWith(q))).slice(0,14) : [];
    state.options=[...cityHits.slice(0,q?9:cityHits.length),...storeHits];
    state.index=-1;
    search.removeAttribute('aria-activedescendant');
    suggestions.innerHTML=state.options.map((item,index)=>`<button id="atlasOption${index}" type="button" role="option" aria-selected="false" data-suggestion="${index}">
      <strong>${escape(item.name)}</strong><small>${escape(item.profile?item.city.name+' · '+groups[item.profile.group]:item.region+' · '+item.stores.length+' locations')}</small></button>`).join('') ||
      '<p>No matching cities or stores.</p>';
    suggestions.hidden=false;
    suggestions.scrollTop=0;
    search.setAttribute('aria-expanded','true');
    $('atlasSearchStatus').textContent=state.options.length+' search results';
  }

  function choose(item) {
    if (!item) return;
    search.blur();
    if (item.profile) openMetro(item.city,item);
    else openMetro(citiesById.get(item.id));
  }
  search.onfocus=()=>updateSuggestions(search.value===state.metro?.name);
  search.oninput=()=>updateSuggestions();
  $('atlasBrowse').onclick=()=>suggestions.hidden ? updateSuggestions(true) : leaveSearch();
  suggestions.onclick=event=>{
    const item=event.target.closest('[data-suggestion]');
    if (item) choose(state.options[Number(item.dataset.suggestion)]);
  };
  search.onkeydown=event=>{
    const {key}=event;
    if (key==='Escape') {leaveSearch();return;}
    if (key==='Enter'&&!suggestions.hidden) {event.preventDefault();choose(state.options[Math.max(0,state.index)]);return;}
    if (key!=='ArrowDown'&&key!=='ArrowUp') return;
    if (suggestions.hidden) updateSuggestions(true);
    if (!state.options.length) return;
    event.preventDefault();
    state.index=(state.index+(key==='ArrowDown'?1:state.index<0?0:-1)+state.options.length)%state.options.length;
    for (const node of suggestions.querySelectorAll('[data-suggestion]')) node.setAttribute('aria-selected',String(+node.dataset.suggestion===state.index));
    const target=$('atlasOption'+state.index);
    search.setAttribute('aria-activedescendant',target.id);
    target.scrollIntoView({block:'nearest'});
  };
  document.addEventListener('pointerdown',event=>{if(!event.target.closest('.atlas-search')) leaveSearch();});

  $('atlasCategory').onchange=()=>{
    state.selected=null;
    $('atlasSelection').hidden=true;
    renderStores();
  };
  $('atlasStores').onclick=event=>{const row=event.target.closest('[data-store]');if(row) pickStore(locationMap.get(row.dataset.store));};
  function showPanelBody(open) {
    $('atlasPanelBody').hidden=!open;
    const toggle=$('atlasPanelToggle');
    toggle.ariaExpanded=String(open);
    toggle.ariaLabel=open?'Collapse store list':'Expand store list';
    toggle.textContent=open?'−':'+';
  }
  $('atlasPanelToggle').onclick=()=>showPanelBody($('atlasPanelBody').hidden);
  $('atlasIn').onclick=()=>sphere.zoom(1.48);
  $('atlasOut').onclick=()=>sphere.zoom(1/1.48);
  $('atlasHome').onclick=world;
  stage.addEventListener('wheel',event=>{
    event.preventDefault();
    hideHover();
    const rect=stage.getBoundingClientRect();
    const city=citiesById.get(event.target.closest('.atlas-city-pin')?.dataset.pin);
    sphere.zoom(Math.exp(-Math.max(-160,Math.min(160,event.deltaY))*.0028),event.clientX-rect.left,event.clientY-rect.top,city);
  },{passive:false});
  const pointers=new Map();
  stage.onpointerdown=event=>{
    if (event.target.closest('button') || event.button!==0) return;
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
    hideHover();
  };
  const span=()=>{const [a,b]=[...pointers.values()]; return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0;};
  stage.onpointermove=event=>{
    const previous=pointers.get(event.pointerId);
    if (!previous) return;
    const before=span();
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
    if (before) {
      const rect=stage.getBoundingClientRect();
      const [a,b]=[...pointers.values()];
      sphere.zoom(span()/before,(a[0]+b[0])/2-rect.left,(a[1]+b[1])/2-rect.top);
    }
    else sphere.pan(event.clientX-previous[0],event.clientY-previous[1]);
  };
  stage.onlostpointercapture=event=>{
    pointers.delete(event.pointerId);
    if (!pointers.size) stage.classList.remove('dragging');
  };
  stage.onkeydown=event=>{
    if(event.target!==stage) return;
    const action={ArrowLeft:()=>sphere.pan(27,0),ArrowRight:()=>sphere.pan(-27,0),
      ArrowUp:()=>sphere.pan(0,27),ArrowDown:()=>sphere.pan(0,-27),'+':()=>sphere.zoom(1.48),
      '=':()=>sphere.zoom(1.48),'-':()=>sphere.zoom(1/1.48),Home:world}[event.key];
    if (action) {event.preventDefault();action();}
  };
  const start=citiesById.get(new URL(location.href).searchParams.get('city'));
  if (start) openMetro(start);
})();
