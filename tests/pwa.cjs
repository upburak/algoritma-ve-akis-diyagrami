const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const { resolve } = require('node:path');
const folder = resolve('outputs/pwa');
const read = file => readFileSync(resolve(folder,file));
const manifest = JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.lang,'tr');
assert.equal(manifest.start_url,'./index.html');
for (const icon of manifest.icons) {
  const data = read(icon.src);
  assert.equal(data.subarray(1,4).toString(),'PNG');
  assert.equal(data.readUInt32BE(16) + 'x' + data.readUInt32BE(20), icon.sizes);
}
assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'maskable'));
assert.match(read('index.html').toString(), /rel="manifest" href="\.\/manifest\.webmanifest"/);

const scope='https://example.test/okul/';
const handlers={};
const available=new Map();
let storedKeys=[], networkError=true, claimed=false;
const worker={
  registration:{scope}, clients:{claim:async()=>{claimed=true;}},
  addEventListener:(name,fn)=>{handlers[name]=fn;}
};
vm.runInNewContext(read('sw.js').toString(), {
  self:worker, URL,
  fetch:async()=>{if(networkError)throw Error('offline');return new Response('online');},
  caches:{
    open:async()=>({
      addAll:async urls=>{for(const url of urls)available.set(url,read(new URL(url).pathname.split('/').at(-1)).toString());},
      match:async key=>available.get(typeof key==='string'?key:key.url),
    }),
    keys:async()=>storedKeys,
    delete:async key=>{storedKeys=storedKeys.filter(entry=>entry!==key);}
  }
});
const run=async(name,props={})=>{
  let promise;
  handlers[name]({...props,waitUntil:value=>{promise=value;},respondWith:value=>{promise=value;}});
  return promise;
};
(async()=>{
  await run('install');
  assert.equal(available.size,2+manifest.icons.length);
  storedKeys=['algoritma-ve-akis:'+scope+':old','unrelated'];
  await run('activate');
  assert.equal(claimed,true);
  assert.deepEqual(storedKeys,['unrelated']);
  assert.match(await run('fetch',{request:{method:'GET',mode:'navigate',url:scope+'index.html?tema=gece'}}),/Algoritma ve Akış/);
  assert.equal(await run('fetch',{request:{method:'GET',mode:'navigate',url:scope+'missing'}}),undefined);
  assert.equal(await run('fetch',{request:{method:'GET',mode:'navigate',url:'https://other.test/index.html'}}),undefined);
  networkError=false;
  const onlineResponse=await run('fetch',{request:{method:'GET',mode:'navigate',url:scope}});
  assert.equal(await onlineResponse.text(),'online');
  console.log('PASS: manifest, icon sizes, install cache, activation cleanup, offline and online navigation');
})().catch(error=>{console.error(error);process.exitCode=1;});
