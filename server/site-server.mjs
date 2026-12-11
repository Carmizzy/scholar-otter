import http from 'node:http';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFile,realpath,stat} from 'node:fs/promises';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const appFiles=[
  'index.html','src/app.js','src/accounts.js','src/art.js','src/bible-content.js',
  'src/browser-store.js','src/content.js','src/engine.js','src/lesson-notes.js',
  'src/math-guides.js','src/reader.js','src/report-cards.js','src/schema.js',
  'src/theme.js','src/styles.css','src/profile-styles.css',
  'assets/logo.png','assets/app-icon.png','assets/app-icon.ico','assets/otter.svg',
  'assets/bible/last-supper.png','assets/bible/creation-of-adam.jpg','assets/bible/kjv.json',
];
const allowed=new Set(appFiles);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.svg':'image/svg+xml'};
const CSP="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

function requestFile(raw){
  if(typeof raw!=='string'||raw.length>4096||!raw.startsWith('/')||raw.startsWith('//'))return null;
  let decoded;
  try {decoded=decodeURIComponent(raw.split('?')[0]);}catch{return null;}
  if(/[\\%\u0000-\u001f\u007f#]/.test(decoded)||decoded.split('/').some(part=>part==='.'||part==='..'))return null;
  if(decoded==='/')return 'index.html';
  if(decoded==='/health')return 'health';
  if(decoded==='/robots.txt')return 'robots';
  return allowed.has(decoded.slice(1))?decoded.slice(1):null;
}

export function createSiteServer({siteRoot=root,port=4173}={}){
  const resolvedRoot=path.resolve(siteRoot);
  let canonicalRoot;
  const server=http.createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:10000,keepAliveTimeout:3000},async(req,res)=>{
    const security={
      'Content-Security-Policy':CSP,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
      'Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
      'Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'no-store, max-age=0',
      'X-Robots-Tag':'noindex, nofollow, noarchive',
    };
    const reply=(status,body,type='text/plain; charset=utf-8',extra={})=>{
      res.writeHead(status,{...security,'Content-Type':type,'Content-Length':Buffer.byteLength(body),...extra});
      res.end(req.method==='HEAD'?undefined:body);
    };
    try{
      const localPort=server.address()?.port??port;
      const hosts=new Set([`127.0.0.1:${localPort}`,`localhost:${localPort}`,'scholarotter.com','www.scholarotter.com']);
      if(!hosts.has(String(req.headers.host||'').toLowerCase())){reply(421,'Unrecognized site hostname.');return;}
      if(!['GET','HEAD'].includes(req.method)){req.resume();reply(405,'Read-only test website.','text/plain; charset=utf-8',{'Allow':'GET, HEAD'});return;}
      const file=requestFile(req.url);
      if(!file){reply(404,'Not found.');return;}
      if(file==='health'){reply(200,JSON.stringify({ok:true,app:'scholar-otter'}),'application/json; charset=utf-8');return;}
      if(file==='robots'){reply(200,'User-agent: *\nDisallow: /\n');return;}
      canonicalRoot??=await realpath(resolvedRoot);
      const target=await realpath(path.join(canonicalRoot,...file.split('/')));
      const relative=path.relative(canonicalRoot,target);
      if(relative.startsWith('..')||path.isAbsolute(relative)){reply(404,'Not found.');return;}
      const info=await stat(target);
      if(!info.isFile()||info.size>12*1024*1024){reply(404,'Not found.');return;}
      reply(200,await readFile(target),types[path.extname(file)]);
    }catch(error){
      if(!res.headersSent)reply(['ENOENT','ENOTDIR','EACCES'].includes(error.code)?404:500,'The requested site file is unavailable.');
      else res.destroy();
    }
  });
  server.maxRequestsPerSocket=100;
  server.maxConnections=128;
  server.on('clientError',(_error,socket)=>{if(socket.writable)socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');});
  return server;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  const portIndex=process.argv.indexOf('--port');
  const port=portIndex<0?4173:Number(process.argv[portIndex+1]);
  if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Choose a local port from 1024 through 65535.');
  const server=createSiteServer({port});
  server.on('error',error=>{console.error(`Scholar Otter server did not start: ${error.code||error.message}`);process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>console.log(`Scholar Otter local test: http://127.0.0.1:${port}\nPublic access requires the separately controlled tunnel.`));
  const stop=()=>{server.close(()=>process.exit(0));server.closeAllConnections();};
  process.on('SIGINT',stop);process.on('SIGTERM',stop);
}
