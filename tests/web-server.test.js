import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createSiteServer} from '../server/site-server.mjs';

async function fixture(t){
  const server=createSiteServer({port:0});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const port=server.address().port;
  const request=(url,options={})=>new Promise((resolve,reject)=>{
    const req=http.request({hostname:'127.0.0.1',port,path:url,...options},res=>{const chunks=[];res.on('data',chunk=>chunks.push(chunk));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks).toString()}));});
    req.on('error',reject);req.end();
  });
  return {server,request};
}

test('serves the actual app, styles, modules and complete KJV using a loopback listener',async t=>{
  const {server,request}=await fixture(t);
  assert.equal(server.address().address,'127.0.0.1');
  const html=await request('/');assert.equal(html.status,200);assert.match(html.body,/src\/app.js/);
  assert.match((await request('/src/app.js')).headers['content-type'],/javascript/);
  assert.equal((await request('/src/styles.css?v=1')).status,200);
  const bible=await request('/assets/bible/kjv.json');assert.equal(JSON.parse(bible.body).books.length,66);
  const painting=await request('/assets/bible/creation-of-adam.jpg');assert.equal(painting.status,200);assert.equal(painting.headers['content-type'],'image/jpeg');
  assert.deepEqual(JSON.parse((await request('/health')).body),{ok:true,app:'scholar-otter'});
});

test('denies private files, code outside the manifest, path traversal, and write methods',async t=>{
  const {request}=await fixture(t);
  for(const url of ['/desktop/store.js','/server/private/public.json','/server/site-server.mjs','/.git/config','/README.md','/package.json','/artifacts/profiles-check/report.json','/dist/Scholar%20Otter/Scholar%20Otter.exe','/src/../desktop/store.js','/src/%2e%2e/desktop/store.js','/assets/%252e%252e/desktop/main.js','/assets%5c..%5cdesktop%5cmain.js','/src/app.js%00','//src/app.js','/src/%zz'])assert.equal((await request(url)).status,404,url);
  assert.equal((await request('/src/app.js',{method:'POST'})).status,405);
  assert.equal((await request('/health',{headers:{Host:'attacker.example'}})).status,421);
  assert.equal((await request('/health',{headers:{Host:'scholarotter.com'}})).status,200);
});

test('sends isolation/no-cache headers and HEAD responses without content',async t=>{
  const {request}=await fixture(t);
  const response=await request('/');
  assert.equal(response.headers['x-frame-options'],'DENY');
  assert.equal(response.headers['x-content-type-options'],'nosniff');
  assert.match(response.headers['content-security-policy'],/frame-ancestors 'none'/);
  assert.match(response.headers['cache-control'],/no-store/);
  assert.equal(response.headers['access-control-allow-origin'],undefined);
  assert.match(response.headers['x-robots-tag'],/noindex/);
  const head=await request('/src/app.js',{method:'HEAD'});assert.equal(head.status,200);assert.equal(head.body,'');assert.ok(Number(head.headers['content-length'])>0);
});
