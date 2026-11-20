'use strict';
(() => {
  const vendor = 'assets/store-globe/vendor/';
  const style = 'https://tiles.openfreemap.org/styles/dark';
  const switchZoom = 2.6;
  const mercatorLatitude = 85.051;
  const radians = Math.PI / 180;
  const angle = (lon) => ((lon+180)%360+360)%360-180;
  const clampLatitude = (lat) => Math.max(-mercatorLatitude,Math.min(mercatorLatitude,lat));

  function create(element,onChange) {
    let map, view, loadState = 'idle', hasTiles = false, lastCamera = '';
    function load() {
      loadState='loading';
      const sheet=document.createElement('link');
      sheet.rel='stylesheet';
      sheet.href=vendor+'maplibre-gl.css';
      document.head.append(sheet);
      const script=document.createElement('script');
      script.src=vendor+'maplibre-gl.js';
      script.onload=start;
      script.onerror=unavailable;
      document.head.append(script);
    }

    function unavailable() {
      loadState='unavailable';
      onChange();
    }

    function start() {
      try {
        const camera=options(view);
        map=new window.maplibregl.Map({
          container:element,style,...camera,interactive:false,attributionControl:false,
          renderWorldCopies:true,fadeDuration:100,maxZoom:18,localIdeographFontFamily:'sans-serif'
        });
      } catch {
        unavailable();
        return;
      }
      map.on('sourcedata',event=>{
        if (hasTiles || event.sourceId!=='openmaptiles' || !event.coord) return;
        hasTiles=true;
        loadState='ready';
        onChange();
      });
      map.on('style.load',()=>{
        for (const layer of map.getStyle().layers) {
          if (layer.type==='symbol' && ['transportation_name','water_name','place'].includes(layer['source-layer']) &&
            layer.layout?.['text-field']) {
            map.setPaintProperty(layer.id,'text-color','#8995a8');
            map.setPaintProperty(layer.id,'text-halo-color','#141924');
          }
        }
      });
      map.on('error',()=>{
        if (hasTiles || loadState==='unavailable') return;
        unavailable();
      });
    }

    function options({lat,lon,x,y,width,height,tileZoom}) {
      const dx=2*x-width,dy=2*y-height;
      return {center:[angle(lon),clampLatitude(lat)],zoom:tileZoom,
        padding:{left:Math.max(dx,0),right:Math.max(-dx,0),top:Math.max(dy,0),bottom:Math.max(-dy,0)}};
    }

    function update(frame,camera) {
      view={...frame,lat:camera.lat,lon:camera.lon,
        tileZoom:Math.max(0,Math.log2(frame.radius*2*Math.PI*Math.cos(clampLatitude(camera.lat)*radians)/512))};
      const detail=frame.zoom>=switchZoom;
      if (frame.zoom>=1.85 && loadState==='idle') load();
      if (map && detail) {
        const key=[view.lat,view.lon,view.tileZoom,view.x,view.y,view.width,view.height].join('/');
        if (key!==lastCamera) {
          map.resize();
          map.jumpTo(options(view));
          lastCamera=key;
        }
      }
      const active=detail && hasTiles;
      element.classList.toggle('active',active);
      return {active,detail,tileZoom:view.tileZoom,state:loadState};
    }

    function project(item) {
      const center=angle(view.lon);
      const {x,y}=map.project([center+angle(item.lon-center),item.lat]);
      return x>10 && x<view.width-10 && y>10 && y<view.height-10 ? {x,y} : null;
    }

    return {update,project};
  }

  window.STORE_BASEMAP={create,switchZoom};
})();
