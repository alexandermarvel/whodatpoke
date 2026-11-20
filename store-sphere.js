'use strict';
(() => {
  const radians = Math.PI / 180;
  const clamp = (value,low,high) => Math.min(high,Math.max(low,value));
  const vector = (lat,lon) => {
    const phi = lat * radians, lambda = lon * radians;
    const c = Math.cos(phi);
    return [c*Math.sin(lambda),Math.sin(phi),c*Math.cos(lambda)];
  };
  const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const vertex = `attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}`;
  const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 center; uniform float radius; uniform vec3 right,up,front;
    uniform sampler2D atlas; uniform float ready, closeUp;
    void main(){
      vec2 g=(gl_FragCoord.xy-center)/radius;
      float rr=dot(g,g);
      if(rr>1.){
        float glow=exp(-(sqrt(rr)-1.)*32.)*.48*(1.-closeUp);
        gl_FragColor=vec4(.12,.39,.62,glow);return;
      }
      float edge=sqrt(max(0.,1.-rr));
      vec3 n=right*g.x+up*g.y+front*edge;
      vec2 uv=vec2(atan(n.x,n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.1415927);
      vec3 photo=texture2D(atlas,uv).rgb*ready;
      float day=clamp(edge*.88+.12,0.,1.);
      vec3 color=vec3(.014,.026,.047)+photo*vec3(.83,.94,1.17)*day;
      vec3 local=vec3(.018,.029,.053)+pow(min(photo,1.),vec3(1.8))*vec3(.095,.13,.20);
      color=mix(color,local,smoothstep(.38,.83,closeUp));
      gl_FragColor=vec4(color+pow(1.-edge,4.)*vec3(.047,.145,.245)*(1.-closeUp),1.);
    }`;

  function renderer(canvas, image) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
    if (!gl) return fallback(canvas,image);
    function shader(type,source) {
      const s=gl.createShader(type);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    }
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const location=gl.getAttribLocation(program,'a');
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
    const uniforms=Object.fromEntries(['center','radius','right','up','front','ready','closeUp'].map(key=>[key,gl.getUniformLocation(program,key)]));
    let hasImage=false;
    return (frame, basis) => {
      const scale=Math.min(window.devicePixelRatio||1,1.75);
      const w=Math.round(frame.width*scale),h=Math.round(frame.height*scale);
      if (canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
      if (!hasImage && image.complete && image.naturalWidth) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        hasImage=true;
      }
      gl.uniform2f(uniforms.center,frame.x*scale,(frame.height-frame.y)*scale);
      gl.uniform1f(uniforms.radius,frame.radius*scale);
      gl.uniform3fv(uniforms.right,basis.right);
      gl.uniform3fv(uniforms.up,basis.up);
      gl.uniform3fv(uniforms.front,basis.front);
      gl.uniform1f(uniforms.ready,hasImage?1:0);
      gl.uniform1f(uniforms.closeUp,clamp(Math.log10(frame.zoom)/3,0,1));
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    };
  }

  function fallback(canvas,image) {
    const context=canvas.getContext('2d');
    const texture=document.createElement('canvas');
    texture.width=1024;
    texture.height=512;
    const source=texture.getContext('2d',{willReadFrequently:true});
    let photo;
    return (frame,basis) => {
      if (!photo && image.complete && image.naturalWidth) {
        source.drawImage(image,0,0,texture.width,texture.height);
        photo=source.getImageData(0,0,texture.width,texture.height).data;
      }
      const s=Math.min(1,470/Math.max(frame.width,frame.height));
      const width=Math.max(1,Math.round(frame.width*s)),height=Math.max(1,Math.round(frame.height*s));
      if (canvas.width!==width || canvas.height!==height) {canvas.width=width;canvas.height=height;}
      const view=context.createImageData(width,height), data=view.data, r=frame.radius*s;
      const {front,right,up}=basis;
      const blend=clamp((Math.log10(frame.zoom)/3-.38)/.45,0,1);
      for (let y=0;y<height;y++) {
        const dy=(frame.y*s-y)/r;
        for (let x=0;x<width;x++) {
          const dx=(x-frame.x*s)/r;
          const rr=dx*dx+dy*dy;
          if (rr>1) continue;
          const z=Math.sqrt(1-rr);
          const nx=right[0]*dx+up[0]*dy+front[0]*z,ny=right[1]*dx+up[1]*dy+front[1]*z,nz=right[2]*dx+up[2]*dy+front[2]*z;
          const u=clamp(Math.floor((Math.atan2(nx,nz)/(2*Math.PI)+.5)*texture.width),0,texture.width-1);
          const v=clamp(Math.floor((.5-Math.asin(clamp(ny,-1,1))/Math.PI)*texture.height),0,texture.height-1);
          const from=(v*texture.width+u)*4, at=(y*width+x)*4;
          const light=z*.88+.12;
          data[at]=4+(photo?.[from]||0)*(light*.83*(1-blend)+.095*blend);
          data[at+1]=7+(photo?.[from+1]||0)*(light*.94*(1-blend)+.13*blend);
          data[at+2]=12+2*blend+(photo?.[from+2]||0)*(light*1.17*(1-blend)+.20*blend);
          data[at+3]=255;
        }
      }
      context.putImageData(view,0,0);
    };
  }

  function create(canvas, stage, onFrame) {
    const image=new Image();
    const paint=renderer(canvas,image);
    const camera={lat:35,lon:-30,zoom:1};
    let raf=0,animation=null,focused=false,frame,lastBasis,zoomAnchor;
    const resize=new ResizeObserver(()=>{zoomAnchor=null;drawSoon();});
    resize.observe(stage);
    const mobile=()=>stage.clientWidth<=740;
    function draw() {
      raf=0;
      const width=stage.clientWidth,height=stage.clientHeight;
      if (!width || !height) return;
      const base=Math.min(mobile()?width*.465:width*.41,height*.454);
      frame={width,height,base,zoom:camera.zoom,radius:base*camera.zoom,
        x:width*(mobile()?.5:focused?.61:.53),y:height*(mobile()&&focused?.39:.51)};
      const front=vector(camera.lat,camera.lon);
      const right=[Math.cos(camera.lon*radians),0,-Math.sin(camera.lon*radians)];
      const up=[-front[1]*Math.sin(camera.lon*radians),Math.cos(camera.lat*radians),-front[1]*Math.cos(camera.lon*radians)];
      lastBasis={front,right,up};
      if (onFrame(frame)) paint(frame,lastBasis);
    }
    function drawSoon() { if (!raf) raf=requestAnimationFrame(draw); }
    image.onload=drawSoon;
    if (window.location.protocol==='file:') {
      // Chromium gives each file URL its own origin. A data URL keeps the map texture readable by WebGL.
      const localTexture=document.createElement('script');
      localTexture.src='assets/store-globe/earth-night-file.js';
      localTexture.onload=()=>{image.src=window.STORE_EARTH_TEXTURE;delete window.STORE_EARTH_TEXTURE;};
      document.head.append(localTexture);
    } else {
      image.src='assets/store-globe/earth-night.webp';
    }
    drawSoon();
    function aim(lat,lon,zoom,isFocused=false) {
      focused=isFocused;
      zoomAnchor=null;
      const from={...camera};
      const lonTravel=((lon-from.lon+540)%360)-180;
      const start=performance.now();
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:700;
      if (animation) cancelAnimationFrame(animation);
      const fly=now=>{
        const t=duration?Math.min(1,(now-start)/duration):1;
        const e=t*t*(3-2*t);
        camera.lat=from.lat+(lat-from.lat)*e;
        camera.lon=from.lon+lonTravel*e;
        camera.zoom=Math.exp(Math.log(from.zoom)+(Math.log(zoom)-Math.log(from.zoom))*e);
        drawSoon();
        animation=t<1?requestAnimationFrame(fly):null;
      };
      animation=requestAnimationFrame(fly);
    }
    function stop() { if (animation) cancelAnimationFrame(animation); animation=null; }
    const mercator = lat => Math.asinh(Math.tan(lat*radians));
    const latitude = y => Math.atan(Math.sinh(y))/radians;
    const longitude = lon => ((lon+180)%360+360)%360-180;
    function pointAt(dx,dy,flat,radius) {
      if (flat) {
        const pixelsPerRadian=radius*Math.cos(camera.lat*radians);
        return {lat:latitude(mercator(camera.lat)-dy/pixelsPerRadian),lon:camera.lon+dx/pixelsPerRadian/radians};
      }
      const x=dx/radius,y=-dy/radius,rho=Math.hypot(x,y);
      if (rho>=1) return null;
      if (!rho) return {lat:camera.lat,lon:camera.lon};
      const tilt=Math.asin(rho),phi=camera.lat*radians;
      return {
        lat:Math.asin(clamp(Math.cos(tilt)*Math.sin(phi)+y*Math.sin(tilt)*Math.cos(phi)/rho,-1,1))/radians,
        lon:camera.lon+Math.atan2(x*Math.sin(tilt),rho*Math.cos(phi)*Math.cos(tilt)-y*Math.sin(phi)*Math.sin(tilt))/radians
      };
    }
    function pan(x,y) {
      stop();
      zoomAnchor=null;
      const point=pointAt(-x,-y,stage.classList.contains('street-view'),(frame?.base || 300)*camera.zoom);
      if (point) {
        camera.lon=longitude(point.lon);
        camera.lat=clamp(point.lat,-85,85);
      }
      drawSoon();
    }
    function zoom(factor,x=frame?.x,y=frame?.y,location) {
      stop();
      const maxZoom=512*2**17.75/(2*Math.PI*(frame?.base || 300)*Math.cos(camera.lat*radians));
      const next=clamp(camera.zoom*factor,.67,maxZoom);
      if (frame && Number.isFinite(x) && Number.isFinite(y)) {
        const dx=x-frame.x,dy=y-frame.y;
        if (!zoomAnchor || Math.hypot(x-zoomAnchor.x,y-zoomAnchor.y)>2) {
          const point=location || pointAt(dx,dy,stage.classList.contains('street-view'),frame.base*camera.zoom);
          zoomAnchor={x,y,point};
        }
        const anchor=zoomAnchor.point;
        const radius=next*frame.base;
        if (anchor && next>=window.STORE_BASEMAP.switchZoom) {
          let lat=anchor.lat;
          for (let i=0;i<5;i++) {
            lat=clamp(latitude(mercator(anchor.lat)+dy/(radius*Math.cos(lat*radians))),-85,85);
          }
          camera.lat=lat;
          camera.lon=longitude(anchor.lon-dx/(radius*Math.cos(lat*radians))/radians);
        } else if (anchor && Math.hypot(dx,dy)<radius) {
          const phi=anchor.lat*radians;
          const east=dx/radius,north=-dy/radius;
          const azimuth=Math.asin(clamp(east/Math.cos(phi),-1,1));
          const declination=Math.atan2(Math.sin(phi),Math.cos(phi)*Math.cos(azimuth));
          camera.lat=clamp((declination-Math.asin(clamp(north/Math.sqrt(1-east**2),-1,1)))/radians,-85,85);
          camera.lon=longitude(anchor.lon-azimuth/radians);
        }
      }
      camera.zoom=next;
      drawSoon();
    }
    function project(location) {
      if (!frame) return null;
      const v=location.vector;
      if (dot(v,lastBasis.front)<.12) return null;
      const x=frame.x+frame.radius*dot(v,lastBasis.right),y=frame.y-frame.radius*dot(v,lastBasis.up);
      return x>10&&x<frame.width-10&&y>10&&y<frame.height-10 ? {x,y} : null;
    }
    function cityZoom(radius) {
      const w=stage.clientWidth,h=stage.clientHeight;
      const base=Math.min(mobile()?w*.465:w*.41,h*.454);
      return Math.min(w*(mobile()?.38:.24),h*(mobile()?.22:.37))*6371/(base*radius);
    }
    return {camera,aim,pan,zoom,project,cityZoom,redraw:drawSoon};
  }

  window.STORE_SPHERE={create,vector};
})();
