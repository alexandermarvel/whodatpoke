const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const routes = JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8')).routes
  .filter(route=>route.dest).map(route=>[new RegExp(route.src),route.dest]);
const publicPage = require('../api/public-page.js');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost');
  let pathname;
  try{pathname=decodeURIComponent(url.pathname);}catch{res.writeHead(400).end();return;}
  const route = routes.find(([pattern])=>pattern.test(pathname));
  if(route){
    // Match Vercel's page routing while keeping the local address bar unchanged.
    const destination=new URL(route[1],url);
    for(const [key,value] of destination.searchParams)url.searchParams.set(key,value);
    req.url=url.pathname+url.search;
    publicPage(req,res);
    return;
  }
  const file = path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)||pathname.split('/').some(p=>p.startsWith('.'))){res.writeHead(403).end();return;}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end('Not found');return;}
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    res.setHeader('Cache-Control','no-store');res.end(data);
  });
}).listen(Number(process.env.PREVIEW_PORT)||4173,'127.0.0.1',function(){
  console.log('WhoDatPoke preview: http://127.0.0.1:'+this.address().port);
});
